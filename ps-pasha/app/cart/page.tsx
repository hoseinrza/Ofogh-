'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '@/components/cart-provider';
import { getProduct } from '@/lib/products';
import { toman } from '@/lib/format';

export default function CartPage() {
  const { lines, setQty, remove, clear, count } = useCart();
  const [ordered, setOrdered] = useState(false);

  const items = lines
    .map((line) => ({ line, product: getProduct(line.slug) }))
    .filter((item): item is { line: typeof lines[number]; product: NonNullable<ReturnType<typeof getProduct>> } =>
      Boolean(item.product),
    );

  const total = items.reduce((sum, item) => sum + item.product.price * item.line.qty, 0);

  return (
    <div className="container-page max-w-5xl py-12">
      <h1 className="text-3xl font-black">سبد خرید</h1>
      <p className="mt-2 text-sm text-zinc-500">
        {count > 0 ? `${count.toLocaleString('fa-IR')} کالا در سبد شما` : 'سبد خرید شما خالی است.'}
      </p>

      {items.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-line bg-panel p-12 text-center">
          <ShoppingBag className="mx-auto size-10 text-zinc-600" />
          <p className="mt-4 text-sm text-zinc-400">هنوز محصولی به سبد اضافه نکرده‌اید.</p>
          <Link href="/products" className="btn btn-primary mt-6">رفتن به فروشگاه</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
          <ul className="space-y-4">
            {items.map(({ line, product }) => (
              <li key={line.slug} className="flex gap-4 rounded-2xl border border-line bg-panel p-4">
                <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-surface">
                  <Image src={product.image} alt={product.name} fill sizes="96px" className="object-cover" />
                </div>

                <div className="flex flex-1 flex-col">
                  <Link href={`/products/${product.slug}`} className="text-sm font-bold leading-6 hover:text-brand-soft">
                    {product.name}
                  </Link>
                  <span className="mt-1 text-xs font-semibold text-zinc-400">{toman(product.price)}</span>

                  <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                    <div className="flex items-center gap-1 rounded-xl border border-line">
                      <button
                        type="button"
                        onClick={() => setQty(product.slug, line.qty - 1)}
                        className="grid size-8 place-items-center text-zinc-400 hover:text-ink"
                        aria-label="کاهش تعداد"
                      >
                        <Minus className="size-4" />
                      </button>
                      <span className="w-7 text-center text-sm font-bold">{line.qty.toLocaleString('fa-IR')}</span>
                      <button
                        type="button"
                        onClick={() => setQty(product.slug, line.qty + 1)}
                        className="grid size-8 place-items-center text-zinc-400 hover:text-ink"
                        aria-label="افزایش تعداد"
                      >
                        <Plus className="size-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => remove(product.slug)}
                      className="flex items-center gap-1.5 text-xs text-zinc-500 transition hover:text-red-400"
                    >
                      <Trash2 className="size-4" />
                      حذف
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside className="h-fit rounded-2xl border border-line bg-panel p-5">
            <h2 className="text-sm font-bold">خلاصه سفارش</h2>
            <div className="mt-4 flex items-center justify-between text-sm text-zinc-400">
              <span>جمع کالاها</span>
              <span>{toman(total)}</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-sm text-zinc-400">
              <span>هزینه ارسال</span>
              <span>در زمان تحویل</span>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-sm font-extrabold text-ink">
              <span>مبلغ قابل پرداخت</span>
              <span>{toman(total)}</span>
            </div>

            <button
              type="button"
              onClick={() => setOrdered(true)}
              className="btn btn-primary mt-5 w-full"
            >
              ثبت سفارش
            </button>

            {ordered && (
              <p className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-center text-xs text-ok">
                سفارش ثبت شد. برای هماهنگی پرداخت با شما تماس می‌گیریم.
              </p>
            )}

            <button type="button" onClick={clear} className="mt-3 w-full text-center text-xs text-zinc-500 hover:text-red-400">
              پاک کردن سبد
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
