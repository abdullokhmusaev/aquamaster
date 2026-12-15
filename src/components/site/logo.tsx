import Link from "next/link";

import { WaveMark } from "./icons";

/** Placeholder wordmark until the owner provides a logo (decision B12). */
export function Logo({ brand, href, invert }: { brand: string; href: string; invert?: boolean }) {
  return (
    <Link href={href} className="inline-flex min-h-11 items-center gap-2 rounded-full pr-2">
      <WaveMark className={invert ? "size-8 text-sea-400" : "size-8 text-sea-600"} />
      <span className={`text-lg font-extrabold tracking-tight ${invert ? "text-white" : "text-sea-950"}`}>{brand}</span>
    </Link>
  );
}
