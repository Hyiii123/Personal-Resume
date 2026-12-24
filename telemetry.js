/**
 * 高清 DPI 实时工程遥测与物理曲线 Canvas 渲染器
 * - SemiBond-MES：TCB 热压键合 力/温度/Z坍塌 50Hz 曲线与 Golden μ±3σ 包络
 * - PressFit-Master：幂律伺服压装 F(z) 位移-力包络走廊
 * - 智问学伴：2C8G 压测前后吞吐跃升曲线与 5.5ms P50 延迟基线
 * - OMS 售后：售后单状态机与 RocketMQ 异步流转脉冲
 * 遵循 WCAG 2.2.2：支持播放/暂停与 prefers-reduced-motion 静态呈现
 */

function readPalette() {
  const isDark =
    document.querySelector('meta[name="color-scheme"]')?.content === "dark";
  const fontMono = '"JetBrains Mono", "Cascadia Mono", "SFMono-Regular", "Consolas", ui-monospace, monospace';
  const fontSans = '"PingFang SC", "HarmonyOS Sans SC", "Microsoft YaHei UI", "Microsoft YaHei", system-ui, sans-serif';
  if (!isDark) {
    // 方案 B · 宣纸柔白 × 深松石青
    return {
      bg: "#F8F7F3",
      grid: "rgba(29, 35, 42, 0.075)",
      ink: "#1D232A",
      muted: "#5B6470",
      soft: "#6C7582",
      accent: "#245B63",
      accentFill: "rgba(36, 91, 99, 0.12)",
      signal: "#2E7D5B",
      warn: "#A96E24",
      before: "rgba(91, 100, 112, 0.42)",
      mono: fontMono,
      sans: fontSans,
    };
  }
  // 方案 C · 雾炭灰 × 雾面钢青（低对比柔和夜间）
  return {
    bg: "#181C22",
    grid: "rgba(225, 230, 237, 0.075)",
    ink: "#E1E6ED",
    muted: "#96A0AF",
    soft: "#7C8695",
    accent: "#7FA6D6",
    accentFill: "rgba(127, 166, 214, 0.15)",
    signal: "#6BB39B",
    warn: "#C9A46A",
    before: "rgba(150, 160, 175, 0.36)",
    mono: fontMono,
    sans: fontSans,
  };
}

function drawGrid(ctx, w, h, pad, pal, rows = 4, cols = 6) {
  ctx.strokeStyle = pal.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= rows; i++) {
    const y = pad.t + ((h - pad.t - pad.b) * i) / rows;
    ctx.moveTo(pad.l, y);
    ctx.lineTo(w - pad.r, y);
  }
  for (let j = 0; j <= cols; j++) {
    const x = pad.l + ((w - pad.l - pad.r) * j) / cols;
    ctx.moveTo(x, pad.t);
    ctx.lineTo(x, h - pad.b);
  }
  ctx.stroke();
}

// Precompute static waveform lookup tables once (Float32Array, zero per-frame trig)
const SAMPLE_N = 120;
const SEMIBOND_FORCE = new Float32Array(SAMPLE_N + 1);
const SEMIBOND_TEMP = new Float32Array(SAMPLE_N + 1);
for (let i = 0; i <= SAMPLE_N; i++) {
  const u = i / SAMPLE_N;
  SEMIBOND_FORCE[i] =
    u < 0.14
      ? 0.08 + (u / 0.14) * 0.12
      : u < 0.28
        ? 0.2 + ((u - 0.14) / 0.14) * 0.62
        : u < 0.72
          ? 0.82 + Math.sin(u * 38) * 0.015 + Math.cos(u * 17) * 0.008
          : u < 0.86
            ? 0.82 - ((u - 0.72) / 0.14) * 0.68
            : 0.14 - ((u - 0.86) / 0.14) * 0.06;
  SEMIBOND_TEMP[i] =
    u < 0.22
      ? 0.22 + (u / 0.22) * 0.68
      : u < 0.74
        ? 0.9 + Math.sin(u * 22) * 0.009
        : 0.9 - ((u - 0.74) / 0.26) * 0.52;
}

