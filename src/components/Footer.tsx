import { Link, useLocation } from "react-router";
import { SITE } from "../data/site";
import { Mark } from "./Header";

export function Footer() {
  const location = useLocation();

  return (
    <footer className="mt-20 border-t border-line bg-panel/50">
      <div className="mx-auto grid max-w-[1440px] gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[0.8fr_1fr_1fr] lg:px-8">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-2.5"
            onClick={(event) => {
              if (location.pathname === "/" && !location.hash) {
                event.preventDefault();
                const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                window.scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" });
              }
            }}
          >
            <Mark className="size-5" />
            <span className="font-mono text-[13px] font-semibold tracking-[0.08em]">SCULTA</span>
            <span className="rounded-md border border-line bg-panel px-1.5 py-0.5 font-mono text-[10px] text-fg-dim">
              v{SITE.version}
            </span>
          </Link>
        </div>

        <div>
          <p className="font-mono text-[11px] tracking-wider text-fg-dim uppercase">站内</p>
          <ul className="mt-3 space-y-2 text-[13px] text-fg-muted">
            <li>
              <Link to="/docs" className="transition-colors hover:text-fg">
                文档索引
              </Link>
            </li>
            <li>
              <Link to="/docs/quickstart" className="transition-colors hover:text-fg">
                快速开始
              </Link>
            </li>
            <li>
              <Link to="/docs/benchmarks" className="transition-colors hover:text-fg">
                基准测试
              </Link>
            </li>
            <li>
              <Link to="/playground" className="transition-colors hover:text-fg">
                在线试玩
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="font-mono text-[11px] tracking-wider text-fg-dim uppercase">上游</p>
          <ul className="mt-3 space-y-2 text-[13px] text-fg-muted">
            <li>
              <a
                href={SITE.repo}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-fg"
              >
                GitHub
              </a>
            </li>
            <li>
              <a
                href={SITE.npm}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-fg"
              >
                npm · sculta-3d
              </a>
            </li>
            <li>
              <a
                href={SITE.releases}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-fg"
              >
                GitHub Releases
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-4 font-mono text-[11px] text-fg-dim sm:px-6 lg:px-8">
          <span>Sculta v{SITE.version}</span>
          <span>本站与上游项目无隶属关系</span>
        </div>
      </div>
    </footer>
  );
}
