import type { ReactNode } from "react";
import { Info, Lightbulb, TriangleAlert } from "lucide-react";

const VARIANTS = {
  note: { icon: Info, label: "说明", tone: "text-blue" },
  tip: { icon: Lightbulb, label: "提示", tone: "text-accent" },
  warn: { icon: TriangleAlert, label: "注意", tone: "text-amber" },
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
  const { icon: Icon, label, tone } = VARIANTS[variant];
  return (
    <aside className="my-4 rounded-lg border border-line bg-panel px-4 py-3">
      <p
        className={`mb-1 flex items-center gap-2 font-mono text-[11px] tracking-wide uppercase ${tone}`}
      >
        <Icon className="size-3.5" />
        <span>{title ?? label}</span>
      </p>
      <div className="text-[14px] leading-relaxed text-fg-muted [&_code]:text-[12.5px]">
        {children}
      </div>
    </aside>
  );
}
