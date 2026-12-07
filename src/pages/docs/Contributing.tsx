import { Callout } from "../../components/Callout";
import { CONTRIBUTING } from "../../data/reference";
import { SITE, up, upTree } from "../../data/site";

export default function Contributing() {
  return (
    <>
      <p>欢迎参与贡献。可以从下面这些入口开始：</p>

      <h2 id="contributing">参与贡献</h2>
      <ul className="my-4 space-y-3">
        {CONTRIBUTING.map((item) => (
          <li key={item.path}>
            <a
              href={item.path.includes("/") ? upTree(item.path) : up(item.path)}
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
      <p>
        贡献者指南里写明了不可妥协的预算：二进制体积、MCP token 数、严格流形，以及可选 crate
        的边界。
      </p>

      <h2 id="license">许可</h2>
      <p>
        Sculta 采用 <strong>GNU General Public License v3.0 或更高版本</strong>（
        <code>{SITE.license}</code>）， 详见上游的{" "}
        <a href={SITE.licenseUrl} target="_blank" rel="noreferrer">
          LICENSE
        </a>
        。
      </p>

      <Callout variant="note" title="关于本站">
        本站是第三方中文文档站，内容译自上游 README 与文档中心，与上游项目无隶属关系。Sculta
        本体的版权与许可归 wrong-nebula 所有。
      </Callout>
    </>
  );
}
