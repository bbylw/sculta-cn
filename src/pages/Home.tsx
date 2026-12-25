import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { FileCode2 } from "lucide-react";
import { Hero } from "../components/home/Hero";
import { PipelineLab } from "../components/home/PipelineLab";
import { FormatMatrix } from "../components/home/FormatMatrix";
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
import {
  AGENT_SETUP_PROMPT,
  CLI_COMMANDS,
  CONTRACT_EXAMPLE,
  MCP_CONFIG,
  STDLIB_MACROS,
} from "../data/snippets";
import { FORMAT_TOTAL } from "../data/formats";
import { up } from "../data/site";
import { useDocumentMeta } from "../lib/use-document-meta";

const SECTIONS = [
  { id: "overview", label: "概览" },
  { id: "compare", label: "对比" },
  { id: "language", label: "语言" },
  { id: "kernel", label: "内核" },
  { id: "render", label: "渲染" },
  { id: "formats", label: "格式" },
  { id: "gallery", label: "图库" },
  { id: "agents", label: "智能体" },
  { id: "benchmarks", label: "基准" },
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
    b: { value: 5.7, text: "~5.7–7.2 MB" },
    gain: "小 ~130×–320×",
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

const MODE_SAMPLES = [
  {
    src: "/renders/mode-enclosure.png",
    mode: "scale",
    part: "斜角外壳",
    note: "正交视图叠加刻度尺与比例条，可直接当验收图。",
  },
  {
    src: "/renders/mode-mug.png",
    mode: "section",
    part: "马克杯",
    note: "中面剖切，切面加斜线：一次看清壁厚与把手走向。",
  },
  {
    src: "/renders/mode-gear.png",
    mode: "wire",
    part: "直齿轮",
    note: "黏土色底上叠加全部网格边，齿形与孔位一目了然。",
  },
  {
    src: "/renders/mode-assembly.png",
    mode: "shaded",
    part: "两零件装配",
    note: "默认棚拍着色，命名零件与接触关系保持完整。",
  },
];

type VocabKind = "prim" | "op" | "sel" | "query";

const VOCAB_META: Record<string, { kind: VocabKind; chip: string; dot: string }> = {
  基本体: { kind: "prim", chip: "chip chip-prim", dot: "bg-accent" },
  操作: { kind: "op", chip: "chip chip-op", dot: "bg-fg" },
  语义选择器: { kind: "sel", chip: "chip chip-sel", dot: "bg-fg-muted" },
  查询: { kind: "query", chip: "chip chip-query", dot: "bg-fg-dim" },
};

type AgentTab = "prompt" | "mcp" | "cli";

const PLANNER_ENGINES = [
  { name: "Clipen", role: "2D 矢量与排料" },
  { name: "Sculta", role: "3D 实体与 CAD" },
  { name: "Hullyeah", role: "重拓扑与烘焙" },
  { name: "BoneDry", role: "骨骼与蒙皮" },
  { name: "Jolteon", role: "灯光与渲染" },
  { name: "RootCause", role: "地形与散布" },
] as const;

const AGENT_TABS: { id: AgentTab; label: string }[] = [
  { id: "prompt", label: "让 Agent 自己装" },
  { id: "mcp", label: "MCP" },
  { id: "cli", label: "CLI" },
];

function PlateHead({
  index,
  latin,
  title,
  lede,
  action,
}: {
  index: string;
  latin: string;
  title: string;
  lede?: string;
  action?: ReactNode;
}) {
  return (
    <div className="plate-head">
      <div className="max-w-[46rem]">
        <p className="plate-index">
          <b>{index}</b>
          <span>{latin}</span>
        </p>
        <h2 className="display-2 mt-3">{title}</h2>
        {lede ? <p className="lede mt-3 max-w-[38rem]">{lede}</p> : null}
      </div>
      {action ? <div className="shrink-0 pb-1">{action}</div> : null}
    </div>
  );
}

function StickyNav() {
  const [activeId, setActiveId] = useState("overview");
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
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

    const sections = SECTIONS.map((item) => document.getElementById(item.id)).filter(
      (element): element is HTMLElement => element !== null,
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-120px 0px -62% 0px", threshold: [0, 0.2] },
    );

    for (const section of sections) observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const native = typeof CSS !== "undefined" && CSS.supports("scroll-target-group", "auto");

  return (
    <nav
      ref={navRef}
      aria-label="页面导航"
      className="scrollspy-nav sticky top-15 z-30 bg-bg/92 backdrop-blur-md"
    >
      <div className="shell flex items-center gap-0.5 overflow-x-auto py-1.5">
        <span className="kicker mr-2 hidden shrink-0 pr-3 sm:inline-flex">Index</span>
        {SECTIONS.map((item, index) => {
          const active = activeId === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={active ? "true" : undefined}
              className={`inline-flex shrink-0 items-baseline gap-1.5 px-2.5 py-1.5 text-[12.5px] transition-colors ${
                !native && active
                  ? "target-current"
                  : active
                    ? "text-accent"
                    : "text-fg-muted hover:text-fg"
              }`}
            >
              <span className="font-mono text-[9.5px] tracking-[0.1em] text-fg-dim">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>{item.label}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}

function ComparePlate() {
  return (
    <section id="compare" tabIndex={-1} className="plate">
      <div className="shell">
        <PlateHead
          index="02"
          latin="Measure"
          title="同一组任务，两种技术栈。"
          lede="12 个模型、9 个实验室、144 次试验。全部与原版无头 Blender 5.3（bpy）正面对比，并用 trimesh + scipy 独立验证。"
          action={
            <Link to="/docs/benchmarks" className="btn-secondary text-[13px]">
              完整基准
            </Link>
          }
        />

        <BarRowList rows={COMPARE_ROWS} aLabel="Blender" bLabel="Sculta" direction="lower" />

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

function LanguagePlate() {
  const [focusKind, setFocusKind] = useState<VocabKind | null>(null);

  return (
    <section id="language" tabIndex={-1} className="plate">
      <div className="shell">
        <PlateHead
          index="03"
          latin="Language"
          title="把几何写成管道，而不是脚本。"
          lede="基本体与操作用竖线串起来，边和面用语义选择器指认。逐行追加即可看到模型与蓝图同步生长。"
          action={
            <Link to="/docs/spec" className="btn-secondary text-[13px]">
              语言速查
            </Link>
          }
        />

        <PipelineLab focus={focusKind} />

        <div className="mt-8 grid gap-4 border-t border-line pt-6 sm:grid-cols-2 lg:grid-cols-4">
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
                className={`block w-full border p-3.5 text-left transition-colors ${
                  focused
                    ? "border-accent bg-accent-soft"
                    : "border-line bg-transparent hover:border-line-strong"
                }`}
              >
                <span className="mb-2 flex items-baseline gap-2 font-mono text-[10.5px] tracking-[0.14em] text-fg uppercase">
                  <span className={`size-1.5 rounded-full ${meta.dot}`} aria-hidden="true" />
                  <span>{group.title}</span>
                  <span className="ml-auto text-fg-dim">{group.items.length}</span>
                </span>
                <span className="flex flex-wrap gap-1">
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

        <p className="mt-4 max-w-[78ch] text-[12.5px] leading-relaxed text-fg-muted">
          <code className="font-mono text-[11.5px] text-fg">sculta spec</code> 输出约 485 token
          的完整语言参考；
          <code className="font-mono text-[11.5px] text-fg">--topic stdlib</code> 另附一份零基础
          schema 开销的机加工宏目录，
          <code className="font-mono text-[11.5px] text-fg">--topic patterns</code>{" "}
          则给出多零件主视觉道具的建模套路。
        </p>
      </div>
    </section>
  );
}

/** 内角平滑过渡：剖面示意，与内核文案配套。 */
function FilletFigure() {
  return (
    <figure className="mt-auto">
      <svg
        viewBox="0 0 440 196"
        role="img"
        aria-label="L 形剖面，内角由 smooth_add 生成半径 3 毫米的 C¹ 圆角"
        className="h-auto w-full text-fg"
      >
        <defs>
          <pattern id="kernel-hatch" width="6" height="6" patternUnits="userSpaceOnUse">
            <path
              d="M0 6 L6 0"
              stroke="currentColor"
              strokeOpacity="0.3"
              strokeWidth="0.8"
              fill="none"
            />
          </pattern>
        </defs>

        <path
          d="M44 28 H300 V92 H210 Q210 130 172 130 V168 H44 Z"
          fill="url(#kernel-hatch)"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M210 92 Q210 130 172 130"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="210" cy="130" r="2.4" fill="var(--accent)" />
        <path
          d="M210 130 L246 152"
          stroke="var(--accent)"
          strokeWidth="1"
          strokeDasharray="2 3"
          fill="none"
        />
        <text x="251" y="156" fill="var(--accent)" fontFamily="var(--font-mono)" fontSize="11">
          r 3.0
        </text>
        <text
          x="251"
          y="170"
          fill="currentColor"
          fillOpacity="0.5"
          fontFamily="var(--font-mono)"
          fontSize="9.5"
        >
          C¹ 连续
        </text>

        <path
          d="M44 182 H300"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="0.9"
          strokeDasharray="3 4"
        />
        <path
          d="M44 178 V186 M300 178 V186"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="0.9"
        />
        <text
          x="172"
          y="192"
          textAnchor="middle"
          fill="currentColor"
          fillOpacity="0.5"
          fontFamily="var(--font-mono)"
          fontSize="9.5"
        >
          256.0 mm
        </text>
        <text
          x="44"
          y="20"
          fill="currentColor"
          fillOpacity="0.45"
          fontFamily="var(--font-mono)"
          fontSize="9.5"
          letterSpacing="0.12em"
        >
          SECTION · A–A
        </text>
      </svg>
    </figure>
  );
}

function KernelPlate() {
  const [, kernel, contracts] = FEATURES;

  return (
    <section id="kernel" tabIndex={-1} className="plate">
      <div className="shell">
        <PlateHead
          index="04"
          latin="Kernel"
          title="严格的布尔，随手的圆角。"
          lede="双精度多面体、BVH 局部化布尔与 C¹ 平滑过渡都在同一个内核里；每次求值要么得到水密实体，要么带着差值回滚。"
        />

        <div className="grid gap-4 lg:grid-cols-12">
          {kernel ? (
            <article className="bento-card flex min-w-0 flex-col p-5 sm:p-6 lg:col-span-7">
              <span className="kicker text-accent">{kernel.tags.join(" · ")}</span>
              <h3 className="display-3 mt-3">{kernel.title}</h3>
              <div className="mt-3 space-y-2.5 text-[14px] leading-relaxed text-fg-muted [&_code]:rounded-[2px] [&_code]:border [&_code]:border-line [&_code]:bg-elevated [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[12px] [&_code]:text-fg">
                {kernel.body.map((paragraph, index) => (
                  <p key={index}>
                    <Rich segments={paragraph} />
                  </p>
                ))}
              </div>
              <div className="mt-auto pt-6">
                <FilletFigure />
              </div>
              <div className="mt-6 grid grid-cols-3 gap-3 border-t border-line pt-4 font-mono text-[10.5px] text-fg-dim">
                <span>
                  <span className="block text-accent">WT=ok</span>水密
                </span>
                <span>
                  <span className="block text-accent">NM=0</span>非流形边
                </span>
                <span>
                  <span className="block text-accent">B=0</span>退化面
                </span>
              </div>
            </article>
          ) : null}

          {contracts ? (
            <article className="bento-card flex min-w-0 flex-col p-5 sm:p-6 lg:col-span-5">
              <span className="kicker text-accent">{contracts.tags.join(" · ")}</span>
              <h3 className="display-3 mt-3">{contracts.title}</h3>
              <div className="mt-3 space-y-2.5 text-[14px] leading-relaxed text-fg-muted [&_code]:rounded-[2px] [&_code]:border [&_code]:border-line [&_code]:bg-elevated [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[12px] [&_code]:text-fg">
                {contracts.body.map((paragraph, index) => (
                  <p key={index}>
                    <Rich segments={paragraph} />
                  </p>
                ))}
              </div>
              <div className="mt-4">
                <CodeBlock
                  code={CONTRACT_EXAMPLE}
                  lang="sculta"
                  title="contract.sculta"
                  copy={false}
                />
              </div>
            </article>
          ) : null}

          <article className="bento-card flex flex-col gap-4 p-5 sm:p-6 lg:col-span-12 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <span className="kicker text-accent">stdlib · 8 macros</span>
              <h3 className="display-3 mt-2">机加工宏，按需加载</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-fg-muted">
                <code className="font-mono text-[12px] text-fg">sculta spec --topic stdlib</code>{" "}
                给出八个已通过严格水密校验的{" "}
                <code className="font-mono text-[12px] text-fg">def</code> 宏，基础 schema
                开销为零。
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {STDLIB_MACROS.map((macro) => (
                <span key={macro} className="chip">
                  {macro}
                </span>
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

function RenderPlate() {
  return (
    <section id="render" tabIndex={-1} className="plate">
      <div className="shell">
        <PlateHead
          index="05"
          latin="Render"
          title="同一个引擎，四种看法。"
          lede="棚拍着色、剖面剖切、网格线框与正交标尺都由软件光栅器直接生成：没有 GPU，没有外部渲染器，512 px 四视图约 2.8 ms，1024 px 约 4.9 ms（Apple Silicon）。"
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MODE_SAMPLES.map((sample) => (
            <figure key={sample.src} className="bento-card overflow-hidden">
              <div className="studio-stage-png border-0 border-b border-line">
                <img
                  src={sample.src}
                  alt={`${sample.part}的${sample.mode}模式渲染`}
                  width={900}
                  height={900}
                  loading="lazy"
                  decoding="async"
                  className="block aspect-square w-full object-contain p-2"
                />
              </div>
              <figcaption className="p-3.5">
                <p className="flex items-baseline justify-between gap-2">
                  <span className="text-[13.5px] font-medium text-fg">{sample.part}</span>
                  <span className="font-mono text-[10px] tracking-[0.14em] text-accent uppercase">
                    {sample.mode}
                  </span>
                </p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-fg-dim">{sample.note}</p>
              </figcaption>
            </figure>
          ))}
        </div>

        <figure className="mt-4 bento-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5">
            <span className="kicker">sculta draw · blueprint</span>
            <span className="font-mono text-[10.5px] text-fg-dim">
              1200 × 900 · 矢量 · 尺寸按模型单位标注
            </span>
          </div>
          <div className="studio-stage-svg">
            <img
              src="/renders/gear.svg"
              alt="直齿轮的三视图矢量蓝图，带尺寸标注"
              width={1200}
              height={900}
              loading="lazy"
              decoding="async"
              className="block w-full"
            />
          </div>
        </figure>
      </div>
    </section>
  );
}

function FormatsPlate() {
  return (
    <section id="formats" tabIndex={-1} className="plate">
      <div className="shell">
        <PlateHead
          index="06"
          latin="Formats"
          title={`${FORMAT_TOTAL} 种格式，一条命令。`}
          lede="同一个二进制既是建模器，也是转换器：单位、轴向、多零件与轻量化都在转换时处理，零新增依赖。"
          action={
            <Link to="/docs/convert" className="btn-secondary text-[13px]">
              转换器文档
            </Link>
          }
        />
        <FormatMatrix />
      </div>
    </section>
  );
}

function GalleryPlate() {
  return (
    <section id="gallery" tabIndex={-1} className="deferred-section plate">
      <div className="shell">
        <PlateHead
          index="07"
          latin="Catalogue"
          title="全部由 Sculta 自己渲染。"
          lede="每张图都由站点内置的 WASM 引擎在构建时生成，点开即可在浏览器里改这段源码。"
        />
        <Gallery />
      </div>
    </section>
  );
}

function AgentsPlate() {
  const [tab, setTab] = useState<AgentTab>("prompt");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  return (
    <section id="agents" tabIndex={-1} className="deferred-section plate">
      <div className="shell">
        <PlateHead
          index="08"
          latin="Agents"
          title="智能体拿到的，是四个工具。"
          lede="MCP、CLI、Agent Skills 与 GBNF 受限解码共用同一套语言；eval、inspect、tx、export 共 ~1,265 token schema（3,842 B）。"
          action={
            <Link to="/docs/agents" className="btn-secondary text-[13px]">
              接入指南
            </Link>
          }
        />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] lg:items-start">
          <div className="space-y-4">
            <ul className="bento-card divide-y divide-line overflow-hidden">
              {AGENT_ENTRY_POINTS.map((item) => (
                <li key={`${item.path}#${item.hash ?? ""}`}>
                  <a
                    href={up(item.path) + (item.hash ? `#${item.hash}` : "")}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-elevated/50"
                  >
                    <span className="inline-flex min-w-0 items-center gap-2.5">
                      <FileCode2 className="size-3.5 shrink-0 text-accent" aria-hidden="true" />
                      <span className="text-[13.5px] font-medium text-fg">{item.label}</span>
                    </span>
                    <span className="truncate font-mono text-[10.5px] text-fg-dim">
                      {item.path}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="bento-card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2">
              <div role="tablist" aria-label="智能体接入方式" className="flex items-center gap-1">
                {AGENT_TABS.map((item, index) => {
                  const selected = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      ref={(element) => {
                        tabRefs.current[index] = element;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls={`agent-panel-${item.id}`}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => setTab(item.id)}
                      onKeyDown={(event) => {
                        let next: number | null = null;
                        if (event.key === "ArrowRight") next = (index + 1) % AGENT_TABS.length;
                        else if (event.key === "ArrowLeft")
                          next = (index - 1 + AGENT_TABS.length) % AGENT_TABS.length;
                        else if (event.key === "Home") next = 0;
                        else if (event.key === "End") next = AGENT_TABS.length - 1;
                        if (next === null) return;
                        event.preventDefault();
                        setTab(AGENT_TABS[next]!.id);
                        tabRefs.current[next]?.focus();
                      }}
                      className={`mode-tab ${selected ? "text-fg" : ""}`}
                      style={
                        selected
                          ? { color: "var(--fg)", borderBottomColor: "var(--accent)" }
                          : undefined
                      }
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <span className="hidden font-mono text-[10.5px] text-fg-dim sm:inline">
                4 工具 · ~1,265 token
              </span>
            </div>

            {tab === "prompt" ? (
              <div
                id="agent-panel-prompt"
                role="tabpanel"
                aria-labelledby="agent-tab-prompt"
                className="p-5"
              >
                <p className="text-[14px] font-medium text-fg">让编码 Agent 自己完成安装</p>
                <p className="mt-1 text-[13px] text-fg-muted">
                  粘贴给 Claude Code、Codex、Cursor 或 Antigravity：
                </p>
                <div className="mt-3 flex items-start gap-3 border border-line bg-elevated/50 p-3.5">
                  <span className="mt-0.5 font-mono text-[12px] text-accent select-none">$</span>
                  <p className="flex-1 font-mono text-[12px] leading-relaxed text-fg-muted">
                    {AGENT_SETUP_PROMPT}
                  </p>
                  <CopyButton text={AGENT_SETUP_PROMPT} />
                </div>
                <p className="mt-3 font-mono text-[10.5px] leading-relaxed text-fg-dim">
                  安装手册会自带截断保护与逐步校验，不需要人工盯进度。
                </p>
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
                  <code className="font-mono text-[11.5px]">--root</code> 把{" "}
                  <code className="font-mono text-[11.5px]">eval.out</code>、
                  <code className="font-mono text-[11.5px]">export</code> 与{" "}
                  <code className="font-mono text-[11.5px]">load()</code>{" "}
                  限制在项目目录内，适合会读取外部内容的 Agent。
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

        <div className="mt-4 grid gap-4 border border-line bg-elevated/40 p-5 sm:p-6 lg:grid-cols-[minmax(0,42ch)_minmax(0,1fr)] lg:items-center lg:gap-10">
          <div>
            <span className="kicker text-accent">planner · 6 engines</span>
            <p className="display-3 mt-2">跨引擎目标规划器</p>
            <p className="mt-2 max-w-[42ch] text-[13.5px] leading-relaxed text-fg-muted">
              规划器从目标输出反向推导，把任务拆成六条并行支线：矢量、实体、拓扑、绑定、灯光与地形各由一个引擎接手。
            </p>
            <a
              href="https://github.com/wrong-nebula/sculta/tree/main/examples/goal-planner"
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-block font-mono text-[11.5px] text-accent underline decoration-accent/30 underline-offset-4 transition-colors hover:decoration-accent"
            >
              目标规划器指南
            </a>
          </div>
          <ol className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {PLANNER_ENGINES.map((engine) => (
              <li
                key={engine.name}
                className="flex items-baseline justify-between gap-3 border-b border-line pb-1.5"
              >
                <span className="font-mono text-[11.5px] text-fg">{engine.name}</span>
                <span className="text-right text-[12px] text-fg-dim">{engine.role}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="mt-8 grid gap-4 border-t border-line pt-6 sm:grid-cols-2 lg:grid-cols-4">
          {RUNTIME_GROUPS.map((group) => (
            <div key={group.name}>
              <p className="text-[13px] font-medium text-fg">{group.name}</p>
              <p className="mt-1.5 text-[12px] leading-relaxed text-fg-dim">{group.how}</p>
              <p className="mt-2 flex flex-wrap gap-1">
                {group.providers.slice(0, 6).map((provider) => (
                  <span key={provider} className="chip">
                    {provider}
                  </span>
                ))}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function BenchmarksPlate() {
  return (
    <section id="benchmarks" tabIndex={-1} className="deferred-section plate">
      <div className="shell">
        <PlateHead
          index="09"
          latin="Benchmark"
          title="12 个模型，144 次试验。"
          lede="跨实验室、跨推理强度、跨模型家族，全部在同一套精确尺寸任务上测量。"
          action={
            <Link to="/docs/benchmarks" className="btn-secondary text-[13px]">
              方法与日志
            </Link>
          }
        />

        <div className="grid grid-cols-2 border-y border-line lg:grid-cols-4">
          {BENCH_NUMBERS.map((item, index) => (
            <div
              key={item.label}
              className={`py-5 ${index > 0 ? "lg:border-l lg:border-line lg:pl-5" : ""} ${
                index % 2 === 1 ? "border-l border-line pl-4 lg:pl-5" : ""
              } ${index < 2 ? "border-b border-line lg:border-b-0" : ""}`}
            >
              <p className="num text-[26px] leading-none font-medium text-accent">{item.value}</p>
              <p className="mt-2 text-[13.5px] text-fg">{item.label}</p>
              <p className="mt-0.5 font-mono text-[10.5px] text-fg-dim">{item.note}</p>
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

function ClosingPlate() {
  return (
    <section className="shell pt-12 pb-8">
      <div className="relative overflow-hidden border border-fg bg-fg px-6 py-12 text-bg sm:px-10 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
            backgroundSize: "72px 72px",
          }}
        />
        <div className="relative">
          <p className="font-mono text-[10px] tracking-[0.26em] uppercase opacity-70">
            Quickstart · 30 s
          </p>
          <h2 className="display-2 mt-4 max-w-[36rem] text-bg">
            用一个二进制，
            <br />
            替掉 953 MB 桌面栈。
          </h2>
          <p className="mt-4 max-w-[46ch] text-[14.5px] leading-relaxed opacity-75">
            npx 一行即可运行，或从源码构建原生二进制。渲染、导出、lint
            与格式转换都在同一个进程里完成。
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/docs/quickstart"
              className="inline-flex items-center border border-bg bg-bg px-5 py-2.5 text-[14px] font-medium text-fg transition-colors hover:bg-transparent hover:text-bg"
            >
              快速开始
            </Link>
            <Link
              to="/playground"
              className="inline-flex items-center gap-2 border border-bg/35 px-5 py-2.5 text-[14px] text-bg transition-colors hover:border-bg"
            >
              在线试玩
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Home() {
  useDocumentMeta(
    "Sculta — 为 AI 智能体打造的纯 Rust 无头 3D 建模引擎",
    "原生 ~5.7–7.2 MB / WASM 2.96 MB 的纯 Rust 无头 3D 多面体建模引擎，面向 AI 智能体：声明式 Sculta-Pipe 语言、严格流形 CSG 布尔、零 GPU 棚拍渲染、20 种格式转换与 MCP 服务器。",
  );

  return (
    <main id="main-content" tabIndex={-1}>
      <Hero />
      <StickyNav />
      <ComparePlate />
      <LanguagePlate />
      <KernelPlate />
      <RenderPlate />
      <FormatsPlate />
      <GalleryPlate />
      <AgentsPlate />
      <BenchmarksPlate />
      <ClosingPlate />
    </main>
  );
}
