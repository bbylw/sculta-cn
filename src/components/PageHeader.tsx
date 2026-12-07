import type { DocRoute } from "../routes";

export function PageHeader({ route }: { route: DocRoute }) {
  return (
    <header className="mb-8 border-b border-line pb-6">
      <p className="font-mono text-[11px] tracking-wider text-fg-dim uppercase">{route.group}</p>
      <h1 className="mt-2 text-[28px] leading-tight font-semibold tracking-tight sm:text-[32px]">
        {route.title}
      </h1>
      <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-fg-muted">
        {route.description}
      </p>
    </header>
  );
}
