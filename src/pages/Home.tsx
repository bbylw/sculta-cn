import { Link } from "react-router";
import { BlueprintHero } from "../components/home/BlueprintHero";
import { Zone } from "../components/home/Zone";
import { BarRowList, type BarRow } from "../components/home/CompareBars";
import { Gallery } from "../components/home/Gallery";
import { CodeBlock } from "../components/CodeBlock";
import { CopyButton } from "../components/CopyButton";
import { DataTable } from "../components/DataTable";
import { Rich } from "../components/Rich";
import { COMPARISON } from "../data/metrics";
import { FEATURES } from "../data/features";
import { AGENT_ENTRY_POINTS } from "../data/reference";
import { RUNTIME_GROUPS, VOCABULARY } from "../data/runtimes";
import { AGENT_SETUP_PROMPT, CLI_COMMANDS, FLANGE_SCRIPT, MCP_CONFIG } from "../data/snippets";
import { SITE, up } from "../data/site";
import { useDocumentMeta } from "../lib/use-document-meta";

const SHEET_INDEX = [
  { letter: "A", label: "概览", href: "#overview" },
  { letter: "B", label: "对比", href: "#compare" },
  { letter: "C", label: "语言", href: "#language" },
  { letter: "D", label: "能力", href: "#capabilities" },
  { letter: "E", label: "接入", href: "#agents" },
  { letter: "F", label: "运行", href: "#runtimes" },
  { letter: "G", label: "示例", href: "#gallery" },
  { letter: "H", label: "数据", href: "#benchmarks" },
];

const COMPARE_ROWS: BarRow[] = [
  {
    label: "冷启动求值 + GLB 导出",
    a: { value: 1306.8, text: "1,306.8 ms" },
    b: { value: 15.3, text: "15.3 ms" },
    gain: "快 ~77×–89×",
  },
  {
    label: "完成 token（12 模型合计）",
    a: { value: 294661, text: "294,661" },
    b: { value: 84551, text: "84,551" },
    gain: "少 3.49×",
  },
  {
    label: "二进制 / 安装体积",
    a: { value: 953, text: "953 MB" },
    b: { value: 1.7, text: "~1.7 MB" },
    gain: "小 ~530×",
  },
  {
    label: "峰值内存 RSS",
    a: { value: 223, text: "223 MB" },
    b: { value: 10, text: "~6–14 MB" },
    gain: "少 ~16×–36×",
  },
];

const QUALITY_ROWS: BarRow[] = [
  {
    label: "通过率（12 模型 / 9 实验室）",
    a: { value: 79.1, text: "79.1%" },
    b: { value: 95.5, text: "95.5% – 100%" },
    gain: "+16.4 个百分点",
  },
  {
    label: "平均体积 IoU",
    a: { value: 0.768, text: "0.768" },
    b: { value: 0.944, text: "0.944" },
    gain: "+0.176",
  },
];

const BENCH_NUMBERS = [
  { value: "3.49×", label: "完成 token 更少", note: "84,551 vs 294,661" },
  { value: "5.60×", label: "代码 token 更短", note: "中位数 115 vs 644" },
  { value: "12.77×", label: "Opus 5.5 的 token 降幅", note: "9,333 → 731" },
  { value: "100 / 100", label: "压力矩阵通过", note: "原生 = WASM = trimesh" },
];

