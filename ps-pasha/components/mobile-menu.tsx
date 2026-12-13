'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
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
        <div className="fixed inset-x-0 top-14 bottom-0 z-30 overflow-y-auto border-t border-line bg-night px-4 py-5 sm:top-16">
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
            </div>

            <div>
              <p className="px-3 text-xs font-bold text-zinc-500">دسته‌بندی‌ها</p>
              <div className="mt-2 space-y-1">
                {categories.map((category) => {
                  const Icon = categoryIcon(category.icon);
                  return (
                    <details key={category.slug} className="group rounded-xl border border-line bg-panel">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-3 text-sm font-bold">
                        <span className="flex items-center gap-2">
                          <Icon className="size-4 text-brand" />
                          {category.name}
                        </span>
                        <span className="text-lg text-zinc-500 transition group-open:rotate-45">+</span>
                      </summary>
                      <ul className="space-y-1 border-t border-line px-3 py-2">
                        <li>
                          <Link
                            href={`/products?cat=${encodeURIComponent(category.slug)}`}
                            onClick={() => setOpen(false)}
                            className="block rounded-lg px-2 py-2 text-xs font-bold text-brand hover:bg-night"
                          >
                            همه {category.name} ({fa(category.total)})
                          </Link>
                        </li>
                        {category.children.map((child) => (
                          <li key={child.slug}>
                            <Link
                              href={`/products?cat=${encodeURIComponent(child.slug)}`}
                              onClick={() => setOpen(false)}
                              className="block rounded-lg px-2 py-2 text-xs text-zinc-400 hover:bg-night hover:text-ink"
                            >
                              {child.name} ({fa(child.total)})
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </details>
                  );
                })}
              </div>
            </div>

            <Link href="/products" onClick={() => setOpen(false)} className="btn btn-primary w-full">
              خرید کنسول
            </Link>
          </nav>
        </div>,
        document.body,
      )}
    </div>
  );
}
