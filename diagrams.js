/**
 * 精密工程蓝图风格内联 SVG 架构简图（自动跟随浅/深色主题变量）
 */

function escapeXml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function box(x, y, w, h, title, sub, accent = false) {
  const stroke = accent ? "var(--accent)" : "var(--rule-strong)";
  const fill = accent ? "var(--accent-tint)" : "var(--surface)";
  const titleFill = accent ? "var(--accent)" : "var(--ink)";
  const sw = accent ? 1.8 : 1.2;
  const cx = x + w / 2;
  const subLines = sub ? String(sub).split("\n") : [];
  const lineGap = 13;
  const titleOffset = subLines.length === 0 ? 4 : subLines.length === 1 ? -4 : -10;
  const titleY = y + h / 2 + titleOffset;
  const subStartY = titleY + 15;
  const subSvg = subLines
    .map((line, i) => `<tspan x="${cx}" y="${subStartY + i * lineGap}">${escapeXml(line)}</tspan>`)
    .join("");
  return `
    <g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>
      <text x="${cx}" y="${titleY}" text-anchor="middle" font-size="12" font-weight="700" fill="${titleFill}">${escapeXml(title)}</text>
      ${subLines.length ? `<text text-anchor="middle" font-size="10" fill="var(--ink-secondary)">${subSvg}</text>` : ""}
    </g>
  `;
}

function arrow(x1, y1, x2, y2, label = "", lx = 0, ly = 0) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = 6;
  const ax1 = x2 - head * Math.cos(angle - Math.PI / 6);
  const ay1 = y2 - head * Math.sin(angle - Math.PI / 6);
  const ax2 = x2 - head * Math.cos(angle + Math.PI / 6);
  const ay2 = y2 - head * Math.sin(angle + Math.PI / 6);
  return `
    <g>
      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--rule-strong)" stroke-width="1.35"/>
      <polygon points="${x2},${y2} ${ax1.toFixed(1)},${ay1.toFixed(1)} ${ax2.toFixed(1)},${ay2.toFixed(1)}" fill="var(--rule-strong)"/>
      ${label ? `<text x="${lx}" y="${ly}" text-anchor="middle" font-size="9.5" fill="var(--ink-tertiary)">${escapeXml(label)}</text>` : ""}
    </g>
  `;
}

