import { CodeBlock } from "../../components/CodeBlock";
import { CopyButton } from "../../components/CopyButton";
import { Callout } from "../../components/Callout";
import { AGENT_ENTRY_POINTS } from "../../data/reference";
import { AGENT_SETUP_PROMPT, CLI_COMMANDS, MCP_CONFIG } from "../../data/snippets";
import { up } from "../../data/site";

const ENGINES = [
  {
    name: "Clipen",
    role: "2D 矢量与排料",
    href: "https://github.com/wrong-nebula/clipen",
  },
  {
    name: "Sculta",
    role: "3D 实体与 CAD 导出",
    href: "https://github.com/wrong-nebula/sculta",
  },
  {
    name: "Hullyeah",
    role: "重拓扑与烘焙",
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
    role: "地形与散布",
    href: "https://github.com/wrong-nebula/rootcause",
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
      <div className="my-4 flex items-start gap-3 border border-line bg-panel p-4">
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
        规划器是一个独立项目：它从目标输出反向推导，选出需要的生产者，并复用六个引擎之间共享的前置步骤。Sculta
        只负责实体与 CAD 一支，网格可以继续交给渲染、拓扑与绑定。
      </p>
      <p>
        参考：
        <a href="https://github.com/wrong-nebula/planner" target="_blank" rel="noreferrer">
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

      <h2 id="workflow">两种工作流模式</h2>
      <p>
        Agent 会按任务复杂度选择迭代深度：精确尺寸的 CAD
        零件直接参数化批量求值；没有尺寸的开放式多零件道具则进入视觉精修循环。
      </p>
      <ul>
        <li>
          <strong>模式 A —— 精确规格 CAD 零件</strong>（给出尺寸或公差）：用持久标量、
          <code>def f(a=1) = expr</code> 宏与带过滤的推导式，在 1–2 次 <code>eval</code>{" "}
          里批量完成，校验 <code>WT=ok NM=0 B=0</code>、<code>size</code> 与 <code>vol</code>{" "}
          后渲染一次预览。
        </li>
        <li>
          <strong>模式 B —— 开放式多零件主视觉道具</strong>（工具、手表、相机、载具等）：先加载{" "}
          <code>sculta spec --topic patterns</code>（或 MCP{" "}
          <code>{'inspect({ topic: "patterns" })'}</code>），用逐角半径的{" "}
          <code>fillet2d([(x,z,r),...])</code> + <code>extrude2d(..., plane="xz"|"yz")</code> 轮廓、
          <code>map_surface(...)</code> 曲面细节、<code>revolve</code> / <code>loft</code> /{" "}
          <code>sweep</code> 与不同 <code>mat(...)</code> 材质拆出功能子零件，再跑 2–3 轮{" "}
          <code>--strict --critique --profile visual --scene --view quad --size 1024</code>{" "}
          的渲染与定点修补。
        </li>
      </ul>
      <p>
        <code>--profile visual</code>{" "}
        保留接触图，同时允许小型紧固件、镜片等嵌入件重叠而不报阻塞警告； 若 <code>--critique</code>{" "}
        没有输出任何 <code>lint[...]</code> 行，说明 lint 已经干净，无需再单独跑{" "}
        <code>sculta lint</code>。
      </p>

      <h2 id="mcp">MCP 服务器配置</h2>
      <p>
        把 Sculta 的 MCP 服务器（<code>sculta-mcp</code> / <code>npx -p sculta-3d sculta-mcp</code>
        ）加入任意 MCP 客户端。它提供 4 个工具 —— <code>eval</code>、<code>inspect</code>、
        <code>tx</code>、<code>export</code> —— 合计{" "}
        <strong>3,842 B / ~1,265 个 o200k token</strong>
        ，并支持融合的 <code>eval(out=[])</code>、批量 <code>export(paths=[])</code>、命名{" "}
        <code>view</code>、<code>inspect(part/lint/topic)</code>、增量优先的 <code>observe()</code>
        、过期同步 <code>sync:</code>，以及可选的 <code>--log</code> JSONL 会话日志（原生与 WASM
        一致）。按需专题包括 <code>patterns</code>、<code>deform</code>、<code>curves</code>、
        <code>uv</code>、<code>remesh</code>、<code>scene</code>、<code>stdlib</code> 与{" "}
        <code>limits</code>。
      </p>
      <CodeBlock code={MCP_CONFIG} lang="json" title="mcp.json" />

      <h2 id="cli">直接调用 CLI</h2>
      <p>也可以从任何能执行 shell 的 Agent 直接调用：</p>
      <CodeBlock code={CLI_COMMANDS} lang="bash" title="sculta CLI" />

      <h2 id="strict-boolean">严格模式与布尔近似</h2>
      <p>
        当布尔结果依赖移动工具体（tool）才能得到时，严格求值会以{" "}
        <code>SCULTA_BOOLEAN_APPROXIMATE</code> 回滚。CLI 默认使用严格模式，遇到这种情况会以退出码 3
        结束，并且不写入任何输出。
      </p>
      <p>
        使用 <code>--no-strict</code> 或 <code>strict: false</code>{" "}
        的会话可以查看结果。警告会报告模型单位下测得的工具体顶点最大位移；实际输出误差可能更大。可检查
        eval 或 lint JSON 中的 <code>boolean_approximate</code>，或 GLB 中的{" "}
        <code>asset.extras.boolean_approximate</code>
        。该标记覆盖整个场景，包括导出未受影响的零件。若要恢复严格求值与导出，请撤销被移动的操作、恢复干净的检查点，或重置场景。
      </p>
      <p>
        HTTP 二进制响应以及 JavaScript 一次性辅助函数 <code>exportMesh</code>、
        <code>renderPng</code> 与 <code>drawSvg</code>
        ，即使在宽松（permissive）模式下也会拒绝已知存在近似的输出。请求 HTTP 时使用{" "}
        <code>format=json</code> 可读取该警告；在 JavaScript 中，调用{" "}
        <code>session.exportBytes(...)</code> 或 <code>session.exportSceneBytes(...)</code>{" "}
        之前，先检查 <code>{"session.eval(code, { strict: false })"}</code> 返回的观察结果。
      </p>

      <Callout variant="note" title="导出装配体">
        需要在一个 GLB 里保留两个命名零件时，见{" "}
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
