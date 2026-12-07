import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  Camera,
  Cpu,
  FileCode2,
  FileOutput,
  Globe,
  Play,
  Server,
  Shield,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { BlueprintHero } from "../components/home/BlueprintHero";
import { BarRowList, type BarRow } from "../components/home/CompareBars";
import { Gallery } from "../components/home/Gallery";
import { CodeBlock } from "../components/CodeBlock";
import { CopyButton } from "../components/CopyButton";
import { DataTable } from "../components/DataTable";
import { Rich } from "../components/Rich";
import { COMPARISON, HERO_STATS } from "../data/metrics";
import { FEATURES } from "../data/features";
import { AGENT_ENTRY_POINTS } from "../data/reference";
import { RUNTIME_GROUPS, VOCABULARY } from "../data/runtimes";
import { AGENT_SETUP_PROMPT, CLI_COMMANDS, FLANGE_SCRIPT, MCP_CONFIG } from "../data/snippets";
import { up } from "../data/site";
import { useDocumentMeta } from "../lib/use-document-meta";

const SHEET_INDEX = [
  { id: "overview", label: "概览", href: "#overview" },
  { id: "compare", label: "正面对比", href: "#compare" },
  { id: "language", label: "建模语言", href: "#language" },
  { id: "capabilities", label: "核心能力", href: "#capabilities" },
  { id: "gallery", label: "渲染图库", href: "#gallery" },
  { id: "agents", label: "智能体接入", href: "#agents" },
  { id: "runtimes", label: "运行环境", href: "#runtimes" },
  { id: "benchmarks", label: "基准数据", href: "#benchmarks" },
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

type VocabKind = "prim" | "op" | "sel" | "query";

const VOCAB_META: Record<string, { kind: VocabKind; chip: string; dot: string }> = {
  基本体: { kind: "prim", chip: "chip chip-prim", dot: "bg-cobalt" },
  操作: { kind: "op", chip: "chip chip-op", dot: "bg-accent" },
  语义选择器: { kind: "sel", chip: "chip chip-sel", dot: "bg-amber" },
  查询: { kind: "query", chip: "chip chip-query", dot: "bg-ok" },
};

const RUNTIME_ICONS: Record<string, typeof Globe> = {
  边缘与浏览器: Globe,
  "Serverless 与容器": Server,
  "Agent VM 与 Notebook": Terminal,
  无网络沙箱: Shield,
};

function ImpactStrip() {
  return (
    <section
      aria-label="核心性能指标"
      className="mx-auto max-w-[1320px] px-4 pt-6 pb-8 sm:px-6 lg:px-8"
    >
      <dl className="grid grid-cols-2 divide-y divide-line border-y border-line sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        {HERO_STATS.map((item) => (
          <div key={item.label} className="px-4 py-5 sm:px-6">
            <dt className="text-[12.5px] text-fg-muted">{item.label}</dt>
            <dd className="tnum mt-1.5 font-mono text-[26px] font-semibold tracking-tight text-fg sm:text-[32px]">
              {item.value}
            </dd>
            <p className="mt-1 font-mono text-[11px] text-fg-dim">{item.note}</p>
          </div>
        ))}
      </dl>
    </section>
  );
}

