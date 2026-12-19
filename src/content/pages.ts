// Per-page copy (headings, leads, longer texts). Uzbek drafts + Russian draft translations.
// TODO(owner): review all wording. Facts that only the owner knows are `null` → TODO(owner) marker.
import type { ClipTopic, L10n } from "./types";

type Copy = { title: L10n; lead?: L10n };

export const PAGES = {
  home: {
    trustTitle: { uz: "Nega AQUA MASTER", ru: "Почему AQUA MASTER" },
    trustFacts: [
      { uz: "24/7 — har kuni, kecha-kunduz", ru: "24/7 — ежедневно и круглосуточно" },
      { uz: "Toshkent shahri va barcha viloyatlar", ru: "Ташкент и все области" },
      { uz: "Uy va ofislarga chiqib xizmat", ru: "Выезд на дом и в офис" },
    ],
    beforeAfter: {
      title: { uz: "Oldin va keyin", ru: "До и после" },
      lead: { uz: "Ishlarimiz natijasi — o‘zingiz solishtiring.", ru: "Результат нашей работы — сравните сами." },
    },
    services: {
      title: { uz: "Xizmatlarimiz", ru: "Наши услуги" },
      lead: { uz: "Akvariumingiz uchun kerak bo‘lgan hamma narsa.", ru: "Всё, что нужно вашему аквариуму." },
    },
    process: { title: { uz: "Qanday ishlaymiz", ru: "Как мы работаем" } },
    videos: {
      title: { uz: "Ish jarayoni videoda", ru: "Работа на видео" },
      lead: {
        uz: "Ko‘proq video — Telegram kanalimizda.",
        ru: "Больше видео — в нашем Telegram-канале.",
      },
    },
    fish: {
      title: { uz: "Barcha turdagi baliqlar va ozuqalar", ru: "Все виды рыб и корма" },
      text: {
        uz: "Barcha turdagi baliqlar va sifatli ozuqalar sotiladi. Telegram orqali buyurtma bering — kerakli baliq va ozuqani tanlashda yordam beramiz.",
        ru: "Продаём все виды рыб и качественные корма. Закажите через Telegram — поможем подобрать рыб и корм.",
      },
    },
    testimonials: { title: { uz: "Mijozlarimiz fikri", ru: "Отзывы клиентов" } },
    coverage: {
      title: { uz: "Toshkent va barcha viloyatlarga xizmat", ru: "Работаем по Ташкенту и всем областям" },
      lead: { uz: "Qayerda bo‘lsangiz ham, biz yetib boramiz.", ru: "Где бы вы ни были — приедем." },
    },
    faq: { title: { uz: "Ko‘p beriladigan savollar", ru: "Частые вопросы" } },
    finalCta: {
      title: { uz: "Akvariumingiz toza va chiroyli bo‘lsin", ru: "Пусть ваш аквариум будет чистым и красивым" },
      lead: {
        uz: "Telegram orqali yozing — mutaxassisimiz tez orada bog‘lanadi. 24/7.",
        ru: "Напишите в Telegram — специалист скоро свяжется с вами. 24/7.",
      },
    },
  },
  services: {
    title: { uz: "Xizmatlar", ru: "Услуги" },
    lead: {
      uz: "Akvarium tozalashdan tortib bezatish va baliqlar parvarishigacha — uyingiz yoki ofisingizda.",
      ru: "От чистки аквариума до оформления и ухода за рыбами — у вас дома или в офисе.",
    },
  } satisfies Copy,
  service: {
    includesTitle: { uz: "Xizmatga nimalar kiradi", ru: "Что входит в услугу" },
    stepsTitle: { uz: "Qanday bajaramiz", ru: "Как мы это делаем" },
    resultsTitle: { uz: "Natijalar", ru: "Результаты" },
    videosTitle: { uz: "Video", ru: "Видео" },
    priceTitle: { uz: "Narx", ru: "Стоимость" },
    priceNoNumber: {
      uz: "Narx akvarium hajmi va holatiga bog‘liq — Telegram orqali yozing, aniq narxni aytamiz.",
      ru: "Цена зависит от объёма и состояния аквариума — напишите в Telegram, назовём точную стоимость.",
    },
    faqTitle: { uz: "Savollar", ru: "Вопросы" },
    otherServices: { uz: "Boshqa xizmatlar", ru: "Другие услуги" },
  },
  gallery: {
    title: { uz: "Ishlarimiz", ru: "Наши работы" },
    lead: {
      uz: "Oldin va keyin, ish jarayoni va natijalar. Har kuni yangi ishlar — Telegram kanalimizda.",
      ru: "До и после, процесс и результаты. Новые работы каждый день — в нашем Telegram-канале.",
    },
    photosTitle: { uz: "Rasmlar", ru: "Фото" },
    videosTitle: { uz: "Videolar", ru: "Видео" },
    bestTitle: { uz: "Eng yaxshi ishlarimiz", ru: "Лучшие работы" },
    bestLead: {
      uz: "Videoni ochish uchun bosing. Mavzu bo‘yicha saralash mumkin.",
      ru: "Нажмите, чтобы открыть видео. Можно отфильтровать по теме.",
    },
    filters: {
      best: { uz: "Eng yaxshilari", ru: "Лучшие" },
      all: { uz: "Hammasi", ru: "Все" },
      topics: {
        "jizzakh-zomin-trip": { uz: "Viloyatlarda", ru: "В регионах" },
        "home-service": { uz: "Uyda", ru: "Дома" },
        "offices-and-public": { uz: "Ofis va do‘konlarda", ru: "В офисах и магазинах" },
        "before-after": { uz: "Oldin va keyin", ru: "До и после" },
        "decor-and-outdoor": { uz: "Dekor va hovuz", ru: "Декор и пруд" },
        showcase: { uz: "Tayyor akvariumlar", ru: "Готовые аквариумы" },
      } satisfies Record<ClipTopic, L10n>,
    },
    empty: {
      uz: "Rasmlar va videolar tez orada qo‘shiladi. Hozircha ishlarimizni Telegram kanalimizda ko‘ring.",
      ru: "Фото и видео скоро появятся. А пока смотрите наши работы в Telegram-канале.",
    },
  },
  process: {
    title: { uz: "Qanday ishlaymiz", ru: "Как мы работаем" },
    lead: {
      uz: "Telegram‘dagi xabardan toza akvariumgacha — oddiy va tushunarli.",
      ru: "От сообщения в Telegram до чистого аквариума — просто и понятно.",
    },
    safetyTitle: { uz: "Baliqlar xavfsizligi", ru: "Безопасность рыб" },
    safetyText: null as L10n | null, // TODO(owner): which tools/chemistry you use and why they're safe for fish
    afterTitle: { uz: "Xizmatdan keyin", ru: "После обслуживания" },
    afterText: null as L10n | null, // TODO(owner): what the client gets afterwards (advice, photo report…)
    hoursTitle: { uz: "24/7 qanday ishlaydi", ru: "Как работает 24/7" },
    hoursText: null as L10n | null, // TODO(owner): night/urgent visits — how it works
    regionsTitle: { uz: "Viloyatlarga chiqish", ru: "Выезд в области" },
    regionsText: null as L10n | null, // TODO(owner): how regional visits are arranged
  },
  about: {
    title: { uz: "Biz haqimizda", ru: "О нас" },
    lead: {
      uz: "AQUA MASTER — akvarium mutaxassislari. Toshkent shahri va barcha viloyatlarda, 24/7.",
      ru: "AQUA MASTER — специалисты по аквариумам. Ташкент и все области, 24/7.",
    },
    storyTitle: { uz: "Bizning hikoyamiz", ru: "Наша история" },
    story: { 
      uz: "Biz 2016-yildan boshlab akvarium sohasida faol ishtakorlik qilyapmiz. Bizning jamoa akvariumlar uchun keng ko'lamli tajriba va bilimlarga ega.",
      ru: "Мы предлагаем услуги по уходу за аквариумами с 2016 года. Наша команда имеет большой опыт в уходе и оформлении аквариумов."
    }, // TODO(owner): your story
    teamTitle: { uz: "Jamoa", ru: "Команда" },
    channelTitle: { uz: "Jonli portfolio", ru: "Живое портфолио" },
    channelText: {
      uz: "Har bir ishimizni Telegram kanalimizda ko‘rsatamiz — qanday tozalashimiz va bezatishimizni o‘zingiz ko‘ring.",
      ru: "Каждую работу мы показываем в Telegram-канале — посмотрите сами, как мы чистим и оформляем аквариумы.",
    },
  },
  faq: {
    title: { uz: "Ko‘p beriladigan savollar", ru: "Частые вопросы" },
    lead: {
      uz: "Savolingizga javob topmadingizmi? Telegram orqali yozing.",
      ru: "Не нашли ответ? Напишите нам в Telegram.",
    },
    groups: {
      price: { uz: "Narx va to‘lov", ru: "Цена и оплата" },
      service: { uz: "Xizmat", ru: "Услуга" },
      fish: { uz: "Baliqlar", ru: "Рыбы" },
      regions: { uz: "Hududlar", ru: "Регионы" },
      other: { uz: "Boshqa", ru: "Другое" },
    },
  },
  contacts: {
    title: { uz: "Aloqa", ru: "Контакты" },
    lead: {
      uz: "Eng tez yo‘l — Telegram. Yoki qo‘ng‘iroq qiling. Biz 24/7 ishlaymiz.",
      ru: "Быстрее всего — в Telegram. Или позвоните. Мы работаем 24/7.",
    },
    botTitle: { uz: "Telegram bot", ru: "Telegram-бот" },
    botText: {
      uz: "Botga yozing yoki raqamingizni qoldiring — mutaxassisimiz o‘zi bog‘lanadi.",
      ru: "Напишите боту или оставьте номер — специалист сам свяжется с вами.",
    },
    qrTitle: { uz: "Telefoningiz kamerasi bilan skanerlang", ru: "Отсканируйте камерой телефона" },
    phonesTitle: { uz: "Telefon", ru: "Телефон" },
    socialTitle: { uz: "Ijtimoiy tarmoqlar", ru: "Соцсети" },
    hoursTitle: { uz: "Ish vaqti", ru: "Время работы" },
    coverageTitle: { uz: "Xizmat hududi", ru: "Где работаем" },
  },
  privacy: {
    title: { uz: "Maxfiylik", ru: "Конфиденциальность" },
    // Describes exactly what the bot stores (src/server/db/schema.ts). Not legal advice.
    sections: [
      {
        title: { uz: "Qanday ma‘lumotlarni saqlaymiz", ru: "Какие данные мы храним" },
        text: {
          uz: "Telegram botimizdan foydalanganingizda quyidagilar saqlanadi: Telegram ID raqamingiz, ismingiz, foydalanuvchi nomingiz (username), Telegram tilingiz, botga qaysi havola orqali kelganingiz va — agar o‘zingiz yuborsangiz — telefon raqamingiz. Botga yozgan xabarlaringiz mutaxassislarimizga yetkaziladi.",
          ru: "Когда вы пользуетесь нашим Telegram-ботом, мы храним: ваш Telegram ID, имя, имя пользователя (username), язык Telegram, по какой ссылке вы пришли в бот и — если вы сами его отправили — номер телефона. Сообщения, которые вы пишете боту, передаются нашим специалистам.",
        },
      },
      {
        title: { uz: "Nima uchun", ru: "Зачем" },
        text: {
          uz: "Faqat siz bilan bog‘lanish va xizmat ko‘rsatish uchun. Ma‘lumotlaringizni uchinchi shaxslarga sotmaymiz.",
          ru: "Только чтобы связаться с вами и оказать услугу. Мы не продаём ваши данные третьим лицам.",
        },
      },
      {
        title: { uz: "Sayt statistikasi", ru: "Статистика сайта" },
        text: {
          uz: "Sayt qanday ishlatilishini tushunish uchun Yandex Metrika va Google Analytics xizmatlaridan foydalanamiz. Ular cookie fayllar orqali umumiy statistikani (sahifalar, tugmalar bosilishi) to‘playdi; ismingiz yoki telefon raqamingiz ularga yuborilmaydi.",
          ru: "Чтобы понимать, как используется сайт, мы применяем Яндекс Метрику и Google Analytics. Они собирают обезличенную статистику (страницы, нажатия кнопок) с помощью cookie; ваше имя и номер телефона им не передаются.",
        },
      },
      {
        title: { uz: "Ma‘lumotlarni o‘chirish", ru: "Удаление данных" },
        text: {
          uz: "Ma‘lumotlaringizni o‘chirishni xohlasangiz, botga yozing yoki qo‘ng‘iroq qiling — o‘chirib tashlaymiz.",
          ru: "Если хотите удалить свои данные, напишите боту или позвоните — мы их удалим.",
        },
      },
    ],
  },
} as const;
