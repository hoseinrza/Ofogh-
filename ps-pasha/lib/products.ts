export type Product = {
  slug: string;
  name: string;
  category: CategorySlug;
  categoryId?: number;
  categoryName?: string;
  price: number;
  oldPrice?: number;
  rating: number;
  reviews: number;
  image: string;
  images?: string[];
  sku?: string;
  createdAt?: string | null;
  totalSales?: number;
  badge?: string;
  summary: string;
  description: string;
  specs: { label: string; value: string }[];
  inStock: boolean;
  stock?: number;
  featured?: boolean;
  weight?: number;
};

export type CategorySlug = 'consoles' | 'controllers' | 'audio' | 'games' | 'services';

type CategoryLink = { label: string; href: string };

export const categories: { slug: CategorySlug; name: string; desc: string; links: CategoryLink[] }[] = [
  {
    slug: 'consoles',
    name: 'کنسول‌ها',
    desc: 'پلی‌استیشن ۵ پرو، اسلیم و دیجیتال',
    links: [
      { label: 'پلی‌استیشن ۵ پرو', href: '/products/ps5-pro' },
      { label: 'پلی‌استیشن ۵ اسلیم دیجیتال', href: '/products/ps5-slim' },
      { label: 'همه کنسول‌ها', href: '/products?cat=consoles' },
    ],
  },
  {
    slug: 'controllers',
    name: 'دسته بازی',
    desc: 'دوال سنس، ادج و لوازم جانبی',
    links: [
      { label: 'دوال سنس سفید', href: '/products/dualsense' },
      { label: 'دوال سنس ادج', href: '/products/dualsense-edge' },
      { label: 'پلی‌استیشن پورتال', href: '/products/playstation-portal' },
      { label: 'همه دسته‌ها', href: '/products?cat=controllers' },
    ],
  },
  {
    slug: 'audio',
    name: 'هدست و صدا',
    desc: 'صدای سه‌بعدی برای بازی',
    links: [
      { label: 'هدست پالس الیت', href: '/products/pulse-elite' },
      { label: 'همه لوازم صوتی', href: '/products?cat=audio' },
    ],
  },
  {
    slug: 'games',
    name: 'بازی‌ها',
    desc: 'بازی‌های اورجینال و پرفروش',
    links: [
      { label: 'گرن توریسمو ۷', href: '/products/gran-turismo-7' },
      { label: 'مرد عنکبوتی ۲', href: '/products/spider-man-2' },
      { label: 'همه بازی‌ها', href: '/products?cat=games' },
    ],
  },
  {
    slug: 'services',
    name: 'پلاس و کارت هدیه',
    desc: 'اشتراک و اعتبار حساب',
    links: [
      { label: 'اشتراک ۱۲ ماهه پلاس', href: '/products/plus-12m' },
      { label: 'همه خدمات', href: '/products?cat=services' },
    ],
  },
];

export const categoryName = (slug: CategorySlug) =>
  categories.find((c) => c.slug === slug)?.name ?? 'محصول';

