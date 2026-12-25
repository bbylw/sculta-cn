# Sculta

**面向 AI 智能体的紧凑纯 Rust 无头 3D 多面体建模引擎 —— 原生 CLI、~2.96 MB WASM 与 4 工具 MCP 服务器。**

<p align="center">
  <img src="assets/readme-hero.png" alt="支架零件的剖面诊断渲染" width="72%" />
</p>

Sculta 用一个纯 Rust 二进制替掉无头 Blender 的建模、布尔与棚拍预览流程：以紧凑的声明式管道语言（`Sculta-Pipe`）、语义化的边面选择器、默认严格的水密 CSG 布尔、事务性快照与零 GPU 棚拍渲染器，取代 953 MB 的桌面栈与脆弱的 `bpy` 脚本。

| 指标 | 原版无头 Blender 5.3（`bpy`） | **Sculta** | 提升 |
|---|---:|---:|---:|
| **冷启动求值 + GLB 导出** | 1,306.8 ms | **15.3 ms**（8 模型套件，批量法兰 `3.9 ms`） | **~77×–89× 更快** |
| **完成 token（12 模型平均）** | 294,661 | **84,551** | **少 3.49×**（最高 **15.5×**） |
| **通过率（12 模型 / 9 实验室）** | 79.1%（`bpy`） | **95.5% – 100%** | **+16.4 个百分点** |
| **二进制 / 安装体积** | 953 MB | **~5.7–7.2 MB** 原生（**2.96 MB** `wasm-opt -Oz` WASM） | **小 ~130×–320×** |
| **峰值内存 RSS** | 223 MB | **~6–14 MB**（macOS `6.1 MB` / Linux `13.5 MB`） | **省 ~16×–36×** |
| **MCP 工具 schema 预算** | — | **4 个工具 / 3,842 B**（~1,265 个 `o200k` token，原生 = WASM） | 融合式单轮 `eval+out[]` |

---

## 能力

