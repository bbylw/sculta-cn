import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { Toc } from "./Toc";
import { PageHeader } from "./PageHeader";
import { PrevNext } from "./PrevNext";
import { useDocumentMeta } from "../lib/use-document-meta";
import { SITE } from "../data/site";
import type { DocRoute } from "../routes";

export function DocsLayout({ route, children }: { route: DocRoute; children: ReactNode }) {
  useDocumentMeta(`${route.title} · ${SITE.title}`, route.description);
  const [navOpen, setNavOpen] = useState(false);

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pt-8 sm:px-6 lg:px-8 lg:pt-10">
      <div className="mb-6 lg:hidden">
        <button
          type="button"
          onClick={() => setNavOpen((value) => !value)}
          aria-expanded={navOpen}
          className="flex w-full items-center justify-between rounded-lg border border-line bg-panel px-3.5 py-2.5 text-[13px] text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
        >
          <span>文档导航 · {route.nav}</span>
          <ChevronDown
            className={`size-4 text-fg-dim transition-transform ${navOpen ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
        {navOpen ? (
          <div className="mt-2 rounded-lg border border-line bg-panel p-4">
            <Sidebar onNavigate={() => setNavOpen(false)} />
          </div>
        ) : null}
      </div>

      <div className="lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[220px_minmax(0,1fr)_200px] xl:gap-12">
        <aside className="hidden lg:block">
          <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-2">
            <Sidebar />
          </div>
        </aside>

        <main id="main-content" tabIndex={-1} className="min-w-0">
          <PageHeader route={route} />
          <div className="doc">{children}</div>
          <PrevNext route={route} />
        </main>

        <aside className="hidden xl:block">
          <div className="sticky top-20">
            <Toc items={route.toc} />
          </div>
        </aside>
      </div>
    </div>
  );
}
