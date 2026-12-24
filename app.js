import { PROFILE } from "./data/profile.js";
import { renderArchitectureSvg } from "./diagrams.js";

let activeConsoleId = PROFILE.projects[0].id;
let activeFilter = "all";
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
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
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
   Top-layer dialog exit fallback (handles Firefox/Safari lacking overlay transition)
   --------------------------------------------------------------------------- */
let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) {
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = "none";
  supportsDisplayTransition = getComputedStyle(probe).display === "block";
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return window.CSS?.supports?.("overlay", "auto") && canTransitionDisplay();
}

async function closeDialogSmoothly(dialog) {
  if (!supportsTopLayerExit()) {
    dialog.setAttribute("data-closing", "");
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 400)),
      ]);
    }
    if (!dialog.hasAttribute("data-closing")) return;
    dialog.removeAttribute("data-closing");
  }
  dialog.close();
}

function wireDialog(dialog, closeBtn) {
  closeBtn.addEventListener("click", () => closeDialogSmoothly(dialog));
  dialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    closeDialogSmoothly(dialog);
  });
  dialog.addEventListener("close", () => {
    dialog.returnValue = "";
  });

  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const outside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener("pointerdown", (e) => {
      pressedOutside = outside(e);
    });
    dialog.addEventListener("pointerup", (e) => {
      if (pressedOutside && outside(e)) closeDialogSmoothly(dialog);
    });
  }
}

/* ---------------------------------------------------------------------------
   Hero & Interactive Blueprint Console
   --------------------------------------------------------------------------- */
function renderHero() {
  document.getElementById("hero-name").textContent = PROFILE.name;
  document.getElementById("hero-headline").textContent = PROFILE.headline;
  document.getElementById("hero-lead").textContent = PROFILE.lead;

  const liveList = document.getElementById("hero-live-list");
  liveList.replaceChildren(
    ...PROFILE.liveSystems.map((s) =>
      el("li", {}, [
        el("a", { href: s.href, target: "_blank", rel: "noopener noreferrer" }, [
          el("span", { class: "live-dot", "aria-hidden": "true" }),
          el("span", { text: s.name }),
        ]),
      ])
    )
  );

  const tabBar = document.getElementById("console-tabs");
  const shortLabel = {
    "semibond-mes": "SemiBond-MES",
    "pressfit-master": "PressFit",
    "zhiwen-xueban": "智问学伴",
    "oms-aftersale": "OMS 售后",
  };

  const buttons = PROFILE.projects.map((p, idx) =>
    el("button", {
      type: "button",
      role: "tab",
      "data-id": p.id,
      "aria-selected": String(p.id === activeConsoleId),
      focusgroupstart: p.id === activeConsoleId ? "" : null,
      text: shortLabel[p.id] || p.name,
    })
  );
  tabBar.replaceChildren(...buttons);

  const selectConsole = (id, moveFocus = false) => {
    if (id === activeConsoleId) return;
    activeConsoleId = id;
    buttons.forEach((b) => {
      const sel = b.dataset.id === id;
      b.setAttribute("aria-selected", String(sel));
      b.toggleAttribute("focusgroupstart", sel);
      if (sel && moveFocus) b.focus();
    });
    withViewTransition(() => renderConsoleStage(id));
  };

  buttons.forEach((btn, idx) => {
    btn.addEventListener("click", () => selectConsole(btn.dataset.id, false));
    btn.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        selectConsole(PROFILE.projects[(idx + 1) % PROFILE.projects.length].id, true);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        selectConsole(PROFILE.projects[(idx - 1 + PROFILE.projects.length) % PROFILE.projects.length].id, true);
      } else if (e.key === "Home") {
        e.preventDefault();
        selectConsole(PROFILE.projects[0].id, true);
      } else if (e.key === "End") {
        e.preventDefault();
        selectConsole(PROFILE.projects[PROFILE.projects.length - 1].id, true);
      }
    });
  });

  renderConsoleStage(activeConsoleId);
}

