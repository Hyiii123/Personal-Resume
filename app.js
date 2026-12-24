import { PROFILE } from "./data/profile.js";
import { renderArchitectureSvg } from "./diagrams.js";
import { mountTelemetryCanvas } from "./telemetry.js";
import {
  initOpticalTilt,
  initMagneticButtons,
  createSlidingPill,
  initMetricCounters,
  initScrollReveals,
  initAmbientLight,
} from "./motion.js";

let navPill = null;
let consolePill = null;
let filterPill = null;

let activeHeroId = PROFILE.projects[0].id;
let activeFilter = "all";
let heroPaused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let heroCtrl = null;
const plateControllers = new Map();
let toastTimer = null;

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, val] of Object.entries(attrs)) {
    if (val === null || val === undefined || val === false) continue;
    if (key === "class") node.className = val;
    else if (key === "text") node.textContent = val;
    else if (key === "html") node.innerHTML = val;
    else node.setAttribute(key, String(val));
  }
  for (const child of children) {
    if (child) node.append(child);
  }
  return node;
}

function showToast(msg) {
  const t = document.getElementById("toast");
  const txt = document.getElementById("toast-text");
  if (!t || !txt) return;
  txt.textContent = msg;
  t.classList.remove("is-visible");
  void t.offsetWidth;
  t.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("is-visible"), 2200);
}

function withViewTransition(fn) {
  if (
    document.startViewTransition &&
    window.matchMedia("(prefers-reduced-motion: no-preference)").matches
  ) {
    document.startViewTransition(fn);
  } else {
    fn();
  }
}

/* ---------------------------------------------------------------------------
   Top-layer dialog exit fallback (Firefox/Safari)
   --------------------------------------------------------------------------- */
let supportsDisplayTx;
function canTransitionDisplay() {
  if (supportsDisplayTx !== undefined) return supportsDisplayTx;
  if (!window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) return false;
  const p = document.createElement("div");
  p.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(p);
  getComputedStyle(p).display;
  p.style.display = "none";
  supportsDisplayTx = getComputedStyle(p).display === "block";
  p.remove();
  return supportsDisplayTx;
}

async function closeDialogSmoothly(dialog) {
  if (!(window.CSS?.supports?.("overlay", "auto") && canTransitionDisplay())) {
    dialog.setAttribute("data-closing", "");
    const anims = dialog.getAnimations({ subtree: true });
    if (anims.length) {
      await Promise.race([
        Promise.allSettled(anims.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 380)),
      ]);
    }
    if (!dialog.hasAttribute("data-closing")) return;
    dialog.removeAttribute("data-closing");
  }
  dialog.close();
}

function wireDialog(dialog, closeBtn) {
  closeBtn?.addEventListener("click", () => closeDialogSmoothly(dialog));
  dialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    closeDialogSmoothly(dialog);
  });
  dialog.addEventListener("close", () => {
    dialog.returnValue = "";
  });
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const out = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOut = false;
    dialog.addEventListener("pointerdown", (e) => { pressedOut = out(e); });
    dialog.addEventListener("pointerup", (e) => { if (pressedOut && out(e)) closeDialogSmoothly(dialog); });
  }
}

/* ---------------------------------------------------------------------------
   Subtle mouse-tracking ambient spotlight + card specular sheen
   --------------------------------------------------------------------------- */
function initSpotlight() {
  initAmbientLight();
}

async function copyTextWithFeedback(btn, value, label) {
  try {
    await navigator.clipboard.writeText(value);
    const orig = btn.textContent;
    btn.classList.add("is-copied");
    btn.textContent = "已复制";
    showToast(`已复制${label}：${value}`);
    setTimeout(() => {
      btn.classList.remove("is-copied");
      btn.textContent = orig;
    }, 1400);
  } catch {
    showToast(`请手动复制：${value}`);
  }
}

