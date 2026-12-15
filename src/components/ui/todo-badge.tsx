/** Visible marker for content the owner still has to provide (never ships unnoticed). */
export function TodoBadge({ note }: { note: string }) {
  return (
    <span
      title={note}
      className="ml-1 inline-block rounded border border-dashed border-coral-500 bg-coral-50 px-1 align-middle text-[0.65rem] font-bold text-coral-700"
    >
      TODO(owner)
    </span>
  );
}
