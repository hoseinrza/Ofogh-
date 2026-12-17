'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  BadgeCheck,
  Check,
  CheckCircle2,
  ChevronLeft,
  Headphones,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Truck,
} from 'lucide-react';
import { useCart } from './cart-provider';
import { fa, toman } from '@/lib/format';
import { imageSrc } from '@/lib/image';

export type BuyProduct = {
  slug: string;
  name: string;
  image: string;
  price: number;
  oldPrice?: number | null;
  inStock: boolean;
  stock?: number;
};

type BuyContextValue = {
  product: BuyProduct;
  qty: number;
  setQty: (qty: number) => void;
  maxQty: number;
  purchasable: boolean;
  discountPercent: number;
  savings: number;
  justAdded: boolean;
  addToCart: () => void;
};

const BuyContext = createContext<BuyContextValue | null>(null);

/** Shares quantity and add-to-cart state between the buy box and the sticky bottom bar. */
export function ProductBuyProvider({ product, children }: { product: BuyProduct; children: ReactNode }) {
  const { add } = useCart();
  const [qty, setQtyState] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const timer = useRef<number | null>(null);

  const purchasable = product.inStock && product.price > 0;
  const maxQty = Math.max(1, Math.min(10, product.stock && product.stock > 0 ? product.stock : 10));
  const discountPercent =
    product.oldPrice && product.oldPrice > product.price && product.price > 0
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : 0;
  const savings = discountPercent > 0 && product.oldPrice ? (product.oldPrice - product.price) * qty : 0;

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const setQty = useCallback(
    (next: number) => {
      setQtyState(Math.max(1, Math.min(maxQty, Math.floor(next))));
    },
    [maxQty],
  );

  const addToCart = useCallback(() => {
    if (!purchasable) return;
    add(product.slug, qty);
    setJustAdded(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setJustAdded(false), 2600);
  }, [add, product.slug, purchasable, qty]);

  const value = useMemo<BuyContextValue>(
    () => ({ product, qty, setQty, maxQty, purchasable, discountPercent, savings, justAdded, addToCart }),
    [product, qty, setQty, maxQty, purchasable, discountPercent, savings, justAdded, addToCart],
  );

  return <BuyContext.Provider value={value}>{children}</BuyContext.Provider>;
}

function useBuy() {
  const context = useContext(BuyContext);
  if (!context) throw new Error('Product buy components must be used inside ProductBuyProvider');
  return context;
}

const TRUST = [
  { icon: BadgeCheck, label: 'تضمین اصالت کالا' },
  { icon: Truck, label: 'ارسال به سراسر کشور' },
  { icon: ShieldCheck, label: 'پرداخت امن' },
  { icon: Headphones, label: 'مشاوره رایگان خرید' },
];

