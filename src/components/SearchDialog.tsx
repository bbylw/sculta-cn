import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router";
import { Search, X } from "lucide-react";
import { DOC_ROUTES } from "../routes";

type Entry = { id: string; title: string; subtitle: string; path: string; haystack: string };

const INDEX: Entry[] = [
  {
    id: "/",
    title: "首页",
    subtitle: "Sculta 中文站：概览、对比与快速开始",
    path: "/",
    haystack: "首页 home 概览 对比 快速开始 sculta",
  },
  {
    id: "/playground",
    title: "在线试玩",
    subtitle: "在浏览器里运行 Sculta WASM 引擎：渲染、lint 与导出",
    path: "/playground",
    haystack: "试玩 playground wasm 渲染 导出 lint blueprint 蓝图",
  },
  ...DOC_ROUTES.flatMap((route) => [
    {
      id: route.path,
      title: route.title,
      subtitle: route.description,
      path: route.path,
      haystack: `${route.title} ${route.nav} ${route.description} ${route.keywords.join(" ")}`,
    },
    ...route.toc.map((item) => ({
      id: `${route.path}#${item.id}`,
      title: item.label,
      subtitle: route.title,
      path: `${route.path}#${item.id}`,
      haystack: `${item.label} ${route.title} ${route.keywords.join(" ")}`,
    })),
  ]),
];

const SearchContext = createContext<{ open: () => void } | null>(null);

export function useSearch() {
  const context = useContext(SearchContext);
  if (!context) throw new Error("useSearch 必须在 SearchProvider 内使用");
  return context;
}

export function SearchProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const open = useCallback(() => setIsOpen(true), []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsOpen(true);
      } else if (!typing && event.key === "/") {
        event.preventDefault();
        setIsOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <SearchContext.Provider value={{ open }}>
      {children}
      {isOpen ? <SearchDialog onClose={() => setIsOpen(false)} /> : null}
    </SearchContext.Provider>
  );
}

function SearchDialog({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return INDEX.slice(0, 10);
    return INDEX.map((entry) => {
      const title = entry.title.toLowerCase();
      let score = 0;
      if (title === q) score = 100;
      else if (title.startsWith(q)) score = 80;
      else if (title.includes(q)) score = 60;
      else if (entry.haystack.toLowerCase().includes(q)) score = 30;
      return { entry, score };
    })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12)
      .map((item) => item.entry);
  }, [query]);

  useEffect(() => setCursor(0), [query]);
  useEffect(() => inputRef.current?.focus(), []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        setCursor((value) => (results.length ? (value + 1) % results.length : 0));
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setCursor((value) => (results.length ? (value - 1 + results.length) % results.length : 0));
      } else if (event.key === "Enter" && results[cursor]) {
        event.preventDefault();
        void navigate(results[cursor]!.path);
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cursor, navigate, onClose, results]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-[12vh] backdrop-blur-xs"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="搜索文档"
        className="w-full max-w-xl overflow-hidden rounded-xl border border-line-strong bg-panel shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="size-4 shrink-0 text-fg-dim" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索文档、章节或关键词"
            className="h-12 w-full bg-transparent text-[15px] text-fg outline-none placeholder:text-fg-dim"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-fg-dim transition-colors hover:text-fg"
            aria-label="关闭搜索"
          >
            <X className="size-4" />
          </button>
        </div>

        <ul className="max-h-[52vh] overflow-y-auto py-2">
          {results.length === 0 ? (
            <li className="px-4 py-6 text-center text-[14px] text-fg-dim">没有匹配的结果</li>
          ) : (
            results.map((entry, index) => (
              <li key={entry.id}>
                <button
                  type="button"
                  onMouseEnter={() => setCursor(index)}
                  onClick={() => {
                    void navigate(entry.path);
                    onClose();
                  }}
                  className={`flex w-full flex-col gap-0.5 px-4 py-2 text-left transition-colors ${
                    index === cursor ? "bg-accent-soft" : ""
                  }`}
                >
                  <span className="text-[14px] text-fg">{entry.title}</span>
                  <span className="truncate text-[12.5px] text-fg-dim">{entry.subtitle}</span>
                </button>
              </li>
            ))
          )}
        </ul>

        <div className="flex items-center justify-between border-t border-line bg-elevated/60 px-4 py-2 font-mono text-[11px] text-fg-dim">
          <span>↑↓ 选择 · Enter 打开 · Esc 关闭</span>
          <span>{results.length} 条结果</span>
        </div>
      </div>
    </div>
  );
}
