# Sculta

**原生 ~1.7 MB / WASM ~0.8 MB 的纯 Rust 无头 3D 多面体建模引擎，专为 AI 智能体打造 —— 提供 CLI、WASM 与 MCP 服务器。**

<p align="center">
  <img src="https://raw.githubusercontent.com/wrong-nebula/sculta/main/assets/readme_hero.png" alt="Sculta —— 面向 AI 智能体的无头 Blender 纯 Rust 重写" width="100%" />
</p>

Sculta 用单个纯 Rust 二进制文件，取代了 AI 智能体在无头 Blender 里的 3D 网格建模、布尔运算与棚拍预览工作流 —— 用紧凑的声明式管道语言（`Sculta-Pipe`）、语义化边 / 面选择器、默认严格的流形 CSG 布尔、事务性快照，以及内置的零 GPU 棚拍渲染器，换掉 953 MB 的桌面级技术栈和脆弱的 `bpy` 脚本。

| 指标 | 原版无头 Blender 5.3（`bpy`） | **Sculta** | 提升 |
|---|---:|---:|---:|
| **冷启动求值 + GLB 导出** | 1,306.8 ms | **15.3 ms**（8 模型套件，批量法兰 `3.9 ms`） | **快 ~77×–89×** |
| **完成 token（12 模型平均）** | 294,661 总计 | **84,551 总计** | **少 3.49×**（最高 **15.5×**） |
| **通过率（12 模型 / 9 实验室）** | 79.1%（`bpy`） | **95.5% – 100%** | **+16.4 个百分点** |
| **二进制 / 安装体积** | 953 MB | **~1.7–1.8 MB** 原生（**~0.8–0.99 MB** WASM） | **小 ~530×** |
| **峰值内存 RSS** | 223 MB | **~6–14 MB**（macOS `6.1 MB` / Linux `13.5 MB`） | **少 ~16×–36×** |
| **MCP 工具 schema 预算** | — | **900 个 `o200k` token**（4 个工具，原生 = WASM） | 融合单轮 `eval+out[]` |

---

## 特性

