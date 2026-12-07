import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Box, Compass, Play } from "lucide-react";
import pipelineJson from "../../data/pipeline.json";
import statsJson from "../../generated/pipeline-stats.json";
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
    <section id="overview" tabIndex={-1} className="relative -mt-15 overflow-hidden pt-15">
      {/* 大气工程底纹与光晕（无缝延伸至 y = 0） */}
      <div
        className="atelier-glow pointer-events-none absolute inset-x-0 top-0 h-[620px]"
        aria-hidden="true"
      />
      <div
        className="atelier-dots mask-fade-b pointer-events-none absolute inset-x-0 top-0 h-[560px] opacity-80"
        aria-hidden="true"
      />
      <svg
        viewBox="0 0 1200 540"
        className="pointer-events-none absolute top-0 left-1/2 w-[1200px] -translate-x-1/2 opacity-40"
        aria-hidden="true"
      >
        <circle cx="600" cy="180" r="240" fill="none" stroke="var(--line)" strokeDasharray="4 6" />
        <circle cx="600" cy="180" r="390" fill="none" stroke="var(--line)" />
        <circle cx="600" cy="180" r="540" fill="none" stroke="var(--line)" strokeDasharray="2 8" />
        <line x1="60" y1="180" x2="1140" y2="180" stroke="var(--line)" />
        <line x1="600" y1="0" x2="600" y2="480" stroke="var(--line)" />
      </svg>

      {/* 两侧实体零件雕塑点缀（仅 xl+ 宽屏，绝不遮挡正文） */}
      <div
        className="pointer-events-none absolute top-28 left-[max(1rem,calc(50%-690px))] hidden size-32 overflow-hidden rounded-full border border-line/70 shadow-[var(--shadow)] xl:block"
        aria-hidden="true"
      >
        <div className="studio-stage-png flex size-full items-center justify-center p-3">
          <img
            src="/renders/hex-nut-iso.png"
            alt=""
            width={1024}
            height={1024}
            decoding="async"
            fetchPriority="low"
            className="size-full object-contain opacity-90"
          />
        </div>
      </div>
      <div
        className="pointer-events-none absolute top-24 right-[max(1rem,calc(50%-690px))] hidden size-36 overflow-hidden rounded-full border border-line/70 shadow-[var(--shadow)] xl:block"
        aria-hidden="true"
      >
        <div className="studio-stage-png flex size-full items-center justify-center p-3">
          <img
            src="/renders/gear-iso.png"
            alt=""
            width={1024}
            height={1024}
            decoding="async"
            fetchPriority="low"
            className="size-full object-contain opacity-90"
          />
        </div>
      </div>

      {/* Beat 1：居中纪念碑式排版开场 */}
      <div className="relative mx-auto max-w-[1440px] px-4 pt-12 pb-10 text-center sm:px-6 sm:pt-16 sm:pb-12 lg:px-8">
        <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-line-strong bg-panel/80 px-3 py-1 font-mono text-[11.5px] text-fg-muted backdrop-blur-xs">
          <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
          <span>纯 Rust · ~1.7 MB 原生 / ~0.8 MB WASM · 零 GPU</span>
        </p>

        <h1 className="mx-auto mt-6 max-w-4xl text-balance text-[34px] leading-[1.1] font-semibold tracking-[-0.03em] sm:text-[54px] lg:text-[64px]">
          为 AI 智能体打造的
          <br className="hidden sm:inline" />
          无头 3D 多面体建模引擎
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-[15.5px] leading-relaxed text-fg-muted sm:text-[17px]">
          用 5 行声明式{" "}
          <code className="rounded border border-line bg-panel px-1.5 py-0.5 font-mono text-[14px] text-fg">
            Sculta-Pipe
          </code>{" "}
          取代无头 Blender 脚本 —— 默认严格流形 CSG 布尔、语义化选择器与零 GPU 棚拍渲染。
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link to="/docs/quickstart" className="btn-primary px-5 py-2.5">
            快速开始
          </Link>
          <Link to="/playground" className="btn-secondary px-5 py-2.5">
            <Play className="size-3.5 text-accent" aria-hidden="true" />
            <span>在线试玩</span>
          </Link>
          <a href={SITE.repo} target="_blank" rel="noreferrer" className="btn-ghost">
            GitHub
          </a>
        </div>
      </div>

      {/* Beat 2：宽幅交互式「管道 → 实体」工作台 */}
      <div className="relative mx-auto max-w-[1320px] px-4 pb-6 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-line-strong bg-panel shadow-[var(--shadow)]">
          {/* 顶部控制台：步骤时间轴 + 渲染模式切换 */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-elevated/55 px-4 py-2.5 sm:px-5">
            <div
              role="group"
              aria-label="管道建模步骤"
              className="flex items-center gap-1 overflow-x-auto"
            >
              {PIPELINE.steps.map((item, itemIndex) => {
                const active = itemIndex === index;
                const reached = itemIndex <= index;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setIndex(itemIndex)}
                    aria-pressed={active}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12.5px] transition-colors ${
                      active
                        ? "bg-accent font-medium text-accent-ink"
                        : reached
                          ? "bg-panel/80 text-fg hover:bg-panel"
                          : "text-fg-muted hover:bg-panel/60 hover:text-fg"
                    }`}
                  >
                    <span
                      className={`font-mono text-[11px] ${
                        active ? "text-accent-ink/90" : "text-fg-dim"
                      }`}
                    >
                      0{itemIndex + 1}
                    </span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2.5">
              <div
                role="group"
                aria-label="视口渲染模式"
                className="inline-flex items-center rounded-lg border border-line bg-panel p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setRenderMode("svg")}
                  aria-pressed={renderMode === "svg"}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors ${
                    renderMode === "svg" ? "bg-cobalt text-white" : "text-fg-muted hover:text-fg"
                  }`}
                >
                  <Compass className="size-3" aria-hidden="true" />
                  <span>工程蓝图</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRenderMode("iso")}
                  aria-pressed={renderMode === "iso"}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors ${
                    renderMode === "iso" ? "bg-cobalt text-white" : "text-fg-muted hover:text-fg"
                  }`}
                >
                  <Box className="size-3" aria-hidden="true" />
                  <span>棚拍 ISO</span>
                </button>
              </div>

              <Link
                to="/playground?preset=flange"
                className="hidden font-mono text-[11.5px] text-accent transition-opacity hover:opacity-80 sm:inline-block"
              >
                在试玩中打开
              </Link>
            </div>
          </div>

          {/* 细微步骤进度条 */}
          <div className="h-[2px] w-full bg-line">
            <div
              className="h-full bg-accent transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* 主舞台：左 60% 展台视口 / 右 40% 代码与几何不变量 */}
          <div className="grid lg:grid-cols-[minmax(0,1.42fr)_minmax(0,1fr)]">
            <div
              className={`relative flex min-h-[340px] items-center justify-center p-4 sm:min-h-[420px] sm:p-6 ${
                renderMode === "svg" ? "studio-stage-svg cyanotype-enabled" : "studio-stage-png"
              }`}
            >
              <img
                src={
                  renderMode === "svg"
                    ? `/renders/pipe-${step.id}.svg`
                    : `/renders/pipe-${step.id}-iso.png`
                }
                alt={`Sculta 生成的${renderMode === "svg" ? "工程蓝图" : "等轴测棚拍渲染"}：${step.label}`}
                width={renderMode === "svg" ? 1200 : 768}
                height={renderMode === "svg" ? 900 : 768}
                fetchPriority="high"
                className={
                  renderMode === "svg"
                    ? "cyanotype-target block w-full max-w-[700px] rounded"
                    : "block max-h-[390px] w-auto max-w-full object-contain"
                }
              />
              <span className="absolute bottom-3 left-4 rounded-md border border-line bg-panel/85 px-2 py-0.5 font-mono text-[10.5px] text-fg-muted backdrop-blur-xs">
                {renderMode === "svg" ? "SVG 矢量工程蓝图 · 1:1" : "零 GPU 棚拍渲染 · ISO"}
              </span>
            </div>

            <div className="flex flex-col border-t border-line lg:border-t-0 lg:border-l">
              {/* 步骤说明 */}
              <div className="border-b border-line bg-elevated/35 px-5 py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-accent">
                    STEP 0{index + 1} · {step.label}
                  </span>
                  <span className="tnum font-mono text-[11px] text-fg-dim">
                    {step.upTo} / {PIPELINE.lines.length} 行
                  </span>
                </div>
                <p className="mt-1 text-[13.5px] text-fg-muted">{step.note}</p>
              </div>

              {/* 实时管道源码 */}
              <div className="flex-1 bg-panel">
                <div className="flex items-center justify-between border-b border-line px-5 py-2">
                  <span className="font-mono text-[11px] text-fg-dim">flange.sculta</span>
                  <span className="font-mono text-[11px] text-fg-dim">单位 {PIPELINE.unit}</span>
                </div>
                <pre className="px-2 py-3.5 font-mono text-[12.5px] leading-[1.8] whitespace-pre-wrap break-words">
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

              {/* 几何不变量遥测 */}
              <div className="border-t border-line bg-elevated/30">
                <div className="flex items-center justify-between border-b border-line px-5 py-2">
                  <span className="font-mono text-[11px] text-fg-dim">实时不变量 · INVARIANTS</span>
                  <span className="tnum font-mono text-[11px] text-fg-muted">
                    {stat.elapsedMs} ms
                  </span>
                </div>
                <dl className="grid grid-cols-4 gap-px bg-line">
                  {[
                    { label: "顶点 V", value: String(stat.verts) },
                    { label: "面 F", value: String(stat.faces) },
                    { label: "亏格 g", value: String(stat.genus) },
                    { label: "体积 m³", value: String(stat.volume) },
                  ].map((item) => (
                    <div key={item.label} className="bg-panel px-3 py-2.5 sm:px-4">
                      <dt className="font-mono text-[10.5px] text-fg-dim">{item.label}</dt>
                      <dd className="tnum mt-0.5 font-mono text-[15px] font-medium text-fg">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-line px-5 py-2.5 font-mono text-[11px]">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 ${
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
                    {stat.size.map((value) => value.toFixed(2)).join(" × ")} {PIPELINE.unit}
                  </span>
                  {stat.query ? (
                    <span className="w-full rounded-md border border-ok/25 bg-ok-soft px-2.5 py-1 text-ok">
                      {stat.query}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
