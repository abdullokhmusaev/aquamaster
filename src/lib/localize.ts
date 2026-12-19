import type { LocalizedImage } from "~/components/site/before-after";
import type { ClipItem } from "~/components/site/clip-grid";
import type { FacadeVideo } from "~/components/site/video-facade";
import type { Locale, MediaImage, MediaVideo } from "~/content/types";

export function localizeImage(img: MediaImage, locale: Locale): LocalizedImage {
  return { src: img.src, width: img.width, height: img.height, alt: img.alt[locale], blurDataURL: img.blurDataURL };
}

export function localizeVideo(v: MediaVideo, locale: Locale): FacadeVideo {
  return {
    kind: v.kind,
    src: v.src,
    title: v.title[locale],
    vertical: v.vertical,
    poster: v.poster ? { src: v.poster.src, alt: v.poster.alt[locale], blurDataURL: v.poster.blurDataURL } : undefined,
  };
}

/** Self-hosted clip → poster tile + lazy player. `tags` = topic, plus "best" when featured. */
export function localizeClip(v: MediaVideo, locale: Locale): ClipItem {
  if (v.kind !== "file" || !v.poster || !v.width || !v.height) {
    throw new Error(`Clip "${v.id}" must be a self-hosted file with poster and size (use clip() from content/clips.ts)`);
  }
  return {
    id: v.id,
    src: v.src,
    title: v.title[locale],
    tags: [...(v.topic ? [v.topic] : []), ...(v.featured ? ["best"] : [])],
    width: v.width,
    height: v.height,
    durationSec: v.durationSec,
    poster: { src: v.poster.src, width: v.poster.width, height: v.poster.height },
  };
}
