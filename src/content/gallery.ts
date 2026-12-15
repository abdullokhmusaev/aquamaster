// Gallery: before/after pairs, photos, videos. TODO(owner): 15–30 before/after pairs (same angle,
// same light) and 5–10 short vertical videos. Add photos with `pnpm media:optimize`, then e.g.:
//
//   {
//     id: "tank-01",
//     serviceSlugs: ["aquarium-cleaning"],
//     location: { uz: "Toshkent, Chilonzor", ru: "Ташкент, Чиланзар" },
//     tankVolumeL: 200,
//     caption: { uz: "200 litrli akvarium tozalandi", ru: "Почистили аквариум на 200 л" },
//     before: image("gallery/tank-01-before", { uz: "Tozalashdan oldin", ru: "До чистки" }),
//     after: image("gallery/tank-01-after", { uz: "Tozalashdan keyin", ru: "После чистки" }),
//     featured: true,
//   },
import type { GalleryItem, MediaVideo } from "./types";

export const GALLERY: readonly GalleryItem[] = [];

/**
 * Videos (decision A7): Telegram channel posts or YouTube Shorts, loaded only on click. E.g.
 *   { id: "v1", kind: "telegram", src: "AquaMaster_01/123", title: { uz: "…", ru: "…" }, vertical: true }
 *   { id: "v2", kind: "youtube", src: "<youtube id>", title: { uz: "…", ru: "…" }, vertical: true }
 */
export const VIDEOS: readonly MediaVideo[] = [];

/** Hero loop (decision A7). TODO(owner): 8–15 s, muted, 720p MP4 ≤ 3 MB + poster image. */
export const HERO_VIDEO: { mp4: string; webm?: string; poster: string } | null = null;

export function featuredPairs(limit = 6): GalleryItem[] {
  return GALLERY.filter((g) => g.featured && g.before && g.after).slice(0, limit);
}
