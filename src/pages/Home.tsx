import { useState } from "react";
import { Link } from "react-router";
import { Cpu, Layers, Package, Server, ShieldCheck, Sparkles } from "lucide-react";
import { CodeBlock } from "../components/CodeBlock";
import { CopyButton } from "../components/CopyButton";
import { DataTable } from "../components/DataTable";
import { Rich } from "../components/Rich";
import { Viewport } from "../components/Viewport";
import { HERO_STATS, COMPARISON } from "../data/metrics";
import { FEATURES } from "../data/features";
import { ENVIRONMENTS, CLI_QUICK } from "../data/reference";
import { PRESETS, PRESET_BY_ID, renderUrl } from "../data/presets";
import {
  AGENT_SETUP_PROMPT,
  CLI_COMMANDS,
  MCP_CONFIG,
  NPM_INSTALL,
  QUICKSTART_NATIVE,
  QUICKSTART_NPM,
} from "../data/snippets";
import { SITE, up } from "../data/site";
import { DOC_ROUTES } from "../routes";
import { useDocumentMeta } from "../lib/use-document-meta";

const HERO_TABS = [
  { id: "quad", label: "4 视图" },
  { id: "iso", label: "等轴测" },
  { id: "svg", label: "SVG 蓝图" },
] as const;

