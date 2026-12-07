import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { Download, Play, RotateCcw } from "lucide-react";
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
import { useDocumentMeta } from "../lib/use-document-meta";

type View = "quad" | "front" | "back" | "right" | "left" | "top" | "iso";
type Mode = "png" | "svg";
type Status = "loading" | "ready" | "error";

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
    "在线试玩 · Sculta 中文站",
    "在浏览器里直接运行 Sculta 的 WASM 引擎：编辑 Sculta-Pipe、实时渲染、查看不变量与 lint，并导出 GLB / STEP / 3MF / STL / OBJ。",
  );

  const [searchParams, setSearchParams] = useSearchParams();
  const presetFromUrl = searchParams.get("preset");
  const activePreset = PRESET_BY_ID.get(presetFromUrl ?? "") ?? PRESETS[0]!;

  const [code, setCode] = useState(activePreset.code);
  const [view, setView] = useState<View>("quad");
  const [mode, setMode] = useState<Mode>("png");
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<string | null>(null);
  const [observation, setObservation] = useState<ScultaObservation | null>(null);
  const [lint, setLint] = useState<ScultaLintReport | null>(null);
  const [pngUrl, setPngUrl] = useState<string | null>(null);
  const [svg, setSvg] = useState<string | null>(null);

  const sessionRef = useRef<ScultaSession | null>(null);
  const pngUrlRef = useRef<string | null>(null);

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

  // 代码 / 视图 / 输出模式变化后重新求值并渲染
  useEffect(() => {
    if (status !== "ready") return;
    const session = sessionRef.current;
    if (!session) return;

    const timer = window.setTimeout(() => {
      const clearRender = () => {
        if (pngUrlRef.current) URL.revokeObjectURL(pngUrlRef.current);
        pngUrlRef.current = null;
        setPngUrl(null);
        setSvg(null);
      };

      try {
        // 每次求值前清空场景，避免上一段脚本留下的零件混进结果。
        session.tx("reset");
        const result = session.eval(code, { strict: true });
        setObservation(result);
        if (!result.ok) {
          setError(result.text);
          setLint(null);
          clearRender();
          return;
        }
        setError(null);
        setLint(session.lint());

        if (mode === "svg") {
          setSvg(session.exportSceneSvg());
        } else {
          const bytes = session.exportScenePngBytes(768, view);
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
      }
    }, 260);

    return () => window.clearTimeout(timer);
  }, [code, mode, status, view]);

  const selectPreset = useCallback(
    (id: string) => {
      const preset = PRESET_BY_ID.get(id);
      if (!preset) return;
      setCode(preset.code);
      setSearchParams({ preset: id }, { replace: true });
    },
    [setSearchParams],
  );

  const parts = useMemo(
    () => Object.entries(observation?.parts ?? {}) as [string, ScultaInvariants][],
    [observation],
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

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pt-8 pb-16 sm:px-6 lg:px-8 lg:pt-10">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="font-mono text-[11px] tracking-wider text-fg-dim uppercase">在线试玩</p>
          <h1 className="mt-2 text-[28px] leading-tight font-semibold tracking-tight sm:text-[32px]">
            在浏览器里运行 Sculta
          </h1>
          <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-fg-muted">
            引擎是 sculta-3d {SCULTA_NPM_VERSION} 的 WASM 构建，直接在本页求值、渲染、lint
            与导出，不上传任何数据。
          </p>
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px]">
          <span
            className={`rounded border px-2 py-1 ${
              status === "ready"
                ? "border-accent/40 bg-accent-soft text-accent"
                : status === "error"
                  ? "border-amber/40 text-amber"
                  : "border-line text-fg-dim"
            }`}
          >
            {status === "ready" ? "引擎就绪" : status === "error" ? "引擎加载失败" : "加载 WASM…"}
          </span>
          {observation ? (
            <span className="rounded border border-line px-2 py-1 text-fg-dim">
              {observation.elapsed_ms.toFixed(1)} ms
            </span>
          ) : null}
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-start">
        {/* 编辑器 */}
        <section className="overflow-hidden rounded-xl border border-line bg-panel">
          <div className="flex flex-wrap items-center gap-1.5 border-b border-line bg-elevated/60 px-3 py-2">
            <span className="mr-1 font-mono text-[11px] text-fg-dim">预设</span>
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => selectPreset(preset.id)}
                className={`rounded px-2 py-1 text-[12px] transition-colors ${
                  activePreset.id === preset.id
                    ? "bg-accent text-accent-ink"
                    : "text-fg-muted hover:bg-elevated hover:text-fg"
                }`}
              >
                {preset.title}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-1.5">
            <span className="font-mono text-[11px] text-fg-dim">
              {activePreset.id}.sculta · 单位 {activePreset.unit}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCode(activePreset.code)}
                className="inline-flex items-center gap-1.5 rounded border border-line px-2 py-1 font-mono text-[11px] text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
              >
                <RotateCcw className="size-3" />
                重置
              </button>
              <CopyButton text={code} label="复制脚本" />
            </div>
          </div>

          <textarea
            value={code}
            onChange={(event) => setCode(event.target.value)}
            onKeyDown={(event) => {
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
            aria-label="Sculta-Pipe 脚本"
            className="block h-[420px] w-full resize-y overflow-auto bg-transparent px-4 py-3 font-mono text-[13px] leading-[1.7] text-fg outline-none"
          />

          <div className="flex items-center gap-2 border-t border-line bg-elevated/40 px-3 py-2 font-mono text-[11px] text-fg-dim">
            <Play className="size-3 text-accent" />
            <span>修改后自动求值（严格模式，失败自动回滚）</span>
          </div>
        </section>

        {/* 输出 */}
        <section className="space-y-4">
          <div className="overflow-hidden rounded-xl border border-line bg-panel">
            <div className="flex flex-wrap items-center gap-2 border-b border-line bg-elevated/60 px-3 py-2">
              <span className="font-mono text-[11px] text-fg-dim">VIEWPORT</span>
              <div className="flex items-center gap-1">
                {(["png", "svg"] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setMode(item)}
                    className={`rounded px-2 py-1 font-mono text-[11px] transition-colors ${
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
                <span className="ml-auto font-mono text-[11px] text-fg-dim">
                  1200×900 · 尺寸标注
                </span>
              )}
            </div>

            <div className="grid-surface-fine flex max-h-[520px] items-center justify-center bg-[#e9e9e9]">
              {mode === "png" ? (
                pngUrl ? (
                  <img
                    src={pngUrl}
                    alt="Sculta 渲染结果"
                    className="block max-h-[520px] w-auto max-w-full object-contain"
                  />
                ) : (
                  <div className="flex h-[320px] w-full items-center justify-center font-mono text-[12px] text-[#6b7280]">
                    {status === "loading"
                      ? "加载引擎…"
                      : error
                        ? "脚本有误，暂无渲染结果"
                        : "渲染中…"}
                  </div>
                )
              ) : svg ? (
                <div
                  className="block max-h-[520px] w-full [&>svg]:mx-auto [&>svg]:max-h-[520px] [&>svg]:w-auto [&>svg]:max-w-full"
                  dangerouslySetInnerHTML={{ __html: svg }}
                />
              ) : (
                <div className="flex h-[320px] w-full items-center justify-center font-mono text-[12px] text-[#6b7280]">
                  {status === "loading"
                    ? "加载引擎…"
                    : error
                      ? "脚本有误，暂无蓝图"
                      : "生成蓝图中…"}
                </div>
              )}
            </div>

            {error ? (
              <pre className="max-h-40 overflow-auto border-t border-line bg-panel px-4 py-3 font-mono text-[12px] leading-relaxed text-amber">
                {error}
              </pre>
            ) : null}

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
                  <Download className="size-3" />
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  const session = sessionRef.current;
                  if (!session) return;
                  download(
                    session.exportScenePngBytes(1024, view),
                    `sculta-${activePreset.id}.png`,
                    "image/png",
                  );
                }}
                disabled={status !== "ready"}
                className="inline-flex items-center gap-1 rounded border border-line bg-panel px-2 py-1 font-mono text-[11px] text-fg-muted transition-colors hover:border-accent hover:text-fg disabled:opacity-50"
              >
                <Download className="size-3" />
                PNG
              </button>
            </div>
          </div>

          {/* 不变量 */}
          <div className="rounded-xl border border-line bg-panel">
            <div className="border-b border-line bg-elevated/60 px-3 py-2 font-mono text-[11px] text-fg-dim">
              不变量 · INVARIANTS
            </div>
            {parts.length === 0 ? (
              <p className="px-4 py-4 text-[13px] text-fg-dim">还没有零件。</p>
            ) : (
              <div className="table-wrap rounded-none border-0">
                <table>
                  <thead>
                    <tr>
                      <th>零件</th>
                      <th className="num">顶点</th>
                      <th className="num">面</th>
                      <th className="num">三角面</th>
                      <th>水密</th>
                      <th className="num">非流形边</th>
                      <th className="num">亏格 g</th>
                      <th className="num">体积</th>
                      <th className="num">尺寸</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parts.map(([name, info]) => (
                      <tr key={name}>
                        <td className="font-mono text-[12.5px]">{name}</td>
                        <td className="num">{info.verts}</td>
                        <td className="num">{info.faces}</td>
                        <td className="num">{info.tris}</td>
                        <td className={info.watertight ? "text-accent" : "text-amber"}>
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
          <div className="rounded-xl border border-line bg-panel">
            <div className="flex items-center justify-between border-b border-line bg-elevated/60 px-3 py-2">
              <span className="font-mono text-[11px] text-fg-dim">工艺 lint · 接触图</span>
              <span
                className={`font-mono text-[11px] ${lint?.clean ? "text-accent" : "text-amber"}`}
              >
                {lint ? (lint.clean ? "0 findings" : `${lint.findings.length} findings`) : "—"}
              </span>
            </div>
            {lint && !lint.clean ? (
              <ul className="divide-y divide-line text-[13px]">
                {lint.findings.map((finding, index) => (
                  <li key={`${finding.code}-${index}`} className="px-4 py-2.5">
                    <span className="font-mono text-[11px] text-amber">
                      [{finding.severity.toUpperCase()} · {finding.code}]
                    </span>{" "}
                    <span className="text-fg-muted">{finding.message}</span>
                  </li>
                ))}
                {lint.contacts.map((contact, index) => (
                  <li
                    key={`${contact.a}-${contact.b}-${index}`}
                    className="px-4 py-2.5 font-mono text-[12px] text-fg-muted"
                  >
                    {contact.a} ↔ {contact.b} · {contact.kind} · min_distance=
                    {fmt(contact.min_distance, 4)}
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
      <details className="mt-8 rounded-xl border border-line bg-panel">
        <summary className="cursor-pointer px-4 py-3 font-mono text-[12px] text-fg-muted">
          sculta spec · 语言参考（约 485 token）
        </summary>
        <div className="border-t border-line p-4">
          <CodeBlock code={SCULTA_SPEC} lang="text" title="sculta spec" />
        </div>
      </details>
    </div>
  );
}
