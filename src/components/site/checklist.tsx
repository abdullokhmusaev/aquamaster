import { CheckIcon } from "./icons";

export function Checklist({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3 rounded-2xl bg-surface p-4">
          <CheckIcon className="mt-0.5 size-5 shrink-0 text-sea-600" />
          <span className="font-semibold">{item}</span>
        </li>
      ))}
    </ul>
  );
}
