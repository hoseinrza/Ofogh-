import Image from 'next/image';
import Link from 'next/link';
import { Star } from 'lucide-react';
import { categoryName, type Product } from '@/lib/products';
import { fa, toman } from '@/lib/format';
import { imageSrc } from '@/lib/image';
import AddToCart from './add-to-cart';

export default function ProductCard({ product }: { product: Product }) {
  const discount =
    product.oldPrice && product.oldPrice > product.price
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : 0;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-panel transition duration-300 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lg hover:shadow-black/5">
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-surface"
      >
        <Image
          src={imageSrc(product.image)}
          alt={product.name}
          fill
          unoptimized
          sizes="(min-width: 1280px) 300px, (min-width: 1024px) 260px, (min-width: 640px) 45vw, 50vw"
          className="object-contain p-2 transition duration-500 group-hover:scale-[1.03] sm:p-3"
        />

        <span className="absolute top-2.5 right-2.5 flex flex-col items-end gap-1">
          {discount > 0 && (
            <span className="rounded-full bg-brand px-2 py-1 text-[11px] font-bold text-white">
              {fa(discount)}٪
            </span>
          )}
          {product.badge && (
            <span className="rounded-full bg-ink px-2 py-1 text-[11px] font-bold text-white">{product.badge}</span>
          )}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-3 sm:p-3.5">
        <span className="text-[11px] font-medium text-zinc-500">
          {product.categoryName || categoryName(product.category)}
        </span>

        <Link
          href={`/products/${product.slug}`}
          className="mt-1 line-clamp-2 min-h-10 text-[13px] font-bold leading-5 hover:text-brand sm:min-h-11 sm:text-sm sm:leading-6"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex items-center gap-1 text-xs text-zinc-500">
          <Star className="size-3.5 fill-amber-400 text-amber-400" />
          <span>{fa(product.rating)}</span>
          <span className="text-zinc-600">·</span>
          <span>{fa(product.reviews)} نظر</span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="min-w-0">
            {product.oldPrice && (
              <div className="text-[11px] text-zinc-500 line-through">{toman(product.oldPrice)}</div>
            )}
            <div className="truncate text-sm font-extrabold text-ink">{toman(product.price)}</div>
          </div>
          <AddToCart slug={product.slug} />
        </div>
      </div>
    </article>
  );
}
