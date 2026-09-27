/**
 * فروشگاه مدرن افق - Mock Data
 * این فایل شامل داده‌های ساختگی واقع‌گرایانه برای شبیه‌سازی محصولات، دسته‌ها، سفارش‌ها، کاربران و نظرات است.
 * در مرحله اتصال به PHP، این متغیرها مستقیماً با پاسخ‌های JSON اندپوینت‌های PHP جایگزین می‌شوند.
 */

window.MOCK_DATA = {
  categories: [
    { id: 1, slug: 'lighting', name: 'روشنایی و آباژور', count: 18, icon: 'sun' },
    { id: 2, slug: 'audio', name: 'هدفون و تجهیزات صوتی', count: 24, icon: 'headphones' },
    { id: 3, slug: 'workspace', name: 'کیبورد و ملزومات میز کار', count: 32, icon: 'keyboard' },
    { id: 4, slug: 'stationery', name: 'نوشت‌افزار و دفترچه چرمی', count: 15, icon: 'book' },
    { id: 5, slug: 'lifestyle', name: 'لایف‌استایل و سرامیک', count: 29, icon: 'coffee' }
  ],

  products: [
    {
      id: 1,
      name: 'هدفون استودیویی مانیتورینگ افق مدل سایلنت Pro',
      slug: 'silent-pro-headphones',
      category: 'audio',
      categoryName: 'هدفون و تجهیزات صوتی',
      price: 4850000,
      oldPrice: 5400000,
      rating: 4.8,
      reviewsCount: 34,
      stock: 12,
      isFeatured: true,
      image: '/assets/images/product_minimal_headphones_1790508999251.jpg',
      images: [
        '/assets/images/product_minimal_headphones_1790508999251.jpg',
        '/assets/images/hero_modern_lifestyle_1790508990917.jpg'
      ],
      description: 'طراحی مینیمال و ارگونومیک با روکش چرم مصنوعی مرغوب، درایورهای ۴۰ میلی‌متری با پاسخ فرکانسی فوق‌العاده خطی، تفکیک صدایی بی‌نظیر برای آهنگسازی، پادکست و گوش سپردن به موسیقی باکیفیت.',
      specs: [
        { label: 'نوع اتصال', value: 'باسیم و بلوتوث نسخه ۵.۳' },
        { label: 'عمر باتری', value: 'تا ۴۵ ساعت پخش مداوم' },
        { label: 'وزن', value: '۲۴۰ گرم' },
        { label: 'گارانتی', value: '۱۸ ماه ضمانت تعویض افق' }
      ]
    },
    {
      id: 2,
      name: 'آباژور رومیزی سرامیکی دست‌ساز کورا با شید پلیسه',
      slug: 'cura-ceramic-lamp',
      category: 'lighting',
      categoryName: 'روشنایی و آباژور',
      price: 2150000,
      oldPrice: null,
      rating: 4.9,
      reviewsCount: 19,
      stock: 7,
      isFeatured: true,
      image: '/assets/images/product_ceramic_lamp_1790509008980.jpg',
      images: [
        '/assets/images/product_ceramic_lamp_1790509008980.jpg',
        '/assets/images/hero_modern_lifestyle_1790508990917.jpg'
      ],
      description: 'پایه سرامیکی پخته‌شده با لعاب مات سندبلاست و شید پلیسه‌ای مقاوم به حرارت با پخش نور ملایم و گرمابخش ۳۰۰۰ کلوین. ایده‌آل برای اتاق خواب و گوشه مطالعه سبک نوردیک و مینیمال.',
      specs: [
        { label: 'جنس پایه', value: 'سرامیک ارگانیک لعاب مات' },
        { label: 'نوع سرپیچ', value: 'E27 استاندارد' },
        { label: 'طول سیم', value: '۱.۸ متر با روکش کنفی و کلید بین‌راهی' },
        { label: 'گارانتی', value: '۲۴ ماه ضمانت سلامت فیزیکی' }
      ]
    },
    {
      id: 3,
      name: 'کیبورد مکانیکال سفارشی سایلنت مدل نئو ۷۵',
      slug: 'neo-75-mechanical-keyboard',
      category: 'workspace',
      categoryName: 'کیبورد و ملزومات میز کار',
      price: 6900000,
      oldPrice: 7600000,
      rating: 4.95,
      reviewsCount: 48,
      stock: 5,
      isFeatured: true,
      image: '/assets/images/product_mechanical_keyboard_1790509019389.jpg',
      images: [
        '/assets/images/product_mechanical_keyboard_1790509019389.jpg',
        '/assets/images/banner_promotional_persian_1790509028428.jpg'
      ],
      description: 'شاسی آلومینیومی ماشین‌کاری شده با وزن ۱.۲ کیلوگرم، سوییچ‌های سایلنت لواندر روغن‌کاری شده توسط متخصص، کلیدهای PBT دابل‌شات با چینش ارگونومیک ۷۵ درصدی، نورپردازی بک‌لایت گرم.',
      specs: [
        { label: 'سوییچ‌ها', value: 'سایلنت خطی Lubed Factory' },
        { label: 'کپ‌کلید', value: 'PBT ضخیم ضد سایش' },
        { label: 'سازگاری', value: 'ویندوز، مک‌اواس، لینوکس' },
        { label: 'گارانتی', value: '۱۲ ماه گارانتی قطعات برد' }
      ]
    },
    {
      id: 4,
      name: 'ست ژورنال چرمی دست‌دوز به همراه قلم برنجی کلاسیک',
      slug: 'leather-journal-brass-pen-set',
      category: 'stationery',
      categoryName: 'نوشت‌افزار و دفترچه چرمی',
      price: 1380000,
      oldPrice: 1650000,
      rating: 4.7,
      reviewsCount: 22,
      stock: 18,
      isFeatured: true,
      image: '/assets/images/banner_promotional_persian_1790509028428.jpg',
      images: [
        '/assets/images/banner_promotional_persian_1790509028428.jpg'
      ],
      description: 'جلد چرم طبیعی دباغی گیاهی با دوخت دستی موم‌زده، کاغذ کرافت ۱۰۰ گرم سازگار با انواع خودنویس بدون پخش جوهر، به همراه قلم تمام‌برنجی سنگین با مغزی ژاپنی.',
      specs: [
        { label: 'تعداد صفحات', value: '۱۹۲ برگ کرافت وارداتی' },
        { label: 'جنس قلم', value: 'برنج خالص تراش‌خورده' },
        { label: 'ابعاد جلد', value: '۱۵ × ۲۱ سانتی‌متر (قطع رقعی)' }
      ]
    },
    {
      id: 5,
      name: 'استند رومیزی مانیتور از چوب بلوط یکپارچه و استیل',
      slug: 'solid-oak-monitor-riser',
      category: 'workspace',
      categoryName: 'کیبورد و ملزومات میز کار',
      price: 3200000,
      oldPrice: null,
      rating: 4.85,
      reviewsCount: 15,
      stock: 8,
      isFeatured: false,
      image: '/assets/images/hero_modern_lifestyle_1790508990917.jpg',
      images: ['/assets/images/hero_modern_lifestyle_1790508990917.jpg'],
      description: 'ساخته شده از چوب طبیعی بلوط آمریکایی با پوشش روغن گیاهی مونوکوت بلژیکی، پایه‌های فولادی با رنگ کوره‌ای الکترواستاتیک مشکی مات، تحمل وزن تا ۳۵ کیلوگرم.',
      specs: [
        { label: 'طول استند', value: '۱۱۵ سانتی‌متر (مناسب دو مانیتور)' },
        { label: 'عرض', value: '۲۳ سانتی‌متر' },
        { label: 'ارتفاع', value: '۱۰ سانتی‌متر' }
      ]
    },
    {
      id: 6,
      name: 'ماگ سرامیکی مینیمال با روکش زبر خاکی و دسته ارگونومیک',
      slug: 'textured-ceramic-coffee-mug',
      category: 'lifestyle',
      categoryName: 'لایف‌استایل و سرامیک',
      price: 450000,
      oldPrice: 520000,
      rating: 4.9,
      reviewsCount: 56,
      stock: 35,
      isFeatured: false,
      image: '/assets/images/banner_promotional_persian_1790509028428.jpg',
      images: ['/assets/images/banner_promotional_persian_1790509028428.jpg'],
      description: 'طراحی انحصاری برای نوشیدن قهوه تخصصی و چای، بافت مات و لمس ماسه‌ای بیرونی و داخل لعاب‌خورده سفید براق برای شستشوی آسان.',
      specs: [
        { label: 'گنجایش', value: '۳۵۰ میلی‌لیتر' },
        { label: 'سازگاری', value: 'قابل استفاده در مایکروویو و ماشین ظرفشویی' }
      ]
    },
    {
      id: 7,
      name: 'چراغ خطی آویز سقف مدرن با دیمر لمسی بدون پرش',
      slug: 'modern-linear-pendant-light',
      category: 'lighting',
      categoryName: 'روشنایی و آباژور',
      price: 4950000,
      oldPrice: 5800000,
      rating: 4.6,
      reviewsCount: 11,
      stock: 4,
      isFeatured: false,
      image: '/assets/images/product_ceramic_lamp_1790509008980.jpg',
      images: ['/assets/images/product_ceramic_lamp_1790509008980.jpg'],
      description: 'پروفیل آلومینیومی اکسترود باریک مشکی آنودایز، چیپ‌های سامسونگ با شاخص تفکیک رنگ CRI>95، نور کاملاً یکدست و بدون سایه برای کانتر آشپزخانه و میز کار.',
      specs: [
        { label: 'توان مصرفی', value: '۴۸ وات' },
        { label: 'طول پروفیل', value: '۱۲۰ سانتی‌متر' }
      ]
    },
    {
      id: 8,
      name: 'پد ماوس و کیبورد پشمی نمدی طبیعی ضد لغزش سایز XL',
      slug: 'wool-felt-desk-mat-xl',
      category: 'workspace',
      categoryName: 'کیبورد و ملزومات میز کار',
      price: 890000,
      oldPrice: null,
      rating: 4.75,
      reviewsCount: 29,
      stock: 22,
      isFeatured: false,
      image: '/assets/images/product_mechanical_keyboard_1790509019389.jpg',
      images: ['/assets/images/product_mechanical_keyboard_1790509019389.jpg'],
      description: 'نمد پشم طبیعی فشرده با ضخامت ۳ میلی‌متر، سطح زیرین مجهز به نقاط سیلیکونی چسبنده به میز، عایق حرارت و نرمی فوق‌العاده زیر دست هنگام کار طولانی.',
      specs: [
        { label: 'ابعاد', value: '۹۰ در ۴۰ سانتی‌متر' },
        { label: 'رنگ', value: 'طوسی تیره ذغالی' }
      ]
    }
  ],

  orders: [
    {
      id: 'ORD-9842',
      date: '۱۴۰۳/۰۷/۰۵',
      status: 'delivered',
      statusText: 'تحویل داده شده',
      statusClass: 'status-success',
      total: 7000000,
      itemsCount: 2,
      paymentMethod: 'درگاه آنلاین (سامان)',
      items: [
        { id: 1, name: 'هدفون استودیویی مانیتورینگ افق', price: 4850000, quantity: 1 },
        { id: 2, name: 'آباژور رومیزی سرامیکی کورا', price: 2150000, quantity: 1 }
      ]
    },
    {
      id: 'ORD-9811',
      date: '۱۴۰۳/۰۶/۲۸',
      status: 'processing',
      statusText: 'در حال بسته‌بندی',
      statusClass: 'status-warning',
      total: 6900000,
      itemsCount: 1,
      paymentMethod: 'درگاه آنلاین (زرین‌پال)',
      items: [
        { id: 3, name: 'کیبورد مکانیکال سفارشی نئو ۷۵', price: 6900000, quantity: 1 }
      ]
    },
    {
      id: 'ORD-9740',
      date: '۱۴۰۳/۰۶/۱۵',
      status: 'delivered',
      statusText: 'تحویل داده شده',
      statusClass: 'status-success',
      total: 1380000,
      itemsCount: 1,
      paymentMethod: 'پرداخت در محل (کارتخوان)',
      items: [
        { id: 4, name: 'ست ژورنال چرمی به همراه قلم برنجی', price: 1380000, quantity: 1 }
      ]
    }
  ],

  user: {
    fullName: 'مهدی عزیزی',
    email: 'mahdiazizi400400@gmail.com',
    phone: '۰۹۱۲۳۴۵۶۷۸۹',
    role: 'کاربر طلایی',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
    joinedDate: '۱۴۰۲/۱۱/۲۰',
    walletBalance: 850000,
    addresses: [
      {
        id: 1,
        title: 'نشانی منزل',
        province: 'تهران',
        city: 'تهران',
        address: 'خیابان ولیعصر، بالاتر از پارک وی، کوچه افق، پلاک ۱۲، واحد ۴',
        postalCode: '۱۹۶۸۷۱۴۵۲۳',
        recipientName: 'مهدی عزیزی',
        recipientPhone: '۰۹۱۲۳۴۵۶۷۸۹',
        isDefault: true
      },
      {
        id: 2,
        title: 'محل کار',
        province: 'تهران',
        city: 'تهران',
        address: 'بزرگراه کردستان، خیابان شیراز جنوبی، برج فناوری، طبقه ۷، واحد ۷۰۲',
        postalCode: '۱۴۳۵۸۷۶۵۴۳',
        recipientName: 'مهدی عزیزی',
        recipientPhone: '۰۹۱۲۳۴۵۶۷۸۹',
        isDefault: false
      }
    ]
  },

  coupons: {
    'NOWRUZ': { discountPercent: 20, maxDiscount: 500000, label: 'تخفیف ۲۰ درصدی نوروز' },
    'PHP2026': { discountPercent: 15, maxDiscount: 400000, label: 'تخفیف ویژه توسعه‌دهندگان PHP' },
    'OFOGH': { discountAmount: 100000, label: '۱۰۰ هزار تومان تخفیف خرید اول' }
  },

  notifications: [
    { id: 1, title: 'سفارش شما تحویل مامور پست شد', time: '۲ ساعت پیش', isRead: false },
    { id: 2, title: 'افزایش اعتبار کیف پول به میزان ۵۰,۰۰۰ تومان', time: 'دیروز', isRead: false },
    { id: 3, title: 'محصول نشان‌شده شما مجدداً موجود شد', time: '۳ روز پیش', isRead: true }
  ],

  reviews: [
    {
      id: 1,
      userName: 'سارا مقدم',
      rating: 5,
      date: '۲ روز پیش',
      comment: 'کیفیت ساخت و متریال بی‌نظیر بود. بسته‌بندی بسیار شکیل و ارسال سر وقت رسید.',
      verified: true
    },
    {
      id: 2,
      userName: 'کیان راد',
      rating: 5,
      date: 'هفته گذشته',
      comment: 'تفکیک صدایی و خروجی فرکانس هدفون عالیه، دقیقاً همون چیزی بود که برای کارم نیاز داشتم.',
      verified: true
    },
    {
      id: 3,
      userName: 'نیلوفر رضایی',
      rating: 4,
      date: '۲ هفته پیش',
      comment: 'آباژور واقعاً فضای دلنشینی به اتاق داده. فقط کاش لامپ هم داخل جعبه قرار داشت.',
      verified: true
    }
  ],

  adminUsers: [
    { id: 1, name: 'مهدی عزیزی', email: 'mahdiazizi400400@gmail.com', role: 'مدیر کل', status: 'فعال', ordersCount: 14, registered: '۱۴۰۲/۱۱/۲۰' },
    { id: 2, name: 'رضا کمالی', email: 'reza.kamali@example.com', role: 'کاربر عادی', status: 'فعال', ordersCount: 3, registered: '۱۴۰۳/۰۲/۱۴' },
    { id: 3, name: 'مریم حسینی', email: 'm.hosseini@example.com', role: 'کاربر طلایی', status: 'فعال', ordersCount: 8, registered: '۱۴۰۳/۰۱/۱۰' },
    { id: 4, name: 'امیر صادقی', email: 'amir.s@example.com', role: 'کاربر عادی', status: 'مسدود', ordersCount: 0, registered: '۱۴۰۳/۰۶/۰۱' }
  ],

  // داده‌های دقیق فروش ماهانه برای کامپوننت نمودار D3
  monthlySales: [
    { month: 'فروردین', monthIndex: 1, revenue: 32000000, orders: 14, growth: 0 },
    { month: 'اردیبهشت', monthIndex: 2, revenue: 45000000, orders: 19, growth: 40.6 },
    { month: 'خرداد', monthIndex: 3, revenue: 38500000, orders: 16, growth: -14.4 },
    { month: 'تیر', monthIndex: 4, revenue: 52000000, orders: 22, growth: 35.1 },
    { month: 'مرداد', monthIndex: 5, revenue: 48000000, orders: 20, growth: -7.7 },
    { month: 'شهریور', monthIndex: 6, revenue: 64500000, orders: 27, growth: 34.4 },
    { month: 'مهر', monthIndex: 7, revenue: 84200000, orders: 35, growth: 30.5 },
    { month: 'آبان', monthIndex: 8, revenue: 78000000, orders: 32, growth: -7.4 },
    { month: 'آذر', monthIndex: 9, revenue: 91500000, orders: 39, growth: 17.3 },
    { month: 'دی', monthIndex: 10, revenue: 86000000, orders: 36, growth: -6.0 },
    { month: 'بهمن', monthIndex: 11, revenue: 104000000, orders: 44, growth: 20.9 },
    { month: 'اسفند', monthIndex: 12, revenue: 138000000, orders: 58, growth: 32.7 }
  ]
};
