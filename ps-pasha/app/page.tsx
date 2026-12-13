import Image from 'next/image';
import Link from 'next/link';
import { BadgeCheck, ChevronLeft, Headphones, ShieldCheck, Truck, Wallet } from 'lucide-react';
import ProductCard from '@/components/product-card';
import HeroArt from '@/components/hero-art';
import { categoryIcon } from '@/components/category-icons';
import { categoryIds, getCategories } from '@/lib/catalog';
import { getCatalog } from '@/lib/store';
import { fa } from '@/lib/format';
import { imageSrc } from '@/lib/image';
import { faqs as faqContent, homeSections, installService, returns as returnPolicy, site } from '@/lib/site-content';

const trustItems = [
  { icon: BadgeCheck, title: 'تضمین اصالت کالا', desc: 'اورجینال و پلمپ' },
  { icon: Headphones, title: 'مشاوره رایگان', desc: 'قبل و بعد از خرید' },
  { icon: Wallet, title: 'آپدیت روزانه', desc: 'قیمت هماهنگ با بازار' },
  { icon: Truck, title: 'ارسال سفارش', desc: 'به تمام نقاط کشور' },
];

const faqs = faqContent.groups.flatMap((group) => group.items).slice(0, 4);

export const revalidate = 0;

export default async function HomePage() {
  const [catalog, tree] = await Promise.all([getCatalog(), getCategories()]);

  const featured = catalog.filter((product) => product.featured).slice(0, 4);
  const roots = [...tree].sort((a, b) => b.total - a.total);
  const newest = [...catalog]
    .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))
    .slice(0, 4);
  const deals = catalog.filter((product) => product.oldPrice).slice(0, 4);

  return (
    <>
      {/* Hero: dark stage, custom vector art, red light. */}
      <section className="theme-dark relative overflow-hidden border-b border-line">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-2/3 bg-[radial-gradient(circle_at_60%_50%,rgba(197,22,28,0.22),transparent_65%)]"
        />

        <div className="container-page relative grid items-center gap-4 py-5 sm:gap-6 sm:py-8 lg:grid-cols-[0.92fr_1.08fr] lg:gap-4 lg:py-10">
          <div className="order-1">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-bold text-zinc-200 sm:px-3 sm:py-1.5 sm:text-[11px]">
              <span className="size-1.5 rounded-full bg-brand" />
              فروشگاه تخصصی کنسول و تجهیزات گیمینگ
            </span>

            <h1 className="mt-3 text-[1.5rem] font-black leading-[1.4] text-ink sm:mt-5 sm:text-4xl sm:leading-[1.3] lg:text-[2.6rem]">
              تجربه بازی،
              <br />
              <span className="text-brand-soft">در سطحی متفاوت</span>
            </h1>

            <p className="mt-3 max-w-md text-[13px] leading-6 text-zinc-400 sm:mt-4 sm:text-[15px] sm:leading-8">
              جدیدترین کنسول‌ها و تجهیزات گیمینگ را کشف کن و برای تجربه بعدی خودت آماده شو.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2 sm:mt-7 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
              <Link href="/products" className="btn btn-primary w-full !px-2 !text-[13px] sm:w-auto sm:!px-5 sm:!text-sm">
                مشاهده محصولات
                <ChevronLeft className="size-4" />
              </Link>
              <Link
                href="#deals"
                className="btn w-full border border-white/20 bg-transparent !px-2 !text-[13px] text-white hover:border-white/40 hover:bg-white/5 hover:text-white sm:w-auto sm:!px-5 sm:!text-sm"
              >
                مشاهده پیشنهادهای ویژه
              </Link>
            </div>

            <ul className="mt-7 hidden flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-zinc-500 sm:flex">
              <li className="flex items-center gap-1.5"><ShieldCheck className="size-3.5 text-brand-soft" /> تضمین اصالت کالا</li>
              <li className="flex items-center gap-1.5"><Truck className="size-3.5 text-brand-soft" /> ارسال به تمام نقاط کشور</li>
              <li className="flex items-center gap-1.5"><Headphones className="size-3.5 text-brand-soft" /> مشاوره رایگان</li>
            </ul>
          </div>

          <div className="order-2 -mx-4 sm:mx-0">
            <HeroArt className="h-auto w-full" />
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-surface py-4 sm:py-6">
        <div className="container-page grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {trustItems.map((item) => (
            <div key={item.title} className="flex items-center gap-2 sm:gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand sm:size-11 sm:rounded-xl">
                <item.icon className="size-4 sm:size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold leading-5 sm:text-sm">{item.title}</p>
                <p className="hidden text-xs text-zinc-500 sm:block">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black">{homeSections.categories.title}</h2>
            <p className="mt-2 text-sm text-zinc-500">{site.short}</p>
          </div>
          <Link href="/products" className="text-sm font-bold text-brand hover:text-brand-soft">
            همه محصولات ←
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {roots.map((category) => {
            const Icon = categoryIcon(category.icon);
            const ids = categoryIds(tree, category.slug);
            const cover =
              category.image ?? catalog.find((product) => ids.includes(product.categoryId ?? -1))?.image;
            return (
              <Link
                key={category.slug}
                href={`/products?cat=${encodeURIComponent(category.slug)}`}
                className="group relative overflow-hidden rounded-2xl border border-line bg-panel"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-surface">
                  {cover ? (
                    <Image
                      src={imageSrc(cover)}
                      alt={category.name}
                      fill
                      unoptimized
                      sizes="(min-width: 1024px) 300px, 50vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <span className="grid h-full place-items-center text-zinc-600">
                      <Icon className="size-10" />
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 p-4">
                  <div>
                    <h3 className="text-sm font-bold">{category.name}</h3>
                    <p className="mt-1 text-xs text-zinc-500">{fa(category.total)} محصول</p>
                  </div>
                  <ChevronLeft className="size-4 shrink-0 text-zinc-600 transition group-hover:text-brand" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="container-page pb-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black">{homeSections.featured.title}</h2>
            <p className="mt-2 text-sm text-zinc-500">{homeSections.featured.sub}</p>
          </div>
          <Link href="/products" className="btn btn-ghost">
            کاتالوگ کامل
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>

      {deals.length > 0 && (
        <section id="deals" className="theme-dark border-y border-line py-14">
          <div className="container-page">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-brand-soft">قیمت‌های ویژه</span>
                <h2 className="mt-2 text-2xl font-black text-ink">{homeSections.deals.title}</h2>
                <p className="mt-2 text-sm text-zinc-400">{homeSections.deals.sub}</p>
              </div>
              <Link href="/products" className="btn btn-primary">
                دیدن همه تخفیف‌ها
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
              {deals.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="container-page py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black">{homeSections.newest.title}</h2>
            <p className="mt-2 text-sm text-zinc-500">{homeSections.newest.sub}</p>
          </div>
          <Link href="/products" className="text-sm font-bold text-brand hover:text-brand-soft">
            همه محصولات ←
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {newest.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>

      <section className="container-page pb-14">
        <div className="theme-dark overflow-hidden rounded-3xl border border-line">
          <div className="grid items-center gap-6 p-6 sm:p-10 lg:grid-cols-[1fr_auto]">
            <div>
              <h2 className="text-xl font-black text-ink sm:text-2xl">{installService.title}</h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-400">{installService.text}</p>
            </div>
            <Link href="/contact" className="btn btn-primary w-full sm:w-auto">
              {installService.cta}
              <ChevronLeft className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="container-page pb-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {returnPolicy.promises.map((item, index) => ({ ...item, icon: [BadgeCheck, ShieldCheck, Truck, Headphones][index] })).map((item) => (
            <div key={item.title} className="rounded-2xl border border-line bg-panel p-5">
              <item.icon className="size-6 text-brand" />
              <h3 className="mt-3 text-sm font-bold">{item.title}</h3>
              <p className="mt-2 text-xs leading-6 text-zinc-500">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page max-w-3xl pb-20">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-black">{faqContent.title}</h2>
            <p className="mt-2 text-sm text-zinc-500">{faqContent.lead}</p>
          </div>
          <Link href="/faq" className="text-sm font-bold text-brand hover:text-brand-soft">
            {homeSections.faqLink} ←
          </Link>
        </div>
        <div className="mt-6 space-y-3">
          {faqs.map((faq) => (
            <details key={faq.q} className="group rounded-2xl border border-line bg-panel p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold">
                {faq.q}
                <span className="text-lg text-zinc-500 transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-7 text-zinc-500">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
