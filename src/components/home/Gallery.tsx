import { useState } from "react";
import { Link } from "react-router";
import { PRESETS, renderUrl } from "../../data/presets";

const VIEWS = [
  { id: "iso", label: "等轴测" },
  { id: "quad", label: "四视图" },
  { id: "svg", label: "工程蓝图" },
] as const;

type View = (typeof VIEWS)[number]["id"];

export function Gallery() {
  const [view, setView] = useState<View>("iso");

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="图库视图模式"
          className="inline-flex items-center border border-line"
        >
          {VIEWS.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                aria-pressed={active}
                className={`-ml-px border-l border-line px-3.5 py-2 font-mono text-[11.5px] tracking-[0.04em] transition-colors first:ml-0 first:border-l-0 ${
                  active
                    ? "bg-accent-soft font-medium text-accent"
                    : "text-fg-muted hover:bg-elevated hover:text-fg"
                }`}
              >
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
        <p className="font-mono text-[11.5px] text-fg-dim">
          点击任意零件，直接在浏览器 WASM 试玩中编辑源码
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PRESETS.map((preset) => (
          <Link
            key={preset.id}
            to={`/playground?preset=${preset.id}`}
            className="bento-card group flex flex-col overflow-hidden hover:-translate-y-0.5 hover:border-accent/55"
          >
            <div
              className={`relative overflow-hidden ${
                view === "svg" ? "studio-stage-svg cyanotype-enabled" : "studio-stage-png"
              }`}
            >
              <img
                src={renderUrl(preset.id, view)}
                alt={`${preset.title} · ${VIEWS.find((item) => item.id === view)?.label}`}
                width={view === "svg" ? 1200 : 1024}
                height={view === "svg" ? 900 : 1024}
                loading="lazy"
                decoding="async"
                className={`block aspect-square w-full object-contain p-2 transition-transform duration-300 group-hover:scale-[1.04] ${
                  view === "svg" ? "cyanotype-target" : ""
                }`}
              />
              <span className="absolute top-3 right-3 border border-line bg-paper/90 px-1.5 py-0.5 font-mono text-[10px] text-fg-dim">
                {preset.unit}
              </span>
            </div>
            <div className="flex flex-1 flex-col justify-between border-t border-line px-4 py-3.5">
              <div>
                <p className="text-[14.5px] font-semibold text-fg transition-colors group-hover:text-accent">
                  {preset.title}
                </p>
                <p className="mt-1 text-[12.5px] leading-snug text-fg-dim">{preset.summary}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
