import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { AGENT_ENTRY_POINTS, CONTRIBUTING, UPSTREAM_GUIDES } from "../../data/reference";
import { up, upTree } from "../../data/site";
import { DOC_ROUTES } from "../../routes";

export default function DocsIndex() {
  return (
    <>
      <h2 id="site">站内文档</h2>
      <p>下面这些页面覆盖上游 README 的全部章节，并补充了可以直接运行的示例与真实渲染结果。</p>
      <div className="my-5 grid gap-3 sm:grid-cols-2">
        {DOC_ROUTES.filter((route) => route.path !== "/docs").map((route) => (
          <Link
            key={route.path}
            to={route.path}
            className="no-doc-link group flex flex-col justify-between rounded-lg border border-line bg-panel p-4 no-underline transition-colors hover:border-accent"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[11px] text-accent">{route.group}</p>
                <ArrowRight
                  className="size-3.5 text-fg-dim transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-1 text-[15px] font-medium text-fg transition-colors group-hover:text-accent">
                {route.title}
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-fg-muted">{route.description}</p>
            </div>
          </Link>
        ))}
      </div>

      <h2 id="upstream">上游文档中心</h2>
      <p>
        更深入的内容（教程、how-to、参考与设计说明）位于上游仓库的{" "}
        <a href={up("docs/README.md")} target="_blank" rel="noreferrer">
          文档中心（docs/README.md）
        </a>
        。按目标挑选入口：
      </p>
      <div className="table-wrap my-4">
        <table>
          <thead>
            <tr>
              <th>目标</th>
              <th>指南</th>
            </tr>
          </thead>
          <tbody>
            {UPSTREAM_GUIDES.map((row) => (
              <tr key={row.goal}>
                <td>{row.goal}</td>
                <td>
                  {row.links.map((link, index) => (
                    <span key={link.path}>
                      {index > 0 ? " · " : ""}
                      <a href={up(link.path)} target="_blank" rel="noreferrer">
                        {link.label}
                      </a>
                    </span>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 id="agents">Agent 入口文件</h2>
      <p>这些文件随 sculta-3d 的 npm 包一起发布，专门为编码 Agent 调优：</p>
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

      <h2 id="contributing">贡献者文档与蓝图</h2>
      <ul className="my-4 space-y-2">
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
        归档的基准与工程报告（扩展基准报告、独立验证报告、各阶段审计等）仍保留在{" "}
        <a href={upTree("docs")} target="_blank" rel="noreferrer">
          上游 docs 目录
        </a>
        。
      </p>
    </>
  );
}
