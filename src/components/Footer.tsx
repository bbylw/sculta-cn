import { ArrowUpRight, Download, GitBranch, Package } from "lucide-react";
import { Link, useLocation } from "react-router";
import { SITE } from "../data/site";
import { Mark } from "./Header";

const PROJECT_LINKS = [
  {
    href: SITE.repo,
    label: "GitHub 仓库",
    note: "wrong-nebula/sculta",
    icon: GitBranch,
  },
  {
    href: SITE.npm,
    label: "npm · sculta-3d",
    note: "WASM 引擎、CLI 与 MCP 服务器",
    icon: Package,
  },
  {
    href: SITE.releases,
    label: "GitHub Releases",
    note: "原生二进制与版本下载",
    icon: Download,
  },
] as const;

export function Footer() {
  const location = useLocation();

  return (
    <footer className="relative mt-20 overflow-hidden border-t border-line bg-panel/40">
      <div
        aria-hidden="true"
        className="grid-surface pointer-events-none absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent_92%)]"
      />
      <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 py-12 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(320px,400px)] lg:gap-16">
          <div className="flex flex-col">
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
              <Mark className="size-6 transition-transform duration-150 group-hover:scale-105" />
              <span className="font-mono text-[15px] font-semibold tracking-[0.08em]">SCULTA</span>
              <span className="rounded-md border border-line bg-panel px-1.5 py-0.5 font-mono text-[10px] text-fg-dim">
                v{SITE.version}
              </span>
              <span className="ml-1 hidden border-l border-line pl-3 font-mono text-[10px] tracking-[0.16em] text-fg-dim uppercase sm:inline">
                Headless 3D Engine
              </span>
            </Link>

            <p className="mt-5 max-w-lg text-[14px] leading-relaxed text-fg-muted">
              面向 AI 智能体的纯 Rust 无头 3D 多面体建模引擎。原生 ~1.7 MB / WASM ~0.8 MB，内置零
              GPU 渲染与 MCP 服务器。
            </p>

            <div className="mt-6 flex max-w-lg flex-wrap items-center gap-2 font-mono text-[11px] text-fg-dim lg:mt-auto lg:pt-6">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel px-2.5 py-1">
                <span className="size-1.5 rounded-full bg-ok" aria-hidden="true" />
                Rust · WASM · MCP
              </span>
              <span className="rounded-full border border-line bg-panel px-2.5 py-1">
                ~1.7 MB 原生 / ~0.8 MB WASM
              </span>
              <span className="rounded-full border border-line bg-panel px-2.5 py-1">
                GPL-3.0-or-later
              </span>
            </div>
          </div>

          <div className="lg:w-full lg:justify-self-end">
            <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-fg-dim uppercase">
              <span className="h-px w-3 bg-accent" aria-hidden="true" />
              项目
            </p>
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {PROJECT_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noreferrer"
                      className="group -mx-2 flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-elevated/55"
                    >
                      <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-line bg-panel text-fg-dim transition-colors group-hover:border-line-strong group-hover:text-accent">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13.5px] font-medium text-fg transition-colors group-hover:text-accent">
                          {item.label}
                        </span>
                        <span className="mt-0.5 block truncate font-mono text-[10.5px] text-fg-dim">
                          {item.note}
                        </span>
                      </span>
                      <ArrowUpRight
                        className="size-3.5 shrink-0 text-fg-dim transition-all duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="relative flex flex-col gap-2 border-t border-line py-5 font-mono text-[11px] text-fg-dim sm:flex-row sm:items-center sm:justify-between">
          <span className="inline-flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-ok" aria-hidden="true" />
            Sculta v{SITE.version} · GPL-3.0-or-later
          </span>
          <span>Sculta 是 wrong-nebula 的开源项目</span>
        </div>
      </div>
    </footer>
  );
}