- **声明式 `Sculta-Pipe` 语言：** 用管道把基本体与操作干净地串起来（`box | bevel | shell | cut`），配合语义选择器（`vertical`、`top_rim`、`bottom_rim`、`outer_rim`、`top`、`sides`）—— 不再需要脆弱的整数顶点索引。
- **快速且水密的纯 Rust 内核：** 双精度多面体网格内核（水密流形多边形 / 三角形）、BVH 局部化布尔（多孔图案自动分批并回退）、Link-Condition 共面网格简化、保环倒角、shell / solidify、折痕感知 Catmull-Clark 细分、`pipe`、`loft`（`segs` 8..128）、螺旋 `thread`、`sweep`、`text3d`，以及 `pattern_linear` / `pattern_radial`。
- **空间约束、特征查询与确定性工艺 lint：** 关系式摆放（`| on(base)`、`| align(axis, min|center|max, val)`）、BVH 加速的 3D `clearance(a, b)`、2D `section(part, z)` 环 / 面积查询、确定性的 `features(part)` 几何事实提取（平面、孔 / 凸台、对称性、`min` / `p01` / `med` 壁厚 —— 按零件惰性缓存，可通过 `sculta inspect <mesh>` 或 MCP `inspect(part=...)` 获取）、欧拉亏格（`g`）诊断，以及 `sculta lint` / `--critique` / MCP `inspect({ lint: true })`（零 ML 权重的工艺检查 + 成对装配接触图：`INTERSECTING`、`CONTACT`、`NEAR_GAP`、`DISJOINT`；干净构建时额外 token 为 0）。
- **零 GPU 渲染与蓝图：** 内置 4 视图（`quad`）或单视图（`front|back|right|left|top|iso`）棚拍 PNG 渲染器：无分支 SSAO-lite + 深度轮廓 + L1 流式纯 Rust Deflate 压缩（`~20–75 KB` PNG，约 2.8 ms），以及带尺寸标注的 1200×900 矢量 SVG 工程蓝图（`sculta draw`）。
- **几何导入、减面与导出：** 纯 Rust 的 `.glb`（glTF 2.0 Y-up 几何、节点变换与 PBR 因子 —— 见[一次 `.glb` 往返能保留什么](https://github.com/wrong-nebula/sculta/blob/main/docs/reference/language-and-formats.md#what-survives-a-glb-import--export-round-trip)）、`.obj`、`.stl` 导入器（`load("item.glb")`）、保拓扑 QEM 网格减面（`| decimate(0.5)`）、原生 `.glb`（PBR 因子 + 通过 `unwrap()` 生成的 LSCM UV）、解析式 B-Rep ISO 10303-21 `.step` AP214（提升 `PLANE`、`CYLINDRICAL_SURFACE`、`CONICAL_SURFACE`、`SPHERICAL_SURFACE` 与 `TOROIDAL_SURFACE`，并带精确的 `LINE` / `CIRCLE` / `ELLIPSE` / C¹ `B_SPLINE_CURVE` 边，已对照 OpenCASCADE 8.0 验证，对变形 / 导入网格自动回退为水密平面片）、`.3mf`、`.stl`、`.obj`、`.svg`、`.png`，以及仅导出的 `.blend`（通过可选的本地 Blender 桥接；见[格式矩阵](https://github.com/wrong-nebula/sculta/blob/main/docs/reference/language-and-formats.md#export-and-import-formats)）。用 `units("mm")`（或 `sculta eval --unit mm`；默认米）声明模型单位，`.3mf` / `.step` 会携带单位，`.glb` 则缩放为米。
- **可选无头服务器（`sculta-server`）：** 独立、可选的 HTTP/1.1 worker crate（`cargo build --release -p sculta-server`，紧凑静态二进制，`< 5 MB` 的 scratch [`Dockerfile`](https://github.com/wrong-nebula/sculta/blob/main/Dockerfile)），对核心 `sculta` CLI、`sculta-mcp` 或 `sculta-3d` npm / WASM 包零影响。

---

## 快速开始

### 方式一 —— npm 零安装（跨平台 WASM）

```bash
npx -y sculta-3d eval --strict --out flange.glb --render flange.png --draw flange.svg <<'EOF'
flange = box(4, 2, 0.4)
  | mat("brushed_steel", color=(0.55, 0.68, 0.85), metallic=0.9, roughness=0.25)
  | cut(cyl(0.5, 1))
  | cut(cyl(0.25, 1), at=[(-1.4,-0.5,0), (-1.4,0.5,0), (1.4,-0.5,0), (1.4,0.5,0)])
section(flange, 0.0)
EOF
```

### 方式二 —— 构建原生 Rust 二进制（~1.7–1.8 MB）

```bash
git clone https://github.com/wrong-nebula/sculta.git
cd sculta
cargo build --release
./target/release/sculta eval --strict --out flange.glb --render flange.png --draw flange.svg <<'EOF'
flange = box(4, 2, 0.4)
  | mat("brushed_steel", color=(0.55, 0.68, 0.85), metallic=0.9, roughness=0.25)
  | cut(cyl(0.5, 1))
  | cut(cyl(0.25, 1), at=[(-1.4,-0.5,0), (-1.4,0.5,0), (1.4,-0.5,0), (1.4,0.5,0)])
section(flange, 0.0)
EOF
```

<p align="center">
  <img src="https://raw.githubusercontent.com/wrong-nebula/sculta/main/assets/readme_quad_views.png" alt="内置的纯 Rust 4 视图棚拍渲染" width="100%" />
</p>

---

## 面向 AI 智能体

Sculta 面向 AI 智能体设计，可通过 **MCP**、**CLI**、**Agent Skills** 或 **GBNF 受限解码**直接接入：

- **让你的编码 Agent 自己完成安装：** 把下面这段粘贴到 Claude Code、Codex、Cursor 或 Antigravity：
  ```text
  Run `curl -fsSL https://raw.githubusercontent.com/wrong-nebula/sculta/main/docs/agent-setup.md`, read all of it, and set up Sculta for me.
  ```
- **Agent 安装手册：** [`docs/agent-setup.md`](https://github.com/wrong-nebula/sculta/blob/main/docs/agent-setup.md)
- **LLM Agent Skill：** [`SKILL.md`](https://github.com/wrong-nebula/sculta/blob/main/SKILL.md)
- **机器可读索引：** [`llms.txt`](https://github.com/wrong-nebula/sculta/blob/main/llms.txt)
- **完整 Agent 集成指南：** [`AGENTS.md`](https://github.com/wrong-nebula/sculta/blob/main/AGENTS.md)
- **导出装配体：** [用一个 GLB 保留两个命名零件（CLI 或 MCP）](https://github.com/wrong-nebula/sculta/blob/main/AGENTS.md#export-two-named-parts-in-one-glb)。
- **受限解码语法：** [`grammar/sculta_pipe.gbnf`](https://github.com/wrong-nebula/sculta/blob/main/grammar/sculta_pipe.gbnf)（`sculta spec --gbnf`）

### 跨引擎目标规划器

用单个 Sculta 生产者完成 CAD 导出，或者把它的网格直接交给渲染器。当目标需要时，条件化与动画也可用。目标规划器从请求的输出反向推导，选择生产者并复用共享的前置步骤；刚性装配只是其中一种可选配方。[目标规划器指南](https://github.com/wrong-nebula/sculta/blob/main/examples/goal-planner/README.md)

可用引擎包括：Sculta（几何与 CAD 导出）、[Hullyeah](https://github.com/wrong-nebula/hullyeah)（网格条件化与碰撞凸包）、[BoneDry](https://github.com/wrong-nebula/bonedry)（绑定与动画）、[Jolteon](https://github.com/wrong-nebula/jolteon)（灯光与渲染），以及 [RootCause](https://github.com/wrong-nebula/sculta/blob/main/examples/goal-planner/README.md#rootcause-environments)（可选的世界生成）。

### MCP 服务器配置（`sculta-mcp` / `npx -p sculta-3d sculta-mcp`）

把 Sculta 的 MCP 服务器（4 个工具：`eval`、`inspect`、`tx`、`export` —— 合计 **900 个 `o200k` token**，支持融合的 `eval(out=[])`、批量 `export(paths=[])`、命名 `view`、`inspect(part/lint)`、增量优先的 `observe()`、过期同步 `sync:`，以及可选的 `--log` JSONL 会话日志，跨原生与 WASM）加入任意 MCP 客户端：

```json
{
  "mcpServers": {
    "sculta": {
      "command": "npx",
      "args": ["-y", "-p", "sculta-3d", "sculta-mcp"]
    }
  }
}
```

或者从任何能执行 shell 的 Agent 直接调用：

```bash
sculta spec                                                # ~485-token language reference
sculta eval --strict --critique --out out.glb script.sculta # transactional eval + 0-tok clean critique
sculta inspect part.stl                                    # invariants + compiled CAD facts (planes, bores, wall thickness)
sculta lint --json script.sculta                            # Layer A geometric lint + contact graph
sculta render --out preview.png script.sculta               # 4-view studio PNG (~2.8 ms, zero GPU)
sculta draw --out blueprint.svg script.sculta               # dimensioned vector engineering blueprint
```

当布尔结果依赖移动工具体（tool）才能得到时，严格求值会以 `SCULTA_BOOLEAN_APPROXIMATE` 回滚。CLI 默认使用严格模式，遇到这种情况会以退出码 3 结束，并且不写入任何输出。

使用 `--no-strict` 或 `strict: false` 的会话可以查看结果。警告会报告模型单位下测得的工具体顶点最大位移；实际输出误差可能更大。可检查 eval 或 lint JSON 中的 `boolean_approximate`，或 GLB 中的 `asset.extras.boolean_approximate`。该标记覆盖整个场景，包括导出未受影响的零件。若要恢复严格求值与导出，请撤销被移动的操作、恢复干净的检查点，或重置场景。

HTTP 二进制响应以及 JavaScript 一次性辅助函数 `exportMesh`、`renderPng` 与 `drawSvg`，即使在宽松（permissive）模式下也会拒绝已知存在近似的输出。请求 HTTP 时使用 `format=json` 可读取该警告；在 JavaScript 中，调用 `session.exportBytes(...)` 或 `session.exportSceneBytes(...)` 之前，先检查 `session.eval(code, { strict: false })` 返回的观察结果。

---

## npm 包（`sculta-3d`）

[![npm version](https://img.shields.io/npm/v/sculta-3d?color=7ae08c&label=npm%20sculta-3d)](https://www.npmjs.com/package/sculta-3d)

在 macOS、Linux、Windows 或 JavaScript / TypeScript 中，直接从 npm 安装或运行 Sculta 的零依赖 WebAssembly 引擎（[**npmjs.com/package/sculta-3d**](https://www.npmjs.com/package/sculta-3d)）：

```bash
npm install sculta-3d          # JS/TS ESM + WASM library + CLI + MCP server
npx -y sculta-3d eval --strict --out part.glb script.sculta
npx -y -p sculta-3d sculta-mcp  # stdio MCP server
```

```js
import { evalPipe, exportMesh, renderPng } from "sculta-3d";

const obs = await evalPipe(`flange = box(4, 2, 0.4) | cut(cyl(0.5, 1))`, { strict: true });
const glb = await exportMesh(`flange = box(4, 2, 0.4) | cut(cyl(0.5, 1))`, "glb");
const png = await renderPng(`flange = box(4, 2, 0.4) | cut(cyl(0.5, 1))`, 512);
```

要把预览叠加到另一张图片上，可使用 `session.exportViewPngBytes({ view: "top", transparent: true, labels: false })`。`transparent` 会写出 RGBA PNG；把 `labels` 设为 `false` 会居中显示模型并去掉视图名称与四宫格分隔线。两个选项互相独立，可用于单个零件或整个场景（`scene: true`）。

### 原生二进制（Linux、macOS、Windows）

从 v0.4.7 开始，安装脚本会校验压缩包的 SHA-256 校验和，并在不依赖 Rust 或 Node 的情况下安装 `sculta` 与 `sculta-mcp`。

```bash
# Linux（x86_64 / aarch64，静态 musl）与 macOS（Apple Silicon / Intel）→ ~/.local/bin
curl -fsSL https://raw.githubusercontent.com/wrong-nebula/sculta/main/scripts/install.sh | sh
```

```powershell
# Windows x64 → %LOCALAPPDATA%\sculta\bin
irm https://raw.githubusercontent.com/wrong-nebula/sculta/main/scripts/install.ps1 | iex
```

也可以直接从 [Releases](https://github.com/wrong-nebula/sculta/releases/latest) 下载压缩包：`sculta-linux-{x86_64,aarch64}-musl.tar.gz`、`sculta-macos-{aarch64,x86_64}.tar.gz`、`sculta-windows-x86_64.zip`（以及对应的 `sculta-server-*` 压缩包）。

---

## Sculta 能跑在哪（边缘、云、Agent VM 与隔离沙箱）

因为 `wasm/sculta.wasm` 是一个 **~0.8 MB 的零导入 WebAssembly 模块**（零 WASI、零顶层 `node:*` 导入），而静态 Linux 构建是 **~1.3 MB 的 LTO `musl` 二进制**（无 GPU、~6–14 MB 内存），所以 Sculta 几乎可以在任何地方运行：

| 环境 | 供应商 / 运行时 | 运行方式 |
|---|---|---|
| **边缘与浏览器** | Cloudflare Workers、Vercel Edge、Netlify Edge、Deno Deploy、Supabase Edge Functions、Fastly Compute、Chrome / Safari / Firefox | Cloudflare Workers 上零样板（`workerd` 自动导入 `sculta.wasm`）；其余环境使用 `sculta-3d/edge` + `sculta-3d/sculta.wasm`（或 `fetch()`） |
| **Serverless 与容器** | AWS Lambda（`x86_64` 与 Graviton `aarch64`）、ECS / Fargate、App Runner、Cloudflare Containers、Google Cloud Run、Fly.io、Azure、Railway、Render | Node 运行时上 `npm install sculta-3d`、静态 `musl` 二进制，或 `< 5 MB` 的 `FROM scratch` [`Dockerfile`](https://github.com/wrong-nebula/sculta/blob/main/Dockerfile)（`sculta-server`） |
| **Agent VM 与 Notebook** | `boat.dev`、Modal、E2B、Daytona、Google Colab、Kaggle、Codespaces、Gitpod | `npx -y sculta-3d`、`cargo build --release`，或静态 Linux 二进制 |
| **无网络沙箱** | ChatGPT VM（Code Interpreter / 自定义 GPT）、隔离网络的 AWS Lambda 与容器 | 从 GitHub Releases 上传 `sculta-sandbox-linux-x86_64.zip`（静态 `sculta` + 零依赖 [`sandbox/sculta.py`](https://github.com/wrong-nebula/sculta/blob/main/sandbox/sculta.py) + `SKILL.md`） |

### Cloudflare Workers / Edge / 浏览器

`sculta-3d` 没有顶层 `node:*` 导入。在 Cloudflare Workers 上，`workerd` 导出条件会自动选中 [`lib/workerd.mjs`](https://github.com/wrong-nebula/sculta/blob/main/lib/workerd.mjs)（它静态导入 `../wasm/sculta.wasm`，以配合 Wrangler 内置的 `CompiledWasm` 规则，并在 isolate 发生 trap 时自动恢复缓存的 WASM 实例）：

```js
// Cloudflare Worker (zero boilerplate, no nodejs_compat required)
import { exportMesh } from "sculta-3d";

export default {
  async fetch(req) {
    const glb = await exportMesh(await req.text(), "glb", { strict: true });
    return new Response(glb, { headers: { "content-type": "model/gltf-binary" } });
  },
};
```

```js
// Vercel Edge / Netlify Edge / Fastly (import ends in .wasm to match bundler rules)
import scultaWasm from "sculta-3d/sculta.wasm";
import { exportMesh } from "sculta-3d";
const glb = await exportMesh("a = box(1, 1, 1)", "glb", { wasm: scultaWasm });

// Browser / Web Worker
import { loadSculta } from "sculta-3d/edge";
const engine = await loadSculta(fetch("/sculta.wasm"));
```

### 无网络沙箱（ChatGPT VM 与 AWS Lambda Python）

GitHub Releases 提供静态的 `x86_64-unknown-linux-musl` 与 `aarch64-unknown-linux-musl` 二进制（`sculta` CLI、`sculta-mcp` 与 `sculta-server`），以及单文件离线套件（`sculta-sandbox-linux-x86_64.zip`，内含 `sculta`、[`sandbox/sculta.py`](https://github.com/wrong-nebula/sculta/blob/main/sandbox/sculta.py) 与 `SKILL.md`）。当挂载在 `noexec` 卷上时（例如 ChatGPT VM 的 `/mnt/data`），`sandbox/sculta.py` 会自动把二进制复制到 `/tmp/sculta` 并 `chmod +x`：

```python
import sys, zipfile
zipfile.ZipFile("/mnt/data/sculta-sandbox-linux-x86_64.zip").extractall("/tmp/sculta_kit")
sys.path.insert(0, "/tmp/sculta_kit")
import sculta

print(sculta.eval_pipe(
    "flange = box(4, 2, 0.4) | cut(cyl(0.5, 1))",
    out="/mnt/data/flange.glb",
    render="/mnt/data/flange.png",
))
```

---

## 文档

从 [**文档中心（`docs/README.md`）**](https://github.com/wrong-nebula/sculta/blob/main/docs/README.md) 开始，或者直接跳到某篇指南：

| 目标 | 指南 |
|---|---|
| 一步步构建你的第一个水密 3D 零件 | [教程：构建你的第一个水密 3D 零件](https://github.com/wrong-nebula/sculta/blob/main/docs/tutorials/first-part.md) |
| 接入 Claude Code、Cursor、Codex、ChatGPT VM 或本地 LLM | [如何接入 AI 智能体（MCP、CLI、GBNF 与沙箱）](https://github.com/wrong-nebula/sculta/blob/main/docs/how-to/connect-ai-agents.md) |
| 在 Node.js、Cloudflare Workers、Edge 或浏览器中嵌入 `sculta-3d` | [如何在 JS、Edge 与浏览器中嵌入 sculta-3d](https://github.com/wrong-nebula/sculta/blob/main/docs/how-to/embed-wasm-js.md) |
| 部署 `sculta-server`、Docker、AWS Lambda 或离线沙箱 | [如何部署 Sculta（HTTP、Docker、云与沙箱）](https://github.com/wrong-nebula/sculta/blob/main/docs/how-to/deploy-http-server.md) |
| 用 `mm` / `in` 建模，或修复与减面已有网格 | [如何使用单位并处理已有网格](https://github.com/wrong-nebula/sculta/blob/main/docs/how-to/units-and-mesh-processing.md) |
| CLI 参数、退出码，以及原生与 WASM 的一致性 | [参考：CLI（`sculta` 与 `sculta-3d`）](https://github.com/wrong-nebula/sculta/blob/main/docs/reference/cli.md) |
| `Sculta-Pipe`、`Sculta-DSL`、单位与格式矩阵 | [参考：语言、单位与格式](https://github.com/wrong-nebula/sculta/blob/main/docs/reference/language-and-formats.md) |
| MCP schema、JS / TS / Edge API，以及 HTTP 端点与限制 | [参考：MCP、JS / TS / Edge 与 HTTP API](https://github.com/wrong-nebula/sculta/blob/main/docs/reference/apis.md) |
| 设计动机、6 crate 工作区与事务性内核 | [Sculta 为何存在](https://github.com/wrong-nebula/sculta/blob/main/docs/explanation/why-sculta.md) · [架构](https://github.com/wrong-nebula/sculta/blob/main/docs/explanation/architecture.md) |

---

## 基准测试

所有模型都在原版无头 **Blender 5.3.0（`bpy`）** 与 **Sculta（`Sculta-Pipe`）** 之间做正面对比，覆盖 6 个跨类别的精确尺寸任务（`flange_plate`、`pipe_tee`、`beveled_enclosure`、`hex_nut`、`subdiv_mug`、`pedestal_bowl`），并用 `trimesh` + `scipy` 独立验证（Chamfer 距离、Hausdorff-99、广义绕数体积 IoU、水密 / 0 非流形检查，以及 16 层平面可切片性）。

<p align="center">
  <img src="https://raw.githubusercontent.com/wrong-nebula/sculta/main/assets/readme_benchmarks.png" alt="12 模型基准结果：Sculta 对比原版 Blender 5.3" width="100%" />
</p>

### 1. 跨实验室结果 —— 9 个实验室、12 个模型（`low` 推理档）

| 模型 | `bpy` 通过（P@1 / P@3） | **Sculta 通过（P@1 / P@3）** | `bpy` token（API / 完成） | **Sculta token（API / 完成）** | `bpy` 平均 IoU | **Sculta 平均 IoU** | 完成 token 降幅 |
|---|---:|---:|---:|---:|---:|---:|---:|
| `anthropic/claude-opus-5.5` | 4/6 · 6/6 | **6/6 · 6/6** | 15,139 / 9,333 | **6,140 / 731** | 0.973 | **0.980** | **12.77×** |
| `anthropic/claude-haiku-5.5` | 4/6 · 5/6 | **3/6 · 6/6**\* | 36,296 / 25,815 | **18,159 / 8,474** | 0.807 | **0.978** | **3.05×** |
| `google/gemini-4-neon` | 4/6 · 6/6 | **5/6 · 6/6** | 28,447 / 20,867 | **12,938 / 7,388** | 0.970 | **0.974** | **2.82×** |
| `google/gemini-4-hydrogen` | 3/6 · 5/6 | **5/6 · 6/6** | 27,794 / 18,297 | **10,157 / 5,020** | 0.818 | **0.989** | **3.64×** |
| `openai/gpt-6.2-astra` | 4/6 · 6/6 | **4/6 · 6/6** | 9,914 / 5,787 | **6,798 / 950** | 0.970 | **0.978** | **6.09×** |
| `openai/gpt-6.2-sol` | 4/6 · 6/6 | **4/6 · 6/6** | 10,333 / 6,239 | **7,126 / 1,243** | 0.968 | **0.972** | **5.02×** |
| `qwen/qwen4-max` | 2/6 · 4/6 | **4/6 · 6/6** | 43,265 / 36,827 | **19,161 / 12,133** | 0.651 | **0.965** | **3.04×** |
| `z-ai/glm-5.4` | 5/6 · 6/6 | **3/6 · 6/6** | 9,380 / 6,151 | **11,632 / 2,696** | 0.960 | **0.985** | **2.28×** |
| `x-ai/grok-4.7` | 5/6 · 6/6 | **4/6 · 6/6** | 88,001 / 76,397 | **30,024 / 14,558** | 0.966 | **0.972** | **5.25×** |
| `deepseek/deepseek-v4.1-flash` | 1/6 · 1/6 | **3/6 · 4/6** | 61,812 / 56,599 | **37,825 / 29,120** | 0.167 | **0.661** | **1.94×** |
| `tencent/hy4-flash`（`none`） | 1/6 · 1/6 | **3/6 · 5/6** | 52,799 / 22,079 | **10,497 / 1,574** | 0.159 | **0.924** | **14.03×** |
| `mistralai/mistral-large-4-0`† | 0/1 · 1/1 | **1/1 · 1/1** | 12,666 / 10,270 | **1,331 / 664** | 1.000 | **1.000** | **15.47×** |
| **合计（67 组配对试验）** | **55.2% · 79.1%** | **67.2% · 95.5%** | **395,846 / 294,661** | **171,788 / 84,551** | **0.768** | **0.944** | **3.49×** |

*\*在后续 v0.2+ 的保环倒角修复之后，`claude-haiku-5.5` 提升到 **6/6（100%）Pass@1**（10,920 API token），所有 4 个复测模型均达到 **24/24（100%）Pass@2**（平均 IoU `0.980`）。*  
*†完成 1 组配对任务（`flange_plate`：1 次 Sculta 对 3 轮 `bpy`）之后，上游供应商返回 HTTP 400。*

### 2. 推理强度伸缩（`claude-haiku-5.5`、`gpt-6.2-sol`、`gemini-4-hydrogen`、`qwen4-max`）

| 推理档位 | 配对任务 | `bpy` Pass@3 | **Sculta Pass@3** | `bpy` API / 成本 | **Sculta API / 成本** | `bpy` IoU | **Sculta IoU** | 成本降幅 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **`none`** | 12 | 83.3% | **91.7%** | 53,812 / \$0.100 | **22,453 / \$0.012** | 0.792 | **0.925** | **8.57×** |
| **`low`** | 24 | 83.3% | **100.0%** | 117,688 / \$0.402 | **54,603 / \$0.132** | 0.811 | **0.976** | **3.05×** |
| **`medium`** | 24 | 83.3% | **100.0%** | 178,275 / \$0.693 | **56,488 / \$0.202** | 0.834 | **0.975** | **3.44×** |
| **`high`** | 24 | 83.3% | **95.8%** | 269,423 / \$1.285 | **80,107 / \$0.326** | 0.864 | **0.941** | **3.95×** |

### 3. 完整 12 任务套件汇总（4 个模型家族，144 次试验）

| 指标 | 原版 Blender 5.3（`bpy`） | **Sculta（`Sculta-Pipe`）** | 收益 |
|---|---:|---:|---:|
| **Pass@1 / Pass@3** | 68.8% / 85.4% | **81.2% / 97.9%** | **+12.5 个百分点** |
| **代码 token 中位数（`o200k`）** | 644 | **115** | **短 5.60×** |
| **平均体积 IoU** | 0.8421 | **0.9814** | **+0.1393** |
| **全部 12 个标准网格（构建 + `.glb`）** | ~15,600 ms | **合计 61.2 ms（`5.1 ms/mesh`）** | **12/12 `WT=ok NM=0`** |
| **模糊测试与确定性** | — | **11,000 次操作 `2.46 s`（`0.22 ms/op`）** | **0 panic · 0 NaN · 字节级一致的 `.glb`** |

### 4. Agent 工作流与 100 场景多样压力矩阵（原生 + WASM + `trimesh`）

在 **100 个多样化的 3D 模型与装配体**上验证，覆盖 `um` / `mm` / `cm` / `in` / `m` / `ft` 尺度、1–30 个零件、7 种导出格式与 7 种渲染视图（[`bench/stress_matrix_100.py`](https://github.com/wrong-nebula/sculta/blob/main/bench/stress_matrix_100.py)）：

| 指标 | 基线（`main`） | **优化后** | 收益 |
|---|---:|---:|---:|
| **通过与跨指令集一致性（原生 = WASM = `trimesh`）** | — | **100 / 100 PASS** | `0` 失败，`WT=ok NM=0` |
| **MCP 工具轮次中位数（100 个场景）** | 6.0 | **1.0** | **少 5.0×**（融合 `eval(out=[])`） |
| **MCP 响应 token 总量（100 个场景）** | 172,711 | **82,510** | **-52.2%** |
| **大型场景（`>=10` 个零件，token 中位数）** | 5,531 | **1,922** | **-64.9%** |
| **增量编辑（增量优先 `observe()`，中位数）** | 609 tok | **166 tok** | **-77.8%** |
| **单零件 `inspect(part=...)`（中位数）** | 637 tok | **110 tok** | **-82.4%** |
| **8 模型 CSG 内核套件（`perf_bench`，5 次中位数）** | 24.11 ms | **15.25 ms** | **快 1.58×**（`subdiv_mug` **2.45×**） |
| **512×512 4 视图棚拍渲染（`render_512px`）** | 4.67 ms | **2.81 ms** | **快 1.66×**（`-39.8%`） |
| **Layer A `sculta lint`（28 模型 Track D 套件）** | — | **0% 误报 · 100% 召回** | 干净 `--critique` 额外 **0 token** |

完整日志与方法：[`docs/EXTENDED_BENCHMARK_REPORT.md`](https://github.com/wrong-nebula/sculta/blob/main/docs/EXTENDED_BENCHMARK_REPORT.md) · [`docs/VERIFICATION_REPORT.md`](https://github.com/wrong-nebula/sculta/blob/main/docs/VERIFICATION_REPORT.md) · [`bench/results/stress_matrix_100.json`](https://github.com/wrong-nebula/sculta/blob/main/bench/results/stress_matrix_100.json)。

---

## 贡献与路线图

**Sculta 仅通过 [GitHub Issues](https://github.com/wrong-nebula/sculta/issues) 接受贡献。** 欢迎提交 bug 报告、可复现示例、功能请求与设计提案。Pull Request 已禁用，改动由维护者实现。

- **贡献者指南：** [`CONTRIBUTING.md`](https://github.com/wrong-nebula/sculta/blob/main/CONTRIBUTING.md) —— 一条 issue 应包含哪些内容、如何构建与测试 Sculta，以及指导开发的各项约束。
- **公开路线图：** [`ROADMAP.md`](https://github.com/wrong-nebula/sculta/blob/main/ROADMAP.md) —— 当前已可用的能力、计划中的核心改进、可选的零膨胀插件，以及配套应用边界。
- **蓝图与 RFC：** [`contribute/`](https://github.com/wrong-nebula/sculta/blob/main/contribute/README.md) —— [`sculta-print`](https://github.com/wrong-nebula/sculta/blob/main/contribute/sculta-print.md)（3D 打印 DFM 与多色 `.3mf`）、[`sculta-ue`](https://github.com/wrong-nebula/sculta/blob/main/contribute/sculta-ue.md)（UE5 / OpenUSD）、[`craftsmanship`](https://github.com/wrong-nebula/sculta/blob/main/contribute/craftsmanship.md) 与 [`retopo`](https://github.com/wrong-nebula/sculta/blob/main/contribute/retopo.md) 的详细规格。

---

## 许可

GNU General Public License v3.0 或更高版本（`GPL-3.0-or-later`）—— 见 [`LICENSE`](https://github.com/wrong-nebula/sculta/blob/main/LICENSE)。