function drawSemibond(ctx, w, h, phase, hoverX, pal) {
  const pad = { l: 44, r: 18, t: 30, b: 30 };
  const pw = w - pad.l - pad.r;
  const ph = h - pad.t - pad.b;
  drawGrid(ctx, w, h, pad, pal, 4, 6);

  const N = 120;
  // Precomputed once on module load — zero Math.sin/cos churn per frame
  const fPts = SEMIBOND_FORCE;
  const tPts = SEMIBOND_TEMP;

  // Golden ±3σ envelope band
  ctx.fillStyle = pal.accentFill;
  ctx.beginPath();
  for (let i = 0; i <= N; i++) {
    const x = pad.l + (i / N) * pw;
    const y = pad.t + (1 - Math.min(1, fPts[i] + 0.065)) * ph;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  for (let i = N; i >= 0; i--) {
    const x = pad.l + (i / N) * pw;
    const y = pad.t + (1 - Math.max(0, fPts[i] - 0.065)) * ph;
    ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  // Box Window inspection zone
  const bx1 = pad.l + pw * 0.3;
  const bx2 = pad.l + pw * 0.68;
  ctx.strokeStyle = pal.signal;
  ctx.globalAlpha = 0.45;
  ctx.setLineDash([4, 4]);
  ctx.strokeRect(bx1, pad.t + ph * 0.06, bx2 - bx1, ph * 0.26);
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;

  // Temperature curve (secondary)
  ctx.strokeStyle = pal.warn;
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i <= N; i++) {
    const x = pad.l + (i / N) * pw;
    const y = pad.t + (1 - tPts[i]) * ph;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Live force curve up to phase
  const limit = Math.max(2, Math.floor(phase * N));
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let i = 0; i <= limit; i++) {
    const x = pad.l + (i / N) * pw;
    const y = pad.t + (1 - fPts[i]) * ph;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Active head marker
  const hx = pad.l + (limit / N) * pw;
  const hy = pad.t + (1 - fPts[limit]) * ph;
  ctx.fillStyle = pal.accent;
  ctx.beginPath();
  ctx.arc(hx, hy, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(hx, hy, 7.5, 0, Math.PI * 2);
  ctx.globalAlpha = 0.35;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Labels & axes
  ctx.font = `600 10px ${pal.mono}`;
  ctx.fillStyle = pal.soft;
  ctx.textAlign = "right";
  ["180N", "135N", "90N", "45N", "0N"].forEach((lbl, idx) => {
    ctx.fillText(lbl, pad.l - 7, pad.t + (ph * idx) / 4 + 3.5);
  });
  ctx.textAlign = "left";
  ctx.fillStyle = pal.signal;
  ctx.fillText("BOX WINDOW", bx1 + 2, pad.t + ph * 0.06 - 5);
  ctx.fillStyle = pal.muted;
  ctx.fillText("Force (N) · Golden ±3σ", pad.l, 17);
  ctx.textAlign = "right";
  ctx.fillStyle = pal.warn;
  ctx.fillText("Head Temp (°C)", w - pad.r, 17);
  ctx.fillStyle = pal.soft;
  ctx.fillText("50 Hz · Zero-GC 32B", w - pad.r, h - 10);
  ctx.textAlign = "left";
  ctx.fillText("0.0s", pad.l, h - 10);
  ctx.fillText("2.4s", pad.l + pw * 0.5 - 12, h - 10);

  // Interactive hover crosshair
  if (hoverX !== null && hoverX >= pad.l && hoverX <= w - pad.r) {
    const u = (hoverX - pad.l) / pw;
    const idx = Math.min(N, Math.max(0, Math.round(u * N)));
    const fVal = (fPts[idx] * 180).toFixed(1);
    const tVal = (120 + tPts[idx] * 200).toFixed(0);
    ctx.strokeStyle = pal.muted;
    ctx.globalAlpha = 0.5;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(hoverX, pad.t);
    ctx.lineTo(hoverX, h - pad.b);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    const tip = `${(u * 2.4).toFixed(2)}s  ${fVal}N  ${tVal}°C`;
    ctx.font = `600 10.5px ${pal.mono}`;
    const tw = ctx.measureText(tip).width + 14;
    const tx = Math.min(w - pad.r - tw, Math.max(pad.l, hoverX - tw / 2));
    ctx.fillStyle = pal.bg;
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 1;
    ctx.fillRect(tx, pad.t + 6, tw, 20);
    ctx.strokeRect(tx, pad.t + 6, tw, 20);
    ctx.fillStyle = pal.ink;
    ctx.textAlign = "left";
    ctx.fillText(tip, tx + 7, pad.t + 20);
  }
}

function drawPressfit(ctx, w, h, phase, hoverX, pal) {
  const pad = { l: 46, r: 18, t: 30, b: 30 };
  const pw = w - pad.l - pad.r;
  const ph = h - pad.t - pad.b;
  drawGrid(ctx, w, h, pad, pal, 4, 6);

  const fNom = 8.4;
  const curve = (p) => {
    const val = 0.8 + (fNom - 0.8) * Math.pow(p, 1.25);
    const ripple = p > 0.2 && p < 0.85 ? Math.sin(p * 34) * 0.14 : 0;
    return val + ripple;
  };
  const maxF = 10.5;
  const N = 120;

  // ±10% power-law envelope with 0.4 kN safety floor
  ctx.fillStyle = pal.accentFill;
  ctx.beginPath();
  for (let i = 0; i <= N; i++) {
    const p = i / N;
    const base = 0.8 + (fNom - 0.8) * Math.pow(p, 1.25);
    const band = Math.max(0.4, base * 0.1);
    const x = pad.l + p * pw;
    const y = pad.t + (1 - Math.min(maxF, base + band) / maxF) * ph;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  for (let i = N; i >= 0; i--) {
    const p = i / N;
    const base = 0.8 + (fNom - 0.8) * Math.pow(p, 1.25);
    const band = Math.max(0.4, base * 0.1);
    const x = pad.l + p * pw;
    const y = pad.t + (1 - Math.max(0, base - band) / maxF) * ph;
    ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  // Final acceptance window
  const wx = pad.l + pw * 0.88;
  const wy = pad.t + (1 - 9.2 / maxF) * ph;
  const ww = pw * 0.11;
  const wh = (1.6 / maxF) * ph;
  ctx.strokeStyle = pal.signal;
  ctx.lineWidth = 1.4;
  ctx.strokeRect(wx, wy, ww, wh);

  // Live trace
  const limit = Math.max(2, Math.floor(phase * N));
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  for (let i = 0; i <= limit; i++) {
    const p = i / N;
    const x = pad.l + p * pw;
    const y = pad.t + (1 - curve(p) / maxF) * ph;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();

  const hp = limit / N;
  const hx = pad.l + hp * pw;
  const hy = pad.t + (1 - curve(hp) / maxF) * ph;
  ctx.fillStyle = pal.signal;
  ctx.beginPath();
  ctx.arc(hx, hy, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = `600 10px ${pal.mono}`;
  ctx.fillStyle = pal.soft;
  ctx.textAlign = "right";
  ["10.5", "7.9", "5.3", "2.6", "0 kN"].forEach((lbl, idx) => {
    ctx.fillText(lbl, pad.l - 7, pad.t + (ph * idx) / 4 + 3.5);
  });
  ctx.textAlign = "left";
  ctx.fillStyle = pal.muted;
  ctx.fillText("F(z) = 0.8 + (F_nom − 0.8)·p^1.25", pad.l, 17);
  ctx.textAlign = "right";
  ctx.fillStyle = pal.signal;
  ctx.fillText("OK WINDOW", w - pad.r, 17);
  ctx.textAlign = "center";
  ctx.fillStyle = pal.soft;
  ctx.fillText("60FPS · 24B struct", pad.l + pw * 0.5, h - 10);
  ctx.textAlign = "left";
  ctx.fillText("0 mm", pad.l, h - 10);
  ctx.textAlign = "right";
  ctx.fillText("42 mm", w - pad.r, h - 10);

  if (hoverX !== null && hoverX >= pad.l && hoverX <= w - pad.r) {
    const p = (hoverX - pad.l) / pw;
    const tip = `z=${(p * 42).toFixed(1)}mm  F=${curve(p).toFixed(2)}kN`;
    ctx.strokeStyle = pal.muted;
    ctx.globalAlpha = 0.5;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(hoverX, pad.t);
    ctx.lineTo(hoverX, h - pad.b);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    ctx.font = `600 10.5px ${pal.mono}`;
    const tw = ctx.measureText(tip).width + 14;
    const tx = Math.min(w - pad.r - tw, Math.max(pad.l, hoverX - tw / 2));
    ctx.fillStyle = pal.bg;
    ctx.strokeStyle = pal.accent;
    ctx.fillRect(tx, pad.t + 6, tw, 20);
    ctx.strokeRect(tx, pad.t + 6, tw, 20);
    ctx.fillStyle = pal.ink;
    ctx.textAlign = "left";
    ctx.fillText(tip, tx + 7, pad.t + 20);
  }
}

function drawZhiwen(ctx, w, h, phase, hoverX, pal) {
  const pad = { l: 48, r: 18, t: 30, b: 32 };
  const pw = w - pad.l - pad.r;
  const ph = h - pad.t - pad.b;
  drawGrid(ctx, w, h, pad, pal, 4, 4);

  const labels = ["50 并发", "100 并发", "200 并发", "500 峰值"];
  const before = [168.2, 385.6, 451.6, 696.9];
  const after = [274.5, 643.0, 1141.2, 860.9];
  const maxVal = 1250;
  const groupW = pw / labels.length;
  const barW = Math.min(28, groupW * 0.28);
  const progress = Math.min(1, phase * 1.15);

  labels.forEach((lbl, i) => {
    const cx = pad.l + groupW * (i + 0.5);
    const bh = (before[i] / maxVal) * ph * progress;
    const ah = (after[i] / maxVal) * ph * progress;

    ctx.fillStyle = pal.before;
    ctx.fillRect(cx - barW - 3, pad.t + ph - bh, barW, bh);

    ctx.fillStyle = i === 2 ? pal.signal : pal.accent;
    ctx.fillRect(cx + 3, pad.t + ph - ah, barW, ah);

    ctx.font = `600 9.8px ${pal.mono}`;
    ctx.fillStyle = pal.ink;
    ctx.textAlign = "center";
    if (progress > 0.7) {
      ctx.fillText(Math.round(after[i]).toString(), cx + 3 + barW / 2, pad.t + ph - ah - 6);
    }

    ctx.font = `500 10px ${pal.sans}`;
    ctx.fillStyle = pal.soft;
    ctx.fillText(lbl, cx, h - 11);
  });

  // 100ms baseline annotation
  ctx.font = `600 10px ${pal.mono}`;
  ctx.fillStyle = pal.soft;
  ctx.textAlign = "right";
  ["1250", "938", "625", "313", "0 QPS"].forEach((lbl, idx) => {
    ctx.fillText(lbl, pad.l - 7, pad.t + (ph * idx) / 4 + 3.5);
  });
  ctx.textAlign = "left";
  ctx.fillStyle = pal.muted;
  ctx.fillText("实测吞吐 A/B（灰: 优化前 · 蓝/绿: 优化后）", pad.l, 17);
  ctx.textAlign = "right";
  ctx.fillStyle = pal.signal;
  ctx.fillText("ECS P50 = 5.5ms", w - pad.r, 17);

  if (hoverX !== null && hoverX >= pad.l && hoverX <= w - pad.r) {
    const idx = Math.min(3, Math.max(0, Math.floor(((hoverX - pad.l) / pw) * 4)));
    const tip = `${labels[idx]}: ${before[idx]} → ${after[idx]} QPS`;
    ctx.font = `600 10.5px ${pal.mono}`;
    const tw = ctx.measureText(tip).width + 14;
    const tx = Math.min(w - pad.r - tw, Math.max(pad.l, hoverX - tw / 2));
    ctx.fillStyle = pal.bg;
    ctx.strokeStyle = pal.accent;
    ctx.fillRect(tx, pad.t + 6, tw, 20);
    ctx.strokeRect(tx, pad.t + 6, tw, 20);
    ctx.fillStyle = pal.ink;
    ctx.textAlign = "left";
    ctx.fillText(tip, tx + 7, pad.t + 20);
  }
}

function drawOms(ctx, w, h, phase, _hoverX, pal) {
  const pad = { l: 22, r: 22, t: 30, b: 30 };
  drawGrid(ctx, w, h, pad, pal, 4, 6);

  const nodes = [
    { x: 0.11, y: 0.52, t: "售后创建", s: "后台 / 小程序" },
    { x: 0.31, y: 0.52, t: "幂等防重", s: "@RepeatSubmit" },
    { x: 0.52, y: 0.52, t: "状态机锁", s: "ReentrantLock", accent: true },
    { x: 0.73, y: 0.32, t: "聚水潭云仓", s: "RPC 同步" },
    { x: 0.73, y: 0.72, t: "RocketMQ", s: "异步通知" },
    { x: 0.91, y: 0.52, t: "最终一致", s: "已审核完结", signal: true },
  ];

  const edges = [
    [0, 1],
    [1, 2],
    [2, 3],
    [2, 4],
    [3, 5],
    [4, 5],
  ];

  // Draw edges
  ctx.lineWidth = 1.6;
  edges.forEach(([a, b]) => {
    const na = nodes[a];
    const nb = nodes[b];
    ctx.strokeStyle = pal.before;
    ctx.beginPath();
    ctx.moveTo(na.x * w, na.y * h);
    ctx.lineTo(nb.x * w, nb.y * h);
    ctx.stroke();
  });

  // Animated traveling packet along upper & lower paths
  const seg = phase;
  const drawPacket = (path) => {
    const total = path.length - 1;
    const scaled = seg * total;
    const idx = Math.min(total - 1, Math.floor(scaled));
    const localT = scaled - idx;
    const p0 = nodes[path[idx]];
    const p1 = nodes[path[idx + 1]];
    const px = (p0.x + (p1.x - p0.x) * localT) * w;
    const py = (p0.y + (p1.y - p0.y) * localT) * h;
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.signal;
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  };
  drawPacket([0, 1, 2, 3, 5]);
  drawPacket([0, 1, 2, 4, 5]);

  // Draw nodes
  nodes.forEach((n) => {
    const nx = n.x * w;
    const ny = n.y * h;
    const bw = Math.min(100, w * 0.16);
    const bh = 46;
    ctx.fillStyle = n.accent ? pal.accentFill : n.signal ? pal.bg : pal.bg;
    ctx.strokeStyle = n.accent ? pal.accent : n.signal ? pal.signal : pal.before;
    ctx.lineWidth = n.accent || n.signal ? 1.8 : 1.2;
    ctx.beginPath();
    ctx.roundRect(nx - bw / 2, ny - bh / 2, bw, bh, 6);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.font = `650 11px ${pal.sans}`;
    ctx.fillStyle = n.accent ? pal.accent : n.signal ? pal.signal : pal.ink;
    ctx.fillText(n.t, nx, ny - 2);
    ctx.font = `500 8.8px ${pal.mono}`;
    ctx.fillStyle = pal.soft;
    ctx.fillText(n.s, nx, ny + 13);
  });

  ctx.textAlign = "left";
  ctx.font = `600 10px ${pal.mono}`;
  ctx.fillStyle = pal.muted;
  ctx.fillText("订单售后状态机 · 跨系统最终一致性", pad.l, 17);
  ctx.textAlign = "right";
  ctx.fillStyle = pal.signal;
  ctx.fillText("11 TestAfterSale*", w - pad.r, 17);
}

const RENDERERS = {
  "semibond-mes": drawSemibond,
  "pressfit-master": drawPressfit,
  "zhiwen-xueban": drawZhiwen,
  "oms-aftersale": drawOms,
};

/**
 * 挂载单个工程曲线画布，内置：
 * - IntersectionObserver 可见性门控（离屏 0 FPS / 0 CPU）
 * - visibilitychange 后台标签暂停
 * - 30fps 节流 & DPR 上限 1.5（锐利且省 GPU）
 * - animateOnHover 模式：下方展板默认展示清晰完整帧，悬停时实时演进
 */
export function mountTelemetryCanvas(canvas, initialProjectId, options = {}) {
  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hoverOnly = Boolean(options.hoverOnly);
  let projectId = initialProjectId;
  let paused = options.paused ?? reduced;
  let isVisible = true;
  let isHovered = false;
  let phase = hoverOnly || reduced ? 1 : 0.72;
  let hoverX = null;
  let rafId = 0;
  let lastTs = 0;
  let lastDraw = 0;
  let destroyed = false;

  const shouldAnimate = () =>
    !destroyed && !paused && !reduced && isVisible && !document.hidden && (!hoverOnly || isHovered);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(260, Math.round(rect.width || 520));
    const h = Math.max(190, Math.round(rect.height || 236));
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  };

  let size = resize();
  let pal = readPalette();

  const drawFrame = () => {
    ctx.clearRect(0, 0, size.w, size.h);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, size.w, size.h);
    const fn = RENDERERS[projectId] || drawSemibond;
    fn(ctx, size.w, size.h, phase, hoverX, pal);
  };

  const loop = (ts) => {
    rafId = 0;
    if (!shouldAnimate()) {
      lastTs = 0;
      return;
    }
    // 30fps cap — smooth for slow oscilloscope sweeps, half the GPU cost
    if (ts - lastDraw >= 32) {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.08, (ts - lastTs) / 1000);
      lastTs = ts;
      lastDraw = ts;
      const speed = projectId === "zhiwen-xueban" ? 0.34 : 0.22;
      phase = (phase + dt * speed) % 1;
      drawFrame();
    }
    rafId = requestAnimationFrame(loop);
  };

  const syncLoop = () => {
    if (shouldAnimate()) {
      if (!rafId) {
        lastTs = 0;
        rafId = requestAnimationFrame(loop);
      }
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
      lastTs = 0;
    }
  };

  let hoverRaf = 0;
  const onMove = (e) => {
    const r = canvas.getBoundingClientRect();
    hoverX = e.clientX - r.left;
    if (!shouldAnimate() && !hoverRaf) {
      hoverRaf = requestAnimationFrame(() => {
        hoverRaf = 0;
        if (!destroyed) drawFrame();
      });
    }
  };
  const onEnter = () => {
    isHovered = true;
    if (hoverOnly && !paused && !reduced) {
      phase = 0.08;
      syncLoop();
    }
  };
  const onLeave = () => {
    isHovered = false;
    hoverX = null;
    if (hoverOnly) {
      phase = 1;
      syncLoop();
      drawFrame();
    } else if (!shouldAnimate()) {
      drawFrame();
    }
  };
  const onVisChange = () => syncLoop();

  const ro = new ResizeObserver(() => {
    size = resize();
    drawFrame();
  });
  const io = new IntersectionObserver(
    (entries) => {
      isVisible = Boolean(entries[0]?.isIntersecting);
      syncLoop();
    },
    { threshold: 0.05 }
  );

  ro.observe(canvas);
  io.observe(canvas);
  canvas.addEventListener("pointermove", onMove, { passive: true });
  canvas.addEventListener("pointerenter", onEnter, { passive: true });
  canvas.addEventListener("pointerleave", onLeave, { passive: true });
  document.addEventListener("visibilitychange", onVisChange);

  drawFrame();
  syncLoop();

  return {
    setProject(nextId) {
      projectId = nextId;
      phase = paused || reduced || hoverOnly ? 1 : 0.14;
      drawFrame();
      syncLoop();
    },
    setPaused(nextPaused) {
      paused = nextPaused;
      if (paused && phase < 0.85) phase = 1;
      syncLoop();
      drawFrame();
    },
    redraw() {
      pal = readPalette();
      drawFrame();
    },
    destroy() {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (hoverRaf) cancelAnimationFrame(hoverRaf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerenter", onEnter);
      canvas.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisChange);
    },
  };
}
