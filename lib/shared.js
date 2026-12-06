// Общие функции: работают и на сервере, и в браузере.

export const thumbUrl = (id, w = 800) => `https://lh3.googleusercontent.com/d/${id}=w${w}`;
export const driveThumb = (id, w = 800) => `https://drive.google.com/thumbnail?id=${id}&sz=w${w}`;
export const videoPreview = (id) => `https://drive.google.com/file/d/${id}/preview`;
export const src = (it, w) => (it.kind === 'video' ? driveThumb(it.id, w) : thumbUrl(it.id, w));
export const altSrc = (it, w) => (it.kind === 'video' ? thumbUrl(it.id, w) : driveThumb(it.id, w));

// Сортировка: сначала то, у чего задан порядок в админке, остальное в порядке Google Drive.
export function sortBy(arr, map) {
  return [...arr].sort((a, b) => {
    const oa = map?.[a.id]?.order;
    const ob = map?.[b.id]?.order;
    const ha = oa != null;
    const hb = ob != null;
    if (ha && hb) return oa - ob;
    if (ha) return -1;
    if (hb) return 1;
    return 0;
  });
}

export const DEFAULT_SITE = {
  brand: 'DS Motion',
  name: 'Sergey Zubkov',
  role: 'Motion designer and graphic artist',
  location: 'Kharkiv, Ukraine',
  headline: 'Motion and graphics that make games and apps sell',
  sub: 'Video ads, game trailers, app store creatives and channel graphics. Designing since 2017 in After Effects, Photoshop, Illustrator and Cinema 4D.',
  about:
    'I am Sergey, a digital artist and graphic designer from Kharkiv. Since 2017 I have been making video ads, animation and graphics for mobile games, apps, brands and YouTube and Twitch creators. I work from the first sketch to the final render, so one person owns the whole result.',
  avatarId: '',
  heroImage: '',
  model: '/models/head.glb',
  modelMode: 'hero',
  modelMove: 'cursor',
  modelFlip: '',
  respectMotion: '',
  modelAngle: '0',
  aosStyle: 'fade-up',
  aboutImage: '',
  accent: '#e5232f',
  navBrief: 'Order',
  briefTitle: 'Build your order',
  briefText: 'Pick a service and a deadline. The message for Telegram is assembled for you.',
  briefService: 'Service',
  briefWhen: 'Deadline',
  briefTimes: 'Urgent, 1-3 days; Within a week; 2-4 weeks; Flexible',
  briefDetails: 'Details of the project',
  briefHello: 'Hi! I would like to order:',
  briefSend: 'Open in Telegram',
  briefCopy: 'Copy text',
  briefCopied: 'Copied',
  formSearch: 'Search the site',
  navHome: 'Home',
  navWorks: 'Works',
  navAbout: 'About',
  navServices: 'Services',
  navProjects: 'Projects',
  navReviews: 'Reviews',
  navPay: 'Payment',
  navDonate: 'Donate',
  navContact: 'Contact',
  hello: 'Hi, I\'m Sergey',
  btnWorks: 'View works',
  btnContact: 'Message me',
  worksTitle: 'Selected works',
  aboutTitle: 'About me',
  servicesTitle: 'Services',
  projectsTitle: 'Projects',
  open: 'Open project',
  allWorks: 'All works',
  all: 'All',
  count: 'works',
  reviewsTitle: 'What clients say',
  payTitle: 'Pay for an order',
  payText: 'Agree on the details with me first, then pay with a convenient method.',
  payBtn: 'Pay',
  donateTitle: 'Support my work',
  donateText: 'A voluntary donation. It is not a payment for an order.',
  donateBtn: 'Donate',
  contactTitle: 'Let\'s get in touch',
  contactText: 'Tell me what you are making and where the video or graphics will run.',
  formName: 'Your name',
  formContact: 'Telegram or email',
  formMessage: 'About the project',
  formSend: 'Send',
  formOk: 'Sent. I will reply soon.',
  formErr: 'Could not send. Message me directly.',
  empty: 'No works published yet.',
  accent2: '#ff7a70',
  payments: [],
  donate: [],
  reviews: [],
  hidden: [],
  email: '',
  telegram: '',
  instagram: '',
  behance: '',
  fiverr: 'https://www.fiverr.com/dyadyaseryonya',
  freelancehunt: 'https://freelancehunt.com/freelancer/seru_zubkov00.html',
  stats: [
    { value: '2017', label: 'designing since' },
    { value: '26', label: 'projects on Freelancehunt' },
    { value: '26', label: 'client reviews' },
    { value: '25', label: 'clients worked with' },
  ],
  services: [
    { title: 'Video ads', text: '3D, 2D and motion design ads for games, apps, brands and websites, cut for TikTok, Meta and YouTube.' },
    { title: 'Game trailers and gameplay videos', text: 'Trailers and gameplay edits made for App Store and Google Play pages.' },
    { title: 'App store creatives', text: 'Screenshots, icons and banners for App Store and Google Play listings.' },
    { title: 'YouTube and Twitch graphics', text: 'Intros, outros, subscribe animations, overlays, channel art and previews.' },
    { title: 'Logos and animation', text: 'Vector logos and illustrations, logo animation and GIF banners.' },
    { title: 'Photo manipulation and digital art', text: 'Art-style photo manipulation, game art and promo illustrations.' },
  ],
  skills: [
    { name: 'Photoshop', level: '100' },
    { name: 'After Effects', level: '100' },
    { name: 'Illustrator', level: '90' },
    { name: 'Premiere Pro', level: '90' },
    { name: 'Cinema 4D', level: '60' },
  ],
};