function wireSvgHoverFocus(container) {
  const svg = container.querySelector("svg");
  if (!svg) return;
  const groups = [...svg.querySelectorAll(":scope > g")];
  groups.forEach((g) => {
    g.addEventListener("pointerenter", () => {
      svg.classList.add("svg-has-hover");
      g.classList.add("is-hovered");
    });
    g.addEventListener("pointerleave", () => {
      g.classList.remove("is-hovered");
      if (!svg.querySelector("g.is-hovered")) svg.classList.remove("svg-has-hover");
    });
  });
}

function buildSandboxBar(project) {
  if (!project.demoAccounts?.length) return null;
  return el("div", { class: "sandbox-bar", "aria-label": `${project.name} 在线测试账号` }, [
    el("span", { class: "sandbox-label" }, [
      el("span", { class: "signal-dot", "aria-hidden": "true" }),
      el("span", { text: "测试账号（点击复制）" }),
    ]),
    el(
      "div",
      { class: "sandbox-accounts" },
      project.demoAccounts.map((acc) => {
        const userBtn = el("button", {
          type: "button",
          class: "cred-btn",
          title: `复制${acc.role}账号`,
          text: acc.user,
        });
        userBtn.addEventListener("click", () => copyTextWithFeedback(userBtn, acc.user, `${project.name} 账号`));

        const passBtn = el("button", {
          type: "button",
          class: "cred-btn",
          title: `复制${acc.role}密码`,
          text: acc.pass,
        });
        passBtn.addEventListener("click", () => copyTextWithFeedback(passBtn, acc.pass, `${project.name} 密码`));

        return el("div", { class: "cred-pill" }, [
          el("span", { class: "cred-role", text: acc.role }),
          userBtn,
          el("span", { class: "cred-sep", text: "/" }),
          passBtn,
          el("span", { class: "cred-note", text: acc.note }),
        ]);
      })
    ),
  ]);
}

/* ---------------------------------------------------------------------------
   Hero & Live Telemetry Instrument Console
   --------------------------------------------------------------------------- */
function renderHero() {
  document.getElementById("hero-headline").textContent = PROFILE.headline;
  document.getElementById("hero-lead").textContent = PROFILE.lead;
  document.getElementById("hero-contact-btn")?.addEventListener("click", openContactDialog);

  const tabBar = document.getElementById("console-tabs");
  const shortNames = {
    "semibond-mes": "SemiBond",
    "pressfit-master": "PressFit",
    "zhiwen-xueban": "智问学伴",
    "oms-aftersale": "螺蛳粉 OMS",
  };

  const tabs = PROFILE.projects.map((p) =>
    el("button", {
      type: "button",
      role: "tab",
      "data-id": p.id,
      "aria-selected": String(p.id === activeHeroId),
      focusgroupstart: p.id === activeHeroId ? "" : null,
      text: shortNames[p.id] || p.name,
    })
  );
  tabBar.replaceChildren(...tabs);

  const pauseBtn = document.getElementById("hero-pause-btn");
  pauseBtn.textContent = heroPaused ? "播放" : "暂停";
  pauseBtn.setAttribute("aria-label", heroPaused ? "播放曲线动画" : "暂停曲线动画");

  pauseBtn.addEventListener("click", () => {
    heroPaused = !heroPaused;
    pauseBtn.textContent = heroPaused ? "播放" : "暂停";
    pauseBtn.setAttribute("aria-label", heroPaused ? "播放曲线动画" : "暂停曲线动画");
    heroCtrl?.setPaused(heroPaused);
    plateControllers.forEach((ctrl) => ctrl.setPaused(heroPaused));
  });

  heroCtrl = mountTelemetryCanvas(document.getElementById("hero-canvas"), activeHeroId, { paused: heroPaused });
  updateHeroFoot(activeHeroId);
  consolePill = createSlidingPill(tabBar, 'button[role="tab"]', 'button[aria-selected="true"]', "glide-pill glide-pill-surface");

  const selectTab = (id, moveFocus = false) => {
    if (id === activeHeroId) return;
    activeHeroId = id;
    tabs.forEach((b) => {
      const sel = b.dataset.id === id;
      b.setAttribute("aria-selected", String(sel));
      b.toggleAttribute("focusgroupstart", sel);
      if (sel && moveFocus) b.focus();
    });
    consolePill?.update();
    heroCtrl?.setProject(id);
    updateHeroFoot(id);
  };

  tabs.forEach((b, idx) => {
    b.addEventListener("click", () => selectTab(b.dataset.id, false));
    b.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        selectTab(PROFILE.projects[(idx + 1) % PROFILE.projects.length].id, true);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        selectTab(PROFILE.projects[(idx - 1 + PROFILE.projects.length) % PROFILE.projects.length].id, true);
      }
    });
  });
}

