# 03 — Website (MVP: static show-off site)

## Principles

1. **Show, don't tell.** Before/after pairs, short videos of the cleaning process, real team
   photos. Proof beats adjectives.
2. **Every page ends in one action:** open the Telegram bot (deep link with a page-specific
   payload). Secondary action: call (`tel:`).
3. **Mobile-first.** Most visitors come from Telegram/Instagram on Android over 4G. Design for a
   360 px wide screen first; desktop is the enhancement.
4. **Static.** All pages are statically generated from `src/content/*` and `messages/*.json`.
   No DB reads on the site.
5. **Bilingual.** Uzbek (Latin) is the default; Russian alongside (decision B8). Russian matters
   for Yandex and a large share of Tashkent search.

## Global layout

- **Header:** logo, nav (Xizmatlar, Ishlarimiz, Qanday ishlaymiz, Biz haqimizda, FAQ, Aloqa),
  language switch (UZ / RU), primary button "Telegram orqali yozish" → bot.
- **Sticky mobile CTA** (bottom bar on small screens): `Telegram` (bot) + `Qo‘ng‘iroq` (tel:).
- **Footer:** 24/7 badge, phones with names, Telegram channel, Instagram, bot, coverage line
  ("Toshkent shahri va barcha viloyatlar"), privacy link, ©.

## Sitemap and page specs

All routes exist under `/uz/...` and `/ru/...` (decision A6). Payload in brackets = deep-link
`start` value used by the page's CTAs (`w_<page>_<cta>`).

### Home `/` [w_home_*]
1. **Hero:** H1 with service + city + 24/7 (e.g. "Akvarium tozalash Toshkentda — 24/7"),
   subtitle, muted autoplay loop (poster first; see Media), CTAs: Telegram [w_home_hero], Call.
2. **Trust strip:** 24/7 · Toshkent + viloyatlar · uyga/ofisga chiqib xizmat · real numbers only
   (TODO(owner) placeholders until provided).
3. **Before/after showcase:** 3–6 featured pairs with an interactive slider → link to Gallery.
4. **Services grid:** cards → service pages.
5. **How we work:** 4–5 steps (Telegram'da yozing → maslahat → ustaga chiqish → tozalash va
   suv tekshiruvi → foto-hisobot).
6. **Videos:** 3–6 short vertical clips.
7. **Fish & food:** short teaser "Barcha turdagi baliqlar va ozuqalar — Telegram orqali buyurtma
   bering" [w_home_fish] (no shop).
8. **Testimonials** (only if real ones exist).
9. **Coverage:** Tashkent + list of regions.
10. **FAQ teaser** (4 questions) → FAQ page.
11. **Final CTA banner** [w_home_bottom] + links to channel and Instagram.

### Services hub `/services` [w_services_*]
Grid of all services with short descriptions and one image each.

### Service page `/services/[slug]` [w_svc-<slug>_*]
Template: problem/why → what's included (checklist) → process steps with photos → 2–3 before/after
pairs of that service → related videos → price block (decision B9) → service FAQ → CTA.
Generated with `generateStaticParams` from `src/content/services.ts`.

Proposed service pages (decision B10 confirms grouping):
1. `aquarium-cleaning` — Akvariumlarni tozalash (pillar page: longest, most media)
2. `water-change-testing` — Suvni almashtirish va sifatini tekshirish
3. `equipment-setup` — Filtr, nasos va yoritish uskunalarini sozlash
4. `design-decoration` — Bezatish, dizayn, o‘simliklar va dekoratsiyalar
5. `fish-care-feeding` — Baliqlarni parvarish qilish va oziqlantirish bo‘yicha maslahat
6. `fish-disease-consulting` — Baliqlar kasalliklari bo‘yicha maslahat
7. `home-service` — Uyga chiqib xizmat ko‘rsatish
8. `office-service` — Ofis va tashkilotlarga chiqib xizmat
9. `regional-service` — Viloyatlarda xizmat ko‘rsatish (Jizzax/Zomin trip footage)
(2026-12-18: 7 was split into 7–8 and 9 added — see decisions log.)
(+ fish & food sales as a section, not a page, until the shop exists)

### Gallery `/gallery` [w_gallery_*]
- Filter chips by service (client-side, no URL params needed for MVP).
- Before/after pairs (slider), photo grid with lightbox, video section.
- Each item: caption, service, location (district/region), optional tank volume.

### How we work `/how-we-work` [w_process_*]
Step-by-step process with photos/video per step, what tools/chemistry are safe for fish,
what the client gets afterwards, how 24/7 works, how regional visits work.

### About `/about` [w_about_*]
Story, team (Abraham, Noah + photos), equipment, values. Link to Telegram channel as "live
portfolio".

### FAQ `/faq` [w_faq_*]
Grouped questions (price, frequency, fish safety, do you take fish out, regions, payment, urgent
help). Content in `src/content/faq.ts`; draft questions OK, **answers must come from the owner**
(mark `TODO(owner)` otherwise).

### Contacts `/contacts` [w_contacts_*]
Big buttons: Telegram bot, call each phone, Telegram channel, Instagram. Hours: 24/7. Coverage.
QR code of the bot link for desktop visitors (generate at build time as SVG, e.g. `qrcode` package —
ask before adding).

### Privacy `/privacy`
Short plain-language notice: what the bot stores (Telegram id, name, username, language, phone if
shared), why (to contact you), how to ask for deletion (write to the bot/phone). Decision B14.

