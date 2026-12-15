import { TodoBadge } from "../ui/todo-badge";

interface FaqListProps {
  items: { id: string; q: string; a: string | null }[];
  todoLabel: string;
}

/** Native <details> accordion — accessible, no JS. */
export function FaqList({ items, todoLabel }: FaqListProps) {
  return (
    <div className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-white">
      {items.map((item) => (
        <details key={item.id} id={`faq-${item.id}`} className="group p-1">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-4 py-3 text-lg font-bold hover:bg-surface [&::-webkit-details-marker]:hidden">
            {item.q}
            <span aria-hidden className="text-2xl text-sea-600 transition group-open:rotate-45">
              +
            </span>
          </summary>
          <div className="px-4 pb-4 text-muted">
            {item.a ?? (
              <>
                {todoLabel}
                <TodoBadge note="Answer from the owner" />
              </>
            )}
          </div>
        </details>
      ))}
    </div>
  );
}