function updateHeroFoot(id) {
  const p = PROFILE.projects.find((x) => x.id === id) || PROFILE.projects[0];
  const jump = el("a", { href: `#plate-${p.id}`, class: "link-subtle", text: "直达案例" });
  jump.addEventListener("click", (e) => {
    if (!document.getElementById(`plate-${p.id}`)) {
      e.preventDefault();
      applyFilter("all");
      setTimeout(() => document.getElementById(`plate-${p.id}`)?.scrollIntoView({ behavior: "smooth" }), 80);
    }
  });
  const modalBtn = el("button", { type: "button", class: "link-subtle", text: "架构深挖" });
  modalBtn.addEventListener("click", () => openProjectDialog(p));

  document.getElementById("hero-console-foot").replaceChildren(
    el("div", { class: "inst-metric" }, [
      el("strong", { text: p.heroStat }),
      el("span", { text: `${p.heroStatLabel} · ${p.heroSub}` }),
    ]),
    el("div", { class: "inst-links" }, [jump, modalBtn])
  );
}

/* ---------------------------------------------------------------------------
   Metrics, Bento About, HSMS Byte Inspector, Timeline, Capabilities, Footer
   --------------------------------------------------------------------------- */
function renderProof() {
  document.getElementById("proof-grid").replaceChildren(
    ...PROFILE.proofPoints.map((m) =>
      el("div", { class: "metric-cell reveal" }, [
        el("dt", { text: m.label }),
        el("dd", {}, [
          document.createTextNode(m.value),
          el("span", { class: "metric-sub", text: m.sub }),
        ]),
      ])
    )
  );
}

const HSMS_SEGMENTS = [
  { bytes: "4 Bytes", name: "Message Length", desc: "大端无符号整数标明后续帧总长度。先用 ReadExactlyAsync 读满 4B 并校验边界，彻底消除 TCP 粘包与半包问题。" },
  { bytes: "2 Bytes", name: "Session ID", desc: "识别当前机台会话编号。SemiBond-MES 为每台 TCB 机台分配独立 Bulkhead 会话，单机断链不影响全局。" },
  { bytes: "2 Bytes", name: "Stream / Func", desc: "定义 SECS-II 指令语义（如 S1F3 状态问询、S6F11 事件上报、S7F5 配方回读验真、S5F1 报警推送）。" },
  { bytes: "4 Bytes", name: "SystemBytes", desc: "全双工并发事务配对键。通过 ConcurrentDictionary<uint, TaskCompletionSource> 在主动推送流中精准匹配对应应答。" },
  { bytes: "N Bytes", name: "SECS-II Body", desc: "从 ArrayPool<byte>.Shared 租借缓冲承载递归编码数据项，内置 MaxDepth=32 防止畸形帧爆栈，finally 立即归还消除 GC。" },
];

function renderStories() {
  const elGrid = document.getElementById("stories-grid");
  if (!elGrid || !PROFILE.stories?.length) return;
  elGrid.replaceChildren(
    ...PROFILE.stories.map((s) =>
      el("article", { class: "story-card reveal" }, [
        el("span", { class: "story-kicker", text: s.kicker }),
        el("h3", { text: s.title }),
        el("p", { text: s.body }),
      ])
    )
  );
}

