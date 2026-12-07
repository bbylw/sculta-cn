import { Link } from "react-router";
import { ArrowLeft, BookOpen } from "lucide-react";
import { useDocumentMeta } from "../lib/use-document-meta";
import { SITE } from "../data/site";

export function NotFound() {
  useDocumentMeta(`页面不存在 · ${SITE.title}`, "找不到该页面。");

  return (
    <div className="relative">
      <div
        className="grid-surface mask-fade-b pointer-events-none absolute inset-x-0 top-0 h-80"
        aria-hidden="true"
      />
      <div className="relative mx-auto w-full max-w-[1440px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="sheet mx-auto max-w-2xl">
          <div className="flex items-center justify-between border-b border-line bg-elevated/60 px-5 py-2.5">
            <span className="font-mono text-[11px] font-medium text-amber">
              DRAWING MISSING · 404
            </span>
            <span className="font-mono text-[11px] text-fg-dim">SCULTA</span>
          </div>
          <div className="p-6 sm:p-10">
            <h1 className="text-[26px] font-semibold tracking-tight sm:text-[32px]">
              找不到这个页面
            </h1>
            <p className="mt-3 max-w-md text-[15px] leading-relaxed text-fg-muted">
              链接可能已经变更，或者地址输入有误。可以从文档索引或首页重新开始。
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/docs" className="btn-primary">
                <BookOpen className="size-4" aria-hidden="true" />
                <span>打开文档索引</span>
              </Link>
              <Link to="/" className="btn-secondary">
                <ArrowLeft className="size-4" aria-hidden="true" />
                <span>回到首页</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
