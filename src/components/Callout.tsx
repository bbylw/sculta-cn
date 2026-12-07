import type { ReactNode } from "react";
import { Info, Lightbulb, TriangleAlert } from "lucide-react";

const VARIANTS = {
  note: {
    icon: Info,
    label: "说明",
    tone: "text-accent",
    border: "border-l-accent",
    surface: "bg-accent-soft/45",
  },
  tip: {
    icon: Lightbulb,
    label: "提示",
    tone: "text-ok",
    border: "border-l-ok",
    surface: "bg-ok-soft/45",
  },
  warn: {
    icon: TriangleAlert,
    label: "注意",
    tone: "text-amber",
    border: "border-l-amber",
    surface: "bg-amber-soft/45",
  },
} as const;

export function Callout({
  variant = "note",
  title,
  children,
}: {
  variant?: keyof typeof VARIANTS;
  title?: string;
  children: ReactNode;
}) {
  const { icon: Icon, label, tone, border, surface } = VARIANTS[variant];
  return (
    <aside
      className={`my-5 rounded-lg border border-line border-l-2 px-4 py-3.5 ${border} ${surface}`}
    >
      <p
        className={`mb-1.5 flex items-center gap-2 font-mono text-[11px] font-medium tracking-wide uppercase ${tone}`}
      >
        <Icon className="size-3.5" aria-hidden="true" />
        <span>{title ?? label}</span>
      </p>
      <div className="text-[14px] leading-relaxed text-fg-muted [&_code]:text-[12.5px]">
        {children}
      </div>
    </aside>
  );
}
