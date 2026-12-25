export const ENVIRONMENTS = {
  intro:
    "因为 wasm/sculta.wasm 是一个 2.96 MB 的零导入 WebAssembly 模块（wasm-opt -Oz 之后；零 WASI、零顶层 node:* 导入），而静态 Linux 发布是自包含的 LTO musl 二进制（无 GPU、~6–14 MB 内存），所以 Sculta 几乎可以在任何地方运行：",
  columns: ["环境", "供应商 / 运行时", "运行方式"],
  numeric: [],
  emphasis: [],
  rows: [
    [
      "边缘与浏览器",
      "Cloudflare Workers、Vercel Edge、Netlify Edge、Deno Deploy、Supabase Edge Functions、Fastly Compute、Chrome / Safari / Firefox",
      "Cloudflare Workers 上零样板（workerd 自动导入 sculta.wasm）；其余环境使用 sculta-3d/edge + sculta-3d/sculta.wasm（或 fetch()）",
    ],
    [
      "Serverless 与容器",
      "AWS Lambda（x86_64 与 Graviton aarch64）、ECS / Fargate、App Runner、Cloudflare Containers、Google Cloud Run、Fly.io、Azure、Railway、Render",
      "Node 运行时上 npm install sculta-3d、静态 musl 二进制，或 < 5 MB 的 FROM scratch Dockerfile（sculta-server）",
    ],
    [
      "Agent VM 与 Notebook",
      "boat.dev、Modal、E2B、Daytona、Google Colab、Kaggle、Codespaces、Gitpod",
      "npx -y sculta-3d、cargo build --release，或静态 Linux 二进制",
    ],
    [
      "无网络沙箱",
      "ChatGPT VM（Code Interpreter / 自定义 GPT）、隔离网络的 AWS Lambda 与容器",
      "从 GitHub Releases 上传 sculta-sandbox-linux-x86_64.zip（静态 sculta + 零依赖 sandbox/sculta.py + SKILL.md）",
    ],
  ],
};

/** README 中列出的 CLI 速查。 */
export const CLI_QUICK = [
  {
    cmd: "sculta spec",
    note: "~485 token 的语言参考；--topic stdlib 只取机加工宏，--topic patterns 取主视觉道具套路",
  },
  {
    cmd: "sculta eval --strict --critique --out out.glb script.sculta",
    note: "事务性求值 + 0 token 干净评述；--profile general|mechanical|print|visual",
  },
  { cmd: "sculta inspect part.stl", note: "不变量 + 编译后的 CAD 事实（平面、孔、壁厚）" },
  {
    cmd: "sculta lint --json script.sculta",
    note: "Layer A 几何 lint + 接触图；--profile visual 允许小型紧固件嵌入",
  },
  {
    cmd: "sculta render --mode section --out preview.png script.sculta",
    note: "棚拍 PNG（零 GPU；512 px 四视图约 2.8 ms，1024 px 约 4.9 ms）；--mode shaded|section|wire|scale",
  },
  {
    cmd: "sculta draw --out blueprint.svg script.sculta",
    note: "带尺寸标注的矢量工程蓝图（SVG 或 PDF）",
  },
  {
    cmd: "sculta convert model.fbx -o web.glb,ar.usdz,cad.step",
    note: "20 种格式互转，单次多输出",
  },
  { cmd: "sculta doctor", note: "离线自检：版本、WASM、node 与 SCULTA_MCP_ROOT" },
];

