import { Callout } from "../../components/Callout";
import { CONTRIBUTING } from "../../data/reference";
import { SITE, up, upTree } from "../../data/site";

export default function Contributing() {
  return (
    <>
      <p>
        <strong>
          Sculta 仅通过{" "}
          <a href="https://github.com/wrong-nebula/sculta/issues" target="_blank" rel="noreferrer">
            GitHub Issues
          </a>{" "}
          接受贡献。
        </strong>{" "}
        欢迎提交 bug 报告、可复现示例、功能请求与设计提案。Pull Request 已禁用，改动由维护者实现。
      </p>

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
        贡献者指南说明了提交 issue 时应包含哪些内容、如何构建与测试 Sculta，以及指导开发的各项约束。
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
        本站内容译自上游 README 与文档中心，与上游项目无隶属关系。Sculta 本体的版权与许可归
        wrong-nebula 所有。
      </Callout>
    </>
  );
}
