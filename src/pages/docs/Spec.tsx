import { CodeBlock } from "../../components/CodeBlock";
import { Callout } from "../../components/Callout";
import { SCULTA_NPM_VERSION, SCULTA_SPEC } from "../../generated/sculta-spec";
import { up } from "../../data/site";

const TOPICS = [
  {
    id: "patterns",
    label: "patterns",
    note: "多零件主视觉道具：轮廓实体、曲面贴合、材质拆分与视觉精修循环",
  },
  {
    id: "deform",
    label: "deform",
    note: "solidify、deform（含 shear）、map_surface、smooth_add / smooth_cut",
  },
  {
    id: "curves",
    label: "curves",
    note: "bezier、nurbs、sweep、rect2d / 逐角 fillet2d / cut2d、extrude2d plane=",
  },
  { id: "uv", label: "uv", note: "unwrap、tangents、decimate、顶点色" },
  { id: "remesh", label: "remesh", note: "remesh、repair、bisect、load" },
  { id: "scene", label: "scene", note: "group、inst、assert、swing_clear" },
  {
    id: "stdlib",
    label: "stdlib",
    note: "八个机加工宏：沉头孔、热熔螺母柱、卡扣、角撑、铰链、D 轴、O 圈槽",
  },
  { id: "limits", label: "limits", note: "语句、面数、范围与宏的硬上限" },
];

export default function Spec() {
  return (
    <>
      <p>
        <code>sculta spec</code> 会输出一份约 485 token 的语言参考，足够塞进任何 Agent
        的上下文。下面是用 sculta-3d {SCULTA_NPM_VERSION} 生成的原文输出。
      </p>

      <h2 id="output">sculta spec 输出</h2>
      <CodeBlock code={SCULTA_SPEC} lang="text" title="sculta spec" />

      <h2 id="usage">怎么用</h2>
      <ul>
        <li>
          <code>sculta spec</code> —— 紧凑语言参考（约 485 token）。
        </li>
        <li>
          <code>sculta spec --gbnf</code> —— 正式 GBNF 语法，用于本地 LLM 的受限解码；文件见{" "}
          <a href={up("grammar/sculta_pipe.gbnf")} target="_blank" rel="noreferrer">
            grammar/sculta_pipe.gbnf
          </a>
          。
        </li>
        <li>
          通过 MCP 也可以直接取：<code>inspect</code> 与会话 API 都能返回 spec 与专题内容。
        </li>
      </ul>

      <p>按需获取的专题（topic）：</p>
      <div className="table-wrap my-4" tabIndex={0} role="region" aria-label="按需获取的专题">
        <table>
          <thead>
            <tr>
              <th scope="col">专题</th>
              <th scope="col">包含</th>
            </tr>
          </thead>
          <tbody>
            {TOPICS.map((topic) => (
              <tr key={topic.id}>
                <th scope="row">
                  <code className="font-mono text-[12.5px]">{topic.label}</code>
                </th>
                <td>{topic.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Callout variant="note" title="更完整的语言文档">
        语法、单位与格式矩阵的完整说明见{" "}
        <a href={up("docs/reference/language-and-formats.md")} target="_blank" rel="noreferrer">
          语言、单位与格式参考
        </a>
        ；机器可读速查见{" "}
        <a href={up("llms.txt")} target="_blank" rel="noreferrer">
          llms.txt
        </a>
        。
      </Callout>
    </>
  );
}
