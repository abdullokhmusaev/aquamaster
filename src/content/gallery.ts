// Gallery: before/after pairs, photos, videos. TODO(owner): 15–30 before/after pairs (same angle,
// same light). Add photos with `pnpm media:optimize`, then e.g.:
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
import { clip } from "./clips";
import type { GalleryItem, MediaVideo } from "./types";

export const GALLERY: readonly GalleryItem[] = [];

/**
 * Video clips from the Telegram channel, re-encoded for the web (`pnpm media:clips`). Titles are plain
 * descriptions of what the clip shows. Only the poster loads with the page; the video loads when a
 * visitor opens it. `featured` = the "best works" shown first on /gallery.
 *
 * Which clip goes on which page: `Service.videoIds` (services.ts) and `HOME_VIDEO_IDS` below.
 */
export const VIDEOS: readonly MediaVideo[] = [
  // ── Jizzax viloyati, Zomin tumani (18.11.2026): large display aquariums ────────────────────────
  clip("jizzakh-zomin-trip/post-027", { uz: "Jizzax viloyatiga yo‘l", ru: "В дороге в Джизакскую область" }),
  clip("jizzakh-zomin-trip/post-028", { uz: "Zomin tumaniga yetib keldik", ru: "Приехали в Зоминский район" }),
  clip("jizzakh-zomin-trip/post-031", { uz: "Katta akvariumlar zali", ru: "Зал с большими аквариумами" }, { featured: true }),
  clip("jizzakh-zomin-trip/post-034", { uz: "Qumni sifon bilan tozalash", ru: "Чистка песка сифоном" }),
  clip("jizzakh-zomin-trip/post-035", { uz: "Yuvilgan marjon va o‘simliklar", ru: "Промытые кораллы и растения" }),
  clip("jizzakh-zomin-trip/post-036", { uz: "Marjon va toshlarni joyiga qo‘yish", ru: "Расставляем кораллы и камни" }),
  clip("jizzakh-zomin-trip/post-037", { uz: "Uzun akvariumni tozalash", ru: "Чистка длинного аквариума" }),
  clip("jizzakh-zomin-trip/post-038", { uz: "Tozalangan marjonli akvarium", ru: "Вычищенный аквариум с кораллами" }, { featured: true }),
  clip("jizzakh-zomin-trip/post-040", { uz: "Uchuvchi orolli akvarium", ru: "Аквариум с парящим островом" }),
  clip("jizzakh-zomin-trip/post-041", { uz: "Uchuvchi orol va sharshara", ru: "Парящий остров и водопад" }, { featured: true }),

  // ── Uyda ───────────────────────────────────────────────────────────────────────────────────────
  clip("home-service/post-019", { uz: "Katta akvarium tubini tozalash", ru: "Чистка дна большого аквариума" }),
  clip("home-service/post-043", { uz: "Usta xizmat haqida gapiradi", ru: "Мастер рассказывает об услуге" }),
  clip("home-service/post-055", { uz: "Uydagi akvarium parvarishi", ru: "Уход за аквариумом дома" }),
  clip("home-service/post-058", { uz: "Baliqlarni vaqtincha idishga ko‘chirish", ru: "Рыб временно пересаживают в ёмкости" }),
  clip("home-service/post-062", { uz: "Gruntni sifon bilan tozalash", ru: "Чистка грунта сифоном" }),
  clip("home-service/post-068", { uz: "Usta akvariumni tozalamoqda", ru: "Мастер чистит аквариум" }),
  clip("home-service/post-069", { uz: "Uy akvariumi", ru: "Домашний аквариум" }),
  clip("home-service/post-071", { uz: "Filtr va isitgichni tekshirish", ru: "Проверка фильтра и обогревателя" }),
  clip("home-service/post-084", { uz: "Tozalangan katta akvarium", ru: "Вычищенный большой аквариум" }),
  clip("home-service/post-085", { uz: "Ikki akvarium va filtrlarni yuvish", ru: "Чистка двух аквариумов и промывка фильтров" }),
  clip("home-service/post-090", { uz: "Suvni almashtirish va filtrni tozalash", ru: "Замена воды и чистка фильтра" }),
  clip("home-service/post-093", { uz: "Bonsay daraxtchali akvarium", ru: "Аквариум с деревцами-бонсай" }, { featured: true }),
  clip("home-service/post-094", { uz: "Grunt sifoni ishda", ru: "Сифон грунта в работе" }),

  // ── Ofis, do‘kon va muassasalarda ──────────────────────────────────────────────────────────────
  clip("offices-and-public/post-056", { uz: "Do‘kondagi akvarium", ru: "Аквариум в магазине" }),
  clip("offices-and-public/post-057", { uz: "Do‘kon akvariumi: baliqlar va o‘simliklar", ru: "Аквариум магазина: рыбы и растения" }),
  clip("offices-and-public/post-072", { uz: "Ofis akvariumi tozalandi", ru: "Почищен офисный аквариум" }),
  clip("offices-and-public/post-073", { uz: "Muassasada akvarium tozalash", ru: "Чистка аквариума в учреждении" }),
  clip("offices-and-public/post-074", { uz: "Oltin baliqlar akvariumi tozalanmoqda", ru: "Чистка аквариума с золотыми рыбками" }),
  clip("offices-and-public/post-075", { uz: "Oqqushli dekorli akvarium", ru: "Аквариум с декором в виде лебедей" }),

  // ── Oldin va keyin ─────────────────────────────────────────────────────────────────────────────
  clip("before-after/post-066", { uz: "Oldin: yashil suv va yosun", ru: "До: зелёная вода и водоросли" }),
  clip("before-after/post-067", { uz: "Keyin: toza va tiniq akvarium", ru: "После: чистый и прозрачный аквариум" }, { featured: true }),
  clip("before-after/post-086", { uz: "Loyqa akvarium tozalanmoqda", ru: "Чистка мутного аквариума" }),
  clip("before-after/post-087", { uz: "Yashil suvli akvarium tozalanmoqda", ru: "Чистка аквариума с зелёной водой" }),

  // ── Dekor va hovuz ─────────────────────────────────────────────────────────────────────────────
  clip("decor-and-outdoor/post-017", { uz: "Marjon va toshlarni yuvish", ru: "Промывка кораллов и камней" }),
  clip("decor-and-outdoor/post-051", { uz: "Bog‘dagi hovuzni tozalash", ru: "Чистка садового пруда" }),
  clip("decor-and-outdoor/post-098", { uz: "Marjonlarni akvariumdan olish", ru: "Достаём кораллы из аквариума" }),

  // ── Tayyor akvariumlar ─────────────────────────────────────────────────────────────────────────
  clip("showcase/post-008", { uz: "Marjon kamarli akvarium", ru: "Аквариум с аркой из кораллов" }, { featured: true }),
  clip("showcase/post-011", { uz: "Rang-barang marjonli akvarium", ru: "Яркий аквариум с кораллами" }, { featured: true }),
  clip("showcase/post-016", { uz: "Okean tubi fonli akvarium", ru: "Аквариум с фоном морского дна" }, { featured: true }),
  clip("showcase/post-018", { uz: "Shisha toshli akvarium", ru: "Аквариум со стеклянными камнями" }),
  clip("showcase/post-045", { uz: "Qizil o‘simlikli akvarium", ru: "Аквариум с красными растениями" }),
  clip("showcase/post-046", { uz: "Katta burchakli akvarium", ru: "Большой угловой аквариум" }),
  clip("showcase/post-070", { uz: "Yorug‘lanuvchi toshli baland akvarium", ru: "Высокий аквариум со светящимися камнями" }),
  clip("showcase/post-081", { uz: "Klassik tumbali akvarium", ru: "Аквариум на классической тумбе" }, { featured: true }),
  clip("showcase/post-095", { uz: "Xattotlik bezakli akvarium", ru: "Аквариум с каллиграфическим декором" }),
];

export function getVideos(ids: readonly string[]): MediaVideo[] {
  return ids.map((id) => VIDEOS.find((v) => v.id === id)).filter((v): v is MediaVideo => Boolean(v));
}

/** The three clips on the home page (Ish jarayoni videoda). */
export const HOME_VIDEO_IDS = ["jizzakh-zomin-trip/post-041", "showcase/post-011", "before-after/post-067"] as const;

/** Hero loop (decision A7). TODO(owner): 8–15 s, muted, 720p MP4 ≤ 3 MB + poster image. */
export const HERO_VIDEO: { mp4: string; webm?: string; poster: string } | null = null;

export function featuredPairs(limit = 6): GalleryItem[] {
  return GALLERY.filter((g) => g.featured && g.before && g.after).slice(0, limit);
}
