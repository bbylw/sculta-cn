import type { DocRoute } from "../routes";

export function PageHeader({ route }: { route: DocRoute }) {
  return (
    <header className="mb-8 border-b border-line pb-6">
      <span className="inline-block rounded border border-line bg-panel px-2 py-0.5 font-mono text-[11px] tracking-wider text-accent uppercase">
        {route.group}
      </span>
      <h1 className="mt-2.5 text-[28px] leading-tight font-semibold tracking-tight sm:text-[32px]">
        {route.title}
      </h1>
      <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-fg-muted">
        {route.description}
      </p>
    </header>
  );
}
