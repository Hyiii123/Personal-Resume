/**
 * 个人主页与工程作品集单一数据源
 * 修改个人介绍、联系方式、项目信息时，编辑本文件即可。
 */

export const PROFILE = {
  name: "梁远文",
  monogram: "LY",
  headline: "从工厂底层协议，到云端高并发系统。",
  lead: "全栈与工业软件研发工程师。一方面从零手写 SEMI SECS/GEM、Modbus TCP 与西门子 S7 异步驱动，构建半导体与伺服压装在线测控平台；另一方面做过企业级 OMS 售后链路实习，也把多智能体微服务集群在 2C8G 单机压到了 1,141 QPS 与亚百毫秒延迟。",
  availability: "持续构建真实可运行系统",
  github: "https://github.com/Hyiii123",
  githubLabel: "github.com/Hyiii123",
  email: "待补充@example.com",
  emailIsPlaceholder: true,
  location: "中国（常驻城市待补充）",
  roleFocus: "C# / .NET 工业软件与上位机、Java 微服务与 AI 智能体工程",
  copyright: "《PressFit-Master 智能制造执行与精密伺服压装监控系统 V1.0.0》软著申请材料（约 12,000 行）",

  liveSystems: [
    {
      name: "SemiBond-MES",
      domain: "semi.zhiwenedu.online",
      href: "https://semi.zhiwenedu.online",
      hint: "engineer / 1234",
    },
    {
      name: "PressFit-Master",
      domain: "pressfit.zhiwenedu.online",
      href: "https://pressfit.zhiwenedu.online",
      hint: "engineer / engineer1234",
    },
    {
      name: "智问学伴",
      domain: "zhiwenedu.online",
      href: "https://zhiwenedu.online",
      hint: "student_zhang / admin123",
    },
  ],

  proofPoints: [
    { label: "单机高并发吞吐", value: "1,141 QPS", sub: "2C8G 纯动态 200 并发（+152.7%）" },
    { label: "全站接口响应延迟", value: "5.5 ms", sub: "服务端 P50 中位数 / 公网 53 接口 <100ms" },
    { label: "工业实时采控管线", value: "50 Hz", sub: "Zero-GC 值类型 + 原生异步协议栈" },
    { label: "可核验工程交付", value: "3 + 1", sub: "3 套上线 · 1 段实习 · 36/36 单测" },
  ],

  about: {
    intro: [
      "相比停留在概念 Demo 或调包演示，我更享受把一套系统从协议字节、并发模型、数据一致性一直打磨到线上稳定运行的完整过程。",
      "写工业软件时，我坚持脱离黑盒商业库直面 TCP 粘包、看门狗抢锁、断网零丢账和 FDC 过程算法；做后端与 AI 平台时，我更关注真实的压测瓶颈、缓存雪崩边界、慢 SQL 与可复核的推理链路。"
    ],
    principles: [
      {
        title: "先懂底层，再谈封装",
        desc: "从 HSMS 4 字节长度帧、RFC 1006 TPKT 到 JWT 双倍验签耗时，定位问题尽量落到字节与调用栈。"
      },
      {
        title: "用实测数字说话",
        desc: "每个关键优化都配套基线对照：2C8G 真实压测前后对比、55 接口双视角延迟扫描、36/36 xUnit 与 11 个 OMS 售后测试类。"
      },
      {
        title: "断网与故障也是常态",
        desc: "工业端边用 SQLite WAL 严格 FIFO 补传兜底，云端多智能体用 Semaphore 熔断与规则降级隔离外部 LLM 抖动。"
      }
    ],
    tracks: [
      {
        title: "工业软件与半导体 EAP",
        desc: "原生异步通信协议栈、多机台舱壁调度、50Hz 遥测管道、配方 SHA-256 验真、FDC 过程质检与 I-MR SPC / SEMI E10 OEE。",
        anchors: "SECS/GEM / Modbus TCP / Siemens S7 / WPF / Webots"
      },
      {
        title: "高并发后端与企业业务",
        desc: "Spring Cloud 微服务治理、本地 L1 与 Pub/Sub 跨节点驱逐、N+1 SQL 根除、Nginx epoll 调优，以及企业 OMS 售后状态机与云仓协同。",
        anchors: "Java 17 / Spring Cloud / RocketMQ / Dubbo / Redis / MySQL"
      },
      {
        title: "AI 智能体与全栈交付",
        desc: "Spring AI 多智能体 DAG 编排、SSE 逐字流式推演、多目标重排与哈希审计链，配合 Vue 3 看板、Docker 容器化与自动化流水线独立上线。",
        anchors: "Spring AI / EASE-MO / Qdrant / Vue 3 / PostgreSQL 16 / Docker"
      }
    ]
  },

  filters: [
    { id: "all", label: "全部作品" },
    { id: "industrial", label: "工业软件与 EAP" },
    { id: "backend-ai", label: "后端与 AI" },
    { id: "internship", label: "企业实习" }
  ],

  projects: [
    {
      id: "semibond-mes",
      categories: ["industrial"],
      name: "SemiBond-MES",
      tagline: "半导体先进封装热压键合机 EAP 与 Fab-MES 平台",
      period: "2026.12",
      kindLabel: "自研上线",
      isLive: true,
      liveUrl: "https://semi.zhiwenedu.online",
      repoUrl: "https://github.com/Hyiii123/SemiBond-MES",
      demoAccounts: [
        { role: "工艺工程师", user: "engineer", pass: "1234", note: "配方 / 示教 / 故障注入" },
        { role: "操作员", user: "operator", pass: "1234", note: "单颗键合 / 报警确认" },
      ],
      heroStat: "50 Hz",
      heroStatLabel: "Zero-GC 遥测管线",
      heroSub: "HSMS-SS / SECS-II 原生栈",
      summary: "面向 HBM3E、CoWoS、Chiplet 2.5D/3D 先进封装产线，从零手写 SEMI 通信协议栈，打通虚拟 TCB 机台、Bulkhead EAP 集群、Fab-MES 与 Vue 3 数字孪生看板全链路。",
      highlights: [
        "脱离黑盒商业库手写 SEMI E37 / E5 / E30 协议栈，基于 ArrayPool 与 SystemBytes 全双工配对消除粘包与 GC 停顿",
        "为 3 台 TCB 机台构建独立 Bulkhead 舱壁与 32B 值类型管道，单机故障注入与断链不影响全局",
        "Track-In 前强制 S7F5 配方回读与 SHA-256 验真，连续 3 颗 FDC 异常自动触发 Hold Lot 锁批",
        "PG16 (JSONB + GIN) 与 Edge SQLite WAL 断网 FIFO 幂等补传，配合 SignalR 按需抓包与 Prometheus 监控"
      ],
      metrics: [
        { label: "核心协议", value: "E37 / E5 / E30" },
        { label: "并发隔离", value: "3 机台独立舱壁" },
        { label: "算法闭环", value: "FDC + I-MR + E10" }
      ],
      stack: [".NET 8", "SECS/GEM", "HSMS-SS", "PostgreSQL 16", "SQLite WAL", "SignalR", "Vue 3", "Prometheus", "Docker"],
      deepDiveTitle: "SemiBond-MES 架构与工程细解",
      deepDiveSub: "原生半导体协议引擎、舱壁隔离与防篡改制造闭环",
      deepDivePoints: [
        {
          title: "两段式零拷贝拆包与防爆栈",
          detail: "定长读取 4 字节大端长度头，校验帧边界后从 ArrayPool<byte>.Shared 租借缓冲，finally 即刻归还；解析器内置 MaxDepth=32 防止恶意畸形嵌套帧耗尽栈空间，T3=3000ms 超时与 Linktest 心跳维持链路活性。"
        },
        {
          title: "过程物理质检与统计口径",
          detail: "FdcAnalyzer 实现温度窗、稳态 Z 坍塌提取、梯形积分键合功（∫F·dz）、刚度斜率 dF/dz（过滤微抖动）、Box Window 防穿窗及 Golden μ±3σ 包络；I-MR SPC 严格区分组内 Cp/Cpk 与整体 Pp/Ppk。"
        },
        {
          title: "安全与低开销可观测",
          detail: "密码与令牌比对统一采用 FixedTimeEquals 抵御计时侧信道；受控变更写入 Before/After JSON Diff 审计；SignalR 报文抓包通过引用计数按需开启，无人订阅时零序列化开销。"
        }
      ]
    },
    {
      id: "pressfit-master",
      categories: ["industrial"],
      name: "PressFit-Master & MES",
      tagline: "新能源精密伺服压装上位机、3D 数字孪生与车间 SCADA",
      period: "2026.10 – 2026.12",
      kindLabel: "自研上线",
      isLive: true,
      liveUrl: "https://pressfit.zhiwenedu.online",
      repoUrl: "https://github.com/Hyiii123/PressFit-Master",
      demoAccounts: [
        { role: "工艺工程师", user: "engineer", pass: "engineer1234", note: "配方 / 包络配置" },
        { role: "工位操作员", user: "operator", pass: "operator1234", note: "生产监控 / 急停复位" },
      ],
      heroStat: "36 / 36",
      heroStatLabel: "xUnit 测试全部通过",
      heroSub: "Modbus TCP / 西门子 S7",
      summary: "面向新能源汽车三电装配产线的端-边-云工业测控平台。基于 Clean Architecture 让同一套采集与质检核心同时驱动 WPF 桌面上位机、Vue 3 Web SCADA 与 Webots R2025a 3D 动力学工位。",
      highlights: [
        "抽象 IIndustrialPlcDriver，手写原生异步 Modbus TCP（MBAP 事务校验）与西门子 S7（RFC 1006 TPKT）驱动，以 ×100 定点数规避字节序陷阱",
        "设计 1.5s 流量静默避让免锁看门狗，配合 24B struct 与 64 点/16ms 微批推流消除抢锁锯齿，CPU 占用低于 3%",
        "自研幂律理论走廊 + 20 分箱 Golden 3σ 包络检测（0.4 kN 安全半宽），并落实 ISA-18.2 急停双保险互锁",
        "Edge SQLite WAL 按 Id ASC 严格 FIFO 20 条断点补传，根除积压僵尸数据，并通过 PlcEndpointValidator 阻断 SSRF"
      ],
      metrics: [
        { label: "自动化单测", value: "36 / 36 xUnit" },
        { label: "代码规模", value: "约 12,000 行" },
        { label: "看门狗退避", value: "1.5s 免锁避让" }
      ],
      stack: [".NET 8", "WPF / MVVM", "Modbus TCP", "Siemens S7", "Webots R2025a", "PostgreSQL 16", "SQLite WAL", "SignalR", "xUnit"],
      deepDiveTitle: "PressFit-Master 端-边-云架构细解",
      deepDiveSub: "双端内核复用、无锁看门狗与单一配方源设计",
      deepDivePoints: [
        {
          title: "为什么设计流量静默避让看门狗",
          detail: "高频 50Hz 主采集与定时心跳探测共享底层 TCP Socket，直接并发抢锁会导致波形锯齿甚至超时重连。采集成功后刷新活跃时间戳，1500ms 内看门狗直接跳过探测，断线后再执行 2s 到 16s 指数退避。"
        },
        {
          title: "单一配方源消除双库割裂",
          detail: "以 MES 的 mes_recipes 表为唯一真相源，更新后触发 ReloadRecipesAsync 原子刷新工位内存、同步 SQLite 镜像、下发 PLC 并经 SignalR 广播至所有在线浏览器大屏。"
        },
        {
          title: "软著与工程验证",
          detail: "独立完成约 12,000 行原创源程序与软件著作权申请材料，配套协议剖析与答辩文档，并联动 Webots 3D 动力学工位完成闭环验证。"
        }
      ]
    },
    {
      id: "zhiwen-xueban",
      categories: ["backend-ai"],
      name: "智问学伴",
      tagline: "高并发微服务在线教育与多智能体自适应导学平台",
      period: "2026.09 – 2026.12",
      kindLabel: "自研上线",
      isLive: true,
      liveUrl: "https://zhiwenedu.online",
      repoUrl: "https://github.com/Hyiii123/my-porject",
      demoAccounts: [
        { role: "学员体验", user: "student_zhang", pass: "admin123", note: "课程学习 / AI 导学 / 模拟面试" },
      ],
      heroStat: "1,141 QPS",
      heroStatLabel: "2C8G 纯动态 200 并发",
      heroSub: "55/55 服务端 < 67 ms",
      summary: "由 8 个 Java 微服务、2 个 Python AI 引擎与双 Vue 3 前端组成的在线学习与智能导学系统，闭环课程交易、AI 模拟面试与多智能体路径规划，并在 2 vCPU / 7.3 GiB 阿里云主机完成极限压测与延迟收敛。",
      benchmarks: [
        { label: "网关直连 200 并发吞吐", before: "451.6 QPS", after: "1,141.2 QPS", pct: 100, beforePct: 39.6, gain: "+152.7%" },
        { label: "门户全栈 200 并发吞吐", before: "345.8 QPS", after: "685.6 QPS", pct: 60.1, beforePct: 30.3, gain: "+98.3%" },
        { label: "ECS 服务端 P50 中位数", before: "多处 >100 ms", after: "5.5 ms", pct: 8.3, beforePct: 100, gain: "55/55 达标", inverse: true }
      ],
      highlights: [
        "重构 AuthFilter / TokenService 为原始 Token 原子单飞 Caffeine L1 + Redis Pub/Sub 毫秒驱逐，Redis EXISTS 直降 99.88%",
        "以 batchOrderViews 根除 20× N+1 SQL，异步化登录审计并引入加盐 BCrypt 摘要 L1，公网 53/53 接口 P50/P95 全量 <100 ms",
        "基于 Spring AI 编排 12 赛道意图分发（30/30 准确）、圆桌博弈与 Kahn DAG 逐字 SSE 流式推演，集成 EASE-MO 重排与 TraceJSON-v1 哈希审计",
        "独立受限子 JVM 代码沙箱（-Xmx64m）、V34 覆盖索引消除 4 库 filesort，Vite 深度分包使入口降至 40.5 KB"
      ],
      metrics: [
        { label: "Redis EXISTS 降幅", value: "-99.88%" },
        { label: "公网接口延迟", value: "53/53 < 100ms" },
        { label: "门户峰值吞吐", value: "860.9 QPS" }
      ],
      stack: ["Java 17", "Spring Cloud", "Spring AI", "MySQL 8", "Redis 7", "Caffeine", "Qdrant", "RocketMQ 5", "Python", "Vue 3", "Nginx"],
      deepDiveTitle: "智问学伴微服务与多智能体架构细解",
      deepDiveSub: "2C8G 生产压测调优、亚百毫秒延迟收敛与多智能体降级边界",
      deepDivePoints: [
        {
          title: "两轮实测数据基线（47.121.28.132）",
          detail: "网关直连 13 个纯动态+AI 接口：100 并发 643.0 QPS、200 并发 1,141.2 QPS（100% 成功，P50 154.9ms）；门户全栈 19 接口 100/200 并发 537.8 / 685.6 QPS，500 并发峰值 860.9 QPS；单接口 ECS 服务端中位数 5.5 ms（最大 52.6 ms），公网含 ~45ms RTT 后 53/53 接口 P50 中位数 50.2 ms、最大 P95 90.2 ms。"
        },
        {
          title: "多智能体并发与容灾边界",
          detail: "外部 LLM 调用统一受 Semaphore(3) 许可与 20s 熔断器保护，异常时无缝降级至本地图谱规则，热缓存与冷推理严格解耦；串行固化全部微服务永久镜像并调整 cgroup 内存上限，彻底消除 OOM 重启循环。"
        },
        {
          title: "安全与工程瘦身",
          detail: "修复订单 IDOR、0 元购、SVG XSS 与 SSRF 隐患；把代码判题沙箱隔离为受限 OS 子进程并限时强杀；前端替换 moment 为 dayjs，320 张 WebP 封面带宽减少 78%。"
        }
      ]
    },
    {
      id: "oms-aftersale",
      categories: ["backend-ai", "internship"],
      name: "OMS 订单管理系统 · 订单售后模块",
      tagline: "企业级订单全生命周期管理与聚水潭云仓协同平台",
      period: "2025.10 – 2025.12",
      kindLabel: "企业实习",
      isLive: false,
      privateNote: "企业实习私有仓库，源代码不对外公开",
      heroStat: "11 测试类",
      heroStatLabel: "TestAfterSale* 接口核验",
      heroSub: "状态机 + RocketMQ 最终一致",
      summary: "实习期间参与的企业级 OMS 微服务项目，覆盖订单创建、审核、履约、发货、售后与对账全生命周期。我主要负责订单售后模块后端接口研发、多系统协同同步以及接口单元测试基线验证。",
      highlights: [
        "负责手工售后创建、小程序售后提交、编辑与审核流转接口，落实分组参数校验、全局异常处理、Sa-Token 权限与 @RepeatSubmit 接口幂等",
        "采用状态机模式维护售后单状态跃迁，防止非法越级流转，结合 ReentrantLock 独占锁特性确保并发修改数据一致性",
        "对接 OMS 与聚水潭云仓管理系统（RemoteWaterService RPC 封装上传与更新），借助 RocketMQ 实现多系统间异步通知与最终一致性",
        "参与编写并执行 ruoyi-basic 模块 11 个 TestAfterSale* 单元测试类，覆盖新增、移动端提交、查询、导出与云仓回传链路"
      ],
      metrics: [
        { label: "实习周期", value: "2025.10 – 12" },
        { label: "协同系统", value: "聚水潭云仓" },
        { label: "测试覆盖", value: "11 个测试类" }
      ],
      stack: ["Spring Boot 2.7", "Spring Cloud Alibaba", "MyBatis", "MySQL 8.0", "Redis 6.2", "RocketMQ", "Dubbo RPC", "Sa-Token", "JUnit"],
      deepDiveTitle: "OMS 订单售后与云仓协同细解",
      deepDiveSub: "多端接入防重、状态机串行保护与跨系统异步一致",
      deepDivePoints: [
        {
          title: "多端统一接入与防重边界",
          detail: "同时服务后台运营端（/afterSale 全链路与 Excel 导出）和小程序客户端（addAfterSale / editAfterSale / queryAfterSale），在控制层通过参数分组校验与 @RepeatSubmit 拦阻网络抖动导致的重复建单。"
        },
        {
          title: "状态一致性与外部系统解耦",
          detail: "售后状态变更经状态机校验合法前置状态并由 ReentrantLock 独占保护，避免并发审核产生脏状态；外部通过 RemoteWaterService 与聚水潭云仓同步售后单，并通过 RocketMQ 消息保障跨系统状态最终一致。"
        },
        {
          title: "说明",
          detail: "本项目为企业实习参与的私有仓库，本页面仅脱敏展示个人负责模块的技术架构与工程实践，不公开内部文档及源代码。"
        }
      ]
    }
  ],

  timeline: [
    {
      period: "2025.10 – 2025.12",
      title: "企业级 OMS 后端实习研发",
      place: "订单售后模块与聚水潭云仓对接",
      desc: "首次在真实企业级微服务团队里承担售后核心接口、状态机与幂等保障、云仓 RPC 同步与 RocketMQ 最终一致，完成 11 个售后接口测试类回归。"
    },
    {
      period: "2026.09 – 2026.12",
      title: "智问学伴高并发与多智能体平台",
      place: "Spring Cloud + Spring AI 全栈上线",
      desc: "独自打磨 8 个 Java 微服务与 2 个 Python 算法引擎，完成 2C8G 生产压测调优、全站 55 接口亚百毫秒延迟收敛、子 JVM 沙箱与安全加固。"
    },
    {
      period: "2026.10 – 2026.12",
      title: "PressFit-Master 伺服压装上位机与 MES",
      place: "工业协议驱动 + 3D 动力学数字孪生",
      desc: "转向工业软件领域，手写 Modbus TCP / 西门子 S7 异步驱动与免锁看门狗，打通 WPF、Web SCADA 与 Webots R2025a，完成软著草稿与 36/36 xUnit 单测。"
    },
    {
      period: "2026.12",
      title: "SemiBond-MES 半导体封装 EAP 与 MES",
      place: "原生 HSMS/SECS-II 协议栈上线",
      desc: "进一步深入半导体先进封装 CIM 场景，手写 SEMI E37/E5/E30 全双工协议栈，落地 Bulkhead 三机台舱壁、RMS SHA-256 防篡改、FDC 质检与 Prometheus 监控。"
    }
  ],

  capabilities: [
    {
      area: "通信协议与端边实时",
      summary: "能够脱离商业黑盒库直接处理二进制帧、并发配对与断网补传。",
      items: ["SEMI E37 (HSMS-SS)", "SECS-II / GEM", "Modbus TCP", "Siemens S7 (RFC 1006)", "BoundedChannel Zero-GC", "SQLite WAL FIFO", "SignalR", "Webots R2025a"]
    },
    {
      area: "分布式后端与高并发",
      summary: "兼顾 C# / .NET 8 工业服务与 Java 微服务集群，重视压测闭环与一致性。",
      items: [".NET 8 / ASP.NET Core", "Java 17 / Spring Cloud", "Gateway / Nacos", "Dubbo RPC", "RocketMQ 5", "Caffeine L1 + Pub/Sub", "PostgreSQL 16 / JSONB", "MySQL 8 / Redis"]
    },
    {
      area: "算法、AI 与交付运维",
      summary: "从工业过程统计到多智能体工作流，具备独立容器化上线与排障能力。",
      items: ["FDC / Box Window", "I-MR Cp/Cpk & SEMI E10", "Spring AI / Kahn DAG", "EASE-MO / Hybrid RAG", "Qdrant", "Vue 3 / WPF", "Nginx HTTP/2 epoll", "Docker / GitHub Actions"]
    }
  ]
};
