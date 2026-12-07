import { useEffect, useRef, useState } from "react";
import type { TocItem } from "../routes";

export function Toc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState<string>(items[0]?.id ?? "");
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setActive(items[0]?.id ?? "");
    if (items.length === 0) return;

    if (CSS.supports("scroll-target-group", "auto")) {
      const syncAria = () => {
        const current = navRef.current?.querySelector("a:target-current");
        const href = current?.getAttribute("href");
        if (href?.startsWith("#")) setActive(href.slice(1));
      };
      syncAria();
      document.addEventListener("scrollend", syncAria);
      return () => document.removeEventListener("scrollend", syncAria);
    }

    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((element): element is HTMLElement => element !== null);
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) setActive(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -70% 0px", threshold: [0, 1] },
    );

    for (const heading of headings) observer.observe(heading);
    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  const supportsNativeScrollSpy =
    typeof CSS !== "undefined" && CSS.supports("scroll-target-group", "auto");

  return (
    <nav ref={navRef} aria-label="本页目录" className="toc-nav text-[13px]">
      <p className="mb-3 font-mono text-[11px] tracking-wider text-fg-dim uppercase">本页目录</p>
      <ul className="space-y-1 border-l border-line">
        {items.map((item) => {
          const isCurrent = active === item.id;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={isCurrent ? "true" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  setActive(item.id);
                  document
                    .getElementById(item.id)
                    ?.scrollIntoView({ behavior: "smooth", block: "start" });
                  history.replaceState(null, "", `#${item.id}`);
                }}
                className={`block border-l-2 py-0.5 transition-colors ${
                  item.depth === 3 ? "pl-5" : "pl-3"
                } -ml-px ${
                  !supportsNativeScrollSpy && isCurrent
                    ? "target-current"
                    : "border-transparent text-fg-dim hover:text-fg-muted"
                }`}
              >
                {item.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
