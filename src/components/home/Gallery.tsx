import { useState } from "react";
import { Link } from "react-router";
import { Box, Compass, LayoutGrid } from "lucide-react";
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
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="图库视图模式"
          className="inline-flex items-center rounded-xl border border-line bg-panel p-1"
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
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[12px] transition-colors ${
                  active
                    ? "bg-accent font-medium text-accent-ink"
                    : "text-fg-muted hover:bg-elevated hover:text-fg"
                }`}
              >
                <Icon className="size-3.5" aria-hidden="true" />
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
              <span className="absolute top-3 right-3 rounded-md border border-line bg-panel/85 px-1.5 py-0.5 font-mono text-[10.5px] text-fg-muted backdrop-blur-xs">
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
