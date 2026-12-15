// FAQ. Draft questions; ANSWERS MUST COME FROM THE OWNER — `a: null` renders a TODO(owner) marker
// and is excluded from FAQPage structured data.
import type { FaqItem } from "./types";

export const FAQ: readonly FaqItem[] = [
  {
    id: "price",
    group: "price",
    q: { uz: "Akvariumni tozalash qancha turadi?", ru: "Сколько стоит чистка аквариума?" },
    a: null, // TODO(owner)
  },
  {
    id: "payment",
    group: "price",
    q: { uz: "Qanday to‘lash mumkin?", ru: "Как можно оплатить?" },
    a: null, // TODO(owner)
  },
  {
    id: "frequency",
    group: "service",
    q: { uz: "Akvariumni qanchalik tez-tez tozalash kerak?", ru: "Как часто нужно чистить аквариум?" },
    a: null, // TODO(owner)
  },
  {
    id: "duration",
    group: "service",
    q: { uz: "Tozalash qancha vaqt oladi?", ru: "Сколько времени занимает чистка?" },
    a: null, // TODO(owner)
  },
  {
    id: "fish-out",
    group: "fish",
    q: { uz: "Tozalash vaqtida baliqlarni olib qo‘yasizmi?", ru: "Вы вынимаете рыб во время чистки?" },
    a: null, // TODO(owner)
  },
  {
    id: "fish-safe",
    group: "fish",
    q: { uz: "Tozalash baliqlar uchun xavfsizmi?", ru: "Безопасна ли чистка для рыб?" },
    a: null, // TODO(owner)
  },
  {
    id: "regions",
    group: "regions",
    q: { uz: "Viloyatlarga ham borasizmi?", ru: "Вы выезжаете в области?" },
    a: null, // TODO(owner)
  },
  {
    id: "urgent",
    group: "other",
    q: { uz: "Shoshilinch yordam kerak bo‘lsa-chi?", ru: "Что делать, если нужна срочная помощь?" },
    a: null, // TODO(owner)
  },
];

export function getFaq(ids: readonly string[]): FaqItem[] {
  return ids.map((id) => FAQ.find((f) => f.id === id)).filter((f): f is FaqItem => Boolean(f));
}
