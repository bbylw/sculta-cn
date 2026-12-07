type Props = {
  columns: string[];
  rows: string[][];
  /** 需要强调（Sculta 一侧）的列索引。 */
  emphasis?: number[];
  /** 右对齐并使用等宽数字的列索引。 */
  numeric?: number[];
  footnotes?: string[];
  caption?: string;
  /** 列很多的宽表：缩小字号与内边距。 */
  dense?: boolean;
  /** 提示文案，例如「可横向滚动」。 */
  hint?: string;
};

export function DataTable({
  columns,
  rows,
  emphasis = [],
  numeric = [],
  footnotes,
  caption,
  dense = false,
  hint,
}: Props) {
  const cellClass = (index: number) =>
    [numeric.includes(index) ? "num" : "", emphasis.includes(index) ? "win" : ""]
      .filter(Boolean)
      .join(" ");

  return (
    <div className="my-4">
      <div className={`table-wrap ${dense ? "dense" : ""}`}>
        <table>
          {caption ? <caption className="sr-only">{caption}</caption> : null}
          <thead>
            <tr>
              {columns.map((column, index) => (
                <th key={column} className={numeric.includes(index) ? "num" : undefined}>
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, index) => (
                  <td key={index} className={cellClass(index) || undefined}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {hint ? <p className="mt-2 font-mono text-[11px] text-fg-dim">{hint}</p> : null}
      {footnotes?.length ? (
        <div className="mt-2 space-y-1 text-[12px] leading-relaxed text-fg-dim">
          {footnotes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </div>
      ) : null}
    </div>
  );
}