function HeroShowcase() {
  const [view, setView] = useState<(typeof HERO_TABS)[number]["id"]>("quad");
  const flange = PRESET_BY_ID.get("flange");

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-panel shadow-[var(--shadow)]">
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-elevated/60 px-3 py-2">
        <span className="font-mono text-[11px] tracking-wide text-fg-dim">VIEWPORT</span>
        <span className="font-mono text-[11px] text-fg-dim">· 零 GPU · 1024 px</span>
        <div className="ml-auto flex items-center gap-1">
          {HERO_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setView(tab.id)}
              className={`rounded px-2 py-1 font-mono text-[11px] transition-colors ${
                view === tab.id
                  ? "bg-accent text-accent-ink"
                  : "text-fg-dim hover:bg-elevated hover:text-fg"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid-surface-fine bg-[#e9e9e9]">
        <img
          src={renderUrl("flange", view)}
          alt="Sculta 渲染的法兰盘示例"
          className="block aspect-square w-full object-contain"
        />
      </div>

      {flange ? (
        <CodeBlock
          code={flange.code}
          lang="sculta"
          title="flange.sculta · 5 行"
          className="rounded-none border-x-0 border-b-0"
        />
      ) : null}

      <div className="flex items-center justify-between gap-3 border-t border-line bg-elevated/40 px-3 py-2">
        <span className="font-mono text-[11px] text-fg-dim">15.3 ms · WT=ok · NM=0</span>
        <Link
          to="/playground?preset=flange"
          className="font-mono text-[11px] text-accent transition-opacity hover:opacity-80"
        >
          在试玩中打开
        </Link>
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section className="grid-surface border-b border-line">
      <div className="mx-auto grid max-w-[1440px] items-start gap-10 px-4 pt-10 pb-14 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:px-8 lg:pt-14 lg:pb-20">
        <div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-fg-dim">
            <span className="rounded border border-accent/40 bg-accent-soft px-2 py-0.5 text-accent">
              v{SITE.version}
            </span>
            <span>纯 Rust</span>
            <span>·</span>
            <span>零 GPU</span>
            <span>·</span>
            <span>CLI / WASM / MCP</span>
          </div>

          <h1 className="mt-5 text-[34px] leading-[1.18] font-semibold tracking-tight sm:text-[44px] lg:text-[50px]">
            为 AI 智能体打造的
            <br />
            无头 3D 多面体建模引擎
          </h1>

          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-fg-muted">
            原生 ~1.7 MB / WASM ~0.8 MB 的纯 Rust 引擎。Sculta 用单个二进制取代了 AI 智能体在无头
            Blender 里的 3D 网格建模、布尔运算与棚拍预览工作流 —— 换来紧凑的声明式管道语言{" "}
            <code className="rounded border border-line bg-elevated px-1.5 py-0.5 text-[13px] text-fg">
              Sculta-Pipe
            </code>
            、语义化边 / 面选择器、默认严格的流形 CSG 布尔、事务性快照，以及内置的零 GPU
            棚拍渲染器。
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              to="/docs/quickstart"
              className="rounded-lg bg-accent px-4 py-2 text-[14px] font-medium text-accent-ink transition-opacity hover:opacity-90"
            >
              快速开始
            </Link>
            <Link
              to="/playground"
              className="rounded-lg border border-line-strong bg-panel px-4 py-2 text-[14px] text-fg transition-colors hover:border-accent"
            >
              在线试玩
            </Link>
            <a
              href={SITE.repo}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg px-3 py-2 text-[14px] text-fg-muted transition-colors hover:text-fg"
            >
              GitHub 仓库
            </a>
          </div>

          <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-4">
            {HERO_STATS.map((stat) => (
              <div key={stat.label} className="bg-panel px-4 py-3.5">
                <dt className="text-[12px] text-fg-dim">{stat.label}</dt>
                <dd className="tnum mt-1 font-mono text-[20px] font-medium text-accent">
                  {stat.value}
                </dd>
                <p className="mt-0.5 font-mono text-[11px] text-fg-dim">{stat.note}</p>
              </div>
            ))}
          </dl>
        </div>

        <HeroShowcase />
      </div>
    </section>
  );
}

function Section({
  id,
  eyebrow,
  title,
  description,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="border-b border-line">
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8 lg:py-18">
        <p className="font-mono text-[11px] tracking-wider text-fg-dim uppercase">{eyebrow}</p>
        <h2 className="mt-2 text-[24px] font-semibold tracking-tight sm:text-[28px]">{title}</h2>
        {description ? (
          <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-fg-muted">{description}</p>
        ) : null}
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}

function Comparison() {
  return (
    <Section
      id="compare"
      eyebrow="对比"
      title="与原版无头 Blender 5.3 的正面对比"
      description="同一组精确尺寸任务上的实测结果：更快、更省 token、更小、更省内存。"
    >
      <DataTable
        columns={COMPARISON.columns}
        rows={COMPARISON.rows}
        emphasis={COMPARISON.emphasis}
        caption={COMPARISON.caption}
      />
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
    </Section>
  );
}

const FEATURE_ICONS = [Sparkles, Cpu, ShieldCheck, Layers, Package, Server];

function Features() {
  return (
    <Section
      id="features"
      eyebrow="特性"
      title="六项核心能力"
      description="从语言到内核、从渲染到导出，全部由一个纯 Rust 二进制提供。"
    >
      <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line lg:grid-cols-2">
        {FEATURES.map((feature, index) => {
          const Icon = FEATURE_ICONS[index % FEATURE_ICONS.length]!;
          return (
            <article key={feature.id} className="flex flex-col bg-panel p-6">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] text-fg-dim">{feature.index}</span>
                <Icon className="size-4 text-accent" />
                <h3 className="text-[17px] font-semibold">{feature.title}</h3>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {feature.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded border border-line bg-elevated/60 px-1.5 py-0.5 font-mono text-[11px] text-fg-dim"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <div className="mt-4 space-y-3 text-[14px] leading-relaxed text-fg-muted [&_code]:rounded [&_code]:border [&_code]:border-line [&_code]:bg-elevated [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[12.5px] [&_code]:text-fg">
                {feature.body.map((paragraph, paragraphIndex) => (
                  <p key={paragraphIndex}>
                    <Rich segments={paragraph} />
                  </p>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </Section>
  );
}

function Quickstart() {
  return (
    <Section
      id="quickstart"
      eyebrow="快速开始"
      title="两种上手方式"
      description="一条命令即可跑通：导出 GLB、渲染 PNG、绘制 SVG 蓝图。"
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h3 className="mb-3 flex items-center gap-2 text-[15px] font-semibold">
            <span className="font-mono text-[11px] text-accent">01</span>
            npm 零安装（跨平台 WASM）
          </h3>
          <CodeBlock code={QUICKSTART_NPM} lang="bash" title="终端" />
        </div>
        <div>
          <h3 className="mb-3 flex items-center gap-2 text-[15px] font-semibold">
            <span className="font-mono text-[11px] text-accent">02</span>
            构建原生 Rust 二进制（~1.7–1.8 MB）
          </h3>
          <CodeBlock code={QUICKSTART_NATIVE} lang="bash" title="终端" />
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.15fr] lg:items-start">
        <Viewport
          src={renderUrl("flange", "quad")}
          alt="Sculta 内置的 4 视图棚拍渲染"
          meta="quad · 1024 px"
          caption="内置的纯 Rust 4 视图棚拍渲染：无需 GPU，约 2.8 ms 出一张 ~20–75 KB 的 PNG。"
        />
        <div>
          <h3 className="mb-3 text-[15px] font-semibold">
            或者从任何能执行 shell 的 Agent 直接调用
          </h3>
          <CodeBlock code={CLI_COMMANDS} lang="bash" title="sculta CLI" />
          <ul className="mt-4 space-y-2 text-[13px] text-fg-muted">
            {CLI_QUICK.map((item) => (
              <li key={item.cmd} className="flex flex-wrap gap-x-2">
                <code className="font-mono text-[12px] text-fg">{item.cmd.split(" ")[0]}</code>
                <span className="text-fg-dim">·</span>
                <span>{item.note}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}

function Agents() {
  return (
    <Section
      id="agents"
      eyebrow="AI 智能体"
      title="为 Agent 而生：MCP、CLI、Skills 与 GBNF"
      description="Sculta 面向 AI 智能体设计，可通过 MCP、CLI、Agent Skills 或 GBNF 受限解码直接接入。"
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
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
            {[
              { label: "Agent 安装手册", path: "docs/agent-setup.md" },
              { label: "LLM Agent Skill", path: "SKILL.md" },
              { label: "机器可读索引", path: "llms.txt" },
              { label: "完整 Agent 集成指南", path: "AGENTS.md" },
              { label: "受限解码语法（sculta spec --gbnf）", path: "grammar/sculta_pipe.gbnf" },
            ].map((item) => (
              <li key={item.path}>
                <a
                  href={up(item.path)}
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
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="mb-3 text-[15px] font-semibold">MCP 服务器配置</h3>
            <CodeBlock code={MCP_CONFIG} lang="json" title="mcp.json" />
            <p className="mt-3 text-[13px] leading-relaxed text-fg-muted">
              4 个工具（<code className="font-mono text-[12px]">eval</code>、
              <code className="font-mono text-[12px]">inspect</code>、
              <code className="font-mono text-[12px]">tx</code>、
              <code className="font-mono text-[12px]">export</code>）共 900 个 o200k
              token，支持融合的 <code className="font-mono text-[12px]">eval(out=[])</code>、批量{" "}
              <code className="font-mono text-[12px]">export(paths=[])</code>、命名视图、增量优先的{" "}
              <code className="font-mono text-[12px]">observe()</code> 与可选的{" "}
              <code className="font-mono text-[12px]">--log</code> JSONL 会话日志。
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-[15px] font-semibold">npm 包（零依赖 WASM）</h3>
            <CodeBlock code={NPM_INSTALL} lang="bash" title="终端" />
          </div>
        </div>
      </div>
    </Section>
  );
}

function Runtimes() {
  return (
    <Section
      id="runtimes"
      eyebrow="运行环境"
      title="边缘、云、Agent VM 与离线沙箱"
      description={ENVIRONMENTS.intro}
    >
      <DataTable
        columns={ENVIRONMENTS.columns}
        rows={ENVIRONMENTS.rows}
        numeric={ENVIRONMENTS.numeric}
        emphasis={ENVIRONMENTS.emphasis}
      />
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
    </Section>
  );
}

function Gallery() {
  return (
    <Section
      id="gallery"
      eyebrow="示例"
      title="全部由 Sculta 自己渲染"
      description="下面每个零件都由本站的 WASM 引擎在构建时渲染，点击即可在试玩页里改代码。"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PRESETS.map((preset) => (
          <Link
            key={preset.id}
            to={`/playground?preset=${preset.id}`}
            className="group overflow-hidden rounded-lg border border-line bg-panel transition-colors hover:border-accent"
          >
            <div className="grid-surface-fine bg-[#e9e9e9]">
              <img
                src={renderUrl(preset.id, "iso")}
                alt={`${preset.title} 渲染结果`}
                loading="lazy"
                className="block aspect-square w-full object-contain"
              />
            </div>
            <div className="border-t border-line px-3 py-2.5">
              <p className="text-[14px] font-medium text-fg">{preset.title}</p>
              <p className="mt-0.5 text-[12.5px] leading-snug text-fg-dim">{preset.summary}</p>
            </div>
          </Link>
        ))}
      </div>
    </Section>
  );
}

const BENCH_HIGHLIGHTS = [
  { value: "3.49×", label: "完成 token 更少", note: "12 模型合计 84,551 vs 294,661" },
  { value: "+16.4 pp", label: "通过率提升", note: "95.5% vs 79.1%" },
  { value: "5.60×", label: "代码 token 更短", note: "中位数 115 vs 644" },
  { value: "100 / 100", label: "压力矩阵通过", note: "原生 = WASM = trimesh" },
];

function Benchmarks() {
  return (
    <Section
      id="benchmarks"
      eyebrow="基准测试"
      title="12 个模型、9 个实验室、144 次试验"
      description="所有模型都在原版无头 Blender 5.3.0（bpy）与 Sculta 之间做正面对比，并用 trimesh + scipy 独立验证。"
    >
      <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {BENCH_HIGHLIGHTS.map((item) => (
          <div key={item.label} className="bg-panel px-5 py-5">
            <p className="tnum font-mono text-[26px] font-medium text-accent">{item.value}</p>
            <p className="mt-1 text-[14px] text-fg">{item.label}</p>
            <p className="mt-0.5 font-mono text-[11px] text-fg-dim">{item.note}</p>
          </div>
        ))}
      </div>
      <div className="mt-6">
        <Link
          to="/docs/benchmarks"
          className="inline-flex items-center gap-2 rounded-lg border border-line-strong bg-panel px-4 py-2 text-[14px] text-fg transition-colors hover:border-accent"
        >
          查看完整基准测试
        </Link>
      </div>
    </Section>
  );
}

function DocsTeaser() {
  return (
    <Section
      id="docs"
      eyebrow="文档"
      title="中文文档"
      description="站内文档覆盖 README 的全部章节，并指向更深入的上游指南。"
    >
      <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {DOC_ROUTES.map((route) => (
          <Link
            key={route.path}
            to={route.path}
            className="bg-panel p-5 transition-colors hover:bg-elevated/60"
          >
            <p className="font-mono text-[11px] text-fg-dim">{route.group}</p>
            <p className="mt-1.5 text-[16px] font-medium text-fg">{route.title}</p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-fg-muted">{route.description}</p>
          </Link>
        ))}
      </div>
    </Section>
  );
}

function Closing() {
  return (
    <section className="grid-surface">
      <div className="mx-auto flex max-w-[1440px] flex-col items-start gap-6 px-4 py-16 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div>
          <h2 className="text-[26px] font-semibold tracking-tight sm:text-[30px]">
            用 5 行 Sculta-Pipe 换一个水密零件
          </h2>
          <p className="mt-2 max-w-2xl text-[15px] text-fg-muted">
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
    "Sculta 中文站 — 为 AI 智能体打造的无头 3D 多面体建模引擎",
    "原生 ~1.7 MB / WASM ~0.8 MB 的纯 Rust 无头 3D 多面体建模引擎，专为 AI 智能体打造：声明式 Sculta-Pipe 语言、严格流形 CSG 布尔、零 GPU 棚拍渲染与 MCP 服务器。",
  );

  return (
    <>
      <Hero />
      <Comparison />
      <Features />
      <Quickstart />
      <Agents />
      <Runtimes />
      <Gallery />
      <Benchmarks />
      <DocsTeaser />
      <Closing />
    </>
  );
}
