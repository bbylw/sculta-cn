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
      session.exportViewPngBytes({
        scene: true,
        size: 1024,
        view: "quad",
        transparent: true,
        labels: true,
      }),
    );
    writeFileSync(
      p(`public/renders/${preset.id}-iso.png`),
      session.exportViewPngBytes({
        scene: true,
        size: 1024,
        view: "iso",
        transparent: true,
        labels: false,
      }),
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
      session.exportViewPngBytes({
        scene: true,
        size: 768,
        view: "iso",
        transparent: true,
        labels: false,
      }),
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

// 4) 首屏舞台：同一个法兰在四种诊断渲染模式下的真实输出（透明底，叠在纸面上）
const HERO_MODES = ["shaded", "section", "wire", "scale"];
const heroCode = pipeline.lines.slice(0, pipeline.steps.at(-1).upTo).join("\n");
{
  const session = engine.createSession();
  try {
    const obs = session.eval(heroCode, { strict: true });
    if (!obs.ok) throw new Error(obs.text.split("\n")[0]);
    for (const mode of HERO_MODES) {
      writeFileSync(
        p(`public/renders/hero-${mode}.png`),
        session.exportViewPngBytes({
          view: "iso",
          size: 1100,
          mode,
          transparent: true,
          labels: false,
          scene: true,
        }),
      );
    }
    process.stdout.write(`  ✓ hero modes    ${HERO_MODES.join(" / ")}\n`);
  } catch (error) {
    failed.push(`hero: ${error instanceof Error ? error.message : String(error)}`);
  } finally {
    session.free();
  }
}

// 5) 诊断模式样张：四个零件各挑一种模式，避免与首屏重复
const MODE_SAMPLES = [
  ["mug", "section"],
  ["gear", "wire"],
  ["enclosure", "scale"],
  ["assembly", "shaded"],
];
for (const [presetId, mode] of MODE_SAMPLES) {
  const preset = presets.find((item) => item.id === presetId);
  if (!preset) continue;
  const session = engine.createSession();
  try {
    const obs = session.eval(preset.code, { strict: true });
    if (!obs.ok) throw new Error(obs.text.split("\n")[0]);
    writeFileSync(
      p(`public/renders/mode-${presetId}.png`),
      session.exportViewPngBytes({
        view: "iso",
        size: 900,
        mode,
        transparent: true,
        labels: false,
        scene: true,
      }),
    );
    process.stdout.write(`  ✓ mode:${presetId.padEnd(10)} ${mode}\n`);
  } catch (error) {
    failed.push(`mode:${presetId}: ${error instanceof Error ? error.message : String(error)}`);
  } finally {
    session.free();
  }
}

// 5) 语言参考（`sculta spec` 原文输出）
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
