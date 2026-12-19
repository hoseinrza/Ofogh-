'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, ChevronLeft, Flame, LayoutGrid, Phone } from 'lucide-react';
import { categoryIcon } from './category-icons';
import type { Category } from '@/lib/catalog';
import { fa } from '@/lib/format';
import { site } from '@/lib/site-content';

const quickLinks = [
  { href: '/blog', label: 'وبلاگ' },
  { href: '/faq', label: 'سوالات متداول' },
  { href: '/returns', label: 'شرایط مرجوعی' },
  { href: '/contact', label: 'تماس با ما' },
];

export default function MegaMenu({ categories, active = false }: { categories: Category[]; active?: boolean }) {
  const roots = categories.filter((category) => category.total > 0).slice(0, 6);
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [activeSlug, setActiveSlug] = useState(roots[0]?.slug ?? '');
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const current = roots.find((category) => category.slug === activeSlug) ?? roots[0];

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(
    () => () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    },
    [],
  );

  function openNow() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  }

  function closeSoon() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), 140);
  }

  const CurrentIcon = categoryIcon(current?.icon);

  return (
    <div className="shrink-0" onMouseEnter={openNow} onMouseLeave={closeSoon}>
      <Link
        href="/products"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen(false)}
        className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-[12.5px] font-bold transition ${
          active || open
            ? 'bg-brand text-white shadow-[0_10px_22px_-14px_rgba(197,22,28,0.95)]'
            : 'bg-brand/10 text-brand hover:bg-brand hover:text-white'
        }`}
      >
        <LayoutGrid className="size-3.5" />
        فروشگاه
        <ChevronDown className={`size-3.5 transition duration-200 ${open ? 'rotate-180' : ''}`} />
      </Link>

      <div
        role="region"
        aria-label="دسته‌بندی‌های فروشگاه"
        className={`absolute inset-x-6 top-full z-50 pt-2 transition duration-200 ${
          open ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-1.5 opacity-0'
        }`}
      >
        <div className="overflow-hidden rounded-[1.5rem] border border-line bg-panel shadow-[0_44px_90px_-42px_rgba(16,18,24,0.5)]">
          <div className="flex">
            {/* Root categories rail */}
            <aside className="w-[15.5rem] shrink-0 border-l border-line bg-surface/60 p-3">
              <p className="flex items-center gap-1.5 px-2 pb-2 text-[10.5px] font-bold text-zinc-500">
                <LayoutGrid className="size-3.5 text-brand" />
                دسته‌بندی‌های فروشگاه
              </p>

              <ul className="space-y-1">
                {roots.map((category) => {
                  const Icon = categoryIcon(category.icon);
                  const isActive = current?.slug === category.slug;
                  return (
                    <li key={category.slug}>
                      <Link
                        href={`/products?cat=${encodeURIComponent(category.slug)}`}
                        onMouseEnter={() => setActiveSlug(category.slug)}
                        onFocus={() => setActiveSlug(category.slug)}
                        onClick={() => setOpen(false)}
                        className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[12.5px] font-bold transition ${
                          isActive
                            ? 'bg-panel text-brand shadow-[0_12px_26px_-20px_rgba(16,18,24,0.7)]'
                            : 'text-zinc-300 hover:bg-panel/70 hover:text-ink'
                        }`}
                      >
                        <span
                          className={`grid size-8 shrink-0 place-items-center rounded-lg transition ${
                            isActive ? 'bg-brand text-white' : 'bg-panel text-zinc-500'
                          }`}
                        >
                          <Icon className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1 truncate">{category.name}</span>
                        <span className="text-[10px] font-bold text-zinc-500">{fa(category.total)}</span>
                        <ChevronLeft
                          className={`size-3.5 transition ${isActive ? 'opacity-100' : 'opacity-0'}`}
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <Link
                href="/#deals"
                onClick={() => setOpen(false)}
                className="mt-3 flex items-center gap-2 rounded-xl bg-[linear-gradient(120deg,#a5131a,#e0332f)] px-3 py-2.5 text-[11.5px] font-bold text-white shadow-[0_14px_28px_-18px_rgba(197,22,28,0.95)] transition hover:brightness-110"
              >
                <Flame className="size-4" />
                پیشنهادهای ویژه
                <ChevronLeft className="mr-auto size-3.5" />
              </Link>
            </aside>

            {/* Children + grandchildren */}
            <div className="min-w-0 flex-1 p-5 pr-6">
              {current && (
                <>
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                        <CurrentIcon className="size-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-extrabold text-ink">{current.name}</p>
                        <p className="text-[10.5px] font-medium text-zinc-500">
                          {fa(current.total)} محصول
                          {current.children.length > 0 && <> در {fa(current.children.length)} زیردسته</>}
                        </p>
                      </div>
                    </div>

                    <Link
                      href={`/products?cat=${encodeURIComponent(current.slug)}`}
                      onClick={() => setOpen(false)}
                      className="flex shrink-0 items-center gap-1 rounded-lg bg-surface px-2.5 py-1.5 text-[11px] font-bold text-ink transition hover:bg-brand hover:text-white"
                    >
                      مشاهده همه
                      <ChevronLeft className="size-3.5" />
                    </Link>
                  </div>

                  {current.children.length > 0 ? (
                    <div className="columns-3 gap-6 pr-1 xl:columns-4">
                      {current.children.map((child) => (
                        <div key={child.slug} className="mb-4 break-inside-avoid">
                          <Link
                            href={`/products?cat=${encodeURIComponent(child.slug)}`}
                            onClick={() => setOpen(false)}
                            className="flex items-center justify-between gap-2 text-[12.5px] font-bold text-ink transition hover:text-brand"
                          >
                            <span className="flex items-center gap-1.5">
                              <span className="size-1.5 shrink-0 rounded-full bg-brand/50" />
                              {child.name}
                            </span>
                            <span className="text-[10px] font-medium text-zinc-500">{fa(child.total)}</span>
                          </Link>

                          {child.children.length > 0 && (
                            <ul className="mr-1 mt-1.5 space-y-0.5 border-r border-line pr-2.5">
                              {child.children.map((leaf) => (
                                <li key={leaf.slug}>
                                  <Link
                                    href={`/products?cat=${encodeURIComponent(leaf.slug)}`}
                                    onClick={() => setOpen(false)}
                                    className="flex items-center justify-between gap-2 rounded-md px-1.5 py-1 text-[11.5px] leading-5 text-zinc-500 transition hover:bg-surface hover:text-brand"
                                  >
                                    <span>{leaf.name}</span>
                                    <span className="text-[10px] text-zinc-600">{fa(leaf.total)}</span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-xl bg-surface/60 px-4 py-6 text-center text-xs font-medium text-zinc-500">
                      زیردسته‌ای برای این گروه ثبت نشده است.
                    </p>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Panel footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface/50 px-5 py-2.5">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-bold text-zinc-500">
              {quickLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="transition hover:text-brand"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <a
              href={`tel:${site.phones[0]}`}
              className="flex items-center gap-1.5 text-[11px] font-bold text-ink transition hover:text-brand"
            >
              <Phone className="size-3.5 text-brand" />
              <span className="font-medium text-zinc-500">مشاوره رایگان خرید:</span>
              <span dir="ltr">{site.phones[0]}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
