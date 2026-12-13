import Image from 'next/image';
import Link from 'next/link';
import {
  BadgeCheck,
  ChevronLeft,
  Crown,
  Disc3,
  Gamepad2,
  Headphones,
  Joystick,
  ShieldCheck,
  Sparkles,
  Truck,
  Wallet,
} from 'lucide-react';
import ProductCard from '@/components/product-card';
import { categories, products } from '@/lib/products';

const icons = {
  consoles: Gamepad2,
  controllers: Joystick,
  audio: Headphones,
  games: Disc3,
  services: Crown,
} as const;

const featured = products.filter((product) => product.featured).slice(0, 4);

const trustItems = [
  { icon: BadgeCheck, title: 'کالای اورجینال', desc: 'پلمپ و با اصالت' },
  { icon: ShieldCheck, title: '۱۸ ماه گارانتی', desc: 'ضمانت پی‌اس پاشا' },
  { icon: Truck, title: 'ارسال سریع', desc: 'تهران ۲۴ ساعته' },
  { icon: Wallet, title: 'پرداخت مطمئن', desc: 'درگاه بانکی معتبر' },
];

const faqs = [
  {
    q: 'کنسول‌ها اورجینال و پلمپ هستند؟',
    a: 'بله. همه کنسول‌ها و لوازم جانبی نو، پلمپ و با گارانتی ۱۸ ماهه پی‌اس پاشا ارسال می‌شوند.',
  },
  {
    q: 'سفارش چند روزه به دست من می‌رسد؟',
    a: 'سفارش‌های تهران با پیک در کمتر از ۲۴ ساعت و شهرستان‌ها با پست پیشتاز یا تیپاکس در ۲ تا ۴ روز کاری تحویل می‌شوند.',
  },
  {
    q: 'بازی‌ها با حساب ایرانی اجرا می‌شوند؟',
    a: 'بازی‌های فیزیکی روی همه حساب‌ها اجرا می‌شوند. برای کدهای پلی‌استیشن پلاس و کارت هدیه، پیش از خرید با پشتیبانی هماهنگ کنید.',
  },
];

