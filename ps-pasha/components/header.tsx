'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Clock, Flame, Phone, Search, ShoppingBag, Truck, X } from 'lucide-react';
import Logo from './logo';
import { useCart } from './cart-provider';
import ThemeToggle from './theme-toggle';
import MegaMenu from './mega-menu';
import MobileMenu from './mobile-menu';
import UserMenu from './user-menu';
import HeaderSearch from './header-search';
import { site } from '@/lib/site-content';
import type { Category } from '@/lib/catalog';

const linkClass = (active: boolean) =>
  `flex shrink-0 items-center gap-1 rounded-lg px-3 py-2 text-[13px] font-bold transition ${
    active ? 'bg-brand/10 text-brand' : 'text-zinc-400 hover:bg-surface hover:text-ink'
  }`;

export default function Header({ categories }: { categories: Category[] }) {
  const pathname = usePathname();
  const { count } = useCart();
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const shopActive = pathname.startsWith('/products');
  const links = categories.slice(0, 3);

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
      {/* Row 1: brand-red utility strip with contact and quick links. */}
      <div className="hidden bg-brand text-white/90 md:block">
        <div className="container-page flex h-9 items-center justify-between gap-4 text-[11px]">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Truck className="size-3.5 text-white/80" />
              ارسال به سراسر کشور
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="size-3.5 text-white/80" />
              {site.hours}
            </span>
            <a
              href={`tel:${site.phones[0]}`}
              dir="ltr"
              className="flex items-center gap-1.5 transition hover:text-white"
            >
              <Phone className="size-3.5 text-white/80" />
              {site.phones[0]}
            </a>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/about" className="transition hover:text-white">
              درباره ما
            </Link>
            <Link href="/faq" className="transition hover:text-white">
              سوالات متداول
            </Link>
            <Link href="/returns" className="transition hover:text-white">
              شرایط مرجوعی
            </Link>
            <Link href="/blog" className="transition hover:text-white">
              وبلاگ
            </Link>
            <Link href="/contact" className="transition hover:text-white">
              تماس با ما
            </Link>
          </div>
        </div>
      </div>

      {/* Rows 2 and 3 stay on top while the page scrolls. */}
      <div
        className={`sticky top-0 z-40 border-b border-line bg-panel/95 backdrop-blur-xl transition-shadow duration-300 ${
          scrolled ? 'shadow-[0_18px_38px_-30px_rgba(16,18,24,0.9)]' : ''
        }`}
      >
        <header>
          <div className="container-page flex h-16 items-center gap-2 sm:gap-3 lg:h-[4.5rem]">
            <Link href="/" className="flex shrink-0 items-center" aria-label="پی‌اس پاشا">
              <Logo />
            </Link>

            <HeaderSearch className="hidden min-w-0 flex-1 md:block lg:max-w-md xl:max-w-lg" />

            <div className="mr-auto flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen((value) => !value)}
                aria-label={searchOpen ? 'بستن جستجو' : 'جستجو'}
                aria-expanded={searchOpen}
                className="grid size-10 place-items-center rounded-xl bg-surface text-zinc-400 transition hover:text-brand md:hidden"
              >
                {searchOpen ? <X className="size-5" /> : <Search className="size-5" />}
              </button>

              <UserMenu />

              <Link
                href="/cart"
                className="relative grid size-10 place-items-center rounded-xl bg-surface text-zinc-400 transition hover:text-brand sm:size-11"
                aria-label="سبد خرید"
              >
                <ShoppingBag className="size-5" />
                {count > 0 && (
                  <span className="absolute -top-1 -left-1 grid size-5 place-items-center rounded-full bg-brand text-[10px] font-bold text-white">
                    {count.toLocaleString('fa-IR')}
                  </span>
                )}
              </Link>

              <div className="hidden sm:block">
                <ThemeToggle />
              </div>

              <Link
                href="/products"
                className="btn btn-primary hidden items-center gap-2 !rounded-full !px-5 !py-2.5 shadow-[0_12px_26px_-14px_rgba(197,22,28,0.95)] lg:inline-flex"
              >
                <ShoppingBag className="size-4" />
                خرید کنسول
              </Link>

              <MobileMenu categories={categories} />
            </div>
          </div>

          {searchOpen && (
            <div className="border-t border-line bg-panel px-3 py-2 md:hidden">
              <HeaderSearch autoFocus onDone={() => setSearchOpen(false)} />
            </div>
          )}
        </header>

        {/* Row 3: category nav strip. */}
        <nav aria-label="منوی اصلی" className="border-t border-line bg-panel/80">
          <div className="container-page flex h-11 items-center gap-1 overflow-x-auto [&::-webkit-scrollbar]:hidden sm:overflow-visible">
            <Link href="/" className={linkClass(pathname === '/')}>
              خانه
            </Link>

            <Link href="/products" className={`${linkClass(shopActive)} sm:hidden`}>
              فروشگاه
            </Link>

            <div className="hidden sm:block">
              <MegaMenu categories={categories} active={shopActive} />
            </div>

            {links.map((category) => (
              <Link
                key={category.slug}
                href={`/products?cat=${encodeURIComponent(category.slug)}`}
                className={`${linkClass(false)} hidden sm:flex`}
              >
                {category.name}
              </Link>
            ))}

            <Link href="/blog" className={`${linkClass(pathname.startsWith('/blog'))} hidden sm:flex`}>
              وبلاگ
            </Link>

            <span className="mx-auto hidden sm:block" />

            <Link
              href="/#deals"
              className="mr-auto flex shrink-0 items-center gap-1 rounded-lg bg-brand/10 px-2.5 py-1.5 text-[12px] font-bold text-brand transition hover:bg-brand/15 sm:mr-0"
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
