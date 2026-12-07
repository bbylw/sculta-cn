import { useState } from "react";
import { Link } from "react-router";
import { ArrowUpRight, Box, Compass, LayoutGrid } from "lucide-react";
import { PRESETS, renderUrl } from "../../data/presets";

const VIEWS = [
  { id: "iso", label: "等轴测", icon: Box },
  { id: "quad", label: "4 视图", icon: LayoutGrid },
  { id: "svg", label: "工程蓝图", icon: Compass },
] as const;

type View = (typeof VIEWS)[number]["id"];

export function Gallery() {
  const [view, setView] = useState<View>("iso");

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="图库视图模式"
          className="inline-flex items-center rounded-lg border border-line bg-panel p-1"
        >
          {VIEWS.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-mono text-[11.5px] transition-colors ${
                  active
                    ? "bg-accent text-accent-ink"
                    : "text-fg-muted hover:bg-elevated hover:text-fg"
                }`}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
        <p className="font-mono text-[11px] text-fg-dim">
          点击任意零件，直接在浏览器 WASM 试玩中编辑
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {PRESETS.map((preset) => (
          <Link
            key={preset.id}
            to={`/playground?preset=${preset.id}`}
            className="group flex flex-col overflow-hidden rounded-lg border border-line bg-panel transition-colors hover:border-accent/60"
          >
            <div
              className={`grid-surface-fine relative overflow-hidden ${
                view === "svg" ? "drafting-stage-svg" : "drafting-stage-png"
              }`}
            >
              <img
                src={renderUrl(preset.id, view)}
                alt={`${preset.title} · ${VIEWS.find((item) => item.id === view)?.label}`}
                loading="lazy"
                className="block aspect-square w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <span className="absolute top-2.5 right-2.5 rounded border border-black/10 bg-white/85 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 backdrop-blur-xs">
                {preset.unit}
              </span>
            </div>
            <div className="flex flex-1 flex-col justify-between border-t border-line px-3.5 py-3">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[14px] font-medium text-fg transition-colors group-hover:text-accent">
                    {preset.title}
                  </p>
                  <ArrowUpRight
                    className="size-3.5 shrink-0 text-fg-dim transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1 text-[12.5px] leading-snug text-fg-dim">{preset.summary}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
