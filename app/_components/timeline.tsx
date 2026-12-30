import type { TimelineEntry } from "../_data/profile";

export function Timeline({
  heading,
  entries,
}: {
  heading: string;
  entries: TimelineEntry[];
}) {
  return (
    // Capped so that lines stay readable in a maximized window.
    <section className="@container mx-auto w-full max-w-3xl">
      <h1 className="text-[clamp(1.5rem,1rem+3cqi,2.25rem)] font-semibold tracking-tight">
        {heading}
      </h1>
      <ol className="mt-8 space-y-8 border-l border-foreground/15 pl-6">
        {entries.map((entry) => (
          <li key={`${entry.title}-${entry.organization}-${entry.period}`}>
            <p className="text-[clamp(0.8125rem,0.75rem+0.25cqi,1rem)] text-foreground/60">
              {entry.period}
            </p>
            <h2 className="mt-1 text-[clamp(1.125rem,0.9rem+0.8cqi,1.5rem)] font-medium">
              {entry.title}
            </h2>
            <p className="text-[clamp(0.9375rem,0.85rem+0.35cqi,1.125rem)] text-foreground/80">
              {entry.organization}
            </p>
            <p className="mt-2 text-[clamp(0.9375rem,0.85rem+0.35cqi,1.125rem)] leading-relaxed text-foreground/70">
              {entry.description}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
