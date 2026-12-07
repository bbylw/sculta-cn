export type BarRow = {
  label: string;
  a: { value: number; text: string };
  b: { value: number; text: string };
  gain?: string;
};

/** 两组数值的线性比例条。 */
export function BarRowList({
  rows,
  aLabel,
  bLabel,
  direction = "lower",
}: {
  rows: BarRow[];
  aLabel: string;
  bLabel: string;
  direction?: "lower" | "higher";
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-panel">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-elevated/60 px-4 py-2 font-mono text-[11px] text-fg-dim sm:px-5">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-fg-dim" aria-hidden="true" />
            <span>{aLabel}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-fg-muted">
            <span className="size-2 rounded-full bg-ok" aria-hidden="true" />
            <span>{bLabel}</span>
          </span>
        </div>
        <span>{direction === "lower" ? "条形越短越优" : "条形越长越优"}</span>
      </div>

      <div className="divide-y divide-line">
        {rows.map((row) => {
          const max = Math.max(row.a.value, row.b.value);
          const width = (value: number) => `${Math.max((value / max) * 100, 1.5)}%`;
          return (
            <div
              key={row.label}
              className="grid gap-3 px-4 py-4 sm:px-5 lg:grid-cols-[220px_minmax(0,1fr)_148px] lg:items-center lg:gap-6"
            >
              <p className="text-[14px] font-medium text-fg">{row.label}</p>

              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="w-16 shrink-0 font-mono text-[11px] text-fg-dim">{aLabel}</span>
                  <div className="bar-track flex-1">
                    <div className="bar-fill" style={{ width: width(row.a.value) }} />
                  </div>
                  <span className="tnum w-24 shrink-0 text-right font-mono text-[12px] text-fg-muted">
                    {row.a.text}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-16 shrink-0 font-mono text-[11px] text-fg-muted">
                    {bLabel}
                  </span>
                  <div className="bar-track flex-1">
                    <div className="bar-fill win" style={{ width: width(row.b.value) }} />
                  </div>
                  <span className="tnum w-24 shrink-0 text-right font-mono text-[12px] font-medium text-ok">
                    {row.b.text}
                  </span>
                </div>
              </div>

              <div className="lg:text-right">
                {row.gain ? (
                  <span className="inline-block rounded border border-ok/30 bg-ok-soft px-2 py-0.5 font-mono text-[12px] font-medium text-ok">
                    {row.gain}
                  </span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
