import { useState } from "react";
import { FORMAT_GROUPS, FORMAT_TOTAL } from "../../data/formats";
import { CONVERT_EXAMPLES } from "../../data/snippets";
import { CodeBlock } from "../CodeBlock";

const DIRECTION = {
  both: { label: "读入 / 写出", short: "↔ 双向" },
  read: { label: "只读入", short: "← 读入" },
  write: { label: "只写出", short: "→ 写出" },
} as const;

function directionOf(read: boolean, write: boolean) {
  if (read && write) return DIRECTION.both;
  return read ? DIRECTION.read : DIRECTION.write;
}

/** 格式矩阵：按用途分组，鼠标/键盘聚焦时在底部给出该格式的注意事项。 */
export function FormatMatrix() {
  const [focused, setFocused] = useState<{ ext: string; note: string; group: string } | null>(null);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-start">
      <div className="plate-frame min-w-0 p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
          <p className="font-mono text-[10.5px] tracking-[0.16em] text-fg-dim uppercase">
            {FORMAT_TOTAL} 种格式 · sculta convert
          </p>
          <p className="font-mono text-[10.5px] text-fg-dim">
            读入与写出分别追踪，STEP 走 sculta-cad
          </p>
        </div>

        <div className="space-y-4">
          {FORMAT_GROUPS.map((group, groupIndex) => (
            <div key={group.name}>
              <div className="mb-1.5 flex items-baseline justify-between gap-3">
                <p className="text-[13px] font-medium text-fg">
                  <span className="mr-2 font-mono text-[10px] text-accent">
                    0{groupIndex + 1}
                  </span>
                  {group.name}
                </p>
                <p className="latin text-[12px] text-fg-dim">{group.latin}</p>
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 md:grid-cols-6">
                {group.formats.map((format) => {
                  const direction = directionOf(format.read, format.write);
                  const isFocused = focused?.ext === format.ext;
                  return (
                    <button
                      key={format.ext}
                      type="button"
                      aria-pressed={isFocused}
                      onMouseEnter={() =>
                        setFocused({ ext: format.ext, note: format.note, group: group.name })
                      }
                      onMouseLeave={() => setFocused(null)}
                      onFocus={() =>
                        setFocused({ ext: format.ext, note: format.note, group: group.name })
                      }
                      onBlur={() => setFocused(null)}
                      aria-label={`${format.ext} ${direction.label}`}
                      className="fmt-cell"
                      data-focus={isFocused ? "true" : undefined}
                    >
                      <span className="text-[12px] text-fg">.{format.ext}</span>
                      <span>{direction.short}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <p
          aria-live="polite"
          className="mt-4 min-h-9 border-t border-line pt-3 font-mono text-[11px] leading-relaxed text-fg-dim"
        >
          {focused
            ? `.${focused.ext} — ${focused.group} · ${focused.note}`
            : "悬停或聚焦任意格式查看单位、轴向与桥接条件。"}
        </p>
      </div>

      <div>
        <CodeBlock code={CONVERT_EXAMPLES} lang="bash" title="sculta convert" />
        <ul className="mt-4 space-y-2.5 text-[13.5px] leading-relaxed text-fg-muted">
          <li className="flex gap-3">
            <span className="mt-2 h-px w-4 shrink-0 bg-accent" aria-hidden="true" />
            <span>
              <strong className="font-medium text-fg">单位与轴向随文件走。</strong>
              glTF 按米写、3MF 与 STEP 自带单位声明，<code className="font-mono text-[12px]">--from-unit</code>{" "}
              与 <code className="font-mono text-[12px]">--to-up</code> 负责换算。
            </span>
          </li>
          <li className="flex gap-3">
            <span className="mt-2 h-px w-4 shrink-0 bg-accent" aria-hidden="true" />
            <span>
              <strong className="font-medium text-fg">2D 与 3D 互通。</strong>
              SVG / DXF 轮廓拉伸成水密实体并自动嵌套孔洞；反向可切出激光与 CNC 用的剖面路径。
            </span>
          </li>
          <li className="flex gap-3">
            <span className="mt-2 h-px w-4 shrink-0 bg-accent" aria-hidden="true" />
            <span>
              <strong className="font-medium text-fg">导入先修补。</strong>
              <code className="font-mono text-[12px]">--repair</code> 焊接顶点、拆 T 型接点、修绕向，并保留 CAD 硬边。
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}