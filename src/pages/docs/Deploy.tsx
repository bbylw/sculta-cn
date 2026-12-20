import { CodeBlock } from "../../components/CodeBlock";
import { DataTable } from "../../components/DataTable";
import { ENVIRONMENTS } from "../../data/reference";
import { EDGE_EXAMPLE, SANDBOX_PYTHON, WORKER_EXAMPLE } from "../../data/snippets";
import { up } from "../../data/site";

export default function Deploy() {
  return (
    <>
      <h2 id="matrix">运行环境一览</h2>
      <p>{ENVIRONMENTS.intro}</p>
      <DataTable
        columns={ENVIRONMENTS.columns}
        rows={ENVIRONMENTS.rows}
        numeric={ENVIRONMENTS.numeric}
        emphasis={ENVIRONMENTS.emphasis}
      />

      <h2 id="edge">Cloudflare Workers / Edge / 浏览器</h2>
      <p>
        <code>sculta-3d</code> 没有顶层 <code>node:*</code> 导入。在 Cloudflare Workers 上，
        <code>workerd</code> 导出条件会自动选中 <code>lib/workerd.mjs</code>（它静态导入{" "}
        <code>../wasm/sculta.wasm</code>，以配合 Wrangler 内置的 <code>CompiledWasm</code>{" "}
        规则，并在 isolate 发生 trap 时自动恢复缓存的 WASM 实例）：
      </p>
      <CodeBlock code={WORKER_EXAMPLE} lang="js" title="worker.js" />
      <p>
        其余 Edge 运行时与浏览器通过显式导入 WASM 或 <code>fetch()</code> 加载：
      </p>
      <CodeBlock code={EDGE_EXAMPLE} lang="js" title="edge / browser" />

      <h2 id="sandbox">无网络沙箱（ChatGPT VM 与 AWS Lambda Python）</h2>
      <p>
        GitHub Releases 提供静态的 <code>x86_64-unknown-linux-musl</code> 与{" "}
        <code>aarch64-unknown-linux-musl</code> 二进制（<code>sculta</code> CLI、
        <code>sculta-mcp</code> 与 <code>sculta-server</code>），以及单文件离线套件{" "}
        <code>sculta-sandbox-linux-x86_64.zip</code>
        （内含 <code>sculta</code>、{" "}
        <a href={up("sandbox/sculta.py")} target="_blank" rel="noreferrer">
          sandbox/sculta.py
        </a>{" "}
        与 <code>SKILL.md</code>）。当挂载在 <code>noexec</code> 卷上时（例如 ChatGPT VM 的{" "}
        <code>/mnt/data</code>），<code>sandbox/sculta.py</code> 会自动把二进制复制到{" "}
        <code>/tmp/sculta</code> 并 <code>chmod +x</code>：
      </p>
      <CodeBlock code={SANDBOX_PYTHON} lang="python" title="sandbox" />
      <p>
        可选的无头服务器 <code>sculta-server</code> 是一个独立的 HTTP/1.1 worker crate（
        <code>cargo build --release -p sculta-server</code>）， 镜像可以小到 <code>&lt; 5 MB</code>{" "}
        的 <code>FROM scratch</code> Dockerfile。部署细节见上游的{" "}
        <a href={up("docs/how-to/deploy-http-server.md")} target="_blank" rel="noreferrer">
          如何部署 Sculta
        </a>
        。
      </p>
    </>
  );
}
