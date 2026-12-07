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
      <ul className="my-4 grid gap-2 sm:grid-cols-2">
        {FEATURES.map((feature) => (
          <li key={feature.id} className="rounded-lg border border-line bg-panel px-4 py-3">
            <a
              href={`#${feature.id}`}
              className="font-medium text-fg no-underline hover:text-accent"
            >
              <span className="mr-2 font-mono text-[11px] text-fg-dim">{feature.index}</span>
              {feature.title}
            </a>
            <span className="mt-1 block text-[13px] text-fg-muted">{feature.tags.join(" · ")}</span>
          </li>
        ))}
      </ul>

      {FEATURES.map((feature) => (
        <section key={feature.id}>
          <h3 id={feature.id}>
            <span className="mr-2 font-mono text-[12px] text-fg-dim">{feature.index}</span>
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