function renderFaq() {
  const list = document.getElementById("faq-list");
  if (!list || !PROFILE.interviewFaq?.length) return;
  list.replaceChildren(
    ...PROFILE.interviewFaq.map((f, idx) =>
      el("details", { class: "faq-item", open: idx === 0 ? "" : null }, [
        el("summary", {}, [
          el("span", { text: f.q }),
          el("span", { class: "faq-plus", "aria-hidden": "true", text: "+" }),
        ]),
        el("div", { class: "faq-body", text: f.a }),
      ])
    )
  );
}

function renderAboutBento() {
  document.getElementById("about-prose").replaceChildren(
    ...PROFILE.about.intro.map((t) => el("p", { text: t }))
  );

  document.getElementById("principles-list").replaceChildren(
    ...PROFILE.about.principles.map((p) =>
      el("div", {}, [el("dt", { text: p.title }), el("dd", { text: p.desc })])
    )
  );

  document.getElementById("status-board").replaceChildren(
    ...PROFILE.liveSystems.map((s) =>
      el("li", {}, [
        el("a", { href: s.href, target: "_blank", rel: "noopener noreferrer" }, [
          el("span", { class: "sb-left" }, [
            el("span", { class: "signal-dot", "aria-hidden": "true" }),
            el("span", { text: s.name }),
          ]),
          el("span", { class: "sb-meta" }, [
            el("span", { class: "sb-domain", text: s.domain }),
            s.hint ? el("span", { class: "sb-creds", text: s.hint }) : null,
          ]),
        ]),
      ])
    )
  );

  const bar = document.getElementById("hsms-bar");
  const desc = document.getElementById("hsms-desc");
  let activeSeg = 0;

  const segBtns = HSMS_SEGMENTS.map((seg, i) =>
    el("button", {
      type: "button",
      class: "hsms-seg",
      "aria-pressed": String(i === 0),
    }, [
      el("span", { class: "hsms-bytes", text: seg.bytes }),
      el("span", { class: "hsms-name", text: seg.name }),
    ])
  );

  const selectSeg = (i) => {
    activeSeg = i;
    segBtns.forEach((b, idx) => b.setAttribute("aria-pressed", String(idx === i)));
    desc.textContent = HSMS_SEGMENTS[i].desc;
  };
  segBtns.forEach((b, i) => b.addEventListener("click", () => selectSeg(i)));
  bar.replaceChildren(...segBtns);
  selectSeg(activeSeg);
}

function renderJourney() {
  document.getElementById("timeline-list").replaceChildren(
    ...PROFILE.timeline.map((item) =>
      el("li", { class: "tl-card reveal" }, [
        el("span", { class: "tl-period", text: item.period }),
        el("h3", { text: item.title }),
        el("p", { class: "tl-place", text: item.place }),
        el("p", { class: "tl-desc", text: item.desc }),
      ])
    )
  );
}

function renderCapabilities() {
  document.getElementById("cap-grid").replaceChildren(
    ...PROFILE.capabilities.map((c) =>
      el("section", { class: "cap-card reveal" }, [
        el("h3", { text: c.area }),
        el("p", { text: c.summary }),
        el("ul", { class: "cap-tags", role: "list" }, c.items.map((x) => el("li", { text: x }))),
      ])
    )
  );
}

function renderFooter() {
  document.getElementById("footer-focus").textContent = `${PROFILE.roleFocus} · ${PROFILE.copyright}`;
  const btn = el("button", { type: "button", class: "btn-primary", text: "查看联系方式" });
  btn.addEventListener("click", openContactDialog);
  document.getElementById("footer-links").replaceChildren(
    el("a", { href: PROFILE.github, target: "_blank", rel: "noopener noreferrer", class: "btn-glass", text: "GitHub 主页" }),
    btn
  );
}

/* ---------------------------------------------------------------------------
   Spotlight Project Plates (Dual-mode: Live Canvas Curve / SVG Blueprint)
   --------------------------------------------------------------------------- */
