import { useState } from "react";
import pipelineJson from "../../data/pipeline.json";
import statsJson from "../../generated/pipeline-stats.json";
import { CodeBlock } from "../CodeBlock";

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

/** 逐步求值：同一段脚本逐行追加，右侧同步换成该阶段的矢量蓝图。 */
export function PipelineLab({ focus }: { focus?: string | null }) {
  const [index, setIndex] = useState(PIPELINE.steps.length - 1);
  const step = PIPELINE.steps[index]!;
  const stat = STATS[index]!;
  const code = PIPELINE.lines.slice(0, step.upTo).join("\n");

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:items-start">
      <div className="min-w-0">
        <CodeBlock
          code={code}
          lang="sculta"
          title={`holder.sculta · ${index + 1}/${PIPELINE.steps.length} ${step.label}`}
          copy={false}
          className={focus ? `code-focus-${focus}` : ""}
        />
        <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="管道步骤">
          {PIPELINE.steps.map((item, itemIndex) => {
            const active = itemIndex === index;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setIndex(itemIndex)}
                className={`inline-flex items-center gap-2 border px-2.5 py-1.5 font-mono text-[11px] transition-colors ${
                  active
                    ? "border-accent text-accent"
                    : "border-line text-fg-dim hover:border-line-strong hover:text-fg"
                }`}
              >
                <span className="opacity-60">0{itemIndex + 1}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-fg-muted">{step.note}</p>
      </div>

      <div className="plate-frame overflow-hidden">
        <div className="studio-stage-svg">
          <img
            src={`/renders/pipe-${step.id}.svg`}
            alt={`${step.label}阶段的带尺寸矢量蓝图`}
            width={1200}
            height={900}
            loading={index === PIPELINE.steps.length - 1 ? "eager" : "lazy"}
            decoding="async"
            className="block w-full object-contain p-3"
          />
        </div>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-line px-3 py-2.5 font-mono text-[10.5px] text-fg-dim sm:grid-cols-4">
          <div>
            <dt className="uppercase tracking-[0.1em]">顶点</dt>
            <dd className="num mt-0.5 text-[12px] text-fg-muted">{stat.verts}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-[0.1em]">面</dt>
            <dd className="num mt-0.5 text-[12px] text-fg-muted">{stat.faces}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-[0.1em]">genus</dt>
            <dd className="num mt-0.5 text-[12px] text-fg-muted">{stat.genus}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-[0.1em]">水密</dt>
            <dd className="mt-0.5 text-[12px] text-accent">
              {stat.watertight ? "ok" : "fail"} · {stat.elapsedMs.toFixed(1)} ms
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