function SheetIndex() {
  return (
    <nav aria-label="图纸索引" className="mx-auto max-w-[1440px] px-4 pt-4 sm:px-6 lg:px-8">
      <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-line pb-4 font-mono text-[11px]">
        {SHEET_INDEX.map((item) => (
          <li key={item.href}>
            <a
              href={item.href}
              className="flex items-center gap-1.5 text-fg-muted transition-colors hover:text-fg"
            >
              <span className="text-fg-dim">{item.letter}</span>
              <span>{item.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Compare() {
  return (
    <Zone
      id="compare"
      letter="B"
      title="与原版无头 Blender 5.3 的正面对比"
      lead="同一组精确尺寸任务上的实测结果：更快、更省 token、更小、更省内存。条形按线性比例绘制，越短越好。"
    >
      <BarRowList rows={COMPARE_ROWS} aLabel="Blender" bLabel="Sculta" />

      <div className="mt-6">
        <DataTable
          columns={COMPARISON.columns}
          rows={COMPARISON.rows}
          emphasis={COMPARISON.emphasis}
          caption={COMPARISON.caption}
        />
      </div>

      <p className="mt-4 text-[13px] text-fg-dim">
        完整数据与试验方法见{" "}
        <Link
          to="/docs/benchmarks"
          className="text-accent underline decoration-accent/40 underline-offset-3"
        >
          基准测试
        </Link>
        。
      </p>
    </Zone>
  );
}

function Language() {
  return (
    <Zone
      id="language"
      letter="C"
      title="一条管道，从基本体到水密零件"
      lead="用 | 把基本体与操作串起来，用语义选择器指定边和面 —— 不再需要脆弱的整数顶点索引。"
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start">
        <div>
          <CodeBlock code={FLANGE_SCRIPT} lang="sculta" title="flange.sculta · README 首页示例" />
          <p className="mt-4 text-[13.5px] leading-relaxed text-fg-muted">
            <code className="rounded border border-line bg-elevated px-1.5 py-0.5 text-[12.5px] text-fg">
              sculta spec
            </code>{" "}
            会输出约 485 token 的完整语言参考，足够直接塞进任何 Agent 的上下文。
          </p>
          <Link
            to="/docs/spec"
            className="mt-3 inline-block font-mono text-[12px] text-accent transition-opacity hover:opacity-80"
          >
            查看语言速查
          </Link>
        </div>

        <div className="space-y-5">
          {VOCABULARY.map((group) => (
            <div key={group.title}>
              <p className="mb-2 font-mono text-[11px] text-fg-dim">{group.title}</p>
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <span key={item} className="chip">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Zone>
  );
}

function Capabilities() {
  const items = FEATURES.slice(1);
  return (
    <Zone
      id="capabilities"
      letter="D"
      title="内核、约束、渲染与导出"
      lead="除语言之外的五项核心能力，全部由同一个纯 Rust 二进制提供。"
    >
      <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line lg:grid-cols-3">
        {items.map((feature) => (
          <article key={feature.id} className="flex flex-col bg-panel p-5">
            <h3 className="text-[16px] font-semibold">{feature.title}</h3>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {feature.tags.map((tag) => (
                <span key={tag} className="chip">
                  {tag}
                </span>
              ))}
            </div>
            <div className="mt-3.5 space-y-3 text-[13.5px] leading-relaxed text-fg-muted [&_code]:rounded [&_code]:border [&_code]:border-line [&_code]:bg-elevated [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[12px] [&_code]:text-fg">
              {feature.body.map((paragraph, index) => (
                <p key={index}>
                  <Rich segments={paragraph} />
                </p>
              ))}
            </div>
          </article>
        ))}

        <div className="flex flex-col justify-between gap-4 bg-panel p-5">
          <div>
            <h3 className="text-[16px] font-semibold">继续往下看</h3>
            <p className="mt-2.5 text-[13.5px] leading-relaxed text-fg-muted">
              每项能力都有独立文档页，配上可直接运行的示例与真实渲染结果。
            </p>
          </div>
          <ul className="space-y-2 font-mono text-[12px]">
            {[
              { to: "/docs/features", label: "特性" },
              { to: "/docs/spec", label: "语言速查" },
              { to: "/docs/benchmarks", label: "基准测试" },
              { to: "/playground", label: "在线试玩" },
            ].map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="text-accent transition-opacity hover:opacity-80">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Zone>
  );
}

function Agents() {
  return (
    <Zone
      id="agents"
      letter="E"
      title="为 Agent 而生：MCP、CLI、Skills 与 GBNF"
      lead="Sculta 面向 AI 智能体设计，可通过 MCP、CLI、Agent Skills 或 GBNF 受限解码直接接入。"
    >
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <div className="space-y-4">
          <div className="rounded-lg border border-line bg-panel p-5">
            <p className="text-[14px] font-medium text-fg">让你的编码 Agent 自己完成安装</p>
            <p className="mt-1.5 text-[13px] text-fg-muted">
              把下面这段粘贴到 Claude Code、Codex、Cursor 或 Antigravity：
            </p>
            <div className="mt-3 flex items-start gap-3 rounded-lg border border-line bg-elevated/60 p-3">
              <p className="flex-1 font-mono text-[12px] leading-relaxed text-fg-muted">
                {AGENT_SETUP_PROMPT}
              </p>
              <CopyButton text={AGENT_SETUP_PROMPT} />
            </div>
          </div>

          <ul className="divide-y divide-line rounded-lg border border-line bg-panel">
            {AGENT_ENTRY_POINTS.map((item) => (
              <li key={`${item.path}#${item.hash ?? ""}`}>
                <a
                  href={up(item.path) + (item.hash ? `#${item.hash}` : "")}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-4 px-4 py-2.5 text-[13.5px] text-fg-muted transition-colors hover:text-fg"
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-[11px] text-fg-dim">{item.path}</span>
                </a>
              </li>
            ))}
          </ul>

          <div className="rounded-lg border border-line bg-panel p-5">
            <p className="text-[14px] font-medium text-fg">跨引擎目标规划器</p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-fg-muted">
              用单个 Sculta 生产者完成 CAD
              导出，或把网格直接交给渲染器。规划器从目标输出反向推导，选择生产者并复用共享的前置步骤。
            </p>
            <a
              href="https://github.com/wrong-nebula/sculta/blob/main/examples/goal-planner/README.md"
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-block font-mono text-[12px] text-accent transition-opacity hover:opacity-80"
            >
              目标规划器指南
            </a>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="mb-3 text-[15px] font-semibold">MCP 服务器配置</h3>
            <CodeBlock code={MCP_CONFIG} lang="json" title="mcp.json" />
            <p className="mt-3 text-[13px] leading-relaxed text-fg-muted">
              4 个工具（<code className="font-mono text-[12px]">eval</code>、
              <code className="font-mono text-[12px]">inspect</code>、
              <code className="font-mono text-[12px]">tx</code>、
              <code className="font-mono text-[12px]">export</code>）合计 900 个 o200k
              token，支持融合的 <code className="font-mono text-[12px]">eval(out=[])</code>、批量{" "}
              <code className="font-mono text-[12px]">export(paths=[])</code>、命名视图、增量优先的{" "}
              <code className="font-mono text-[12px]">observe()</code> 与可选的{" "}
              <code className="font-mono text-[12px]">--log</code> JSONL 会话日志。
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-[15px] font-semibold">或者直接调用 CLI</h3>
            <CodeBlock code={CLI_COMMANDS} lang="bash" title="sculta CLI" />
          </div>
        </div>
      </div>
    </Zone>
  );
}

function Runtimes() {
  return (
    <Zone
      id="runtimes"
      letter="F"
      title="几乎可以在任何地方运行"
      lead="wasm/sculta.wasm 是 ~0.8 MB 的零导入 WebAssembly 模块（零 WASI、零顶层 node:* 导入）；静态 Linux 构建是 ~1.3 MB 的 LTO musl 二进制，无 GPU，~6–14 MB 内存。"
    >
      <div className="divide-y divide-line rounded-lg border border-line bg-panel">
        {RUNTIME_GROUPS.map((group) => (
          <div
            key={group.name}
            className="grid gap-3 p-5 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-8"
          >
            <h3 className="text-[15px] font-semibold">{group.name}</h3>
            <div>
              <div className="flex flex-wrap gap-1.5">
                {group.providers.map((provider) => (
                  <span key={provider} className="chip">
                    {provider}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-[13.5px] leading-relaxed text-fg-muted">{group.how}</p>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-[13px] text-fg-dim">
        部署细节见{" "}
        <Link
          to="/docs/deploy"
          className="text-accent underline decoration-accent/40 underline-offset-3"
        >
          运行环境与部署
        </Link>
        。
      </p>
    </Zone>
  );
}

function Benchmarks() {
  return (
    <Zone
      id="benchmarks"
      letter="H"
      title="12 个模型、9 个实验室、144 次试验"
      lead="所有模型都在原版无头 Blender 5.3.0（bpy）与 Sculta 之间做正面对比，并用 trimesh + scipy 独立验证。"
    >
      <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {BENCH_NUMBERS.map((item) => (
          <div key={item.label} className="bg-panel px-5 py-5">
            <p className="tnum font-mono text-[26px] font-medium text-accent">{item.value}</p>
            <p className="mt-1 text-[14px] text-fg">{item.label}</p>
            <p className="mt-0.5 font-mono text-[11px] text-fg-dim">{item.note}</p>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <BarRowList rows={QUALITY_ROWS} aLabel="bpy" bLabel="Sculta" />
      </div>

      <div className="mt-6">
        <Link
          to="/docs/benchmarks"
          className="inline-block rounded-lg border border-line-strong bg-panel px-4 py-2 text-[14px] text-fg transition-colors hover:border-accent"
        >
          查看完整基准测试
        </Link>
      </div>
    </Zone>
  );
}

function Closing() {
  return (
    <section className="border-t border-line">
      <div className="mx-auto grid max-w-[1440px] gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:px-8">
        <div>
          <h2 className="text-[28px] leading-[1.15] font-semibold tracking-tight sm:text-[38px]">
            用 5 行 Sculta-Pipe 换一个水密零件
          </h2>
          <p className="mt-3 max-w-2xl text-[15px] text-fg-muted">
            不需要 953 MB 的桌面技术栈，也不需要脆弱的 bpy 脚本。安装、渲染、导出、lint，一次到位。
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/docs/quickstart"
            className="rounded-lg bg-accent px-5 py-2.5 text-[14px] font-medium text-accent-ink transition-opacity hover:opacity-90"
          >
            快速开始
          </Link>
          <Link
            to="/playground"
            className="rounded-lg border border-line-strong bg-panel px-5 py-2.5 text-[14px] text-fg transition-colors hover:border-accent"
          >
            在线试玩
          </Link>
          <a
            href={SITE.npm}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-line px-5 py-2.5 text-[14px] text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
          >
            npm · sculta-3d
          </a>
        </div>
      </div>
    </section>
  );
}

export function Home() {
  useDocumentMeta(
    "Sculta — 为 AI 智能体打造的无头 3D 多面体建模引擎",
    "原生 ~1.7 MB / WASM ~0.8 MB 的纯 Rust 无头 3D 多面体建模引擎，专为 AI 智能体打造：声明式 Sculta-Pipe 语言、严格流形 CSG 布尔、零 GPU 棚拍渲染与 MCP 服务器。",
  );

  return (
    <>
      <BlueprintHero />
      <SheetIndex />
      <Compare />
      <Language />
      <Capabilities />
      <Agents />
      <Runtimes />
      <Zone
        id="gallery"
        letter="G"
        title="全部由 Sculta 自己渲染"
        lead="下面每个零件都由本站的 WASM 引擎在构建时渲染，点击即可在试玩页里改代码。"
      >
        <Gallery />
      </Zone>
      <Benchmarks />
      <Closing />
    </>
  );
}
