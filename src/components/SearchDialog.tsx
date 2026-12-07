import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router";
import { CornerDownLeft, Search, X } from "lucide-react";
import { DOC_ROUTES } from "../routes";

type Entry = {
  id: string;
  title: string;
  subtitle: string;
  category: "首页" | "试玩" | "文档" | "章节";
  path: string;
  haystack: string;
};

const INDEX: Entry[] = [
  {
    id: "/",
    title: "首页",
    subtitle: "概览、对比与快速开始",
    category: "首页",
    path: "/",
    haystack: "首页 home 概览 对比 快速开始 sculta",
  },
  {
    id: "/playground",
    title: "在线试玩",
    subtitle: "在浏览器里运行 Sculta WASM 引擎：渲染、lint 与导出",
    category: "试玩",
    path: "/playground",
    haystack: "试玩 playground wasm 渲染 导出 lint blueprint 蓝图",
  },
  ...DOC_ROUTES.flatMap((route): Entry[] => [
    {
      id: route.path,
      title: route.title,
      subtitle: route.description,
      category: "文档",
      path: route.path,
      haystack: `${route.title} ${route.nav} ${route.description} ${route.keywords.join(" ")}`,
    },
    ...route.toc.map((item): Entry => ({
      id: `${route.path}#${item.id}`,
      title: item.label,
      subtitle: route.title,
      category: "章节",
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
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const inputId = useId();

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

  // 使用原生 showModal() 打开顶层模态框，浏览器自动处理焦点锁定、页面惰性化与 Esc 退场
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();

    // 不支持 closedby="any" 的浏览器（如 Safari）回退为指针位置检测
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const outside = (event: PointerEvent) => {
        const rect = dialog.getBoundingClientRect();
        return (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        );
      };
      const onPointerDown = (event: PointerEvent) => {
        pressedOutside = outside(event);
      };
      const onPointerUp = (event: PointerEvent) => {
        if (pressedOutside && outside(event)) dialog.close();
      };
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
      return () => {
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      };
    }
  }, []);

  useEffect(() => {
    const active = listRef.current?.children[cursor] as HTMLElement | undefined;
    active?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  return (
    <dialog
      ref={dialogRef}
      aria-label="搜索文档"
      onClose={onClose}
      {...({ closedby: "any" } as Record<string, string>)}
      className="native-modal mt-[12vh] w-[min(36rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-line-strong bg-panel shadow-2xl"
    >
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Search className="size-4 shrink-0 text-accent" aria-hidden="true" />
        <label htmlFor={inputId} className="sr-only">
          搜索文档、章节或关键词
        </label>
        <input
          id={inputId}
          ref={inputRef}
          name="q"
          type="search"
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setCursor((value) => (results.length ? (value + 1) % results.length : 0));
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              setCursor((value) =>
                results.length ? (value - 1 + results.length) % results.length : 0,
              );
            } else if (event.key === "Enter" && results[cursor]) {
              event.preventDefault();
              void navigate(results[cursor]!.path);
              dialogRef.current?.close();
            }
          }}
          placeholder="搜索文档、章节或关键词"
          className="h-12 w-full bg-transparent text-[15px] text-fg outline-none placeholder:text-fg-dim"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            className="rounded px-1.5 py-0.5 font-mono text-[11px] text-fg-dim transition-colors hover:bg-elevated hover:text-fg"
            aria-label="清空搜索"
          >
            清空
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          className="rounded p-1 text-fg-dim transition-colors hover:bg-elevated hover:text-fg"
          aria-label="关闭搜索"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      <ul ref={listRef} className="max-h-[52vh] overflow-y-auto py-1.5">
        {results.length === 0 ? (
          <li className="px-4 py-8 text-center text-[14px] text-fg-dim">没有匹配的结果</li>
        ) : (
          results.map((entry, index) => {
            const selected = index === cursor;
            return (
              <li key={entry.id}>
                <button
                  type="button"
                  onMouseEnter={() => setCursor(index)}
                  onClick={() => {
                    void navigate(entry.path);
                    dialogRef.current?.close();
                  }}
                  className={`flex w-full items-center justify-between gap-3 border-l-2 px-4 py-2.5 text-left transition-colors ${
                    selected
                      ? "border-accent bg-accent-soft"
                      : "border-transparent hover:bg-elevated/50"
                  }`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-medium text-fg">
                      {entry.title}
                    </span>
                    <span className="mt-0.5 block truncate text-[12.5px] text-fg-dim">
                      {entry.subtitle}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    <span className="rounded border border-line bg-elevated/70 px-1.5 py-0.5 font-mono text-[10px] text-fg-dim">
                      {entry.category}
                    </span>
                    {selected ? (
                      <CornerDownLeft className="size-3.5 text-accent" aria-hidden="true" />
                    ) : null}
                  </span>
                </button>
              </li>
            );
          })
        )}
      </ul>

      <div className="flex items-center justify-between border-t border-line bg-elevated/60 px-4 py-2 font-mono text-[11px] text-fg-dim">
        <span>↑↓ 选择 · Enter 打开 · Esc 关闭</span>
        <span aria-live="polite">{results.length} 条结果</span>
      </div>
    </dialog>
  );
}
