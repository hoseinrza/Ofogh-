'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowRight, Clock, Flame, Home, Phone, Search, ShoppingBag, Truck, X } from 'lucide-react';
import Logo from './logo';
import { useCart } from './cart-provider';
import ThemeToggle from './theme-toggle';
import MegaMenu from './mega-menu';
import MobileMenu from './mobile-menu';
import UserMenu from './user-menu';
import HeaderSearch from './header-search';
import { categoryIcon } from './category-icons';
import { site } from '@/lib/site-content';
import type { Category } from '@/lib/catalog';

const quickLinks = [
  { href: '/about', label: 'درباره ما' },
  { href: '/faq', label: 'سوالات متداول' },
  { href: '/returns', label: 'شرایط مرجوعی' },
  { href: '/blog', label: 'وبلاگ' },
  { href: '/contact', label: 'تماس با ما' },
];

const navLink = (active: boolean) =>
  `shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-[12.5px] font-bold transition ${
    active ? 'bg-brand/10 text-brand' : 'text-zinc-400 hover:bg-panel hover:text-ink'
  }`;

export default function Header({ categories }: { categories: Category[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const { count } = useCart();
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const shopActive = pathname.startsWith('/products');
  const isProductPage = pathname.startsWith('/products/');
  const primaryLinks = categories.slice(0, 4);
  const extraLinks = categories.slice(4, 6);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 6);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setSearchOpen(false);
  }, [pathname]);

  return (
    <>
      {/* Row 1: brand-red utility strip with contact and quick links (desktop). */}
      <div className="hidden bg-[linear-gradient(90deg,#9c1116_0%,#c5161c_50%,#9c1116_100%)] text-white/90 lg:block">
        <div className="container-page flex h-9 items-center justify-between gap-4 text-[11px] font-medium">
          <div className="flex items-center gap-5">
            <span className="flex items-center gap-1.5">
              <Truck className="size-3.5 text-white/80" />
              ارسال به سراسر کشور
            </span>
            <span className="h-3 w-px bg-white/25" />
            <span className="flex items-center gap-1.5">
              <Clock className="size-3.5 text-white/80" />
              {site.hours}
            </span>
            <span className="h-3 w-px bg-white/25" />
            <a
              href={`tel:${site.phones[0]}`}
              dir="ltr"
              className="flex items-center gap-1.5 font-bold transition hover:text-white"
            >
              <Phone className="size-3.5 text-white/80" />
              {site.phones[0]}
            </a>
          </div>

          <div className="flex items-center gap-0.5">
            {quickLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-md px-2 py-1 transition hover:bg-white/15 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Header stays on top while the page scrolls. */}
      <div
        className={`sticky top-0 z-40 border-b border-line bg-panel/90 backdrop-blur-xl transition-shadow duration-300 ${
          scrolled ? 'shadow-[0_18px_40px_-32px_rgba(16,18,24,0.85)]' : ''
        }`}
      >
        <header>
          {/* Mobile top bar: menu on the right, logo in the center, search on the left. */}
          <div className="container-page flex h-16 items-center justify-between gap-2 lg:hidden">
            {isProductPage ? (
              <button
                type="button"
                onClick={() => {
                  if (window.history.length > 1) router.back();
                  else router.push('/products');
                }}
                aria-label="بازگشت"
                className="grid size-10 place-items-center rounded-xl border border-line bg-panel text-zinc-400 transition hover:border-brand/50 hover:text-brand"
              >
                <ArrowRight className="size-5" />
              </button>
            ) : (
              <MobileMenu categories={categories} />
            )}

            <Link href="/" className="flex shrink-0 items-center" aria-label="پی‌اس پاشا">
              <Logo />
            </Link>

            <button
              type="button"
              onClick={() => setSearchOpen((value) => !value)}
              aria-label={searchOpen ? 'بستن جستجو' : 'جستجو'}
              aria-expanded={searchOpen}
              className={`grid size-10 place-items-center rounded-xl border transition ${
                searchOpen
                  ? 'border-brand/50 bg-brand/10 text-brand'
                  : 'border-line bg-panel text-zinc-400 hover:border-brand/50 hover:text-brand'
              }`}
            >
              {searchOpen ? <X className="size-5" /> : <Search className="size-5" />}
            </button>
          </div>

          {/* Desktop row: logo on the right, centered search, actions on the left. */}
          <div className="container-page hidden h-[4.75rem] items-center gap-4 lg:flex">
            <Link href="/" className="flex shrink-0 items-center" aria-label="پی‌اس پاشا">
              <Logo />
            </Link>

            <div className="flex min-w-0 flex-1 justify-center px-2">
              <div className="w-full max-w-2xl">
                <HeaderSearch />
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Link
                href="/products"
                className="btn btn-primary inline-flex items-center gap-2 !rounded-xl !px-4 !py-2.5 text-[12.5px] shadow-[0_12px_26px_-14px_rgba(197,22,28,0.95)]"
              >
                <ShoppingBag className="size-4" />
                خرید کنسول
              </Link>

              <span className="mx-0.5 h-7 w-px bg-line" aria-hidden />

              <ThemeToggle />

              <UserMenu />

              <Link
                href="/cart"
                className="relative grid size-11 place-items-center rounded-xl border border-line bg-panel text-zinc-400 transition hover:border-brand/50 hover:text-brand"
                aria-label="سبد خرید"
              >
                <ShoppingBag className="size-5" />
                {count > 0 && (
                  <span className="absolute -top-1 -left-1 grid size-5 place-items-center rounded-full bg-brand text-[10px] font-bold text-white shadow-[0_4px_10px_-4px_rgba(197,22,28,0.9)]">
                    {count.toLocaleString('fa-IR')}
                  </span>
                )}
              </Link>
            </div>
          </div>

          {searchOpen && (
            <div className="border-t border-line bg-panel px-3 py-2 lg:hidden">
              <HeaderSearch autoFocus onDone={() => setSearchOpen(false)} />
            </div>
          )}
        </header>

        {/* Desktop category nav strip. */}
        <nav aria-label="منوی اصلی" className="hidden border-t border-line/80 bg-surface/40 lg:block">
          <div className="container-page relative flex h-12 items-center gap-1">
            <Link href="/" className={`flex ${navLink(pathname === '/')}`}>
              <Home className="size-3.5" />
              خانه
            </Link>

            <span className="mx-1 h-4 w-px shrink-0 bg-line" aria-hidden />

            <MegaMenu categories={categories} active={shopActive} />

            {primaryLinks.map((category) => {
              const Icon = categoryIcon(category.icon);
              return (
                <Link
                  key={category.slug}
                  href={`/products?cat=${encodeURIComponent(category.slug)}`}
                  className={`flex ${navLink(false)}`}
                >
                  <Icon className="size-3.5 text-brand/70" />
                  {category.name}
                </Link>
              );
            })}

            {extraLinks.map((category) => {
              const Icon = categoryIcon(category.icon);
              return (
                <Link
                  key={category.slug}
                  href={`/products?cat=${encodeURIComponent(category.slug)}`}
                  className={`hidden xl:flex ${navLink(false)}`}
                >
                  <Icon className="size-3.5 text-brand/70" />
                  {category.name}
                </Link>
              );
            })}

            <Link href="/blog" className={`flex ${navLink(pathname.startsWith('/blog'))}`}>
              وبلاگ
            </Link>

            <span className="mx-auto" />

            <Link
              href="/#deals"
              className="flex shrink-0 items-center gap-1.5 rounded-xl bg-[linear-gradient(90deg,#a5131a,#d92a30)] px-3 py-2 text-[11.5px] font-bold text-white shadow-[0_8px_18px_-10px_rgba(197,22,28,0.95)] transition hover:brightness-110"
            >
              <Flame className="size-3.5" />
              پیشنهادهای ویژه
            </Link>
          </div>
        </nav>
      </div>
    </>
  );
}
