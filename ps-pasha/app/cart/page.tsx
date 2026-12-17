'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import {
  AlertCircle,
  BadgeCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react';
import { useCart } from '@/components/cart-provider';
import { useCartData } from '@/components/use-cart-data';
import { useCoupon } from '@/components/use-coupon';
import CouponField from '@/components/coupon-field';
import OrderTotals from '@/components/order-totals';
import StepIndicator from '@/components/step-indicator';
import { fa, toman } from '@/lib/format';
import { imageSrc } from '@/lib/image';
import { categoryName } from '@/lib/products';

const STEPS = ['سبد خرید', 'اطلاعات و ارسال', 'پرداخت'];

export default function CartPage() {
  const { setQty, remove, clear, count: cartCount } = useCart();
  const { loading, error, items, subtotal, savings, count, shortages, missingSlugs, freeFrom, shippingCost } =
    useCartData();
  const coupon = useCoupon(subtotal);

  const [summaryOpen, setSummaryOpen] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const freeShipping = items.length > 0 && subtotal >= freeFrom;
  const shipping = items.length === 0 || freeShipping ? 0 : shippingCost;
  const discount = Math.min(coupon.discount, subtotal);
  const payable = Math.max(0, subtotal - discount + shipping);
  const remainingForFree = Math.max(0, freeFrom - subtotal);
  const freeProgress = freeFrom > 0 ? Math.min(100, Math.round((subtotal / freeFrom) * 100)) : 100;

  function handleClear() {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    clear();
    coupon.remove();
    setConfirmClear(false);
  }

  const summary = (
    <>
      <CouponField
        coupon={coupon.coupon}
        discount={coupon.discount}
        busy={coupon.busy}
        error={coupon.error}
        onApply={coupon.apply}
        onRemove={coupon.remove}
      />
      <div className="mt-4 border-t border-line pt-4">
        <OrderTotals
          subtotal={subtotal}
          savings={savings}
          discount={discount}
          couponLabel={coupon.coupon?.label}
          shipping={shipping}
          total={payable}
        />
      </div>
    </>
  );

  return (
    <div className="container-page max-w-6xl py-4 pb-40 sm:py-8 lg:pb-16">
      <nav className="flex items-center gap-1.5 text-[11px] text-zinc-500" aria-label="مسیر صفحه">
        <Link href="/" className="transition hover:text-brand">خانه</Link>
        <ChevronLeft className="size-3" />
        <span className="text-zinc-300">سبد خرید</span>
      </nav>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black sm:text-3xl">سبد خرید</h1>
          <p className="mt-1.5 text-xs text-zinc-500 sm:text-sm">
            {items.length > 0
              ? `${fa(count)} کالا در سبد خرید شما`
              : cartCount > 0
                ? 'در حال بررسی کالاهای سبد…'
                : 'سبد خرید شما خالی است.'}
          </p>
        </div>
        <Link href="/products" className="btn btn-ghost hidden rounded-xl px-4 py-2.5 sm:inline-flex">
          <ShoppingBag className="size-4" />
          ادامه خرید
        </Link>
      </div>

      <div className="card-block mt-4 p-3.5 sm:mt-5 sm:p-4">
        <StepIndicator steps={STEPS} current={1} />
      </div>

      {error && (
        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-xs leading-6 text-red-500">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_350px]">
          <div className="space-y-3">
            {[0, 1, 2].map((item) => (
              <div key={item} className="card-block flex animate-pulse gap-4 p-4">
                <div className="size-24 shrink-0 rounded-xl bg-surface sm:size-28" />
                <div className="flex-1 space-y-3 py-1">
                  <div className="h-3 w-2/3 rounded-full bg-surface" />
                  <div className="h-3 w-1/3 rounded-full bg-surface" />
                  <div className="h-8 w-1/2 rounded-xl bg-surface" />
                </div>
              </div>
            ))}
          </div>
          <div className="card-block hidden h-80 animate-pulse lg:block" />
        </div>
      ) : error && items.length === 0 ? (
        <div className="card-block mt-5 flex flex-col items-center px-6 py-14 text-center">
          <span className="grid size-16 place-items-center rounded-2xl bg-red-500/10 text-red-500">
            <AlertCircle className="size-8" />
          </span>
          <h2 className="mt-4 text-base font-black">سبد خرید بارگذاری نشد</h2>
          <p className="mt-2 max-w-sm text-xs leading-6 text-zinc-500">
            ارتباط با فروشگاه برقرار نشد. اتصال خود را بررسی کنید و دوباره تلاش کنید.
          </p>
          <button type="button" onClick={() => window.location.reload()} className="btn btn-ghost mt-5 rounded-xl px-5 py-2.5">
            تلاش دوباره
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="card-block mt-5 flex flex-col items-center px-6 py-14 text-center">
          <span className="relative grid size-20 place-items-center rounded-3xl bg-brand/10 text-brand">
            <ShoppingBag className="size-9" />
            <span className="absolute -left-2 -top-2 grid size-6 place-items-center rounded-full bg-brand text-[10px] font-black text-white">۰</span>
          </span>
          <h2 className="mt-5 text-base font-black sm:text-lg">
            {cartCount > 0 ? 'کالاهای سبد دیگر در فروشگاه موجود نیستند' : 'سبد خرید شما خالی است'}
          </h2>
          <p className="mt-2 max-w-sm text-xs leading-6 text-zinc-500">
            {cartCount > 0
              ? 'کالاهای قبلی از فروشگاه حذف شده‌اند. می‌توانید از فروشگاه محصولات جدید انتخاب کنید.'
              : 'هنوز محصولی به سبد اضافه نکرده‌اید. از فروشگاه پی‌اس پاشا کنسول، دسته بازی و بازی مورد علاقه‌تان را پیدا کنید.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link href="/products" className="btn btn-primary rounded-xl px-5 py-3">
              رفتن به فروشگاه
              <ChevronLeft className="size-4" />
            </Link>
            {cartCount > 0 && (
              <button
                type="button"
                onClick={handleClear}
                className="btn btn-ghost rounded-xl px-5 py-3 text-zinc-500"
              >
                پاک کردن سبد
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_350px]">
          <div className="min-w-0 space-y-3">
            {freeFrom > 0 && (
              <div className="card-block p-3.5 sm:p-4">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                    <Truck className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    {remainingForFree > 0 ? (
                      <p className="text-[12px] leading-6 text-zinc-400 sm:text-[13px]">
                        با <b className="font-black text-ink">{toman(remainingForFree)}</b> خرید بیشتر، ارسال این سفارش{' '}
                        <b className="text-brand">رایگان</b> می‌شود.
                      </p>
                    ) : (
                      <p className="text-[12px] leading-6 text-zinc-400 sm:text-[13px]">
                        <b className="text-ok">ارسال رایگان</b> برای این سفارش فعال شد؛ هزینه‌ای بابت ارسال پرداخت نمی‌کنید.
                      </p>
                    )}
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface">
                        <div
                          className="h-full rounded-full bg-[linear-gradient(90deg,#c5161c,#ff6b70)] transition-[width] duration-700"
                          style={{ width: `${freeProgress}%` }}
                        />
                      </div>
                      <span className="shrink-0 text-[10px] font-bold text-zinc-500">{fa(freeProgress)}٪</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {shortages.length > 0 && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-brand/25 bg-brand/5 px-3.5 py-3 text-[11.5px] leading-6 text-brand">
                <AlertCircle className="mt-1 size-4 shrink-0" />
                <span>
                  {fa(shortages.length)} کالا در سبد ناموجود یا بیشتر از موجودی انبار است. تعداد را کم کنید یا کالا را حذف
                  کنید.
                </span>
              </div>
            )}

            {missingSlugs.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-warn/30 bg-warn/[0.07] px-3.5 py-3 text-[11.5px] leading-6 text-warn">
                <span className="flex items-start gap-2">
                  <AlertCircle className="mt-1 size-4 shrink-0" />
                  {fa(missingSlugs.length)} کالا از سبد شما دیگر در فروشگاه موجود نیست و از محاسبه حذف شد.
                </span>
                <button
                  type="button"
                  onClick={() => missingSlugs.forEach(remove)}
                  className="rounded-lg bg-warn/15 px-2.5 py-1 text-[11px] font-bold transition hover:bg-warn/25"
                >
                  حذف از سبد
                </button>
              </div>
            )}

            <ul className="space-y-3">
              {items.map(({ line, product }) => {
                const lineTotal = product.price * line.qty;
                const stock = product.stock ?? 0;
                const maxQty = Math.min(10, stock > 0 ? stock : 10);
                const shortage = stock < line.qty;
                const discountPercent =
                  product.oldPrice && product.oldPrice > product.price
                    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
                    : 0;

                return (
                  <li key={line.slug} className="card-block p-3 sm:p-4">
                    <div className="flex gap-3 sm:gap-4">
                      <Link
                        href={`/products/${product.slug}`}
                        className="group relative size-24 shrink-0 overflow-hidden rounded-xl border border-line bg-surface sm:size-28"
                      >
                        <Image
                          src={imageSrc(product.image)}
                          alt={product.name}
                          fill
                          unoptimized
                          sizes="112px"
                          className="object-contain p-2 transition duration-500 group-hover:scale-105"
                        />
                        {discountPercent > 0 && (
                          <span className="absolute right-1.5 top-1.5 rounded-md bg-sale px-1.5 py-0.5 text-[10px] font-bold text-white">
                            {fa(discountPercent)}٪
                          </span>
                        )}
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="block truncate text-[10px] font-bold text-zinc-500">
                              {product.categoryName || categoryName(product.category)}
                            </span>
                            <Link
                              href={`/products/${product.slug}`}
                              className="mt-0.5 line-clamp-2 text-[13px] font-bold leading-6 text-ink transition hover:text-brand sm:text-sm"
                            >
                              {product.name}
                            </Link>
                          </div>
                          <button
                            type="button"
                            onClick={() => remove(product.slug)}
                            aria-label={`حذف ${product.name} از سبد`}
                            className="grid size-8 shrink-0 place-items-center rounded-lg text-zinc-500 transition hover:bg-red-500/10 hover:text-red-500"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>

                        {shortage && (
                          <span className="mt-1.5 inline-flex w-fit items-center gap-1 rounded-md bg-brand/10 px-2 py-0.5 text-[10.5px] font-bold text-brand">
                            <AlertCircle className="size-3" />
                            {stock <= 0 ? 'این کالا ناموجود است' : `فقط ${fa(stock)} عدد موجود است`}
                          </span>
                        )}

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="text-[13px] font-black text-ink">{toman(product.price)}</span>
                          {product.oldPrice && product.oldPrice > product.price && (
                            <span className="text-[11px] text-zinc-500 line-through">{toman(product.oldPrice)}</span>
                          )}
                        </div>

                        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2.5">
                          <div className="flex items-center rounded-xl border border-line bg-night p-0.5">
                            <button
                              type="button"
                              onClick={() => setQty(product.slug, line.qty - 1)}
                              className="grid size-7 place-items-center rounded-lg text-zinc-400 transition hover:bg-surface hover:text-brand"
                              aria-label="کاهش تعداد"
                            >
                              <Minus className="size-3.5" />
                            </button>
                            <span className="w-7 text-center text-[13px] font-black tabular-nums text-ink">
                              {fa(line.qty)}
                            </span>
                            <button
                              type="button"
                              onClick={() => setQty(product.slug, line.qty + 1)}
                              disabled={line.qty >= maxQty}
                              className="grid size-7 place-items-center rounded-lg text-zinc-400 transition hover:bg-surface hover:text-brand disabled:cursor-not-allowed disabled:opacity-30"
                              aria-label="افزایش تعداد"
                            >
                              <Plus className="size-3.5" />
                            </button>
                          </div>

                          <span className="flex flex-col items-end leading-tight">
                            <span className="text-[10px] text-zinc-500">جمع جزء</span>
                            <span className="text-[13px] font-black text-ink">{toman(lineTotal)}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <Link
                href="/products"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-400 transition hover:text-brand"
              >
                <ChevronRight className="size-4" />
                افزودن کالای بیشتر از فروشگاه
              </Link>
              <button
                type="button"
                onClick={handleClear}
                onBlur={() => setConfirmClear(false)}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                  confirmClear ? 'bg-red-500/10 text-red-500' : 'text-zinc-500 hover:text-red-500'
                }`}
              >
                {confirmClear ? 'مطمئنید؟ برای پاک کردن دوباره کلیک کنید' : 'پاک کردن سبد خرید'}
              </button>
            </div>
          </div>

          <aside className="hidden lg:block">
            <div className="card-block sticky top-24 overflow-hidden">
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <h2 className="text-sm font-black text-ink">خلاصه سفارش</h2>
                <span className="chip bg-surface text-zinc-500">{fa(count)} کالا</span>
              </div>

              <div className="p-5">
                {summary}

                {shortages.length > 0 ? (
                  <div className="mt-4 rounded-xl border border-brand/25 bg-brand/5 px-3 py-2.5 text-[11px] leading-6 text-brand">
                    برای ادامه، تعداد کالاهای ناموجود را اصلاح کنید.
                  </div>
                ) : (
                  <Link href="/checkout" className="btn btn-primary mt-5 w-full rounded-xl py-3 text-sm">
                    ادامه به پرداخت
                    <ChevronLeft className="size-4" />
                  </Link>
                )}

                <ul className="mt-4 space-y-2 border-t border-line pt-4 text-[11px] text-zinc-500">
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="size-4 shrink-0 text-ok" />
                    پرداخت امن از درگاه بانکی
                  </li>
                  <li className="flex items-center gap-2">
                    <BadgeCheck className="size-4 shrink-0 text-brand" />
                    تضمین اصالت کالا و پلمپ بودن
                  </li>
                  <li className="flex items-center gap-2">
                    <Truck className="size-4 shrink-0 text-brand" />
                    ارسال به سراسر کشور
                  </li>
                </ul>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Mobile sticky checkout bar with a collapsible summary. */}
      {!loading && items.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 lg:hidden">
          {summaryOpen && (
            <div className="mx-3 mb-2 rounded-2xl border border-line bg-panel p-4 shadow-[0_-20px_50px_-30px_rgba(16,18,24,0.6)]">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xs font-black text-ink">خلاصه سفارش</h2>
                <button
                  type="button"
                  onClick={() => setSummaryOpen(false)}
                  aria-label="بستن خلاصه سفارش"
                  className="grid size-7 place-items-center rounded-lg text-zinc-500 transition hover:bg-surface"
                >
                  <ChevronDown className="size-4" />
                </button>
              </div>
              {summary}
            </div>
          )}

          <div className="border-t border-line bg-panel/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-14px_30px_-24px_rgba(16,18,24,0.8)] backdrop-blur-xl">
            <div className="mx-auto flex max-w-xl items-center gap-3">
              <button
                type="button"
                onClick={() => setSummaryOpen((open) => !open)}
                aria-expanded={summaryOpen}
                className="min-w-0 flex-1 text-right"
              >
                <span className="flex items-center gap-1 text-[11px] font-bold text-zinc-500">
                  مبلغ قابل پرداخت
                  {summaryOpen ? <ChevronDown className="size-3.5" /> : <ChevronUp className="size-3.5" />}
                </span>
                <span className="block truncate text-base font-black text-ink">{toman(payable)}</span>
              </button>

              {shortages.length > 0 ? (
                <span className="btn cursor-not-allowed rounded-xl bg-surface px-5 py-3 text-sm text-zinc-500">
                  ادامه به پرداخت
                </span>
              ) : (
                <Link href="/checkout" className="btn btn-primary rounded-xl px-5 py-3 text-sm">
                  ادامه به پرداخت
                  <ChevronLeft className="size-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