- **声明式 `Sculta-Pipe` 语言：** 用管道串起基本体与操作（`box | bevel | shell | cut`），用语义选择器（`vertical`、`top_rim`、`bottom_rim`、`outer_rim`、`top`、`sides`）指认边面，并支持比较、条件表达式、带过滤的推导式、`deform` 剪切、变换提示以及编译后的宏 / 表达式快速路径 —— 完全不依赖脆弱的整数顶点索引。
- **快速、水密的纯 Rust 内核：** 双精度多面体网格内核（水密流形多边形与三角形）、BVH4 加速的局部化布尔（可复用的分割缓冲、紧凑三角形焊接、经过认证的操作数不变量，多孔图案自动分批并回退）、**2D 参数草图基元与平面布尔**（`rect2d`、`circle2d`、`ellipse2d`、`slot2d`、`regpoly2d`、`fillet2d`、`chamfer2d`、`offset2d`、`union2d`、`cut2d`、`intersect2d` → `extrude2d`）、**C¹ 平滑 SDF 布尔融合**（`smooth_add`、`smooth_cut`、`smooth_intersect`，任意布尔都能加圆角，并保证 `WT=ok NM=0 B=0` 与材质保留）、**拓扑保持的网格修补**（`| repair()` 与 `sculta convert --repair`：焊接、拆 T 型接点、剪非流形、修绕向、封洞，同时不破坏 CAD 硬边）、Link-Condition 共面网格简化、保环倒角、shell / solidify、折痕感知 Catmull-Clark 细分、`pipe`、`loft`（`segs` 8..128）、螺旋 `thread`、`sweep`、`text3d`，以及 `pattern_linear` / `pattern_radial`。
- **声明式 `assert` 空间与运动学契约、特征查询与确定性 lint：** 关系式摆放（`| on(base)`、`| align(axis, min|center|max, val)`）、内联 **`assert <expr> [, "msg"]`** 契约（`== != < <= > >=`，失败自动回滚并给出精确差值，CLI 退出码 `3`）、BVH 加速的 3D `clearance(a, b)`、无状态运动扫掠（**`swing_clear`**、**`slide_clear`**）、**`grounded(part, z=0)`**、**`connected([part])`**、2D `section(part, z)` / `section_loops` / `section_area`、`volume` / `size_x/y/z`、确定性的 `features(part)` 几何事实提取（平面、孔与凸台、对称性、`min`/`p01`/`med` 壁厚，按零件惰性缓存，可通过 `sculta inspect <mesh>` 或 MCP `inspect(part=...)` 获取）、Euler genus（`g`）诊断，以及 `sculta lint` / `--critique` / MCP `inspect({ lint: true })`（零 ML 权重的工艺检查 + 装配接触图：`INTERSECTING`、`CONTACT`、`NEAR_GAP`、`DISJOINT`；干净构建时产生 0 个额外 token）。
- **零 GPU 渲染与蓝图：** 内置 4 视图（`quad`）或单视图（`front|back|right|left|top|iso`）棚拍 PNG 渲染器，带增量场景 / 预览失效、缓存的逐零件法线 / 拓扑 / 绘制命令、快速 64 位整数三角形光栅化（带精确 128 位回退）、跨度级着色与提前深度剔除、无分支 SSAO-lite + 深度轮廓、快速固定 Huffman 纯 Rust PNG 压缩（Apple Silicon 上 `1024px` 四视图预览约 4.9 ms）、可选的原生 `fastlibjpeg` 预览（`--features jpeg`）、**诊断渲染模式**（`--mode shaded|section|wire|scale`：中面斜线剖切、哑光陶土线框叠加、正交标尺刻度与比例条），以及带尺寸标注的 1200×900 矢量 SVG 与 PDF 工程蓝图（`sculta draw`）。
- **通用 3D 与 2D↔3D 格式转换器、导入与导出：** 纯 Rust、零新增依赖，覆盖 **20 种格式**：`.glb`、`.gltf`（内嵌 data URI 与外部 `.bin`）、`.obj`（多零件 `o`/`g`）、`.stl`（二进制与 ASCII）、`.3mf`（OPC ZIP，Store 与 DEFLATE、`model/@unit`、组件、变换与材质）、`.ply`（ASCII、二进制 LE/BE 与颜色）、`.off`（`OFF`/`COFF`/`NOFF`/`4OFF`）、`.usda`（OpenUSD ASCII，含 Xform 层级与 `metersPerUnit`）、`.usdz`（Apple AR / Quick Look，64 字节对齐的非压缩 ZIP）、`.dae`（Collada 1.4/1.5）、`.amf`（纯 XML 与 ZIP）、`.x3d`、`.wrl`（VRML 2.0/97）、`.fbx`（纯 Rust 二进制 v7100–v7700+ 与 ASCII 导入器；`.fbx` 导出与 `.blend` 导入可选走本地 Blender 桥接）、`.vox`（MagicaVoxel v150 导入，`--voxel-res` 体素化导出）、`.dxf` 与 `.svg`（2D 轮廓经 `--extrude` 拉伸成水密 3D 实体并自动嵌套孔洞，3D 经 `--section` 切成 2D 剖面路径，另支持 3D `.dxf` 的 `3DFACE` 与正交 `.svg` 蓝图）、`.sculta` 脚本作为转换输入、`.step`/`.stp`（内核内置解析式 B-Rep AP214 导出，STEP 导入与转换走 `sculta-cad convert`）、`.png` 棚拍预览，以及通过本地 Blender 桥接的 `.blend`。包含自动单位换算（`--from-unit`/`--to-unit`）、Y-up ↔ Z-up 轴向转换（`--from-up`/`--to-up`）、`--ascii` STL/PLY 输出、节点原点与平滑默认值、多零件保留（`--merge` 可合并）与拓扑保持的 QEM 减面（`| decimate(0.5)`）。用 `units("mm")`（或 `sculta eval --unit mm`，默认米）声明模型单位，带单位的格式会自动携带。
- **可选无头服务器（`sculta-server`）：** 独立、按需启用的 HTTP/1.1 worker crate（`cargo build --release -p sculta-server`，紧凑静态二进制，`< 5 MB` 的 `FROM scratch` `Dockerfile`），对核心 `sculta` CLI、`sculta-mcp` 与 `sculta` 的 npm/WASM 包零影响。

---

## 快速开始

### 方式一 —— 通过 npm 零安装（跨平台 WASM）

```bash
npx -y sculta-3d eval --strict --out flange.glb --render flange.png --draw flange.svg <<'PIPE'
flange = box(4, 2, 0.4)
  | mat("brushed_steel", color=(0.55, 0.68, 0.85), metallic=0.9, roughness=0.25)
  | cut(cyl(0.5, 1))
  | cut(cyl(0.25, 1), at=[(-1.4,-0.5,0), (-1.4,0.5,0), (1.4,-0.5,0), (1.4,0.5,0)])
section(flange, 0.0)
PIPE
```

### 方式二 —— 构建原生 Rust 二进制

需要 Rust 1.82+（用 `mise` 时先运行 `mise trust && mise install`）：

