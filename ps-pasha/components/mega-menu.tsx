'use client';

import Link from 'next/link';
import { ChevronDown, ChevronLeft, LayoutGrid } from 'lucide-react';
import { categoryIcon } from './category-icons';
import type { Category } from '@/lib/catalog';
import { fa } from '@/lib/format';

export default function MegaMenu({ categories, active = false }: { categories: Category[]; active?: boolean }) {
  const roots = categories.slice(0, 4);

  return (
    <div className="group">
      <Link
        href="/products"
        className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-[12.5px] font-bold transition ${
          active
            ? 'bg-brand text-white shadow-[0_10px_20px_-14px_rgba(197,22,28,0.95)]'
            : 'bg-brand/10 text-brand hover:bg-brand hover:text-white'
        }`}
        aria-haspopup="true"
      >
        <LayoutGrid className="size-3.5" />
        فروشگاه
        <ChevronDown className="size-3.5 transition duration-200 group-hover:rotate-180" />
      </Link>

      <div className="invisible absolute right-0 top-full z-50 w-[min(56rem,calc(100vw-2rem))] pt-2 opacity-0 transition duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
        <div className="overflow-hidden rounded-3xl border border-line bg-panel shadow-2xl shadow-black/10">
          <div className="flex items-center justify-between border-b border-line bg-surface/40 px-6 py-4">
            <span className="flex items-center gap-2 text-xs font-bold text-zinc-500">
              <LayoutGrid className="size-3.5 text-brand" />
              دسته‌بندی‌های فروشگاه
            </span>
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
                    className="group/title flex items-center gap-2.5 text-sm font-bold transition hover:text-brand"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand transition group-hover/title:bg-brand group-hover/title:text-white">
                      <Icon className="size-4" />
                    </span>
                    <span className="leading-tight">{category.name}</span>
                  </Link>

                  <ul className="mt-3 space-y-1 border-r border-line pr-2">
                    {category.children.map((child) => (
                      <li key={child.slug}>
                        <Link
                          href={`/products?cat=${encodeURIComponent(child.slug)}`}
                          className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs leading-5 text-zinc-500 transition hover:bg-surface hover:text-brand"
                        >
                          <span>{child.name}</span>
                          <span className="text-[10px] text-zinc-600">{fa(child.total)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>

                  <span className="mt-3 inline-flex rounded-full bg-surface px-2 py-0.5 text-[10px] font-bold text-zinc-500">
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