export const DEFAULT_I18N = {
  ru: {
    navBrief: 'Заказ',
    briefTitle: 'Соберите заказ',
    briefText: 'Выберите услугу и срок. Сообщение для Telegram соберётся само.',
    briefService: 'Услуга',
    briefWhen: 'Срок',
    briefTimes: 'Срочно, 1-3 дня; За неделю; 2-4 недели; Не горит',
    briefDetails: 'Детали проекта',
    briefHello: 'Здравствуйте! Хочу заказать:',
    briefSend: 'Открыть в Telegram',
    briefCopy: 'Скопировать текст',
    briefCopied: 'Скопировано',
    formSearch: 'Поиск по сайту',
    navHome: 'Главная',
    navWorks: 'Работы',
    navAbout: 'Обо мне',
    navServices: 'Услуги',
    navProjects: 'Проекты',
    navReviews: 'Отзывы',
    navPay: 'Оплата',
    navDonate: 'Донат',
    navContact: 'Контакты',
    hello: 'Привет, я Сергей',
    btnWorks: 'Смотреть работы',
    btnContact: 'Написать мне',
    worksTitle: 'Избранные работы',
    aboutTitle: 'Обо мне',
    servicesTitle: 'Услуги',
    projectsTitle: 'Проекты',
    open: 'Открыть проект',
    allWorks: 'Все работы',
    all: 'Все',
    count: 'работ',
    reviewsTitle: 'Отзывы клиентов',
    payTitle: 'Оплата заказа',
    payText: 'Сначала обсудим детали, затем оплатите удобным способом.',
    payBtn: 'Оплатить',
    donateTitle: 'Поддержать меня',
    donateText: 'Добровольное пожертвование. Это не оплата заказа.',
    donateBtn: 'Пожертвовать',
    contactTitle: 'Давайте свяжемся',
    contactText: 'Расскажите, что вы делаете и где будет использоваться видео или графика.',
    formName: 'Ваше имя',
    formContact: 'Телеграм или email',
    formMessage: 'О проекте',
    formSend: 'Отправить',
    formOk: 'Отправлено. Я скоро отвечу.',
    formErr: 'Не удалось отправить. Напишите мне напрямую.',
    empty: 'Работы пока не опубликованы.',
    name: 'Сергей Зубков',
    role: 'Моушн-дизайнер и график',
    location: 'Харьков, Украина',
    headline: 'Моушн и графика, которые продают игры и приложения',
    sub: 'Рекламные ролики, трейлеры игр, креативы для сторов и графика для каналов. В дизайне с 2017 года.',
    about: 'Я Сергей, цифровой художник и графический дизайнер из Харькова. С 2017 года делаю рекламные ролики, анимацию и графику для мобильных игр, приложений, брендов и авторов YouTube и Twitch. Веду работу от эскиза до финального рендера.',
    stats: [{ label: 'в дизайне с' }, { label: 'проектов на Freelancehunt' }, { label: 'отзывов клиентов' }, { label: 'клиентов' }],
    services: [
      { title: 'Видеореклама', text: '3D, 2D и моушн-реклама для игр, приложений, брендов и сайтов.' },
      { title: 'Трейлеры и геймплей-видео', text: 'Ролики для страниц App Store и Google Play.' },
      { title: 'Креативы для сторов', text: 'Скриншоты, иконки и баннеры для App Store и Google Play.' },
      { title: 'Графика для YouTube и Twitch', text: 'Интро, аутро, анимации подписки, оверлеи, оформление и превью.' },
      { title: 'Логотипы и анимация', text: 'Векторные логотипы, иллюстрации, анимация логотипов и GIF-баннеры.' },
      { title: 'Фотоманипуляции и арт', text: 'Художественные фотоманипуляции, игровой арт и промо-иллюстрации.' },
    ],
  },
  uk: {
    navBrief: 'Замовлення',
    briefTitle: 'Зберіть замовлення',
    briefText: 'Оберіть послугу та термін. Повідомлення для Telegram складеться саме.',
    briefService: 'Послуга',
    briefWhen: 'Термін',
    briefTimes: 'Терміново, 1-3 дні; За тиждень; 2-4 тижні; Не горить',
    briefDetails: 'Деталі проєкту',
    briefHello: 'Вітаю! Хочу замовити:',
    briefSend: 'Відкрити в Telegram',
    briefCopy: 'Скопіювати текст',
    briefCopied: 'Скопійовано',
    formSearch: 'Пошук по сайту',
    navHome: 'Головна',
    navWorks: 'Роботи',
    navAbout: 'Про мене',
    navServices: 'Послуги',
    navProjects: 'Проєкти',
    navReviews: 'Відгуки',
    navPay: 'Оплата',
    navDonate: 'Донат',
    navContact: 'Контакти',
    hello: 'Привіт, я Сергій',
    btnWorks: 'Дивитися роботи',
    btnContact: 'Написати мені',
    worksTitle: 'Вибрані роботи',
    aboutTitle: 'Про мене',
    servicesTitle: 'Послуги',
    projectsTitle: 'Проєкти',
    open: 'Відкрити проєкт',
    allWorks: 'Усі роботи',
    all: 'Усі',
    count: 'робіт',
    reviewsTitle: 'Відгуки клієнтів',
    payTitle: 'Оплата замовлення',
    payText: 'Спочатку обговоримо деталі, потім оплатіть зручним способом.',
    payBtn: 'Сплатити',
    donateTitle: 'Підтримати мене',
    donateText: 'Добровільна пожертва. Це не оплата замовлення.',
    donateBtn: 'Пожертвувати',
    contactTitle: 'Зв\'яжімося',
    contactText: 'Розкажіть, що ви створюєте і де використовуватиметься відео чи графіка.',
    formName: 'Ваше ім\'я',
    formContact: 'Телеграм або email',
    formMessage: 'Про проєкт',
    formSend: 'Надіслати',
    formOk: 'Надіслано. Я скоро відповім.',
    formErr: 'Не вдалося надіслати. Напишіть мені напряму.',
    empty: 'Роботи ще не опубліковані.',
    name: 'Сергій Зубков',
    role: 'Моушн-дизайнер і графік',
    location: 'Харків, Україна',
    headline: 'Моушн і графіка, що продають ігри та застосунки',
    sub: 'Рекламні ролики, трейлери ігор, креативи для сторів і графіка для каналів. У дизайні з 2017 року.',
    about: 'Я Сергій, цифровий художник і графічний дизайнер з Харкова. З 2017 року створюю рекламні ролики, анімацію та графіку для мобільних ігор, застосунків, брендів і авторів YouTube та Twitch. Веду роботу від ескізу до фінального рендеру.',
    stats: [{ label: 'у дизайні з' }, { label: 'проєктів на Freelancehunt' }, { label: 'відгуків клієнтів' }, { label: 'клієнтів' }],
    services: [
      { title: 'Відеореклама', text: '3D, 2D та моушн-реклама для ігор, застосунків, брендів і сайтів.' },
      { title: 'Трейлери та геймплей-відео', text: 'Ролики для сторінок App Store і Google Play.' },
      { title: 'Креативи для сторів', text: 'Скриншоти, іконки та банери для App Store і Google Play.' },
      { title: 'Графіка для YouTube і Twitch', text: 'Інтро, аутро, анімації підписки, оверлеї, оформлення та прев’ю.' },
      { title: 'Логотипи та анімація', text: 'Векторні логотипи, ілюстрації, анімація логотипів і GIF-банери.' },
      { title: 'Фотоманіпуляції та арт', text: 'Художні фотоманіпуляції, ігровий арт і промоілюстрації.' },
    ],
  },
};

