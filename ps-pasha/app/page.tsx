import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import {
  BadgeCheck,
  ChevronLeft,
  Gamepad2,
  Headphones,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  Wallet,
} from 'lucide-react';
import ProductCard from '@/components/product-card';
import ProductCarousel from '@/components/product-carousel';
import HeroBanners from '@/components/hero-banners';
import DealsTimer from '@/components/deals-timer';
import { categoryIcon } from '@/components/category-icons';
import { categoryIds, getCategories } from '@/lib/catalog';
import { getCatalog } from '@/lib/store';
import { fa } from '@/lib/format';
import { imageSrc } from '@/lib/image';
import { formatDate, getPosts } from '@/lib/blog';
import BlogCover from '@/components/blog-cover';
import { faqs as faqContent, homeSections, installService, returns as returnPolicy, site } from '@/lib/site-content';

const trustItems = [
  { icon: BadgeCheck, title: 'تضمین اصالت کالا', desc: 'اورجینال و پلمپ' },
  { icon: Headphones, title: 'مشاوره رایگان', desc: 'قبل و بعد از خرید' },
  { icon: Wallet, title: 'آپدیت روزانه', desc: 'قیمت هماهنگ با بازار' },
  { icon: Truck, title: 'ارسال سفارش', desc: 'به تمام نقاط کشور' },
];

const brands = ['PlayStation', 'Xbox', 'Nintendo', 'Meta Quest', 'DualSense', 'Thrustmaster'];

const faqs = faqContent.groups.flatMap((group) => group.items).slice(0, 4);

const discountOf = (price: number, oldPrice?: number | null) =>
  oldPrice && oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;

function Block({
  children,
  className = '',
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={`card-block p-3.5 sm:p-5 ${className}`}>
      {children}
    </section>
  );
}

function BlockHead({
  title,
  sub,
  href,
  linkLabel,
}: {
  title: string;
  sub?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-3.5 flex items-end justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-base font-black sm:text-lg">{title}</h2>
        {sub && <p className="mt-1 text-[11px] text-zinc-500 sm:text-xs">{sub}</p>}
      </div>
      {href && (
        <Link href={href} className="chip shrink-0 bg-surface text-zinc-300 hover:text-brand">
          {linkLabel ?? 'همه'}
          <ChevronLeft className="size-3.5" />
        </Link>
      )}
    </div>
  );
}

export const revalidate = 0;

