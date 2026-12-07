import type { ReactNode } from "react";

/**
 * 渲染结果视口：把 Sculta 自己渲染的 PNG / SVG 放进一个带元信息的画框里。
 */
export function Viewport({
  src,
  alt,
  meta,
  caption,
  children,
  className = "",
}: {
  src?: string;
  alt?: string;
  meta?: string;
  caption?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <figure className={`overflow-hidden rounded-lg border border-line bg-panel ${className}`}>
      <div className="flex items-center justify-between gap-3 border-b border-line bg-elevated/60 px-3 py-1.5">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-wide text-fg-dim">
          <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
          <span>VIEWPORT</span>
        </span>
        {meta ? <span className="font-mono text-[11px] text-fg-dim">{meta}</span> : null}
      </div>
      <div className="studio-stage-png">
        {src ? (
          <img
            src={src}
            alt={alt ?? ""}
            loading="lazy"
            decoding="async"
            className="block h-auto w-full"
          />
        ) : (
          children
        )}
      </div>
      {caption ? (
        <figcaption className="border-t border-line px-3.5 py-2.5 text-[12.5px] leading-relaxed text-fg-muted">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