```bash
git clone https://github.com/wrong-nebula/sculta.git
cd sculta
cargo build --release
./target/release/sculta eval --strict --out flange.glb --render flange.png --draw flange.svg <<'PIPE'
flange = box(4, 2, 0.4)
  | mat("brushed_steel", color=(0.55, 0.68, 0.85), metallic=0.9, roughness=0.25)
  | cut(cyl(0.5, 1))
  | cut(cyl(0.25, 1), at=[(-1.4,-0.5,0), (-1.4,0.5,0), (1.4,-0.5,0), (1.4,0.5,0)])
section(flange, 0.0)
PIPE
```

<p align="center">
  <img src="assets/readme-quad-views.png" alt="内置纯 Rust 4 视图棚拍渲染" width="100%" />
</p>

---

### 可选的原生 JPEG 预览

需要更小的着色预览时，可在 macOS 或 Linux（ARM64 或 x86-64）上带 C11 编译器构建 CLI 与 MCP 服务器。构建使用内置的 [fastlibjpeg 源码](crates/sculta-core/vendor/fastlibjpeg/README.md)。

```bash
cargo build --locked --release --features jpeg -p sculta-cli -p sculta-mcp
echo 'part = sphere(1)' | ./target/release/sculta render --out preview.jpg --view iso
```

在 CLI 预览路径、MCP `eval.out` 或 MCP `export` 里使用 `.jpg` 或 `.jpeg`。MCP 会把同样的字节以内联 `image/jpeg` 返回。JPEG 使用质量 85 与 4:2:0 色度抽样；需要无损边缘与标注时请选 `.png`。默认构建与 WebAssembly 保持现有的 PNG 渲染器。

## 面向 AI 智能体

Sculta 为智能体直接接入而设计，支持 **MCP**、**CLI**、**Agent Skills** 与 **GBNF 受限解码**四条路径：

