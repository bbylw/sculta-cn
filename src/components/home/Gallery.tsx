import { useState } from "react";
import { Link } from "react-router";
import { PRESETS, renderUrl } from "../../data/presets";

const VIEWS = [
  { id: "iso", label: "等轴测" },
  { id: "quad", label: "4 视图" },
  { id: "svg", label: "蓝图" },
] as const;

type View = (typeof VIEWS)[number]["id"];

export function Gallery() {
  const [view, setView] = useState<View>("iso");

  return (
    <div>
      <div className="mb-4 flex items-center gap-1.5">
        <span className="mr-1 font-mono text-[11px] text-fg-dim">视图</span>
        {VIEWS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setView(item.id)}
            aria-pressed={view === item.id}
            className={`rounded px-2 py-1 font-mono text-[11px] transition-colors ${
              view === item.id
                ? "bg-accent text-accent-ink"
                : "text-fg-muted hover:bg-elevated hover:text-fg"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {PRESETS.map((preset) => (
          <Link
            key={preset.id}
            to={`/playground?preset=${preset.id}`}
            className="group bg-panel transition-colors hover:bg-elevated/50"
          >
            <div
              className={`grid-surface-fine ${view === "svg" ? "bg-[#f8fafc]" : "bg-[#e9e9e9]"}`}
            >
              <img
                src={renderUrl(preset.id, view)}
                alt={`${preset.title} · ${VIEWS.find((item) => item.id === view)?.label}`}
                loading="lazy"
                className="block aspect-square w-full object-contain"
              />
            </div>
            <div className="border-t border-line px-3 py-2.5">
              <p className="text-[14px] font-medium text-fg transition-colors group-hover:text-accent">
                {preset.title}
              </p>
              <p className="mt-0.5 text-[12.5px] leading-snug text-fg-dim">{preset.summary}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
