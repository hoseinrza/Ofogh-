import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BadgeCheck, ShieldCheck, Star, Truck } from 'lucide-react';
import AddToCart from '@/components/add-to-cart';
import ProductGallery from '@/components/product-gallery';
import BuyBar from '@/components/buy-bar';
import ProductCard from '@/components/product-card';
import { categoryName } from '@/lib/products';
import { getCatalog, getProductBySlug } from '@/lib/store';
import { fa, toman } from '@/lib/format';

type Props = { params: Promise<{ slug: string }> };

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const catalog = await getCatalog();
  const related = catalog.filter((item) => item.category === product.category && item.slug !== slug).slice(0, 3);

  return (
    <div className="container-page py-6 pb-28 sm:py-10 lg:pb-12">
      <nav className="text-xs text-zinc-500" aria-label="مسیر صفحه">
        <Link href="/" className="hover:text-ink">خانه</Link>
        <span className="mx-2">/</span>
        <Link href={`/products?cat=${product.category}`} className="hover:text-ink">
          {categoryName(product.category)}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-zinc-300">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div>
          <ProductGallery images={product.images ?? [product.image]} alt={product.name} />
        </div>

        <div>
          <span className="text-xs font-medium text-zinc-500">{categoryName(product.category)}</span>
          <h1 className="mt-2 text-xl font-black leading-8 sm:text-3xl sm:leading-10">{product.name}</h1>

          <div className="mt-3 flex items-center gap-2 text-sm text-zinc-400">
            <Star className="size-4 fill-amber-400 text-amber-400" />
            <span>{fa(product.rating)}</span>
            <span className="text-zinc-600">·</span>
            <span>{fa(product.reviews)} نظر</span>
          </div>

          <p className="mt-5 text-sm leading-8 text-zinc-400">{product.summary}</p>

          <div className="mt-6 rounded-2xl border border-line bg-panel p-5">
            {product.oldPrice && (
              <div className="text-sm text-zinc-500 line-through">{toman(product.oldPrice)}</div>
            )}
            <div className="text-2xl font-black text-ink">{toman(product.price)}</div>

            <div className="mt-4">
              <AddToCart slug={product.slug} full disabled={!product.inStock} />
            </div>

            <p className={`mt-3 text-center text-xs ${product.inStock ? 'text-zinc-500' : 'font-bold text-brand'}`}>
              {!product.inStock
                ? 'این کالا فعلا ناموجود است. برای اطلاع از موجودی تماس بگیرید.'
                : product.stock && product.stock <= 3
                  ? `فقط ${fa(product.stock)} عدد در انبار`
                  : 'موجود در انبار · ارسال از تهران'}
            </p>
          </div>

          <ul className="mt-5 space-y-3 text-sm text-zinc-400">
            <li className="flex items-center gap-2"><BadgeCheck className="size-4 text-brand-soft" /> تضمین اصالت کالا و اورجینال بودن</li>
            <li className="flex items-center gap-2"><ShieldCheck className="size-4 text-brand-soft" /> مشاوره رایگان قبل و بعد از خرید</li>
            <li className="flex items-center gap-2"><Truck className="size-4 text-brand-soft" /> ارسال به تمام نقاط کشور</li>
          </ul>
        </div>
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-2">
        <section>
          <h2 className="text-xl font-black">توضیحات محصول</h2>
          <p className="mt-4 text-sm leading-8 text-zinc-400">{product.description}</p>
        </section>

        <section>
          <h2 className="text-xl font-black">مشخصات</h2>
          <dl className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-panel">
            {product.specs.map((spec) => (
              <div key={spec.label} className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm">
                <dt className="text-zinc-500">{spec.label}</dt>
                <dd className="font-semibold text-zinc-200">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      {related.length > 0 && (
        <section className="mt-12 sm:mt-16">
          <h2 className="text-lg font-black sm:text-xl">محصولات مشابه</h2>
          <div className="mt-5 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.slug} product={item} />
            ))}
          </div>
        </section>
      )}

      <BuyBar slug={product.slug} price={product.price} inStock={product.inStock} />
    </div>
  );
}
