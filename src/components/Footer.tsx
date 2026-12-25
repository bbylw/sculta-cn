import { Link, useLocation } from "react-router";
import { SITE } from "../data/site";
import { Mark } from "./Header";

const PROJECT_LINKS = [
  {
    href: SITE.repo,
    label: "GitHub",
    note: "wrong-nebula/sculta",
  },
  {
    href: SITE.npm,
    label: "npm",
    note: "sculta-3d · WASM、CLI 与 MCP",
  },
  {
    href: SITE.releases,
    label: "Releases",
    note: "原生二进制与版本下载",
  },
] as const;

const FACTS = ["Rust · WASM · MCP", "~5.7–7.2 MB 原生 / 2.96 MB WASM", "GPL-3.0-or-later"];

export function Footer() {
  const location = useLocation();

  return (
    <footer className="mt-16 border-t border-line">
      <div className="shell">
        <div className="grid gap-10 py-12 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-16">
          <div>
            <Link
              to="/"
              className="group inline-flex items-center gap-2.5"
              onClick={(event) => {
                if (location.pathname === "/" && !location.hash) {
                  event.preventDefault();
                  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                  window.scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" });
                }
              }}
            >
              <Mark className="size-5 text-fg" />
              <span className="font-mono text-[13px] font-semibold tracking-[0.16em]">SCULTA</span>
              <span className="border border-line px-1.5 py-0.5 font-mono text-[9.5px] text-fg-dim">
                v{SITE.version}
              </span>
              <span className="ml-1 hidden border-l border-line pl-3 font-mono text-[9.5px] tracking-[0.16em] text-fg-dim uppercase sm:inline">
                Headless 3D Engine
              </span>
            </Link>

            <p className="mt-5 max-w-[52ch] text-[13.5px] leading-relaxed text-fg-muted">
              面向 AI 智能体的纯 Rust 无头 3D 多面体建模引擎。原生 ~5.7–7.2 MB、WASM 2.96 MB，内置零
              GPU 渲染与 MCP 服务器。
            </p>

            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[10.5px] tracking-[0.06em] text-fg-dim">
              {FACTS.map((fact) => (
                <li key={fact} className="flex items-center gap-1.5">
                  <span className="size-1 rounded-full bg-accent" aria-hidden="true" />
                  {fact}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-fg-dim uppercase">
              <span className="h-px w-3 bg-accent" aria-hidden="true" />
              项目
            </p>
            <ul className="mt-3 border-t border-line">
              {PROJECT_LINKS.map((item) => (
                <li key={item.href} className="border-b border-line">
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-baseline justify-between gap-4 py-2.5"
                  >
                    <span className="text-[13.5px] text-fg transition-colors group-hover:text-accent">
                      {item.label}
                    </span>
                    <span className="truncate font-mono text-[10px] text-fg-dim">{item.note}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-line py-5 font-mono text-[10.5px] text-fg-dim sm:flex-row sm:items-center sm:justify-between">
          <span>Sculta v{SITE.version} · GPL-3.0-or-later</span>
          <span>Sculta 是 wrong-nebula 的开源项目</span>
        </div>
      </div>
    </footer>
  );
}
