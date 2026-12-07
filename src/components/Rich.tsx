import type { RichText } from "../data/features";

/** 渲染富文本片段：普通字符串、<code> 与 <strong>。 */
export function Rich({ segments }: { segments: RichText }) {
  return (
    <>
      {segments.map((segment, index) => {
        if (typeof segment === "string") return <span key={index}>{segment}</span>;
        if ("code" in segment) return <code key={index}>{segment.code}</code>;
        return <strong key={index}>{segment.strong}</strong>;
      })}
    </>
  );
}