export const products: Product[] = [
  {
    slug: 'ps5-pro',
    name: 'کنسول پلی‌استیشن ۵ پرو ۲ ترابایتی',
    category: 'consoles',
    price: 84900000,
    rating: 4.9,
    reviews: 128,
    image: '/images/console.jpg',
    badge: 'جدید',
    summary: 'قدرتمندترین کنسول پلی‌استیشن با رهگیری پرتو پیشرفته و ۲ ترابایت حافظه.',
    description:
      'پلی‌استیشن ۵ پرو برای اجرای بازی‌ها با کیفیت ۴K و نرخ فریم بالا ساخته شده است. پردازنده گرافیکی ارتقایافته، حافظه SSD دو ترابایتی و پشتیبانی از فناوری ارتقای تصویر، تجربه‌ای روان و دقیق می‌سازد. این نسخه با درایو دیسک عرضه می‌شود.',
    specs: [
      { label: 'حافظه', value: '۲ ترابایت SSD' },
      { label: 'درایو', value: 'دارای درایو بلوری' },
      { label: 'رزولوشن', value: 'تا ۴K با ۱۲۰ فریم' },
      { label: 'گارانتی', value: '۱۸ ماه ضمانت پی‌اس پاشا' },
    ],
    inStock: true,
    featured: true,
  },
  {
    slug: 'ps5-slim',
    name: 'کنسول پلی‌استیشن ۵ اسلیم دیجیتال ۱ ترابایتی',
    category: 'consoles',
    price: 44500000,
    oldPrice: 47900000,
    rating: 4.8,
    reviews: 214,
    image: '/images/console.jpg',
    badge: 'پرفروش',
    summary: 'نسخه کم‌حجم و بدون درایو پلی‌استیشن ۵ با ۱ ترابایت حافظه.',
    description:
      'نسخه اسلیم پلی‌استیشن ۵ حدود ۳۰ درصد کوچک‌تر از مدل اولیه است و ۱ ترابایت حافظه دارد. مدل دیجیتال بدون درایو دیسک ارائه می‌شود و بازی‌ها را از استور رسمی نصب می‌کنید.',
    specs: [
      { label: 'حافظه', value: '۱ ترابایت SSD' },
      { label: 'درایو', value: 'ندارد (دیجیتال)' },
      { label: 'دسته همراه', value: 'یک عدد دوال سنس' },
      { label: 'گارانتی', value: '۱۸ ماه ضمانت پی‌اس پاشا' },
    ],
    inStock: true,
    featured: true,
  },
  {
    slug: 'dualsense',
    name: 'دسته بازی بی‌سیم دوال سنس سفید',
    category: 'controllers',
    price: 5250000,
    rating: 4.9,
    reviews: 310,
    image: '/images/controller.jpg',
    badge: 'پیشنهاد ویژه',
    summary: 'بازخورد لمسی، ماشه تطبیقی و میکروفون داخلی برای بازی‌های پلی‌استیشن ۵.',
    description:
      'دسته دوال سنس تجربه بازی را با بازخورد لمسی دقیق و ماشه‌های تطبیقی تغییر می‌دهد. میکروفون و بلندگوی داخلی، باتری با شارژ سریع و طراحی ارگونومیک از ویژگی‌های آن است.',
    specs: [
      { label: 'اتصال', value: 'بلوتوث و USB-C' },
      { label: 'باتری', value: 'تا ۱۲ ساعت بازی' },
      { label: 'ویژگی', value: 'بازخورد لمسی و ماشه تطبیقی' },
      { label: 'گارانتی', value: '۱۲ ماه گارانتی' },
    ],
    inStock: true,
    featured: true,
  },
  {
    slug: 'pulse-elite',
    name: 'هدست بی‌سیم پالس الیت',
    category: 'audio',
    price: 8400000,
    oldPrice: 9200000,
    rating: 4.7,
    reviews: 96,
    image: '/images/headset.jpg',
    summary: 'صدای سه‌بعدی، میکروفون جداشدنی و تا ۳۰ ساعت باتری.',
    description:
      'هدست پالس الیت با درایورهای پلنار مگنتیک صدای سه‌بعدی پلی‌استیشن را با جزئیات پخش می‌کند. میکروفون قابل جداشدن، اتصال هم‌زمان به دو دستگاه و باتری ۳۰ ساعته دارد.',
    specs: [
      { label: 'اتصال', value: 'بی‌سیم و ۳.۵ میلی‌متری' },
      { label: 'باتری', value: 'تا ۳۰ ساعت' },
      { label: 'میکروفون', value: 'جداشدنی با نویزگیری' },
      { label: 'گارانتی', value: '۱۲ ماه گارانتی' },
    ],
    inStock: true,
    featured: true,
  },
  {
    slug: 'playstation-portal',
    name: 'دستگاه استریم پلی‌استیشن پورتال',
    category: 'controllers',
    price: 19900000,
    rating: 4.5,
    reviews: 58,
    image: '/images/portal.jpg',
    badge: 'جدید',
    summary: 'بازی روی صفحه ۸ اینچی در خانه، بدون اشغال تلویزیون.',
    description:
      'پلی‌استیشن پورتال تصویر کنسول را روی شبکه وای‌فای خانگی به صفحه ۸ اینچی منتقل می‌کند. دسته‌های دو طرف، همان حس دوال سنس را با ماشه تطبیقی و بازخورد لمسی دارند.',
    specs: [
      { label: 'صفحه', value: '۸ اینچ LCD با کیفیت ۱۰۸۰p' },
      { label: 'اتصال', value: 'وای‌فای ۵ گیگاهرتز' },
      { label: 'وزن', value: '۵۲۹ گرم' },
      { label: 'گارانتی', value: '۱۲ ماه گارانتی' },
    ],
    inStock: true,
  },
  {
    slug: 'dualsense-edge',
    name: 'دسته حرفه‌ای دوال سنس ادج',
    category: 'controllers',
    price: 10900000,
    rating: 4.8,
    reviews: 73,
    image: '/images/controller.jpg',
    summary: 'استیک‌های قابل تعویض و پروفایل‌های سفارشی برای بازی رقابتی.',
    description:
      'دوال سنس ادج برای بازیکنان حرفه‌ای ساخته شده است. ماژول استیک قابل تعویض، دکمه‌های پشتی و تنظیم حساسیت برای هر بازی از قابلیت‌های آن است.',
    specs: [
      { label: 'ویژگی', value: 'استیک قابل تعویض' },
      { label: 'دکمه‌ها', value: 'دو دکمه پشتی برنامه‌پذیر' },
      { label: 'کیف حمل', value: 'همراه با کابل و کیف' },
      { label: 'گارانتی', value: '۱۲ ماه گارانتی' },
    ],
    inStock: true,
  },
  {
    slug: 'gran-turismo-7',
    name: 'بازی گرن توریسمو ۷ نسخه پلی‌استیشن ۵',
    category: 'games',
    price: 3750000,
    oldPrice: 4200000,
    rating: 4.8,
    reviews: 142,
    image: '/images/game-racing.jpg',
    summary: 'شبیه‌ساز مسابقه با بیش از ۴۵۰ خودرو و پشتیبانی از واقعیت مجازی.',
    description:
      'گرن توریسمو ۷ شبیه‌ساز مسابقه پلی‌استیشن است که رانندگی را با جزئیات واقعی بازسازی می‌کند. بیش از ۴۵۰ خودرو، مسیرهای کلاسیک و حالت واقعیت مجازی دارد.',
    specs: [
      { label: 'پلتفرم', value: 'پلی‌استیشن ۵' },
      { label: 'سبک', value: 'شبیه‌سازی مسابقه' },
      { label: 'زبان', value: 'انگلیسی (سازگار با همه حساب‌ها)' },
      { label: 'وضعیت', value: 'نو و پلمپ' },
    ],
    inStock: true,
    featured: true,
  },
  {
    slug: 'spider-man-2',
    name: 'بازی مرد عنکبوتی ۲ نسخه پلی‌استیشن ۵',
    category: 'games',
    price: 4150000,
    rating: 4.9,
    reviews: 187,
    image: '/images/game-hero.jpg',
    badge: 'پرفروش',
    summary: 'ماجراجویی جهان‌باز در شهر نیویورک با دو قهرمان.',
    description:
      'مرد عنکبوتی ۲ داستان پیتر پارکر و مایلز مورالز را در نیویورک ادامه می‌دهد. شهر بزرگ‌تر، نبردهای سریع‌تر و حالت‌های بازی متنوع دارد.',
    specs: [
      { label: 'پلتفرم', value: 'پلی‌استیشن ۵' },
      { label: 'سبک', value: 'اکشن ماجراجویی' },
      { label: 'زبان', value: 'انگلیسی (سازگار با همه حساب‌ها)' },
      { label: 'وضعیت', value: 'نو و پلمپ' },
    ],
    inStock: true,
    featured: true,
  },
  {
    slug: 'plus-12m',
    name: 'اشتراک ۱۲ ماهه پلی‌استیشن پلاس Essential',
    category: 'services',
    price: 6900000,
    oldPrice: 7400000,
    rating: 4.9,
    reviews: 402,
    image: '/images/hero.jpg',
    summary: 'بازی آنلاین، بازی‌های ماهانه رایگان و تخفیف‌های اختصاصی برای یک سال.',
    description:
      'با اشتراک Essential می‌توانید آنلاین بازی کنید، هر ماه چند بازی رایگان بگیرید و از تخفیف‌های استور بهره ببرید. کد فعال‌سازی پس از خرید ارسال می‌شود.',
    specs: [
      { label: 'مدت', value: '۱۲ ماه' },
      { label: 'نوع', value: 'کد فعال‌سازی' },
      { label: 'مناسب', value: 'حساب‌های ایران و خارج' },
      { label: 'تحویل', value: 'فوری پس از پرداخت' },
    ],
    inStock: true,
  },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);

export const productCount = (slug: CategorySlug) =>
  products.filter((product) => product.category === slug).length;
