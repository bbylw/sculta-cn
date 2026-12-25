import { lazy, type ComponentType, type LazyExoticComponent } from "react";

export type TocItem = { id: string; label: string; depth?: 2 | 3 };

export type DocRoute = {
  path: string;
  group: string;
  /** 侧边栏标签 */
  nav: string;
  /** 页面标题 */
  title: string;
  description: string;
  keywords: string[];
  toc: TocItem[];
  component: LazyExoticComponent<ComponentType>;
};

export const DOC_GROUPS = ["开始", "核心能力", "参考与数据"] as const;

export const DOC_ROUTES: DocRoute[] = [
  {
    path: "/docs",
    group: "开始",
    nav: "文档索引",
    title: "文档索引",
    description: "站内文档导航，以及官方文档中心、Agent 入口与贡献者文档的对照入口。",
    keywords: ["文档", "索引", "导航", "官方", "docs"],
    toc: [
      { id: "site", label: "站内文档" },
      { id: "official", label: "官方文档中心" },
      { id: "agents", label: "Agent 入口文件" },
      { id: "contributing", label: "贡献者文档与蓝图" },
    ],
    component: lazy(() => import("./pages/docs/Index")),
  },
  {
    path: "/docs/quickstart",
    group: "开始",
    nav: "快速开始",
    title: "快速开始",
    description: "两种上手方式：npm 零安装（跨平台 WASM），或构建原生 Rust 二进制。",
    keywords: ["快速开始", "安装", "npx", "cargo", "quickstart", "flange", "法兰"],
    toc: [
      { id: "npm", label: "方式一：npm 零安装" },
      { id: "native", label: "方式二：构建原生二进制" },
      { id: "output", label: "输出预览" },
      { id: "cli", label: "CLI 速查" },
    ],
    component: lazy(() => import("./pages/docs/Quickstart")),
  },
  {
    path: "/docs/features",
    group: "核心能力",
    nav: "特性",
    title: "特性",
    description:
      "Sculta 的六项核心能力：语言、内核、约束与 lint、渲染、导入导出，以及可选的无头服务器。",
    keywords: ["特性", "内核", "布尔", "流形", "渲染", "蓝图", "导出", "step", "3mf", "features"],
    toc: [
      { id: "overview", label: "能力一览" },
      { id: "language", label: "声明式 Sculta-Pipe 语言", depth: 3 },
      { id: "kernel", label: "纯 Rust 水密内核", depth: 3 },
      { id: "contracts", label: "assert 空间与运动学契约", depth: 3 },
      { id: "render", label: "零 GPU 渲染与诊断模式", depth: 3 },
      { id: "formats", label: "20 种格式的通用转换器", depth: 3 },
      { id: "server", label: "可选无头服务器", depth: 3 },
    ],
    component: lazy(() => import("./pages/docs/Features")),
  },
  {
    path: "/docs/agents",
    group: "核心能力",
    nav: "AI 智能体接入",
    title: "面向 AI 智能体",
    description: "通过 MCP、CLI、Agent Skills 或 GBNF 受限解码，把 Sculta 直接接入任意编码 Agent。",
    keywords: [
      "agent",
      "智能体",
      "mcp",
      "cli",
      "skill",
      "gbnf",
      "claude code",
      "cursor",
      "codex",
      "目标规划器",
    ],
    toc: [
      { id: "setup", label: "让 Agent 自己完成安装" },
      { id: "entry-points", label: "Agent 入口文件" },
      { id: "planner", label: "跨引擎目标规划器" },
      { id: "workflow", label: "两种工作流模式" },
      { id: "mcp", label: "MCP 服务器配置" },
      { id: "cli", label: "直接调用 CLI" },
      { id: "strict-boolean", label: "严格模式与布尔近似" },
    ],
    component: lazy(() => import("./pages/docs/Agents")),
  },
  {
    path: "/docs/npm",
    group: "核心能力",
    nav: "npm 包 sculta-3d",
    title: "npm 包 sculta-3d",
    description:
      "零依赖 WebAssembly 引擎：在 macOS、Linux、Windows 或 JavaScript / TypeScript 中直接安装或运行。",
    keywords: [
      "npm",
      "sculta-3d",
      "wasm",
      "javascript",
      "typescript",
      "cloudflare workers",
      "edge",
      "浏览器",
    ],
    toc: [
      { id: "install", label: "安装与运行" },
      { id: "api", label: "JS / TS API" },
      { id: "native-binaries", label: "原生二进制" },
      { id: "workers", label: "Cloudflare Workers" },
      { id: "edge", label: "Edge 与浏览器" },
    ],
    component: lazy(() => import("./pages/docs/Npm")),
  },
  {
    path: "/docs/deploy",
    group: "核心能力",
    nav: "运行环境与部署",
    title: "运行环境与部署",
    description: "边缘、云、Agent VM 与离线沙箱：Sculta 几乎可以在任何地方运行。",
    keywords: [
      "部署",
      "edge",
      "serverless",
      "docker",
      "lambda",
      "沙箱",
      "sandbox",
      "chatgpt",
      "python",
      "sculta-server",
    ],
    toc: [
      { id: "matrix", label: "运行环境一览" },
      { id: "edge", label: "Cloudflare Workers / Edge / 浏览器" },
      { id: "sandbox", label: "无网络沙箱" },
    ],
    component: lazy(() => import("./pages/docs/Deploy")),
  },
  {
    path: "/docs/spec",
    group: "参考与数据",
    nav: "语言速查",
    title: "语言速查（sculta spec）",
    description: "由 sculta spec 生成的原文语言参考：基本体、操作、查询与专题。",
    keywords: ["spec", "语言", "参考", "基本体", "操作", "prims", "ops", "gbnf", "dsl"],
    toc: [
      { id: "output", label: "sculta spec 输出" },
      { id: "usage", label: "怎么用" },
    ],
    component: lazy(() => import("./pages/docs/Spec")),
  },
  {
    path: "/docs/convert",
    group: "参考与数据",
    nav: "格式转换",
    title: "格式转换（sculta convert）",
    description: "20 种格式的读入与写出、单位与轴向换算、2D 轮廓拉伸与剖面切出，以及导入修补。",
    keywords: [
      "convert",
      "格式",
      "glb",
      "step",
      "3mf",
      "stl",
      "usdz",
      "dxf",
      "svg",
      "单位",
      "轴向",
    ],
    toc: [
      { id: "overview", label: "一条命令，20 种格式" },
      { id: "formats", label: "格式矩阵" },
      { id: "units", label: "单位与轴向" },
      { id: "two-d", label: "2D 与 3D 互通" },
      { id: "repair", label: "导入修补与预览" },
    ],
    component: lazy(() => import("./pages/docs/Convert")),
  },
  {
    path: "/docs/benchmarks",
    group: "参考与数据",
    nav: "基准测试",
    title: "基准测试",
    description:
      "Sculta 与原版无头 Blender 5.3（bpy）的正面对比：12 个模型、9 个实验室、144 次试验、100 场景压力矩阵与 v0.5.0 原生性能优化。",
    keywords: ["基准", "benchmarks", "blender", "bpy", "token", "iou", "通过率", "性能"],
    toc: [
      { id: "cross-lab", label: "1. 跨实验室结果" },
      { id: "reasoning", label: "2. 推理强度伸缩" },
      { id: "full-suite", label: "3. 完整套件汇总" },
      { id: "stress-matrix", label: "4. 100 场景压力矩阵" },
      { id: "native-perf", label: "5. v0.5.0 原生性能优化" },
      { id: "logs", label: "完整日志与方法" },
    ],
    component: lazy(() => import("./pages/docs/Benchmarks")),
  },
  {
    path: "/docs/contributing",
    group: "参考与数据",
    nav: "贡献与路线图",
    title: "贡献、路线图与许可",
    description: "贡献者指南、公开路线图、蓝图与 RFC，以及 GPL-3.0-or-later 许可。",
    keywords: ["贡献", "contributing", "roadmap", "路线图", "rfc", "许可", "license", "gpl"],
    toc: [
      { id: "contributing", label: "参与贡献" },
      { id: "license", label: "许可" },
    ],
    component: lazy(() => import("./pages/docs/Contributing")),
  },
];
