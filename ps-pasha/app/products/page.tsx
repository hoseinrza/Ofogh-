import Link from 'next/link';
import type { Metadata } from 'next';
import { ChevronLeft, LayoutGrid } from 'lucide-react';
import ProductCard from '@/components/product-card';
import { categoryIcons } from '@/components/category-icons';
import { categories, categoryName, productCount, products, type CategorySlug } from '@/lib/products';
import { fa } from '@/lib/format';

export const metadata: Metadata = {
  title: 'فروشگاه | پی‌اس پاشا',
  description: 'کنسول، دسته، هدست، بازی و اشتراک پلی‌استیشن با قیمت و گارانتی پی‌اس پاشا.',
};

type Props = { searchParams: Promise<{ cat?: string }> };

export default async function ProductsPage({ searchParams }: Props) {
  const { cat } = await searchParams;
  const active = categories.some((category) => category.slug === cat) ? (cat as CategorySlug) : null;
  const list = active ? products.filter((product) => product.category === active) : products;
  const activeCategory = active ? categories.find((category) => category.slug === active) : null;

  return (
    <div className="container-page py-12">
      <nav className="text-xs text-zinc-500" aria-label="مسیر صفحه">
        <Link href="/" className="hover:text-ink">خانه</Link>
        <span className="mx-2">/</span>
        {activeCategory ? (
          <>
            <Link href="/products" className="hover:text-ink">فروشگاه</Link>
            <span className="mx-2">/</span>
            <span className="text-zinc-300">{activeCategory.name}</span>
          </>
        ) : (
          <span className="text-zinc-300">فروشگاه</span>
        )}
      </nav>

      <h1 className="mt-4 text-3xl font-black">{activeCategory ? activeCategory.name : 'همه محصولات'}</h1>
      <p className="mt-2 text-sm text-zinc-500">
        {fa(list.length)} محصول موجود. قیمت‌ها با گارانتی و پلمپ پی‌اس پاشا است.
      </p>

      {/* دسته‌بندی‌ها */}
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <Link
          href="/products"
          className={`flex items-center gap-3 rounded-2xl border p-4 transition ${
            !active
              ? 'border-brand bg-brand text-white shadow-lg shadow-brand/25'
              : 'border-line bg-panel hover:border-brand/60'
          }`}
        >
          <span
            className={`grid size-10 shrink-0 place-items-center rounded-xl ${
              !active ? 'bg-white/20 text-white' : 'bg-brand/10 text-brand-soft'
            }`}
          >
            <LayoutGrid className="size-5" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-bold">همه محصولات</span>
            <span className={`mt-0.5 block text-[11px] ${!active ? 'text-white/80' : 'text-zinc-500'}`}>
              {fa(products.length)} محصول
            </span>
          </span>
        </Link>

        {categories.map((category) => {
          const Icon = categoryIcons[category.slug];
          const selected = active === category.slug;
          return (
            <Link
              key={category.slug}
              href={`/products?cat=${category.slug}`}
              className={`flex items-center gap-3 rounded-2xl border p-4 transition ${
                selected
                  ? 'border-brand bg-brand text-white shadow-lg shadow-brand/25'
                  : 'border-line bg-panel hover:border-brand/60'
              }`}
            >
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-xl ${
                  selected ? 'bg-white/20 text-white' : 'bg-brand/10 text-brand-soft'
                }`}
              >
                <Icon className="size-5" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold">{category.name}</span>
                <span className={`mt-0.5 block text-[11px] ${selected ? 'text-white/80' : 'text-zinc-500'}`}>
                  {fa(productCount(category.slug))} محصول
                </span>
              </span>
            </Link>
          );
        })}
      </div>

      {/* زیردسته‌های دسته انتخاب‌شده */}
      {activeCategory && (
        <section className="mt-8 rounded-2xl border border-line bg-panel/60 p-5">
          <h2 className="text-sm font-bold">{activeCategory.name} در پی‌اس پاشا</h2>
          <p className="mt-1 text-xs leading-6 text-zinc-500">{activeCategory.desc}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {activeCategory.links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex items-center gap-1 rounded-xl border border-line bg-panel px-3 py-2 text-xs font-bold text-zinc-300 transition hover:border-brand/60 hover:text-ink"
              >
                {link.label}
                <ChevronLeft className="size-3.5 text-zinc-500" />
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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

      {/* بقیه دسته‌ها */}
      <section className="mt-14 border-t border-line pt-8">
        <h2 className="text-lg font-black">دسته‌های دیگر</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories
            .filter((category) => category.slug !== active)
            .map((category) => {
              const Icon = categoryIcons[category.slug];
              return (
                <Link
                  key={category.slug}
                  href={`/products?cat=${category.slug}`}
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-panel p-4 transition hover:border-brand/60"
                >
                  <span className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-xl bg-brand/10 text-brand-soft transition group-hover:bg-brand group-hover:text-white">
                      <Icon className="size-5" />
                    </span>
                    <span>
                      <span className="block text-sm font-bold">{category.name}</span>
                      <span className="mt-0.5 block text-[11px] text-zinc-500">{category.desc}</span>
                    </span>
                  </span>
                  <ChevronLeft className="size-4 shrink-0 text-zinc-500 transition group-hover:text-brand-soft" />
                </Link>
              );
            })}
        </div>
      </section>
    </div>
  );
}
