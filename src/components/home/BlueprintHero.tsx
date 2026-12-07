import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, ArrowUpRight, Box, Compass, Play } from "lucide-react";
import pipelineJson from "../../data/pipeline.json";
import statsJson from "../../generated/pipeline-stats.json";
import { HERO_STATS } from "../../data/metrics";
import { SITE } from "../../data/site";
import { highlightSculta } from "../../lib/sculta-highlight";

type Step = { id: string; label: string; upTo: number; note: string };
type StepStat = {
  id: string;
  elapsedMs: number;
  verts: number;
  faces: number;
  watertight: boolean;
  nonManifold: number;
  genus: number;
  volume: number;
  size: number[];
  query: string | null;
};

type HeroRenderMode = "svg" | "iso";

const PIPELINE = pipelineJson as { id: string; unit: string; lines: string[]; steps: Step[] };
const STATS = statsJson as StepStat[];
const LAST_GEOMETRY_STEP = 2;

export function BlueprintHero() {
  const [index, setIndex] = useState(LAST_GEOMETRY_STEP);
  const [renderMode, setRenderMode] = useState<HeroRenderMode>("svg");
  const step = PIPELINE.steps[index]!;
  const stat = STATS[index]!;

  // 载入时把零件从底板「装配」到最终形态；尊重系统的减少动态效果设置。
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setIndex(0);
    const timers = [
      window.setTimeout(() => setIndex(1), 650),
      window.setTimeout(() => setIndex(LAST_GEOMETRY_STEP), 1400),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  // 预加载全部蓝图与棚拍渲染图，避免切换步骤或视图时闪烁
  useEffect(() => {
    for (const item of PIPELINE.steps) {
      const svg = new Image();
      svg.src = `/renders/pipe-${item.id}.svg`;
      const iso = new Image();
      iso.src = `/renders/pipe-${item.id}-iso.png`;
    }
  }, []);

  const progressPct = ((index + 1) / PIPELINE.steps.length) * 100;

  return (
    <section id="overview" className="relative">
      <div
        className="grid-surface mask-fade-b pointer-events-none absolute inset-x-0 top-0 h-[520px]"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-[1440px] px-4 pt-6 sm:px-6 lg:px-8 lg:pt-10">
        <div className="sheet">
          {/* 图纸顶栏 */}
          <div className="flex flex-wrap items-center gap-3 border-b border-line bg-elevated/40 px-4 py-2.5 sm:px-6">
            <span className="zone-tag">A</span>
            <p className="font-mono text-[11px] text-fg-muted">
              SCULTA v{SITE.version} · 纯 Rust · 零 GPU · CLI / WASM / MCP
            </p>
            <p className="ml-auto hidden font-mono text-[11px] text-fg-dim sm:block">
              图纸 A · 比例 1:1 · 单位 {PIPELINE.unit}
            </p>
          </div>

          <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            {/* 左：标题 + 步骤 + 代码 */}
            <div className="flex flex-col border-b border-line lg:border-r lg:border-b-0">
              <div className="p-5 sm:p-7">
                <h1 className="text-balance text-[26px] leading-[1.18] font-semibold tracking-tight sm:text-[40px] sm:leading-[1.14]">
                  为 <span className="whitespace-nowrap">AI 智能体</span>打造的
                  <br className="hidden sm:inline" />
                  <span className="whitespace-nowrap">无头</span>{" "}
                  <span className="whitespace-nowrap">3D</span> 多面体建模引擎
                </h1>
                <p className="mt-4 text-[15px] leading-relaxed text-fg-muted">
                  原生 ~1.7 MB / WASM ~0.8 MB 的纯 Rust 引擎。单个二进制取代了 AI 智能体在无头
                  Blender 里的网格建模、布尔运算与棚拍预览 —— 换来声明式管道语言{" "}
                  <code className="rounded border border-line bg-elevated px-1.5 py-0.5 font-mono text-[13.5px] text-fg">
                    Sculta-Pipe
                  </code>
                  、语义化选择器、默认严格的流形 CSG 布尔、事务性快照与零 GPU 棚拍渲染。
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-2.5">
                  <Link to="/docs/quickstart" className="btn-primary">
                    <span>快速开始</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                  <Link to="/playground" className="btn-secondary">
                    <Play className="size-3.5 text-accent" aria-hidden="true" />
                    <span>在线试玩</span>
                  </Link>
                  <a href={SITE.repo} target="_blank" rel="noreferrer" className="btn-ghost">
                    <span>GitHub</span>
                    <ArrowUpRight className="size-3.5 text-fg-dim" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* 交互式管道步骤器 */}
              <div className="border-t border-line">
                <div className="flex items-center justify-between px-5 py-2.5 sm:px-7">
                  <span className="font-mono text-[11px] text-fg-dim">
                    管道 · 点选步骤看零件怎么长出来
                  </span>
                  <Link
                    to="/playground?preset=flange"
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-accent transition-opacity hover:opacity-80"
                  >
                    <span>在试玩中打开</span>
                    <ArrowUpRight className="size-3" aria-hidden="true" />
                  </Link>
                </div>
                <div className="h-[2px] w-full bg-line">
                  <div
                    className="h-full bg-accent transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <ol className="divide-y divide-line">
                  {PIPELINE.steps.map((item, itemIndex) => {
                    const active = itemIndex === index;
                    const reached = itemIndex <= index;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => setIndex(itemIndex)}
                          aria-pressed={active}
                          className={`flex w-full items-center gap-3 border-l-2 px-5 py-2.5 text-left transition-colors sm:px-7 ${
                            active
                              ? "border-accent bg-accent-soft"
                              : "border-transparent hover:bg-elevated/50"
                          }`}
                        >
                          <span
                            className={`flex size-5 shrink-0 items-center justify-center rounded border font-mono text-[11px] font-medium transition-colors ${
                              active
                                ? "border-accent bg-accent text-accent-ink"
                                : reached
                                  ? "border-accent/40 bg-accent-soft text-accent"
                                  : "border-line bg-panel text-fg-dim"
                            }`}
                          >
                            {itemIndex + 1}
                          </span>
                          <span className="w-20 shrink-0 text-[14px] font-medium text-fg">
                            {item.label}
                          </span>
                          <span className="text-[13px] leading-snug text-fg-muted">
                            {item.note}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* 源码视图 */}
              <div className="mt-auto border-t border-line">
                <div className="flex items-center justify-between border-b border-line bg-elevated/60 px-5 py-1.5 sm:px-7">
                  <span className="font-mono text-[11px] text-fg-dim">flange.sculta</span>
                  <span className="font-mono text-[11px] text-fg-dim">
                    {step.upTo} / {PIPELINE.lines.length} 行
                  </span>
                </div>
                <pre className="px-1 py-3 font-mono text-[12.5px] leading-[1.75] whitespace-pre-wrap break-words">
                  {PIPELINE.lines.map((line, lineIndex) => (
                    <code
                      key={lineIndex}
                      data-state={lineIndex < step.upTo ? "active" : "pending"}
                      className="pipe-line"
                    >
                      <span className="w-4 shrink-0 select-none text-right text-[11px] text-fg-dim">
                        {lineIndex + 1}
                      </span>
                      <span
                        className="min-w-0 flex-1"
                        dangerouslySetInnerHTML={{ __html: highlightSculta(line) || "&nbsp;" }}
                      />
                    </code>
                  ))}
                </pre>
              </div>
            </div>

            {/* 右：双模式视口 + 工程标题栏 */}
            <div className="flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-elevated/60 px-4 py-2">
                <span className="font-mono text-[11px] text-fg-dim">VIEWPORT · {step.label}</span>
                <div
                  role="group"
                  aria-label="视口渲染模式"
                  className="inline-flex items-center rounded-md border border-line bg-panel p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => setRenderMode("svg")}
                    aria-pressed={renderMode === "svg"}
                    className={`inline-flex items-center gap-1.5 rounded px-2 py-1 font-mono text-[11px] transition-colors ${
                      renderMode === "svg"
                        ? "bg-accent text-accent-ink"
                        : "text-fg-muted hover:text-fg"
                    }`}
                  >
                    <Compass className="size-3" aria-hidden="true" />
                    <span>工程蓝图 SVG</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRenderMode("iso")}
                    aria-pressed={renderMode === "iso"}
                    className={`inline-flex items-center gap-1.5 rounded px-2 py-1 font-mono text-[11px] transition-colors ${
                      renderMode === "iso"
                        ? "bg-accent text-accent-ink"
                        : "text-fg-muted hover:text-fg"
                    }`}
                  >
                    <Box className="size-3" aria-hidden="true" />
                    <span>棚拍渲染 ISO</span>
                  </button>
                </div>
              </div>

              <div
                className={`grid-surface-fine flex flex-1 items-center justify-center p-3 sm:p-5 ${
                  renderMode === "svg" ? "drafting-stage-svg" : "drafting-stage-png"
                }`}
              >
                <img
                  src={
                    renderMode === "svg"
                      ? `/renders/pipe-${step.id}.svg`
                      : `/renders/pipe-${step.id}-iso.png`
                  }
                  alt={`Sculta 生成的${renderMode === "svg" ? "工程蓝图" : "等轴测棚拍渲染"}：${step.label}`}
                  className={
                    renderMode === "svg"
                      ? "block w-full max-w-[760px]"
                      : "block max-h-[480px] w-auto max-w-full object-contain"
                  }
                />
              </div>

              {/* 工程标题栏 */}
              <div className="border-t border-line">
                <div className="flex items-center justify-between border-b border-line bg-elevated/60 px-4 py-1.5">
                  <span className="font-mono text-[11px] text-fg-dim">标题栏 · 引擎求值结果</span>
                  <span className="tnum font-mono text-[11px] text-fg-muted">
                    {stat.elapsedMs} ms
                  </span>
                </div>
                <dl className="grid grid-cols-2 gap-px bg-line sm:grid-cols-4">
                  {[
                    { label: "顶点 V", value: String(stat.verts) },
                    { label: "面 F", value: String(stat.faces) },
                    { label: "亏格 g", value: String(stat.genus) },
                    { label: "体积 m³", value: String(stat.volume) },
                  ].map((item) => (
                    <div key={item.label} className="bg-panel px-4 py-3">
                      <dt className="font-mono text-[11px] text-fg-dim">{item.label}</dt>
                      <dd className="tnum mt-0.5 font-mono text-[17px] font-medium text-fg">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line bg-panel px-4 py-2.5 font-mono text-[11px]">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded border px-1.5 py-0.5 ${
                      stat.watertight
                        ? "border-ok/35 bg-ok-soft text-ok"
                        : "border-amber/35 bg-amber-soft text-amber"
                    }`}
                  >
                    {stat.watertight ? (
                      <span className="telemetry-dot telemetry-pulse" aria-hidden="true" />
                    ) : null}
                    <span>{stat.watertight ? "WATERTIGHT" : "非水密"}</span>
                  </span>
                  <span className="text-fg-dim">NM={stat.nonManifold}</span>
                  <span className="tnum text-fg-dim">
                    SIZE {stat.size.map((value) => value.toFixed(2)).join(" × ")} {PIPELINE.unit}
                  </span>
                  {stat.query ? (
                    <span className="w-full rounded border border-ok/25 bg-ok-soft px-2 py-1 text-ok">
                      {stat.query}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          {/* 关键指标 */}
          <dl className="grid grid-cols-2 gap-px border-t border-line bg-line lg:grid-cols-4">
            {HERO_STATS.map((item) => (
              <div key={item.label} className="bg-panel px-4 py-4 sm:px-6">
                <dt className="text-[12px] text-fg-dim">{item.label}</dt>
                <dd className="tnum mt-1 font-mono text-[24px] font-semibold text-accent sm:text-[26px]">
                  {item.value}
                </dd>
                <p className="mt-0.5 font-mono text-[11px] text-fg-dim">{item.note}</p>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