function renderFilterBar() {
  const bar = document.getElementById("filter-bar");
  bar.replaceChildren(
    ...PROFILE.filters.map((f) => {
      const btn = el("button", {
        type: "button",
        "data-filter": f.id,
        "aria-pressed": String(f.id === activeFilter),
        text: f.label,
      });
      btn.addEventListener("click", () => applyFilter(f.id));
      return btn;
    })
  );
  filterPill = createSlidingPill(bar, "button", 'button[aria-pressed="true"]', "glide-pill glide-pill-solid");
}

function applyFilter(filterId) {
  if (filterId === activeFilter) return;
  activeFilter = filterId;
  document.querySelectorAll("#filter-bar button").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.filter === filterId));
  });
  filterPill?.update();
  renderShowcase();
}

function clearPlateControllers() {
  plateControllers.forEach((ctrl) => ctrl.destroy());
  plateControllers.clear();
}

function renderShowcase() {
  clearPlateControllers();
  const container = document.getElementById("showcase-list");
  const visible =
    activeFilter === "all"
      ? PROFILE.projects
      : PROFILE.projects.filter((p) => p.categories.includes(activeFilter));

  container.replaceChildren(
    ...visible.map((p) => {
      const plate = el("article", {
        id: `plate-${p.id}`,
        class: "plate reveal",
        style: `view-transition-name: plate-${p.id}`,
      });

      const visualSlot = el("div", { class: "plate-visual" });
      let currentMode = "curve";

      const mountMode = (mode) => {
        currentMode = mode;
        const oldCtrl = plateControllers.get(p.id);
        if (oldCtrl) {
          oldCtrl.destroy();
          plateControllers.delete(p.id);
        }

        if (mode === "curve") {
          const canvas = el("canvas", {
            class: "plate-canvas",
            "aria-label": `${p.name} 交互式曲线与指标视图，鼠标悬停查看数据`,
          });
          visualSlot.replaceChildren(canvas);
          if (canvas.isConnected) {
            plateControllers.set(
              p.id,
              mountTelemetryCanvas(canvas, p.id, { paused: heroPaused, hoverOnly: true })
            );
          }
        } else {
          const wrap = el("div", {
            class: "plate-svg-wrap",
            role: "button",
            tabindex: "0",
            "aria-label": `放大查看 ${p.name} 系统架构细解`,
            html: renderArchitectureSvg(p.id, "plate"),
          });
          wrap.addEventListener("click", () => openProjectDialog(p));
          wrap.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openProjectDialog(p);
            }
          });
          wireSvgHoverFocus(wrap);
          visualSlot.replaceChildren(wrap);
        }
      };

      const curveBtn = el("button", { type: "button", "aria-pressed": "true", text: "实时曲线" });
      const archBtn = el("button", { type: "button", "aria-pressed": "false", text: "架构蓝图" });
      curveBtn.addEventListener("click", () => {
        if (currentMode === "curve") return;
        curveBtn.setAttribute("aria-pressed", "true");
        archBtn.setAttribute("aria-pressed", "false");
        mountMode("curve");
      });
      archBtn.addEventListener("click", () => {
        if (currentMode === "arch") return;
        curveBtn.setAttribute("aria-pressed", "false");
        archBtn.setAttribute("aria-pressed", "true");
        mountMode("arch");
      });

      const badge = el("span", { class: `kind-chip${p.isLive ? "" : " is-intern"}` }, [
        p.isLive ? el("span", { class: "signal-dot", "aria-hidden": "true" }) : null,
        el("span", { text: p.kindLabel }),
      ]);

      const stage = el("div", { class: "plate-stage" }, [
        el("div", { class: "plate-stage-bar" }, [
          el("div", { class: "plate-stage-left" }, [badge, el("span", { class: "plate-period", text: p.period })]),
          el("div", { class: "mode-switch", role: "group", "aria-label": "切换视图" }, [curveBtn, archBtn]),
        ]),
        visualSlot,
      ]);

      const actions = [];
      const deepBtn = el("button", { type: "button", class: "btn-primary", text: "架构深挖" });
      deepBtn.addEventListener("click", () => openProjectDialog(p));
      actions.push(deepBtn);
      if (p.liveUrl) {
        actions.push(
          el("a", {
            class: "btn-glass",
            href: p.liveUrl,
            target: "_blank",
            rel: "noopener noreferrer",
            text: "打开线上",
          })
        );
      }
      if (p.repoUrl) {
        actions.push(
          el("a", {
            class: "link-subtle",
            href: p.repoUrl,
            target: "_blank",
            rel: "noopener noreferrer",
            text: "GitHub 源码",
          })
        );
      } else if (p.privateNote) {
        actions.push(el("span", { class: "private-note", text: p.privateNote }));
      }

      const body = el("div", { class: "plate-body" }, [
        el("div", { class: "plate-title-col" }, [
          el("h3", { text: p.name }),
          el("p", { class: "plate-tagline", text: p.tagline }),
          el("p", { class: "plate-summary", text: p.summary }),
          el("ul", { class: "plate-stack", role: "list" }, p.stack.map((s) => el("li", { text: s }))),
        ]),
        el("div", { class: "plate-right-col" }, [
          el("dl", { class: "plate-kpis" }, p.metrics.map((m) => el("div", {}, [el("dt", { text: m.label }), el("dd", { text: m.value })]))),
          el("ul", { class: "plate-points" }, p.highlights.map((h) => el("li", { text: h }))),
          el("div", { class: "plate-actions" }, actions),
        ]),
      ]);

      plate.append(stage, body);
      const sandbox = buildSandboxBar(p);
      if (sandbox) plate.append(sandbox);
      // Lazy-mount canvas only when the plate approaches the viewport
      const plateIo = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            plateIo.disconnect();
            if (plate.isConnected) mountMode("curve");
          }
        },
        { rootMargin: "240px 0px" }
      );
      plateIo.observe(plate);
      return plate;
    })
  );
}

