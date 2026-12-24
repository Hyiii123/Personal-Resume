import { RESUME } from "./data/resume.js";
import { renderArchitectureSvg } from "./diagrams.js";

let currentPerspective = "all";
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

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2200);
}

/* ---------------------------------------------------------------------------
   Static Profile & Info Sections
   --------------------------------------------------------------------------- */
function renderStaticSections() {
  const liveLinksEl = document.getElementById("live-links");
  liveLinksEl.replaceChildren(
    ...RESUME.profile.liveSystems.map((item) =>
      el("li", {}, [
        el("a", { href: item.href, target: "_blank", rel: "noopener noreferrer" }, [
          el("span", { class: "live-dot", "aria-hidden": "true" }),
          el("span", { text: item.label }),
        ]),
      ])
    )
  );

  const contactList = document.getElementById("contact-list");
  for (const c of RESUME.profile.contacts) {
    const dt = el("dt", { text: c.label });
    let dd;
    if (c.href) {
      dd = el("dd", {}, [
        el("a", { href: c.href, target: "_blank", rel: "noopener noreferrer", text: c.value }),
      ]);
    } else if (c.copyable) {
      const btn = el("button", {
        type: "button",
        class: "copy-inline",
        text: c.value,
        "aria-label": `复制${c.label} ${c.value}`,
      });
      btn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(c.value);
          showToast(`已复制${c.label}`);
        } catch {
          showToast("当前环境不支持自动复制，请选中文本复制");
        }
      });
      dd = el("dd", {}, [btn]);
    } else {
      dd = el("dd", { class: c.placeholder ? "contact-placeholder" : "", text: c.value });
    }
    contactList.append(dt, dd);
  }

  const metricsGrid = document.getElementById("metrics-grid");
  metricsGrid.replaceChildren(
    ...RESUME.metrics.map((m) =>
      el("div", { class: "metric-item" }, [
        el("dt", { text: m.label }),
        el("dd", {}, [
          document.createTextNode(m.value),
          el("span", { class: "metric-sub", text: m.sub }),
        ]),
      ])
    )
  );

  const eduList = document.getElementById("education-list");
  eduList.replaceChildren(
    ...RESUME.education.map((e) =>
      el("div", { class: "info-entry" }, [
        el("strong", { text: e.title }),
        el("span", { class: "muted", text: e.period }),
        el("span", { text: e.detail }),
      ])
    )
  );

  const assetsList = document.getElementById("assets-list");
  assetsList.replaceChildren(
    ...RESUME.assets.map((a) =>
      el("div", { class: "info-entry" }, [
        el("strong", { text: a.title }),
        el("span", { text: a.detail }),
      ])
    )
  );

  const printFooter = document.getElementById("print-footer");
  if (printFooter) printFooter.textContent = RESUME.profile.printFooter;

  // Comparison Table
  const head = document.getElementById("comparison-head");
  const headRow = el("tr");
  RESUME.comparison.headers.forEach((h, i) => {
    headRow.append(el("th", { scope: "col", text: h, "data-col": String(i) }));
  });
  head.replaceChildren(headRow);

  const body = document.getElementById("comparison-body");
  body.replaceChildren(
    ...RESUME.comparison.rows.map((r) => {
      const tr = el("tr");
      tr.append(el("th", { scope: "row", text: r.dim }));
      r.vals.forEach((v) => tr.append(el("td", { text: v })));
      return tr;
    })
  );
}

/* ---------------------------------------------------------------------------
   Perspective-aware rendering (all / industrial / backend-ai)
   --------------------------------------------------------------------------- */
