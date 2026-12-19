// Self-hosted video clips (from `pnpm media:clips`) by key, with known sizes → no layout shift.
// The files themselves are served by nginx from NEXT_PUBLIC_MEDIA_BASE_URL, not by Next.js.
import { env } from "~/env";
import clipsManifest from "./clips.generated.json";
import type { ClipTopic, L10n, MediaVideo } from "./types";

interface ClipEntry {
  topic: string;
  file: string;
  poster: string;
  width: number;
  height: number;
  posterWidth: number;
  posterHeight: number;
  duration: number;
  bytes: number;
}

const entries = clipsManifest as Record<string, ClipEntry>;

/** `clip("showcase/post-011", { uz: "…", ru: "…" })`. Fails the build if the key is unknown. */
export function clip(key: string, title: L10n, opts: { featured?: boolean; serviceSlugs?: string[] } = {}): MediaVideo {
  const e = entries[key];
  if (!e) throw new Error(`Unknown clip "${key}" — run \`pnpm media:clips\` (see scripts/optimize-clips.ts)`);
  const base = env.NEXT_PUBLIC_MEDIA_BASE_URL;
  return {
    id: key,
    kind: "file",
    src: `${base}/${e.file}`,
    poster: { src: `${base}/${e.poster}`, width: e.posterWidth, height: e.posterHeight, alt: title },
    title,
    vertical: e.height > e.width,
    width: e.width,
    height: e.height,
    durationSec: e.duration,
    topic: e.topic as ClipTopic,
    ...opts,
  };
}