function StickyNav() {
  const [activeId, setActiveId] = useState("overview");
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    // 原生 CSS scroll-target-group 支持时，仅在 scrollend 同步 aria-current（Modern Web Guidance: scrollspy）
    if (CSS.supports("scroll-target-group", "auto")) {
      const syncAria = () => {
        const current = navRef.current?.querySelector("a:target-current");
        const href = current?.getAttribute("href");
        if (href?.startsWith("#")) setActiveId(href.slice(1));
      };
      syncAria();
      document.addEventListener("scrollend", syncAria);
      return () => document.removeEventListener("scrollend", syncAria);
    }

    const sections = SHEET_INDEX.map((item) => document.getElementById(item.id)).filter(
      (element): element is HTMLElement => element !== null,
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-112px 0px -65% 0px", threshold: [0, 0.25] },
    );

    for (const section of sections) observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const supportsNativeScrollSpy =
    typeof CSS !== "undefined" && CSS.supports("scroll-target-group", "auto");

  return (
    <nav
      ref={navRef}
      aria-label="页面导航"
      className="scrollspy-nav sticky top-15 z-30 border-y border-line bg-bg/88 backdrop-blur-lg"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <ul className="flex items-center gap-1 overflow-x-auto py-2 text-[12.5px]">
          {SHEET_INDEX.map((item) => {
            const active = activeId === item.id;
            return (
              <li key={item.href} className="shrink-0">
                <a
                  href={item.href}
                  aria-current={active ? "true" : undefined}
                  className={`inline-block rounded-lg px-3 py-1 transition-colors ${
                    !supportsNativeScrollSpy && active
                      ? "target-current"
                      : "text-fg-muted hover:bg-elevated/70 hover:text-fg"
                  }`}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}

function CompareSection() {
  return (
    <section id="compare" tabIndex={-1} className="py-16 lg:py-22">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-[28px] leading-[1.18] font-semibold tracking-tight sm:text-[36px]">
              与原版无头 Blender 5.3 的正面对比
            </h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-fg-muted">
              同一组精确尺寸任务上的实测结果：更快、更省 token、更小体积、更低内存。
            </p>
          </div>
          <Link to="/docs/benchmarks" className="btn-secondary shrink-0 text-[13px]">
            查看完整基准
          </Link>
        </div>

        <div className="mt-8">
          <BarRowList rows={COMPARE_ROWS} aLabel="Blender" bLabel="Sculta" direction="lower" />
        </div>

        <div className="mt-6">
          <DataTable
            columns={COMPARISON.columns}
            rows={COMPARISON.rows}
            emphasis={COMPARISON.emphasis}
            caption={COMPARISON.caption}
          />
        </div>
      </div>
    </section>
  );
}

function LanguageSection() {
  const [focusKind, setFocusKind] = useState<VocabKind | null>(null);

  return (
    <section
      id="language"
      tabIndex={-1}
      className="border-t border-line bg-panel/45 py-16 lg:py-22"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-[28px] leading-[1.18] font-semibold tracking-tight sm:text-[36px]">
              一条管道，从基本体到水密零件
            </h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-fg-muted">
              用{" "}
              <code className="rounded border border-line bg-elevated px-1.5 py-0.5 font-mono text-[13px]">
                |
              </code>{" "}
              把基本体与操作串起来，用语义选择器指定边和面 —— 告别脆弱的整数顶点索引。
            </p>
          </div>
          <Link to="/docs/spec" className="btn-secondary shrink-0 text-[13px]">
            查看语言速查
          </Link>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start">
          <div>
            <CodeBlock
              code={FLANGE_SCRIPT}
              lang="sculta"
              title="flange.sculta · 悬停右侧词类联动高亮"
              className={focusKind ? `code-focus-${focusKind}` : ""}
            />
            <div className="bento-card mt-4 flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
              <p className="text-[13.5px] leading-relaxed text-fg-muted">
                <code className="rounded border border-line bg-elevated px-1.5 py-0.5 text-[12.5px] text-fg">
                  sculta spec
                </code>{" "}
                仅输出约 485 token 的完整语言参考，可直接塞进任何 Agent 上下文。
              </p>
              <Link
                to="/playground?preset=flange"
                className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[12px] font-medium text-accent transition-opacity hover:opacity-80"
              >
                <Play className="size-3" aria-hidden="true" />
                <span>在试玩中运行</span>
              </Link>
            </div>
          </div>

          <div className="bento-card space-y-4 p-5">
            <p className="font-mono text-[11px] text-fg-dim">
              悬停下方任意词类，实时高亮左侧源码中的对应元素
            </p>
            {VOCABULARY.map((group) => {
              const meta = VOCAB_META[group.title] ?? {
                kind: "prim" as VocabKind,
                chip: "chip",
                dot: "bg-fg-dim",
              };
              const focused = focusKind === meta.kind;
              return (
                <button
                  key={group.title}
                  type="button"
                  aria-pressed={focused}
                  onMouseEnter={() => setFocusKind(meta.kind)}
                  onMouseLeave={() => setFocusKind(null)}
                  onFocus={() => setFocusKind(meta.kind)}
                  onBlur={() => setFocusKind(null)}
                  onClick={() => setFocusKind((prev) => (prev === meta.kind ? null : meta.kind))}
                  className={`block w-full cursor-pointer rounded-xl border p-3 text-left transition-colors ${
                    focused
                      ? "border-line-strong bg-elevated/70"
                      : "border-transparent hover:bg-elevated/40"
                  }`}
                >
                  <span className="mb-2 flex items-center gap-2 font-mono text-[11.5px] font-medium text-fg">
                    <span className={`size-2 rounded-full ${meta.dot}`} aria-hidden="true" />
                    <span>{group.title}</span>
                  </span>
                  <span className="flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <span key={item} className={meta.chip}>
                        {item}
                      </span>
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function CapabilitiesBento() {
  const [, kernel, constraints, render, io, server] = FEATURES;

  return (
    <section id="capabilities" tabIndex={-1} className="border-t border-line py-16 lg:py-22">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-[28px] leading-[1.18] font-semibold tracking-tight sm:text-[36px]">
            内核、约束、渲染与导出
          </h2>
          <p className="mt-3 text-[15.5px] leading-relaxed text-fg-muted">
            除建模语言之外的五项核心能力，全部由同一个零依赖纯 Rust 二进制提供。
          </p>
        </div>

        {/* 非对称 12 列建筑感 Bento 布局 */}
        <div className="mt-8 grid gap-4 lg:grid-cols-12">
          {/* 1. 纯 Rust 内核 (7 cols) */}
          {kernel ? (
            <article className="bento-card flex flex-col justify-between overflow-hidden p-6 lg:col-span-7">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 font-mono text-[12px] text-cobalt">
                    <Cpu className="size-4" aria-hidden="true" />
                    <span>{kernel.tags.join(" · ")}</span>
                  </span>
                </div>
                <h3 className="mt-3 text-[20px] font-semibold text-fg">{kernel.title}</h3>
                <div className="mt-3 space-y-2.5 text-[14px] leading-relaxed text-fg-muted [&_code]:rounded [&_code]:border [&_code]:border-line [&_code]:bg-elevated [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[12px] [&_code]:text-fg">
                  {kernel.body.map((p, idx) => (
                    <p key={idx}>
                      <Rich segments={p} />
                    </p>
                  ))}
                </div>
              </div>

              {/* 原创矢量几何线框示意 */}
              <div className="mt-5 flex items-center justify-between rounded-xl border border-line bg-elevated/45 px-4 py-3">
                <div className="font-mono text-[11.5px] text-fg-muted">
                  <span className="text-ok">● WATERTIGHT</span> · 双精度 f64 · BVH 加速布尔
                </div>
                <svg viewBox="0 0 120 44" className="h-9 w-28 shrink-0" aria-hidden="true">
                  <polygon
                    points="22,6 42,14 42,32 22,40 2,32 2,14"
                    fill="none"
                    stroke="var(--cobalt)"
                    strokeWidth="1.3"
                  />
                  <polyline
                    points="2,14 22,22 42,14"
                    fill="none"
                    stroke="var(--cobalt)"
                    strokeWidth="1"
                    opacity="0.6"
                  />
                  <line
                    x1="22"
                    y1="22"
                    x2="22"
                    y2="40"
                    stroke="var(--cobalt)"
                    strokeWidth="1"
                    opacity="0.6"
                  />
                  <path d="M52 22h16" stroke="var(--fg-dim)" strokeDasharray="3 3" />
                  <circle
                    cx="94"
                    cy="22"
                    r="16"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="1.3"
                  />
                  <ellipse
                    cx="94"
                    cy="22"
                    rx="16"
                    ry="6"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="1"
                    opacity="0.55"
                  />
                </svg>
              </div>
            </article>
          ) : null}

          {/* 2. 空间约束与工艺 lint (5 cols) */}
          {constraints ? (
            <article className="bento-card flex flex-col justify-between p-6 lg:col-span-5">
              <div>
                <span className="inline-flex items-center gap-2 font-mono text-[12px] text-ok">
                  <ShieldCheck className="size-4" aria-hidden="true" />
                  <span>{constraints.tags.join(" · ")}</span>
                </span>
                <h3 className="mt-3 text-[20px] font-semibold text-fg">{constraints.title}</h3>
                <div className="mt-3 space-y-2.5 text-[14px] leading-relaxed text-fg-muted [&_code]:rounded [&_code]:border [&_code]:border-line [&_code]:bg-elevated [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[12px] [&_code]:text-fg">
                  {constraints.body.map((p, idx) => (
                    <p key={idx}>
                      <Rich segments={p} />
                    </p>
                  ))}
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-line bg-elevated/45 p-3 font-mono text-[11.5px]">
                <div className="flex items-center justify-between text-fg-muted">
                  <span>base ↔ pin</span>
                  <span className="rounded bg-ok-soft px-1.5 py-0.5 text-ok">CONTACT · 0.000</span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-fg-dim">
                  <span>lint(scene)</span>
                  <span>0 findings · 确定性校验</span>
                </div>
              </div>
            </article>
          ) : null}

          {/* 3. 零 GPU 渲染与蓝图 (5 cols) */}
          {render ? (
            <article className="bento-card flex flex-col justify-between overflow-hidden p-6 lg:col-span-5">
              <div>
                <span className="inline-flex items-center gap-2 font-mono text-[12px] text-accent">
                  <Camera className="size-4" aria-hidden="true" />
                  <span>{render.tags.join(" · ")}</span>
                </span>
                <h3 className="mt-3 text-[20px] font-semibold text-fg">{render.title}</h3>
                <div className="mt-3 space-y-2.5 text-[14px] leading-relaxed text-fg-muted [&_code]:rounded [&_code]:border [&_code]:border-line [&_code]:bg-elevated [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[12px] [&_code]:text-fg">
                  {render.body.map((p, idx) => (
                    <p key={idx}>
                      <Rich segments={p} />
                    </p>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex items-center gap-4 rounded-xl border border-line bg-elevated/45 p-3">
                <div className="studio-stage-png size-20 shrink-0 overflow-hidden rounded-lg border border-line">
                  <img
                    src="/renders/flange-quad.png"
                    alt="4 视图棚拍渲染缩略图"
                    width={1024}
                    height={1024}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-contain"
                  />
                </div>
                <div className="font-mono text-[11.5px]">
                  <p className="font-medium text-fg">4 视图棚拍 PNG · ~2.8 ms</p>
                  <p className="mt-1 text-fg-dim">无需 GPU · 含 SVG 尺寸蓝图</p>
                </div>
              </div>
            </article>
          ) : null}

          {/* 4. 导入、减面与导出 (7 cols) */}
          {io ? (
            <article className="bento-card flex flex-col justify-between p-6 lg:col-span-7">
              <div>
                <span className="inline-flex items-center gap-2 font-mono text-[12px] text-amber">
                  <FileOutput className="size-4" aria-hidden="true" />
                  <span>{io.tags.join(" · ")}</span>
                </span>
                <h3 className="mt-3 text-[20px] font-semibold text-fg">{io.title}</h3>
                <div className="mt-3 space-y-2.5 text-[14px] leading-relaxed text-fg-muted [&_code]:rounded [&_code]:border [&_code]:border-line [&_code]:bg-elevated [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[12px] [&_code]:text-fg">
                  {io.body.map((p, idx) => (
                    <p key={idx}>
                      <Rich segments={p} />
                    </p>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 rounded-xl border border-line bg-elevated/45 px-4 py-3 font-mono text-[11.5px]">
                <span className="rounded-md bg-panel px-2 py-1 text-fg">Sculta-Pipe</span>
                <ArrowRight className="size-3.5 text-fg-dim" aria-hidden="true" />
                {["GLB", "STEP", "3MF", "STL", "OBJ", "SVG", "PNG"].map((fmt) => (
                  <span key={fmt} className="chip">
                    .{fmt.toLowerCase()}
                  </span>
                ))}
              </div>
            </article>
          ) : null}

          {/* 5. 可选无头服务器 + 快捷入口 (12 cols) */}
          {server ? (
            <div className="bento-card flex flex-col justify-between gap-6 p-6 lg:col-span-12 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 font-mono text-[12px] text-fg-muted">
                  <Server className="size-4 text-cobalt" aria-hidden="true" />
                  <span>{server.tags.join(" · ")}</span>
                </span>
                <h3 className="mt-2 text-[19px] font-semibold text-fg">{server.title}</h3>
                <div className="mt-2 text-[14px] leading-relaxed text-fg-muted [&_code]:rounded [&_code]:border [&_code]:border-line [&_code]:bg-elevated [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[12px] [&_code]:text-fg">
                  {server.body.map((p, idx) => (
                    <p key={idx}>
                      <Rich segments={p} />
                    </p>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5 shrink-0">
                {[
                  { to: "/docs/features", label: "特性详述" },
                  { to: "/docs/spec", label: "语言速查" },
                  { to: "/docs/benchmarks", label: "基准测试" },
                  { to: "/playground", label: "在线试玩" },
                ].map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="btn-secondary px-3.5 py-2 font-mono text-[12px]"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function GallerySection() {
  return (
    <section
      id="gallery"
      tabIndex={-1}
      className="deferred-section border-t border-line bg-panel/45 py-16 lg:py-22"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-[28px] leading-[1.18] font-semibold tracking-tight sm:text-[36px]">
            全部由 Sculta 自己渲染
          </h2>
          <p className="mt-3 text-[15.5px] leading-relaxed text-fg-muted">
            下面每个零件都由本站的 WASM 引擎在构建时渲染，点击即可在试玩页里修改代码。
          </p>
        </div>

        <div className="mt-8">
          <Gallery />
        </div>
      </div>
    </section>
  );
}

type AgentTab = "prompt" | "mcp" | "cli";

const AGENT_TABS: { id: AgentTab; label: string }[] = [
  { id: "prompt", label: "Agent 自动安装" },
  { id: "mcp", label: "MCP 配置" },
  { id: "cli", label: "CLI 调用" },
];

function AgentsSection() {
  const [tab, setTab] = useState<AgentTab>("prompt");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  return (
    <section
      id="agents"
      tabIndex={-1}
      className="deferred-section border-t border-line py-16 lg:py-22"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-[28px] leading-[1.18] font-semibold tracking-tight sm:text-[36px]">
              为 Agent 而生：MCP、CLI、Skills 与 GBNF
            </h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-fg-muted">
              通过 MCP、CLI、Agent Skills 或 GBNF 受限解码直接接入任意编码 Agent。
            </p>
          </div>
          <Link to="/docs/agents" className="btn-secondary shrink-0 text-[13px]">
            Agent 接入指南
          </Link>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
          <div className="space-y-4">
            <ul className="bento-card divide-y divide-line overflow-hidden">
              {AGENT_ENTRY_POINTS.map((item) => (
                <li key={`${item.path}#${item.hash ?? ""}`}>
                  <a
                    href={up(item.path) + (item.hash ? `#${item.hash}` : "")}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center justify-between gap-4 px-4 py-3 text-[13.5px] text-fg-muted transition-colors hover:bg-elevated/50 hover:text-fg"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <FileCode2 className="size-4 shrink-0 text-cobalt" aria-hidden="true" />
                      <span className="font-medium text-fg">{item.label}</span>
                    </span>
                    <span className="font-mono text-[11px] text-fg-dim">{item.path}</span>
                  </a>
                </li>
              ))}
            </ul>

            <div className="bento-card p-5">
              <p className="text-[15px] font-semibold text-fg">跨引擎目标规划器</p>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-fg-muted">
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

          {/* 标签切换式接入工作室终端 */}
          <div className="bento-card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-elevated/55 px-3 py-2">
              <div role="tablist" aria-label="Agent 接入方式" className="flex items-center gap-1">
                {AGENT_TABS.map((item, idx) => {
                  const selected = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      id={`agent-tab-${item.id}`}
                      ref={(el) => {
                        tabRefs.current[idx] = el;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls={`agent-panel-${item.id}`}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => setTab(item.id)}
                      onKeyDown={(event) => {
                        let nextIdx: number | null = null;
                        if (event.key === "ArrowRight") {
                          nextIdx = (idx + 1) % AGENT_TABS.length;
                        } else if (event.key === "ArrowLeft") {
                          nextIdx = (idx - 1 + AGENT_TABS.length) % AGENT_TABS.length;
                        } else if (event.key === "Home") {
                          nextIdx = 0;
                        } else if (event.key === "End") {
                          nextIdx = AGENT_TABS.length - 1;
                        }
                        if (nextIdx !== null) {
                          event.preventDefault();
                          const next = AGENT_TABS[nextIdx]!;
                          setTab(next.id);
                          tabRefs.current[nextIdx]?.focus();
                        }
                      }}
                      className={`rounded-lg px-2.5 py-1 font-mono text-[11.5px] transition-colors ${
                        selected
                          ? "bg-accent font-medium text-accent-ink"
                          : "text-fg-muted hover:bg-panel hover:text-fg"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <span className="hidden font-mono text-[11px] text-fg-dim sm:inline">
                4 工具 · 900 token
              </span>
            </div>

            {tab === "prompt" ? (
              <div
                id="agent-panel-prompt"
                role="tabpanel"
                aria-labelledby="agent-tab-prompt"
                className="p-5"
              >
                <p className="text-[14px] font-medium text-fg">让你的编码 Agent 自己完成安装</p>
                <p className="mt-1 text-[13px] text-fg-muted">
                  粘贴到 Claude Code、Codex、Cursor 或 Antigravity：
                </p>
                <div className="mt-3 flex items-start gap-3 rounded-xl border border-line bg-elevated/65 p-3.5">
                  <span className="mt-0.5 font-mono text-[12px] text-accent select-none">&gt;</span>
                  <p className="flex-1 font-mono text-[12.5px] leading-relaxed text-fg-muted">
                    {AGENT_SETUP_PROMPT}
                  </p>
                  <CopyButton text={AGENT_SETUP_PROMPT} />
                </div>
              </div>
            ) : tab === "mcp" ? (
              <div
                id="agent-panel-mcp"
                role="tabpanel"
                aria-labelledby="agent-tab-mcp"
                className="p-4"
              >
                <CodeBlock code={MCP_CONFIG} lang="json" title="mcp.json" />
                <p className="mt-3 text-[12.5px] leading-relaxed text-fg-muted">
                  提供 <code className="font-mono">eval</code>、
                  <code className="font-mono">inspect</code>、<code className="font-mono">tx</code>
                  、<code className="font-mono">export</code>，支持融合输出、增量观察与 JSONL
                  会话日志。
                </p>
              </div>
            ) : (
              <div
                id="agent-panel-cli"
                role="tabpanel"
                aria-labelledby="agent-tab-cli"
                className="p-4"
              >
                <CodeBlock code={CLI_COMMANDS} lang="bash" title="sculta CLI" />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function RuntimesSection() {
  return (
    <section
      id="runtimes"
      tabIndex={-1}
      className="deferred-section border-t border-line bg-panel/45 py-16 lg:py-22"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-[28px] leading-[1.18] font-semibold tracking-tight sm:text-[36px]">
              几乎可以在任何地方运行
            </h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-fg-muted">
              零导入 ~0.8 MB WebAssembly 模块（无 WASI、无顶层 node:*）与 ~1.3 MB 静态 musl Linux
              二进制，无 GPU、~6–14 MB 内存。
            </p>
          </div>
          <Link to="/docs/deploy" className="btn-secondary shrink-0 text-[13px]">
            运行环境与部署
          </Link>
        </div>

        <div className="mt-8 divide-y divide-line border-y border-line">
          {RUNTIME_GROUPS.map((group) => {
            const Icon = RUNTIME_ICONS[group.name] ?? Globe;
            return (
              <div
                key={group.name}
                className="grid gap-4 py-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8"
              >
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border border-line bg-panel text-cobalt">
                    <Icon className="size-3.5" aria-hidden="true" />
                  </span>
                  <h3 className="text-[15.5px] font-semibold text-fg">{group.name}</h3>
                </div>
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
            );
          })}
        </div>
      </div>
    </section>
  );
}

function BenchmarksSection() {
  return (
    <section
      id="benchmarks"
      tabIndex={-1}
      className="deferred-section border-t border-line py-16 lg:py-22"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-[28px] leading-[1.18] font-semibold tracking-tight sm:text-[36px]">
              12 个模型、9 个实验室、144 次试验
            </h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-fg-muted">
              所有模型都在原版无头 Blender 5.3.0（bpy）与 Sculta 之间做正面对比，并用 trimesh +
              scipy 独立验证。
            </p>
          </div>
          <Link to="/docs/benchmarks" className="btn-secondary shrink-0 text-[13px]">
            查看完整基准测试
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BENCH_NUMBERS.map((item) => (
            <div key={item.label} className="bento-card p-5">
              <p className="tnum font-mono text-[28px] font-semibold text-ok">{item.value}</p>
              <p className="mt-1 text-[14.5px] font-medium text-fg">{item.label}</p>
              <p className="mt-0.5 font-mono text-[11px] text-fg-dim">{item.note}</p>
            </div>
          ))}
        </div>

        <div className="mt-6">
          <BarRowList rows={QUALITY_ROWS} aLabel="bpy" bLabel="Sculta" direction="higher" />
        </div>
      </div>
    </section>
  );
}

function ClosingSection() {
  return (
    <section className="deferred-section mx-auto max-w-[1320px] px-4 pt-4 pb-8 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl border border-line-strong bg-[#0e121a] px-6 py-14 text-[#f0f3f8] shadow-[var(--shadow)] sm:px-12 sm:py-18">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(55% 70% at 85% 20%, rgba(255, 106, 61, 0.16) 0%, transparent 70%), radial-gradient(45% 60% at 15% 85%, rgba(96, 165, 250, 0.12) 0%, transparent 70%)",
          }}
          aria-hidden="true"
        />
        <svg
          viewBox="0 0 600 320"
          className="pointer-events-none absolute right-0 bottom-0 h-full w-auto opacity-25"
          aria-hidden="true"
        >
          <circle cx="480" cy="240" r="140" fill="none" stroke="rgba(255,255,255,0.22)" />
          <circle
            cx="480"
            cy="240"
            r="220"
            fill="none"
            stroke="rgba(255,255,255,0.14)"
            strokeDasharray="4 6"
          />
        </svg>

        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div>
            <h2 className="text-[28px] leading-[1.15] font-semibold tracking-tight sm:text-[40px]">
              用 5 行 Sculta-Pipe 换一个水密零件
            </h2>
            <p className="mt-3.5 max-w-xl text-[15.5px] leading-relaxed text-[#98a4b8]">
              不需要 953 MB 的桌面技术栈，也不需要脆弱的 bpy
              脚本。安装、渲染、导出、lint，一次到位。
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/docs/quickstart" className="btn-primary px-5 py-2.5">
              快速开始
            </Link>
            <Link
              to="/playground"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/8 px-5 py-2.5 text-[14px] font-medium text-white backdrop-blur-xs transition-colors hover:border-white/30 hover:bg-white/14"
            >
              <Play className="size-3.5 text-[#ff6a3d]" aria-hidden="true" />
              <span>在线试玩</span>
            </Link>
          </div>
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
    <main id="main-content" tabIndex={-1}>
      <BlueprintHero />
      <ImpactStrip />
      <StickyNav />
      <CompareSection />
      <LanguageSection />
      <CapabilitiesBento />
      <GallerySection />
      <AgentsSection />
      <RuntimesSection />
      <BenchmarksSection />
      <ClosingSection />
    </main>
  );
}
