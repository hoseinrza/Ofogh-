'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, Boxes, ShoppingCart, Users, LayoutDashboard, ExternalLink, Tags, FolderTree, ImageIcon, Menu, X, Ticket } from 'lucide-react';

const MENU = [
  { key: 'overview', label: 'نمای کلی', icon: LayoutDashboard, href: '/admin' },
  { key: 'products', label: 'محصولات', icon: Boxes, href: '/admin/products' },
  { key: 'categories', label: 'دسته‌بندی‌ها', icon: FolderTree, href: '/admin/categories' },
  { key: 'tags', label: 'تگ‌ها', icon: Tags, href: '/admin/tags' },
  { key: 'coupons', label: 'کدهای تخفیف', icon: Ticket, href: '/admin/coupons' },
  { key: 'hero', label: 'بنرهای هیرو', icon: ImageIcon, href: '/admin/hero-banners' },
  { key: 'orders', label: 'سفارش‌ها', icon: ShoppingCart, href: '/admin/orders' },
  { key: 'users', label: 'کاربران', icon: Users, href: '/admin/users' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '';
  const [open, setOpen] = useState(false);

  const sidebar = (
    <nav className="flex h-full flex-col">
      <div className="border-b border-white/20 px-4 py-4 text-base font-black text-white">پی‌اس پاشا</div>
      <div className="px-4 py-2 text-[11px] font-bold uppercase tracking-wide text-white/70">مدیریت</div>
      <div className="flex-1 overflow-y-auto py-1">
        {MENU.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.key}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm transition ${active ? 'bg-white/25 font-bold' : 'hover:bg-white/15'}`}
            >
              <item.icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
        <div className="my-2 border-t border-white/20" />
        <Link href="/" onClick={() => setOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-white/15">
          <ExternalLink className="size-4" />
          مشاهده سایت
        </Link>
      </div>
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[#f1f1f1] text-[#23282d]">
      {/* Desktop sidebar */}
      <aside className="hidden w-56 shrink-0 bg-brand text-white md:block">{sidebar}</aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute right-0 top-0 h-full w-64 bg-brand text-white shadow-xl">{sidebar}</aside>
          <button
            onClick={() => setOpen(false)}
            className="absolute left-3 top-3 grid size-9 place-items-center rounded-lg bg-white/20 text-white"
            aria-label="بستن"
          >
            <X className="size-5" />
          </button>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-[#ccd0d4] bg-white px-4 py-2 text-sm">
          <button
            onClick={() => setOpen(true)}
            className="grid size-9 place-items-center rounded-lg border border-[#ccd0d4] text-[#23282d] md:hidden"
            aria-label="منو"
          >
            <Menu className="size-5" />
          </button>
          <span className="font-bold">پنل مدیریت پی‌اس پاشا</span>
        </header>
        <main className="flex-1 p-3 sm:p-4">{children}</main>
      </div>
    </div>
  );
}
