import { CodeBlock } from "../../components/CodeBlock";
import { Callout } from "../../components/Callout";
import {
  EDGE_EXAMPLE,
  NATIVE_INSTALL_PS1,
  NATIVE_INSTALL_SH,
  NPM_API,
  NPM_INSTALL,
  PREVIEW_OVERLAY,
  WORKER_EXAMPLE,
} from "../../data/snippets";
import { SITE, up } from "../../data/site";
import { SCULTA_NPM_VERSION } from "../../generated/sculta-spec";

export default function Npm() {
  return (
    <>
      <p>
        在 macOS、Linux、Windows 或 JavaScript / TypeScript 中，直接从 npm 安装或运行 Sculta
        的零依赖 WebAssembly 引擎（2.96 MB，<code>wasm-opt -Oz</code> 之后）：
        <a href={SITE.npm} target="_blank" rel="noreferrer">
          npmjs.com/package/sculta-3d
        </a>
        。
      </p>

      <h2 id="install">安装与运行</h2>
      <CodeBlock code={NPM_INSTALL} lang="bash" title="终端" />
      <p>
        一个包同时提供 JS / TS ESM 库、WASM 引擎、CLI 与 MCP 服务器。包内自带 <code>SKILL.md</code>
        、<code>AGENTS.md</code>、<code>llms.txt</code> 与 <code>grammar/sculta_pipe.gbnf</code>
        ，方便直接喂给 Agent。
      </p>

      <h2 id="api">JS / TS API</h2>
      <CodeBlock code={NPM_API} lang="js" title="sculta-3d" />
      <p>
        三个一次性辅助函数分别返回求值观察结果（不变量 + 差异）、导出字节（<code>.glb</code> /{" "}
        <code>.step</code> / <code>.3mf</code> / <code>.stl</code> / <code>.obj</code> /{" "}
        <code>.svg</code> / <code>.png</code>）与 4 视图棚拍 PNG。
      </p>
      <Callout variant="note" title="会话 API">
        需要事务性快照、增量观察或 lint 时，改用 <code>loadSculta()</code> +{" "}
        <code>engine.createSession()</code>： 会话提供 <code>eval</code>、<code>inspect</code>、
        <code>inspectPart</code>、<code>lint</code>、<code>tx</code>（checkpoint / rollback / undo /
        reset）、<code>features</code> 与多种导出方法。
      </Callout>

      <p>
        要把预览叠加到另一张图片上，可使用下面的会话导出方法。<code>transparent</code> 会写出 RGBA
        PNG；把 <code>labels</code> 设为 <code>false</code>{" "}
        会居中显示模型并去掉视图名称与四宫格分隔线。两个选项互相独立，可用于单个零件或整个场景（
        <code>scene: true</code>）：
      </p>
      <CodeBlock code={PREVIEW_OVERLAY} lang="js" title="preview overlay" />

      <h2 id="native-binaries">原生二进制（Linux、macOS、Windows）</h2>
      <p>
        从 v0.4.7 开始，安装脚本会校验压缩包的 SHA-256 校验和，并在不依赖 Rust 或 Node 的情况下安装{" "}
        <code>sculta</code> 与 <code>sculta-mcp</code>。
      </p>
      <CodeBlock code={NATIVE_INSTALL_SH} lang="bash" title="Linux / macOS" />
      <CodeBlock code={NATIVE_INSTALL_PS1} lang="text" title="Windows PowerShell" />
      <p>
        也可以直接从{" "}
        <a href={`${SITE.repo}/releases/latest`} target="_blank" rel="noreferrer">
          Releases
        </a>{" "}
        下载压缩包：<code>{"sculta-linux-{x86_64,aarch64}-musl.tar.gz"}</code>、
        <code>{"sculta-macos-{aarch64,x86_64}.tar.gz"}</code>、
        <code>sculta-windows-x86_64.zip</code>（以及对应的 <code>sculta-server-*</code> 压缩包）。
      </p>
      <p>
        原生构建可选启用 <code>--features jpeg</code>（macOS / Linux，需要 C11 编译器）输出更小的
        JPEG 预览：在 CLI 预览路径、MCP <code>eval.out</code> 或 <code>export</code> 里写{" "}
        <code>.jpg</code> / <code>.jpeg</code> 即可，MCP 以内联 <code>image/jpeg</code> 返回。JPEG
        使用质量 85 与 4:2:0 色度抽样；需要无损边缘与标注时请选 <code>.png</code>。默认构建与
        WebAssembly 保持 PNG 渲染器。
      </p>

      <h2 id="workers">Cloudflare Workers</h2>
      <p>
        <code>sculta-3d</code> 没有顶层 <code>node:*</code> 导入。在 Cloudflare Workers 上，
        <code>workerd</code> 导出条件会自动选中 <code>lib/workerd.mjs</code>（它静态导入{" "}
        <code>../wasm/sculta.wasm</code>，以配合 Wrangler 内置的 <code>CompiledWasm</code>{" "}
        规则，并在 isolate 发生 trap 时自动恢复缓存的 WASM 实例）：
      </p>
      <CodeBlock code={WORKER_EXAMPLE} lang="js" title="worker.js" />

      <h2 id="edge">Edge 与浏览器</h2>
      <p>
        其余 Edge 运行时与浏览器通过显式导入 WASM 或 <code>fetch()</code> 加载：
      </p>
      <CodeBlock code={EDGE_EXAMPLE} lang="js" title="edge / browser" />
      <p>
        更完整的说明见{" "}
        <a href={up("docs/how-to/embed-wasm-js.md")} target="_blank" rel="noreferrer">
          如何在 JS、Edge 与浏览器中嵌入 sculta-3d
        </a>
        。「在线试玩」页面就是用 <code>sculta-3d/edge</code> 在浏览器里直接跑的。
      </p>
      <p className="font-mono text-[12px] text-fg-dim">
        当前站内引擎版本：sculta-3d {SCULTA_NPM_VERSION}（WASM）
      </p>
    </>
  );
}
