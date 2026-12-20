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
      "args": ["-y", "-p", "sculta-3d", "sculta-mcp"]
    }
  }
}`;

export const CLI_COMMANDS = `sculta spec                                                # ~485-token language reference
sculta eval --strict --critique --out out.glb script.sculta # transactional eval + 0-tok clean critique
sculta inspect part.stl                                    # invariants + compiled CAD facts (planes, bores, wall thickness)
sculta lint --json script.sculta                            # Layer A geometric lint + contact graph
sculta render --out preview.png script.sculta               # 4-view studio PNG (~2.8 ms, zero GPU)
sculta draw --out blueprint.svg script.sculta               # dimensioned vector engineering blueprint`;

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
