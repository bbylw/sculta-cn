import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { CheckCircle2, ChevronRight, Download, Maximize2, Play, RotateCcw, X } from "lucide-react";
import type {
  ScultaInvariants,
  ScultaLintReport,
  ScultaObservation,
  ScultaSession,
} from "sculta-3d/edge";
import { CodeBlock } from "../components/CodeBlock";
import { CopyButton } from "../components/CopyButton";
import { PRESETS, PRESET_BY_ID } from "../data/presets";
import { SCULTA_NPM_VERSION, SCULTA_SPEC } from "../generated/sculta-spec";
import { highlightSculta } from "../lib/sculta-highlight";
import { useDocumentMeta } from "../lib/use-document-meta";

type View = "quad" | "front" | "back" | "right" | "left" | "top" | "iso";
type Mode = "png" | "svg";
type Status = "loading" | "ready" | "error";
type LintProfile = "general" | "mechanical" | "print" | "visual";

const LINT_PROFILES: { id: LintProfile; label: string; note: string }[] = [
  { id: "general", label: "general", note: "通用 CAD 预设" },
  { id: "mechanical", label: "mechanical", note: "精密机械装配" },
  { id: "print", label: "print", note: "3D 打印 DFM" },
  { id: "visual", label: "visual", note: "主视觉道具：允许小型紧固件嵌入" },
];

const VIEWS: { id: View; label: string }[] = [
  { id: "quad", label: "4 视图" },
  { id: "iso", label: "等轴测" },
  { id: "front", label: "前" },
  { id: "back", label: "后" },
  { id: "right", label: "右" },
  { id: "left", label: "左" },
  { id: "top", label: "顶" },
];

const EXPORTS: { format: "glb" | "step" | "3mf" | "stl" | "obj"; label: string; mime: string }[] = [
  { format: "glb", label: "GLB", mime: "model/gltf-binary" },
  { format: "step", label: "STEP", mime: "application/step" },
  { format: "3mf", label: "3MF", mime: "model/3mf" },
  { format: "stl", label: "STL", mime: "model/stl" },
  { format: "obj", label: "OBJ", mime: "model/obj" },
];

const fmt = (value: number, digits = 3) =>
  Number.isFinite(value) ? Number(value.toFixed(digits)).toString() : String(value);

