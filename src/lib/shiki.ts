import { createBundledHighlighter } from "shiki";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import bash from "@shikijs/langs/bash";
import javascript from "@shikijs/langs/javascript";
import json from "@shikijs/langs/json";
import python from "@shikijs/langs/python";
import rust from "@shikijs/langs/rust";
import typescript from "@shikijs/langs/typescript";
import githubDark from "@shikijs/themes/github-dark";
import githubLight from "@shikijs/themes/github-light";

/** 只打包用得到的语言与主题，避免把 shiki 的全量语言包带进产物。 */
const createHighlighter = createBundledHighlighter({
  langs: { bash, javascript, json, python, rust, typescript },
  themes: { "github-light": githubLight, "github-dark": githubDark },
  engine: () => createJavaScriptRegexEngine(),
});

type Highlighter = Awaited<ReturnType<typeof createHighlighter>>;

let pending: Promise<Highlighter> | null = null;

function getHighlighter(): Promise<Highlighter> {
  pending ??= createHighlighter({
    themes: ["github-light", "github-dark"],
    langs: ["bash", "javascript", "json", "python", "rust", "typescript"],
  });
  return pending;
}

/** 生成双主题（浅色 / 深色）代码 HTML，颜色由 CSS 变量切换。 */
export async function highlightCode(code: string, lang: string): Promise<string> {
  const highlighter = await getHighlighter();
  return highlighter.codeToHtml(code, {
    lang,
    themes: { light: "github-light", dark: "github-dark" },
    defaultColor: false,
  });
}
