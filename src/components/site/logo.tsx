import Link from "next/link";

/** Brand logo (outlined SVG, so no font needed). The SVGs carry 24px of built-in padding. */
export function Logo({ brand, href, invert }: { brand: string; href: string; invert?: boolean }) {
  return (
    <Link href={href} className="-ml-3 inline-flex min-h-11 items-center rounded-full">
      {/* eslint-disable-next-line @next/next/no-img-element -- static SVG, nothing to optimize */}
      <img
        src={invert ? "/brand/logo-horizontal-on-dark.svg" : "/brand/logo-horizontal.svg"}
        alt={brand}
        width={546}
        height={160}
        className="h-14 w-auto"
      />
    </Link>
  );
}
