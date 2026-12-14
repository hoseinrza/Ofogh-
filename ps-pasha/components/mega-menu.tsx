'use client';

import Link from 'next/link';
import { ChevronDown, ChevronLeft } from 'lucide-react';
import { categoryIcon } from './category-icons';
import type { Category } from '@/lib/catalog';
import { fa } from '@/lib/format';

export default function MegaMenu({ categories, active = false }: { categories: Category[]; active?: boolean }) {
  const roots = categories.slice(0, 4);

  return (
    <div className="group">
      <Link
        href="/products"
        className={`flex shrink-0 items-center gap-1 rounded-lg px-3 py-2 text-[13px] font-bold transition ${
          active ? 'bg-brand/10 text-brand' : 'text-zinc-400 hover:bg-surface hover:text-ink'
        }`}
        aria-haspopup="true"
      >
        فروشگاه
        <ChevronDown className="size-3.5 transition duration-200 group-hover:rotate-180" />
      </Link>

      <div className="invisible absolute right-0 top-full z-50 w-[min(56rem,calc(100vw-2rem))] pt-2 opacity-0 transition duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
        <div className="overflow-hidden rounded-3xl border border-line bg-panel shadow-2xl shadow-black/10">
          <div className="flex items-center justify-between border-b border-line px-6 py-4">
            <span className="text-xs font-bold text-zinc-500">دسته‌بندی‌های فروشگاه</span>
            <Link href="/products" className="flex items-center gap-1 text-xs font-bold text-brand hover:text-brand-soft">
              همه محصولات
              <ChevronLeft className="size-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-4 gap-5 px-6 py-5">
            {roots.map((category) => {
              const Icon = categoryIcon(category.icon);
              return (
                <div key={category.slug}>
                  <Link
                    href={`/products?cat=${encodeURIComponent(category.slug)}`}
                    className="flex items-center gap-2 text-sm font-bold transition hover:text-brand"
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand">
                      <Icon className="size-4" />
                    </span>
                    <span className="leading-tight">{category.name}</span>
                  </Link>

                  <ul className="mt-3 space-y-2">
                    {category.children.map((child) => (
                      <li key={child.slug}>
                        <Link
                          href={`/products?cat=${encodeURIComponent(child.slug)}`}
                          className="flex items-center justify-between gap-2 text-xs leading-5 text-zinc-500 transition hover:text-brand"
                        >
                          <span>{child.name}</span>
                          <span className="text-[10px] text-zinc-600">{fa(child.total)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>

                  <span className="mt-3 block text-[11px] font-medium text-zinc-600">
                    {fa(category.total)} محصول
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
