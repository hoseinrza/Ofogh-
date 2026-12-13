'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from './logo';
import { ShoppingBag } from 'lucide-react';
import { useCart } from './cart-provider';
import ThemeToggle from './theme-toggle';
import MegaMenu from './mega-menu';
import MobileMenu from './mobile-menu';
import UserMenu from './user-menu';
import type { Category } from '@/lib/catalog';

export default function Header({ categories }: { categories: Category[] }) {
  const pathname = usePathname();
  const { count } = useCart();
  const shopActive = pathname.startsWith('/products');
  const links = categories.slice(0, 3);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-panel/90 backdrop-blur-lg">
      <div className="container-page flex h-14 items-center justify-between gap-2 sm:h-16 sm:gap-4">
        <Link href="/" className="flex shrink-0 items-center" aria-label="پی‌اس پاشا">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="منوی اصلی">
          <Link
            href="/"
            className={`rounded-lg px-3 py-2 text-sm font-semibold transition hover:text-ink ${
              pathname === '/' ? 'text-ink' : 'text-zinc-400'
            }`}
          >
            خانه
          </Link>

          <div className={shopActive ? 'text-ink' : 'text-zinc-400'}>
            <MegaMenu categories={categories} />
          </div>

          {links.map((category) => (
            <Link
              key={category.slug}
              href={`/products?cat=${encodeURIComponent(category.slug)}`}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-zinc-400 transition hover:text-ink"
            >
              {category.name}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <MobileMenu categories={categories} />
          <UserMenu />
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>
          <Link
            href="/cart"
            className="relative grid size-10 place-items-center rounded-xl border border-line bg-panel text-zinc-400 transition hover:border-brand/50 hover:text-brand sm:size-11"
            aria-label="سبد خرید"
          >
            <ShoppingBag className="size-5" />
            {count > 0 && (
              <span className="absolute -top-1.5 -left-1.5 grid size-5 place-items-center rounded-full bg-brand text-[10px] font-bold text-white">
                {count.toLocaleString('fa-IR')}
              </span>
            )}
          </Link>
          <Link href="/products" className="btn btn-primary hidden sm:inline-flex">
            خرید کنسول
          </Link>
        </div>
      </div>
    </header>
  );
}
