// All bot copy. Sent as PLAIN TEXT (no parse_mode) — no escaping needed.
// Uzbek is Latin script with the owner's apostrophe style: o‘ g‘ (U+2018).
//
// TODO(owner): review — decision B3. The Uzbek welcome template is the owner's text verbatim;
// the other Uzbek texts are drafts from the spec; ALL Russian texts are drafts translated by Claude.
import { BRAND_NAME, PRODUCTION_SITE_URL } from "~/content/site";
import { parseContactPhones, type ContactPhone } from "~/lib/contact-phones";
import { isPublicHttpsUrl } from "./urls";

export type BotLocale = "uz" | "ru";

/** Decision B7: Russian for ru/uk/be Telegram clients, Uzbek for everyone else. */
export function pickLocale(languageCode: string | null | undefined): BotLocale {
  const lang = (languageCode ?? "").toLowerCase().split("-")[0];
  return lang === "ru" || lang === "uk" || lang === "be" ? "ru" : "uz";
}

function phoneLines(phones: readonly ContactPhone[]): string {
  return phones.map((p) => `📱 ${p.e164} — ${p.name}`).join("\n");
}

/** Website shown in the welcome text: NEXT_PUBLIC_SITE_URL if public https, else production. */
export function publicSiteUrl(siteUrl: string | undefined): string {
  return (isPublicHttpsUrl(siteUrl) ? siteUrl : PRODUCTION_SITE_URL).replace(/\/+$/, "");
}

const welcome: Record<BotLocale, (phones: readonly ContactPhone[], site: string) => string> = {
  uz: (phones, site) => `✨ ${BRAND_NAME} — AKVARIUM XIZMATLARI ✨

🐟 BIZNING XIZMATLARIMIZ:

🔹 Barcha turdagi baliqlarni sotish
🔹 Baliqlar uchun sifatli ozuqalar sotish
🔹 Akvariumlarni tozalash
🔹 Baliqlarni parvarish qilish
🔹 Baliqlar kasalliklari bo‘yicha maslahat
🔹 Akvariumlarni bezatish va dizayn qilish
🔹 Suvni almashtirish va sifatini tekshirish
🔹 Filtr, nasos va yoritish uskunalarini sozlash
🔹 Akvarium o‘simliklari va dekoratsiyalari
🔹 Baliqlarni oziqlantirish bo‘yicha maslahat
🔹 Uy va ofislarga borib xizmat ko‘rsatish

🐠 BARCHA TURDAGI BALIQLAR SOTILADI!

🚗 TOSHKENT SHAHRI VA BARCHA VILOYATLARGA XIZMAT!

🕒 24/7 — 24 SOAT, 7 KUN XIZMATINGIZDAMIZ!

💎 Akvariumingiz biz bilan doimo toza va chiroyli!

📞 MUROJAAT UCHUN:
${phoneLines(phones)}

🌐 Veb-sayt: ${site}

🌊 ${BRAND_NAME} — SOG‘LOM BALIQ, GO‘ZAL AKVARIUM! 🐠`,

  ru: (phones, site) => `✨ ${BRAND_NAME} — УСЛУГИ ДЛЯ АКВАРИУМОВ ✨

🐟 НАШИ УСЛУГИ:

🔹 Продажа всех видов рыб
🔹 Продажа качественных кормов для рыб
🔹 Чистка аквариумов
🔹 Уход за рыбами
🔹 Консультации по болезням рыб
🔹 Оформление и дизайн аквариумов
🔹 Замена воды и проверка её качества
🔹 Настройка фильтров, насосов и освещения
🔹 Аквариумные растения и декорации
🔹 Консультации по кормлению рыб
🔹 Выезд на дом и в офис

🐠 ПРОДАЁМ ВСЕ ВИДЫ РЫБ!

🚗 РАБОТАЕМ ПО ТАШКЕНТУ И ВСЕМ ОБЛАСТЯМ!

🕒 24/7 — РАБОТАЕМ 24 ЧАСА, 7 ДНЕЙ В НЕДЕЛЮ!

💎 С нами ваш аквариум всегда чистый и красивый!

📞 ДЛЯ СВЯЗИ:
${phoneLines(phones)}

🌐 Сайт: ${site}

🌊 ${BRAND_NAME} — ЗДОРОВЫЕ РЫБЫ, КРАСИВЫЙ АКВАРИУМ! 🐠`,
};

