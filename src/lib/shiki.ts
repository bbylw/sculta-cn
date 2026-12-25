import { createBundledHighlighter, type ThemeRegistration } from "shiki";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import bash from "@shikijs/langs/bash";
import javascript from "@shikijs/langs/javascript";
import json from "@shikijs/langs/json";
import python from "@shikijs/langs/python";
import rust from "@shikijs/langs/rust";
import typescript from "@shikijs/langs/typescript";
import githubDark from "@shikijs/themes/github-dark";
import githubLight from "@shikijs/themes/github-light";

/**
 * 与站点版式一致的双主题：墨黑正文、铜绿关键字、赭石字符串。
 * 只登记必要 scopes，避免代码块出现第四种色相。
 */
const PAPER: ThemeRegistration = {
  name: "sculta-paper",
  type: "light",
  colors: { "editor.background": "#f7f3ea", "editor.foreground": "#17140f" },
  tokenColors: [
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: { foreground: "#7d7565", fontStyle: "italic" },
    },
    {
      scope: ["string", "string.quoted", "constant.character"],
      settings: { foreground: "#8a5230" },
    },
    {
      scope: ["constant.numeric", "constant.language", "constant.other"],
      settings: { foreground: "#8a5230" },
    },
    {
      scope: ["keyword", "storage", "keyword.control", "keyword.operator.new"],
      settings: { foreground: "#1b5a47" },
    },
    {
      scope: ["entity.name.function", "support.function", "meta.function-call"],
      settings: { foreground: "#17140f" },
    },
    {
      scope: ["entity.name.tag", "support.class", "entity.name.type"],
      settings: { foreground: "#1b5a47" },
    },
    {
      scope: ["variable", "variable.parameter", "meta.object-literal.key"],
      settings: { foreground: "#4c4639" },
    },
    { scope: ["punctuation", "keyword.operator"], settings: { foreground: "#7d7565" } },
  ],
};

const INK: ThemeRegistration = {
  name: "sculta-ink",
  type: "dark",
  colors: { "editor.background": "#121410", "editor.foreground": "#efe9db" },
  tokenColors: [
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: { foreground: "#877f6f", fontStyle: "italic" },
    },
    {
      scope: ["string", "string.quoted", "constant.character"],
      settings: { foreground: "#d8a97b" },
    },
    {
      scope: ["constant.numeric", "constant.language", "constant.other"],
      settings: { foreground: "#d8a97b" },
    },
    {
      scope: ["keyword", "storage", "keyword.control", "keyword.operator.new"],
      settings: { foreground: "#7bc2a9" },
    },
    {
      scope: ["entity.name.function", "support.function", "meta.function-call"],
      settings: { foreground: "#efe9db" },
    },
    {
      scope: ["entity.name.tag", "support.class", "entity.name.type"],
      settings: { foreground: "#7bc2a9" },
    },
    {
      scope: ["variable", "variable.parameter", "meta.object-literal.key"],
      settings: { foreground: "#b5ad9c" },
    },
    { scope: ["punctuation", "keyword.operator"], settings: { foreground: "#877f6f" } },
  ],
};

/** 只打包用得到的语言与主题，避免把 shiki 的全量语言包带进产物。 */
const createHighlighter = createBundledHighlighter({
  langs: { bash, javascript, json, python, rust, typescript },
  themes: { "github-light": githubLight, "github-dark": githubDark },
  engine: () => createJavaScriptRegexEngine(),
});

type Highlighter = Awaited<ReturnType<typeof createHighlighter>>;

let pending: Promise<Highlighter> | null = null;

function getHighlighter(): Promise<Highlighter> {
  pending ??= (async () => {
    const highlighter = await createHighlighter({
      themes: ["github-light", "github-dark"],
      langs: ["bash", "javascript", "json", "python", "rust", "typescript"],
    });
    await highlighter.loadTheme(PAPER, INK);
    return highlighter;
  })();
  return pending;
}

/** 生成双主题（浅色 / 深色）代码 HTML，颜色由 CSS 变量切换。 */
export async function highlightCode(code: string, lang: string): Promise<string> {
  const highlighter = await getHighlighter();
  return highlighter.codeToHtml(code, {
    lang,
    themes: { light: "sculta-paper", dark: "sculta-ink" },
    defaultColor: false,
  });
}
