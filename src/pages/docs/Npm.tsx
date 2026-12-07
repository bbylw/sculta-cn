import { CodeBlock } from "../../components/CodeBlock";
import { Callout } from "../../components/Callout";
import { EDGE_EXAMPLE, NPM_API, NPM_INSTALL, WORKER_EXAMPLE } from "../../data/snippets";
import { SITE, up } from "../../data/site";
import { SCULTA_NPM_VERSION } from "../../generated/sculta-spec";

export default function Npm() {
  return (
    <>
      <p>
        在 macOS、Linux、Windows 或 JavaScript / TypeScript 中，直接从 npm 安装或运行 Sculta
        的零依赖 WebAssembly 引擎：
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
        更完整的说明见上游的{" "}
        <a href={up("docs/how-to/embed-wasm-js.md")} target="_blank" rel="noreferrer">
          如何在 JS、Edge 与浏览器中嵌入 sculta-3d
        </a>
        。本站的「在线试玩」页面就是用 <code>sculta-3d/edge</code> 在浏览器里直接跑的。
      </p>
      <p className="font-mono text-[12px] text-fg-dim">
        当前站内引擎版本：sculta-3d {SCULTA_NPM_VERSION}（WASM）
      </p>
    </>
  );
}
