import { useEffect, useState } from "react";
import { highlightForma } from "../lib/forma-highlight";
import { CopyButton } from "./CopyButton";

export type CodeLang = "forma" | "bash" | "js" | "ts" | "json" | "python" | "rust" | "text";

const SHIKI_LANG: Record<CodeLang, string> = {
  forma: "text",
  bash: "bash",
  js: "javascript",
  ts: "typescript",
  json: "json",
  python: "python",
  rust: "rust",
  text: "text",
};

const LANG_LABEL: Record<CodeLang, string> = {
  forma: "Forma-Pipe",
  bash: "bash",
  js: "js",
  ts: "ts",
  json: "json",
  python: "python",
  rust: "rust",
  text: "text",
};

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function CodeBlock({
  code,
  lang = "bash",
  title,
  copy = true,
  className = "",
}: {
  code: string;
  lang?: CodeLang;
  title?: string;
  copy?: boolean;
  className?: string;
}) {
  const [html, setHtml] = useState<string | null>(() =>
    lang === "forma" ? highlightForma(code) : null,
  );

  useEffect(() => {
    if (lang === "forma") {
      setHtml(highlightForma(code));
      return;
    }
    let alive = true;
    import("../lib/shiki")
      .then((module) => module.highlightCode(code, SHIKI_LANG[lang]))
      .then((result) => {
        if (alive) setHtml(result);
      })
      .catch(() => {
        if (alive) setHtml(null);
      });
    return () => {
      alive = false;
    };
  }, [code, lang]);

  const trimmed = code.replace(/\n$/, "");

  return (
    <figure className={`code-block ${className}`}>
      <figcaption className="flex items-center justify-between gap-3 border-b border-line bg-elevated/60 px-3 py-1.5">
        <span className="truncate font-mono text-[11px] tracking-wide text-fg-dim">
          {title ?? LANG_LABEL[lang]}
        </span>
        {copy ? <CopyButton text={trimmed} /> : null}
      </figcaption>
      <pre>
        {html ? (
          <code dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <code dangerouslySetInnerHTML={{ __html: escape(trimmed) }} />
        )}
      </pre>
    </figure>
  );
}
