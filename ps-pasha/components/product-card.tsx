import Image from 'next/image';
import Link from 'next/link';
import { categoryName, type Product } from '@/lib/products';
import { fa, toman } from '@/lib/format';
import { imageSrc } from '@/lib/image';
import AddToCart from './add-to-cart';

export default function ProductCard({ product }: { product: Product }) {
  const discount =
    product.oldPrice && product.oldPrice > product.price
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : 0;
  const priced = product.price > 0;
  const available = product.inStock;

  return (
    <article className="group flex h-full min-w-0 flex-col">
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-square w-full overflow-hidden rounded-xl border border-line bg-surface"
      >
        <Image
          src={imageSrc(product.image)}
          alt={product.name}
          fill
          unoptimized
          sizes="(min-width: 1280px) 260px, (min-width: 1024px) 230px, (min-width: 640px) 45vw, 60vw"
          className={`object-contain p-2 transition duration-500 group-hover:scale-[1.04] ${
            available ? '' : 'opacity-40'
          }`}
        />

        <span className="absolute top-2 right-2 flex flex-col items-end gap-1">
          {!available && (
            <span className="rounded-md bg-zinc-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
              ناموجود
            </span>
          )}
          {discount > 0 && (
            <span className="rounded-md bg-sale px-1.5 py-0.5 text-[10px] font-bold text-white">
              {fa(discount)}٪
            </span>
          )}
          {product.badge && (
            <span className="rounded-md bg-ink px-1.5 py-0.5 text-[10px] font-bold text-white">
              {product.badge}
            </span>
          )}
        </span>
      </Link>

      <Link
        href={`/products/${product.slug}`}
        dir="auto"
        className="mt-2 line-clamp-2 min-h-10 min-w-0 break-words text-[12px] font-bold leading-5 text-zinc-300 transition hover:text-brand"
      >
        {product.name}
      </Link>

      <span className="mt-0.5 truncate text-[10px] text-zinc-600">
        {product.categoryName || categoryName(product.category)}
      </span>

      <div className="mt-auto pt-2">
        {priced && product.oldPrice && (
          <div className="text-[10px] text-zinc-600 line-through">{toman(product.oldPrice)}</div>
        )}

        <div
          className={`mt-1 flex items-stretch overflow-hidden rounded-lg ${
            available && priced
              ? 'bg-brand text-white shadow-[0_8px_18px_-12px_rgba(197,22,28,0.95)]'
              : 'bg-surface text-zinc-500'
          }`}
        >
          <Link
            href={`/products/${product.slug}`}
            className={`flex min-w-0 flex-1 items-center justify-center px-2 py-2 text-[11px] font-extrabold transition ${
              available && priced ? 'hover:bg-brand-soft' : 'hover:text-brand'
            }`}
          >
            <span className="truncate">
              {!available ? 'ناموجود' : priced ? toman(product.price) : 'استعلام قیمت'}
            </span>
          </Link>
          {available && priced && <AddToCart slug={product.slug} variant="pill" />}
        </div>
      </div>
    </article>
  );
}