/* ---------------------------------------------------------------------------
   Modals & Ctrl+K Command Palette
   --------------------------------------------------------------------------- */
function openProjectDialog(project) {
  const dialog = document.getElementById("project-dialog");
  document.getElementById("project-dialog-title").textContent = project.deepDiveTitle;
  document.getElementById("project-dialog-sub").textContent = project.deepDiveSub;

  const modalDiagram = el("div", { class: "modal-diagram", html: renderArchitectureSvg(project.id, "modal") });
  wireSvgHoverFocus(modalDiagram);

  const sandboxBar = buildSandboxBar(project);
  document.getElementById("project-dialog-body").replaceChildren(
    ...[
      modalDiagram,
      sandboxBar,
      el(
        "div",
        { class: "deep-points" },
        project.deepDivePoints.map((pt) =>
          el("section", { class: "deep-point" }, [el("h3", { text: pt.title }), el("p", { text: pt.detail })])
        )
      ),
    ].filter(Boolean)
  );

  const foot = [];
  if (project.liveUrl) {
    foot.push(el("a", { class: "btn-primary", href: project.liveUrl, target: "_blank", rel: "noopener noreferrer", text: "打开线上演示" }));
  }
  if (project.repoUrl) {
    foot.push(el("a", { class: "btn-glass", href: project.repoUrl, target: "_blank", rel: "noopener noreferrer", text: "GitHub 仓库" }));
  } else if (project.privateNote) {
    foot.push(el("span", { class: "private-note", text: project.privateNote }));
  }
  document.getElementById("project-dialog-foot").replaceChildren(...foot);
  dialog.showModal();
}

