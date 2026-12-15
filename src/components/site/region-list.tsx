import { PinIcon } from "./icons";

export function RegionList({ regions }: { regions: { id: string; name: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {regions.map((r) => (
        <li key={r.id} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 font-semibold shadow-sm ring-1 ring-line">
          <PinIcon className="size-4 text-sea-600" />
          {r.name}
        </li>
      ))}
    </ul>
  );
}
