import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyButton({ text, label = "复制" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* 剪贴板不可用时静默失败 */
    }
  }, [text]);

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className={`inline-flex items-center gap-1.5 rounded border px-2 py-1 font-mono text-[11px] transition-colors ${
          copied
            ? "border-ok/40 bg-ok-soft text-ok"
            : "border-line bg-panel text-fg-muted hover:border-line-strong hover:text-fg"
        }`}
        aria-label={copied ? "已复制" : label}
      >
        {copied ? (
          <Check className="size-3 text-ok" aria-hidden="true" />
        ) : (
          <Copy className="size-3" aria-hidden="true" />
        )}
        <span>{copied ? "已复制" : label}</span>
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? "已复制到剪贴板" : ""}
      </span>
    </>
  );
}