- **让编码 Agent 自己完成安装：** 粘贴到 Claude Code、Codex、Cursor 或 Antigravity：

  ```text
  Run `curl -fsSL https://raw.githubusercontent.com/wrong-nebula/sculta/main/docs/agent-setup.md`, read all of it, and set up Sculta for me.
  ```

- **Agent 安装手册：** [`docs/agent-setup.md`](docs/agent-setup.md)
- **LLM Agent Skill：** [`skills/sculta/SKILL.md`](skills/sculta/SKILL.md)（`npx skills add wrong-nebula/sculta`）
- **机器可读索引：** [`llms.txt`](llms.txt)
- **完整 Agent 集成指南：** [`AGENTS.md`](AGENTS.md)
- **导出装配体：** [用 CLI 或 MCP 在一个 GLB 中保留两个命名零件](AGENTS.md#export-two-named-parts-in-one-glb)
- **受限解码语法：** [`grammar/sculta_pipe.gbnf`](grammar/sculta_pipe.gbnf)（`sculta spec --gbnf`）

### 跨引擎目标规划器

CAD 导出可以只用一个 Sculta 生产者，也可以把它的网格直接交给条件化或渲染环节。独立的 [目标规划器（`wrong-nebula/planner`）](https://github.com/wrong-nebula/planner) 从请求的输出反向推导，跨六个引擎并行推进，带常驻 MCP worker 池与基于 SHA-256 的提前截断缓存。刚性装配只是其中一种配方。[规划器指南](https://github.com/wrong-nebula/sculta/blob/main/examples/goal-planner/README.md)

可用引擎包括：[Clipen](https://github.com/wrong-nebula/clipen) 负责 2D 矢量 CAD，Sculta 负责 3D 几何与 CAD 导出，[Hullyeah](https://github.com/wrong-nebula/hullyeah) 负责纯四边重拓扑、UV/PBR 烘焙、网格条件化与碰撞凸包，[BoneDry](https://github.com/wrong-nebula/bonedry) 负责绑定与动画，[Jolteon](https://github.com/wrong-nebula/jolteon) 负责灯光与渲染，[RootCause](https://github.com/wrong-nebula/sculta/blob/main/examples/goal-planner/README.md#rootcause-environments) 负责程序化地形与植被。

### MCP 服务器配置（`sculta-mcp` / `npx -p sculta-3d sculta-mcp`）

把 Sculta 的 MCP 服务器（4 个工具：`eval`、`inspect`、`tx`、`export`，合计 **3,842 B / ~1,265 个 `o200k` token**，含融合式 `eval(out=[])`、批处理 `export(paths=[])`、具名 `view`、`inspect(part/lint)`、增量优先的 `observe()`、`sync:` 冗余标记与可选的 `--log` JSONL 会话日志，原生与 WASM 行为一致）接入任意 MCP 客户端：

```json
{
  "mcpServers": {
    "sculta": {
      "command": "npx",
      "args": ["-y", "-p", "sculta-3d", "sculta-mcp", "--root", "/path/to/project"]
    }
  }
}
```

> `--root`（可重复，或用 `SCULTA_MCP_ROOT`）把 `eval.out`、`export` 与 `load()` 限制在项目目录内——只要智能体会读取不受信内容，就建议开启。

也可以在任何能执行 shell 的 Agent 里直接调用：

```bash
sculta spec                                                # ~485 token 的语言参考
sculta eval --strict --critique --out out.glb script.sculta # 事务性求值 + 0 token 干净评述
sculta inspect part.usdz                                   # 不变量 + 编译后的 CAD 事实（17 种网格/2D 格式）
sculta convert in.fbx -o out.glb,out.usdz,out.step,preview.png # 通用 20 格式转换器（单位、Y/Z 轴向、2D↔3D、体素）
sculta convert logo.svg --extrude 5 -o sign.3mf            # 2D SVG/DXF → 水密 3D 拉伸（自动处理孔洞）
sculta-cad convert part.step -o part.glb,part.usdz,cut.dxf --section 0 # STEP AP214 → 任意格式或 2D 切割路径
sculta lint --json script.sculta                            # Layer A 几何 lint + 接触图
sculta render --mode section --out cutaway.png script.sculta # 诊断模式：shaded|section|wire|scale
sculta spec --topic stdlib                                  # 按需取用的机加工宏目录（基础 schema 0 token）
sculta draw --out blueprint.svg script.sculta               # 带尺寸标注的矢量工程蓝图
```

当布尔结果需要移动工具体才能成立时，严格求值会以 `SCULTA_BOOLEAN_APPROXIMATE` 回滚。CLI 默认严格模式，遇到这种情况以退出码 3 结束，且不写出该操作的任何输出。

用 `--no-strict` 或 `strict: false` 的会话可以查看结果。警告会给出工具体顶点在模型单位下的最大位移，实际输出误差可能更大。可通过 eval 或 lint 的 JSON 里的 `boolean_approximate`，或 GLB 里的 `asset.extras.boolean_approximate` 判断。该标记覆盖整个场景，包括未受影响零件的导出。要恢复严格求值与导出，撤销那次移动的操作、回到干净检查点，或重置场景。

HTTP 二进制响应与 JavaScript 一次性助手 `exportMesh`、`renderPng`、`drawSvg` 即使在宽松模式下也会拒绝已知近似结果。HTTP 请求 `format=json` 可读取警告；在 JavaScript 里，先查看 `session.eval(code, { strict: false })` 的返回，再决定是否调用 `session.exportBytes(...)` 或 `session.exportSceneBytes(...)`。

---

## 通用 3D 与 2D↔3D 转换器（`sculta convert` 与 `sculta-cad convert`）

Sculta 同时是一个**纯 Rust、零新增依赖的通用 3D 与 2D↔3D 转换器**，覆盖 **20 种格式**，支持自动单位换算（`--from-unit`/`--to-unit`）、Y-up ↔ Z-up 轴向转换（`--from-up`/`--to-up`）、多零件场景与分组保留（`--merge` 合并）、拓扑保持的网格修补（`--repair`）、ASCII/二进制选择（`--ascii`/`--binary`）、单次多输出（`-o a,b,c`），并自动创建父目录。

| 分类 | 格式 | 说明 |
|---|---|---|
| **Web、引擎与 Apple AR** | `.glb`、`.gltf`、`.usda`、`.usdz`、`.x3d`、`.wrl` | PBR 材质、节点与 Xform 层级、64 字节对齐的非压缩 Apple USDZ |
| **3D 打印与网格** | `.3mf`、`.stl`、`.obj`、`.ply`、`.off`、`.amf` | 多对象 OPC ZIP `.3mf`，二进制/ASCII `.stl` 与 `.ply`，纯 XML/ZIP `.amf` |
| **DCC 与体素** | `.fbx`、`.dae`、`.vox`、`.blend` | 纯 Rust 二进制（v7100–7700+、zlib、`PreRotation`、材质）与 ASCII `.fbx` 导入；Collada 1.4/1.5；全彩 MagicaVoxel `.vox`（`--voxel-res 4..=128`）；可选本地 Blender 桥接（`BLENDER_BIN`）实现 `.blend` ↔ `.fbx` |
| **CAD、2D 矢量与预览** | `.step`/`.stp`、`.dxf`、`.svg`、`.png`、`.sculta` | 解析式 B-Rep `.step` 导出 + `sculta-cad convert` 导入 STEP；2D `.dxf`（含 bulge 弧）与 `.svg`（含 `A`/`S`/`T` 与 `<g transform>`）→ 水密 3D 拉伸（`--extrude`）；3D → 2D 剖面（`--section <z>`）；3D `.dxf` 的 `3DFACE`、`.svg` 蓝图与 `.png` 棚拍渲染 |

```bash
# 单次多输出（一次转换产出网页、Apple AR、CAD 与棚拍 PNG）
sculta convert model.fbx -o web/model.glb,ar/model.usdz,cad/model.step,preview.png