export function renderArchitectureSvg(projectId) {
  if (projectId === "semibond-mes") {
    return `
      <svg viewBox="0 0 740 248" role="img" aria-labelledby="svg-sb-t svg-sb-d" xmlns="http://www.w3.org/2000/svg">
        <title id="svg-sb-t">SemiBond-MES 四层全链路架构图</title>
        <desc id="svg-sb-d">3 台虚拟 TCB 机台经 HSMS/SECS-II 与 Bulkhead EAP 集群通信，流经 RMS SHA-256 验真和 FDC 质检，落盘 SQLite WAL 与 PostgreSQL 16，并推送至 Vue 3 数字孪生与 Prometheus。</desc>
        ${box(12, 24, 146, 56, "TCB-HBM-01", "HSMS Passive :5001")}
        ${box(12, 96, 146, 56, "TCB-COWOS-02", "HSMS Passive :5002")}
        ${box(12, 168, 146, 56, "TCB-CHIPLET-03", "HSMS Passive :5003")}

        ${box(200, 34, 164, 84, "SECS/GEM 协议栈", "ArrayPool · SystemBytes", true)}
        ${box(200, 134, 164, 84, "EAP Bulkhead 集群", "32B struct · Ch(10000)")}

        ${box(404, 34, 152, 84, "RMS + FDC 闭环", "S7F5 SHA-256 / 穿窗 / 3σ", true)}
        ${box(404, 134, 152, 84, "SPC / SEMI E10", "I-MR Cpk·Ppk / OEE")}

        ${box(592, 20, 136, 58, "Edge SQLite WAL", "FIFO Id ASC 幂等")}
        ${box(592, 94, 136, 58, "PostgreSQL 16", "JSONB + GIN 索引")}
        ${box(592, 168, 136, 58, "Vue 3 + /metrics", "SignalR 按需抓包")}

        ${arrow(158, 52, 200, 62)}
        ${arrow(158, 124, 200, 82, "E37/E5", 179, 98)}
        ${arrow(158, 196, 200, 178)}
        ${arrow(282, 118, 282, 134)}
        ${arrow(364, 176, 404, 86, "50Hz", 384, 126)}
        ${arrow(480, 118, 480, 134)}
        ${arrow(556, 62, 592, 49)}
        ${arrow(660, 78, 660, 94, "补传", 682, 89)}
        ${arrow(556, 174, 592, 197)}
        ${arrow(556, 90, 592, 122)}
      </svg>
    `;
  }

  if (projectId === "pressfit-master") {
    return `
      <svg viewBox="0 0 740 248" role="img" aria-labelledby="svg-pf-t svg-pf-d" xmlns="http://www.w3.org/2000/svg">
        <title id="svg-pf-t">PressFit-Master 端边云架构图</title>
        <desc id="svg-pf-d">Webots 3D 数字孪生与 Modbus TCP/S7 PLC 接入统一驱动与免锁看门狗，进入有界管道与包络质检，双写 SQLite WAL 和 PostgreSQL 16，并同步至 WPF 与 Vue 3 SCADA。</desc>
        ${box(12, 32, 148, 72, "Webots R2025a", "3D 物理动力学工位")}
        ${box(12, 138, 148, 72, "Modbus TCP / S7", "×100 定点 / TPKT")}

        ${box(198, 32, 160, 72, "统一驱动与看门狗", "1.5s 免锁避让重连", true)}
        ${box(198, 138, 160, 72, "Channel 微批管线", "24B struct · 60FPS")}

        ${box(396, 32, 152, 72, "Envelope 质检", "幂律走廊 / Golden 3σ", true)}
        ${box(396, 138, 152, 72, "ISA-18.2 / SPC", "急停双锁 / OEE 净产值")}

        ${box(586, 20, 142, 58, "Edge SQLite WAL", "ORDER BY Id ASC")}
        ${box(586, 94, 142, 58, "PostgreSQL 16", "JSONB+GIN 曲线归档")}
        ${box(586, 168, 142, 58, "WPF + Vue 3 SCADA", "SignalR 4 分组隔离")}

        ${arrow(160, 68, 198, 68)}
        ${arrow(160, 174, 198, 86, "TCP", 178, 122)}
        ${arrow(278, 104, 278, 138)}
        ${arrow(358, 174, 396, 78)}
        ${arrow(472, 104, 472, 138)}
        ${arrow(548, 62, 586, 49)}
        ${arrow(657, 78, 657, 94, "FIFO", 681, 89)}
        ${arrow(548, 174, 586, 197)}
        ${arrow(548, 90, 586, 122)}
      </svg>
    `;
  }

  if (projectId === "oms-aftersale") {
    return `
      <svg viewBox="0 0 740 248" role="img" aria-labelledby="svg-oms-t svg-oms-d" xmlns="http://www.w3.org/2000/svg">
        <title id="svg-oms-t">OMS 订单售后模块与聚水潭云仓协同架构图</title>
        <desc id="svg-oms-d">管理后台与小程序提交售后请求，经参数校验与幂等拦截进入 AfterSaleService 状态机与独占锁处理，落盘 MySQL 与 Redis，并通过 Dubbo 与 RocketMQ 与聚水潭云仓保持状态最终一致。</desc>
        ${box(12, 36, 138, 68, "管理后台 Web", "手工创建 · 审核流转")}
        ${box(12, 138, 138, 68, "小程序端", "售后提交 · 进度查询")}

        ${box(186, 68, 146, 106, "售后控制层", "Sa-Token · 参数校验\n@RepeatSubmit 幂等", true)}

        ${box(370, 36, 166, 90, "AfterSaleService", "状态机 · ReentrantLock\n异常处理 · 一致性控制", true)}
        ${box(370, 152, 166, 64, "接口单元测试", "11 个 TestAfterSale*")}

        ${box(576, 18, 152, 60, "MySQL 8.0 + Redis", "主子表 · 幂等缓存")}
        ${box(576, 96, 152, 60, "RocketMQ", "异步通知 · 最终一致")}
        ${box(576, 174, 152, 60, "聚水潭云仓", "上传/更新双向同步")}

        ${arrow(150, 70, 186, 104)}
        ${arrow(150, 172, 186, 138)}
        ${arrow(332, 112, 370, 81, "校验", 351, 90)}
        ${arrow(453, 152, 453, 126, "验证", 476, 143)}
        ${arrow(536, 60, 576, 48)}
        ${arrow(536, 86, 576, 126, "MQ", 556, 100)}
        ${arrow(536, 112, 576, 204, "RPC", 552, 168)}
        ${arrow(652, 156, 652, 174)}
      </svg>
    `;
  }

  // zhiwen-xueban
  return `
    <svg viewBox="0 0 740 248" role="img" aria-labelledby="svg-zw-t svg-zw-d" xmlns="http://www.w3.org/2000/svg">
      <title id="svg-zw-t">智问学伴微服务集群与多智能体架构图</title>
      <desc id="svg-zw-d">前端经 Nginx 8192 epoll 与 Gateway 原始 Token L1 进入 8 大 Spring Cloud 微服务与 2 个 Python AI 引擎，底层由 MySQL 8、Redis 7、RocketMQ 5 与 Qdrant 支撑。</desc>
      ${box(12, 34, 126, 72, "学生端 & 管理端", "Vue 3 · 40.5KB 入口")}
      ${box(12, 136, 126, 72, "Nginx HTTP/2", "epoll 8192 · 微缓存")}

      ${box(174, 72, 152, 98, "Spring Gateway", "原始 Token 单飞 L1\nPub/Sub 毫秒驱逐", true)}

      ${box(364, 16, 166, 46, "Auth / System / File", "异步日志 · 摘要 L1")}
      ${box(364, 76, 166, 46, "Trade / Customer / MQ", "消 20× N+1 · 延时关单")}
      ${box(364, 136, 166, 46, "Education + Agent", "Kahn DAG · SSE · 沙箱", true)}
      ${box(364, 196, 166, 40, "Python AI 引擎 ×2", "EASE-MO · BGE 向量")}

      ${box(568, 16, 160, 46, "Redis 7 + Caffeine", "EXISTS -99.88%")}
      ${box(568, 76, 160, 46, "MySQL 8 (V34 索引)", "4 库消除 filesort")}
      ${box(568, 136, 160, 46, "RocketMQ 5 集群", "异步开课与超时关单")}
      ${box(568, 196, 160, 40, "Qdrant 向量库", "Hybrid 混合 RAG 检索")}

      ${arrow(75, 106, 75, 136)}
      ${arrow(138, 172, 174, 132)}
      ${arrow(326, 102, 364, 39)}
      ${arrow(326, 120, 364, 99)}
      ${arrow(326, 138, 364, 159)}
      ${arrow(447, 182, 447, 196)}
      ${arrow(530, 39, 568, 39)}
      ${arrow(530, 99, 568, 99)}
      ${arrow(530, 109, 568, 152)}
      ${arrow(530, 159, 568, 162)}
      ${arrow(530, 216, 568, 216)}
    </svg>
  `;
}
