'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ChevronLeft,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useCart } from './cart-provider';
import { useCartData } from './use-cart-data';
import { useCoupon } from './use-coupon';
import { fa, toman } from '@/lib/format';
import { imageSrc } from '@/lib/image';
import { categoryName } from '@/lib/products';

/** Mounts the drawer lazily on first open and keeps it around so it can animate out. */
export default function CartDrawer() {
  const { open } = useCart();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (open) setMounted(true);
  }, [open]);

  if (!mounted) return null;
  return <CartDrawerPanel />;
}

function CartDrawerPanel() {
  const { open, closeCart, setQty, remove, clear, count: cartCount } = useCart();
  const { loading, error, items, subtotal, savings, count, shortages, missingSlugs, freeFrom, shippingCost } =
    useCartData();
  const coupon = useCoupon(subtotal);
  const pathname = usePathname();

  const panelRef = useRef<HTMLDivElement>(null);
  const lastPath = useRef(pathname);
  const restoreFocus = useRef<HTMLElement | null>(null);

  // Close when the visitor navigates to another page from inside the drawer.
  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    closeCart();
  }, [pathname, closeCart]);

  // Escape closes, body scroll is locked and focus moves into the panel while open.
  useEffect(() => {
    if (!open) return;

    restoreFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', onKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus({ preventScroll: true });

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (restoreFocus.current?.isConnected) restoreFocus.current.focus({ preventScroll: true });
    };
  }, [open, closeCart]);

  const freeShipping = items.length > 0 && subtotal >= freeFrom;
  const shipping = items.length === 0 || freeShipping ? 0 : shippingCost;
  const discount = Math.min(coupon.discount, subtotal);
  const payable = Math.max(0, subtotal - discount + shipping);
  const remainingForFree = Math.max(0, freeFrom - subtotal);
  const freeProgress = freeFrom > 0 ? Math.min(100, Math.round((subtotal / freeFrom) * 100)) : 100;

  return (
    <>
      <div
        aria-hidden
        onClick={closeCart}
        className={`fixed inset-0 z-[55] bg-black/55 backdrop-blur-[2px] transition-opacity duration-300 ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="سبد خرید"
        aria-hidden={!open}
        data-open={open ? 'true' : 'false'}
        tabIndex={-1}
        className="cart-drawer-panel fixed bottom-0 left-0 right-0 top-auto z-[60] flex max-h-[88vh] flex-col overflow-hidden rounded-t-3xl border-t border-line bg-panel shadow-[0_-24px_60px_-24px_rgba(16,18,24,0.55)] outline-none sm:bottom-0 sm:left-0 sm:right-auto sm:top-0 sm:max-h-none sm:w-[400px] sm:max-w-[92vw] sm:rounded-none sm:border-r sm:border-t-0 sm:shadow-[24px_0_60px_-28px_rgba(16,18,24,0.5)]"
      >
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-4 py-3.5 sm:px-5">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-brand/10 text-brand">
              <ShoppingBag className="size-4" />
            </span>
            <div>
              <h2 className="text-sm font-black text-ink">سبد خرید</h2>
              <p className="text-[10.5px] font-bold text-zinc-500">
                {items.length > 0
                  ? `${fa(count)} کالا در سبد شما`
                  : cartCount > 0
                    ? 'در حال بررسی کالاهای سبد…'
                    : 'سبد خرید شما خالی است'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="بستن سبد خرید"
            className="grid size-9 place-items-center rounded-xl border border-line bg-panel text-zinc-400 transition hover:border-brand/50 hover:text-brand"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 sm:px-5">
          {loading ? (
            <div className="space-y-4 py-4">
              {[0, 1].map((row) => (
                <div key={row} className="flex animate-pulse gap-3">
                  <div className="size-20 shrink-0 rounded-xl bg-surface" />
                  <div className="flex-1 space-y-2.5 py-1">
                    <div className="h-3 w-3/4 rounded-full bg-surface" />
                    <div className="h-3 w-1/2 rounded-full bg-surface" />
                    <div className="h-7 w-24 rounded-xl bg-surface" />
                  </div>
                </div>
              ))}
            </div>
          ) : error && items.length === 0 ? (
            <div className="flex flex-col items-center px-4 py-12 text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-red-500/10 text-red-500">
                <AlertCircle className="size-7" />
              </span>
              <p className="mt-3 text-sm font-black text-ink">سبد خرید بارگذاری نشد</p>
              <p className="mt-1.5 max-w-[250px] text-[11.5px] leading-6 text-zinc-500">
                ارتباط با فروشگاه برقرار نشد. اتصال خود را بررسی کنید و دوباره تلاش کنید.
              </p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="btn btn-ghost mt-4 rounded-xl px-4 py-2 text-xs"
              >
                تلاش دوباره
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center px-4 py-12 text-center">
              <span className="grid size-16 place-items-center rounded-2xl bg-brand/10 text-brand">
                <ShoppingBag className="size-8" />
              </span>
              <p className="mt-4 text-sm font-black text-ink">
                {cartCount > 0 ? 'کالاهای سبد دیگر در فروشگاه موجود نیستند' : 'سبد خرید شما خالی است'}
              </p>
              <p className="mt-1.5 max-w-[260px] text-[11.5px] leading-6 text-zinc-500">
                از فروشگاه پی‌اس پاشا کنسول، دسته بازی و بازی مورد علاقه‌تان را پیدا کنید.
              </p>
              <Link href="/products" onClick={closeCart} className="btn btn-primary mt-5 rounded-xl px-5 py-2.5 text-xs">
                رفتن به فروشگاه
                <ChevronLeft className="size-4" />
              </Link>
              {cartCount > 0 && (
                <button
                  type="button"
                  onClick={clear}
                  className="mt-3 text-[11px] font-bold text-zinc-500 transition hover:text-red-500"
                >
                  پاک کردن سبد
                </button>
              )}
            </div>
          ) : (
            <>
              {missingSlugs.length > 0 && (
                <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-warn/30 bg-warn/[0.07] px-3 py-2 text-[10.5px] leading-5 text-warn">
                  <span className="flex items-start gap-1.5">
                    <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                    {fa(missingSlugs.length)} کالا دیگر در فروشگاه موجود نیست.
                  </span>
                  <button
                    type="button"
                    onClick={() => missingSlugs.forEach(remove)}
                    className="shrink-0 rounded-lg bg-warn/15 px-2 py-0.5 text-[10px] font-bold transition hover:bg-warn/25"
                  >
                    حذف از سبد
                  </button>
                </div>
              )}

              <ul className="divide-y divide-line">
                {items.map(({ line, product }) => {
                  const lineTotal = product.price * line.qty;
                  const stock = product.stock ?? 0;
                  const maxQty = Math.min(10, stock > 0 ? stock : 10);
                  const shortage = stock < line.qty;

                  return (
                    <li key={line.slug} className="flex gap-3 py-3.5">
                      <Link
                        href={`/products/${product.slug}`}
                        onClick={closeCart}
                        className="relative size-20 shrink-0 overflow-hidden rounded-xl border border-line bg-surface"
                      >
                        <Image
                          src={imageSrc(product.image)}
                          alt={product.name}
                          fill
                          unoptimized
                          sizes="80px"
                          className="object-contain p-1.5"
                        />
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="block truncate text-[10px] font-bold text-zinc-500">
                              {product.categoryName || categoryName(product.category)}
                            </span>
                            <Link
                              href={`/products/${product.slug}`}
                              onClick={closeCart}
                              className="mt-0.5 line-clamp-2 text-[12.5px] font-bold leading-5 text-ink transition hover:text-brand"
                            >
                              {product.name}
                            </Link>
                          </div>
                          <button
                            type="button"
                            onClick={() => remove(product.slug)}
                            aria-label={`حذف ${product.name} از سبد`}
                            title="حذف از سبد"
                            className="grid size-8 shrink-0 place-items-center rounded-lg text-zinc-500 transition hover:bg-red-500/10 hover:text-red-500"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>

                        {shortage && (
                          <span className="mt-1 inline-flex w-fit items-center gap-1 rounded-md bg-brand/10 px-1.5 py-0.5 text-[10px] font-bold text-brand">
                            <AlertCircle className="size-3" />
                            {stock <= 0 ? 'این کالا ناموجود است' : `فقط ${fa(stock)} عدد موجود است`}
                          </span>
                        )}

                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="text-[12.5px] font-black text-ink">{toman(product.price)}</span>
                          {product.oldPrice && product.oldPrice > product.price && (
                            <span className="text-[10.5px] text-zinc-500 line-through">{toman(product.oldPrice)}</span>
                          )}
                        </div>

                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center rounded-xl border border-line bg-night p-0.5">
                            <button
                              type="button"
                              onClick={() => setQty(product.slug, line.qty - 1)}
                              disabled={line.qty <= 1}
                              aria-label="کاهش تعداد"
                              title="کاهش تعداد"
                              className="grid size-7 place-items-center rounded-lg text-zinc-400 transition hover:bg-surface hover:text-brand disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              <Minus className="size-3.5" />
                            </button>
                            <span className="w-7 text-center text-[12.5px] font-black tabular-nums text-ink" aria-live="polite">
                              {fa(line.qty)}
                            </span>
                            <button
                              type="button"
                              onClick={() => setQty(product.slug, line.qty + 1)}
                              disabled={line.qty >= maxQty}
                              aria-label="افزایش تعداد"
                              title="افزایش تعداد"
                              className="grid size-7 place-items-center rounded-lg text-zinc-400 transition hover:bg-surface hover:text-brand disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              <Plus className="size-3.5" />
                            </button>
                          </div>

                          <span className="flex flex-col items-end leading-tight">
                            <span className="text-[10px] text-zinc-500">جمع جزء</span>
                            <span className="text-[12.5px] font-black text-ink">{toman(lineTotal)}</span>
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>

        {!loading && items.length > 0 && (
          <div className="shrink-0 border-t border-line bg-panel px-4 pb-[calc(0.85rem+env(safe-area-inset-bottom))] pt-3.5 sm:px-5">
            {freeFrom > 0 && (
              <div className="mb-3">
                {remainingForFree > 0 ? (
                  <p className="text-[11px] leading-5 text-zinc-500">
                    با <b className="font-black text-ink">{toman(remainingForFree)}</b> خرید بیشتر، ارسال{' '}
                    <b className="text-brand">رایگان</b> می‌شود.
                  </p>
                ) : (
                  <p className="text-[11px] font-bold leading-5 text-ok">ارسال رایگان برای این سفارش فعال شد.</p>
                )}
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface">
                  <div
                    className="h-full rounded-full bg-[linear-gradient(90deg,#c5161c,#ff6b70)] transition-[width] duration-500"
                    style={{ width: `${freeProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5 text-[11.5px]">
              <div className="flex items-center justify-between gap-2 text-zinc-500">
                <span>جمع کالاها ({fa(count)} کالا)</span>
                <span className="font-bold text-zinc-300">{toman(subtotal)}</span>
              </div>
              {savings > 0 && (
                <div className="flex items-center justify-between gap-2 text-zinc-500">
                  <span>سود شما از تخفیف محصولات</span>
                  <span className="font-bold text-ok">{toman(savings)}</span>
                </div>
              )}
              {discount > 0 && (
                <div className="flex items-center justify-between gap-2 text-zinc-500">
                  <span className="truncate">
                    کد تخفیف{coupon.coupon?.label ? ` (${coupon.coupon.label})` : ''}
                  </span>
                  <span className="shrink-0 font-bold text-ok">{toman(discount)}</span>
                </div>
              )}
              <div className="flex items-center justify-between gap-2 text-zinc-500">
                <span>هزینه ارسال</span>
                {shipping === 0 ? (
                  <span className="font-bold text-ok">رایگان</span>
                ) : (
                  <span className="font-bold text-zinc-300">{toman(shipping)}</span>
                )}
              </div>
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-dashed border-line pt-2.5">
              <span className="text-xs font-extrabold text-ink">مبلغ قابل پرداخت</span>
              <span className="text-base font-black text-ink">{toman(payable)}</span>
            </div>

            {shortages.length > 0 ? (
              <div className="mt-3 rounded-xl border border-brand/25 bg-brand/5 px-3 py-2 text-[10.5px] leading-5 text-brand">
                برای ادامه، تعداد کالاهای ناموجود را اصلاح کنید یا آن‌ها را حذف کنید.
              </div>
            ) : (
              <Link href="/checkout" onClick={closeCart} className="btn btn-primary mt-3 w-full rounded-xl py-3 text-sm">
                ادامه به پرداخت
                <ChevronLeft className="size-4" />
              </Link>
            )}

            <Link href="/cart" onClick={closeCart} className="btn btn-ghost mt-2 w-full rounded-xl py-2.5 text-xs">
              مشاهده سبد خرید
            </Link>

            <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[10px] font-bold text-zinc-500">
              <ShieldCheck className="size-3.5 text-ok" />
              پرداخت امن از درگاه بانکی
            </p>
          </div>
        )}
      </div>
    </>
  );
}
