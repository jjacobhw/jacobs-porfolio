import type { TimelineEntry } from "../_data/profile";

export function Timeline({
  heading,
  entries,
}: {
  heading: string;
  entries: TimelineEntry[];
}) {
  return (
    <section>
      <h1 className="text-3xl font-semibold tracking-tight">{heading}</h1>
      <ol className="mt-8 space-y-8 border-l border-foreground/15 pl-6">
        {entries.map((entry) => (
          <li key={`${entry.title}-${entry.organization}-${entry.period}`}>
            <p className="text-sm text-foreground/60">{entry.period}</p>
            <h2 className="mt-1 text-lg font-medium">{entry.title}</h2>
            <p className="text-foreground/80">{entry.organization}</p>
            <p className="mt-2 leading-7 text-foreground/70">
              {entry.description}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