function renderConsoleStage(projectId) {
  const project = PROFILE.projects.find((p) => p.id === projectId) || PROFILE.projects[0];
  const stage = document.getElementById("console-stage");

  const jumpBtn = el("a", {
    href: `#case-${project.id}`,
    class: "text-action",
    text: "查看案例详情",
  });
  jumpBtn.addEventListener("click", (e) => {
    const target = document.getElementById(`case-${project.id}`);
    if (!target) {
      e.preventDefault();
      applyFilter("all");
      setTimeout(() => {
        document.getElementById(`case-${project.id}`)?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    }
  });

  const deepBtn = el("button", {
    type: "button",
    class: "text-action",
    text: "架构细解",
  });
  deepBtn.addEventListener("click", () => openProjectDialog(project));

  stage.replaceChildren(
    el("div", { class: "console-svg-wrap", html: renderArchitectureSvg(project.id, "hero") }),
    el("div", { class: "console-meta" }, [
      el("div", { class: "console-stat-group" }, [
        el("span", { class: "console-stat-value", text: project.heroStat }),
        el("span", { class: "console-stat-label", text: `${project.heroStatLabel} · ${project.heroSub}` }),
      ]),
      el("div", { class: "console-actions" }, [jumpBtn, deepBtn]),
    ])
  );
}

/* ---------------------------------------------------------------------------
   About, Journey, Capabilities, Footer
   --------------------------------------------------------------------------- */
function renderProof() {
  document.getElementById("proof-grid").replaceChildren(
    ...PROFILE.proofPoints.map((m) =>
      el("div", { class: "proof-item" }, [
        el("dt", { text: m.label }),
        el("dd", {}, [
          document.createTextNode(m.value),
          el("span", { class: "proof-sub", text: m.sub }),
        ]),
      ])
    )
  );
}

function renderAbout() {
  document.getElementById("about-prose").replaceChildren(
    ...PROFILE.about.intro.map((text) => el("p", { text }))
  );

  document.getElementById("principles-list").replaceChildren(
    ...PROFILE.about.principles.map((p) =>
      el("div", { class: "principle-item" }, [
        el("dt", { text: p.title }),
        el("dd", { text: p.desc }),
      ])
    )
  );

  document.getElementById("tracks-stack").replaceChildren(
    ...PROFILE.about.tracks.map((t) =>
      el("article", { class: "track-band" }, [
        el("h3", { text: t.title }),
        el("p", { text: t.desc }),
        el("div", { class: "track-anchors", text: t.anchors }),
      ])
    )
  );
}

function renderJourney() {
  document.getElementById("timeline-list").replaceChildren(
    ...PROFILE.timeline.map((item) =>
      el("li", { class: "timeline-item reveal-on-scroll" }, [
        el("span", { class: "timeline-period", text: item.period }),
        el("div", { class: "timeline-body" }, [
          el("h3", { text: item.title }),
          el("p", { class: "timeline-place", text: item.place }),
          el("p", { class: "timeline-desc", text: item.desc }),
        ]),
      ])
    )
  );
}

function renderCapabilities() {
  document.getElementById("cap-grid").replaceChildren(
    ...PROFILE.capabilities.map((c) =>
      el("section", { class: "cap-column reveal-on-scroll" }, [
        el("h3", { text: c.area }),
        el("p", { text: c.summary }),
        el("ul", { class: "cap-list", role: "list" }, c.items.map((item) => el("li", { text: item }))),
      ])
    )
  );
}

function renderFooter() {
  document.getElementById("footer-focus").textContent = `${PROFILE.roleFocus} · ${PROFILE.copyright}`;
  const contactBtn = el("button", { type: "button", class: "btn-primary", text: "查看联系方式" });
  contactBtn.addEventListener("click", openContactDialog);

  document.getElementById("footer-links").replaceChildren(
    el("a", {
      href: PROFILE.github,
      target: "_blank",
      rel: "noopener noreferrer",
      class: "btn-ghost",
      text: "GitHub 主页",
    }),
    contactBtn
  );
}

/* ---------------------------------------------------------------------------
   Featured Work: Filter bar + Alternating Case Studies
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
}

function applyFilter(filterId) {
  if (filterId === activeFilter) return;
  activeFilter = filterId;
  document.querySelectorAll("#filter-bar button").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.filter === filterId));
  });
  withViewTransition(() => renderShowcase());
}

function renderShowcase() {
  const container = document.getElementById("showcase-list");
  const visible =
    activeFilter === "all"
      ? PROFILE.projects
      : PROFILE.projects.filter((p) => p.categories.includes(activeFilter));

  container.replaceChildren(
    ...visible.map((p, index) => {
      const article = el("article", {
        id: `case-${p.id}`,
        class: `showcase-item${index % 2 === 1 ? " is-reversed" : ""} reveal-on-scroll`,
        style: `view-transition-name: case-${p.id}`,
      });

      const badge = el("span", { class: `kind-badge${p.isLive ? "" : " is-intern"}` }, [
        p.isLive ? el("span", { class: "live-dot", "aria-hidden": "true" }) : null,
        el("span", { text: p.kindLabel }),
      ]);

      const bench = p.benchmarks
        ? el("div", { class: "bench-strip", "aria-label": "实测性能前后对比" }, [
            el("div", { class: "bench-legend", "aria-hidden": "true" }, [
              el("span", {}, [el("span", { class: "legend-dot is-before" }), document.createTextNode("优化前")]),
              el("span", {}, [el("span", { class: "legend-dot is-after" }), document.createTextNode("优化后")]),
            ]),
            ...p.benchmarks.map((b) =>
              el("div", { class: "bench-row" }, [
                el("div", { class: "bench-head" }, [
                  el("span", { text: b.label }),
                  el("strong", { text: `${b.before} → ${b.after} (${b.gain})` }),
                ]),
                el("div", { class: "bench-track", "aria-hidden": "true" }, [
                  b.inverse
                    ? el("div", { class: "bench-fill-before", style: `inline-size: ${b.beforePct}%` })
                    : null,
                  el("div", { class: "bench-fill-after", style: `inline-size: ${b.pct}%` }),
                  !b.inverse
                    ? el("div", { class: "bench-fill-before", style: `inline-size: ${b.beforePct}%` })
                    : null,
                ]),
              ])
            ),
          ])
        : null;

      const linkNodes = [];
      const deepBtn = el("button", { type: "button", class: "text-action", text: "展开架构细解" });
      deepBtn.addEventListener("click", () => openProjectDialog(p));
      linkNodes.push(deepBtn);

      if (p.liveUrl) {
        linkNodes.push(
          el("a", {
            class: "text-action",
            href: p.liveUrl,
            target: "_blank",
            rel: "noopener noreferrer",
            text: `线上演示（${p.liveUrl.replace("https://", "")}）`,
          })
        );
      }
      if (p.repoUrl) {
        linkNodes.push(
          el("a", {
            class: "text-action",
            href: p.repoUrl,
            target: "_blank",
            rel: "noopener noreferrer",
            text: "GitHub 源码",
          })
        );
      } else if (p.privateNote) {
        linkNodes.push(el("span", { class: "private-note", text: p.privateNote }));
      }

      const copyCol = el("div", { class: "showcase-copy" }, [
        el("div", { class: "showcase-top" }, [badge, el("span", { class: "showcase-period", text: p.period })]),
        el("h3", { text: p.name }),
        el("p", { class: "showcase-tagline", text: p.tagline }),
        el("p", { class: "showcase-summary", text: p.summary }),
        el("ul", { class: "showcase-points" }, p.highlights.map((h) => el("li", { text: h }))),
        bench,
        el(
          "dl",
          { class: "showcase-metrics" },
          p.metrics.map((m) => el("div", {}, [el("dt", { text: m.label }), el("dd", { text: m.value })]))
        ),
        el("div", { class: "showcase-links" }, linkNodes),
      ]);

      const diagBtn = el("button", {
        type: "button",
        class: "diagram-button",
        "aria-label": `放大查看 ${p.name} 架构图与工程细解`,
        html: renderArchitectureSvg(p.id, "case"),
      });
      diagBtn.addEventListener("click", () => openProjectDialog(p));

      const mediaCol = el("div", { class: "showcase-media" }, [
        diagBtn,
        el("div", { class: "media-caption" }, [
          el("span", { class: "stack-line", text: p.stack.slice(0, 6).join(" / ") }),
          el("span", { class: "expand-hint", text: "点击放大" }),
        ]),
      ]);

      article.append(copyCol, mediaCol);
      return article;
    })
  );
}

/* ---------------------------------------------------------------------------
   Modals (Project Deep-Dive & Contact)
   --------------------------------------------------------------------------- */
function openProjectDialog(project) {
  const dialog = document.getElementById("project-dialog");
  document.getElementById("project-dialog-title").textContent = project.deepDiveTitle;
  document.getElementById("project-dialog-sub").textContent = project.deepDiveSub;

  document.getElementById("project-dialog-body").replaceChildren(
    el("div", { class: "modal-diagram", html: renderArchitectureSvg(project.id, "modal") }),
    el(
      "div",
      { class: "deep-points" },
      project.deepDivePoints.map((pt) =>
        el("section", { class: "deep-point" }, [el("h3", { text: pt.title }), el("p", { text: pt.detail })])
      )
    )
  );

  const footNodes = [];
  if (project.liveUrl) {
    footNodes.push(
      el("a", {
        class: "btn-primary",
        href: project.liveUrl,
        target: "_blank",
        rel: "noopener noreferrer",
        text: "打开线上演示",
      })
    );
  }
  if (project.repoUrl) {
    footNodes.push(
      el("a", {
        class: "btn-ghost",
        href: project.repoUrl,
        target: "_blank",
        rel: "noopener noreferrer",
        text: "访问 GitHub 仓库",
      })
    );
  } else if (project.privateNote) {
    footNodes.push(el("span", { class: "private-note", text: project.privateNote }));
  }
  document.getElementById("project-dialog-foot").replaceChildren(...footNodes);

  dialog.showModal();
}

function openContactDialog() {
  const dialog = document.getElementById("contact-dialog");
  const copyEmailBtn = el("button", { type: "button", class: "contact-copy-btn", text: "复制" });
  copyEmailBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      showToast("已复制邮箱地址");
    } catch {
      showToast("当前浏览器不支持自动复制");
    }
  });

  document.getElementById("contact-dialog-body").replaceChildren(
    el("div", { class: "contact-rows" }, [
      el("div", { class: "contact-row" }, [
        el("span", { text: "GitHub" }),
        el("a", { href: PROFILE.github, target: "_blank", rel: "noopener noreferrer", text: PROFILE.githubLabel }),
      ]),
      el("div", { class: "contact-row" }, [
        el("span", { text: PROFILE.emailIsPlaceholder ? "邮箱（占位）" : "邮箱" }),
        el("div", { style: "display:flex;align-items:center;gap:8px" }, [
          el("strong", { text: PROFILE.email }),
          copyEmailBtn,
        ]),
      ]),
      el("div", { class: "contact-row" }, [
        el("span", { text: "常驻地" }),
        el("span", { text: PROFILE.location }),
      ]),
      ...PROFILE.liveSystems.map((s) =>
        el("div", { class: "contact-row" }, [
          el("span", { text: s.name }),
          el("a", { href: s.href, target: "_blank", rel: "noopener noreferrer", text: s.domain }),
        ])
      ),
    ])
  );

  dialog.showModal();
}

