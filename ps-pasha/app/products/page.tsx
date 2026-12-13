import Link from 'next/link';
import type { Metadata } from 'next';
import { ChevronLeft, LayoutGrid } from 'lucide-react';
import ProductCard from '@/components/product-card';
import { categoryIcon } from '@/components/category-icons';
import { categoryIds, flatten, getCategories } from '@/lib/catalog';
import { getCatalog } from '@/lib/store';
import { fa } from '@/lib/format';

export const metadata: Metadata = {
  title: 'فروشگاه | پی‌اس پاشا',
  description: 'فروشگاه پی اس پاشا کنسول‌های بازی، لوازم جانبی و بازی‌های اورجینال پلی‌استیشن، ایکس‌باکس و نینتندو را ارائه می‌دهد.',
};

export const revalidate = 0;

type Props = { searchParams: Promise<{ cat?: string }> };

export default async function ProductsPage({ searchParams }: Props) {
  const { cat } = await searchParams;
  const [tree, catalog] = await Promise.all([getCategories(), getCatalog()]);
  const all = flatten(tree);
  const active = cat ? all.find((category) => category.slug === cat) : undefined;
  const parent = active?.parentId ? all.find((category) => category.id === active.parentId) : undefined;

  const ids = active ? categoryIds(tree, active.slug) : [];
  const list = active ? catalog.filter((product) => ids.includes(product.categoryId ?? -1)) : catalog;
  const roots = [...tree].sort((a, b) => b.total - a.total);

  return (
    <div className="container-page py-10">
      <nav className="text-xs text-zinc-500" aria-label="مسیر صفحه">
        <Link href="/" className="hover:text-ink">خانه</Link>
        <span className="mx-2">/</span>
        <Link href="/products" className="hover:text-ink">فروشگاه</Link>
        {active && (
          <>
            <span className="mx-2">/</span>
            {parent ? (
              <>
                <Link href={`/products?cat=${encodeURIComponent(parent.slug)}`} className="hover:text-ink">
                  {parent.name}
                </Link>
                <span className="mx-2">/</span>
              </>
            ) : null}
            <span className="truncate text-zinc-300">{active.name}</span>
          </>
        )}
      </nav>

      <h1 className="mt-3 text-2xl font-black sm:mt-4 sm:text-3xl">{active ? active.name : 'همه محصولات'}</h1>
      <p className="mt-2 text-xs text-zinc-500 sm:text-sm">
        {fa(list.length)} محصول{active ? ` در ${active.name}` : ''} موجود است.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-2 sm:mt-7 sm:gap-3 lg:grid-cols-3 xl:grid-cols-5">
        <Link
          href="/products"
          aria-current={!active ? 'page' : undefined}
          className={`flex items-center gap-2 rounded-2xl border p-3 transition sm:gap-3 sm:p-4 ${
            !active ? 'border-brand bg-brand text-white' : 'border-line bg-panel hover:border-brand/60'
          }`}
        >
          <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${!active ? 'bg-white/20 text-white' : 'bg-brand/10 text-brand'}`}>
            <LayoutGrid className="size-5" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold">همه محصولات</span>
            <span className={`mt-0.5 block text-[11px] ${!active ? 'text-white/80' : 'text-zinc-500'}`}>
              {fa(catalog.length)} محصول
            </span>
          </span>
        </Link>

        {roots.map((category) => {
          const Icon = categoryIcon(category.icon);
          const selected = active?.id === category.id || active?.parentId === category.id;
          return (
            <Link
              key={category.slug}
              href={`/products?cat=${encodeURIComponent(category.slug)}`}
              aria-current={selected ? 'page' : undefined}
              className={`flex items-center gap-2 rounded-2xl border p-3 transition sm:gap-3 sm:p-4 ${
                selected ? 'border-brand bg-brand text-white' : 'border-line bg-panel hover:border-brand/60'
              }`}
            >
              <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${selected ? 'bg-white/20 text-white' : 'bg-brand/10 text-brand'}`}>
                <Icon className="size-5" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold">{category.name}</span>
                <span className={`mt-0.5 block text-[11px] ${selected ? 'text-white/80' : 'text-zinc-500'}`}>
                  {fa(category.total)} محصول
                </span>
              </span>
            </Link>
          );
        })}
      </div>

      {active && active.children.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {active.children.map((child) => (
            <Link
              key={child.slug}
              href={`/products?cat=${encodeURIComponent(child.slug)}`}
              className="flex items-center gap-1 rounded-xl border border-line bg-panel px-3 py-2 text-xs font-bold text-zinc-400 transition hover:border-brand/60 hover:text-brand"
            >
              {child.name}
              <span className="text-[10px] text-zinc-600">{fa(child.total)}</span>
              <ChevronLeft className="size-3.5" />
            </Link>
          ))}
        </div>
      )}

      <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
        {list.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>

      {list.length === 0 && (
        <div className="mt-10 rounded-2xl border border-line bg-panel p-8 text-center">
          <p className="text-sm font-bold">محصولی در این دسته موجود نیست.</p>
          <Link href="/products" className="btn btn-ghost mt-4">
            دیدن همه محصولات
          </Link>
        </div>
      )}
    </div>
  );
}
