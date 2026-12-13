import Link from 'next/link';
import { ChevronDown, ChevronLeft, Sparkles } from 'lucide-react';
import { categories, productCount } from '@/lib/products';
import { categoryIcons } from './category-icons';

export default function MegaMenu() {
  return (
    <div className="group relative">
      <Link
        href="/products"
        className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-zinc-400 transition group-hover:text-ink"
        aria-haspopup="true"
      >
        فروشگاه
        <ChevronDown className="size-3.5 transition duration-200 group-hover:rotate-180" />
      </Link>

      <div className="invisible fixed left-1/2 top-16 z-50 w-[54rem] max-w-[calc(100vw-3rem)] -translate-x-1/2 pt-2 opacity-0 transition duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
        <div className="overflow-hidden rounded-3xl border border-line bg-panel shadow-2xl shadow-black/30">
          <div className="flex items-center justify-between border-b border-line px-6 py-4">
            <span className="text-xs font-bold text-zinc-500">دسته‌بندی‌های فروشگاه</span>
            <Link href="/products" className="flex items-center gap-1 text-xs font-bold text-brand-soft hover:text-brand">
              همه محصولات
              <ChevronLeft className="size-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-5 gap-4 px-6 py-5">
            {categories.map((category) => {
              const Icon = categoryIcons[category.slug];
              return (
                <div key={category.slug}>
                  <Link
                    href={`/products?cat=${category.slug}`}
                    className="flex items-center gap-2 text-sm font-bold transition hover:text-brand-soft"
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand-soft">
                      <Icon className="size-4" />
                    </span>
                    <span className="leading-tight">{category.name}</span>
                  </Link>
                  <ul className="mt-3 space-y-2">
                    {category.links.map((link) => (
                      <li key={link.href}>
                        <Link href={link.href} className="block text-xs leading-5 text-zinc-400 transition hover:text-ink">
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <span className="mt-3 block text-[11px] text-zinc-600">
                    {productCount(category.slug).toLocaleString('fa-IR')} محصول
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-brand/5 px-6 py-4">
            <span className="flex items-center gap-2 text-xs font-bold text-zinc-400">
              <Sparkles className="size-4 text-brand-soft" />
              پلی‌استیشن ۵ پرو با گارانتی ۱۸ ماهه موجود است.
            </span>
            <Link href="/products/ps5-pro" className="btn btn-primary px-4 py-2 text-xs">
              مشاهده PS5 Pro
              <ChevronLeft className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
