import { Link } from "react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { DocRoute } from "../routes";
import { DOC_ROUTES } from "../routes";

export function PrevNext({ route }: { route: DocRoute }) {
  const index = DOC_ROUTES.findIndex((item) => item.path === route.path);
  const prev = index > 0 ? DOC_ROUTES[index - 1] : undefined;
  const next = index >= 0 && index < DOC_ROUTES.length - 1 ? DOC_ROUTES[index + 1] : undefined;

  if (!prev && !next) return null;

  return (
    <nav
      aria-label="上一页 / 下一页"
      className="mt-12 grid gap-3 border-t border-line pt-6 sm:grid-cols-2"
    >
      {prev ? (
        <Link
          to={prev.path}
          className="group rounded-lg border border-line bg-panel px-4 py-3.5 transition-colors hover:border-accent"
        >
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-fg-dim">
            <ArrowLeft
              className="size-3 transition-transform group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
            <span>上一页</span>
          </span>
          <span className="mt-1 block text-[15px] font-medium text-fg transition-colors group-hover:text-accent">
            {prev.title}
          </span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link
          to={next.path}
          className="group rounded-lg border border-line bg-panel px-4 py-3.5 text-right transition-colors hover:border-accent"
        >
          <span className="inline-flex items-center justify-end gap-1.5 font-mono text-[11px] text-fg-dim">
            <span>下一页</span>
            <ArrowRight
              className="size-3 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
          <span className="mt-1 block text-[15px] font-medium text-fg transition-colors group-hover:text-accent">
            {next.title}
          </span>
        </Link>
      ) : null}
    </nav>
  );
}