export default function HomePage() {
  return (
    <>
      <section className="container-page grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-20">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-brand/40 bg-brand/10 px-3 py-1.5 text-xs font-bold text-brand-soft">
            <Sparkles className="size-4" />
            فروشگاه تخصصی دنیای پلی‌استیشن
          </span>

          <h1 className="mt-6 text-3xl font-black leading-[1.5] sm:text-5xl sm:leading-[1.35]">
            دنیای پلی‌استیشن،
            <br />
            <span className="bg-gradient-to-l from-brand-soft to-accent bg-clip-text text-transparent">
              اورجینال و مطمئن.
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-8 text-zinc-400 sm:text-base">
            کنسول پلی‌استیشن ۵، دسته دوال سنس، هدست و بازی‌های اورجینال را با گارانتی معتبر و ارسال سریع از پی‌اس پاشا
            بخرید.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/products?cat=consoles" className="btn btn-primary">
              خرید کنسول PS5
              <ChevronLeft className="size-4" />
            </Link>
            <Link href="/products?cat=games" className="btn btn-ghost">
              مشاهده بازی‌ها
            </Link>
          </div>

          <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6">
            {[
              { value: '۹٬۵۰۰+', label: 'سفارش موفق' },
              { value: '۴.۹', label: 'رضایت خریداران' },
              { value: '۱۲ سال', label: 'سابقه فروش' },
            ].map((stat) => (
              <div key={stat.label}>
                <dt className="text-xl font-black text-ink">{stat.value}</dt>
                <dd className="mt-1 text-xs text-zinc-500">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative">
          <div className="absolute inset-8 rounded-full bg-brand/20 blur-3xl" aria-hidden />
          <div className="relative overflow-hidden rounded-[2rem] border border-line bg-panel">
            <Image
              src="/images/hero.jpg"
              alt="کنسول پلی‌استیشن ۵ و دسته بی‌سیم"
              width={1392}
              height={752}
              priority
              className="h-full w-full object-cover"
            />
          </div>
          <div className="absolute bottom-5 right-5 rounded-2xl border border-line bg-night/90 px-4 py-3 backdrop-blur">
            <p className="text-xs text-zinc-400">شروع قیمت کنسول</p>
            <p className="mt-1 text-sm font-extrabold">۴۴٬۵۰۰٬۰۰۰ تومان</p>
          </div>
        </div>
      </section>

      <section className="border-y border-line/70 bg-panel/50 py-6">
        <div className="container-page grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {trustItems.map((item) => (
            <div key={item.title} className="flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand-soft">
                <item.icon className="size-5" />
              </span>
              <div>
                <p className="text-sm font-bold">{item.title}</p>
                <p className="text-xs text-zinc-500">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black">دسته‌بندی‌ها</h2>
            <p className="mt-2 text-sm text-zinc-500">از کنسول تا بازی، هر چیزی که برای بازی لازم دارید.</p>
          </div>
          <Link href="/products" className="text-sm font-bold text-brand-soft hover:text-ink">
            همه محصولات ←
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((category) => {
            const Icon = icons[category.slug];
            return (
              <Link
                key={category.slug}
                href={`/products?cat=${category.slug}`}
                className="group rounded-2xl border border-line bg-panel p-5 transition hover:-translate-y-1 hover:border-brand/60"
              >
                <span className="grid size-12 place-items-center rounded-xl bg-brand/10 text-brand-soft transition group-hover:bg-brand group-hover:text-white">
                  <Icon className="size-6" />
                </span>
                <h3 className="mt-4 text-sm font-bold">{category.name}</h3>
                <p className="mt-1 text-xs leading-6 text-zinc-500">{category.desc}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="container-page pb-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black">پرفروش‌ترین‌ها</h2>
            <p className="mt-2 text-sm text-zinc-500">انتخاب‌های محبوب گیمرها در پی‌اس پاشا.</p>
          </div>
          <Link href="/products" className="btn btn-ghost">
            مشاهده کاتالوگ کامل
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>

      <section className="container-page pb-16">
        <div className="relative overflow-hidden rounded-[2rem] border border-brand/30 bg-gradient-to-l from-brand/25 via-brand/10 to-panel px-6 py-10 sm:px-12">
          <div className="absolute -left-16 top-1/2 size-64 -translate-y-1/2 rounded-full bg-brand/30 blur-3xl" aria-hidden />
          <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <span className="text-xs font-bold text-brand-soft">پلی‌استیشن پلاس</span>
              <h2 className="mt-2 text-2xl font-black sm:text-3xl">یک سال بازی آنلاین، از همین حالا.</h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-zinc-400">
                اشتراک ۱۲ ماهه Essential با بازی‌های ماهانه رایگان، بازی آنلاین و تخفیف‌های استور. کد فعال‌سازی فوری
                ارسال می‌شود.
              </p>
            </div>
            <Link href="/products/plus-12m" className="btn btn-primary shrink-0">
              خرید اشتراک ۱۲ ماهه
              <ChevronLeft className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="container-page pb-16">
        <h2 className="text-2xl font-black">چرا پی‌اس پاشا؟</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: BadgeCheck, title: 'کالای اصل', desc: 'همه محصولات با پلمپ و اصالت تضمینی عرضه می‌شوند.' },
            { icon: ShieldCheck, title: 'گارانتی واقعی', desc: '۱۸ ماه ضمانت تعویض و تعمیر روی کنسول‌ها.' },
            { icon: Truck, title: 'ارسال سریع', desc: 'بسته‌بندی ایمن و ارسال به همه شهرهای ایران.' },
            { icon: Headphones, title: 'پشتیبانی تخصصی', desc: 'راهنمای خرید و پاسخ به پرسش‌های فنی، هر روز.' },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-line bg-panel p-5">
              <item.icon className="size-6 text-brand-soft" />
              <h3 className="mt-3 text-sm font-bold">{item.title}</h3>
              <p className="mt-2 text-xs leading-6 text-zinc-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page max-w-3xl pb-20">
        <h2 className="text-2xl font-black">پرسش‌های متداول</h2>
        <div className="mt-6 space-y-3">
          {faqs.map((faq) => (
            <details key={faq.q} className="group rounded-2xl border border-line bg-panel p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold">
                {faq.q}
                <span className="text-lg text-zinc-500 transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-7 text-zinc-400">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