# 单位与轴向同时换算，并输出 ASCII STL/PLY
sculta convert --from-unit in --to-unit mm --from-up y --ascii part.obj part_mm.stl

# 2D SVG / DXF 轮廓 → 水密 3D 实体（自动嵌套孔洞）
sculta convert logo.svg --extrude 5 -o sign.3mf,sign.glb

# 3D CAD STEP AP214 → 任意格式 + z=0 处的 2D 激光/CNC DXF 剖面
sculta-cad convert flange.step -o flange.glb,flange.usdz,cut_z0.dxf --section 0

# 转换 Sculta-Pipe 脚本，或把任意网格体素化成全彩 MagicaVoxel .vox
sculta convert part.sculta -o part.usdz,part.vox --voxel-res 48
```

完整的 [CLI 参考](docs/reference/cli.md#convert) 与 [格式矩阵](docs/reference/language-and-formats.md#export-and-import-formats)。

---

## npm 包（`sculta-3d`）

[![npm version](https://img.shields.io/npm/v/sculta-3d?color=7ae08c&label=npm%20sculta-3d)](https://www.npmjs.com/package/sculta-3d)

在 macOS、Linux、Windows 或 JavaScript / TypeScript 里直接从 npm 安装或运行 Sculta 的零依赖 WebAssembly 引擎（[**npmjs.com/package/sculta-3d**](https://www.npmjs.com/package/sculta-3d)）：

```bash
npm install sculta-3d          # JS/TS ESM + WASM 库 + CLI + MCP 服务器
npx -y sculta-3d eval --strict --out part.glb script.sculta
npx -y -p sculta-3d sculta-mcp  # stdio MCP 服务器
```

```js
import { evalPipe, exportMesh, renderPng } from "sculta-3d";

const obs = await evalPipe(`flange = box(4, 2, 0.4) | cut(cyl(0.5, 1))`, { strict: true });
const glb = await exportMesh(`flange = box(4, 2, 0.4) | cut(cyl(0.5, 1))`, "glb");
const png = await renderPng(`flange = box(4, 2, 0.4) | cut(cyl(0.5, 1))`, 512);
```

要把预览叠到另一张图上，用 `session.exportViewPngBytes({ view: "top", transparent: true, labels: false })`。`transparent` 写出 RGBA PNG；`labels: false` 会把模型居中并去掉视图名与四宫格分割线。两个选项互相独立，对单个零件或整个场景（`scene: true`）都有效。

### 原生二进制（Linux、macOS、Windows）

从 v0.4.7 起，安装脚本会校验压缩包的 SHA-256，并在不依赖 Rust 或 Node 的情况下安装 `sculta` 与 `sculta-mcp`。

```bash
# Linux（x86_64/aarch64，静态 musl）与 macOS（Apple Silicon/Intel）→ ~/.local/bin
curl -fsSL https://raw.githubusercontent.com/wrong-nebula/sculta/main/scripts/install.sh | sh
```

```powershell
# Windows x64 → %LOCALAPPDATA%\sculta\bin
irm https://raw.githubusercontent.com/wrong-nebula/sculta/main/scripts/install.ps1 | iex
```

也可以自己从 [Releases](https://github.com/wrong-nebula/sculta/releases/latest) 下载：`sculta-linux-{x86_64,aarch64}-musl.tar.gz`、`sculta-macos-{aarch64,x86_64}.tar.gz`、`sculta-windows-x86_64.zip`（以及对应的 `sculta-server-*` 包）。

> [!WARNING]
> **只从官方渠道下载：** Sculta 仅通过 [GitHub Releases（`wrong-nebula/sculta`）](https://github.com/wrong-nebula/sculta/releases)、[npm 上的 `sculta-3d`](https://www.npmjs.com/package/sculta-3d) 与本项目源码构建分发。`sculta.cc` 等第三方下载站与 Sculta 没有关联，不要运行其中的可执行文件。始终用 GitHub Releases 上的 SHA-256 校验压缩包。安全报告与校验说明见 [`SECURITY.md`](SECURITY.md)。

---

## Sculta 的运行环境（边缘、云、Agent VM 与离线沙箱）

因为 `wasm/sculta.wasm` 是 **2.96 MB 的零导入 WebAssembly 模块**（`wasm-opt -Oz` 之后；零 WASI、零顶层 `node:*` 导入），而静态 Linux 发布是自包含的 LTO `musl` 二进制（无 GPU，~6–14 MB 内存），Sculta 几乎随处可跑：

| 环境 | 供应商 / 运行时 | 运行方式 |
|---|---|---|
| **边缘与浏览器** | Cloudflare Workers、Vercel Edge、Netlify Edge、Deno Deploy、Supabase Edge Functions、Fastly Compute、Chrome/Safari/Firefox | Cloudflare Workers 上零样板（`workerd` 自动导入 `sculta.wasm`）；其余环境用 `sculta-3d/edge` + `sculta-3d/sculta.wasm`（或 `fetch()`） |
| **Serverless 与容器** | AWS Lambda（`x86_64` 与 Graviton `aarch64`）、ECS/Fargate、App Runner、Cloudflare Containers、Google Cloud Run、Fly.io、Azure、Railway、Render | Node 运行时上 `npm install sculta-3d`、静态 `musl` 二进制，或 `< 5 MB` 的 `FROM scratch` [`Dockerfile`](Dockerfile)（`sculta-server`） |
| **Agent VM 与 Notebook** | `boat.dev`、Modal、E2B、Daytona、Google Colab、Kaggle、Codespaces、Gitpod | `npx -y sculta-3d`、`cargo build --release`，或静态 Linux 二进制 |
| **无网络沙箱** | ChatGPT VM（Code Interpreter / 自定义 GPT）、隔离网络的 AWS Lambda 与容器 | 从 GitHub Releases 上传 `sculta-sandbox-linux-x86_64.zip`（静态 `sculta` + 零依赖 [`sandbox/sculta.py`](sandbox/sculta.py) + `SKILL.md`） |

### Cloudflare Workers / Edge / 浏览器

`sculta` 没有任何顶层 `node:*` 导入。在 Cloudflare Workers 上，`workerd` 导出条件会自动选择 [`lib/workerd.mjs`](lib/workerd.mjs)（它静态导入 `../wasm/sculta.wasm` 以匹配 Wrangler 内置的 `CompiledWasm` 规则，并在 isolate 触发陷阱时自动恢复缓存的 WASM 实例）：

```js
// Cloudflare Worker（零样板，不需要 nodejs_compat）
import { exportMesh } from "sculta-3d";