export const LANGS = [['en', 'EN'], ['ru', 'RU'], ['uk', 'UA']];
export const SECTIONS = [
  ['works', 'navWorks'], ['about', 'navAbout'], ['services', 'navServices'], ['brief', 'navBrief'],
  ['reviews', 'navReviews'], ['pay', 'navPay'], ['donate', 'navDonate'], ['contact', 'navContact'],
];
export const LIST_FIELDS = {
  stats: ['value', 'label'],
  services: ['title', 'text', 'image', 'video'],
  skills: ['name', 'level'],
  payments: ['title', 'price', 'text', 'url', 'image'],
  donate: ['title', 'text', 'url', 'image'],
  reviews: ['name', 'text', 'url', 'image'],
};

export function mergeSettings(saved) {
  const s = { ...(saved || {}) };
  // Прежние цвета по умолчанию заменяются новыми; выбранные вручную сохраняются.
  if (['#9b3dff#ff4fd8', '#8b3dff#ff2e63'].includes(`${s.site?.accent}${s.site?.accent2}`)) s.site = { ...s.site, accent: undefined, accent2: undefined };
  const site = { ...DEFAULT_SITE, ...Object.fromEntries(Object.entries(s.site || {}).filter(([, v]) => v !== undefined)) };
  if (!site.model) site.model = DEFAULT_SITE.model; // пусто = по умолчанию, «off» = без модели
  return {
    site,
    i18n: { ru: s.i18n?.ru || {}, uk: s.i18n?.uk || {} },
    folders: s.folders || {},
    files: s.files || {},
  };
}

