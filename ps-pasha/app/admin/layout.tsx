'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Boxes,
  ExternalLink,
  FolderTree,
  ImageIcon,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Menu,
  Newspaper,
  Settings,
  ShoppingCart,
  Tags,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { useSession } from '@/components/session';

const GROUPS = [
  {
    label: 'مرور کلی',
    items: [{ key: 'overview', label: 'نمای کلی', icon: LayoutDashboard, href: '/admin' }],
  },
  {
    label: 'فروشگاه',
    items: [
      { key: 'products', label: 'محصولات', icon: Boxes, href: '/admin/products' },
      { key: 'categories', label: 'دسته‌بندی‌ها', icon: FolderTree, href: '/admin/categories' },
      { key: 'tags', label: 'تگ‌ها', icon: Tags, href: '/admin/tags' },
      { key: 'coupons', label: 'کدهای تخفیف', icon: Ticket, href: '/admin/coupons' },
      { key: 'hero', label: 'بنرهای هیرو', icon: ImageIcon, href: '/admin/hero-banners' },
      { key: 'posts', label: 'وبلاگ', icon: Newspaper, href: '/admin/posts' },
    ],
  },
  {
    label: 'فروش و مشتری',
    items: [
      { key: 'orders', label: 'سفارش‌ها', icon: ShoppingCart, href: '/admin/orders' },
      { key: 'users', label: 'کاربران', icon: Users, href: '/admin/users' },
      { key: 'comments', label: 'نظرات', icon: MessageSquare, href: '/admin/comments' },
    ],
  },
  {
    label: 'تنظیمات',
    items: [{ key: 'settings', label: 'درگاه و پیامک', icon: Settings, href: '/admin/settings' }],
  },
];

const ALL_ITEMS = GROUPS.flatMap((group) => group.items);

function isActive(pathname: string, href: string) {
  if (href === '/admin') return pathname === '/admin';
  return pathname === href || pathname.startsWith(href + '/');
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '';
  const router = useRouter();
  const { user, logout } = useSession();
  const [open, setOpen] = useState(false);

  const current =
    ALL_ITEMS.filter((item) => isActive(pathname, item.href)).sort((a, b) => b.href.length - a.href.length)[0] ??
    ALL_ITEMS[0];

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-[linear-gradient(180deg,#c5161c_0%,#9c1116_62%,#7d0c11_100%)] text-white">
      <Link href="/admin" onClick={() => setOpen(false)} className="flex items-center gap-3 px-5 py-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-white text-sm font-black text-brand shadow-lg shadow-black/25">
          PS
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-black">پی‌اس پاشا</span>
          <span className="block text-[10px] font-medium text-white/70">پنل مدیریت فروشگاه</span>
        </span>
      </Link>

      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        {GROUPS.map((group) => (
          <div key={group.label} className="mb-2">
            <p className="px-3 pb-1 pt-3 text-[10px] font-bold tracking-wide text-white/50">{group.label}</p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-bold transition ${
                      active
                        ? 'bg-white text-brand shadow-lg shadow-black/20'
                        : 'text-white/85 hover:bg-white/12 hover:text-white'
                    }`}
                  >
                    <item.icon className="size-4 shrink-0" />
                    <span className="flex-1">{item.label}</span>
                    {active && <span className="size-1.5 rounded-full bg-brand" />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/15 p-3">
        <div className="mb-2 flex items-center gap-2.5 rounded-xl bg-white/10 p-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-sm font-black text-brand">
            {(user?.name?.trim().charAt(0) || 'م').toUpperCase()}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs font-bold">{user?.name || 'مدیر فروشگاه'}</span>
            <span className="block text-[10px] text-white/65">مدیر</span>
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Link
            href="/"
            className="flex items-center justify-center gap-1.5 rounded-xl bg-white/10 px-2 py-2 text-[11px] font-bold text-white transition hover:bg-white/20"
          >
            <ExternalLink className="size-3.5" />
            مشاهده سایت
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-white/10 px-2 py-2 text-[11px] font-bold text-white transition hover:bg-black/25"
          >
            <LogOut className="size-3.5" />
            خروج
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div dir="rtl" className="flex min-h-screen bg-[#f1f2f5] text-ink">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 md:block">{sidebar}</aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-[80] md:hidden">
          <div className="absolute inset-0 bg-black/55" onClick={() => setOpen(false)} />
          <aside className="admin-pop absolute inset-y-0 right-0 w-72 max-w-[85vw] overflow-hidden shadow-2xl">
            {sidebar}
          </aside>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute right-[19rem] top-3 hidden size-9 place-items-center rounded-xl bg-white/15 text-white"
            aria-label="بستن"
          >
            <X className="size-5" />
          </button>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-line/80 bg-white/85 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="a-icon-btn md:hidden"
            aria-label="منو"
          >
            <Menu className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-black">{current.label}</p>
            <p className="hidden truncate text-[10px] text-zinc-500 sm:block">
              پنل مدیریت پی‌اس پاشا
            </p>
          </div>
          <Link
            href="/"
            className="hidden items-center gap-1.5 rounded-xl border border-line bg-panel px-3 py-2 text-[11px] font-bold text-zinc-500 transition hover:border-brand hover:text-brand sm:flex"
          >
            <ExternalLink className="size-3.5" />
            مشاهده سایت
          </Link>
          <span className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-xl bg-brand text-xs font-black text-white">
              {(user?.name?.trim().charAt(0) || 'م').toUpperCase()}
            </span>
            <span className="hidden text-xs font-bold sm:block">{user?.name || 'مدیر'}</span>
          </span>
        </header>

        <main className="mx-auto w-full max-w-[1400px] flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
