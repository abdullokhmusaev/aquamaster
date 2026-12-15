// "How we work" steps (spec 03). TODO(owner): confirm each step (e.g. do you send a photo report?).
import type { L10n } from "./types";

export interface ProcessStep {
  title: L10n;
  text: L10n;
}

export const PROCESS: readonly ProcessStep[] = [
  {
    title: { uz: "Telegram‘da yozing", ru: "Напишите в Telegram" },
    text: {
      uz: "Botga yozing yoki raqamingizni qoldiring — o‘zimiz bog‘lanamiz.",
      ru: "Напишите боту или оставьте номер — мы сами свяжемся.",
    },
  },
  {
    title: { uz: "Maslahat", ru: "Консультация" },
    text: {
      uz: "Akvarium hajmi va holatini bilib olamiz, qulay vaqtni kelishamiz.",
      ru: "Уточняем объём и состояние аквариума, договариваемся об удобном времени.",
    },
  },
  {
    title: { uz: "Usta keladi", ru: "Приезд мастера" },
    text: {
      uz: "Mutaxassis uyingiz yoki ofisingizga keladi — Toshkent va viloyatlar.",
      ru: "Мастер приезжает домой или в офис — Ташкент и области.",
    },
  },
  {
    title: { uz: "Tozalash va suv tekshiruvi", ru: "Чистка и проверка воды" },
    text: {
      uz: "Akvariumni tozalaymiz, suvni almashtiramiz va sifatini tekshiramiz.",
      ru: "Чистим аквариум, меняем воду и проверяем её качество.",
    },
  },
  {
    title: { uz: "Foto-hisobot", ru: "Фотоотчёт" },
    text: {
      uz: "Natijani ko‘rsatamiz va parvarish bo‘yicha maslahat beramiz.",
      ru: "Показываем результат и даём советы по уходу.",
    },
  },
];
