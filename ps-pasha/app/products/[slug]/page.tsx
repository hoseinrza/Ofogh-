import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BadgeCheck, ShieldCheck, Star, Truck } from 'lucide-react';
import AddToCart from '@/components/add-to-cart';
import ProductCard from '@/components/product-card';
import { categoryName, getProduct, products } from '@/lib/products';
import { fa, toman } from '@/lib/format';

type Props = { params: Promise<{ slug: string }> };

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const related = products.filter((item) => item.category === product.category && item.slug !== slug).slice(0, 3);

  return (
    <div className="container-page py-12">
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
        <div className="relative aspect-square overflow-hidden rounded-[2rem] border border-line bg-panel">
          <Image src={product.image} alt={product.name} fill priority sizes="(min-width: 1024px) 600px, 100vw" className="object-cover" />
          {product.badge && (
            <span className="absolute top-5 right-5 rounded-full bg-brand px-3 py-1.5 text-xs font-bold text-white">
              {product.badge}
            </span>
          )}
        </div>

        <div>
          <span className="text-xs font-medium text-zinc-500">{categoryName(product.category)}</span>
          <h1 className="mt-2 text-2xl font-black leading-9 sm:text-3xl">{product.name}</h1>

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
              <AddToCart slug={product.slug} full />
            </div>

            <p className="mt-3 text-center text-xs text-zinc-500">
              {product.inStock ? 'موجود در انبار · ارسال از تهران' : 'ناموجود'}
            </p>
          </div>

          <ul className="mt-5 space-y-3 text-sm text-zinc-400">
            <li className="flex items-center gap-2"><BadgeCheck className="size-4 text-brand-soft" /> پلمپ و اورجینال با ضمانت اصالت</li>
            <li className="flex items-center gap-2"><ShieldCheck className="size-4 text-brand-soft" /> گارانتی معتبر پی‌اس پاشا</li>
            <li className="flex items-center gap-2"><Truck className="size-4 text-brand-soft" /> ارسال سریع به سراسر ایران</li>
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
        <section className="mt-16">
          <h2 className="text-xl font-black">محصولات مشابه</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProductCard key={item.slug} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
