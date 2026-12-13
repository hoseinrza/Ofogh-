import Image from 'next/image';
import Link from 'next/link';
import { Star } from 'lucide-react';
import { categoryName, type Product } from '@/lib/products';
import { fa, toman } from '@/lib/format';
import AddToCart from './add-to-cart';

export default function ProductCard({ product }: { product: Product }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-panel transition duration-300 hover:-translate-y-1 hover:border-brand/50">
      <Link href={`/products/${product.slug}`} className="relative block aspect-square overflow-hidden bg-surface">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 300px, 50vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        {product.badge && (
          <span className="absolute top-3 right-3 rounded-full bg-brand px-2.5 py-1 text-[11px] font-bold text-white">
            {product.badge}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <span className="text-[11px] font-medium text-zinc-500">{categoryName(product.category)}</span>
        <Link href={`/products/${product.slug}`} className="mt-1 line-clamp-2 text-sm font-bold leading-6 hover:text-brand-soft">
          {product.name}
        </Link>

        <div className="mt-2 flex items-center gap-1 text-xs text-zinc-400">
          <Star className="size-3.5 fill-amber-400 text-amber-400" />
          <span>{fa(product.rating)}</span>
          <span className="text-zinc-600">·</span>
          <span>{fa(product.reviews)} نظر</span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            {product.oldPrice && <div className="text-xs text-zinc-500 line-through">{toman(product.oldPrice)}</div>}
            <div className="text-sm font-extrabold text-ink">{toman(product.price)}</div>
          </div>
          <AddToCart slug={product.slug} />
        </div>
      </div>
    </article>
  );
}