const texts = {
  uz: {
    phonePrompt: `📞 Biz siz bilan o‘zimiz bog‘lanamiz!
Telefon raqamingizni qoldiring — pastdagi «📱 Raqamni yuborish» tugmasini bosing yoki raqamni yozib yuboring.

🔒 Raqamingiz faqat siz bilan bog‘lanish uchun ishlatiladi.`,
    sendPhoneButton: "📱 Raqamni yuborish",
    laterButton: "Keyinroq",
    phonePlaceholder: "+998 90 123 45 67",
    thankYou: `✅ Rahmat! Raqamingiz qabul qilindi.
Mutaxassisimiz tez orada siz bilan bog‘lanadi. Biz 24/7 ishlaymiz 🐠`,
    later: `Yaxshi! Istalgan vaqtda /start buyrug‘ini bosib raqamingizni qoldirishingiz mumkin.
Savollaringiz bo‘lsa, shu yerga yozing 👇`,
    invalidPhone:
      "Raqam noto‘g‘ri ko‘rinadi 🤔 Iltimos, +998 XX XXX XX XX formatida yozing yoki «📱 Raqamni yuborish» tugmasini bosing.",
    ack: "Rahmat! Xabaringiz mutaxassislarimizga yetkazildi, tez orada javob beramiz 🐠",
    buttons: {
      website: "🌐 Veb-sayt",
      gallery: "📸 Ishlarimiz",
      channel: "📢 Telegram kanal",
      instagram: "📷 Instagram",
    },
    startCommand: "Boshlash",
    /** ≤ 120 chars — shown on the bot's profile and in shares. */
    shortDescription:
      "Akvarium xizmatlari: tozalash, bezatish, baliqlar va ozuqalar. Toshkent va viloyatlar, 24/7 🐠",
    /** ≤ 512 chars — shown in the empty chat before the user taps Start. */
    description: `${BRAND_NAME} — akvarium xizmatlari: tozalash, suvni almashtirish, uskunalarni sozlash, bezatish, baliqlar va ozuqalar.

🚗 Toshkent shahri va barcha viloyatlar
🕒 24/7

«Start» tugmasini bosing — mutaxassisimiz siz bilan bog‘lanadi 🐠`,
  },
  ru: {
    phonePrompt: `📞 Мы сами свяжемся с вами!
Оставьте номер телефона — нажмите кнопку «📱 Отправить номер» внизу или напишите номер сообщением.

🔒 Номер используется только для связи с вами.`,
    sendPhoneButton: "📱 Отправить номер",
    laterButton: "Позже",
    phonePlaceholder: "+998 90 123 45 67",
    thankYou: `✅ Спасибо! Номер получен.
Наш специалист скоро свяжется с вами. Мы работаем 24/7 🐠`,
    later: `Хорошо! Оставить номер можно в любой момент — просто нажмите /start.
Если есть вопросы, пишите сюда 👇`,
    invalidPhone:
      "Похоже, номер указан неверно 🤔 Напишите его в формате +998 XX XXX XX XX или нажмите кнопку «📱 Отправить номер».",
    ack: "Спасибо! Ваше сообщение передано специалистам, скоро ответим 🐠",
    buttons: {
      website: "🌐 Сайт",
      gallery: "📸 Наши работы",
      channel: "📢 Telegram-канал",
      instagram: "📷 Instagram",
    },
    startCommand: "Начать",
    shortDescription:
      "Услуги для аквариумов: чистка, оформление, рыбы и корма. Ташкент и все области, 24/7 🐠",
    description: `${BRAND_NAME} — услуги для аквариумов: чистка, замена воды, настройка оборудования, оформление, рыбы и корма.

🚗 Ташкент и все области Узбекистана
🕒 24/7

Нажмите «Start» — наш специалист свяжется с вами 🐠`,
  },
} as const;

export type BotTexts = (typeof texts)[BotLocale] & { welcome: string };

/**
 * `phones` defaults to NEXT_PUBLIC_CONTACT_PHONES (validated at bot startup by `botEnv()`),
 * `siteUrl` to NEXT_PUBLIC_SITE_URL (falls back to https://aquamaster.uz, see `publicSiteUrl`).
 */
export function t(
  locale: BotLocale,
  phones: readonly ContactPhone[] = parseContactPhones(process.env.NEXT_PUBLIC_CONTACT_PHONES),
  siteUrl: string | undefined = process.env.NEXT_PUBLIC_SITE_URL,
): BotTexts {
  return { ...texts[locale], welcome: welcome[locale](phones, publicSiteUrl(siteUrl)) };
}

/** "Later" button labels in every locale (the user may have switched app language mid-flow). */
export const LATER_BUTTON_LABELS: ReadonlySet<string> = new Set(
  (Object.keys(texts) as BotLocale[]).map((l) => texts[l].laterButton),
);

export const BOT_LOCALES = Object.keys(texts) as BotLocale[];

/** Staff-group notification copy (Uzbek only — decision B7). Plain text. */
export const staffTexts = {
  newPerson: "🆕 Yangi potensial mijoz",
  returning: "🔁 Qayta /start",
  phoneShared: "📞 Raqam qoldirildi — qo‘ng‘iroq qiling!",
  sourceContact: "Telegram kontakt ✅",
  sourceTyped: "qo‘lda yozilgan ✍️",
  verifiedKept: (verified: string) => `⚠️ Tasdiqlangan raqam saqlandi: ${verified}`,
  foreignContact: (name: string) => `⚠️ Boshqa odamning kontakti yuborildi (${name})`,
  idLabel: "🆔",
  languageLabel: "🌐 Til:",
  sourceLabel: "🔗 Manba:",
  directSource: "to‘g‘ridan-to‘g‘ri",
  stageLabel: "🏷 Holat:",
  stagePotential: "potensial mijoz",
  stageClient: "mijoz",
  phoneLabel: "📱",
  timeLabel: "🕒",
  messageHeader: "💬",
  writeButton: "💬 Yozish",
  chatId: (id: number) => `Chat ID: ${id}`,
} as const;
