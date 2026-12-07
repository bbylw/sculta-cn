/**
 * 资源准备：把 sculta-3d 的 WASM 拷到 public/，用真实引擎预渲染示例图，
 * 并导出 `sculta spec` 语言参考，供文档页与试玩页使用。
 *
 * 运行：node scripts/prepare-assets.mjs
 */
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadSculta } from "sculta-3d/edge";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const p = (...parts) => resolve(root, ...parts);

const wasmSrc = p("node_modules/sculta-3d/wasm/sculta.wasm");
const pkg = JSON.parse(readFileSync(p("node_modules/sculta-3d/package.json"), "utf8"));
const presets = JSON.parse(readFileSync(p("src/data/presets.json"), "utf8"));

mkdirSync(p("public/renders"), { recursive: true });
mkdirSync(p("src/generated"), { recursive: true });

// 1) WASM 引擎（试玩页在浏览器里直接加载）
copyFileSync(wasmSrc, p("public/sculta.wasm"));

const engine = await loadSculta(readFileSync(wasmSrc));

// 2) 预渲染示例：4 视图 PNG + 等轴测 PNG + 1200×900 SVG 蓝图
const failed = [];
for (const preset of presets) {
  const session = engine.createSession();
  try {
    const obs = session.eval(preset.code, { strict: true });
    if (!obs.ok) throw new Error(obs.text.split("\n")[0]);
    writeFileSync(
      p(`public/renders/${preset.id}-quad.png`),
      session.exportScenePngBytes(1024, "quad"),
    );
    writeFileSync(
      p(`public/renders/${preset.id}-iso.png`),
      session.exportScenePngBytes(1024, "iso"),
    );
    writeFileSync(p(`public/renders/${preset.id}.svg`), session.exportSceneSvg());
    process.stdout.write(`  ✓ ${preset.id.padEnd(12)} ${obs.elapsed_ms.toFixed(1)} ms\n`);
  } catch (error) {
    failed.push(`${preset.id}: ${error instanceof Error ? error.message : String(error)}`);
  } finally {
    session.free();
  }
}

// 3) 首屏管道：按步骤求值，逐级生成蓝图 / 渲染与真实不变量
const pipeline = JSON.parse(readFileSync(p("src/data/pipeline.json"), "utf8"));
const pipelineStats = [];
for (const step of pipeline.steps) {
  const session = engine.createSession();
  try {
    const code = pipeline.lines.slice(0, step.upTo).join("\n");
    const obs = session.eval(code, { strict: true });
    if (!obs.ok) throw new Error(obs.text.split("\n")[0]);
    const part = Object.values(obs.parts)[0];
    writeFileSync(p(`public/renders/pipe-${step.id}.svg`), session.exportSceneSvg());
    writeFileSync(
      p(`public/renders/pipe-${step.id}-iso.png`),
      session.exportScenePngBytes(768, "iso"),
    );
    const query = obs.text.split("\n").find((line) => line.startsWith("query:")) ?? null;
    pipelineStats.push({
      id: step.id,
      elapsedMs: Number(obs.elapsed_ms.toFixed(1)),
      verts: part.verts,
      faces: part.faces,
      watertight: part.watertight,
      nonManifold: part.non_manifold_edges,
      genus: part.genus,
      volume: Number(part.volume.toFixed(3)),
      size: part.size.map((value) => Number(value.toFixed(2))),
      query,
    });
    process.stdout.write(`  ✓ pipe:${step.id.padEnd(8)} ${obs.elapsed_ms.toFixed(1)} ms\n`);
  } catch (error) {
    failed.push(`pipe:${step.id}: ${error instanceof Error ? error.message : String(error)}`);
  } finally {
    session.free();
  }
}
writeFileSync(
  p("src/generated/pipeline-stats.json"),
  `${JSON.stringify(pipelineStats, null, 2)}\n`,
);

// 4) 语言参考（`sculta spec` 原文输出）
const spec = engine.spec();
writeFileSync(
  p("src/generated/sculta-spec.ts"),
  `// 由 scripts/prepare-assets.mjs 生成，请勿手改。\n// 来源：\`sculta spec\`（sculta-3d ${pkg.version}）\n\nexport const SCULTA_NPM_VERSION = ${JSON.stringify(pkg.version)};\n\nexport const SCULTA_SPEC = ${JSON.stringify(spec)};\n`,
);

if (failed.length > 0) {
  console.error("预设渲染失败：\n" + failed.map((f) => `  ✗ ${f}`).join("\n"));
  process.exit(1);
}

console.log(
  `资源就绪：public/sculta.wasm · public/renders/* · src/generated/sculta-spec.ts（sculta-3d ${pkg.version}）`,
);
