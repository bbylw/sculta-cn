import { Link } from "react-router";
import { SITE, up } from "../data/site";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-panel/60">
      <div className="mx-auto grid max-w-[1440px] gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <p className="font-mono text-[13px] font-semibold tracking-[0.06em]">SCULTA 中文站</p>
          <p className="mt-2 max-w-md text-[13px] leading-relaxed text-fg-muted">
            第三方中文文档站，内容译自上游 README 与文档中心。Sculta 本体由 wrong-nebula 开发，采用{" "}
            <a
              href={SITE.licenseUrl}
              target="_blank"
              rel="noreferrer"
              className="text-accent underline decoration-accent/40 underline-offset-3 hover:decoration-accent"
            >
              {SITE.license}
            </a>{" "}
            许可。
          </p>
        </div>

        <div>
          <p className="font-mono text-[11px] tracking-wider text-fg-dim uppercase">站内</p>
          <ul className="mt-3 space-y-2 text-[13px] text-fg-muted">
            <li>
              <Link to="/docs" className="transition-colors hover:text-fg">
                文档索引
              </Link>
            </li>
            <li>
              <Link to="/docs/quickstart" className="transition-colors hover:text-fg">
                快速开始
              </Link>
            </li>
            <li>
              <Link to="/docs/benchmarks" className="transition-colors hover:text-fg">
                基准测试
              </Link>
            </li>
            <li>
              <Link to="/playground" className="transition-colors hover:text-fg">
                在线试玩
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="font-mono text-[11px] tracking-wider text-fg-dim uppercase">上游</p>
          <ul className="mt-3 space-y-2 text-[13px] text-fg-muted">
            <li>
              <a
                href={SITE.repo}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-fg"
              >
                GitHub 仓库
              </a>
            </li>
            <li>
              <a
                href={SITE.npm}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-fg"
              >
                npm · sculta-3d
              </a>
            </li>
            <li>
              <a
                href={SITE.releases}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-fg"
              >
                GitHub Releases
              </a>
            </li>
            <li>
              <a
                href={up("README.md")}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-fg"
              >
                上游 README
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-4 font-mono text-[11px] text-fg-dim sm:px-6 lg:px-8">
          <span>Sculta v{SITE.version} · 中文文档</span>
          <span>本站与上游项目无隶属关系</span>
        </div>
      </div>
    </footer>
  );
}
