import type { Region } from "./types";

/** Service area: Tashkent city + all regions (owner's template). */
export const REGIONS: readonly Region[] = [
  { id: "tashkent-city", name: { uz: "Toshkent shahri", ru: "г. Ташкент" } },
  { id: "tashkent-region", name: { uz: "Toshkent viloyati", ru: "Ташкентская область" } },
  { id: "andijan", name: { uz: "Andijon", ru: "Андижан" } },
  { id: "bukhara", name: { uz: "Buxoro", ru: "Бухара" } },
  { id: "fergana", name: { uz: "Farg‘ona", ru: "Фергана" } },
  { id: "jizzakh", name: { uz: "Jizzax", ru: "Джизак" } },
  { id: "khorezm", name: { uz: "Xorazm", ru: "Хорезм" } },
  { id: "namangan", name: { uz: "Namangan", ru: "Наманган" } },
  { id: "navoiy", name: { uz: "Navoiy", ru: "Навои" } },
  { id: "kashkadarya", name: { uz: "Qashqadaryo", ru: "Кашкадарья" } },
  { id: "karakalpakstan", name: { uz: "Qoraqalpog‘iston Respublikasi", ru: "Республика Каракалпакстан" } },
  { id: "samarkand", name: { uz: "Samarqand", ru: "Самарканд" } },
  { id: "syrdarya", name: { uz: "Sirdaryo", ru: "Сырдарья" } },
  { id: "surkhandarya", name: { uz: "Surxondaryo", ru: "Сурхандарья" } },
];
