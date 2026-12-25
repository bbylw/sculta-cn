import { CodeBlock } from "../../components/CodeBlock";
import { CONVERT_EXAMPLES } from "../../data/snippets";
import { FORMAT_GROUPS, FORMAT_TOTAL } from "../../data/formats";

const DIRECTION = {
  both: "读入 / 写出",
  read: "只读入",
  write: "只写出",
} as const;

function direction(read: boolean, write: boolean) {
  if (read && write) return DIRECTION.both;
  return read ? DIRECTION.read : DIRECTION.write;
}

export default function Convert() {
  return (
    <>
      <h2 id="overview">一条命令，{FORMAT_TOTAL} 种格式</h2>
      <p>
        <code>sculta convert</code>{" "}
        把读入、单位换算、轴向转换与写出放在同一次调用里。默认保留具名零件与 分组，需要合并时再加{" "}
        <code>--merge</code>；STEP 输入交给 <code>sculta-cad convert</code>。
      </p>

      <CodeBlock code={CONVERT_EXAMPLES} lang="bash" title="sculta convert" />

      <h2 id="formats">格式矩阵</h2>
      <p>
        读入与写出分别追踪：<code>.blend</code> 只能通过本地 Blender 桥接写出，
        <code>.dxf</code>、<code>.svg</code> 既能作为 2D 轮廓读入，也能作为 2D 剖面写出。
      </p>

      {FORMAT_GROUPS.map((group, index) => (
        <section key={group.name}>
          <h3 id={`group-${index}`}>
            <span className="mr-2 font-mono text-[11px] text-accent">0{index + 1}</span>
            {group.name}
          </h3>
          <p>{group.blurb}</p>
          <div className="table-wrap dense">
            <table>
              <thead>
                <tr>
                  <th scope="col">扩展名</th>
                  <th scope="col">方向</th>
                  <th scope="col">单位、轴向与桥接条件</th>
                </tr>
              </thead>
              <tbody>
                {group.formats.map((format) => (
                  <tr key={format.ext}>
                    <th scope="row">
                      <code>.{format.ext}</code>
                    </th>
                    <td>{direction(format.read, format.write)}</td>
                    <td>{format.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      <h2 id="units">单位与轴向</h2>
      <p>
        <code>--from-unit</code> 与 <code>--to-unit</code>（或简写 <code>-u</code>）负责换算，
        <code>--from-up</code> 与 <code>--to-up</code> 负责 Y 轴与 Z 轴的转置。glTF 系列按米写，
        3MF、STEP、USD 与 DAE 自带单位声明，因此跨格式往返不会累积缩放误差。
      </p>
      <ul>
        <li>
          <code>--from-unit mm --to-unit in</code>：英寸图纸与毫米模型互换。
        </li>
        <li>
          <code>--from-up y --to-up z</code>：把引擎里的 Y 轴向上资产转进 Z 轴向上的 CAD 流程。
        </li>
        <li>
          <code>--pivot origin|center|base</code> 与 <code>--smooth 35</code>：glTF / Blend / FBX
          的节点原点与自动平滑角。
        </li>
      </ul>

      <h2 id="two-d">2D 与 3D 互通</h2>
      <p>
        读入 <code>.svg</code> 或 <code>.dxf</code> 时加 <code>--extrude 5</code>，轮廓会沿 Z
        轴拉伸成水密实体， 孔洞嵌套自动处理；反方向加 <code>--section 0</code>
        ，在指定高度切成激光切割与 CNC 用的闭合路径。
      </p>
      <p>
        语言里也能直接构造 2D 草图：<code>rect2d</code>、<code>circle2d</code>、<code>slot2d</code>
        、<code>regpoly2d</code>、逐角半径的 <code>fillet2d</code> 与 <code>union2d</code> /{" "}
        <code>cut2d</code> / <code>intersect2d</code>，再用 <code>extrude2d</code> 沿{" "}
        <code>plane="xy"|"xz"|"yz"</code> 生成实体。
      </p>

      <h2 id="repair">导入修补与预览</h2>
      <p>
        <code>--repair</code> 在写出前做一次拓扑级修补：焊接顶点、拆 T
        型接点、清退化面、剪非流形、传播绕向并封洞， 同时保留 CAD 硬边。写 <code>.png</code> 时可用{" "}
        <code>--size 1024</code> 与 <code>--view quad|iso|top</code> 指定预览；
        <code>sculta draw</code> 可写出 <code>.svg</code> 或 <code>.pdf</code> 蓝图；原生构建启用{" "}
        <code>--features jpeg</code> 后预览也可写 <code>.jpg</code> / <code>.jpeg</code>。加{" "}
        <code>--json</code> 会输出机器可读的转换报告，便于在流水线里核对。
      </p>
      <p>
        所有子命令共用同一套退出码：<code>0</code> 成功，<code>1</code> 求值或读写失败，
        <code>2</code> 参数错误，<code>3</code> 严格流形检查失败。
      </p>
    </>
  );
}