function download(data: Uint8Array | string, filename: string, mime: string) {
  const blob = new Blob([data as BlobPart], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function Playground() {
  useDocumentMeta(
    "在线试玩 · Sculta",
    "在浏览器里直接运行 Sculta 的 WASM 引擎：编辑 Sculta-Pipe、实时渲染、查看不变量与 lint，并导出 GLB / STEP / 3MF / STL / OBJ。",
  );

  const [searchParams, setSearchParams] = useSearchParams();
  const presetFromUrl = searchParams.get("preset");
  const activePreset = PRESET_BY_ID.get(presetFromUrl ?? "") ?? PRESETS[0]!;

  const [code, setCode] = useState(activePreset.code);
  const [view, setView] = useState<View>("quad");
  const [mode, setMode] = useState<Mode>("png");
  const [cyanotype, setCyanotype] = useState(true);
  const [status, setStatus] = useState<Status>("loading");
  const [rendering, setRendering] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [observation, setObservation] = useState<ScultaObservation | null>(null);
  const [lint, setLint] = useState<ScultaLintReport | null>(null);
  const [lintProfile, setLintProfile] = useState<LintProfile>("general");
  const [pngUrl, setPngUrl] = useState<string | null>(null);
  const [svg, setSvg] = useState<string | null>(null);

  const sessionRef = useRef<ScultaSession | null>(null);
  const pngUrlRef = useRef<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const lightboxRef = useRef<HTMLDialogElement>(null);
  const editorId = useId();
  const lightboxTitleId = useId();

  // 加载 WASM 引擎并创建会话
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const mod = await import("sculta-3d/edge");
        const engine = await mod.loadSculta(`${import.meta.env.BASE_URL}sculta.wasm`);
        if (cancelled) return;
        sessionRef.current = engine.createSession();
        setStatus("ready");
      } catch (cause) {
        if (cancelled) return;
        setStatus("error");
        setError(cause instanceof Error ? cause.message : String(cause));
      }
    })();
    return () => {
      cancelled = true;
      sessionRef.current?.free();
      sessionRef.current = null;
      if (pngUrlRef.current) URL.revokeObjectURL(pngUrlRef.current);
    };
  }, []);

  const evaluateScene = useCallback((source: string, targetMode: Mode, targetView: View) => {
    const session = sessionRef.current;
    if (!session) return;

    const clearRender = () => {
      if (pngUrlRef.current) URL.revokeObjectURL(pngUrlRef.current);
      pngUrlRef.current = null;
      setPngUrl(null);
      setSvg(null);
    };

    setRendering(true);
    try {
      // 每次求值前清空场景，避免上一段脚本留下的零件混进结果。
      session.tx("reset");
      const result = session.eval(source, { strict: true });
      setObservation(result);
      if (!result.ok) {
        setError(result.text);
        setLint(null);
        clearRender();
        return;
      }
      setError(null);

      if (targetMode === "svg") {
        setSvg(session.exportSceneSvg());
      } else {
        const bytes = session.exportViewPngBytes({
          scene: true,
          size: 768,
          view: targetView,
          transparent: true,
          labels: targetView === "quad",
        });
        const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "image/png" }));
        if (pngUrlRef.current) URL.revokeObjectURL(pngUrlRef.current);
        pngUrlRef.current = url;
        setPngUrl(url);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
      setObservation(null);
      setLint(null);
      clearRender();
    } finally {
      setRendering(false);
    }
  }, []);

  // 代码 / 视图 / 输出模式变化后防抖求值并渲染
  useEffect(() => {
    if (status !== "ready") return;
    const timer = window.setTimeout(() => {
      evaluateScene(code, mode, view);
    }, 260);
    return () => window.clearTimeout(timer);
  }, [code, evaluateScene, mode, status, view]);

  // 求值成功或切换 lint 档位后刷新工艺检查
  useEffect(() => {
    const session = sessionRef.current;
    if (status !== "ready" || !session || !observation?.ok) return;
    try {
      setLint(session.lint({ profile: lintProfile }));
    } catch {
      setLint(null);
    }
  }, [lintProfile, observation, status]);

  // 原生 <dialog> 放大灯箱：同步 showModal() 与 Safari light-dismiss 回退
  useEffect(() => {
    const dialog = lightboxRef.current;
    if (!dialog) return;
    if (lightboxOpen) {
      if (!dialog.open) dialog.showModal();
    } else {
      if (dialog.open) dialog.close();
      return;
    }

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
  }, [lightboxOpen]);

  const selectPreset = useCallback(
    (id: string) => {
      const preset = PRESET_BY_ID.get(id);
      if (!preset) return;
      setCode(preset.code);
      setSearchParams({ preset: id }, { replace: true });
    },
    [setSearchParams],
  );

  const syncEditorScroll = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    if (preRef.current) {
      preRef.current.scrollTop = textarea.scrollTop;
      preRef.current.scrollLeft = textarea.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = textarea.scrollTop;
    }
  }, []);

  const lineCount = useMemo(() => Math.max(code.split("\n").length, 1), [code]);
  const highlightedHtml = useMemo(() => {
    const html = highlightSculta(code);
    return code.endsWith("\n") ? `${html}\n ` : html;
  }, [code]);

  const parts = useMemo(
    () => Object.entries(observation?.parts ?? {}) as [string, ScultaInvariants][],
    [observation],
  );

  const allWatertight = useMemo(
    () => parts.length > 0 && parts.every(([, info]) => info.watertight),
    [parts],
  );

  const exportScene = (format: (typeof EXPORTS)[number]["format"], mime: string) => {
    const session = sessionRef.current;
    if (!session) return;
    try {
      download(session.exportSceneBytes(format), `sculta-${activePreset.id}.${format}`, mime);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  };

  const hasRender = mode === "png" ? Boolean(pngUrl) : Boolean(svg);

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto w-full max-w-[1440px] px-4 pt-8 pb-16 sm:px-6 lg:px-8 lg:pt-10"
    >
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <span className="inline-block rounded border border-line bg-panel px-2 py-0.5 font-mono text-[11px] tracking-wider text-accent uppercase">
            在线试玩
          </span>
          <h1 className="mt-2.5 text-[28px] leading-tight font-semibold tracking-tight sm:text-[32px]">
            在浏览器里运行 Sculta
          </h1>
          <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-fg-muted">
            引擎是 sculta-3d {SCULTA_NPM_VERSION} 的 WASM 构建，直接在本页求值、渲染、lint
            与导出，不上传任何数据。
          </p>
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px]">
          <span
            className={`inline-flex items-center gap-1.5 border px-2.5 py-1 ${
              status === "ready"
                ? "border-ok/35 bg-ok-soft text-ok"
                : status === "error"
                  ? "border-amber/40 bg-amber-soft text-amber"
                  : "border-line bg-panel text-fg-dim"
            }`}
          >
            {status === "ready" ? (
              <span className="telemetry-dot telemetry-pulse" aria-hidden="true" />
            ) : null}
            <span>
              {status === "ready" ? "引擎就绪" : status === "error" ? "引擎加载失败" : "加载 WASM…"}
            </span>
          </span>
          {observation ? (
            <span className="tnum border border-line bg-panel px-2.5 py-1 text-fg-muted">
              {observation.elapsed_ms.toFixed(1)} ms
            </span>
          ) : null}
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-start">
        {/* 编辑器 */}
        <section className="overflow-hidden border border-line bg-panel">
          <div className="flex items-center gap-1.5 overflow-x-auto border-b border-line bg-elevated/60 px-3 py-2">
            <span className="mr-1 shrink-0 font-mono text-[11px] text-fg-dim">预设</span>
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => selectPreset(preset.id)}
                className={`shrink-0 border border-transparent px-2.5 py-1 text-[12px] transition-colors ${
                  activePreset.id === preset.id
                    ? "border-accent bg-accent-soft font-medium text-accent"
                    : "text-fg-muted hover:bg-elevated hover:text-fg"
                }`}
              >
                {preset.title}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="font-mono text-[11px] font-medium text-fg">
                {activePreset.id}.sculta
              </span>
              <span className="rounded border border-line bg-elevated/70 px-1.5 py-0.5 font-mono text-[10px] text-fg-dim">
                {activePreset.unit}
              </span>
              <span className="hidden truncate text-[12px] text-fg-dim sm:inline">
                {activePreset.summary}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => evaluateScene(code, mode, view)}
                disabled={status !== "ready"}
                className="inline-flex items-center gap-1 rounded border border-accent/40 bg-accent-soft px-2 py-1 font-mono text-[11px] text-accent transition-colors hover:bg-accent hover:text-accent-ink disabled:opacity-50"
                title="立即运行 (Ctrl/Cmd + Enter)"
              >
                <Play className="size-3" aria-hidden="true" />
                <span>运行</span>
              </button>
              <button
                type="button"
                onClick={() => setCode(activePreset.code)}
                className="inline-flex items-center gap-1.5 rounded border border-line bg-panel px-2 py-1 font-mono text-[11px] text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
              >
                <RotateCcw className="size-3" aria-hidden="true" />
                <span>重置</span>
              </button>
              <CopyButton text={code} label="复制脚本" />
            </div>
          </div>

          {/* 语法高亮叠加编辑器 */}
          <div className="relative flex min-h-[430px] h-[430px] resize-y overflow-hidden bg-panel">
            <div
              ref={gutterRef}
              aria-hidden="true"
              className="w-10 shrink-0 overflow-hidden border-r border-line bg-elevated/40 py-3 pr-2.5 text-right font-mono text-[12px] leading-[1.7] text-fg-dim select-none"
            >
              {Array.from({ length: lineCount }, (_, idx) => (
                <div key={idx}>{idx + 1}</div>
              ))}
            </div>

            <div className="relative min-w-0 flex-1 overflow-hidden">
              <label htmlFor={editorId} className="sr-only">
                Sculta-Pipe 脚本
              </label>
              <pre
                ref={preRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 m-0 overflow-hidden p-3 font-mono text-[13px] leading-[1.7] whitespace-pre"
                style={{ tabSize: 2 }}
              >
                <code dangerouslySetInnerHTML={{ __html: highlightedHtml }} />
              </pre>
              <textarea
                id={editorId}
                name="sculta-code"
                ref={textareaRef}
                value={code}
                onChange={(event) => setCode(event.target.value)}
                onScroll={syncEditorScroll}
                onKeyDown={(event) => {
                  if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                    event.preventDefault();
                    if (status === "ready") evaluateScene(code, mode, view);
                    return;
                  }
                  if (event.key !== "Tab") return;
                  event.preventDefault();
                  const target = event.currentTarget;
                  const start = target.selectionStart;
                  const end = target.selectionEnd;
                  setCode(code.slice(0, start) + "  " + code.slice(end));
                  requestAnimationFrame(() => {
                    target.selectionStart = target.selectionEnd = start + 2;
                  });
                }}
                spellCheck={false}
                wrap="off"
                className="relative z-10 block h-full w-full resize-none overflow-auto bg-transparent p-3 font-mono text-[13px] leading-[1.7] whitespace-pre text-transparent caret-fg outline-none selection:bg-accent/25"
                style={{ tabSize: 2 }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-elevated/40 px-3 py-2 font-mono text-[11px] text-fg-dim">
            <span className="inline-flex items-center gap-1.5">
              <Play className="size-3 text-ok" aria-hidden="true" />
              <span>修改后自动求值（严格模式，失败自动回滚）</span>
            </span>
            <span className="hidden sm:inline">Ctrl/Cmd + Enter 立即运行 · Tab 缩进</span>
          </div>
        </section>

        {/* 输出 */}
        <section className="space-y-4">
          <div className="overflow-hidden border border-line bg-panel">
            <div className="flex flex-wrap items-center gap-2 border-b border-line bg-elevated/60 px-3 py-2">
              <span className="font-mono text-[11px] text-fg-dim">VIEWPORT</span>
              <div className="flex items-center gap-1 border border-line bg-panel p-0.5">
                {(["png", "svg"] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setMode(item)}
                    className={`rounded px-2 py-0.5 font-mono text-[11px] transition-colors ${
                      mode === item
                        ? "bg-accent text-accent-ink"
                        : "text-fg-dim hover:bg-elevated hover:text-fg"
                    }`}
                  >
                    {item === "png" ? "棚拍 PNG" : "SVG 蓝图"}
                  </button>
                ))}
              </div>
              {mode === "png" ? (
                <div className="ml-auto flex flex-wrap items-center gap-1">
                  {VIEWS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setView(item.id)}
                      className={`rounded px-1.5 py-1 font-mono text-[11px] transition-colors ${
                        view === item.id
                          ? "border border-accent/40 bg-accent-soft text-accent"
                          : "text-fg-dim hover:text-fg"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="ml-auto flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCyanotype((prev) => !prev)}
                    className="hidden rounded border border-line bg-panel px-2 py-0.5 font-mono text-[10.5px] text-fg-muted transition-colors hover:border-line-strong hover:text-fg dark:inline-block"
                  >
                    {cyanotype ? "蓝晒深色" : "原色白纸"}
                  </button>
                  <span className="font-mono text-[11px] text-fg-dim">1200×900 · 尺寸标注</span>
                </div>
              )}
              {hasRender ? (
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="rounded border border-line bg-panel p-1 text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
                  aria-label="放大查看渲染结果"
                  title="放大查看"
                >
                  <Maximize2 className="size-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <div
              className={`relative flex max-h-[520px] min-h-[320px] items-center justify-center ${
                mode === "svg"
                  ? `studio-stage-svg ${cyanotype ? "cyanotype-enabled" : ""}`
                  : "studio-stage-png"
              }`}
            >
              {rendering ? (
                <span className="absolute top-3 right-3 z-10 border border-line bg-paper/95 px-2 py-0.5 font-mono text-[11px] text-fg-dim">
                  渲染中…
                </span>
              ) : null}

              {mode === "png" ? (
                pngUrl ? (
                  <img
                    src={pngUrl}
                    alt="Sculta 渲染结果"
                    width={768}
                    height={768}
                    className="block max-h-[520px] w-auto max-w-full object-contain"
                  />
                ) : (
                  <div className="flex h-[320px] w-full items-center justify-center font-mono text-[12px] text-[#64748b]">
                    {status === "loading"
                      ? "加载引擎…"
                      : error
                        ? "脚本有误，暂无渲染结果"
                        : "渲染中…"}
                  </div>
                )
              ) : svg ? (
                <div
                  className={`block max-h-[520px] w-full [&>svg]:mx-auto [&>svg]:max-h-[520px] [&>svg]:w-auto [&>svg]:max-w-full ${
                    cyanotype ? "cyanotype-target" : ""
                  }`}
                  dangerouslySetInnerHTML={{ __html: svg }}
                />
              ) : (
                <div className="flex h-[320px] w-full items-center justify-center font-mono text-[12px] text-[#64748b]">
                  {status === "loading"
                    ? "加载引擎…"
                    : error
                      ? "脚本有误，暂无蓝图"
                      : "生成蓝图中…"}
                </div>
              )}
            </div>

            <div aria-live="polite">
              {error ? (
                <pre className="max-h-40 overflow-auto border-t border-amber/30 bg-amber-soft px-4 py-3 font-mono text-[12px] leading-relaxed text-amber">
                  {error}
                </pre>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-line bg-elevated/40 px-3 py-2">
              <span className="font-mono text-[11px] text-fg-dim">导出</span>
              {EXPORTS.map((item) => (
                <button
                  key={item.format}
                  type="button"
                  onClick={() => exportScene(item.format, item.mime)}
                  disabled={status !== "ready"}
                  className="inline-flex items-center gap-1 rounded border border-line bg-panel px-2 py-1 font-mono text-[11px] text-fg-muted transition-colors hover:border-accent hover:text-fg disabled:opacity-50"
                >
                  <Download className="size-3" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  const session = sessionRef.current;
                  if (!session) return;
                  download(
                    session.exportViewPngBytes({
                      scene: true,
                      size: 1024,
                      view,
                      transparent: true,
                      labels: view === "quad",
                    }),
                    `sculta-${activePreset.id}.png`,
                    "image/png",
                  );
                }}
                disabled={status !== "ready"}
                className="inline-flex items-center gap-1 rounded border border-line bg-panel px-2 py-1 font-mono text-[11px] text-fg-muted transition-colors hover:border-accent hover:text-fg disabled:opacity-50"
              >
                <Download className="size-3" aria-hidden="true" />
                <span>PNG</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const session = sessionRef.current;
                  if (!session) return;
                  download(
                    session.exportSceneSvg(),
                    `sculta-${activePreset.id}.svg`,
                    "image/svg+xml",
                  );
                }}
                disabled={status !== "ready"}
                className="inline-flex items-center gap-1 rounded border border-line bg-panel px-2 py-1 font-mono text-[11px] text-fg-muted transition-colors hover:border-accent hover:text-fg disabled:opacity-50"
              >
                <Download className="size-3" aria-hidden="true" />
                <span>SVG</span>
              </button>
            </div>
          </div>

          {/* 不变量 */}
          <div className="overflow-hidden border border-line bg-panel">
            <div className="flex items-center justify-between border-b border-line bg-elevated/60 px-3 py-2 font-mono text-[11px]">
              <span className="text-fg-dim">不变量 · INVARIANTS</span>
              {parts.length > 0 ? (
                <span className="flex items-center gap-2">
                  <span className="text-fg-muted">{parts.length} 个零件</span>
                  <span
                    className={`rounded border px-1.5 py-0.5 ${
                      allWatertight
                        ? "border-ok/35 bg-ok-soft text-ok"
                        : "border-amber/35 bg-amber-soft text-amber"
                    }`}
                  >
                    {allWatertight ? "全部水密" : "存在非水密"}
                  </span>
                </span>
              ) : null}
            </div>
            {parts.length === 0 ? (
              <p className="px-4 py-4 text-[13px] text-fg-dim">还没有零件。</p>
            ) : (
              <div
                className="table-wrap rounded-none border-0"
                tabIndex={0}
                role="region"
                aria-label="不变量表"
              >
                <table>
                  <thead>
                    <tr>
                      <th scope="col">零件</th>
                      <th scope="col" className="num">
                        顶点
                      </th>
                      <th scope="col" className="num">
                        面
                      </th>
                      <th scope="col" className="num">
                        三角面
                      </th>
                      <th scope="col">水密</th>
                      <th scope="col" className="num">
                        非流形边
                      </th>
                      <th scope="col" className="num">
                        亏格 g
                      </th>
                      <th scope="col" className="num">
                        体积
                      </th>
                      <th scope="col" className="num">
                        尺寸
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {parts.map(([name, info]) => (
                      <tr key={name}>
                        <th scope="row" className="font-mono text-[12.5px] font-medium">
                          {name}
                        </th>
                        <td className="num">{info.verts}</td>
                        <td className="num">{info.faces}</td>
                        <td className="num">{info.tris}</td>
                        <td
                          className={info.watertight ? "font-mono text-ok" : "font-mono text-amber"}
                        >
                          {info.watertight ? "ok" : "否"}
                        </td>
                        <td className="num">{info.non_manifold_edges}</td>
                        <td className="num">{info.genus}</td>
                        <td className="num">{fmt(info.volume)}</td>
                        <td className="num">
                          {info.size.map((value) => fmt(value, 2)).join(" × ")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {observation?.warnings.length ? (
              <ul className="border-t border-line px-4 py-3 text-[12.5px] text-amber">
                {observation.warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            ) : null}
          </div>

          {/* lint */}
          <div className="overflow-hidden border border-line bg-panel">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-elevated/60 px-3 py-2">
              <span className="font-mono text-[11px] text-fg-dim">工艺 lint · 接触图</span>
              <div className="flex flex-wrap items-center gap-2">
                <div
                  role="group"
                  aria-label="lint 档位"
                  className="inline-flex items-center border border-line bg-panel"
                >
                  {LINT_PROFILES.map((item) => {
                    const active = lintProfile === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        title={item.note}
                        aria-pressed={active}
                        onClick={() => setLintProfile(item.id)}
                        className={`-ml-px border-l border-line px-2 py-0.5 font-mono text-[10.5px] transition-colors first:ml-0 first:border-l-0 ${
                          active ? "bg-accent-soft text-accent" : "text-fg-dim hover:text-fg"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
                <span
                  className={`inline-flex items-center gap-1 font-mono text-[11px] ${
                    lint ? (lint.clean ? "text-ok" : "text-amber") : "text-fg-dim"
                  }`}
                >
                  {lint?.clean ? <CheckCircle2 className="size-3" aria-hidden="true" /> : null}
                  <span>
                    {lint ? (lint.clean ? "0 findings" : `${lint.findings.length} findings`) : "—"}
                  </span>
                </span>
              </div>
            </div>
            {lint && !lint.clean ? (
              <ul className="divide-y divide-line text-[13px]">
                {lint.findings.map((finding, index) => (
                  <li key={`${finding.code}-${index}`} className="px-4 py-2.5">
                    <span className="mr-2 inline-block rounded border border-amber/35 bg-amber-soft px-1.5 py-0.5 font-mono text-[10.5px] text-amber">
                      {finding.severity.toUpperCase()} · {finding.code}
                    </span>
                    <span className="text-fg-muted">{finding.message}</span>
                  </li>
                ))}
                {lint.contacts.map((contact, index) => (
                  <li
                    key={`${contact.a}-${contact.b}-${index}`}
                    className="flex flex-wrap items-center gap-2 px-4 py-2.5 font-mono text-[12px] text-fg-muted"
                  >
                    <span className="text-fg">
                      {contact.a} ↔ {contact.b}
                    </span>
                    <span className="rounded border border-line bg-elevated px-1.5 py-0.5 text-[10.5px] text-accent">
                      {contact.kind}
                    </span>
                    <span className="tnum text-fg-dim">
                      min_distance={fmt(contact.min_distance, 4)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-4 py-3 text-[13px] text-fg-muted">
                {lint?.text ?? "运行后显示工艺检查结果。"}
              </p>
            )}
          </div>
        </section>
      </div>

      {/* 语言参考 */}
      <details className="smooth-details group mt-8 overflow-hidden border border-line bg-panel">
        <summary className="flex cursor-pointer items-center gap-2 px-4 py-3 font-mono text-[12px] text-fg-muted transition-colors hover:bg-elevated/50 hover:text-fg">
          <ChevronRight
            className="size-3.5 text-fg-dim transition-transform group-open:rotate-90"
            aria-hidden="true"
          />
          <span>sculta spec · 语言参考（约 485 token）</span>
        </summary>
        <div className="border-t border-line p-4">
          <CodeBlock code={SCULTA_SPEC} lang="text" title="sculta spec" />
        </div>
      </details>

      {/* 原生顶层放大灯箱 */}
      <dialog
        ref={lightboxRef}
        aria-labelledby={lightboxTitleId}
        onClose={() => setLightboxOpen(false)}
        {...({ closedby: "any" } as Record<string, string>)}
        className="native-modal w-[min(64rem,calc(100vw-2rem))] max-h-[92vh] overflow-hidden border border-line-strong bg-panel shadow-2xl"
      >
        {hasRender ? (
          <div className="flex max-h-[92vh] flex-col">
            <div className="flex items-center justify-between border-b border-line bg-elevated/60 px-4 py-2.5">
              <h1 id={lightboxTitleId} className="font-mono text-[12px] font-medium text-fg-muted">
                {activePreset.title} · {mode === "png" ? `PNG (${view})` : "SVG 蓝图"}
              </h1>
              <button
                type="button"
                autoFocus
                onClick={() => lightboxRef.current?.close()}
                className="rounded p-1 text-fg-dim transition-colors hover:bg-elevated hover:text-fg"
                aria-label="关闭放大视图"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            <div
              className={`flex flex-1 items-center justify-center overflow-auto p-4 ${
                mode === "svg"
                  ? `studio-stage-svg ${cyanotype ? "cyanotype-enabled" : ""}`
                  : "studio-stage-png"
              }`}
            >
              {mode === "png" && pngUrl ? (
                <img
                  src={pngUrl}
                  alt="Sculta 放大渲染结果"
                  width={768}
                  height={768}
                  className="max-h-[78vh] w-auto max-w-full object-contain"
                />
              ) : svg ? (
                <div
                  className={`w-full [&>svg]:mx-auto [&>svg]:max-h-[78vh] [&>svg]:w-auto [&>svg]:max-w-full ${
                    cyanotype ? "cyanotype-target" : ""
                  }`}
                  dangerouslySetInnerHTML={{ __html: svg }}
                />
              ) : null}
            </div>
          </div>
        ) : null}
      </dialog>
    </main>
  );
}