function openContactDialog() {
  const dialog = document.getElementById("contact-dialog");
  const copyBtn = el("button", { type: "button", class: "contact-copy", text: "复制" });
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      showToast("已复制邮箱地址");
    } catch {
      showToast("当前浏览器不支持自动复制");
    }
  });

  document.getElementById("contact-dialog-body").replaceChildren(
    el("div", { class: "contact-list" }, [
      el("div", { class: "contact-item" }, [
        el("span", { text: "GitHub" }),
        el("a", { href: PROFILE.github, target: "_blank", rel: "noopener noreferrer", text: PROFILE.githubLabel }),
      ]),
      el("div", { class: "contact-item" }, [
        el("span", { text: PROFILE.emailIsPlaceholder ? "邮箱（占位）" : "邮箱" }),
        el("div", { style: "display:flex;align-items:center;gap:8px" }, [
          el("strong", { text: PROFILE.email }),
          copyBtn,
        ]),
      ]),
      el("div", { class: "contact-item" }, [
        el("span", { text: "常驻地" }),
        el("span", { text: PROFILE.location }),
      ]),
      ...PROFILE.projects
        .filter((p) => p.isLive && p.demoAccounts?.length)
        .map((p) =>
          el("div", { class: "contact-item", style: "flex-direction:column;align-items:stretch;gap:6px" }, [
            el("div", { style: "display:flex;justify-content:space-between;align-items:center;gap:12px" }, [
              el("span", { text: p.name }),
              el("a", { href: p.liveUrl, target: "_blank", rel: "noopener noreferrer", text: p.liveUrl.replace("https://", "") }),
            ]),
            el(
              "div",
              { class: "contact-creds" },
              p.demoAccounts.map((acc) => {
                const ub = el("button", { type: "button", class: "cred-btn", text: acc.user });
                ub.addEventListener("click", () => copyTextWithFeedback(ub, acc.user, `${p.name} 账号`));
                const pb = el("button", { type: "button", class: "cred-btn", text: acc.pass });
                pb.addEventListener("click", () => copyTextWithFeedback(pb, acc.pass, `${p.name} 密码`));
                return el("div", { class: "contact-cred-line" }, [
                  el("span", { class: "cred-role", text: acc.role }),
                  ub,
                  el("span", { class: "cred-sep", text: "/" }),
                  pb,
                ]);
              })
            ),
          ])
        ),
    ])
  );
  dialog.showModal();
}

function initCommandPalette() {
  const dialog = document.getElementById("cmd-dialog");
  const input = document.getElementById("cmd-input");
  const list = document.getElementById("cmd-list");
  const openBtn = document.getElementById("open-cmd-btn");

  const commands = [
    ...PROFILE.projects.map((p) => ({
      title: `查看 ${p.name}`,
      tag: p.kindLabel,
      keys: `${p.name} ${p.tagline} ${p.stack.join(" ")}`.toLowerCase(),
      run: () => {
        applyFilter("all");
        setTimeout(() => document.getElementById(`plate-${p.id}`)?.scrollIntoView({ behavior: "smooth" }), 80);
      },
    })),
    ...PROFILE.projects.map((p) => ({
      title: `架构深挖：${p.name}`,
      tag: "弹窗",
      keys: `架构 蓝图 细解 ${p.name}`.toLowerCase(),
      run: () => openProjectDialog(p),
    })),
    { title: "跳转到「三个让我真正变强的瞬间」", tag: "手记", keys: "手记 踩坑 螺蛳粉 oom 故事", run: () => document.getElementById("stories").scrollIntoView({ behavior: "smooth" }) },
    { title: "跳转到「深入了解我的工程方式」", tag: "Bento", keys: "关于 背景 hsms 字节 软著", run: () => document.getElementById("about").scrollIntoView({ behavior: "smooth" }) },
    { title: "跳转到「成长轨迹」", tag: "时间轴", keys: "经历 轨迹 横向 螺蛳粉 2025 2026", run: () => document.getElementById("journey").scrollIntoView({ behavior: "smooth" }) },
    { title: "跳转到「面试官高频问题」", tag: "Q&A", keys: "面试 faq 问答 为什么 踩坑", run: () => document.getElementById("faq").scrollIntoView({ behavior: "smooth" }) },
    { title: "打开联系方式与全部测试账号", tag: "账号", keys: "联系 邮箱 github 演示 账号 密码 登录 demo", run: openContactDialog },
    { title: "切换深色 / 浅色主题", tag: "外观", keys: "主题 深色 浅色 dark light", run: () => document.getElementById("theme-toggle").click() },
  ];

  let selectedIdx = 0;
  let visible = commands;

  const render = () => {
    const q = input.value.trim().toLowerCase();
    visible = q ? commands.filter((c) => c.title.toLowerCase().includes(q) || c.keys.includes(q)) : commands;
    selectedIdx = Math.min(selectedIdx, Math.max(0, visible.length - 1));
    list.replaceChildren(
      ...visible.map((c, i) => {
        const b = el("button", {
          type: "button",
          role: "option",
          class: i === selectedIdx ? "is-selected" : "",
        }, [el("span", { text: c.title }), el("span", { class: "cmd-tag", text: c.tag })]);
        b.addEventListener("click", () => {
          closeDialogSmoothly(dialog);
          c.run();
        });
        return el("li", {}, [b]);
      })
    );
  };

  const open = () => {
    input.value = "";
    selectedIdx = 0;
    render();
    dialog.showModal();
    input.focus();
  };

  openBtn.addEventListener("click", open);
  input.addEventListener("input", () => { selectedIdx = 0; render(); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" && visible.length) {
      e.preventDefault();
      selectedIdx = (selectedIdx + 1) % visible.length;
      render();
    } else if (e.key === "ArrowUp" && visible.length) {
      e.preventDefault();
      selectedIdx = (selectedIdx - 1 + visible.length) % visible.length;
      render();
    } else if (e.key === "Enter" && visible[selectedIdx]) {
      e.preventDefault();
      closeDialogSmoothly(dialog);
      visible[selectedIdx].run();
    }
  });

  window.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (dialog.open) closeDialogSmoothly(dialog);
      else open();
    }
  });

  wireDialog(dialog, null);
}