/** 面向 Agent 的入口文件。 */
export const AGENT_ENTRY_POINTS = [
  {
    label: "Agent 安装手册",
    path: "docs/agent-setup.md",
    note: "自包含的交互式安装流程，含截断保护与逐步校验",
  },
  {
    label: "LLM Agent Skill",
    path: "skills/sculta/SKILL.md",
    note: "可直接挂载的 Agent 技能，含六个已冒烟测试的 Sculta-Pipe 配方（含多零件旁轴相机；npx skills add wrong-nebula/sculta）",
  },
  { label: "机器可读索引", path: "llms.txt", note: "自包含的语言速查与文档索引" },
  {
    label: "完整 Agent 集成指南",
    path: "AGENTS.md",
    note: "精简的 Agent 工作流规则与 CLI / MCP 调用方式",
  },
  {
    label: "导出装配体",
    path: "AGENTS.md",
    hash: "export-two-named-parts-in-one-glb",
    note: "在一个 GLB 中保留两个命名零件（CLI 或 MCP）",
  },
  {
    label: "受限解码语法",
    path: "grammar/sculta_pipe.gbnf",
    note: "用于本地 LLM 受限解码的正式 GBNF 语法（sculta spec --gbnf）",
  },
];

/** 官方文档中心的指南（README 的 Documentation 表）。 */
export const UPSTREAM_GUIDES: { goal: string; links: { label: string; path: string }[] }[] = [
  {
    goal: "一步步构建你的第一个水密 3D 零件",
    links: [{ label: "教程：构建你的第一个水密 3D 零件", path: "docs/tutorials/first-part.md" }],
  },
  {
    goal: "接入 Claude Code、Cursor、Codex、ChatGPT VM 或本地 LLM",
    links: [
      {
        label: "如何接入 AI 智能体（MCP、CLI、GBNF 与沙箱）",
        path: "docs/how-to/connect-ai-agents.md",
      },
    ],
  },
  {
    goal: "在 Node.js、Cloudflare Workers、Edge 或浏览器中嵌入 sculta-3d",
    links: [
      { label: "如何在 JS、Edge 与浏览器中嵌入 sculta-3d", path: "docs/how-to/embed-wasm-js.md" },
    ],
  },
  {
    goal: "部署 sculta-server、Docker、AWS Lambda 或离线沙箱",
    links: [
      {
        label: "如何部署 Sculta（HTTP、Docker、云与沙箱）",
        path: "docs/how-to/deploy-http-server.md",
      },
    ],
  },
  {
    goal: "用 mm / in 建模，或修复与减面已有网格",
    links: [
      { label: "如何使用单位并处理已有网格", path: "docs/how-to/units-and-mesh-processing.md" },
    ],
  },
  {
    goal: "CLI 参数、退出码，以及原生与 WASM 的一致性",
    links: [{ label: "参考：CLI（sculta 与 sculta-3d）", path: "docs/reference/cli.md" }],
  },
  {
    goal: "Sculta-Pipe、Sculta-DSL、单位与格式矩阵",
    links: [{ label: "参考：语言、单位与格式", path: "docs/reference/language-and-formats.md" }],
  },
  {
    goal: "MCP schema、JS/TS/Edge API，以及 HTTP 端点与限制",
    links: [{ label: "参考：MCP、JS/TS/Edge 与 HTTP API", path: "docs/reference/apis.md" }],
  },
  {
    goal: "设计动机、6 crate 工作区与事务性内核",
    links: [
      { label: "Sculta 为何存在", path: "docs/explanation/why-sculta.md" },
      { label: "架构", path: "docs/explanation/architecture.md" },
    ],
  },
];

/** 贡献者文档与蓝图。 */
export const CONTRIBUTING = [
  {
    label: "贡献者指南",
    path: "CONTRIBUTING.md",
    note: "一条 issue 应包含哪些内容、如何构建与测试 Sculta，以及指导开发的各项约束。",
  },
  {
    label: "公开路线图",
    path: "ROADMAP.md",
    note: "当前已可用的能力、计划中的核心改进、可选的零膨胀插件，以及配套应用边界。",
  },
  {
    label: "蓝图与 RFC",
    path: "contribute/README.md",
    note: "sculta-print（3D 打印 DFM 与多色 .3mf）、sculta-ue（UE5 / OpenUSD）、craftsmanship 与 retopo 的详细规格。",
  },
];