function renderPerspective(perspective) {
  currentPerspective = perspective;
  document.getElementById("role-title").textContent = RESUME.profile.roleByPerspective[perspective];
  document.getElementById("profile-summary").textContent = RESUME.profile.summaryByPerspective[perspective];
  document.getElementById("perspective-hint").textContent = RESUME.perspectiveHints[perspective];

  // Skills emphasis
  const skillsEl = document.getElementById("skills-list");
  skillsEl.replaceChildren(
    ...RESUME.skills.map((s) => {
      const matched = perspective === "all" || s.focus.includes(perspective);
      return el("section", { class: `skill-group${matched ? "" : " is-dimmed"}` }, [
        el("h3", { text: s.group }),
        el("p", { text: s.desc }),
        el("ul", { class: "skill-tags", role: "list" }, s.tags.map((t) => el("li", { text: t }))),
      ]);
    })
  );

  // Ordered & emphasized projects
  const sorted = [...RESUME.projects].sort(
    (a, b) => a.orderByPerspective[perspective] - b.orderByPerspective[perspective]
  );

  const projContainer = document.getElementById("projects-container");
  projContainer.replaceChildren(
    ...sorted.map((p) => {
      const isFeatured = p.featuredIn.includes(perspective);
      const card = el("article", {
        class: `project-card ${isFeatured ? "is-featured" : "is-secondary"}`,
        id: `project-${p.id}`,
      });

      const top = el("div", { class: "project-top" }, [
        el("div", { class: "project-title-block" }, [
          el("h3", { text: p.name }),
          el("p", { class: "project-domain", text: p.domain }),
        ]),
        el("div", { class: "project-meta" }, [
          el("span", { class: `status-chip${p.statusType === "intern" ? " is-intern" : ""}`, text: p.status }),
          el("span", { class: "project-date", text: p.date }),
        ]),
      ]);

      const overview = el("p", { class: "project-overview", text: p.overview });

      const bullets = el(
        "ul",
        { class: "project-bullets" },
        p.bullets.map((b) =>
          el("li", {}, [
            el("strong", { text: `${b.lead}：` }),
            el("span", { html: b.text }),
          ])
        )
      );

      const kpis = el(
        "dl",
        { class: "project-kpis" },
        p.kpis.map((k) =>
          el("div", {}, [el("dt", { text: k.label }), el("dd", { text: k.value })])
        )
      );

      const stack = el(
        "ul",
        { class: "project-stack", role: "list", "aria-label": `${p.name} 技术栈` },
        p.stack.map((t) => el("li", { text: t }))
      );

      const archBtn = el("button", {
        type: "button",
        class: "btn-arch no-print",
        text: "查看架构图与深层细节",
        "aria-label": `查看 ${p.name} 架构图与深层细节`,
      });
      archBtn.addEventListener("click", () => openArchDialog(p));

      const actionNodes = [archBtn];
      if (p.liveUrl) {
        actionNodes.push(
          el("a", {
            class: "project-link",
            href: p.liveUrl,
            target: "_blank",
            rel: "noopener noreferrer",
            text: `线上演示：${p.liveUrl.replace("https://", "")}`,
          })
        );
      }
      if (p.repoUrl) {
        actionNodes.push(
          el("a", {
            class: "project-link",
            href: p.repoUrl,
            target: "_blank",
            rel: "noopener noreferrer",
            text: "GitHub 源码",
          })
        );
      } else if (p.privateNote) {
        actionNodes.push(el("span", { class: "project-private-note", text: p.privateNote }));
      }
      const actions = el("div", { class: "project-actions" }, actionNodes);

      card.append(top, overview, bullets, kpis, stack, actions);
      return card;
    })
  );
}

/* ---------------------------------------------------------------------------
   Accessible Perspective Tabs (supports native focusgroup + fallback keys)
   --------------------------------------------------------------------------- */
function initPerspectiveTabs() {
  const tablist = document.querySelector(".tablist");
  const tabs = [...tablist.querySelectorAll('button[data-perspective]')];

  function selectTab(target, moveFocus = false) {
    for (const tab of tabs) {
      const selected = tab === target;
      tab.setAttribute("aria-selected", String(selected));
      tab.toggleAttribute("focusgroupstart", selected);
    }
    target.scrollIntoView({ block: "nearest", inline: "nearest", container: "nearest" });
    if (moveFocus) target.focus();
    renderPerspective(target.dataset.perspective);
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => selectTab(tab, false));
    // Ensure arrow-key navigation works even in browsers without native focusgroup
    tab.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        selectTab(tabs[(idx + 1) % tabs.length], true);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        selectTab(tabs[(idx - 1 + tabs.length) % tabs.length], true);
      } else if (e.key === "Home") {
        e.preventDefault();
        selectTab(tabs[0], true);
      } else if (e.key === "End") {
        e.preventDefault();
        selectTab(tabs[tabs.length - 1], true);
      }
    });
  });
}

