import type { LocalizedImage } from "~/components/site/before-after";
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
