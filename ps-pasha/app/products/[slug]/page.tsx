import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft, Flame, Sparkles, Star, Tag } from 'lucide-react';
import ProductGallery from '@/components/product-gallery';
import ProductCard from '@/components/product-card';
import ProductTabs from '@/components/product-tabs';
import { ProductBuyBox, ProductBuyProvider, ProductStickyBar } from '@/components/product-buy';
import { categoryName } from '@/lib/products';
import { getProducts, getProductBySlug } from '@/lib/store';
import { fa } from '@/lib/format';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) return { title: 'محصول یافت نشد | پی‌اس پاشا' };

  const description = (product.summary || product.description).replace(/\s+/g, ' ').slice(0, 160);

  return {
    title: `${product.name} | پی‌اس پاشا`,
    description,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const relatedResult = product.category
    ? await getProducts({ category: product.category, per_page: 6 })
    : { products: [] };
  const related = relatedResult.products.filter((item) => item.slug !== slug).slice(0, 4);

  const categoryLabel = product.categoryName || categoryName(product.category);
  const categoryHref = `/products?cat=${encodeURIComponent(product.category)}`;
  const discountPercent =
    product.oldPrice && product.oldPrice > product.price && product.price > 0
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : 0;
  const hasRating = product.reviews > 0 && product.rating > 0;
  const filledStars = Math.round(product.rating || 0);

  return (
    <ProductBuyProvider
      product={{
        slug: product.slug,
        name: product.name,
        image: product.image,
        price: product.price,
        oldPrice: product.oldPrice ?? null,
        inStock: product.inStock,
        stock: product.stock,
      }}
    >
      <div className="container-page py-4 pb-40 sm:py-6 lg:pb-28">
        <nav
          className="flex items-center gap-1.5 overflow-hidden whitespace-nowrap text-[11px] text-zinc-500"
          aria-label="مسیر صفحه"
        >
          <Link href="/" className="shrink-0 transition hover:text-brand">
            خانه
          </Link>
          <ChevronLeft className="size-3 shrink-0" />
          <Link href={categoryHref} className="shrink-0 transition hover:text-brand">
            {categoryLabel}
          </Link>
          <ChevronLeft className="size-3 shrink-0" />
          <span className="truncate text-zinc-300">{product.name}</span>
        </nav>

        <div className="mt-4 grid gap-6 sm:mt-6 lg:grid-cols-2 lg:gap-8 xl:gap-10">
          <div className="min-w-0">
            <ProductGallery
              images={product.images ?? [product.image]}
              alt={product.name}
              discountPercent={discountPercent}
              outOfStock={!product.inStock}
            />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Link href={categoryHref} className="chip bg-brand/10 text-brand transition hover:bg-brand hover:text-white">
                <Tag className="size-3" />
                {categoryLabel}
              </Link>
              {product.featured && (
                <span className="chip bg-surface text-zinc-500">
                  <Sparkles className="size-3 text-sale" />
                  پیشنهاد ویژه
                </span>
              )}
            </div>

            <h1 className="mt-3 text-xl font-black leading-8 text-ink sm:text-2xl sm:leading-10 lg:text-[28px] lg:leading-[2.5rem]">
              {product.name}
            </h1>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-zinc-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="flex items-center gap-0.5">
                  {[0, 1, 2, 3, 4].map((index) => (
                    <Star
                      key={index}
                      className={`size-3.5 ${
                        index < filledStars ? 'fill-amber-400 text-amber-400' : 'text-zinc-600'
                      }`}
                    />
                  ))}
                </span>
                {hasRating ? (
                  <>
                    <b className="font-bold text-ink">{fa(product.rating)}</b>
                    <span>({fa(product.reviews)} نظر)</span>
                  </>
                ) : (
                  <span>هنوز امتیازی ثبت نشده</span>
                )}
              </span>

              {product.totalSales ? (
                <span className="inline-flex items-center gap-1">
                  <Flame className="size-3.5 text-sale" />
                  {fa(product.totalSales)} فروش موفق
                </span>
              ) : null}
            </div>

            {product.summary && (
              <p className="mt-3 line-clamp-3 text-[13px] leading-7 text-zinc-400 sm:mt-4 sm:text-sm sm:leading-8">
                {product.summary}
              </p>
            )}

            <div className="mt-5">
              <ProductBuyBox />
            </div>
          </div>
        </div>

        <ProductTabs product={product} />

        {related.length > 0 && (
          <section className="mt-8 sm:mt-12">
            <div className="mb-4 flex items-end justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-base font-black text-ink sm:text-lg">محصولات مشابه</h2>
                <p className="mt-1 truncate text-[11px] text-zinc-500">پیشنهادهایی از دسته {categoryLabel} برای شما</p>
              </div>
              <Link href={categoryHref} className="chip shrink-0 bg-panel text-zinc-300 transition hover:text-brand">
                مشاهده همه
                <ChevronLeft className="size-3.5" />
              </Link>
            </div>

            <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:pb-0 lg:grid-cols-4">
              {related.map((item) => (
                <div
                  key={item.slug}
                  className="card-block w-[calc((100%-0.75rem)/1.55)] shrink-0 snap-start p-2.5 sm:w-auto sm:shrink"
                >
                  <ProductCard product={item} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <ProductStickyBar />
    </ProductBuyProvider>
  );
}