/* ---------------------------------------------------------------------------
   Native <dialog> Architecture Modal (with Safari closedby light-dismiss fallback)
   --------------------------------------------------------------------------- */
function openArchDialog(project) {
  const dialog = document.getElementById("arch-dialog");
  document.getElementById("arch-dialog-title").textContent = project.archTitle;
  document.getElementById("arch-dialog-subtitle").textContent = project.archSubtitle;

  const body = document.getElementById("arch-dialog-body");
  const diagramBox = el("div", { class: "diagram-box", html: renderArchitectureSvg(project.id) });

  const detailSection = el("section", { class: "dialog-section" }, [
    el("h2", { text: "关键工程实现与量化依据" }),
    el(
      "ul",
      { class: "dialog-highlights" },
      project.archDetails.map((d) =>
        el("li", {}, [el("strong", { text: `${d.lead}：` }), el("span", { html: d.text })])
      )
    ),
  ]);

  body.replaceChildren(diagramBox, detailSection);

  const foot = document.getElementById("arch-dialog-foot");
  const footNodes = [];
  if (project.liveUrl) {
    footNodes.push(
      el("a", {
        class: "primary",
        href: project.liveUrl,
        target: "_blank",
        rel: "noopener noreferrer",
        text: "打开线上运行演示",
      })
    );
  }
  if (project.repoUrl) {
    footNodes.push(
      el("a", {
        href: project.repoUrl,
        target: "_blank",
        rel: "noopener noreferrer",
        text: "访问 GitHub 仓库",
      })
    );
  } else if (project.privateNote) {
    footNodes.push(el("span", { class: "project-private-note", text: project.privateNote }));
  }
  foot.replaceChildren(...footNodes);

  dialog.showModal();
}

function initDialogFallback() {
  const dialog = document.getElementById("arch-dialog");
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
      if (pressedOutside && outside(e)) dialog.close();
    });
  }
}

/* ---------------------------------------------------------------------------
   Two-state OS-aware Color Scheme Toggle (per modern-web-guidance)
   --------------------------------------------------------------------------- */
function initThemeToggle() {
  const meta = document.querySelector('meta[name="color-scheme"]');
  const btn = document.getElementById("theme-toggle");
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

  function getStored() {
    try {
      const v = localStorage.getItem("color-scheme");
      return v === "light" || v === "dark" ? v : null;
    } catch {
      return null;
    }
  }

  function applyMeta(value) {
    meta.content = value ?? "light dark";
  }

  function currentRendered() {
    const stored = getStored();
    if (stored) return stored;
    return systemDark.matches ? "dark" : "light";
  }

  btn.addEventListener("click", () => {
    const target = currentRendered() === "dark" ? "light" : "dark";
    const systemScheme = systemDark.matches ? "dark" : "light";
    const nextStored = target === systemScheme ? null : target;
    try {
      if (nextStored) localStorage.setItem("color-scheme", nextStored);
      else localStorage.removeItem("color-scheme");
    } catch {}
    applyMeta(nextStored);
    showToast(target === "dark" ? "已切换为深色主题" : "已切换为浅色主题");
  });

  window.addEventListener("storage", (e) => {
    if (e.key === "color-scheme") {
      applyMeta(e.newValue === "light" || e.newValue === "dark" ? e.newValue : null);
    }
  });
}

/* ---------------------------------------------------------------------------
   Print / Export A4 PDF
   --------------------------------------------------------------------------- */
function initPrintButton() {
  const btn = document.getElementById("print-btn");
  btn.addEventListener("click", () => {
    window.print();
  });
}

/* Bootstrap */
renderStaticSections();
renderPerspective(currentPerspective);
initPerspectiveTabs();
initDialogFallback();
initThemeToggle();
initPrintButton();
