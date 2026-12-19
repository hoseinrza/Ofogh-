'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, ChevronLeft, Clock, Flame, Home, LayoutGrid, Menu, Phone, ShoppingBag, Truck, X } from 'lucide-react';
import Logo from './logo';
import { categoryIcon } from './category-icons';
import type { Category } from '@/lib/catalog';
import { fa } from '@/lib/format';
import { site } from '@/lib/site-content';

const quickLinks = [
  { href: '/about', label: 'درباره ما' },
  { href: '/faq', label: 'سوالات متداول' },
  { href: '/returns', label: 'شرایط مرجوعی' },
  { href: '/blog', label: 'وبلاگ' },
  { href: '/contact', label: 'تماس با ما' },
];

export default function MobileMenu({ categories }: { categories: Category[] }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const roots = categories.filter((category) => category.total > 0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="grid size-10 place-items-center rounded-xl border border-line bg-panel text-zinc-400 transition hover:border-brand/50 hover:text-brand"
        aria-label={open ? 'بستن منو' : 'باز کردن منو'}
        aria-expanded={open}
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>

      {open &&
        mounted &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="منوی موبایل"
            className="menu-sheet-in fixed inset-0 z-[70] flex flex-col bg-night lg:hidden"
          >
            {/* Drawer header: logo on the right, close on the left. */}
            <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-line bg-panel/95 px-4 backdrop-blur-xl">
              <Link href="/" onClick={close} className="flex shrink-0 items-center" aria-label="پی‌اس پاشا">
                <Logo />
              </Link>
              <button
                type="button"
                onClick={close}
                aria-label="بستن منو"
                className="grid size-10 place-items-center rounded-xl border border-line bg-panel text-zinc-400 transition hover:border-brand/50 hover:text-brand"
              >
                <X className="size-5" />
              </button>
            </div>

            <nav aria-label="منوی موبایل" className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 pb-10 pt-4">
              {/* Primary tiles */}
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/"
                  onClick={close}
                  className="flex items-center gap-2.5 rounded-2xl border border-line bg-panel px-3 py-3 text-[13px] font-bold transition hover:border-brand/40 hover:text-brand"
                >
                  <span className="grid size-9 place-items-center rounded-xl bg-brand/10 text-brand">
                    <Home className="size-4" />
                  </span>
                  خانه
                </Link>
                <Link
                  href="/products"
                  onClick={close}
                  className="flex items-center gap-2.5 rounded-2xl border border-line bg-panel px-3 py-3 text-[13px] font-bold transition hover:border-brand/40 hover:text-brand"
                >
                  <span className="grid size-9 place-items-center rounded-xl bg-brand/10 text-brand">
                    <LayoutGrid className="size-4" />
                  </span>
                  همه محصولات
                </Link>
              </div>

              <Link
                href="/#deals"
                onClick={close}
                className="flex items-center justify-between gap-2 rounded-2xl bg-[linear-gradient(90deg,#a5131a,#e0332f)] px-4 py-3.5 text-xs font-bold text-white shadow-[0_14px_28px_-18px_rgba(197,22,28,0.95)]"
              >
                <span className="flex items-center gap-2">
                  <Flame className="size-4" />
                  پیشنهادهای ویژه امروز
                </span>
                <ChevronLeft className="size-4 text-white/80" />
              </Link>

              {/* Category mega list */}
              <div>
                <div className="flex items-center justify-between px-1">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold text-zinc-500">
                    <LayoutGrid className="size-3.5 text-brand" />
                    دسته‌بندی‌های فروشگاه
                  </p>
                  <span className="text-[10.5px] font-medium text-zinc-500">{fa(roots.length)} گروه</span>
                </div>

                <div className="mt-2 space-y-2">
                  {roots.map((category) => {
                    const Icon = categoryIcon(category.icon);
                    return (
                      <details key={category.slug} className="group overflow-hidden rounded-2xl border border-line bg-panel">
                        <summary className="flex cursor-pointer list-none items-center gap-3 px-3 py-3 [&::-webkit-details-marker]:hidden">
                          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                            <Icon className="size-[18px]" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] font-bold text-ink">{category.name}</span>
                            <span className="mt-0.5 block text-[10.5px] font-medium text-zinc-500">
                              {fa(category.total)} محصول
                              {category.children.length > 0 && <> · {fa(category.children.length)} زیردسته</>}
                            </span>
                          </span>
                          <ChevronDown className="size-4 shrink-0 text-zinc-500 transition duration-200 group-open:rotate-180" />
                        </summary>

                        <div className="border-t border-line bg-surface/40 p-2">
                          <Link
                            href={`/products?cat=${encodeURIComponent(category.slug)}`}
                            onClick={close}
                            className="flex items-center justify-between rounded-xl border border-brand/15 bg-panel px-3 py-2.5 text-[12px] font-bold text-brand"
                          >
                            همه {category.name}
                            <ChevronLeft className="size-3.5" />
                          </Link>

                          <ul className="mt-1.5 space-y-0.5">
                            {category.children.map((child) => (
                              <li key={child.slug}>
                                <Link
                                  href={`/products?cat=${encodeURIComponent(child.slug)}`}
                                  onClick={close}
                                  className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[12px] font-semibold text-zinc-300 transition hover:bg-panel hover:text-brand"
                                >
                                  <span>{child.name}</span>
                                  <span className="shrink-0 text-[10px] font-medium text-zinc-600">{fa(child.total)}</span>
                                </Link>

                                {child.children.length > 0 && (
                                  <div className="mb-1 flex flex-wrap gap-1.5 px-3 pb-1.5 pt-0.5">
                                    {child.children.map((leaf) => (
                                      <Link
                                        key={leaf.slug}
                                        href={`/products?cat=${encodeURIComponent(leaf.slug)}`}
                                        onClick={close}
                                        className="rounded-lg border border-line bg-panel px-2 py-1 text-[10.5px] font-medium text-zinc-500 transition hover:border-brand/40 hover:text-brand"
                                      >
                                        {leaf.name}
                                      </Link>
                                    ))}
                                  </div>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </details>
                    );
                  })}
                </div>
              </div>

              {/* Quick links */}
              <div className="grid grid-cols-2 gap-2 rounded-2xl border border-line bg-panel p-2 text-[11.5px] font-bold text-zinc-400">
                {quickLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={close}
                    className="rounded-xl px-3 py-2 transition hover:bg-surface hover:text-brand"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              {/* Support card */}
              <div className="rounded-2xl border border-line bg-panel p-3.5">
                <p className="text-[11px] font-bold text-zinc-500">مشاوره رایگان و پشتیبانی</p>
                <a
                  href={`tel:${site.phones[0]}`}
                  dir="ltr"
                  className="mt-1.5 flex items-center justify-end gap-2 text-sm font-extrabold text-ink transition hover:text-brand"
                >
                  <Phone className="size-4 text-brand" />
                  {site.phones[0]}
                </a>
                <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-line pt-2.5 text-[10.5px] font-medium text-zinc-500">
                  <span className="flex items-center gap-1.5">
                    <Clock className="size-3.5 text-brand/70" />
                    {site.hours}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Truck className="size-3.5 text-brand/70" />
                    ارسال به سراسر کشور
                  </span>
                </div>
              </div>

              <Link href="/products" onClick={close} className="btn btn-primary w-full !rounded-2xl !py-3">
                <ShoppingBag className="size-4" />
                خرید کنسول
              </Link>
            </nav>
          </div>,
          document.body,
        )}
    </div>
  );
}
