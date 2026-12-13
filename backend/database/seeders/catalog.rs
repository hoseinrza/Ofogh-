use laravel::db::seeder;
use laravel::model::create;
use serde_json::json;

use crate::models::{Category, Coupon, Product};

#[seeder(without_events)]
pub async fn catalog() -> laravel::Result<()> {
    if Product::query().count().await? > 0 {
        return Ok(());
    }

    let categories = [
        ("روشنایی و آباژور", "lighting", "sun"),
        ("هدفون و تجهیزات صوتی", "audio", "headphones"),
        ("کیبورد و ملزومات میز کار", "workspace", "keyboard"),
        ("نوشت‌افزار و دفترچه چرمی", "stationery", "book"),
        ("لایف‌استایل و سرامیک", "lifestyle", "coffee"),
    ];

    for (name, slug, icon) in categories {
        create!(Category { name, slug, icon }).await?;
    }

    let ids = category_ids().await?;

    create!(Product {
        category_id: ids[1],
        name: "هدفون استودیویی مانیتورینگ افق مدل سایلنت Pro",
        slug: "silent-pro-headphones",
        price: 4_850_000,
        old_price: Some(5_400_000),
        rating: 4.8,
        reviews_count: 34,
        stock: 12,
        is_featured: true,
        image: "/assets/images/product_minimal_headphones_1790508999251.jpg",
        description: "طراحی مینیمال و ارگونومیک با روکش چرم مصنوعی مرغوب، درایورهای ۴۰ میلی‌متری با پاسخ فرکانسی خطی و تفکیک صدای بی‌نظیر برای آهنگسازی و پادکست.",
        specs: json!([
            { "label": "نوع اتصال", "value": "باسیم و بلوتوث نسخه ۵.۳" },
            { "label": "عمر باتری", "value": "تا ۴۵ ساعت پخش مداوم" },
            { "label": "وزن", "value": "۲۴۰ گرم" }
        ]),
    })
    .await?;

    create!(Product {
        category_id: ids[0],
        name: "آباژور رومیزی سرامیکی دست‌ساز کورا با شید پلیسه",
        slug: "cura-ceramic-lamp",
        price: 2_150_000,
        rating: 4.9,
        reviews_count: 19,
        stock: 7,
        is_featured: true,
        image: "/assets/images/product_ceramic_lamp_1790509008980.jpg",
        description: "پایه سرامیکی پخته‌شده با لعاب مات سندبلاست و شید پلیسه‌ای مقاوم به حرارت با پخش نور ملایم ۳۰۰۰ کلوین، مناسب اتاق خواب و گوشه مطالعه.",
        specs: json!([
            { "label": "جنس پایه", "value": "سرامیک ارگانیک لعاب مات" },
            { "label": "نوع سرپیچ", "value": "E27 استاندارد" }
        ]),
    })
    .await?;

    create!(Product {
        category_id: ids[2],
        name: "کیبورد مکانیکال سفارشی سایلنت مدل نئو ۷۵",
        slug: "neo-75-mechanical-keyboard",
        price: 6_900_000,
        old_price: Some(7_600_000),
        rating: 4.95,
        reviews_count: 48,
        stock: 5,
        is_featured: true,
        image: "/assets/images/product_mechanical_keyboard_1790509019389.jpg",
        description: "شاسی آلومینیومی ماشین‌کاری شده با وزن ۱.۲ کیلوگرم، سوییچ‌های سایلنت خطی روغن‌کاری شده، کلیدهای PBT دابل‌شات و چینش ارگونومیک ۷۵ درصدی.",
        specs: json!([
            { "label": "سوییچ‌ها", "value": "سایلنت خطی Lubed Factory" },
            { "label": "کپ‌کلید", "value": "PBT ضخیم ضد سایش" }
        ]),
    })
    .await?;

    create!(Product {
        category_id: ids[3],
        name: "ست ژورنال چرمی دست‌دوز به همراه قلم برنجی کلاسیک",
        slug: "leather-journal-brass-pen-set",
        price: 1_380_000,
        old_price: Some(1_650_000),
        rating: 4.7,
        reviews_count: 22,
        stock: 18,
        is_featured: true,
        image: "/assets/images/banner_promotional_persian_1790509028428.jpg",
        description: "جلد چرم طبیعی دباغی گیاهی با دوخت دستی موم‌زده، کاغذ کرافت ۱۰۰ گرم سازگار با خودنویس و قلم تمام‌برنجی سنگین با مغزی ژاپنی.",
        specs: json!([
            { "label": "تعداد صفحات", "value": "۱۹۲ برگ کرافت وارداتی" },
            { "label": "جنس قلم", "value": "برنج خالص تراش‌خورده" }
        ]),
    })
    .await?;

    create!(Product {
        category_id: ids[2],
        name: "استند رومیزی مانیتور از چوب بلوط یکپارچه و استیل",
        slug: "solid-oak-monitor-riser",
        price: 3_200_000,
        rating: 4.85,
        reviews_count: 15,
        stock: 8,
        image: "/assets/images/hero_modern_lifestyle_1790508990917.jpg",
        description: "ساخته شده از چوب طبیعی بلوط آمریکایی با پوشش روغن گیاهی، پایه‌های فولادی با رنگ کوره‌ای مشکی مات و تحمل وزن تا ۳۵ کیلوگرم.",
        specs: json!([
            { "label": "طول استند", "value": "۱۱۵ سانتی‌متر" },
            { "label": "ارتفاع", "value": "۱۰ سانتی‌متر" }
        ]),
    })
    .await?;

    create!(Product {
        category_id: ids[4],
        name: "ماگ سرامیکی مینیمال با روکش زبر خاکی و دسته ارگونومیک",
        slug: "textured-ceramic-coffee-mug",
        price: 450_000,
        old_price: Some(520_000),
        rating: 4.9,
        reviews_count: 56,
        stock: 35,
        image: "/assets/images/banner_promotional_persian_1790509028428.jpg",
        description: "بافت مات و لمس ماسه‌ای بیرونی با داخل لعاب‌خورده سفید براق، مناسب قهوه تخصصی و چای، قابل استفاده در مایکروویو.",
        specs: json!([{ "label": "گنجایش", "value": "۳۵۰ میلی‌لیتر" }]),
    })
    .await?;

    create!(Product {
        category_id: ids[0],
        name: "چراغ خطی آویز سقف مدرن با دیمر لمسی بدون پرش",
        slug: "modern-linear-pendant-light",
        price: 4_950_000,
        old_price: Some(5_800_000),
        rating: 4.6,
        reviews_count: 11,
        stock: 4,
        image: "/assets/images/product_ceramic_lamp_1790509008980.jpg",
        description: "پروفیل آلومینیومی اکسترود باریک مشکی آنودایز، چیپ‌های سامسونگ با شاخص تفکیک رنگ CRI>95 و نور یکدست بدون سایه.",
        specs: json!([{ "label": "توان مصرفی", "value": "۴۸ وات" }]),
    })
    .await?;

    create!(Product {
        category_id: ids[2],
        name: "پد ماوس و کیبورد پشمی نمدی طبیعی ضد لغزش سایز XL",
        slug: "wool-felt-desk-mat-xl",
        price: 890_000,
        rating: 4.75,
        reviews_count: 29,
        stock: 22,
        image: "/assets/images/product_mechanical_keyboard_1790509019389.jpg",
        description: "نمد پشم طبیعی فشرده با ضخامت ۳ میلی‌متر و سطح زیرین سیلیکونی چسبنده، عایق حرارت و نرمی فوق‌العاده زیر دست.",
        specs: json!([{ "label": "ابعاد", "value": "۹۰ در ۴۰ سانتی‌متر" }]),
    })
    .await?;

    create!(Coupon {
        code: "NOWRUZ",
        label: "تخفیف ۲۰ درصدی نوروز",
        discount_percent: Some(20),
        max_discount: Some(500_000),
    })
    .await?;

    create!(Coupon {
        code: "OFOGH2026",
        label: "تخفیف ویژه سال ۱۴۰۵",
        discount_percent: Some(15),
        max_discount: Some(400_000),
    })
    .await?;

    create!(Coupon {
        code: "OFOGH",
        label: "۱۰۰ هزار تومان تخفیف خرید اول",
        discount_amount: Some(100_000),
    })
    .await?;

    Ok(())
}

pub async fn category_ids() -> laravel::Result<Vec<i64>> {
    Ok(Category::query()
        .order_by(Category::id)
        .get()
        .await?
        .iter()
        .map(|category| category.id)
        .collect())
}
