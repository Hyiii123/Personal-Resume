/**
 * 高阶动效引擎（零依赖、纯 GPU 合成层、严格遵循 prefers-reduced-motion 与 pointer: fine）
 * 1. 弹簧阻尼 3D 光学云台倾斜 + 镜面高光追踪（Hero 示波器面板）
 * 2. 磁吸微位移按钮（.btn-primary / .nav-cta）
 * 3. 共享元素滑动胶囊指示器（Floating Nav / Console Tabs / Segmented Filter）
 * 4. 关键工程指标滚动触发精密里程表滚数（Expo-out 收敛到真实值）
 * 5. Scroll-driven 缺失时的轻量 IntersectionObserver 降级揭示
 */

const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const FINE_POINTER = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/**
 * 1. 弹簧阻尼 3D 光学云台倾斜（Hero Instrument Panel）
 */
export function initOpticalTilt(selector = ".instrument-panel") {
  if (REDUCED || !FINE_POINTER) return;
  const el = document.querySelector(selector);
  if (!el) return;

  const state = { rx: 0, ry: 0, trx: 0, try: 0, vx: 0, vy: 0 };
  const stiffness = 135;
  const damping = 18;
  let raf = 0;
  let last = 0;

  const tick = (ts) => {
    if (!last) last = ts;
    const dt = Math.min(0.032, (ts - last) / 1000);
    last = ts;

    const ax = (state.trx - state.rx) * stiffness - state.vx * damping;
    const ay = (state.try - state.ry) * stiffness - state.vy * damping;
    state.vx += ax * dt;
    state.vy += ay * dt;
    state.rx += state.vx * dt;
    state.ry += state.vy * dt;

    el.style.transform = `perspective(1200px) rotateX(${state.rx.toFixed(3)}deg) rotateY(${state.ry.toFixed(3)}deg) translateZ(0)`;

    const settled =
      Math.abs(state.rx - state.trx) < 0.01 &&
      Math.abs(state.ry - state.try) < 0.01 &&
      Math.abs(state.vx) < 0.02 &&
      Math.abs(state.vy) < 0.02;

    if (!settled) {
      raf = requestAnimationFrame(tick);
    } else {
      raf = 0;
      last = 0;
      if (state.trx === 0 && state.try === 0) el.style.transform = "";
    }
  };

  const kick = () => {
    if (!raf) raf = requestAnimationFrame(tick);
  };

  el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    state.try = (px - 0.5) * 6.5;
    state.trx = (0.5 - py) * 5.2;
    el.style.setProperty("--card-x", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--card-y", `${(py * 100).toFixed(1)}%`);
    kick();
  }, { passive: true });

  el.addEventListener("pointerleave", () => {
    state.trx = 0;
    state.try = 0;
    kick();
  }, { passive: true });
}

/**
 * 2. 弹簧磁吸微交互按钮
 */
export function initMagneticButtons(selector = ".btn-primary, .nav-cta") {
  if (REDUCED || !FINE_POINTER) return;
  document.querySelectorAll(selector).forEach((btn) => {
    if (btn.dataset.magneticBound) return;
    btn.dataset.magneticBound = "1";

    btn.addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.18;
      btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    }, { passive: true });

    btn.addEventListener("pointerleave", () => {
      btn.style.transform = "";
    }, { passive: true });
  });
}

/**
 * 3. 共享元素滑动胶囊指示器（Compositor translate3d + width）
 */
export function createSlidingPill(container, itemSelector, activeSelector, pillClass = "glide-pill") {
  if (!container) return { update() {} };

  let pill = container.querySelector(":scope > .glide-pill");
  if (!pill) {
    pill = document.createElement("span");
    pill.className = pillClass;
    pill.setAttribute("aria-hidden", "true");
    container.prepend(pill);
  }

  let hasPlaced = false;
  const update = (instant = false) => {
    const active = container.querySelector(activeSelector);
    if (!active) {
      pill.style.opacity = "0";
      return;
    }
    const cRect = container.getBoundingClientRect();
    const aRect = active.getBoundingClientRect();
    if (aRect.width === 0 || cRect.width === 0) return;

    const x = aRect.left - cRect.left + container.scrollLeft;
    const y = aRect.top - cRect.top + container.scrollTop;

    if (instant || !hasPlaced || REDUCED) {
      const prev = pill.style.transition;
      pill.style.transition = "none";
      pill.style.inlineSize = `${aRect.width.toFixed(1)}px`;
      pill.style.blockSize = `${aRect.height.toFixed(1)}px`;
      pill.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      pill.style.opacity = "1";
      pill.getBoundingClientRect();
      pill.style.transition = prev;
      hasPlaced = true;
    } else {
      pill.style.inlineSize = `${aRect.width.toFixed(1)}px`;
      pill.style.blockSize = `${aRect.height.toFixed(1)}px`;
      pill.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      pill.style.opacity = "1";
    }
  };

  const ro = new ResizeObserver(() => update(true));
  ro.observe(container);
  requestAnimationFrame(() => update(true));
  setTimeout(() => update(true), 220);

  return { update, destroy: () => ro.disconnect() };
}

