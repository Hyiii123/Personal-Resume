/**
 * 个人简历单一数据源 (Single Source of Truth)
 * 修改个人信息、联系方式、教育背景时，只需编辑本文件顶部 profile / education / assets 即可。
 */

export const RESUME = {
  profile: {
    name: "梁远文",
    roleByPerspective: {
      all: "综合全栈与工业软件研发工程师",
      industrial: "C# / .NET 上位机、EAP 通信与工业 MES 研发工程师",
      "backend-ai": "Java 后端微服务、高并发架构与 AI 智能体研发工程师",
    },
    summaryByPerspective: {
      all: "专注端-边-云一体化工业测控软件与高并发分布式业务系统研发。从零手写 SEMI HSMS/SECS-II、Modbus TCP 与西门子 S7 原生异步协议栈，独立构建 SemiBond-MES 与 PressFit-Master；主导智问学伴 Java 微服务与多智能体导学系统性能攻坚（纯动态 1,141 QPS / 全站 55 接口亚百毫秒延迟），并具备企业级 OMS 订单售后模块与聚水潭云仓对接实习经验。",
      industrial: "具备半导体先进封装 EAP/CIM 与新能源伺服压装 SCADA/MES 全栈实战经验。脱离第三方黑盒商业库手写 SECS/GEM、Modbus TCP 与西门子 S7 异步驱动，覆盖 50Hz Zero-GC 遥测管线、S7F5 RMS 配方防篡改、FDC 过程包络质检、I-MR SPC、SEMI E10 OEE 与断网 Store-and-Forward 零丢账闭环。",
      "backend-ai": "具备 Spring Cloud 微服务架构治理、高并发性能调优、企业级 OMS 售后链路实习与 Spring AI 多智能体工程落地经验。主导智问学伴 2C8G 生产集群调优（原始 Token 单飞 L1 + Pub/Sub 令牌驱逐 + 消除 20× N+1 SQL + Nginx 8192 主配置），实现纯动态 200 并发 1,141 QPS 与全站 55 接口 <100ms，并独立承担 OMS 售后单状态机与聚水潭云仓 RocketMQ 协同对接。",
    },
    contacts: [
      { label: "邮箱", value: "待填写@example.com", copyable: true, placeholder: true },
      { label: "电话", value: "(+86) 待填写", copyable: false, placeholder: true },
      { label: "城市", value: "中国 · 待填写", copyable: false, placeholder: true },
      { label: "GitHub", value: "github.com/Hyiii123", href: "https://github.com/Hyiii123" },
      { label: "在线站点", value: "zhiwenedu.online", href: "https://zhiwenedu.online" },
    ],
    liveSystems: [
      { label: "SemiBond-MES 在线演示", href: "https://semi.zhiwenedu.online" },
      { label: "PressFit-MES 在线演示", href: "https://pressfit.zhiwenedu.online" },
      { label: "智问学伴生产门户", href: "https://zhiwenedu.online" },
    ],
    printFooter: "在线交互简历：https://github.com/Hyiii123/Personal-Resume | 线上可核验系统：semi.zhiwenedu.online / pressfit.zhiwenedu.online / zhiwenedu.online",
  },

  perspectiveHints: {
    all: "已按「综合全栈」视角呈现三大在线系统与 OMS 实习经历",
    industrial: "已按「工业软件与 EAP」视角置顶 SemiBond-MES 与 PressFit-Master",
    "backend-ai": "已按「Java 微服务与 AI」视角置顶智问学伴与 OMS 订单售后实习项目",
  },

  metrics: [
    {
      label: "智问学伴纯动态吞吐",
      value: "1,141 QPS",
      sub: "2C8G ECS / 200 并发 100% 成功",
      perspectives: ["all", "backend-ai"],
    },
    {
      label: "全站接口响应延迟",
      value: "5.5 ms",
      sub: "服务端中位数 / 53 接口公网 <100ms",
      perspectives: ["all", "backend-ai"],
    },
    {
      label: "工业高频采样管线",
      value: "50 Hz",
      sub: "Zero-GC 值类型 + BoundedChannel",
      perspectives: ["all", "industrial"],
    },
    {
      label: "项目与自动化测试",
      value: "3 上线 + 1 实习",
      sub: "PressFit 36/36 · OMS 11 测试类",
      perspectives: ["all", "industrial"],
    },
  ],

  skills: [
    {
      group: "工业通信与上位机",
      focus: ["industrial"],
      desc: "脱离黑盒商业库手写原生异步协议栈，精通 TCP 粘包/半包处理、并发多路复用与实时采集解耦。",
      tags: ["SEMI E37/E5/E30", "HSMS-SS", "SECS-II", "Modbus TCP", "Siemens S7", "WPF/MVVM", "Webots R2025a"],
    },
    {
      group: ".NET 与后端微服务",
      focus: ["industrial", "backend-ai"],
      desc: "双栈主力：C# / .NET 8 工业服务端与 Java 17 / Spring Cloud 微服务集群治理、高并发缓存与 SQL 调优。",
      tags: ["C# / .NET 8", "ASP.NET Core", "SignalR", "Java 17", "Spring Cloud", "Gateway", "Nacos", "RocketMQ 5"],
    },
    {
      group: "AI 智能体与过程算法",
      focus: ["backend-ai", "industrial"],
      desc: "工业 FDC/SPC 物理与数理统计算法，以及大模型多智能体协同、混合 RAG 检索与多目标重排。",
      tags: ["FDC/Box Window", "I-MR Cpk/Ppk", "SEMI E10 OEE", "Spring AI", "EASE-MO", "BKT-Forget", "Hybrid RAG"],
    },
    {
      group: "数据存储、前端与运维",
      focus: ["all", "industrial", "backend-ai"],
      desc: "边缘断网缓冲与高并发多级缓存，独立完成容器化部署、内网穿透、监控与 CI/CD 流水线。",
      tags: ["PostgreSQL 16", "JSONB/GIN", "SQLite WAL", "MySQL 8", "Redis 7", "Caffeine", "Qdrant", "Vue 3", "Nginx HTTP/2", "Docker"],
    },
  ],

  education: [
    {
      title: "待填写学校名称 · 专业方向",
      period: "20XX.09 – 20XX.06",
      detail: "学历与研究方向（请在 data/resume.js 中替换）",
    },
  ],

  assets: [
    {
      title: "软件著作权申请材料",
      detail: "《PressFit-Master 智能制造执行与精密伺服压装监控系统 V1.0.0》独立原创（约 12,000 行）",
    },
    {
      title: "生产级公网可演示矩阵",
      detail: "3 套独立系统持续运行于阿里云 ECS，通过 Cloudflare Tunnel HTTPS 暴露并配备健康检查与备份",
    },
    {
      title: "工程文档与知识沉淀",
      detail: "输出 4 份深度技术手册（协议字节剖析、架构答辩与快速实操）及自动化 CI/测试基线",
    },
  ],

  projects: [
    {
      id: "semibond-mes",
      name: "SemiBond-MES",
      domain: "半导体先进封装 TCB 热压键合机 EAP 与 Fab-MES 平台",
      date: "2026.12",
      status: "已上线运行",
      orderByPerspective: { all: 1, industrial: 1, "backend-ai": 3 },
      featuredIn: ["all", "industrial"],
      overview:
        "面向 HBM3E / CoWoS / Chiplet 2.5D/3D 先进封装产线，从零手写 SEMI 通信协议栈，打通「TCB 机台 ↔ EAP 集群 ↔ Fab-MES ↔ Vue 3 数字孪生看板」全链路。",
      bullets: [
        {
          lead: "原生半导体协议引擎",
          text: "脱离第三方黑盒商业库，基于 .NET 8 + <code>BinaryPrimitives</code> 手写 <strong>SEMI E37 (HSMS-SS) / E5 (SECS-II) / E30 (GEM)</strong> 协议栈；采用 <code>ReadExactlyAsync</code> + <code>ArrayPool&lt;byte&gt;</code> 消除 TCP 粘包/半包与 GC 压力，以 <code>SystemBytes</code> + <code>ConcurrentDictionary&lt;uint, TaskCompletionSource&gt;</code> 实现 <code>S1F3</code> 问询与 <code>S6F11/S5F1</code> 主动推送全双工配对，内置 <code>T3=3000ms</code> 超时、<code>Linktest</code> 心跳及 <code>MaxDepth=32</code> 防爆栈。",
        },
        {
          lead: "Bulkhead 舱壁隔离与 RMS 防篡改",
          text: "设计 <code>EapFleetService</code> 为 3 台虚拟 TCB 机台（HBM3E/CoWoS/Chiplet，含 6 类故障注入）分配独立会话、锁域与 <code>BoundedChannel(10000)</code> + 32B 值类型 <code>readonly record struct BondTracePoint</code>，单机断链不影响全局。Track-In 前强制执行 <code>S7F5</code> 配方回读与规范化 <strong>SHA-256 验真</strong>，篡改即抛 <code>ALID=5005</code> 拦截，连续 3 颗 FDC 异常自动 <strong>Hold Lot</strong>。",
        },
        {
          lead: "FDC 过程质检与 SPC/E10 体系",
          text: "在 <code>FdcAnalyzer</code> 落地温度窗、稳态 Z 坍塌提取、峰值力、<strong>梯形积分键合功（∫F·dz, mJ）</strong>、刚度斜率 <code>dF/dz</code>（<code>dz≥0.4μm</code> 过滤噪点）、Box Window 防穿窗与 Golden <code>μ±3σ</code> 动态包络；配套 I-MR SPC（严格区分组内 <code>Cp/Cpk</code> <code>MR̄/1.128</code> 与整体 <code>Pp/Ppk</code> + WE 三规则）及 SEMI E10 六态 OEE / MTBF 统计。",
        },
        {
          lead: "双库零丢账存储与工业可观测",
          text: "正常写 <strong>PostgreSQL 16</strong>（50Hz 曲线存 <code>JSONB</code> + <code>GIN</code> 索引），断网自动落盘 <strong>Edge SQLite WAL</strong>，恢复后按 <code>ORDER BY Id ASC</code> 严格 FIFO 幂等补传（<code>RecordGuid UNIQUE</code>）；集成三级 JWT RBAC、<code>FixedTimeEquals</code> 恒定时间验密、Before/After JSON Diff 审计、SignalR 按需抓包及 Prometheus <code>/metrics</code>。",
        },
      ],
      kpis: [
        { label: "协议覆盖", value: "S1F3 / S2F41 / S5F1 / S6F11 / S7F5" },
        { label: "遥测帧率", value: "50 Hz · 32B Zero-GC Struct" },
        { label: "并发隔离", value: "3 机台独立 Bulkhead 舱壁" },
      ],
      stack: [".NET 8", "C#", "SECS/GEM", "HSMS-SS", "PostgreSQL 16", "SQLite WAL", "SignalR", "Vue 3", "ECharts", "Prometheus", "Docker", "xUnit"],
      repoUrl: "https://github.com/Hyiii123/SemiBond-MES",
      liveUrl: "https://semi.zhiwenedu.online",
      archTitle: "SemiBond-MES 四层全链路架构与核心设计",
      archSubtitle: "原生 SECS/GEM 协议栈 · Bulkhead 多机台调度 · RMS 防篡改与 FDC 闭环",
      archDetails: [
        {
          lead: "TCP 两段式零拷贝拆包",
          text: "先定长读取 4 字节 Big-Endian Length，校验 <code>10 ≤ len ≤ MaxFrameSize</code> 后从 <code>ArrayPool&lt;byte&gt;.Shared</code> 租借缓冲读取完整帧，finally 块立即归还，避免高频采样引发 LOH/Gen2 GC 停顿。",
        },
        {
          lead: "防计时侧信道与审计合规",
          text: "密码/令牌校验统一使用 <code>CryptographicOperations.FixedTimeEquals</code> 消除短路耗时泄露；所有受控变更落盘 Before/After JSON Diff 审计记录。",
        },
        {
          lead: "按需抓包降耗设计",
          text: "SignalR 客户端通过引用计数订阅协议报文流，无人观看抓包面板时零额外序列化开销，杜绝高频生产下全站广播风暴。",
        },
      ],
    },

    {
      id: "pressfit-master",
      name: "PressFit-Master & MES",
      domain: "新能源精密伺服压装上位机、3D 数字孪生与车间 SCADA/MES 系统",
      date: "2026.10 – 2026.12",
      status: "已上线运行",
      orderByPerspective: { all: 2, industrial: 2, "backend-ai": 4 },
      featuredIn: ["all", "industrial"],
      overview:
        "面向新能源汽车三电装配产线的端-边-云工业测控平台。基于 Clean Architecture 让同一套核心引擎同时支撑 WPF 桌面上位机、Vue 3 Web SCADA 大屏与 Webots R2025a 3D 动力学工位。",
      bullets: [
        {
          lead: "统一多协议异步驱动",
          text: "抽象 <code>IIndustrialPlcDriver</code> 与工厂模式，手写原生异步 <strong>Modbus TCP</strong>（<code>ValidateMbapHeader</code> 校验 <code>TransactionId</code> 防迟到错包）及 <strong>西门子 S7-1200/1500</strong>（RFC 1006 4B TPKT 定长读、COTP <code>0xD0</code> 握手、<code>ReturnCode 0xFF</code> 校验）；采用“×100 定点数缩放”规避跨品牌 32 位浮点字节序陷阱。",
        },
        {
          lead: "无锁看门狗与 60FPS 微批管道",
          text: "设计 <code>ConnectionWatchdog</code> 流量静默避让机制：50Hz 主采集每次成功后调用 <code>NotifyTrafficAlive()</code>，1500ms 内跳过额外心跳探测，彻底消除争抢 Socket 锁导致的曲线锯齿；结合 <code>BoundedChannel(20000)</code> + 24B <code>readonly record struct PressPoint</code> 与 64 点/16ms 微批推流，CPU 占用低于 3%。",
        },
        {
          lead: "动态包络质检与 ISA-18.2 互锁",
          text: "自研 <code>EnvelopeDetector</code> 实现幂律理论走廊与 20 分箱 Golden <code>μ±3σ</code> 示教（<code>0.4 kN</code> 最小半宽防过拟合误杀），精准拦截过程卡滞尖刺；落地急停双保险互锁（未人工确认 Fatal 报警禁止复位）与报警风暴抑制；关联 OEE 净产值核算与单一配方源热刷新。",
        },
        {
          lead: "FIFO 断网补传与 3D 孪生验证",
          text: "以 <strong>Edge SQLite WAL</strong>（<code>ORDER BY Id ASC LIMIT 20</code> 严格 FIFO，根治 DESC 积压僵尸数据漏洞）+ <strong>PG16 JSONB/GIN</strong> + <code>RecordGuid</code> 幂等去重保障零丢账；完成 <code>PlcEndpointValidator</code> 防 SSRF、SignalR 4 分组隔离、Webots 3D 动力学联动及 <strong>36 / 36 xUnit 测试全通</strong>。",
        },
      ],
      kpis: [
        { label: "自动化测试", value: "36 / 36 xUnit 通过" },
        { label: "源程序规模", value: "~12,000 行（软著草稿）" },
        { label: "看门狗退避", value: "1.5s 免锁 / 2→16s 退避" },
      ],
      stack: [".NET 8", "WPF/MVVM", "Modbus TCP", "Siemens S7", "Webots R2025a", "Python", "Dapper", "SQLite WAL", "PostgreSQL 16", "SignalR", "Vue 3", "xUnit"],
      repoUrl: "https://github.com/Hyiii123/PressFit-Master",
      liveUrl: "https://pressfit.zhiwenedu.online",
      archTitle: "PressFit-Master 端-边-云与 3D 数字孪生架构",
      archSubtitle: "Clean Architecture 双端复用 · 免锁看门狗 · FIFO Store-and-Forward 闭环",
      archDetails: [
        {
          lead: "幂律动态走廊 + 黄金示教保护",
          text: "有效压入段按 <code>F(z)=0.8+(F_nom-0.8)·progress^1.25</code> 构建 ±10% 过程窗，配合至少 3 条良品轨迹 20 分箱统计 <code>μ±3σ</code> 并以 <code>0.4 kN</code> 安全半宽兜底。",
        },
        {
          lead: "单一配方源消除双库割裂",
          text: "确立 MES <code>mes_recipes</code> 表为唯一真相源，更新配方后触发 <code>ReloadRecipesAsync()</code> 原子刷新工位内存、同步 SQLite 镜像、下发 PLC 并 SignalR 广播至所有浏览器。",
        },
        {
          lead: "工业级 Web 安全防线",
          text: "配置 JWT RBAC、<code>FixedTimeEquals</code> 工位令牌校验，以及 <code>PlcEndpointValidator</code> 阻断回环/云元数据地址 SSRF 探测。",
        },
      ],
    },

    {
      id: "zhiwen-xueban",
      name: "智问学伴 (Zhiwen Xueban)",
      domain: "高并发微服务在线教育与多智能体自适应导学平台",
      date: "2026.09 – 2026.12",
      status: "已上线运行",
      orderByPerspective: { all: 3, industrial: 3, "backend-ai": 1 },
      featuredIn: ["all", "backend-ai"],
      overview:
        "基于 Spring Cloud 微服务与 Python AI 引擎打造的在线学习与智能导学系统（8 个 Java 微服务 + 2 个 Python 算法服务 + 双 Vue 3 前端），完整闭环课程学习、交易秒杀、AI 模拟面试与多智能体规划，并完成 2C8G 生产环境极限并发与亚百毫秒延迟攻坚。",
      bullets: [
        {
          lead: "高并发鉴权与缓存架构攻坚",
          text: "重构 <code>AuthFilter</code> 与 <code>TokenService</code> 为<strong>原始 Token 原子单飞 Caffeine L1</strong>（带反向索引与 <code>Redis Pub/Sub auth:token:evict</code> 跨节点毫秒级驱逐），消除双倍 HMAC-SHA512 验签与 5s 过期惊群；接管 Nginx 主配置（<code>epoll</code> / <code>worker_connections 8192</code> / <code>access_log off</code>）。压测实证 Redis <code>EXISTS</code> 降 <strong>99.88%</strong>，200 并发纯动态+AI 吞吐从 <strong>451.6 跃升至 1,141.2 QPS（+152.7%，100% 成功）</strong>，门户 500 并发峰值达 <strong>860.9 QPS</strong>。",
        },
        {
          lead: "消除 20× N+1 与全站亚百毫秒延迟",
          text: "以 <code>batchOrderViews</code> 批量 <code>IN</code> 查询根除交易订单分页 20× N+1 SQL，MySQL 热点 <code>sys_user/tr_cart</code> 查询降 <strong>99.56%</strong>；登录审计日志改为异步守护线程池 Feign 落库并加入绑定进程盐的 BCrypt SHA-256 摘要 L1（60s），补齐媒资/讲师/路线图 L1。双视角 55 接口复测：<strong>ECS 服务端 P50 中位数 5.5 ms（最大 52.6 ms），公网端到端 53/53 接口 P50 与 P95 全量 &lt; 100 ms</strong>。",
        },
        {
          lead: "多智能体导学与可复核推荐引擎",
          text: "基于 <strong>Spring AI ChatClient</strong> 编排意图分发（12 赛道语义分流 <strong>30/30 准确率</strong>）、行业/教研圆桌博弈与 <strong>Kahn DAG 拓扑排序</strong>，支持 <code>TOKEN_DELTA</code> 逐字 SSE 流式推演与 <code>Semaphore(3)</code> 熔断降级；线上 Python 引擎落地 <strong>DRAG-KP4SR + EASE-MO</strong> 多目标重排与 <code>TraceJSON-v1</code> SHA-256 可复核审计链；集成 <strong>BKT-Forget</strong> 遗忘衰减追踪。",
        },
        {
          lead: "安全纵深加固与前端极致瘦身",
          text: "将代码沙箱升级为独立受限 OS 子 JVM（<code>-Xmx64m</code> + 超时强杀）；修复订单 IDOR/0 元购/万能验证码后门/SVG XSS/SSRF 等高危隐患；落地 V34 慢 SQL 覆盖索引迁移（消除 4 库全表 filesort）；前端 Vite 深度分包使入口包降至 <strong>40.5 KB</strong>（<code>dayjs</code> 替代 <code>moment</code>，320 张 WebP 封面带宽省 78%）。",
        },
      ],
      kpis: [
        { label: "纯动态吞吐 (200并发)", value: "1,141.2 QPS (+152.7%)" },
        { label: "全站延迟达标率", value: "55/55 服务端 < 67ms" },
        { label: "Redis EXISTS 降幅", value: "-99.88% (L1 + Pub/Sub)" },
      ],
      stack: ["Java 17", "Spring Boot 3", "Spring Cloud", "Spring AI", "MySQL 8", "Redis 7", "Caffeine", "Qdrant", "RocketMQ 5", "Python", "Vue 3", "Nginx HTTP/2", "Docker"],
      repoUrl: "https://github.com/Hyiii123/my-porject",
      liveUrl: "https://zhiwenedu.online",
      archTitle: "智问学伴微服务集群与多智能体架构",
      archSubtitle: "8 大微服务 + 双 Python AI 引擎 · 2C8G 生产 1,141 QPS 压测调优闭环",
      archDetails: [
        {
          lead: "并发与延迟实测基线（47.121.28.132，2 vCPU / 7.3 GiB）",
          text: "直连 Gateway <code>:8080</code>（13 个动态+AI 接口）100 并发 <strong>643.0 QPS</strong>、200 并发 <strong>1,141.2 QPS（P50 154.9ms / P95 292.5ms，100% 成功）</strong>；经 Nginx 门户 <code>:18081</code> 100/200 并发吞吐 <strong>537.8 / 685.6 QPS</strong>，500 并发峰值 <strong>860.9 QPS</strong>；单接口公网 53/53 P50 中位数 <strong>50.2 ms</strong>（最大值 86.6 ms）。",
        },
        {
          lead: "多智能体安全与容灾边界",
          text: "第三方 LLM 调用统一经 <code>Semaphore(3)</code> 并发许可与 20s 快速熔断器保护，故障时瞬时降级至本地图谱规则，冷态推理与热缓存（Redis + L1）严格解耦；串行固化 8 服务永久镜像彻底消除 <code>docker cp</code> 重建回退与 cgroup OOM 死循环。",
        },
        {
          lead: "数据库与消息解耦",
          text: "交易/学习/客服通过 RocketMQ 5 解耦超时关单与异步开课；V34 迁移为鉴权/课程/订单/知识库补齐覆盖索引，<code>hasPurchasedCourse</code> 消除爆款课全表扫描 OOM 隐患。",
        },
      ],
    },

    {
      id: "oms-aftersale",
      name: "OMS 订单管理系统 · 订单售后模块",
      domain: "企业级订单全生命周期管理与聚水潭云仓协同平台（实习项目）",
      date: "2025.10 – 2025.12",
      status: "实习项目",
      statusType: "intern",
      orderByPerspective: { all: 4, industrial: 4, "backend-ai": 2 },
      featuredIn: ["all", "backend-ai"],
      overview:
        "面向企业级业务的 OMS 订单管理系统，聚焦订单创建、审核、履约、发货、售后、对账等全生命周期管控。实习期间作为后端开发参与订单售后模块研发，打通后台、小程序与聚水潭云仓间的数据协同与状态一致性。",
      bullets: [
        {
          lead: "售后单核心流程与接口幂等",
          text: "负责售后单核心流程后端接口开发（手工售后创建、小程序售后提交、编辑与审核流转），落实参数校验（<code>@Validated</code> 分组校验）、全局异常处理、<code>Sa-Token</code> 权限控制及接口幂等防重（<code>@RepeatSubmit</code>），并支持 Excel 批量导出与多维分页检索。",
        },
        {
          lead: "状态机与并发一致性控制",
          text: "基于<strong>状态机模式</strong>维护售后订单状态变更，约束非法越级流转；结合 <code>ReentrantLock</code> 独占锁特性保障并发修改场景下的数据一致性与业务状态准确。",
        },
        {
          lead: "聚水潭云仓实时协同对接",
          text: "对接 OMS 与<strong>聚水潭云仓管理系统</strong>（跨服务 RPC <code>RemoteWaterService</code> 封装 <code>uploadWaterAfterSale</code> / <code>updateWaterAfterSale</code> 接口），实现售后单数据实时同步；通过 <strong>RocketMQ</strong> 消息队列保障多系统间的异步状态通知与最终一致性。",
        },
        {
          lead: "接口单元测试与联调基线",
          text: "参与编写并执行售后模块接口单元测试（<code>ruoyi-basic</code> 含 <strong>11 个 <code>TestAfterSale*</code> 测试类</strong>，覆盖新增、移动端提交、编辑、查询、导出、聚水潭上传与更新等核心链路），协同完成接口基线验证与问题闭环。",
        },
      ],
      kpis: [
        { label: "实习周期", value: "2025.10 – 2025.12" },
        { label: "核心链路", value: "售后单 + 聚水潭云仓" },
        { label: "售后测试类", value: "11 个 TestAfterSale*" },
      ],
      stack: ["Spring Boot 2.7", "Spring Cloud Alibaba", "MyBatis", "MySQL 8.0", "Redis 6.2", "RocketMQ", "Dubbo RPC", "Sa-Token", "JUnit"],
      privateNote: "企业实习私有仓库（源代码不对外公开）",
      archTitle: "OMS 订单售后模块与聚水潭云仓协同架构",
      archSubtitle: "多端统一接入 · 状态机与独占锁 · RocketMQ 异步最终一致",
      archDetails: [
        {
          lead: "多端接入与幂等防重",
          text: "同时承载管理后台（<code>/afterSale</code> CRUD 与 Excel 导出）与小程序端（<code>addAfterSale</code> / <code>editAfterSale</code> / <code>queryAfterSale</code>），结合参数分组校验与 <code>@RepeatSubmit</code> 阻止重复下单或重复提交。",
        },
        {
          lead: "状态流转与跨系统协同",
          text: "售后状态变更经状态机与 <code>ReentrantLock</code> 串行保护，避免并发审核产生脏状态；外部通过 <code>RemoteWaterService</code> 同步聚水潭云仓并配合 RocketMQ 异步通知实现最终一致性。",
        },
        {
          lead: "测试范围说明",
          text: "基于仓库 <code>ruoyi-basic/src/test</code> 中 11 个售后单测试类（覆盖后台/移动端增改查、导出、聚水潭上传及更新）完成核心接口回归核验。",
        },
      ],
    },
  ],

  comparison: {
    headers: ["工程维度", "SemiBond-MES（半导体 EAP）", "PressFit-Master（伺服上位机）", "智问学伴（微服务与 AI）", "OMS 订单售后（实习）"],
    rows: [
      {
        dim: "通信与协议",
        vals: [
          "原生 HSMS-SS / SECS-II / GEM，ArrayPool + SystemBytes 全双工配对",
          "Modbus TCP + 西门子 S7 (RFC 1006)，×100 定点缩放 + 1.5s 免锁看门狗",
          "Nginx HTTP/2 + Spring Cloud Gateway + SSE 逐字流式 + Pub/Sub",
          "RESTful + Dubbo 跨服务 RPC + RocketMQ 异步通知",
        ],
      },
      {
        dim: "并发与实时",
        vals: [
          "Bulkhead 三机台舱壁 + 32B struct + BoundedChannel(10000)",
          "24B struct + BoundedChannel(20000) + 64点/16ms 微批 60FPS",
          "原始 Token 原子单飞 L1 + Nginx 8192 epoll，纯动态 1,141 QPS",
          "ReentrantLock 独占锁 + 状态机流转 + @RepeatSubmit 防重",
        ],
      },
      {
        dim: "存储与一致性",
        vals: [
          "PG16 (JSONB+GIN) + Edge SQLite WAL，FIFO Id ASC + RecordGuid 幂等",
          "PG16 (JSONB+GIN) + Edge SQLite WAL，FIFO 20条批量断点补传",
          "MySQL 8 (V34 覆盖索引) + Redis 7 + Caffeine L1 + Qdrant 向量库",
          "MySQL 8.0 + Redis 6.2 + RocketMQ 跨系统最终一致性",
        ],
      },
      {
        dim: "核心算法/业务",
        vals: [
          "FDC (做功∫F·dz/刚度/Box穿窗/3σ)、I-MR Cp/Cpk、SEMI E10 OEE",
          "幂律动态走廊、20分箱 Golden 3σ (0.4kN 兜底)、I-MR & OEE 净产值",
          "DRAG-KP4SR + EASE-MO 重排、Kahn DAG、BKT-Forget、Hybrid RAG",
          "订单售后全流程（手工/小程序/审核）+ 聚水潭云仓实时同步",
        ],
      },
      {
        dim: "安全与工程化",
        vals: [
          "S7F5 SHA-256 验真、FixedTimeEquals、审计 Diff、Prometheus、CI",
          "ISA-18.2 急停双锁、防 SSRF 校验、JWT RBAC、36/36 xUnit 单测",
          "子 JVM 沙箱隔离、IDOR/XSS/SSRF 加固、TraceJSON-v1 哈希链、全站 <100ms",
          "Sa-Token 权限校验、分组参数校验、11 个 TestAfterSale* 单测类",
        ],
      },
    ],
  },
};