/* ---------------------------------------------------------------------------
   Progressive Enhancements: Sticky Header Fallback + Theme Toggle
   --------------------------------------------------------------------------- */
function initStickyHeaderFallback() {
  if (CSS.supports?.("container-type", "scroll-state")) return;
  const headerWrap = document.querySelector(".header-sticky-sentinel");
  if (!headerWrap) return;
  const onScroll = () => {
    headerWrap.classList.toggle("is-stuck", window.scrollY > 12);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

function initThemeToggle() {
  const meta = document.querySelector('meta[name="color-scheme"]');
  const btn = document.getElementById("theme-toggle");
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

  const getStored = () => {
    try {
      const v = localStorage.getItem("color-scheme");
      return v === "light" || v === "dark" ? v : null;
    } catch {
      return null;
    }
  };

  btn.addEventListener("click", () => {
    const rendered = getStored() || (systemDark.matches ? "dark" : "light");
    const target = rendered === "dark" ? "light" : "dark";
    const systemScheme = systemDark.matches ? "dark" : "light";
    const nextStored = target === systemScheme ? null : target;
    try {
      if (nextStored) localStorage.setItem("color-scheme", nextStored);
      else localStorage.removeItem("color-scheme");
    } catch {}
    meta.content = nextStored ?? "light dark";
    showToast(target === "dark" ? "已切换为深色主题" : "已切换为浅色主题");
  });

  window.addEventListener("storage", (e) => {
    if (e.key === "color-scheme") {
      meta.content = e.newValue === "light" || e.newValue === "dark" ? e.newValue : "light dark";
    }
  });
}

/* Bootstrap */
renderHero();
renderProof();
renderAbout();
renderFilterBar();
renderShowcase();
renderJourney();
renderCapabilities();
renderFooter();
wireDialog(document.getElementById("project-dialog"), document.getElementById("close-project-dialog"));
wireDialog(document.getElementById("contact-dialog"), document.getElementById("close-contact-dialog"));
document.getElementById("open-contact-btn").addEventListener("click", openContactDialog);
initStickyHeaderFallback();
initThemeToggle();
