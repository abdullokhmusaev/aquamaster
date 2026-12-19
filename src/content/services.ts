// Services (decision B10: 7 pages). Titles follow the owner's template lines.
// TODO(owner): review all descriptions/checklists (uz + ru drafts) and give "from" prices (B9).
import type { Service } from "./types";

export const SERVICES: readonly Service[] = [
  {
    slug: "aquarium-cleaning",
    icon: "🧽",
    featured: true,
    order: 1,
    title: { uz: "Akvariumlarni tozalash", ru: "Чистка аквариумов" },
    summary: {
      uz: "Shisha, grunt, filtr va dekoratsiyalarni baliqlar uchun xavfsiz tozalash.",
      ru: "Безопасная для рыб чистка стёкол, грунта, фильтра и декораций.",
    },
    intro: {
      uz: "Loyqa suv, shishadagi dog‘lar va yoqimsiz hid — akvariumni tozalash vaqti kelganining belgisi. Mutaxassisimiz uyingiz yoki ofisingizga kelib, baliqlarga zarar yetkazmasdan akvariumni tartibga keltiradi.",
      ru: "Мутная вода, налёт на стёклах и неприятный запах — признаки того, что аквариуму нужна чистка. Наш мастер приедет домой или в офис и наведёт порядок, не навредив рыбам.",
    },
    includes: {
      uz: [
        "Shishalarni ichkaridan va tashqaridan tozalash",
        "Gruntni sifon bilan tozalash",
        "Filtrni yuvish va tekshirish",
        "Dekoratsiya va o‘simliklarni tozalash",
        "Suvning bir qismini almashtirish",
        "Suv sifatini tekshirish",
      ],
      ru: [
        "Чистка стёкол изнутри и снаружи",
        "Очистка грунта сифоном",
        "Промывка и проверка фильтра",
        "Чистка декораций и растений",
        "Частичная замена воды",
        "Проверка качества воды",
      ],
    },
    steps: [
      {
        title: { uz: "Ko‘rik", ru: "Осмотр" },
        text: {
          uz: "Akvarium, baliqlar va uskunalar holatini ko‘rib chiqamiz.",
          ru: "Осматриваем аквариум, рыб и оборудование.",
        },
      },
      {
        title: { uz: "Tozalash", ru: "Чистка" },
        text: {
          uz: "Shisha, grunt, filtr va dekoratsiyalarni tozalaymiz.",
          ru: "Чистим стёкла, грунт, фильтр и декорации.",
        },
      },
      {
        title: { uz: "Suv", ru: "Вода" },
        text: {
          uz: "Suvni qisman almashtiramiz va sifatini tekshiramiz.",
          ru: "Частично меняем воду и проверяем её качество.",
        },
      },
      {
        title: { uz: "Natija", ru: "Результат" },
        text: {
          uz: "Toza va chiroyli akvarium — parvarish bo‘yicha maslahatlar bilan.",
          ru: "Чистый и красивый аквариум — плюс советы по уходу.",
        },
      },
    ],
    faqIds: ["price", "frequency", "fish-out", "fish-safe"],
    galleryIds: [],
    videoIds: [
      "home-service/post-062",
      "home-service/post-068",
      "home-service/post-019",
      "home-service/post-094",
      "jizzakh-zomin-trip/post-034",
      "jizzakh-zomin-trip/post-037",
    ],
    seo: {
      title: { uz: "Akvarium tozalash Toshkentda — 24/7", ru: "Чистка аквариума в Ташкенте — 24/7" },
      description: {
        uz: "Akvariumni uyda va ofisda tozalash: shisha, grunt, filtr, suv almashtirish. Toshkent va viloyatlar, 24/7. Telegram orqali yozing.",
        ru: "Чистка аквариума на дому и в офисе: стёкла, грунт, фильтр, замена воды. Ташкент и области, 24/7. Пишите в Telegram.",
      },
    },
  },
  {
    slug: "water-change-testing",
    icon: "💧",
    featured: true,
    order: 2,
    title: { uz: "Suvni almashtirish va sifatini tekshirish", ru: "Замена воды и проверка её качества" },
    summary: {
      uz: "Suvni to‘g‘ri almashtirish va baliqlar uchun asosiy ko‘rsatkichlarni tekshirish.",
      ru: "Правильная замена воды и проверка основных показателей для рыб.",
    },
    intro: {
      uz: "Baliqlar sog‘lig‘i birinchi navbatda suvga bog‘liq. Suvni to‘g‘ri almashtiramiz va uning sifatini tekshiramiz.",
      ru: "Здоровье рыб в первую очередь зависит от воды. Правильно меняем воду и проверяем её качество.",
    },
    includes: {
      uz: ["Suvni qisman yoki to‘liq almashtirish", "Suv ko‘rsatkichlarini tekshirish", "Natijalar bo‘yicha maslahat"],
      ru: ["Частичная или полная замена воды", "Проверка показателей воды", "Рекомендации по результатам"],
    },
    steps: [],
    faqIds: ["frequency", "fish-safe"],
    galleryIds: [],
    videoIds: [
      "before-after/post-066",
      "before-after/post-067",
      "before-after/post-087",
      "before-after/post-086",
      "home-service/post-090",
    ],
    seo: {
      title: { uz: "Akvarium suvini almashtirish va tekshirish", ru: "Замена и проверка воды в аквариуме" },
      description: {
        uz: "Akvarium suvini almashtirish va sifatini tekshirish. Toshkent va viloyatlar, 24/7.",
        ru: "Замена воды в аквариуме и проверка её качества. Ташкент и области, 24/7.",
      },
    },
  },
  {
    slug: "equipment-setup",
    icon: "⚙️",
    featured: true,
    order: 3,
    title: { uz: "Filtr, nasos va yoritishni sozlash", ru: "Настройка фильтров, насосов и освещения" },
    summary: {
      uz: "Filtr, nasos va yoritish uskunalarini o‘rnatish va sozlash.",
      ru: "Установка и настройка фильтров, насосов и освещения.",
    },
    intro: {
      uz: "To‘g‘ri sozlangan uskunalar suvni toza, baliqlarni esa sog‘lom saqlaydi.",
      ru: "Правильно настроенное оборудование сохраняет воду чистой, а рыб — здоровыми.",
    },
    includes: {
      uz: ["Filtrni o‘rnatish va sozlash", "Nasos va aeratsiyani sozlash", "Yoritishni sozlash"],
      ru: ["Установка и настройка фильтра", "Настройка помпы и аэрации", "Настройка освещения"],
    },
    steps: [],
    faqIds: [],
    galleryIds: [],
    videoIds: [
      "home-service/post-085",
      "home-service/post-090",
      "home-service/post-071",
    ],
    seo: {
      title: { uz: "Akvarium filtri, nasosi va yoritishini sozlash", ru: "Настройка фильтра, помпы и света в аквариуме" },
      description: {
        uz: "Akvarium uskunalarini o‘rnatish va sozlash. Toshkent va viloyatlar, 24/7.",
        ru: "Установка и настройка оборудования для аквариума. Ташкент и области, 24/7.",
      },
    },
  },
  {
    slug: "design-decoration",
    icon: "🌿",
    featured: true,
    order: 4,
    title: { uz: "Bezatish, dizayn va o‘simliklar", ru: "Оформление, дизайн и растения" },
    summary: {
      uz: "Akvariumni bezatish, dizayn, o‘simliklar va dekoratsiyalar.",
      ru: "Оформление и дизайн аквариума, растения и декорации.",
    },
    intro: {
      uz: "Akvariumingizni uy yoki ofisingizning eng chiroyli burchagiga aylantiramiz.",
      ru: "Превратим ваш аквариум в самый красивый уголок дома или офиса.",
    },
    includes: {
      uz: ["Akvarium dizaynini tanlash", "O‘simliklar va dekoratsiyalar", "Joylashtirish va bezatish"],
      ru: ["Подбор дизайна аквариума", "Растения и декорации", "Расстановка и оформление"],
    },
    steps: [],
    faqIds: [],
    galleryIds: [],
    videoIds: [
      "showcase/post-011",
      "showcase/post-008",
      "showcase/post-016",
      "showcase/post-018",
      "decor-and-outdoor/post-017",
      "jizzakh-zomin-trip/post-036",
    ],
    seo: {
      title: { uz: "Akvarium bezatish va dizayn", ru: "Оформление и дизайн аквариума" },
      description: {
        uz: "Akvariumni bezatish, dizayn, o‘simliklar va dekoratsiyalar. Toshkent va viloyatlar.",
        ru: "Оформление и дизайн аквариума, растения и декорации. Ташкент и области.",
      },
    },
  },
  {
    slug: "fish-care-feeding",
    icon: "🐟",
    featured: false,
    order: 5,
    title: { uz: "Baliqlarni parvarish qilish va oziqlantirish", ru: "Уход за рыбами и кормление" },
    summary: {
      uz: "Baliqlarni parvarish qilish va to‘g‘ri oziqlantirish bo‘yicha maslahat.",
      ru: "Уход за рыбами и советы по правильному кормлению.",
    },
    intro: {
      uz: "Baliqlaringiz uchun to‘g‘ri parvarish va ozuqani tanlashda yordam beramiz.",
      ru: "Поможем подобрать правильный уход и корм для ваших рыб.",
    },
    includes: {
      uz: ["Baliqlarni parvarish qilish", "Oziqlantirish bo‘yicha maslahat", "Sifatli ozuqalar"],
      ru: ["Уход за рыбами", "Советы по кормлению", "Качественные корма"],
    },
    steps: [],
    faqIds: [],
    galleryIds: [],
    videoIds: [
      "home-service/post-058",
      "showcase/post-045",
      "showcase/post-046",
    ],
    seo: {
      title: { uz: "Baliqlarni parvarish qilish va oziqlantirish", ru: "Уход за аквариумными рыбами и кормление" },
      description: {
        uz: "Akvarium baliqlarini parvarish qilish va oziqlantirish bo‘yicha maslahat. 24/7.",
        ru: "Уход за аквариумными рыбами и советы по кормлению. 24/7.",
      },
    },
  },
  {
    slug: "fish-disease-consulting",
    icon: "🩺",
    featured: false,
    order: 6,
    title: { uz: "Baliqlar kasalliklari bo‘yicha maslahat", ru: "Консультации по болезням рыб" },
    summary: {
      uz: "Baliq kasal bo‘lib qoldimi? Belgilarni aniqlash va nima qilish bo‘yicha maslahat.",
      ru: "Рыба заболела? Поможем разобраться в симптомах и подскажем, что делать.",
    },
    intro: {
      uz: "Baliqlarda kasallik belgilarini sezsangiz, kechiktirmang — Telegram orqali rasm yoki video yuboring.",
      ru: "Заметили признаки болезни у рыб — не откладывайте: пришлите фото или видео в Telegram.",
    },
    includes: {
      uz: ["Kasallik belgilarini aniqlash", "Davolash bo‘yicha maslahat", "Oldini olish bo‘yicha tavsiyalar"],
      ru: ["Определение симптомов", "Советы по лечению", "Рекомендации по профилактике"],
    },
    steps: [],
    faqIds: [],
    galleryIds: [],
    videoIds: [],
    seo: {
      title: { uz: "Akvarium baliqlari kasalliklari bo‘yicha maslahat", ru: "Консультация по болезням аквариумных рыб" },
      description: {
        uz: "Baliqlar kasalliklari bo‘yicha maslahat: rasm yoki video yuboring. 24/7.",
        ru: "Консультация по болезням аквариумных рыб: пришлите фото или видео. 24/7.",
      },
    },
  },
  {
    slug: "home-service",
    icon: "🏠",
    featured: false,
    order: 7,
    title: { uz: "Uyga chiqib xizmat ko‘rsatish", ru: "Выезд на дом" },
    summary: {
      uz: "Uyingizga kelib akvariumni joyida tozalaymiz va parvarish qilamiz.",
      ru: "Приезжаем к вам домой и обслуживаем аквариум на месте.",
    },
    intro: {
      uz: "Akvariumni hech qayerga olib borish shart emas — mutaxassisimiz uyingizga o‘zi keladi. Toshkent shahri va barcha viloyatlarda, 24/7.",
      ru: "Аквариум никуда везти не нужно — мастер приедет к вам домой сам. Ташкент и все области, 24/7.",
    },
    includes: {
      uz: [
        "Uyingizga chiqish",
        "Akvariumni joyida tozalash",
        "Suvni almashtirish va filtrni yuvish",
        "Grunt va dekoratsiyalarni tozalash",
      ],
      ru: [
        "Выезд к вам домой",
        "Чистка аквариума на месте",
        "Замена воды и промывка фильтра",
        "Чистка грунта и декораций",
      ],
    },
    steps: [],
    faqIds: ["regions", "urgent"],
    galleryIds: [],
    videoIds: [
      "home-service/post-084",
      "home-service/post-093",
      "home-service/post-068",
      "home-service/post-069",
      "home-service/post-055",
      "showcase/post-070",
    ],
    seo: {
      title: { uz: "Akvarium xizmati uyga chiqib — 24/7", ru: "Обслуживание аквариумов на дому — 24/7" },
      description: {
        uz: "Akvariumni uyingizda tozalash va parvarish qilish: Toshkent shahri va barcha viloyatlar, 24/7.",
        ru: "Чистка и обслуживание аквариума у вас дома: Ташкент и все области, 24/7.",
      },
    },
  },
  {
    slug: "office-service",
    icon: "🏢",
    featured: false,
    order: 8,
    title: { uz: "Ofis va tashkilotlarga chiqib xizmat", ru: "Выезд в офис и организации" },
    summary: {
      uz: "Ofis, do‘kon va muassasalardagi akvariumlarni tozalaymiz va tartibda saqlaymiz.",
      ru: "Чистим и поддерживаем в порядке аквариумы в офисах, магазинах и учреждениях.",
    },
    intro: {
      uz: "Ofis, do‘kon yoki muassasadagi akvarium ham toza va chiroyli turishi kerak. Mutaxassisimiz o‘zi keladi — Toshkent shahri va barcha viloyatlarda, 24/7.",
      ru: "Аквариум в офисе, магазине или учреждении тоже должен быть чистым и красивым. Мастер приедет сам — Ташкент и все области, 24/7.",
    },
    includes: {
      uz: [
        "Ofis, do‘kon va muassasalarga chiqish",
        "Akvariumni joyida tozalash",
        "Filtr va suv holatini tekshirish",
        "Dekoratsiyani tartibga keltirish",
      ],
      ru: [
        "Выезд в офис, магазин или учреждение",
        "Чистка аквариума на месте",
        "Проверка фильтра и состояния воды",
        "Приведение декораций в порядок",
      ],
    },
    steps: [],
    faqIds: ["regions", "urgent"],
    galleryIds: [],
    videoIds: [
      "offices-and-public/post-072",
      "offices-and-public/post-075",
      "offices-and-public/post-073",
      "offices-and-public/post-074",
      "offices-and-public/post-056",
      "offices-and-public/post-057",
    ],
    seo: {
      title: { uz: "Ofis va do‘kon akvariumlarini tozalash — 24/7", ru: "Обслуживание аквариумов в офисах и магазинах — 24/7" },
      description: {
        uz: "Ofis, do‘kon va muassasalardagi akvariumlarni tozalash va parvarish qilish. Toshkent shahri va barcha viloyatlar, 24/7.",
        ru: "Чистка и обслуживание аквариумов в офисах, магазинах и учреждениях. Ташкент и все области, 24/7.",
      },
    },
  },
  {
    slug: "regional-service",
    icon: "🗺️",
    featured: true,
    order: 9,
    title: { uz: "Viloyatlarda xizmat ko‘rsatish", ru: "Обслуживание в регионах" },
    summary: {
      uz: "Toshkentdan tashqarida ham — viloyat va tumanlarga chiqib akvarium xizmati.",
      ru: "Не только Ташкент — выезжаем в области и районы.",
    },
    intro: {
      uz: "Akvarium Toshkentdan tashqarida bo‘lsa ham, mutaxassisimiz yetib boradi. Masalan, jamoamiz Jizzax viloyatining Zomin tumaniga borib, katta akvariumlarni tozaladi va marjon hamda dekoratsiyalarni joyiga qo‘ydi.",
      ru: "Даже если аквариум за пределами Ташкента, мастер доедет. Например, наша команда выезжала в Зоминский район Джизакской области: чистила большие аквариумы и расставляла кораллы и декор.",
    },
    includes: {
      uz: [
        "Viloyat va tumanlarga chiqish",
        "Katta va murakkab akvariumlarni tozalash",
        "Marjon va dekoratsiyalarni yuvish va joylashtirish",
        "Manzil va vaqtni Telegram orqali kelishamiz",
      ],
      ru: [
        "Выезд в области и районы",
        "Чистка больших и сложных аквариумов",
        "Промывка и расстановка кораллов и декора",
        "Адрес и время согласуем в Telegram",
      ],
    },
    steps: [],
    faqIds: ["regions", "urgent"],
    galleryIds: [],
    videoIds: [
      "jizzakh-zomin-trip/post-027",
      "jizzakh-zomin-trip/post-028",
      "jizzakh-zomin-trip/post-031",
      "jizzakh-zomin-trip/post-038",
      "jizzakh-zomin-trip/post-040",
      "jizzakh-zomin-trip/post-041",
    ],
    seo: {
      title: { uz: "Akvarium xizmati viloyatlarda — Jizzax va boshqa hududlar", ru: "Обслуживание аквариумов в регионах — Джизак и другие области" },
      description: {
        uz: "Toshkentdan tashqarida akvarium tozalash va parvarish qilish: viloyat va tumanlarga chiqamiz. Telegram orqali yozing.",
        ru: "Чистка и обслуживание аквариумов за пределами Ташкента: выезжаем в области и районы. Пишите в Telegram.",
      },
    },
  },
];

export function getService(slug: string): Service | undefined {
  return SERVICES.find((s) => s.slug === slug);
}