export default async function HomePage() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';
  const [catalog, tree, heroRes, posts] = await Promise.all([
    getCatalog(),
    getCategories(),
    fetch(`${apiUrl}/api/hero-banners`, { cache: 'no-store' }).then((r) => r.json()).catch(() => ({ data: [] })),
    getPosts(),
  ]);
  const heroImages = (heroRes?.data ?? []).map((b: { image: string }) => b.image).filter(Boolean);
  const heroList = heroImages.length ? heroImages : ['/hero/hero-1.webp', '/hero/hero-2.webp', '/hero/hero-3.webp'];

  const roots = [...tree].sort((a, b) => b.total - a.total);
  const featuredRoot = roots.find((category) => category.name.includes('کنسول')) ?? roots[0];
  const categoryTiles = featuredRoot
    ? [featuredRoot, ...roots.filter((category) => category.id !== featuredRoot.id)]
    : roots;

  const deals = catalog
    .filter((product) => discountOf(product.price, product.oldPrice) > 0)
    .sort((a, b) => discountOf(b.price, b.oldPrice) - discountOf(a.price, a.oldPrice))
    .slice(0, 12);

  const featured = catalog.filter((product) => product.featured).slice(0, 12);
  const newest = [...catalog]
    .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))
    .slice(0, 12);

  const reviewTotal = catalog.reduce((sum, product) => sum + (product.reviews ?? 0), 0);
  const ratingAverage = catalog.length
    ? catalog.reduce((sum, product) => sum + (product.rating ?? 0), 0) / catalog.length
    : 0;

  return (
    <div className="container-page space-y-3 py-3 sm:space-y-4 sm:py-5">
      {/* Hero slider. */}
      <section className="card-block overflow-hidden p-0">
        <h1 className="sr-only">پی‌اس پاشا، فروشگاه تخصصی کنسول، بازی و لوازم جانبی گیمینگ</h1>
        <HeroBanners images={heroList} />
      </section>

      {/* Trust strip. */}
      <Block className="!py-3">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
          {trustItems.map((item) => (
            <div key={item.title} className="flex items-center gap-2">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand sm:size-9">
                <item.icon className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-bold sm:text-xs">{item.title}</p>
                <p className="hidden truncate text-[10px] text-zinc-500 sm:block">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </Block>

      {/* Categories: one brand feature card and clean subcategory hub cards. */}
      <Block>
        <BlockHead title={homeSections.categories.title} href="/products" linkLabel="همه محصولات" />

        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-[1.65fr_1fr] lg:grid-rows-2">
          {categoryTiles.map((category, index) => {
            const Icon = categoryIcon(category.icon);
            const ids = categoryIds(tree, category.slug);
            const cover =
              category.image ??
              catalog.find((product) => ids.includes(product.categoryId ?? -1) && product.image)?.image;
            const href = `/products?cat=${encodeURIComponent(category.slug)}`;
            const children = category.children
              .filter((child) => child.total > 0)
              .sort((a, b) => b.total - a.total)
              .slice(0, 3);

            if (index === 0) {
              return (
                <article
                  key={category.slug}
                  className="group relative col-span-2 flex items-center gap-3.5 overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#c5161c_0%,#9c1116_55%,#6f0b0f_100%)] p-4 text-white shadow-[0_22px_40px_-30px_rgba(197,22,28,0.95)] lg:col-span-1 lg:row-span-2 lg:min-h-[300px] lg:gap-5 lg:p-7"
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(255,255,255,0.18),transparent_55%)]"
                  />
                  <Icon
                    aria-hidden
                    className="pointer-events-none absolute -bottom-6 -left-5 size-36 text-white/[0.07]"
                  />

                  <div className="relative size-28 shrink-0 self-center sm:size-36 lg:size-64 xl:size-72">
                    {cover ? (
                      <Image
                        src={imageSrc(cover)}
                        alt={category.name}
                        fill
                        unoptimized
                        loading="eager"
                        sizes="(min-width: 1280px) 288px, (min-width: 1024px) 256px, 144px"
                        className="object-contain drop-shadow-[0_20px_28px_rgba(0,0,0,0.38)] transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <span className="grid h-full place-items-center text-white/40">
                        <Icon className="size-12" />
                      </span>
                    )}
                  </div>

                  <div className="relative flex min-w-0 flex-1 flex-col gap-1.5 lg:gap-2.5">
                    <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold backdrop-blur lg:px-3 lg:text-[11px]">
                      <Icon className="size-3.5" />
                      {fa(category.total)} محصول
                    </span>
                    <h3 className="text-base font-black leading-6 sm:text-lg lg:text-2xl lg:leading-9">
                      <Link href={href} className="after:absolute after:inset-0 after:content-['']">
                        {category.name}
                      </Link>
                    </h3>
                    {children.length > 0 && (
                      <div className="relative z-10 flex flex-wrap gap-1.5 lg:gap-2">
                        {children.map((child) => (
                          <Link
                            key={child.slug}
                            href={`/products?cat=${encodeURIComponent(child.slug)}`}
                            className="rounded-lg bg-black/20 px-2 py-1 text-[10px] font-bold text-white/90 transition hover:bg-white hover:text-brand lg:rounded-xl lg:px-2.5 lg:py-1.5 lg:text-[11px]"
                          >
                            {child.name}
                          </Link>
                        ))}
                      </div>
                    )}
                    <span className="mt-auto inline-flex w-fit items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-[11px] font-black text-brand shadow-[0_12px_24px_-16px_rgba(0,0,0,0.7)] transition group-hover:bg-white/90 lg:mt-2 lg:px-5 lg:py-2.5 lg:text-xs">
                      مشاهده و خرید
                      <ChevronLeft className="size-3.5 transition group-hover:-translate-x-1" />
                    </span>
                  </div>
                </article>
              );
            }

            return (
              <article
                key={category.slug}
                className="group relative col-span-1 flex flex-col gap-2 rounded-2xl border border-line bg-surface/50 p-3 transition hover:border-brand/35 hover:bg-panel hover:shadow-[0_18px_36px_-28px_rgba(197,22,28,0.5)] sm:p-4 lg:flex-row lg:items-center lg:gap-4 lg:p-5"
              >
                <div className="flex items-start justify-between gap-2 lg:flex-col lg:items-center lg:gap-2">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand transition group-hover:bg-brand group-hover:text-white lg:size-14 lg:rounded-2xl">
                    <Icon className="size-5 lg:size-7" />
                  </span>
                  <span className="rounded-full border border-line bg-panel px-2 py-0.5 text-[10px] font-bold text-zinc-500">
                    {fa(category.total)} محصول
                  </span>
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <h3 className="text-[13px] font-black leading-6 sm:text-[15px] lg:text-lg">
                    <Link href={href} className="after:absolute after:inset-0 after:content-['']">
                      {category.name}
                    </Link>
                  </h3>

                  {children.length > 0 && (
                    <ul className="relative z-10 hidden flex-wrap gap-1.5 sm:flex">
                      {children.map((child) => (
                        <li key={child.slug}>
                          <Link
                            href={`/products?cat=${encodeURIComponent(child.slug)}`}
                            className="inline-flex rounded-lg border border-line bg-panel px-2 py-1 text-[10px] font-bold text-zinc-500 transition hover:border-brand hover:text-brand"
                          >
                            {child.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}

                  <span className="mt-auto inline-flex items-center gap-1 pt-1 text-[11px] font-bold text-brand lg:text-xs">
                    مشاهده محصولات
                    <ChevronLeft className="size-3.5 transition group-hover:-translate-x-1" />
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </Block>

      {/* Deals. */}
      {deals.length > 0 && (
        <Block id="deals">
          <div className="mb-3.5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-sale">
                <span className="size-1.5 rounded-full bg-sale" />
                قیمت‌های ویژه امروز
              </span>
              <h2 className="mt-1 text-base font-black sm:text-lg">{homeSections.deals.title}</h2>
            </div>
            <DealsTimer />
          </div>

          <ProductCarousel href="/products" linkLabel="همه تخفیف‌ها">
            {deals.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </ProductCarousel>
        </Block>
      )}

      {/* Featured. */}
      <Block>
        <BlockHead
          title={homeSections.featured.title}
          sub={homeSections.featured.sub}
          href="/products"
          linkLabel="نمایش همه محصولات"
        />
        <ProductCarousel>
          {featured.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </ProductCarousel>
      </Block>

      {/* Brands. */}
      <Block className="!py-3.5">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <span className="text-[11px] font-bold text-zinc-500">برندهای موجود</span>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 sm:gap-x-7">
            {brands.map((brand) => (
              <span
                key={brand}
                dir="ltr"
                className="text-[13px] font-black tracking-wide text-zinc-600 transition hover:text-brand sm:text-sm"
              >
                {brand}
              </span>
            ))}
          </div>
        </div>
      </Block>

      {/* Install service. */}
      <section className="card-block theme-dark relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-brand/25 blur-3xl"
        />

        <div className="relative grid gap-5 p-4 sm:p-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-8">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10.5px] font-bold text-brand-soft">
              <Sparkles className="size-3.5" />
              خدمات فروشگاه
            </span>
            <h2 className="mt-2.5 text-lg font-black leading-8 text-ink sm:text-2xl sm:leading-10">
              {installService.title}
            </h2>
            <p className="mt-2.5 max-w-2xl text-[12px] leading-6 text-zinc-400 sm:text-[13px] sm:leading-8">
              {installService.text}
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
              <Link href="/contact" className="btn btn-primary w-full rounded-xl px-5 py-3 sm:w-auto">
                {installService.cta}
                <ChevronLeft className="size-4" />
              </Link>
              <span className="text-center text-[10.5px] text-zinc-500 sm:text-right">{site.hours}</span>
            </div>
          </div>

          <div className="order-first lg:order-none">
            <div className="relative aspect-[3/2]">
              <Image
                src={imageSrc('/images/install-service.webp')}
                alt="کنسول‌های بازی پلی‌استیشن ۵، پلی‌استیشن ۴ و ایکس‌باکس به همراه دسته‌های بازی"
                fill
                unoptimized
                sizes="(min-width: 1024px) 460px, 100vw"
                className="object-contain"
              />
              <span className="absolute left-1 top-1 inline-flex items-center gap-1.5 rounded-full bg-brand px-3 py-1.5 text-[10.5px] font-black text-white shadow-[0_10px_20px_-10px_rgba(197,22,28,0.95)]">
                <Gamepad2 className="size-3.5" />
                نصب و راه‌اندازی تخصصی
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Newest. */}
      <Block>
        <BlockHead
          title={homeSections.newest.title}
          sub={homeSections.newest.sub}
          href="/products"
          linkLabel="نمایش همه محصولات"
        />
        <ProductCarousel>
          {newest.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </ProductCarousel>
      </Block>

      {/* Rating summary. */}
      <Block>
        <div className="grid gap-4 sm:grid-cols-3 sm:items-center">
          <div>
            <h2 className="text-base font-black sm:text-lg">رضایت مشتریان</h2>
            <p className="mt-1 text-[11px] leading-6 text-zinc-500">
              امتیازها و تعداد نظرها از صفحه محصولات فروشگاه خوانده می‌شود.
            </p>
          </div>

          <div className="flex items-center gap-3 sm:justify-center">
            <span className="whitespace-nowrap text-2xl font-black leading-none text-ink">
              {fa(Number(ratingAverage.toFixed(1)))}
            </span>
            <div>
              <div className="flex gap-0.5">
                {[0, 1, 2, 3, 4].map((index) => (
                  <Star key={index} className="size-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="mt-1 text-[10px] text-zinc-500">میانگین امتیاز از ۵</p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:justify-center">
            <Quote className="size-6 shrink-0 text-brand" />
            <div>
              <p className="whitespace-nowrap text-2xl font-black leading-none text-ink">{fa(reviewTotal)}</p>
              <p className="mt-1 text-[10px] text-zinc-500">نظر ثبت‌شده برای محصولات</p>
            </div>
          </div>
        </div>
      </Block>

      {/* Promises. */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {returnPolicy.promises.map((item, index) => {
          const Icon = [BadgeCheck, ShieldCheck, Truck, Headphones][index] ?? BadgeCheck;
          return (
            <div key={item.title} className="card-block p-4">
              <Icon className="size-5 text-brand" />
              <h3 className="mt-2 text-[12px] font-bold">{item.title}</h3>
              <p className="mt-1.5 text-[11px] leading-5 text-zinc-500">{item.text}</p>
            </div>
          );
        })}
      </div>

      {/* Blog. */}
      <Block>
        <BlockHead title="از وبلاگ پی‌اس پاشا" sub="راهنما و خواندنی‌های دنیای گیم" href="/blog" linkLabel="همه نوشته‌ها" />

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {posts.slice(0, 4).map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group flex flex-col overflow-hidden rounded-xl bg-surface p-2.5 transition hover:bg-[#eceef2]"
            >
              <BlogCover
                src={post.cover}
                alt={post.title}
                sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 90vw"
                className="aspect-[16/9] rounded-lg"
              />
              <span className="mt-2 text-[10px] text-zinc-600">{formatDate(post.date)}</span>
              <h3 className="mt-1 line-clamp-2 text-[12px] font-bold leading-5 text-zinc-300 group-hover:text-brand">
                {post.title}
              </h3>
            </Link>
          ))}
        </div>
      </Block>

      {/* FAQ. */}
      <Block>
        <BlockHead title={faqContent.title} sub={faqContent.lead} href="/faq" linkLabel={homeSections.faqLink} />
        <div className="space-y-2">
          {faqs.map((faq) => (
            <details key={faq.q} className="group rounded-xl bg-surface p-3.5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[12px] font-bold">
                {faq.q}
                <span className="text-base leading-none text-zinc-500 transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 text-[12px] leading-6 text-zinc-500">{faq.a}</p>
            </details>
          ))}
        </div>
      </Block>
    </div>
  );
}
