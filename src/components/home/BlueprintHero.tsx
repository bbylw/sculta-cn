import { useEffect, useState } from "react";
import { Link } from "react-router";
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

const PIPELINE = pipelineJson as { id: string; unit: string; lines: string[]; steps: Step[] };
const STATS = statsJson as StepStat[];
const LAST_GEOMETRY_STEP = 2;

export function BlueprintHero() {
  const [index, setIndex] = useState(LAST_GEOMETRY_STEP);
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

  // 预加载四张蓝图，避免切换步骤时闪烁
  useEffect(() => {
    for (const item of PIPELINE.steps) {
      const image = new Image();
      image.src = `/renders/pipe-${item.id}.svg`;
    }
  }, []);

  return (
    <section id="overview" className="mx-auto max-w-[1440px] px-4 pt-6 sm:px-6 lg:px-8 lg:pt-10">
      <div className="sheet">
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-2.5 sm:px-6">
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
              <h1 className="text-balance text-[26px] leading-[1.18] font-semibold tracking-tight sm:text-[42px] sm:leading-[1.14]">
                为 <span className="whitespace-nowrap">AI 智能体</span>打造的
                <br className="hidden sm:inline" />
                <span className="whitespace-nowrap">无头</span>{" "}
                <span className="whitespace-nowrap">3D</span> 多面体建模引擎
              </h1>
              <p className="mt-4 text-[15px] leading-relaxed text-fg-muted">
                原生 ~1.7 MB / WASM ~0.8 MB 的纯 Rust 引擎。单个二进制取代了 AI 智能体在无头 Blender
                里的网格建模、布尔运算与棚拍预览 —— 换来声明式管道语言{" "}
                <code className="font-mono text-[14px] text-fg">Sculta-Pipe</code>
                、语义化选择器、默认严格的流形 CSG 布尔、事务性快照与零 GPU 棚拍渲染。
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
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
                  GitHub
                </a>
              </div>
            </div>

            <div className="border-t border-line">
              <div className="flex items-center justify-between px-5 py-2 sm:px-7">
                <span className="font-mono text-[11px] text-fg-dim">
                  管道 · 点选步骤看零件怎么长出来
                </span>
                <Link
                  to="/playground?preset=flange"
                  className="font-mono text-[11px] text-accent transition-opacity hover:opacity-80"
                >
                  在试玩中打开
                </Link>
              </div>
              <ol className="divide-y divide-line border-t border-line">
                {PIPELINE.steps.map((item, itemIndex) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setIndex(itemIndex)}
                      aria-pressed={itemIndex === index}
                      className={`flex w-full items-baseline gap-3 px-5 py-2.5 text-left transition-colors sm:px-7 ${
                        itemIndex === index ? "bg-accent-soft" : "hover:bg-elevated/50"
                      }`}
                    >
                      <span
                        className={`font-mono text-[12px] ${
                          itemIndex === index ? "text-accent" : "text-fg-dim"
                        }`}
                      >
                        {itemIndex + 1}
                      </span>
                      <span className="w-20 shrink-0 text-[14px] font-medium text-fg">
                        {item.label}
                      </span>
                      <span className="text-[13px] leading-snug text-fg-muted">{item.note}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>

            <div className="border-t border-line">
              <div className="flex items-center justify-between border-b border-line bg-elevated/60 px-5 py-1.5 sm:px-7">
                <span className="font-mono text-[11px] text-fg-dim">flange.sculta</span>
                <span className="font-mono text-[11px] text-fg-dim">
                  {step.upTo} / {PIPELINE.lines.length} 行
                </span>
              </div>
              <pre className="px-2 py-3 font-mono text-[12.5px] leading-[1.75] whitespace-pre-wrap break-words">
                {PIPELINE.lines.map((line, lineIndex) => (
                  <code
                    key={lineIndex}
                    data-state={lineIndex < step.upTo ? "active" : "pending"}
                    className="pipe-line"
                    dangerouslySetInnerHTML={{ __html: highlightSculta(line) || "&nbsp;" }}
                  />
                ))}
              </pre>
            </div>
          </div>

          {/* 右：蓝图 + 标题栏 */}
          <div className="flex flex-col">
            <div className="grid-surface-fine flex flex-1 items-center justify-center bg-[#f8fafc] p-3 sm:p-5">
              <img
                src={`/renders/pipe-${step.id}.svg`}
                alt={`Sculta 生成的工程蓝图：${step.label}`}
                className="block w-full max-w-[760px]"
              />
            </div>

            <div className="border-t border-line">
              <div className="flex items-center justify-between border-b border-line bg-elevated/60 px-4 py-1.5">
                <span className="font-mono text-[11px] text-fg-dim">标题栏 · 引擎求值结果</span>
                <span className="font-mono text-[11px] text-fg-dim">{stat.elapsedMs} ms</span>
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
                    <dd className="tnum mt-0.5 font-mono text-[17px] text-fg">{item.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5 font-mono text-[11px]">
                <span className={stat.watertight ? "text-accent" : "text-amber"}>
                  {stat.watertight ? "WATERTIGHT" : "非水密"}
                </span>
                <span className="text-fg-dim">NM={stat.nonManifold}</span>
                <span className="text-fg-dim">
                  SIZE {stat.size.map((value) => value.toFixed(2)).join(" × ")} {PIPELINE.unit}
                </span>
                {stat.query ? <span className="w-full text-fg-muted">{stat.query}</span> : null}
              </div>
            </div>
          </div>
        </div>

        {/* 关键指标 */}
        <dl className="grid grid-cols-2 gap-px border-t border-line bg-line lg:grid-cols-4">
          {HERO_STATS.map((item) => (
            <div key={item.label} className="bg-panel px-4 py-4 sm:px-6">
              <dt className="text-[12px] text-fg-dim">{item.label}</dt>
              <dd className="tnum mt-1 font-mono text-[22px] font-medium text-accent">
                {item.value}
              </dd>
              <p className="mt-0.5 font-mono text-[11px] text-fg-dim">{item.note}</p>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
