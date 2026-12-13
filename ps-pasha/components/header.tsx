'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Gamepad2, ShoppingBag } from 'lucide-react';
import { useCart } from './cart-provider';
import ThemeToggle from './theme-toggle';
import MegaMenu from './mega-menu';
import MobileMenu from './mobile-menu';
import UserMenu from './user-menu';

const navItems = [
  { href: '/', label: 'خانه' },
  { href: '/products?cat=games', label: 'بازی‌ها' },
  { href: '/products?cat=services', label: 'پلی‌استیشن پلاس' },
];

export default function Header() {
  const pathname = usePathname();
  const { count } = useCart();
  const shopActive = pathname.startsWith('/products');

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-night/85 backdrop-blur-lg">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5" aria-label="پی‌اس پاشا">
          <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-brand to-indigo-500 text-white shadow-lg shadow-brand/30">
            <Gamepad2 className="size-6" />
          </span>
          <span className="leading-tight">
            <span className="block text-base font-black">پی‌اس پاشا</span>
            <span className="block text-[10px] font-medium tracking-wide text-zinc-500">PS PASHA STORE</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="منوی اصلی">
          {navItems.slice(0, 1).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                pathname === '/' ? 'text-ink' : 'text-zinc-400 hover:text-ink'
              }`}
            >
              {item.label}
            </Link>
          ))}

          <div className={shopActive ? 'text-ink' : 'text-zinc-400'}>
            <MegaMenu />
          </div>

          {navItems.slice(1).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-zinc-400 transition hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <MobileMenu />
          <UserMenu />
          <ThemeToggle />
          <Link href="/cart" className="relative grid size-11 place-items-center rounded-xl border border-line bg-panel text-zinc-200 transition hover:border-brand/60 hover:text-ink" aria-label="سبد خرید">
            <ShoppingBag className="size-5" />
            {count > 0 && (
              <span className="absolute -top-1.5 -left-1.5 grid size-5 place-items-center rounded-full bg-brand text-[10px] font-bold text-white">
                {count.toLocaleString('fa-IR')}
              </span>
            )}
          </Link>
          <Link href="/products?cat=consoles" className="btn btn-primary hidden sm:inline-flex">
            خرید کنسول
          </Link>
        </div>
      </div>
    </header>
  );
}
