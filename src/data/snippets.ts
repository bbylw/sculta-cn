/** 项目 README 中的代码片段（保持原文，仅供各页面复用）。 */

export const FLANGE_SCRIPT = `flange = box(4, 2, 0.4)
  | mat("brushed_steel", color=(0.55, 0.68, 0.85), metallic=0.9, roughness=0.25)
  | cut(cyl(0.5, 1))
  | cut(cyl(0.25, 1), at=[(-1.4,-0.5,0), (-1.4,0.5,0), (1.4,-0.5,0), (1.4,0.5,0)])
section(flange, 0.0)`;

export const QUICKSTART_NPM = `npx -y sculta-3d eval --strict --out flange.glb --render flange.png --draw flange.svg <<'EOF'
${FLANGE_SCRIPT}
EOF`;

export const QUICKSTART_NATIVE = `git clone https://github.com/wrong-nebula/sculta.git
cd sculta
cargo build --release
./target/release/sculta eval --strict --out flange.glb --render flange.png --draw flange.svg <<'EOF'
${FLANGE_SCRIPT}
EOF`;

export const AGENT_SETUP_PROMPT =
  "Run `curl -fsSL https://raw.githubusercontent.com/wrong-nebula/sculta/main/docs/agent-setup.md`, read all of it, and set up Sculta for me.";

export const MCP_CONFIG = `{
  "mcpServers": {
    "sculta": {
      "command": "npx",
      "args": ["-y", "-p", "sculta-3d", "sculta-mcp", "--root", "/path/to/project"]
    }
  }
}`;

export const CLI_COMMANDS = `sculta spec                                                # ~485-token language reference
sculta spec --topic stdlib                                  # lazy mechanical macro catalog (0 base-schema tokens)
sculta spec --topic patterns                                # multi-part hero prop patterns & visual refinement
sculta eval --strict --critique --profile visual --scene --out out.glb script.sculta # transactional eval + visual-profile critique
sculta inspect part.usdz                                    # invariants + compiled CAD facts (17 mesh/2D formats)
sculta convert model.fbx -o web.glb,ar.usdz,cad.step,preview.png  # 20-format converter, one pass
sculta convert logo.svg --extrude 5 -o sign.3mf             # 2D SVG/DXF -> watertight 3D extrusion
sculta lint --json --profile print script.sculta            # Layer A geometric lint + contact graph (general|mechanical|print|visual)
sculta render --mode section --out cutaway.png script.sculta # diagnostic modes: shaded|section|wire|scale
sculta draw --out blueprint.svg script.sculta               # dimensioned vector engineering blueprint (SVG or PDF)`;

export const NPM_INSTALL = `npm install sculta-3d          # JS/TS ESM + WASM library + CLI + MCP server
npx -y sculta-3d eval --strict --out part.glb script.sculta
npx -y -p sculta-3d sculta-mcp  # stdio MCP server`;

export const NPM_API = `import { evalPipe, exportMesh, renderPng } from "sculta-3d";

const obs = await evalPipe(\`flange = box(4, 2, 0.4) | cut(cyl(0.5, 1))\`, { strict: true });
const glb = await exportMesh(\`flange = box(4, 2, 0.4) | cut(cyl(0.5, 1))\`, "glb");
const png = await renderPng(\`flange = box(4, 2, 0.4) | cut(cyl(0.5, 1))\`, 512);`;

export const WORKER_EXAMPLE = `// Cloudflare Worker (zero boilerplate, no nodejs_compat required)
import { exportMesh } from "sculta-3d";

export default {
  async fetch(req) {
    const glb = await exportMesh(await req.text(), "glb", { strict: true });
    return new Response(glb, { headers: { "content-type": "model/gltf-binary" } });
  },
};`;

export const EDGE_EXAMPLE = `// Vercel Edge / Netlify Edge / Fastly (import ends in .wasm to match bundler rules)
import scultaWasm from "sculta-3d/sculta.wasm";
import { exportMesh } from "sculta-3d";
const glb = await exportMesh("a = box(1, 1, 1)", "glb", { wasm: scultaWasm });

// Browser / Web Worker
import { loadSculta } from "sculta-3d/edge";
const engine = await loadSculta(fetch("/sculta.wasm"));`;

export const SANDBOX_PYTHON = `import sys, zipfile
zipfile.ZipFile("/mnt/data/sculta-sandbox-linux-x86_64.zip").extractall("/tmp/sculta_kit")
sys.path.insert(0, "/tmp/sculta_kit")
import sculta

print(sculta.eval_pipe(
    "flange = box(4, 2, 0.4) | cut(cyl(0.5, 1))",
    out="/mnt/data/flange.glb",
    render="/mnt/data/flange.png",
))`;

export const PREVIEW_OVERLAY = `session.exportViewPngBytes({ view: "top", transparent: true, labels: false })`;

export const NATIVE_INSTALL_SH = `# Linux (x86_64/aarch64, static musl) and macOS (Apple Silicon/Intel) → ~/.local/bin
curl -fsSL https://raw.githubusercontent.com/wrong-nebula/sculta/main/scripts/install.sh | sh`;

export const NATIVE_INSTALL_PS1 = `# Windows x64 → %LOCALAPPDATA%\\sculta\\bin
irm https://raw.githubusercontent.com/wrong-nebula/sculta/main/scripts/install.ps1 | iex`;

/** 首屏脚本：与 src/data/pipeline.json 的最终形态一致。 */
export const HERO_SCRIPT = `units("mm")

plate = box(72, 42, 8) | bevel(vertical, 5, segs=3)
holder = plate
  | add(cyl(11, 20) | move(-18, 0, 8))
  | add(box(26, 6, 12) | move(6, 0, 8))
  | cut(cyl(5.5, 40) | move(-18, 0, 0))
  | cut(cyl(3.2, 20), at=[(22, -12, 0), (22, 12, 0)])
  | mat("studio_clay", color=(0.63, 0.6, 0.54), metallic=0.2, roughness=0.55)

section(holder, 4.0)`;

/** 通用转换器的典型调用。 */
export const CONVERT_EXAMPLES = `# 一次转换，同时产出网页、AR 与 CAD
sculta convert model.fbx -o web.glb,ar.usdz,cad.step

# 单位与轴向同时换算，并输出 ASCII STL
sculta convert --from-unit in --to-unit mm model.obj

# 2D 轮廓拉伸成水密实体，孔洞自动嵌套
sculta convert logo.svg --extrude 5 -o sign.3mf

# 3D 实体切出 z = 0 处的激光 / CNC 路径
sculta convert flange.step --section 0 -o cut.dxf`;

/** 声明式契约：失败即回滚，退出码 3。 */
export const CONTRACT_EXAMPLE = `units("mm")

base = box(60, 40, 8) | cut(cyl(6, 20))
pin = cyl(6, 24) | move(0, 0, 8)

assert grounded(base, z=0)
assert connected([base, pin])
assert clearance(base, pin) == 0
assert volume(pin) > 2000, "pin too light"`;

/** `sculta spec --topic stdlib` 暴露的机加工宏。 */
export const STDLIB_MACROS = [
  "cbore_hole",
  "heatset_boss",
  "snap_hook",
  "gusset",
  "pip_hinge_leaf",
  "living_hinge_cuts",
  "d_shaft",
  "oring_groove",
];
