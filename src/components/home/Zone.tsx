import type { ReactNode } from "react";

/** 图纸分区：左侧是分区标记与引导线，右侧是内容。 */
export function Zone({
  id,
  letter,
  title,
  lead,
  action,
  surface = "default",
  children,
}: {
  id: string;
  letter: string;
  title: string;
  lead?: string;
  action?: ReactNode;
  surface?: "default" | "tinted";
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={`border-t border-line ${surface === "tinted" ? "bg-panel/45" : ""}`}
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-[64px_minmax(0,1fr)]">
          <div className="hidden flex-col items-center pt-14 pb-12 lg:flex">
            <span className="zone-tag">{letter}</span>
            <span className="mt-3 w-px flex-1 bg-line" aria-hidden="true" />
          </div>
          <div className="py-12 lg:py-16">
            <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="max-w-3xl">
                <div className="flex items-center gap-2.5 lg:hidden">
                  <span className="zone-tag">{letter}</span>
                </div>
                <h2 className="mt-3 text-[26px] leading-[1.2] font-semibold tracking-tight sm:text-[32px] lg:mt-0">
                  {title}
                </h2>
                {lead ? (
                  <p className="mt-3 text-[15px] leading-relaxed text-fg-muted">{lead}</p>
                ) : null}
              </div>
              {action ? <div className="shrink-0">{action}</div> : null}
            </header>
            <div className="mt-8">{children}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