// Тексты для языка: английская база + готовый перевод + то, что заполнено в админке.
export function localize(settings, lang) {
  const base = settings.site;
  if (lang === 'en') return base;
  const out = { ...base };
  for (const layer of [DEFAULT_I18N[lang], settings.i18n?.[lang]]) {
    for (const [k, v] of Object.entries(layer || {})) {
      if (Array.isArray(v)) {
        if (v.length) out[k] = v.map((x, i) => {
          const row = { ...(out[k]?.[i] || base[k]?.[i] || {}) };
          for (const [a, b] of Object.entries(x)) if (b) row[a] = b;
          return row;
        });
      } else if (v) out[k] = v;
    }
  }
  return out;
}

/* ---------- Картинки и видео: ссылка, ID из Drive или загруженный файл ---------- */

export function driveId(ref) {
  const r = String(ref || '').trim();
  const m = r.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:.*&)?id=)([\w-]+)/);
  if (m) return m[1];
  return /^[\w-]{25,}$/.test(r) ? r : '';
}
export function imageUrl(ref, w = 1200) {
  const r = String(ref || '').trim();
  const id = driveId(r);
  if (id) return thumbUrl(id, w);
  return /^(https:\/\/|\/api\/media\/)/.test(r) ? r : '';
}
export function videoInfo(ref) {
  const r = String(ref || '').trim();
  const yt = r.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/);
  if (yt) return { type: 'frame', url: `https://www.youtube.com/embed/${yt[1]}` };
  const id = driveId(r);
  if (id) return { type: 'frame', url: videoPreview(id) };
  if (/^https:\/\/\S+\.(mp4|webm)(\?\S*)?$/i.test(r)) return { type: 'file', url: r };
  return null;
}
// Анимации работают всегда. Системную настройку «уменьшить анимацию» учитываем,
// только если это включено в админке (на странице стоит data-respect="1").
export const calm = () =>
  typeof document !== 'undefined' &&
  !!document.querySelector('[data-respect="1"]') &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const AOS_STYLES = [
  ['fade-up', 'Снизу'], ['fade-right', 'Слева'], ['fade-left', 'Справа'],
  ['zoom-in', 'Увеличение'], ['flip-up', 'Переворот'], ['slide-up', 'Выезд'],
];
export const aosStyle = (v) => (AOS_STYLES.some(([k]) => k === v) ? v : 'fade-up');
export function modelUrl(ref) {
  const r = String(ref || '').trim();
  return /^(https:\/\/\S+\.glb(\?\S*)?|\/api\/media\/[a-f0-9]{24}|\/models\/[\w.-]+\.glb)$/i.test(r) ? r : '';
}
export function safeHref(v) {
  const r = String(v || '').trim();
  if (/^@\w{4,}$/.test(r)) return `https://t.me/${r.slice(1)}`;
  if (/^t\.me\//.test(r)) return `https://${r}`;
  return /^(https?:\/\/|mailto:|tg:)/i.test(r) ? r : '';
}
