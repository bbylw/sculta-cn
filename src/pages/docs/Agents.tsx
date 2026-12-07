import { CodeBlock } from "../../components/CodeBlock";
import { CopyButton } from "../../components/CopyButton";
import { Callout } from "../../components/Callout";
import { AGENT_ENTRY_POINTS } from "../../data/reference";
import { AGENT_SETUP_PROMPT, CLI_COMMANDS, MCP_CONFIG } from "../../data/snippets";
import { up } from "../../data/site";

const ENGINES = [
  {
    name: "Sculta",
    role: "几何与 CAD 导出",
    href: "https://github.com/wrong-nebula/sculta",
  },
  {
    name: "Hullyeah",
    role: "网格条件化与碰撞凸包",
    href: "https://github.com/wrong-nebula/hullyeah",
  },
  {
    name: "BoneDry",
    role: "绑定与动画",
    href: "https://github.com/wrong-nebula/bonedry",
  },
  {
    name: "Jolteon",
    role: "灯光与渲染",
    href: "https://github.com/wrong-nebula/jolteon",
  },
  {
    name: "RootCause",
    role: "可选的世界生成",
    href: "https://github.com/wrong-nebula/sculta/blob/main/examples/goal-planner/README.md#rootcause-environments",
  },
];

export default function Agents() {
  return (
    <>
      <p>
        Sculta 面向 AI 智能体设计，可以通过 <strong>MCP</strong>、<strong>CLI</strong>、
        <strong>Agent Skills</strong> 或 <strong>GBNF 受限解码</strong>直接接入。
      </p>

      <h2 id="setup">让 Agent 自己完成安装</h2>
      <p>把下面这段粘贴到 Claude Code、Codex、Cursor 或 Antigravity：</p>
      <div className="my-4 flex items-start gap-3 rounded-lg border border-line bg-panel p-4">
        <span className="mt-0.5 font-mono text-[12px] text-accent select-none">&gt;</span>
        <p className="!my-0 flex-1 font-mono text-[12.5px] leading-relaxed text-fg-muted">
          {AGENT_SETUP_PROMPT}
        </p>
        <CopyButton text={AGENT_SETUP_PROMPT} />
      </div>

      <h2 id="entry-points">Agent 入口文件</h2>
      <ul className="my-4 space-y-2">
        {AGENT_ENTRY_POINTS.map((item) => (
          <li key={`${item.path}#${item.hash ?? ""}`}>
            <a
              href={up(item.path) + (item.hash ? `#${item.hash}` : "")}
              target="_blank"
              rel="noreferrer"
            >
              {item.label}
            </a>
            <span className="ml-2 font-mono text-[12px] text-fg-dim">{item.path}</span>
            <span className="block text-[13.5px] text-fg-muted">{item.note}</span>
          </li>
        ))}
      </ul>

      <h2 id="planner">跨引擎目标规划器</h2>
      <p>
        用单个 Sculta 生产者完成 CAD
        导出，或者把它的网格直接交给渲染器。当目标需要时，条件化与动画也可用。目标规划器从请求的输出反向推导，选择生产者并复用共享的前置步骤；刚性装配只是其中一种可选配方。
      </p>
      <p>
        参考：
        <a
          href="https://github.com/wrong-nebula/sculta/blob/main/examples/goal-planner/README.md"
          target="_blank"
          rel="noreferrer"
        >
          目标规划器指南
        </a>
      </p>
      <div className="table-wrap my-4" tabIndex={0} role="region" aria-label="跨引擎目标规划器">
        <table>
          <thead>
            <tr>
              <th scope="col">引擎</th>
              <th scope="col">职责</th>
            </tr>
          </thead>
          <tbody>
            {ENGINES.map((engine) => (
              <tr key={engine.name}>
                <th scope="row">
                  <a href={engine.href} target="_blank" rel="noreferrer">
                    {engine.name}
                  </a>
                </th>
                <td>{engine.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 id="mcp">MCP 服务器配置</h2>
      <p>
        把 Sculta 的 MCP 服务器（<code>sculta-mcp</code> / <code>npx -p sculta-3d sculta-mcp</code>
        ）加入任意 MCP 客户端。它提供 4 个工具 —— <code>eval</code>、<code>inspect</code>、
        <code>tx</code>、<code>export</code> —— 合计 <strong>900 个 o200k token</strong>
        ，并支持融合的 <code>eval(out=[])</code>、批量 <code>export(paths=[])</code>、命名{" "}
        <code>view</code>、<code>inspect(part/lint)</code>、增量优先的 <code>observe()</code>
        、过期同步 <code>sync:</code>，以及可选的 <code>--log</code> JSONL 会话日志（原生与 WASM
        一致）。
      </p>
      <CodeBlock code={MCP_CONFIG} lang="json" title="mcp.json" />

      <h2 id="cli">直接调用 CLI</h2>
      <p>也可以从任何能执行 shell 的 Agent 直接调用：</p>
      <CodeBlock code={CLI_COMMANDS} lang="bash" title="sculta CLI" />

      <Callout variant="note" title="导出装配体">
        需要在一个 GLB 里保留两个命名零件时，见上游的{" "}
        <a
          href="https://github.com/wrong-nebula/sculta/blob/main/AGENTS.md#export-two-named-parts-in-one-glb"
          target="_blank"
          rel="noreferrer"
        >
          装配体导出说明
        </a>
        （CLI 与 MCP 两种方式都支持）。
      </Callout>
    </>
  );
}