export default {
  async fetch(req) {
    const glb = await exportMesh(await req.text(), "glb", { strict: true });
    return new Response(glb, { headers: { "content-type": "model/gltf-binary" } });
  },
};
```

```js
// Vercel Edge / Netlify Edge / Fastly（import 以 .wasm 结尾以匹配打包器规则）
import scultaWasm from "sculta-3d/sculta.wasm";
import { exportMesh } from "sculta-3d";
const glb = await exportMesh("a = box(1, 1, 1)", "glb", { wasm: scultaWasm });

// 浏览器 / Web Worker
import { loadSculta } from "sculta-3d/edge";
const engine = await loadSculta(fetch("/sculta.wasm"));
```

### 无网络沙箱（ChatGPT VM 与 AWS Lambda Python）

GitHub Releases 提供 `x86_64-unknown-linux-musl` 与 `aarch64-unknown-linux-musl` 静态二进制（`sculta` CLI、`sculta-mcp` 与 `sculta-server`），以及单文件离线包（`sculta-sandbox-linux-x86_64.zip`，含 `sculta`、[`sandbox/sculta.py`](sandbox/sculta.py) 与 `SKILL.md`）。挂载在 `noexec` 卷上时（例如 ChatGPT VM 的 `/mnt/data`），`sandbox/sculta.py` 会自动把二进制复制到 `/tmp/sculta` 并 `chmod +x`：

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

从 [**文档中心（`docs/README.md`）**](docs/README.md) 开始，或直接跳到需要的指南：

| 目标 | 指南 |
|---|---|
| 一步步构建第一个水密 3D 零件 | [教程：构建你的第一个水密 3D 零件](docs/tutorials/first-part.md) |
| 接入 Claude Code、Cursor、Codex、ChatGPT VM 或本地 LLM | [如何接入 AI 智能体（MCP、CLI、GBNF 与沙箱）](docs/how-to/connect-ai-agents.md) |
| 在 Node.js、Cloudflare Workers、Edge 或浏览器中嵌入 `sculta` | [如何在 JS、Edge 与浏览器中嵌入 sculta](docs/how-to/embed-wasm-js.md) |
| 部署 `sculta-server`、Docker、AWS Lambda 或离线沙箱 | [如何部署 Sculta（HTTP、Docker、云与沙箱）](docs/how-to/deploy-http-server.md) |
| 用 `mm`/`in` 建模，或修补与减面已有网格 | [如何使用单位并处理已有网格](docs/how-to/units-and-mesh-processing.md) |
| CLI 参数、退出码，以及原生与 WASM 的一致性 | [参考：CLI（`sculta` 与 `sculta-3d`）](docs/reference/cli.md) |
| `Sculta-Pipe`、`Sculta-DSL`、单位与格式矩阵 | [参考：语言、单位与格式](docs/reference/language-and-formats.md) |
| MCP schema、JS/TS/Edge API，以及 HTTP 端点与限制 | [参考：MCP、JS/TS/Edge 与 HTTP API](docs/reference/apis.md) |
| 设计动机、6 crate 工作区与事务性内核 | [Sculta 为何存在](docs/explanation/why-sculta.md) · [架构](docs/explanation/architecture.md) |

---

## 基准测试

所有模型都在原版无头 **Blender 5.3.0（`bpy`）** 与 **Sculta（`Sculta-Pipe`）** 之间正面对比，覆盖 6 个跨类别精确尺寸任务（`flange_plate`、`pipe_tee`、`beveled_enclosure`、`hex_nut`、`subdiv_mug`、`pedestal_bowl`），并用 `trimesh` + `scipy` 独立验证（Chamfer 距离、Hausdorff-99、广义绕数体积 IoU、水密/零非流形检查，以及 16 层平面可切性）。

<p align="center">
  <img src="assets/readme-benchmarks.png" alt="12 模型基准结果：Sculta 与原版 Blender 5.3" width="100%" />
</p>

### 1. 跨实验室结果 —— 9 个实验室的 12 个模型（`low` 推理强度）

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

\*在后续 v0.2+ 的保环倒角修复中，`claude-haiku-5.5` 提升到 **6/6（100%）Pass@1**（10,920 API token），4 个复测模型全部达到 **24/24（100%）Pass@2**（`0.980` 平均 IoU）。
†在服务端返回 HTTP 400 之前完成了 1 组配对任务（`flange_plate`：Sculta 一次成型 vs `bpy` 三轮）。

### 2. 推理强度伸缩（`claude-haiku-5.5`、`gpt-6.2-sol`、`gemini-4-hydrogen`、`qwen4-max`）

| 推理强度 | 配对任务 | `bpy` Pass@3 | **Sculta Pass@3** | `bpy` API / 成本 | **Sculta API / 成本** | `bpy` IoU | **Sculta IoU** | 成本降幅 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **`none`** | 12 | 83.3% | **91.7%** | 53,812 / \$0.100 | **22,453 / \$0.012** | 0.792 | **0.925** | **8.57×** |
| **`low`** | 24 | 83.3% | **100.0%** | 117,688 / \$0.402 | **54,603 / \$0.132** | 0.811 | **0.976** | **3.05×** |
| **`medium`** | 24 | 83.3% | **100.0%** | 178,275 / \$0.693 | **56,488 / \$0.202** | 0.834 | **0.975** | **3.44×** |
| **`high`** | 24 | 83.3% | **95.8%** | 269,423 / \$1.285 | **80,107 / \$0.326** | 0.864 | **0.941** | **3.95×** |

### 3. 完整 12 任务套件汇总（4 个模型家族，144 次试验）

| 指标 | 原版 Blender 5.3（`bpy`） | **Sculta（`Sculta-Pipe`）** | 增益 |
|---|---:|---:|---:|
| **Pass@1 / Pass@3** | 68.8% / 85.4% | **81.2% / 97.9%** | **+12.5 个百分点** |
| **代码 token 中位数（`o200k`）** | 644 | **115** | **短 5.60×** |
| **平均体积 IoU** | 0.8421 | **0.9814** | **+0.1393** |
| **全部 12 个标准网格（构建 + `.glb`）** | ~15,600 ms | **合计 61.2 ms（`5.1 ms/网格`）** | **12/12 `WT=ok NM=0`** |
| **模糊测试与确定性** | — | **11,000 次操作 2.46 s（`0.22 ms/次`）** | **0 崩溃 · 0 NaN · 逐字节一致的 `.glb`** |

### 4. Agent 工作流与 100 场景多样化压力矩阵（原生 + WASM + `trimesh`）

在 **100 个多样化 3D 模型与装配体**上验证，覆盖 `um`/`mm`/`cm`/`in`/`m`/`ft` 尺度、1–30 个零件、7 种导出格式与 7 个渲染视图（[`bench/stress_matrix_100.py`](bench/stress_matrix_100.py)）：

| 指标 | 基线（`main`） | **优化后** | 增益 |
|---|---:|---:|---:|
| **通过率与跨 ISA 一致性（原生 = WASM = `trimesh`）** | — | **100 / 100 通过** | `0` 失败，`WT=ok NM=0` |
| **MCP 工具轮次中位数（100 场景）** | 6.0 | **1.0** | **少 5.0×**（融合式 `eval(out=[])`） |
| **MCP 响应 token 总量（100 场景）** | 172,711 | **82,510** | **-52.2%** |
| **大场景（`>=10` 个零件，token 中位数）** | 5,531 | **1,922** | **-64.9%** |
| **增量编辑（增量优先 `observe()`，中位数）** | 609 token | **166 token** | **-77.8%** |
| **单零件 `inspect(part=...)`（中位数）** | 637 token | **110 token** | **-82.4%** |
| **8 模型 CSG 内核套件（`perf_bench`，5 次中位数）** | 24.11 ms | **15.25 ms** | **快 1.58×**（`subdiv_mug` **2.45×**） |
| **512×512 4 视图棚拍渲染（`render_512px`）** | 4.67 ms | **2.81 ms** | **快 1.66×**（**-39.8%**） |
| **Layer A `sculta lint`（28 模型 Track D 套件）** | — | **0% 假阳性 · 100% 召回** | 干净的 `--critique` 上 **0 额外 token** |

完整日志与方法：[`docs/EXTENDED_BENCHMARK_REPORT.md`](docs/EXTENDED_BENCHMARK_REPORT.md) · [`docs/VERIFICATION_REPORT.md`](docs/VERIFICATION_REPORT.md) · [`bench/results/stress_matrix_100.json`](bench/results/stress_matrix_100.json)。

### 5. `v0.5.0` 原生性能优化（46 轮，Apple Silicon）

46 轮底层优化覆盖 `Sculta-Pipe` 求值器、BVH4 布尔内核、基本体与不变量构建、STEP/GLB 导出器以及软件 PNG/JPEG 渲染器；`v0.5.0` 在原生与 WASM 上保持确定性的水密几何与逐字节一致的渲染 / 导出结果：

| 工作负载 | 基线 | **`v0.5.0`** | 提升 |
|---|---:|---:|---:|
| **`pipe_macro_128`**（脚本宏展开） | 1.806 ms | **0.286 ms** | **快 6.3×** |
| **`pipe_grid_64`**（参数化网格脚本） | 0.581 ms | **0.173 ms** | **快 3.4×** |
| **`prim_spheres_32`**（基本体 + 不变量） | 5.229 ms | **1.747 ms** | **快 3.0×** |
| **`pipe_edit_loop`**（增量脚本编辑） | 0.209 ms | **0.082 ms** | **快 2.5×** |
| **`sphere48_union`**（曲面 CSG 布尔） | 4.686 ms | **2.482 ms** | **快 1.9×** |
| **`step_plate24` / `glb_plate24`**（STEP AP214 / GLB 导出） | — | **0.196 ms / 0.315 ms** | **快 1.5×–1.6×** |
| **增量 16 零件 PNG 预览**（256–1024 px，ISO 与 quad） | 优化前渲染器 | **`4.905 ms`**（`1024px` quad） | **耗时减少 40%–65%** |

*在 Apple Silicon（macOS）上以交替配对的 release 运行测得；Linux 与 WASM 构建共享可移植的 Rust 优化，但不把 macOS 计时当作 Linux 数据。*

---

## 贡献与路线图

**Sculta 仅通过 [GitHub Issues](https://github.com/wrong-nebula/sculta/issues) 接受贡献。** 欢迎 bug 报告、可复现示例、功能请求与设计提案。Pull Request 已禁用，改动由维护者实现。

- **[贡献者指南](CONTRIBUTING.md)** —— 一条 issue 应包含哪些内容、如何构建与测试 Sculta，以及指导开发的各项约束。
- **公开路线图：** [`ROADMAP.md`](ROADMAP.md) —— 当前已可用的能力、计划中的核心改进、可选的零膨胀插件，以及配套应用边界。
- **蓝图与 RFC：** [`contribute/`](contribute/README.md) —— [`sculta-print`](contribute/sculta-print.md)（3D 打印 DFM 与多色 `.3mf`）、[`sculta-ue`](contribute/sculta-ue.md)（UE5 / OpenUSD）、[`craftsmanship`](contribute/craftsmanship.md) 与 [`retopo`](contribute/retopo.md) 的详细规格。

---

## 许可

GNU General Public License v3.0 或更高版本（`GPL-3.0-or-later`）—— 见 [`LICENSE`](LICENSE)。