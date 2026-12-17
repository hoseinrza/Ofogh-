'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, LayoutGrid, ShoppingBag, UserRound } from 'lucide-react';
import { useCart } from './cart-provider';
import { useSession } from './session';
import { fa } from '@/lib/format';

export default function MobileBottomNav() {
  const pathname = usePathname() || '';
  const { count } = useCart();
  const { user, ready } = useSession();

  const profileHref = ready && !user ? '/login' : '/account';

  const items = [
    { key: 'home', label: 'خانه', href: '/', icon: Home, active: pathname === '/' },
    {
      key: 'cart',
      label: 'سبد خرید',
      href: '/cart',
      icon: ShoppingBag,
      active: pathname.startsWith('/cart'),
      badge: count,
    },
    {
      key: 'shop',
      label: 'فروشگاه',
      href: '/products',
      icon: LayoutGrid,
      active: pathname.startsWith('/products'),
    },
    {
      key: 'profile',
      label: 'پروفایل',
      href: profileHref,
      icon: UserRound,
      active: pathname.startsWith('/account') || pathname.startsWith('/login'),
    },
  ];

  return (
    <nav
      aria-label="منوی پایین موبایل"
      className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(0.6rem+env(safe-area-inset-bottom))] lg:hidden"
    >
      <div className="mx-auto flex max-w-md items-stretch gap-1 rounded-[1.4rem] border border-line bg-panel/92 p-1.5 shadow-[0_20px_45px_-20px_rgba(16,18,24,0.55)] backdrop-blur-xl">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.key}
              href={item.href}
              aria-current={item.active ? 'page' : undefined}
              className={`relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl py-2 text-[10.5px] font-bold transition ${
                item.active ? 'bg-brand/10 text-brand' : 'text-zinc-500 hover:text-ink'
              }`}
            >
              <span className="relative grid size-6 place-items-center">
                <Icon className={`size-[22px] ${item.active ? 'stroke-[2.4]' : ''}`} />
                {item.badge ? (
                  <span className="absolute -right-2.5 -top-1.5 grid min-w-[18px] place-items-center rounded-full bg-brand px-1 text-[10px] font-black leading-[18px] text-white shadow-[0_4px_10px_-4px_rgba(197,22,28,0.9)]">
                    {fa(item.badge)}
                  </span>
                ) : null}
              </span>
              <span className="leading-4">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
