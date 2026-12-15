// Content model for the static site (docs/specs/03-website.md → "Content model").
// Shaped like CMS collections so it can move into a CMS later without reshaping.
import type { AppLocale } from "~/i18n/routing";

export type Locale = AppLocale;
export type L10n<T = string> = Record<Locale, T>;

export interface MediaImage {
  src: string;
  width: number;
  height: number;
  alt: L10n;
  /** Tiny blurred preview (from `pnpm media:optimize`). */
  blurDataURL?: string;
}

/** Decision A7: where a video is hosted. */
export interface MediaVideo {
  id: string;
  kind: "file" | "youtube" | "telegram";
  /** File path, YouTube id, or Telegram post "AquaMaster_01/123". */
  src: string;
  poster?: MediaImage;
  title: L10n;
  vertical?: boolean;
  serviceSlugs?: string[];
}

export interface ServiceStep {
  title: L10n;
  text: L10n;
  image?: MediaImage;
}

export interface Service {
  slug: string;
  icon: string;
  featured: boolean;
  order: number;
  title: L10n;
  summary: L10n;
  intro: L10n;
  includes: L10n<string[]>;
  steps: ServiceStep[];
  image?: MediaImage;
  /** UZS, only if decision B9 = show prices. */
  priceFrom?: number;
  priceNote?: L10n;
  faqIds: string[];
  galleryIds: string[];
  videoIds: string[];
  seo: { title: L10n; description: L10n };
}

export interface GalleryItem {
  id: string;
  serviceSlugs: string[];
  location?: L10n;
  tankVolumeL?: number;
  caption: L10n;
  before?: MediaImage;
  after?: MediaImage;
  images?: MediaImage[];
  video?: MediaVideo;
  featured?: boolean;
}

export type FaqGroup = "price" | "service" | "fish" | "regions" | "other";

export interface FaqItem {
  id: string;
  group: FaqGroup;
  q: L10n;
  /** Answers must come from the owner — `null` until provided (rendered as TODO). */
  a: L10n | null;
}

export interface Testimonial {
  id: string;
  name: string;
  text: L10n;
  source: "telegram" | "instagram" | "google";
  image?: MediaImage;
}

export interface Region {
  id: string;
  name: L10n;
}

export interface TrustStat {
  /** null = not provided yet (rendered as TODO(owner)). */
  value: string | null;
  label: L10n;
}