### `/book` (route handler, not a page)
`GET /book?src=<payload>` → 307 redirect to `https://t.me/<bot>?start=<validated payload or "w_book">`.
Use this short URL in printed materials and Instagram ("aquamaster.uz/book?src=ig_bio").

### Not in MVP
Shop, blog/knowledge base, region landing pages (add only when each region has real projects),
pricing calculator.

## Content model (`src/content/`)

```ts
// types.ts
export type Locale = "uz" | "ru";
export type L10n<T = string> = Record<Locale, T>;

export interface MediaImage { src: string; width: number; height: number; alt: L10n; }
export interface MediaVideo {
  kind: "file" | "youtube" | "telegram";      // decision A7
  src: string;                                  // file path, YouTube id, or "AquaMaster_01/123"
  poster?: MediaImage; title: L10n; vertical?: boolean;
}

export interface Service {
  slug: string; icon: string; featured: boolean; order: number;
  title: L10n; summary: L10n; intro: L10n;
  includes: L10n<string[]>; steps: { title: L10n; text: L10n; image?: MediaImage }[];
  priceFrom?: number;          // UZS, only if decision B9 = show prices
  priceNote?: L10n;
  faqIds: string[]; galleryIds: string[]; videoIds: string[];
  seo: { title: L10n; description: L10n };
}

export interface GalleryItem {
  id: string; serviceSlugs: string[]; location?: L10n; tankVolumeL?: number;
  caption: L10n; before?: MediaImage; after?: MediaImage; images?: MediaImage[]; video?: MediaVideo;
  featured?: boolean;
}

export interface FaqItem { id: string; group: "price" | "service" | "fish" | "regions" | "other";
  q: L10n; a: L10n; }
export interface Testimonial { id: string; name: string; text: L10n; source: "telegram" | "instagram" | "google";
  image?: MediaImage; }
```

`site.ts` holds brand name, phones (name + E.164 + display format), hours, social URLs (from env),
regions list, trust stats. The bot imports phones from here too.

Regions (`regions.ts`): Toshkent shahri, Toshkent viloyati, Andijon, Buxoro, Farg‘ona, Jizzax,
Xorazm, Namangan, Navoiy, Qashqadaryo, Qoraqalpog‘iston Respublikasi, Samarqand, Sirdaryo,
Surxondaryo (with Russian names).

## Media

**Images**
- Owner provides originals; run a one-off `scripts/optimize-media.ts` (sharp) to produce web
  versions: long edge ≤ 2000 px, quality ~80, WebP/JPEG; keep originals out of git.
- Render with `next/image` (`sizes` set correctly, `placeholder="blur"` for static imports).
- Before/after pairs must share aspect ratio; slider uses CSS `clip-path` + an accessible range
  input (keyboard + touch). No heavy slider library.
- Lightbox: native `<dialog>` or a small library (ask before adding).

**Video** (decision A7 — default below)
- Hero loop: self-hosted in `public/media/`, 8–15 s, muted, `playsInline autoPlay loop`,
  720p, H.264 MP4 (+ WebM), ≤ 3 MB, with poster image; don't autoplay on `prefers-reduced-motion`
  or Save-Data.
- Other videos: click-to-load facades (poster + play button; load the player only on click) for
  YouTube Shorts and/or Telegram post embeds (`data-telegram-post="AquaMaster_01/<id>"`) — this
  reuses channel content with zero hosting cost.
- Never commit large video files; if self-hosting many clips becomes necessary → Bunny Stream /
  Mux later.

## Design direction

- Bright, clean, "fresh water" feel: deep teal/aqua primary, coral or warm accent for CTAs,
  lots of white space, rounded cards, real photography over illustrations.
- Fonts with Latin + Cyrillic coverage (e.g. Manrope, Inter, Montserrat via `next/font`).
- Large tap targets (≥ 44 px), high contrast text (WCAG AA), visible focus states.
- Ask for logo/brand colors (decision B12) before finalizing tokens.

## SEO (M5)

- `generateMetadata` per page and locale; unique title/description; `alternates.languages`
  for uz/ru + `x-default`; canonical URLs.
- `sitemap.ts` with both locales; `robots.ts`.
- JSON-LD: `LocalBusiness` (name, telephone, `openingHours: "Mo-Su 00:00-23:59"`, `areaServed`
  regions, `sameAs` channel/Instagram; no street address unless decision B15 gives one),
  `Service` per service page, `FAQPage`, `BreadcrumbList`, `VideoObject` where applicable.
- `<html lang>` correct per locale (`uz`, `ru`).
- Russian keyword targets for `/ru` pages ("чистка аквариума Ташкент", "обслуживание аквариумов"),
  Uzbek for `/uz` ("akvarium tozalash Toshkent").
- Verification meta tags for Google Search Console and Yandex Webmaster via env.
- OpenGraph images per page (static images are fine).

## Performance budgets

- Lighthouse mobile performance ≥ 90 on Home and Gallery.
- LCP < 2.5 s on throttled 4G; CLS < 0.1 (all media has width/height).
- Hero poster ≤ 200 KB; gallery thumbnails ≤ 60 KB; JS on Home kept minimal (client components
  only for slider, lightbox, video facade, language switch, filters).
- Third-party scripts (analytics, embeds) load after interaction or with `afterInteractive`/`lazyOnload`.
