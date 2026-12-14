import Link from 'next/link';
import type { Metadata } from 'next';
import { Check, ChevronLeft, ChevronRight, LayoutGrid, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import ProductCard from '@/components/product-card';
import ShopSort, { type SortOption } from '@/components/shop-sort';
import FilterSheet from '@/components/filter-sheet';
import { categoryIcon } from '@/components/category-icons';
import { categoryIds, flatten, getCategories } from '@/lib/catalog';
import { getCatalog } from '@/lib/store';
import { fa } from '@/lib/format';

export const metadata: Metadata = {
  title: 'فروشگاه | پی‌اس پاشا',
  description: 'فروشگاه پی اس پاشا کنسول‌های بازی، لوازم جانبی و بازی‌های اورجینال پلی‌استیشن، ایکس‌باکس و نینتندو را ارائه می‌دهد.',
};

export const revalidate = 0;

const PER_PAGE = 24;

const sortOptions: SortOption[] = [
  { value: 'new', label: 'جدیدترین' },
  { value: 'cheap', label: 'ارزان‌ترین' },
  { value: 'expensive', label: 'گران‌ترین' },
  { value: 'off', label: 'بیشترین تخفیف' },
  { value: 'popular', label: 'پرفروش‌ترین' },
];

const priceRanges = [
  { label: 'زیر ۵ میلیون', min: '0', max: '5000000' },
  { label: '۵ تا ۱۰ میلیون', min: '5000000', max: '10000000' },
  { label: '۱۰ تا ۲۰ میلیون', min: '10000000', max: '20000000' },
  { label: 'بالای ۲۰ میلیون', min: '20000000', max: undefined },
];

type Params = {
  cat?: string;
  q?: string;
  sort?: string;
  min?: string;
  max?: string;
  stock?: string;
  sale?: string;
  page?: string;
};

function discountOf(price: number, oldPrice?: number | null) {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const term = (params.q ?? '').trim();
  const onlyStock = params.stock === '1';
  const onlySale = params.sale === '1';
  const minPrice = params.min ? Number(params.min) : undefined;
  const maxPrice = params.max ? Number(params.max) : undefined;
  const sort = params.sort ?? 'new';

  const [tree, catalog] = await Promise.all([getCategories(), getCatalog()]);
  const all = flatten(tree);
  const active = params.cat ? all.find((category) => category.slug === params.cat) : undefined;
  const parent = active?.parentId ? all.find((category) => category.id === active.parentId) : undefined;
  const roots = [...tree].sort((a, b) => b.total - a.total);

  const base = active ? catalog.filter((product) => categoryIds(tree, active.slug).includes(product.categoryId ?? -1)) : catalog;

  let list = base;
  if (term) {
    const needle = term.toLowerCase();
    list = list.filter((product) => `${product.name} ${product.categoryName ?? ''}`.toLowerCase().includes(needle));
  }
  if (onlyStock) list = list.filter((product) => product.inStock);
  if (onlySale) list = list.filter((product) => discountOf(product.price, product.oldPrice) > 0);
  if (minPrice !== undefined) list = list.filter((product) => product.price > 0 && product.price >= minPrice);
  if (maxPrice !== undefined) list = list.filter((product) => product.price > 0 && product.price <= maxPrice);

  const sorted = [...list];
  if (sort === 'cheap') sorted.sort((a, b) => (a.price || Infinity) - (b.price || Infinity));
  else if (sort === 'expensive') sorted.sort((a, b) => b.price - a.price);
  else if (sort === 'off')
    sorted.sort((a, b) => discountOf(b.price, b.oldPrice) - discountOf(a.price, a.oldPrice));
  else if (sort === 'popular') sorted.sort((a, b) => (b.totalSales ?? 0) - (a.totalSales ?? 0));
  else
    sorted.sort(
      (a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime(),
    );

  const pages = Math.max(1, Math.ceil(sorted.length / PER_PAGE));
  const page = Math.min(Math.max(1, Number(params.page ?? 1) || 1), pages);
  const paged = sorted.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  // Query state, without empty values, used to build links.
  const current: Record<string, string> = {};
  if (active) current.cat = active.slug;
  if (term) current.q = term;
  if (sort !== 'new') current.sort = sort;
  if (params.min) current.min = params.min;
  if (params.max) current.max = params.max;
  if (onlyStock) current.stock = '1';
  if (onlySale) current.sale = '1';
  if (page > 1) current.page = String(page);

  function url(next: Record<string, string | undefined>) {
    const merged: Record<string, string> = { ...current };
    for (const [key, value] of Object.entries(next)) {
      if (value === undefined) delete merged[key];
      else merged[key] = value;
    }
    if (!('page' in next)) delete merged.page;
    const search = new URLSearchParams(merged).toString();
    return search ? `/products?${search}` : '/products';
  }

  const title = term ? `نتایج جستجو: ${term}` : active ? active.name : 'همه محصولات';
  const priceLabel = priceRanges.find((range) => range.min === params.min && (range.max ?? '') === (params.max ?? ''))?.label;
  const hasFilter = Boolean(active || term || onlyStock || onlySale || params.min || params.max);

  const filters = (
    <>
      <div className="border-b border-line pb-3">
        <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold text-zinc-500">
          <LayoutGrid className="size-3.5" />
          دسته‌بندی
        </p>
        <Link
          href={url({ cat: undefined })}
          className={`flex items-center justify-between gap-2 rounded-lg px-2 py-2 text-[12px] font-bold transition ${
            !active ? 'bg-brand/10 text-brand' : 'text-zinc-400 hover:bg-surface hover:text-ink'
          }`}
        >
          همه محصولات
          <span className="text-[10px] text-zinc-600">{fa(catalog.length)}</span>
        </Link>

        {roots.map((category) => {
          const selected = active?.id === category.id || active?.parentId === category.id;
          return (
            <details key={category.slug} open={selected} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-2 py-2 text-[12px] font-bold transition hover:bg-surface">
                <span className={selected ? 'text-brand' : 'text-zinc-300'}>{category.name}</span>
                <span className="flex items-center gap-1 text-[10px] text-zinc-600">
                  {fa(category.total)}
                  <ChevronLeft className="size-3 transition group-open:-rotate-90" />
                </span>
              </summary>
              <div className="mb-1 space-y-0.5 pr-2">
                <Link
                  href={url({ cat: category.slug })}
                  className={`block rounded-lg px-2 py-1.5 text-[11px] font-bold transition hover:bg-surface ${
                    active?.slug === category.slug ? 'text-brand' : 'text-zinc-500'
                  }`}
                >
                  همه {category.name}
                </Link>
                {category.children.map((child) => (
                  <Link
                    key={child.slug}
                    href={url({ cat: child.slug })}
                    className={`flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-[11px] transition hover:bg-surface ${
                      active?.slug === child.slug ? 'bg-brand/10 font-bold text-brand' : 'text-zinc-500'
                    }`}
                  >
                    <span className="leading-5">{child.name}</span>
                    <span className="text-[10px] text-zinc-600">{fa(child.total)}</span>
                  </Link>
                ))}
              </div>
            </details>
          );
        })}
      </div>

      <div className="border-b border-line py-3">
        <p className="mb-2 text-[11px] font-bold text-zinc-500">محدوده قیمت</p>
        <div className="space-y-0.5">
          {priceRanges.map((range) => {
            const selected = params.min === range.min && (params.max ?? '') === (range.max ?? '');
            return (
              <Link
                key={range.label}
                href={url(selected ? { min: undefined, max: undefined } : { min: range.min, max: range.max })}
                className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-[11px] transition hover:bg-surface ${
                  selected ? 'font-bold text-brand' : 'text-zinc-500'
                }`}
              >
                <span
                  className={`grid size-3.5 shrink-0 place-items-center rounded border ${
                    selected ? 'border-brand bg-brand text-white' : 'border-line'
                  }`}
                >
                  {selected && <Check className="size-2.5" />}
                </span>
                {range.label}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="py-3">
        <p className="mb-2 text-[11px] font-bold text-zinc-500">وضعیت کالا</p>
        <div className="space-y-0.5">
          <Link
            href={url({ stock: onlyStock ? undefined : '1' })}
            className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-[11px] transition hover:bg-surface ${
              onlyStock ? 'font-bold text-brand' : 'text-zinc-500'
            }`}
          >
            <span
              className={`grid size-3.5 shrink-0 place-items-center rounded border ${
                onlyStock ? 'border-brand bg-brand text-white' : 'border-line'
              }`}
            >
              {onlyStock && <Check className="size-2.5" />}
            </span>
            فقط کالاهای موجود
          </Link>
          <Link
            href={url({ sale: onlySale ? undefined : '1' })}
            className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-[11px] transition hover:bg-surface ${
              onlySale ? 'font-bold text-brand' : 'text-zinc-500'
            }`}
          >
            <span
              className={`grid size-3.5 shrink-0 place-items-center rounded border ${
                onlySale ? 'border-brand bg-brand text-white' : 'border-line'
              }`}
            >
              {onlySale && <Check className="size-2.5" />}
            </span>
            فقط کالاهای تخفیف‌دار
          </Link>
        </div>
      </div>

      {hasFilter && (
        <Link href="/products" className="mt-1 flex items-center justify-center gap-1.5 rounded-lg bg-surface py-2 text-[11px] font-bold text-zinc-500 transition hover:text-brand">
          <RotateCcw className="size-3.5" />
          حذف همه فیلترها
        </Link>
      )}
    </>
  );

  return (
    <div className="container-page space-y-3 py-3 sm:space-y-4 sm:py-5">
      {/* Page head. */}
      <section className="card-block !px-3 !py-3 sm:!px-4 sm:!py-4">
        <nav className="text-[11px] text-zinc-500" aria-label="مسیر صفحه">
          <Link href="/" className="hover:text-ink">خانه</Link>
          <span className="mx-1.5">/</span>
          <Link href="/products" className="hover:text-ink">فروشگاه</Link>
          {active && (
            <>
              <span className="mx-1.5">/</span>
              {parent && (
                <>
                  <Link href={`/products?cat=${encodeURIComponent(parent.slug)}`} className="hover:text-ink">
                    {parent.name}
                  </Link>
                  <span className="mx-1.5">/</span>
                </>
              )}
              <span className="text-zinc-400">{active.name}</span>
            </>
          )}
        </nav>

        <div className="mt-2">
          <h1 className="text-xl font-black sm:text-2xl">{title}</h1>
          <p className="mt-1.5 text-[11px] text-zinc-500 sm:text-xs">
            {fa(list.length)} محصول{active ? ` در ${active.name}` : ''} موجود است.
          </p>
        </div>

        {active && active.children.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            <Link
              href={url({ cat: active.slug })}
              className="rounded-lg bg-brand px-2.5 py-1.5 text-[11px] font-bold text-white"
            >
              همه
            </Link>
            {active.children.map((child) => (
              <Link
                key={child.slug}
                href={url({ cat: child.slug })}
                className="flex items-center gap-1 rounded-lg bg-surface px-2.5 py-1.5 text-[11px] font-bold text-zinc-400 transition hover:text-brand"
              >
                {child.name}
                <span className="text-[10px] text-zinc-600">{fa(child.total)}</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Main category tiles. */}
      <section className="card-block !p-2 sm:!p-2.5">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Link
            href={url({ cat: undefined })}
            aria-current={!active ? 'page' : undefined}
            className={`flex items-center gap-2 rounded-xl p-2.5 transition ${
              !active ? 'bg-brand text-white' : 'bg-surface hover:bg-brand/10'
            }`}
          >
            <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${!active ? 'bg-white/20' : 'bg-brand/10 text-brand'}`}>
              <LayoutGrid className="size-4" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[12px] font-bold">همه محصولات</span>
              <span className={`block text-[10px] ${!active ? 'text-white/80' : 'text-zinc-500'}`}>
                {fa(catalog.length)} کالا
              </span>
            </span>
          </Link>

          {roots.map((category) => {
            const Icon = categoryIcon(category.icon);
            const selected = active?.id === category.id || active?.parentId === category.id;
            return (
              <Link
                key={category.slug}
                href={url({ cat: category.slug })}
                aria-current={selected ? 'page' : undefined}
                className={`flex items-center gap-2 rounded-xl p-2.5 transition ${
                  selected ? 'bg-brand text-white' : 'bg-surface hover:bg-brand/10'
                }`}
              >
                <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${selected ? 'bg-white/20' : 'bg-brand/10 text-brand'}`}>
                  <Icon className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[12px] font-bold">{category.name}</span>
                  <span className={`block text-[10px] ${selected ? 'text-white/80' : 'text-zinc-500'}`}>
                    {fa(category.total)} کالا
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="grid items-start gap-3 lg:grid-cols-[250px_1fr]">
        {/* Desktop filters. */}
        <aside className="card-block hidden !px-3 !py-3 lg:sticky lg:top-24 lg:block lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
          <p className="mb-2 flex items-center gap-1.5 text-[12px] font-black">
            <SlidersHorizontal className="size-4 text-brand" />
            فیلترها
          </p>
          {filters}
        </aside>

        <div className="min-w-0 space-y-3">
          {/* Toolbar. */}
          <div className="card-block flex flex-wrap items-center justify-between gap-3 !px-3 !py-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-zinc-500">
                {fa(sorted.length)} کالا
              </span>
              {term && (
                <Link href={url({ q: undefined })} className="flex items-center gap-1 rounded-md bg-surface px-2 py-1 text-[10px] font-bold text-zinc-400 hover:text-brand">
                  «{term}»
                  <X className="size-3" />
                </Link>
              )}
              {active && (
                <Link href={url({ cat: undefined })} className="flex items-center gap-1 rounded-md bg-surface px-2 py-1 text-[10px] font-bold text-zinc-400 hover:text-brand">
                  {active.name}
                  <X className="size-3" />
                </Link>
              )}
              {priceLabel && (
                <Link href={url({ min: undefined, max: undefined })} className="flex items-center gap-1 rounded-md bg-surface px-2 py-1 text-[10px] font-bold text-zinc-400 hover:text-brand">
                  {priceLabel}
                  <X className="size-3" />
                </Link>
              )}
              {onlyStock && (
                <Link href={url({ stock: undefined })} className="flex items-center gap-1 rounded-md bg-surface px-2 py-1 text-[10px] font-bold text-zinc-400 hover:text-brand">
                  موجود
                  <X className="size-3" />
                </Link>
              )}
              {onlySale && (
                <Link href={url({ sale: undefined })} className="flex items-center gap-1 rounded-md bg-surface px-2 py-1 text-[10px] font-bold text-zinc-400 hover:text-brand">
                  تخفیف‌دار
                  <X className="size-3" />
                </Link>
              )}
            </div>

            <div className="flex min-w-0 items-center gap-1.5">
              <FilterSheet count={fa(sorted.length)} active={hasFilter}>
                {filters}
              </FilterSheet>
              <ShopSort value={sort} options={sortOptions} params={current} />
            </div>
          </div>

          {paged.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
              {paged.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          ) : (
            <div className="card-block py-12 text-center">
              <p className="text-sm font-bold">محصولی با این فیلترها پیدا نشد.</p>
              <p className="mt-1.5 text-[11px] text-zinc-500">فیلترها را عوض کن یا همه محصولات را ببین.</p>
              <Link href="/products" className="btn btn-primary mt-4">
                دیدن همه محصولات
              </Link>
            </div>
          )}

          {pages > 1 && (
            <nav className="card-block flex items-center justify-center gap-1.5 !py-2.5" aria-label="صفحه‌بندی">
              <Link
                href={url({ page: String(Math.max(1, page - 1)) })}
                aria-disabled={page === 1}
                className={`grid size-8 place-items-center rounded-lg ${
                  page === 1 ? 'pointer-events-none bg-surface text-zinc-600' : 'bg-surface text-zinc-400 hover:text-brand'
                }`}
                aria-label="صفحه قبل"
              >
                <ChevronRight className="size-4" />
              </Link>

              {Array.from({ length: pages }, (_, index) => index + 1)
                .filter((number) => number === 1 || number === pages || Math.abs(number - page) <= 1)
                .map((number, index, shown) => (
                  <span key={number} className="flex items-center gap-1.5">
                    {index > 0 && shown[index - 1] !== number - 1 && <span className="text-[11px] text-zinc-600">…</span>}
                    <Link
                      href={url({ page: String(number) })}
                      aria-current={number === page ? 'page' : undefined}
                      className={`grid size-8 place-items-center rounded-lg text-[11px] font-bold ${
                        number === page ? 'bg-brand text-white' : 'bg-surface text-zinc-400 hover:text-brand'
                      }`}
                    >
                      {fa(number)}
                    </Link>
                  </span>
                ))}

              <Link
                href={url({ page: String(Math.min(pages, page + 1)) })}
                aria-disabled={page === pages}
                className={`grid size-8 place-items-center rounded-lg ${
                  page === pages ? 'pointer-events-none bg-surface text-zinc-600' : 'bg-surface text-zinc-400 hover:text-brand'
                }`}
                aria-label="صفحه بعد"
              >
                <ChevronLeft className="size-4" />
              </Link>
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
