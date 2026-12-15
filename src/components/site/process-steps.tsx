import { cn } from "../ui/cn";

interface ProcessStepsProps {
  steps: { title: string; text: string }[];
  invert?: boolean;
}

/** Numbered steps; horizontal on desktop, vertical timeline on mobile. */
export function ProcessSteps({ steps, invert }: ProcessStepsProps) {
  return (
    <ol className="grid gap-4 md:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]">
      {steps.map((s, i) => (
        <li
          key={s.title}
          className={cn(
            "relative rounded-[var(--radius-card)] p-5",
            invert ? "bg-white/5 ring-1 ring-white/10" : "bg-white shadow-[var(--shadow-card)]",
          )}
        >
          <span
            aria-hidden
            className={cn(
              "mb-3 grid size-10 place-items-center rounded-full text-lg font-extrabold",
              invert ? "bg-sea-400 text-sea-950" : "bg-sea-700 text-white",
            )}
          >
            {i + 1}
          </span>
          <h3 className={cn("font-extrabold", invert ? "text-white" : "text-ink")}>{s.title}</h3>
          <p className={cn("mt-1", invert ? "text-sea-100" : "text-muted")}>{s.text}</p>
        </li>
      ))}
    </ol>
  );
}
