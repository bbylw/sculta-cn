import { Link } from "react-router";
import { useDocumentMeta } from "../lib/use-document-meta";
import { SITE } from "../data/site";

export function NotFound() {
  useDocumentMeta(`页面不存在 · ${SITE.title}`, "找不到该页面。");

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-24 sm:px-6 lg:px-8">
      <p className="font-mono text-[11px] tracking-wider text-fg-dim uppercase">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">找不到这个页面</h1>
      <p className="mt-3 max-w-md text-fg-muted">
        链接可能已经变更，或者地址输入有误。可以从文档索引重新开始。
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          to="/docs"
          className="rounded-lg bg-accent px-4 py-2 text-[14px] font-medium text-accent-ink transition-opacity hover:opacity-90"
        >
          打开文档索引
        </Link>
        <Link
          to="/"
          className="rounded-lg border border-line px-4 py-2 text-[14px] text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
        >
          回到首页
        </Link>
      </div>
    </div>
  );
}
