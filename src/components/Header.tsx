import { useState } from "react";
import { Link, NavLink } from "react-router";
import { Menu, Moon, Search, Sun, X } from "lucide-react";
import { SITE } from "../data/site";
import { useTheme } from "../lib/use-theme";
import { useSearch } from "./SearchDialog";

const INTERNAL = [
  { to: "/docs", label: "文档" },
  { to: "/playground", label: "在线试玩" },
];

const EXTERNAL = [
  { href: SITE.repo, label: "GitHub" },
  { href: SITE.npm, label: "npm" },
];

function Mark() {
  return (
    <svg viewBox="0 0 32 32" className="size-6" aria-hidden="true">
      <path
        d="M16 4.5 26.5 10v12L16 27.5 5.5 22V10z"
        fill="none"
        stroke="currentColor"
        className="text-accent"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M16 4.5v9.5M16 14l10.5-4M16 14 5.5 10M16 14v13.5"
        fill="none"
        stroke="currentColor"
        className="text-accent"
        strokeWidth="1.1"
        strokeOpacity=".55"
      />
      <circle cx="16" cy="14" r="2" className="fill-accent" />
    </svg>
  );
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded px-2.5 py-1.5 text-[14px] transition-colors ${
    isActive ? "text-fg" : "text-fg-muted hover:text-fg"
  }`;

export function Header() {
  const { theme, toggle } = useTheme();
  const { open } = useSearch();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5" aria-label="Sculta 中文站首页">
          <Mark />
          <span className="font-mono text-[15px] font-semibold tracking-[0.06em]">SCULTA</span>
          <span className="hidden rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-fg-dim sm:inline">
            中文站
          </span>
        </Link>

        <nav aria-label="主导航" className="ml-3 hidden items-center gap-1 md:flex">
          {INTERNAL.map((item) => (
            <NavLink key={item.to} to={item.to} className={navLinkClass}>
              {item.label}
            </NavLink>
          ))}
          {EXTERNAL.map((item) => (
            <a
              key={item.href}
              href={item.href}
              target="_blank"
              rel="noreferrer"
              className="rounded px-2.5 py-1.5 text-[14px] text-fg-muted transition-colors hover:text-fg"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={open}
            className="flex items-center gap-2 rounded-lg border border-line bg-panel px-2.5 py-1.5 text-[13px] text-fg-dim transition-colors hover:border-line-strong hover:text-fg-muted"
            aria-label="搜索文档"
          >
            <Search className="size-3.5" />
            <span className="hidden sm:inline">搜索文档</span>
            <kbd className="kbd hidden lg:inline">/</kbd>
          </button>

          <button
            type="button"
            onClick={toggle}
            className="rounded-lg border border-line bg-panel p-1.5 text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
            aria-label={theme === "dark" ? "切换到浅色主题" : "切换到深色主题"}
          >
            {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            className="rounded-lg border border-line bg-panel p-1.5 text-fg-muted md:hidden"
            aria-label="展开导航"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav
          aria-label="移动端导航"
          className="border-t border-line bg-panel px-4 py-3 md:hidden"
          onClick={() => setMenuOpen(false)}
        >
          <ul className="space-y-1">
            {INTERNAL.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} className={navLinkClass}>
                  {item.label}
                </NavLink>
              </li>
            ))}
            {EXTERNAL.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded px-2.5 py-1.5 text-[14px] text-fg-muted"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
