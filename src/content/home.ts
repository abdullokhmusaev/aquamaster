// Home page copy. Uzbek drafts follow the owner's template; Russian is a draft translation.
// TODO(owner): review wording (uz + ru).
import type { L10n } from "./types";

export const HOME = {
  hero: {
    eyebrow: { uz: "Akvarium xizmatlari · 24/7", ru: "Услуги для аквариумов · 24/7" },
    title: { uz: "Akvarium tozalash Toshkentda — 24/7", ru: "Чистка аквариумов в Ташкенте — 24/7" },
    lead: {
      uz: "Uyingiz yoki ofisingizga borib akvariumni tozalaymiz, suvni almashtiramiz va uskunalarni sozlaymiz. Toshkent shahri va barcha viloyatlar.",
      ru: "Приезжаем домой или в офис: чистим аквариум, меняем воду, настраиваем оборудование. Ташкент и все области.",
    },
  },
} satisfies Record<string, Record<string, L10n>>;
