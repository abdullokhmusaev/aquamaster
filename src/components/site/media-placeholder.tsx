import { cn } from "../ui/cn";
import { TodoBadge } from "../ui/todo-badge";

/** Fixed-ratio stand-in for owner media that isn't provided yet (no layout shift). */
export function MediaPlaceholder({ label, ratio = "4/3", className }: { label: string; ratio?: string; className?: string }) {
  return (
    <div
      style={{ aspectRatio: ratio }}
      className={cn(
        "relative grid place-items-center overflow-hidden rounded-[var(--radius-card)] bg-gradient-to-br from-sea-100 via-sea-50 to-sea-200 text-center",
        className,
      )}
    >
      <svg aria-hidden viewBox="0 0 200 60" className="absolute inset-x-0 bottom-0 w-full text-sea-300/60" preserveAspectRatio="none">
        <path d="M0 30 Q25 15 50 30 T100 30 T150 30 T200 30 V60 H0Z" fill="currentColor" />
      </svg>
      <p className="relative px-4 text-sm font-semibold text-sea-800">
        {label}
        <TodoBadge note="Photo/video from the owner" />
      </p>
    </div>
  );
}
