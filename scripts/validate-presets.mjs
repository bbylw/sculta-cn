import { readFileSync } from "node:fs";
import { loadSculta } from "sculta-3d/edge";

const presets = JSON.parse(readFileSync("src/data/presets.json", "utf8"));
const engine = await loadSculta(readFileSync("node_modules/sculta-3d/wasm/sculta.wasm"));

for (const p of presets) {
  const s = engine.createSession();
  try {
    const obs = s.eval(p.code, { strict: true });
    const parts = Object.keys(obs.parts ?? {});
    let png = 0;
    let svg = 0;
    try {
      png = s.exportScenePngBytes(256, "quad").length;
    } catch {
      png = -1;
    }
    try {
      svg = s.exportSceneSvg().length;
    } catch {
      svg = -1;
    }
    const lint = s.lint();
    console.log(
      `${p.id.padEnd(12)} ok=${obs.ok} ms=${obs.elapsed_ms.toFixed(1)} parts=[${parts.join(",")}] png=${png} svg=${svg} lint=${lint.clean} warn=${obs.warnings.length}`,
    );
    if (!obs.ok || obs.warnings.length) {
      console.log("   text:", obs.text.replace(/\n/g, " | ").slice(0, 300));
    }
    if (!lint.clean) console.log("   lint:", lint.text.replace(/\n/g, " | ").slice(0, 240));
  } catch (e) {
    console.log(`${p.id.padEnd(12)} ERROR ${e.message}`);
  } finally {
    s.free();
  }
}