/**
 * 4. 关键工程指标滚动进入时精密滚数（Expo-out）
 */
export function initMetricCounters() {
  if (REDUCED) return;
  const cells = [...document.querySelectorAll(".metric-cell dd")];
  if (!cells.length) return;

  const parseMetric = (node) => {
    const textNode = [...node.childNodes].find((n) => n.nodeType === Node.TEXT_NODE);
    if (!textNode) return null;
    const raw = textNode.nodeValue.trim();
    const m = raw.match(/^([\d,]+(?:\.\d+)?)(.*)$/);
    if (!m || m[2].includes("+")) return null;
    const numStr = m[1].replaceAll(",", "");
    const target = Number(numStr);
    if (!Number.isFinite(target)) return null;
    const decimals = (numStr.split(".")[1] || "").length;
    const hasComma = m[1].includes(",");
    return { textNode, raw, target, decimals, hasComma, suffix: m[2] };
  };

  const formatNum = (val, meta) => {
    const fixed = val.toFixed(meta.decimals);
    if (!meta.hasComma) return fixed + meta.suffix;
    const [intP, decP] = fixed.split(".");
    const commaInt = intP.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return (decP ? `${commaInt}.${decP}` : commaInt) + meta.suffix;
  };

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        io.unobserve(entry.target);
        const meta = parseMetric(entry.target);
        if (!meta) continue;
        const duration = 950;
        const start = performance.now();
        const step = (now) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
          meta.textNode.nodeValue = t === 1 ? meta.raw : formatNum(meta.target * eased, meta);
          if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    },
    { threshold: 0.4 }
  );

  cells.forEach((c) => io.observe(c));
}

/**
 * 5. Scroll-driven timeline & fallback reveals
 */
export function initScrollReveals() {
  const tl = document.querySelector(".horiz-timeline");
  if (tl) {
    if (REDUCED) {
      tl.classList.add("is-drawn");
    } else {
      const tlio = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            tl.classList.add("is-drawn");
            tlio.disconnect();
          }
        },
        { threshold: 0.2 }
      );
      tlio.observe(tl);
    }
  }

  const supportsScrollTimeline =
    CSS.supports?.("(animation-timeline: view()) and (animation-range: entry)");
  if (REDUCED || supportsScrollTimeline) return;

  const targets = document.querySelectorAll(".reveal");
  targets.forEach((el) => el.classList.add("is-pending-reveal"));
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.remove("is-pending-reveal");
          e.target.classList.add("is-revealed");
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );
  targets.forEach((el) => io.observe(el));
}

/**
 * 6. 鼠标微光追踪（全站背景 + 卡片镜面高光）
 */
export function initAmbientLight() {
  if (REDUCED || !FINE_POINTER) return;
  let raf = 0;
  let nx = 72;
  let ny = 24;
  window.addEventListener("pointermove", (e) => {
    nx = (e.clientX / window.innerWidth) * 100;
    ny = (e.clientY / window.innerHeight) * 100;
    if (!raf) {
      raf = requestAnimationFrame(() => {
        document.documentElement.style.setProperty("--spot-x", `${nx.toFixed(1)}%`);
        document.documentElement.style.setProperty("--spot-y", `${ny.toFixed(1)}%`);
        raf = 0;
      });
    }
  }, { passive: true });

  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest?.(".bento-tile, .plate, .cap-card, .tl-card");
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--card-x", `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
    card.style.setProperty("--card-y", `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
  }, { passive: true });
}
