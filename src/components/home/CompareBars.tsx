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
}: {
  rows: BarRow[];
  aLabel: string;
  bLabel: string;
}) {
  return (
    <div className="divide-y divide-line rounded-lg border border-line bg-panel">
      {rows.map((row) => {
        const max = Math.max(row.a.value, row.b.value);
        const width = (value: number) => `${Math.max((value / max) * 100, 1.2)}%`;
        return (
          <div
            key={row.label}
            className="grid gap-3 px-4 py-4 sm:px-5 lg:grid-cols-[220px_minmax(0,1fr)_136px] lg:items-center lg:gap-6"
          >
            <p className="text-[14px] text-fg">{row.label}</p>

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
                <span className="w-16 shrink-0 font-mono text-[11px] text-fg-dim">{bLabel}</span>
                <div className="bar-track flex-1">
                  <div className="bar-fill win" style={{ width: width(row.b.value) }} />
                </div>
                <span className="tnum w-24 shrink-0 text-right font-mono text-[12px] text-accent">
                  {row.b.text}
                </span>
              </div>
            </div>

            <p className="font-mono text-[13px] text-accent lg:text-right">{row.gain}</p>
          </div>
        );
      })}
    </div>
  );
}
