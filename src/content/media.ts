// Look up optimized images (from `pnpm media:optimize`) by key, with known sizes → no layout shift.
import manifest from "./media.generated.json";
import type { L10n, MediaImage } from "./types";

interface ManifestEntry {
  src: string;
  width: number;
  height: number;
  blurDataURL: string;
}

const entries = manifest as Record<string, ManifestEntry>;

/** `image("gallery/tank-01-before", { uz, ru })`. Fails the build if the key is unknown. */
export function image(key: string, alt: L10n): MediaImage {
  const e = entries[key];
  if (!e) throw new Error(`Unknown media key "${key}" — run \`pnpm media:optimize\` (see scripts/optimize-media.ts)`);
  return { ...e, alt };
}
