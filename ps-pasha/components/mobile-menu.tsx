'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { categories } from '@/lib/products';
import { categoryIcons } from './category-icons';

export default function MobileMenu() {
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
        className="grid size-11 place-items-center rounded-xl border border-line bg-panel text-zinc-200 transition hover:border-brand/60 hover:text-ink"
        aria-label={open ? 'بستن منو' : 'باز کردن منو'}
        aria-expanded={open}
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>

      {open && mounted && createPortal(
        <div className="fixed inset-x-0 top-16 bottom-0 z-30 overflow-y-auto border-t border-line bg-night px-4 py-5">
          <nav aria-label="منوی موبایل" className="space-y-6">
            <div className="flex flex-col gap-1">
              <Link href="/" onClick={() => setOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-bold hover:bg-panel">
                خانه
              </Link>
              <Link
                href="/products"
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-bold hover:bg-panel"
              >
                همه محصولات
              </Link>
              <Link
                href="/products?cat=games"
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-bold hover:bg-panel"
              >
                بازی‌ها
              </Link>
              <Link
                href="/products?cat=services"
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-bold hover:bg-panel"
              >
                پلی‌استیشن پلاس
              </Link>
            </div>

            <div>
              <p className="px-3 text-xs font-bold text-zinc-500">دسته‌بندی‌ها</p>
              <div className="mt-2 space-y-1">
                {categories.map((category) => {
                  const Icon = categoryIcons[category.slug];
                  return (
                    <details key={category.slug} className="group rounded-xl border border-line bg-panel">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-3 text-sm font-bold">
                        <span className="flex items-center gap-2">
                          <Icon className="size-4 text-brand-soft" />
                          {category.name}
                        </span>
                        <span className="text-lg text-zinc-500 transition group-open:rotate-45">+</span>
                      </summary>
                      <ul className="space-y-1 border-t border-line px-3 py-2">
                        {category.links.map((link) => (
                          <li key={link.href}>
                            <Link
                              href={link.href}
                              onClick={() => setOpen(false)}
                              className="block rounded-lg px-2 py-2 text-xs text-zinc-400 hover:bg-night hover:text-ink"
                            >
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </details>
                  );
                })}
              </div>
            </div>

            <Link href="/products?cat=consoles" onClick={() => setOpen(false)} className="btn btn-primary w-full">
              خرید کنسول
            </Link>
          </nav>
        </div>,
        document.body,
      )}
    </div>
  );
}
