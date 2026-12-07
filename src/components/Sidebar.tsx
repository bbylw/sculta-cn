import { NavLink, Link } from "react-router";
import { SquareTerminal } from "lucide-react";
import { DOC_GROUPS, DOC_ROUTES } from "../routes";

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="文档导航" className="space-y-7">
      {DOC_GROUPS.map((group) => (
        <div key={group}>
          <p className="mb-2 font-mono text-[11px] tracking-wider text-fg-dim uppercase">{group}</p>
          <ul className="space-y-0.5 border-l border-line">
            {DOC_ROUTES.filter((route) => route.group === group).map((route) => (
              <li key={route.path}>
                <NavLink
                  to={route.path}
                  end={route.path === "/docs"}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `-ml-px block border-l-2 py-1 pl-3 text-[14px] transition-colors ${
                      isActive
                        ? "border-accent font-medium text-fg"
                        : "border-transparent text-fg-muted hover:border-line-strong hover:text-fg"
                    }`
                  }
                >
                  {route.nav}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <Link
        to="/playground"
        onClick={onNavigate}
        className="flex items-center gap-2.5 rounded-lg border border-line bg-panel px-3 py-2.5 text-[13px] text-fg-muted transition-colors hover:border-accent hover:text-fg"
      >
        <SquareTerminal className="size-4 text-accent" />
        <span>
          在线试玩
          <span className="mt-0.5 block font-mono text-[11px] text-fg-dim">浏览器内运行 WASM</span>
        </span>
      </Link>
    </nav>
  );
}
