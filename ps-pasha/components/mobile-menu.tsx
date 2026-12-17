'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { Flame, Home, LayoutGrid, Menu, ShoppingBag, X } from 'lucide-react';
import { categoryIcon } from './category-icons';
import type { Category } from '@/lib/catalog';
import { fa } from '@/lib/format';

export default function MobileMenu({ categories }: { categories: Category[] }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="grid size-10 place-items-center rounded-xl border border-line bg-panel text-zinc-400 transition hover:border-brand/50 hover:text-brand sm:size-11"
        aria-label={open ? 'بستن منو' : 'باز کردن منو'}
        aria-expanded={open}
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>

      {open && mounted && createPortal(
        <div className="fixed inset-x-0 top-16 bottom-0 z-30 overflow-y-auto bg-night/95 px-4 pb-24 pt-4 backdrop-blur-xl">
          <nav aria-label="منوی موبایل" className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-xl border border-line bg-panel px-3 py-3 text-[13px] font-bold transition hover:border-brand/40 hover:text-brand"
              >
                <span className="grid size-8 place-items-center rounded-lg bg-brand/10 text-brand">
                  <Home className="size-4" />
                </span>
                خانه
              </Link>
              <Link
                href="/products"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-xl border border-line bg-panel px-3 py-3 text-[13px] font-bold transition hover:border-brand/40 hover:text-brand"
              >
                <span className="grid size-8 place-items-center rounded-lg bg-brand/10 text-brand">
                  <LayoutGrid className="size-4" />
                </span>
                همه محصولات
              </Link>
            </div>

            <Link
              href="/#deals"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between gap-2 rounded-xl bg-[linear-gradient(90deg,#a5131a,#d92a30)] px-3.5 py-3 text-xs font-bold text-white shadow-[0_12px_24px_-16px_rgba(197,22,28,0.95)]"
            >
              <span className="flex items-center gap-2">
                <Flame className="size-4" />
                پیشنهادهای ویژه امروز
              </span>
              <span className="text-white/80">‹</span>
            </Link>

            <div>
              <p className="px-1 text-[11px] font-bold text-zinc-500">دسته‌بندی‌ها</p>
              <div className="mt-2 space-y-1.5">
                {categories.map((category) => {
                  const Icon = categoryIcon(category.icon);
                  return (
                    <details key={category.slug} className="group overflow-hidden rounded-xl border border-line bg-panel">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-3 text-[13px] font-bold">
                        <span className="flex items-center gap-2.5">
                          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand">
                            <Icon className="size-4" />
                          </span>
                          {category.name}
                        </span>
                        <span className="flex items-center gap-2">
                          <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-bold text-zinc-500">
                            {fa(category.total)}
                          </span>
                          <span className="text-lg leading-none text-zinc-500 transition group-open:rotate-45">+</span>
                        </span>
                      </summary>
                      <ul className="space-y-0.5 border-t border-line bg-surface/40 px-2 py-2">
                        <li>
                          <Link
                            href={`/products?cat=${encodeURIComponent(category.slug)}`}
                            onClick={() => setOpen(false)}
                            className="block rounded-lg px-2.5 py-2 text-xs font-bold text-brand hover:bg-panel"
                          >
                            همه {category.name}
                          </Link>
                        </li>
                        {category.children.map((child) => (
                          <li key={child.slug}>
                            <Link
                              href={`/products?cat=${encodeURIComponent(child.slug)}`}
                              onClick={() => setOpen(false)}
                              className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs text-zinc-400 hover:bg-panel hover:text-ink"
                            >
                              <span>{child.name}</span>
                              <span className="text-[10px] text-zinc-600">{fa(child.total)}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </details>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-2 gap-y-1 rounded-xl border border-line bg-panel px-2 py-2.5 text-[11px] font-bold text-zinc-500">
              <Link href="/about" onClick={() => setOpen(false)} className="rounded-lg px-2 py-1.5 hover:text-brand">
                درباره ما
              </Link>
              <Link href="/faq" onClick={() => setOpen(false)} className="rounded-lg px-2 py-1.5 hover:text-brand">
                سوالات متداول
              </Link>
              <Link href="/returns" onClick={() => setOpen(false)} className="rounded-lg px-2 py-1.5 hover:text-brand">
                شرایط مرجوعی
              </Link>
              <Link href="/contact" onClick={() => setOpen(false)} className="rounded-lg px-2 py-1.5 hover:text-brand">
                تماس با ما
              </Link>
            </div>

            <Link href="/products" onClick={() => setOpen(false)} className="btn btn-primary w-full !rounded-xl">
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
