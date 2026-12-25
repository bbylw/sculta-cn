import { CodeBlock } from "../../components/CodeBlock";
import { Viewport } from "../../components/Viewport";
import { Callout } from "../../components/Callout";
import { CLI_QUICK } from "../../data/reference";
import { QUICKSTART_NATIVE, QUICKSTART_NPM } from "../../data/snippets";
import { renderUrl } from "../../data/presets";
import { up } from "../../data/site";
import quadViewsImg from "../../../assets/readme-quad-views.png";

export default function Quickstart() {
  return (
    <>
      <p>
        下面两种方式都会执行同一段 <code>Sculta-Pipe</code> 脚本：导出 <code>flange.glb</code>、渲染{" "}
        <code>flange.png</code>、绘制 <code>flange.svg</code> 蓝图，并附带一次截面查询。
      </p>

      <h2 id="npm">方式一：npm 零安装（跨平台 WASM）</h2>
      <p>不需要本地 Rust 工具链，macOS、Linux、Windows 都能直接跑：</p>
      <CodeBlock code={QUICKSTART_NPM} lang="bash" title="终端" />

      <h2 id="native">方式二：构建原生 Rust 二进制</h2>
      <p>
        需要 Rust 1.82 或更高版本，产物是静态二进制。用 mise 管理工具链时先 <code>mise trust</code>{" "}
        再 <code>mise install</code>，否则仓库里的版本文件不会生效：
      </p>
      <CodeBlock code={QUICKSTART_NATIVE} lang="bash" title="终端" />
      <p>
        装好后跑一次 <code>sculta doctor</code> 自检：它会报告 CLI 版本、内置{" "}
        <code>wasm/sculta.wasm</code> 的状态、可选的 node / npm 版本，以及{" "}
        <code>SCULTA_MCP_ROOT</code> 是否有效。
      </p>

      <h2 id="output">输出预览</h2>
      <p>
        内置的 4 视图棚拍渲染器不需要 GPU，带 PBR 着色与 ISO 地面接触阴影：512 px 四视图约 2.8
        ms，1024 px 约 4.9 ms（Apple Silicon）；<code>sculta draw</code> 则输出带尺寸标注的 1200×900
        矢量 SVG 或 PDF 工程蓝图。
      </p>
      <p>
        原生构建可选启用 <code>--features jpeg</code> 输出更小的 JPEG 预览（质量
        85、4:2:0）；默认构建与 WebAssembly 保持 PNG。
      </p>
      <div className="my-4 grid gap-4 lg:grid-cols-2">
        <Viewport
          src={renderUrl("flange", "quad")}
          alt="用 Sculta 引擎渲染的法兰盘 4 视图"
          meta="quad · 1024 px"
          caption="构建时用 sculta-3d（WASM）渲染的 4 视图结果。"
        />
        <Viewport
          src={quadViewsImg}
          alt="项目 README 中的 4 视图渲染示意图"
          meta="README 配图"
          caption="README 的配图：4 视图渲染、语义选择器、事务性保护与空间差异。"
        />
      </div>

      <Callout variant="tip" title="严格模式">
        <code>--strict</code> 会在流形 /
        不变量检查失败时自动回滚这次求值，保证不会留下破损的网格。默认即严格。当布尔结果依赖移动工具体才能得到时，严格求值会以{" "}
        <code>SCULTA_BOOLEAN_APPROXIMATE</code> 回滚：CLI 以退出码 3 结束且不写入任何输出；用{" "}
        <code>--no-strict</code> 可检查结果，完整说明见「AI
        智能体接入」页面的「严格模式与布尔近似」一节。
      </Callout>

      <h2 id="cli">CLI 速查</h2>
      <p>
        除了 <code>eval</code>，CLI 还提供下面这些子命令：
      </p>
      <div className="table-wrap my-4" tabIndex={0} role="region" aria-label="CLI 子命令速查">
        <table>
          <thead>
            <tr>
              <th scope="col">命令</th>
              <th scope="col">作用</th>
            </tr>
          </thead>
          <tbody>
            {CLI_QUICK.map((item) => (
              <tr key={item.cmd}>
                <th scope="row">
                  <code className="font-mono text-[12.5px]">{item.cmd}</code>
                </th>
                <td>{item.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        完整的参数、退出码与原生 / WASM 一致性说明见{" "}
        <a href={up("docs/reference/cli.md")} target="_blank" rel="noreferrer">
          CLI 参考
        </a>
        。
      </p>
    </>
  );
}
