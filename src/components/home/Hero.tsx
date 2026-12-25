import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import statsJson from "../../generated/pipeline-stats.json";
import { SITE } from "../../data/site";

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

const STATS = statsJson as StepStat[];
const FINAL = STATS[STATS.length - 1]!;

const MODES = [
  { id: "shaded", label: "着色", latin: "Shaded", note: "SSAO-lite 棚拍着色，零 GPU。" },
  { id: "section", label: "剖面", latin: "Section", note: "中面剖切，切面加斜线标注。" },
  { id: "wire", label: "线框", latin: "Wire", note: "黏土色底上叠加全部网格边。" },
  { id: "scale", label: "标尺", latin: "Scale", note: "正交视图 + 刻度尺与比例条。" },
] as const;

type ModeId = (typeof MODES)[number]["id"];

const HERO_STATS = [
  { value: "15.3 ms", label: "冷启动求值 + GLB 导出", note: "8 模型套件，批量法兰 3.9 ms" },
  { value: "~5.7–7.2 MB", label: "原生二进制", note: "WASM 2.96 MB · 内存 ~6–14 MB" },
  { value: "95.5–100%", label: "12 模型通过率", note: "原版无头 Blender 79.1%" },
  { value: "20", label: "种格式互转", note: "一条 convert 命令，单次多输出" },
];

function RenderStage() {
  const [mode, setMode] = useState<ModeId>("section");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // 预加载四种模式，切换时不闪
  useEffect(() => {
    for (const item of MODES) {
      const image = new Image();
      image.src = `/renders/hero-${item.id}.png`;
    }
  }, []);

  const active = MODES.find((item) => item.id === mode) ?? MODES[0];

  return (
    <div className="render-frame">
      <div className="relative z-10 flex flex-wrap items-end justify-between gap-2 border-b border-line bg-panel/70 px-3 pt-2">
        <span className="kicker hidden pb-2 text-[10px] sm:inline-flex">Diagnostic · iso</span>
        <div
          role="tablist"
          aria-label="渲染模式"
          className="-mb-px ml-auto flex items-center overflow-x-auto"
        >
          {MODES.map((item, index) => {
            const selected = mode === item.id;
            return (
              <button
                key={item.id}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls="hero-stage-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => setMode(item.id)}
                onKeyDown={(event) => {
                  let next: number | null = null;
                  if (event.key === "ArrowRight") next = (index + 1) % MODES.length;
                  else if (event.key === "ArrowLeft")
                    next = (index - 1 + MODES.length) % MODES.length;
                  else if (event.key === "Home") next = 0;
                  else if (event.key === "End") next = MODES.length - 1;
                  if (next === null) return;
                  event.preventDefault();
                  setMode(MODES[next]!.id);
                  tabRefs.current[next]?.focus();
                }}
                className="mode-tab"
              >
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        id="hero-stage-panel"
        role="tabpanel"
        aria-label={`${active.label}模式渲染`}
        className="relative aspect-square"
      >
        {MODES.map((item) => (
          <img
            key={item.id}
            src={`/renders/hero-${item.id}.png`}
            alt={
              item.id === "shaded"
                ? "支架零件等轴测着色渲染"
                : item.id === "section"
                  ? "支架零件中面剖切渲染，切面带斜线"
                  : item.id === "wire"
                    ? "支架零件线框渲染，叠加全部三角网格边"
                    : "支架零件正交标尺渲染，带刻度与比例条"
            }
            width={1100}
            height={1100}
            loading={item.id === "section" ? "eager" : "lazy"}
            decoding="async"
            className={`absolute inset-0 size-full scale-105 object-contain transition-opacity duration-500 ${
              mode === item.id ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}

        {/* 图纸角标 */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-3 text-fg-dim/60"
          aria-hidden="true"
        >
          <path
            d="M0 4V0h4M96 0h4v4M100 96v4h-4M4 100H0v-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.3"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <p className="pointer-events-none absolute bottom-3 left-3.5 font-mono text-[10.5px] tracking-[0.12em] text-fg-dim">
          {active.latin} · 1100 px · 透明底
        </p>
        <p className="pointer-events-none absolute top-3 right-3.5 font-mono text-[10.5px] tracking-[0.12em] text-fg-dim">
          z = 4.0 mm
        </p>
      </div>

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-line bg-panel/70 px-3 py-2 font-mono text-[10.5px] tracking-[0.06em] text-fg-dim">
        <span>{active.note}</span>
        <span className="text-fg-muted">
          {FINAL.verts.toLocaleString("en-US")} 顶点 · {FINAL.faces.toLocaleString("en-US")} 面 ·
          genus {FINAL.genus} · {FINAL.elapsedMs.toFixed(1)} ms
        </span>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section id="overview" tabIndex={-1} className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="grid-surface mask-fade-b pointer-events-none absolute inset-0 opacity-80"
      />

      <div className="shell relative">
        <div className="flex items-center justify-between border-b border-line py-3 font-mono text-[10px] tracking-[0.24em] text-fg-dim uppercase">
          <span>Sculta · Headless polyhedral engine</span>
          <span className="hidden sm:inline">v{SITE.version} · Rust · WASM · MCP</span>
        </div>

        <div className="grid gap-10 pt-12 pb-10 lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)] lg:items-center lg:gap-16 lg:pt-16">
          <div>
            <p className="kicker">
              <span className="telemetry-dot telemetry-pulse" aria-hidden="true" />
              for AI agents
            </p>

            <h1 className="display-1 mt-5">
              一条管道，
              <br />
              切出水密实体。
            </h1>

            <p className="lede mt-6 max-w-[44ch]">
              紧凑的纯 Rust 无头多面体建模引擎：原生 ~5.7–7.2 MB、WASM 2.96
              MB。声明式管道语言、严格流形布尔、零 GPU 棚拍渲染与格式转换，一个二进制交给智能体。
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/docs/quickstart" className="btn-primary">
                快速开始
              </Link>
              <Link to="/playground" className="btn-secondary">
                在线试玩
              </Link>
              <a
                href={SITE.repo}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost px-2 font-mono text-[12px] tracking-[0.1em]"
              >
                GitHub
              </a>
            </div>

            <dl className="mt-9 grid grid-cols-2 gap-x-8 gap-y-4 border-t border-line pt-5">
              <div>
                <dt className="font-mono text-[10px] tracking-[0.2em] text-fg-dim uppercase">
                  语言参考
                </dt>
                <dd className="mt-1 font-mono text-[13px] text-fg-muted">
                  sculta spec · ~485 token
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] tracking-[0.2em] text-fg-dim uppercase">
                  MCP schema
                </dt>
                <dd className="mt-1 font-mono text-[13px] text-fg-muted">4 工具 · ~1,265 token</dd>
              </div>
            </dl>
          </div>

          <RenderStage />
        </div>

        <dl className="grid grid-cols-2 border-t border-line sm:grid-cols-4">
          {HERO_STATS.map((item, index) => (
            <div
              key={item.label}
              className={`px-0 py-5 sm:px-5 ${index > 0 ? "sm:border-l sm:border-line" : ""} ${
                index % 2 === 1 ? "border-l border-line pl-4 sm:pl-5" : ""
              } ${index < 2 ? "border-b border-line sm:border-b-0" : ""}`}
            >
              <dd className="num text-[22px] leading-none font-medium text-fg sm:text-[26px]">
                {item.value}
              </dd>
              <dt className="mt-2 text-[12.5px] text-fg-muted">{item.label}</dt>
              <p className="mt-1 font-mono text-[10.5px] leading-relaxed text-fg-dim">
                {item.note}
              </p>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
