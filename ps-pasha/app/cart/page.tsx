'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '@/components/cart-provider';
import { api, type ApiProduct } from '@/lib/api';
import { toProduct } from '@/lib/store';
import type { Product } from '@/lib/products';
import { fa, toman } from '@/lib/format';

type Settings = { freeShippingFrom?: number; shippingCost?: number };

export default function CartPage() {
  const { lines, setQty, remove, clear, count } = useCart();

  const [catalog, setCatalog] = useState<Product[]>([]);
  const [settings, setSettings] = useState<Settings>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    Promise.all([
      api<{ data: ApiProduct[] }>('/api/products'),
      api<{ data: Settings }>('/api/settings'),
    ])
      .then(([products, config]) => {
        if (!active) return;
        setCatalog(products.data.map(toProduct));
        setSettings(config.data ?? {});
      })
      .catch(() => {
        if (active) setError('فروشگاه در دسترس نیست. اتصال بک‌اند را بررسی کنید.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const items = lines
    .map((line) => ({ line, product: catalog.find((item) => item.slug === line.slug) }))
    .filter((item): item is { line: (typeof lines)[number]; product: Product } => Boolean(item.product));

  const total = items.reduce((sum, item) => sum + item.product.price * item.line.qty, 0);
  const freeFrom = settings.freeShippingFrom ?? 50_000_000;
  const shippingCost = settings.shippingCost ?? 45_000;
  const shipping = items.length === 0 || total >= freeFrom ? 0 : shippingCost;
  const payable = total + shipping;
  const shortages = items.filter(({ line, product }) => (product.stock ?? 0) < line.qty);

  return (
    <div className="container-page max-w-5xl py-6 sm:py-12">
      <h1 className="text-2xl font-black sm:text-3xl">سبد خرید</h1>
      <p className="mt-2 text-sm text-zinc-500">
        {count > 0 ? `${count.toLocaleString('fa-IR')} کالا در سبد شما` : 'سبد خرید شما خالی است.'}
      </p>

      {error && (
        <p className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">{error}</p>
      )}

      {loading ? (
        <p className="mt-10 text-sm text-zinc-500">در حال بارگذاری سبد...</p>
      ) : items.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-line bg-panel p-12 text-center">
          <ShoppingBag className="mx-auto size-10 text-zinc-600" />
          <p className="mt-4 text-sm text-zinc-400">
            {count > 0 ? 'کالاهای سبد دیگر در فروشگاه موجود نیستند.' : 'هنوز محصولی به سبد اضافه نکرده‌اید.'}
          </p>
          <Link href="/products" className="btn btn-primary mt-6">رفتن به فروشگاه</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
          <ul className="space-y-4">
            {items.map(({ line, product }) => (
              <li key={line.slug} className="flex gap-3 rounded-2xl border border-line bg-panel p-3 sm:gap-4 sm:p-4">
                <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-surface sm:size-24">
                  <Image src={product.image} alt={product.name} fill sizes="96px" className="object-contain p-1" />
                </div>

                <div className="flex min-w-0 flex-1 flex-col">
                  <Link href={`/products/${product.slug}`} className="line-clamp-2 text-[13px] font-bold leading-5 hover:text-brand sm:text-sm sm:leading-6">
                    {product.name}
                  </Link>
                  <span className="mt-1 text-xs font-semibold text-zinc-400">{toman(product.price)}</span>
                  {(product.stock ?? 0) < line.qty && (
                    <span className="mt-1 text-[11px] font-bold text-brand">
                      {(product.stock ?? 0) <= 0 ? 'این کالا ناموجود است' : `فقط ${fa(product.stock ?? 0)} عدد موجود است`}
                    </span>
                  )}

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
                        disabled={line.qty >= Math.min(10, product.stock ?? 10)}
                        className="grid size-8 place-items-center text-zinc-400 hover:text-ink disabled:opacity-30"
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
              <span>{shipping === 0 ? 'رایگان' : toman(shipping)}</span>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-sm font-extrabold text-ink">
              <span>مبلغ قابل پرداخت</span>
              <span>{toman(payable)}</span>
            </div>

            {shortages.length > 0 ? (
              <div className="mt-5 rounded-xl border border-brand/25 bg-brand/5 px-3 py-2.5 text-[11px] leading-6 text-brand">
                {shortages.length.toLocaleString('fa-IR')} کالا در سبد ناموجود یا بیشتر از موجودی انبار است. تعداد را کم کن یا کالا را
                حذف کن.
              </div>
            ) : (
              <Link href="/checkout" className="btn btn-primary mt-5 w-full">
                ادامه به پرداخت
              </Link>
            )}

            <p className="mt-3 text-center text-[11px] leading-5 text-zinc-500">
              {total >= freeFrom ? 'ارسال این سفارش رایگان است.' : `خرید بالای ${toman(freeFrom)} ارسال رایگان دارد.`}
            </p>

            <button type="button" onClick={clear} className="mt-3 w-full text-center text-xs text-zinc-500 hover:text-red-400">
              پاک کردن سبد
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