/* ---------------------------------------------------------------------------
   Theme Toggle (syncs canvas redraws immediately!) + Scroll Spy Nav
   --------------------------------------------------------------------------- */
function initThemeToggle() {
  const meta = document.querySelector('meta[name="color-scheme"]');
  const btn = document.getElementById("theme-toggle");

  const redrawAll = () => {
    requestAnimationFrame(() => {
      heroCtrl?.redraw();
      plateControllers.forEach((c) => c.redraw());
    });
  };

  btn.addEventListener("click", () => {
    const rendered = meta.content === "dark" ? "dark" : "light";
    const target = rendered === "dark" ? "light" : "dark";
    try {
      localStorage.setItem("site-theme-v2", target);
    } catch {}
    meta.content = target;
    redrawAll();
    showToast(target === "dark" ? "已切换为雾炭暮色主题" : "已切换为柔白松石主题");
  });

  window.addEventListener("storage", (e) => {
    if (e.key === "site-theme-v2" && (e.newValue === "light" || e.newValue === "dark")) {
      meta.content = e.newValue;
      redrawAll();
    }
  });
}

function initScrollSpy() {
  const nav = document.querySelector(".nav-links");
  const links = [...nav.querySelectorAll("a[data-nav]")];
  const map = new Map(links.map((a) => [a.dataset.nav, a]));
  navPill = createSlidingPill(nav, "a[data-nav]", "a.is-active", "glide-pill");

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          links.forEach((a) => a.classList.remove("is-active"));
          map.get(e.target.id)?.classList.add("is-active");
          navPill?.update();
        }
      }
    },
    { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
  );
  ["work", "stories", "about", "journey"].forEach((id) => {
    const sec = document.getElementById(id);
    if (sec) io.observe(sec);
  });
}

/* Bootstrap */
initSpotlight();
renderHero();
renderProof();
renderFilterBar();
renderShowcase();
renderStories();
renderAboutBento();
renderJourney();
renderCapabilities();
renderFaq();
renderFooter();
wireDialog(document.getElementById("project-dialog"), document.getElementById("close-project-dialog"));
wireDialog(document.getElementById("contact-dialog"), document.getElementById("close-contact-dialog"));
document.getElementById("open-contact-btn").addEventListener("click", openContactDialog);
initCommandPalette();
initThemeToggle();
initScrollSpy();
initOpticalTilt("#hero-instrument");
initMagneticButtons(".btn-primary, .nav-cta");
initMetricCounters();
initScrollReveals();
