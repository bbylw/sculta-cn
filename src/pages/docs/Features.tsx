import { ArrowDownRight } from "lucide-react";
import { Rich } from "../../components/Rich";
import { FEATURES } from "../../data/features";

export default function Features() {
  return (
    <>
      <h2 id="overview">能力一览</h2>
      <p>
        Sculta 的能力可以归成六块：语言、内核、约束与
        lint、渲染、导入导出，以及一个可选的无头服务器。
      </p>
      <ul className="my-5 grid list-none gap-2.5 pl-0 sm:grid-cols-2">
        {FEATURES.map((feature) => (
          <li key={feature.id} className="!mt-0">
            <a
              href={`#${feature.id}`}
              className="no-doc-link group flex h-full flex-col justify-between rounded-lg border border-line bg-panel px-4 py-3.5 no-underline transition-colors hover:border-accent"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-fg transition-colors group-hover:text-accent">
                  <span className="mr-2 font-mono text-[11px] text-accent">{feature.index}</span>
                  {feature.title}
                </span>
                <ArrowDownRight
                  className="size-3.5 text-fg-dim transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:text-accent"
                  aria-hidden="true"
                />
              </div>
              <span className="mt-1.5 block font-mono text-[11.5px] text-fg-dim">
                {feature.tags.join(" · ")}
              </span>
            </a>
          </li>
        ))}
      </ul>

      {FEATURES.map((feature) => (
        <section key={feature.id}>
          <h3 id={feature.id}>
            <span className="mr-2 rounded border border-line bg-elevated px-1.5 py-0.5 font-mono text-[11px] text-accent">
              {feature.index}
            </span>
            {feature.title}
          </h3>
          {feature.body.map((paragraph, index) => (
            <p key={index}>
              <Rich segments={paragraph} />
            </p>
          ))}
        </section>
      ))}
    </>
  );
}