/** Price, stock status, quantity selector and add-to-cart CTA inside the product info column. */
export function ProductBuyBox() {
  const { product, qty, setQty, maxQty, purchasable, discountPercent, savings, justAdded, addToCart } = useBuy();
  const { price, oldPrice, inStock, stock } = product;
  const hasDiscount = discountPercent > 0;

  return (
    <div id="product-buy-box" className="card-block overflow-hidden">
      <div className="p-4 sm:p-5">
        {price > 0 ? (
          <>
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <span className="block text-[11px] font-bold text-zinc-500">قیمت</span>
                <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
                  {hasDiscount && oldPrice ? (
                    <span className="text-sm text-zinc-500 line-through">{toman(oldPrice)}</span>
                  ) : null}
                  <span className="text-[26px] font-black leading-none text-ink sm:text-3xl">{toman(price)}</span>
                </div>
              </div>
              {hasDiscount && (
                <span className="rounded-xl bg-sale px-2.5 py-1.5 text-[11px] font-black text-white shadow-[0_10px_20px_-14px_rgba(255,119,0,0.95)]">
                  {fa(discountPercent)}٪ تخفیف
                </span>
              )}
            </div>
            {hasDiscount && savings > 0 && (
              <p className="mt-2 text-[11px] font-bold text-ok">سود شما از این خرید: {toman(savings)}</p>
            )}
          </>
        ) : (
          <div>
            <span className="block text-[11px] font-bold text-zinc-500">قیمت</span>
            <div className="mt-1.5 text-[26px] font-black leading-none text-ink sm:text-3xl">استعلام قیمت</div>
            <p className="mt-2 text-[11px] leading-5 text-zinc-500">
              برای اطلاع از قیمت این محصول با کارشناسان پی‌اس پاشا تماس بگیرید.
            </p>
          </div>
        )}

        <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px]">
          {!inStock ? (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-brand/10 px-2 py-1 font-bold text-brand">
              <span className="size-1.5 rounded-full bg-brand" />
              فعلاً ناموجود است
            </span>
          ) : stock != null && stock <= 3 ? (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-sale/10 px-2 py-1 font-bold text-sale">
              <span className="size-1.5 rounded-full bg-sale" />
              فقط {fa(stock)} عدد در انبار باقی مانده
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-ok/10 px-2 py-1 font-bold text-ok">
              <span className="size-1.5 rounded-full bg-ok" />
              موجود در انبار
            </span>
          )}
          <span className="inline-flex items-center gap-1 font-medium text-zinc-500">
            <Truck className="size-3.5 text-brand" />
            ارسال از تهران به سراسر کشور
          </span>
        </div>

        {purchasable ? (
          <>
            <div className="mt-4 flex items-stretch gap-2.5">
              {maxQty > 1 && (
                <div className="flex shrink-0 items-center rounded-xl border border-line bg-night p-1">
                  <button
                    type="button"
                    onClick={() => setQty(qty + 1)}
                    disabled={qty >= maxQty}
                    aria-label="افزایش تعداد"
                    className="grid size-9 place-items-center rounded-lg text-zinc-400 transition hover:bg-surface hover:text-brand disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Plus className="size-4" />
                  </button>
                  <span className="w-8 text-center text-sm font-black tabular-nums text-ink" aria-live="polite">
                    {fa(qty)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty(qty - 1)}
                    disabled={qty <= 1}
                    aria-label="کاهش تعداد"
                    className="grid size-9 place-items-center rounded-lg text-zinc-400 transition hover:bg-surface hover:text-brand disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Minus className="size-4" />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={addToCart}
                className={`btn flex-1 gap-2 rounded-xl py-3.5 text-[13px] transition sm:text-sm ${
                  justAdded ? 'bg-ok text-white' : 'btn-primary'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="size-5" />
                    به سبد اضافه شد
                  </>
                ) : (
                  <>
                    <ShoppingCart className="size-5" />
                    افزودن به سبد خرید
                  </>
                )}
              </button>
            </div>

            {justAdded && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ok/25 bg-ok/[0.07] px-3 py-2.5 text-[11.5px] font-bold text-ok">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 shrink-0" />
                  {fa(qty)} عدد به سبد اضافه شد
                </span>
                <Link
                  href="/cart"
                  className="inline-flex items-center gap-0.5 rounded-lg bg-ok/15 px-2.5 py-1 transition hover:bg-ok/25"
                >
                  مشاهده سبد خرید
                  <ChevronLeft className="size-3.5" />
                </Link>
              </div>
            )}
          </>
        ) : !inStock ? (
          <div className="mt-4">
            <p className="rounded-xl border border-line bg-surface/60 px-3.5 py-3 text-[11.5px] leading-6 text-zinc-400">
              این کالا فعلاً ناموجود است. برای اطلاع از زمان شارژ موجودی با پشتیبانی تماس بگیرید.
            </p>
            <Link href="/contact" className="btn btn-ghost mt-2.5 w-full gap-2 rounded-xl py-3 text-xs">
              <Phone className="size-4" />
              تماس با پشتیبانی
            </Link>
          </div>
        ) : (
          <Link href="/contact" className="btn btn-primary mt-4 w-full gap-2 rounded-xl py-3.5 text-sm">
            <Phone className="size-4" />
            تماس برای استعلام قیمت
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 border-t border-line bg-surface/40 px-4 py-3.5 sm:px-5">
        {TRUST.map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand">
              <item.icon className="size-3.5" />
            </span>
            <span className="text-[10.5px] font-bold leading-5 text-zinc-400">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Sticky bottom purchase bar: always on mobile, slides in on desktop once the buy box scrolls away. */
export function ProductStickyBar() {
  const { product, qty, setQty, maxQty, purchasable, discountPercent, justAdded, addToCart } = useBuy();
  const { name, image, price, oldPrice, inStock } = product;
  const hasDiscount = discountPercent > 0 && purchasable;

  const [mounted, setMounted] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [buyBoxAbove, setBuyBoxAbove] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);

  useEffect(() => {
    setMounted(true);
    const query = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      setBuyBoxAbove(true);
      return;
    }

    const box = document.getElementById('product-buy-box');
    const footer = document.querySelector('footer');

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === box) setBuyBoxAbove(!entry.isIntersecting && entry.boundingClientRect.top < 0);
          if (entry.target === footer) setFooterVisible(entry.isIntersecting);
        }
      },
      { rootMargin: '-90px 0px 0px 0px', threshold: 0 },
    );

    if (box) observer.observe(box);
    if (footer) observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  const visible = mounted && !footerVisible && (!isDesktop || buyBoxAbove);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-panel/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-18px_42px_-28px_rgba(16,18,24,0.6)] backdrop-blur-xl transition-transform duration-300 ease-out ${
        visible ? 'translate-y-0' : 'translate-y-full'
      }`}
      aria-hidden={!visible}
    >
      <div className="container-page flex h-16 items-center gap-2.5 sm:h-[4.5rem] sm:gap-3">
        <Link
          href={`/products/${product.slug}`}
          className="hidden min-w-0 max-w-[260px] shrink items-center gap-2.5 lg:flex"
        >
          <span className="relative size-11 shrink-0 overflow-hidden rounded-xl border border-line bg-surface">
            <Image src={imageSrc(image)} alt={name} fill unoptimized sizes="44px" className="object-contain p-1" />
          </span>
          <span dir="auto" className="truncate text-[12.5px] font-bold text-zinc-300">{name}</span>
        </Link>

        <div className="min-w-0 shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold text-zinc-500">{purchasable ? 'قیمت' : 'وضعیت'}</span>
            {hasDiscount && (
              <span className="rounded-md bg-sale/10 px-1.5 py-0.5 text-[10px] font-black text-sale">
                {fa(discountPercent)}٪
              </span>
            )}
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="whitespace-nowrap text-[15px] font-black leading-6 text-ink sm:text-lg">
              {purchasable ? toman(price) : inStock ? 'استعلام قیمت' : 'ناموجود'}
            </span>
            {hasDiscount && oldPrice ? (
              <span className="hidden text-[11px] text-zinc-500 line-through sm:inline">{toman(oldPrice)}</span>
            ) : null}
          </div>
        </div>

        <div className="min-w-0 flex-1" />

        {purchasable && maxQty > 1 && (
          <div className="hidden shrink-0 items-center rounded-xl border border-line bg-night p-0.5 sm:flex">
            <button
              type="button"
              onClick={() => setQty(qty + 1)}
              disabled={qty >= maxQty}
              aria-label="افزایش تعداد"
              className="grid size-8 place-items-center rounded-lg text-zinc-400 transition hover:bg-surface hover:text-brand disabled:opacity-30"
            >
              <Plus className="size-3.5" />
            </button>
            <span className="w-7 text-center text-[13px] font-black tabular-nums text-ink">{fa(qty)}</span>
            <button
              type="button"
              onClick={() => setQty(qty - 1)}
              disabled={qty <= 1}
              aria-label="کاهش تعداد"
              className="grid size-8 place-items-center rounded-lg text-zinc-400 transition hover:bg-surface hover:text-brand disabled:opacity-30"
            >
              <Minus className="size-3.5" />
            </button>
          </div>
        )}

        {purchasable ? (
          <button
            type="button"
            onClick={addToCart}
            className={`btn shrink-0 gap-1.5 rounded-xl px-4 py-2.5 text-[12.5px] sm:px-6 sm:py-3 sm:text-[13.5px] ${
              justAdded ? 'bg-ok text-white' : 'btn-primary'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="size-4 sm:size-5" />
                <span>اضافه شد</span>
              </>
            ) : (
              <>
                <ShoppingCart className="size-4 sm:size-5" />
                <span className="sm:hidden">افزودن به سبد</span>
                <span className="hidden sm:inline">افزودن به سبد خرید</span>
              </>
            )}
          </button>
        ) : inStock ? (
          <Link
            href="/contact"
            className="btn btn-primary shrink-0 gap-1.5 rounded-xl px-4 py-2.5 text-[12.5px] sm:px-6 sm:py-3 sm:text-[13.5px]"
          >
            <Phone className="size-4" />
            تماس برای استعلام
          </Link>
        ) : (
          <Link
            href="/contact"
            className="btn btn-ghost shrink-0 gap-1.5 rounded-xl px-4 py-2.5 text-[12.5px] sm:px-6 sm:py-3 sm:text-[13.5px]"
          >
            <Phone className="size-4" />
            اطلاع از موجودی
          </Link>
        )}
      </div>
    </div>
  );
}
