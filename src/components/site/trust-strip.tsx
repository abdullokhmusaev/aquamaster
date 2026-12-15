import { TodoBadge } from "../ui/todo-badge";
import { CheckIcon } from "./icons";

interface TrustStripProps {
  facts: string[];
  stats: { value: string | null; label: string }[];
}

export function TrustStrip({ facts, stats }: TrustStripProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(12rem,1fr))]">
      {facts.map((f) => (
        <div key={f} className="flex items-center gap-3 rounded-[var(--radius-card)] bg-white p-4 shadow-[var(--shadow-card)]">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sea-100 text-sea-700">
            <CheckIcon />
          </span>
          <span className="font-bold">{f}</span>
        </div>
      ))}
      {stats.map((s) => (
        <div key={s.label} className="rounded-[var(--radius-card)] bg-white p-4 shadow-[var(--shadow-card)]">
          <p className="text-3xl font-extrabold text-sea-700">{s.value ?? <TodoBadge note="Real number from the owner" />}</p>
          <p className="font-semibold text-muted">{s.label}</p>
        </div>
      ))}
    </div>
  );
}
