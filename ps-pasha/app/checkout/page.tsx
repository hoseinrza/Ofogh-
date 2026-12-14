'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, ChevronLeft, ShieldCheck, Truck } from 'lucide-react';
import { useCart } from '@/components/cart-provider';
import { useSession } from '@/components/session';
import { api, ApiError, type ApiProduct } from '@/lib/api';
import { toProduct } from '@/lib/store';
import type { Product } from '@/lib/products';
import { toman } from '@/lib/format';

type Settings = { freeShippingFrom?: number; shippingCost?: number };

export default function CheckoutPage() {
  const { lines, clear, count } = useCart();
  const { user, ready } = useSession();
  const router = useRouter();

  const [catalog, setCatalog] = useState<Product[]>([]);
  const [settings, setSettings] = useState<Settings>({});
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [payment, setPayment] = useState('درگاه آنلاین');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [placed, setPlaced] = useState<{ id: string; total: number } | null>(null);

  useEffect(() => {
    if (ready && !user) router.replace('/login?next=/checkout');
  }, [ready, user, router]);

  useEffect(() => {
    if (!user) return;
    setName((current) => current || user.name);
    setPhone((current) => current || (user.phone ?? ''));
  }, [user]);

  useEffect(() => {
    let active = true;

    Promise.all([api<{ data: ApiProduct[] }>('/api/products'), api<{ data: Settings }>('/api/settings')])
      .then(([products, config]) => {
        if (!active) return;
        setCatalog(products.data.map(toProduct));
        setSettings(config.data ?? {});
      })
      .catch(() => {
        if (active) setError('اتصال به فروشگاه برقرار نشد.');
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

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.line.qty, 0);
  const freeFrom = settings.freeShippingFrom ?? 5_000_000;
  const shippingCost = settings.shippingCost ?? 45_000;
  const shipping = items.length === 0 || subtotal >= freeFrom ? 0 : shippingCost;
  const total = subtotal + shipping;
  const shortages = items.filter(({ line, product }) => (product.stock ?? 0) < line.qty);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');

    if (shortages.length > 0) {
      setError('بعضی کالاهای سبد ناموجود شده‌اند. به سبد خرید برگرد و تعداد را اصلاح کن.');
      return;
    }

    setBusy(true);

    try {
      const catalogResponse = await api<{ data: ApiProduct[] }>('/api/products');
      const ids = new Map(catalogResponse.data.map((product) => [product.slug, product.id]));

      const orderItems = lines
        .map((line) => ({ product_id: ids.get(line.slug), quantity: line.qty }))
        .filter((item): item is { product_id: number; quantity: number } => Number.isInteger(item.product_id));

      if (orderItems.length === 0) {
        setError('کالاهای سبد در فروشگاه پیدا نشد. سبد را دوباره پر کنید.');
        return;
      }

      const result = await api<{ data: { orderId: string; trackingCode: string } }>('/api/orders', {
        method: 'POST',
        json: {
          customer_name: name,
          customer_phone: phone,
          address,
          payment_method: payment,
          items: orderItems,
        },
      });

      clear();
      setPlaced({ id: result.data.orderId, total });
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) {
        router.replace('/login?next=/checkout');
        return;
      }
      setError(caught instanceof ApiError ? caught.message : 'ثبت سفارش انجام نشد. دوباره تلاش کنید.');
    } finally {
      setBusy(false);
    }
  }

  if (!ready || !user) {
    return <div className="container-page py-20 text-center text-sm text-zinc-500">در حال بررسی حساب...</div>;
  }

  if (placed) {
    return (
      <div className="container-page max-w-xl py-16">
        <div className="rounded-3xl border border-line bg-panel p-8 text-center">
          <CheckCircle2 className="mx-auto size-12 text-ok" />
          <h1 className="mt-4 text-2xl font-black">سفارش ثبت شد</h1>
          <p className="mt-3 text-sm leading-7 text-zinc-500">
            سفارش شما با شماره <span className="font-bold text-ink" dir="ltr">{placed.id}</span> ثبت شد. برای هماهنگی
            پرداخت و ارسال با شما تماس می‌گیریم.
          </p>
          <p className="mt-2 text-sm font-bold">{toman(placed.total)}</p>

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link href="/account" className="btn btn-primary">
              سفارش‌های من
            </Link>
            <Link href="/products" className="btn btn-ghost">
              ادامه خرید
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page max-w-5xl py-6 sm:py-12">
      <nav className="text-xs text-zinc-500" aria-label="مسیر صفحه">
        <Link href="/cart" className="hover:text-ink">سبد خرید</Link>
        <span className="mx-2">/</span>
        <span className="text-zinc-300">تسویه حساب</span>
      </nav>

      <h1 className="mt-3 text-2xl font-black sm:mt-4 sm:text-3xl">تسویه حساب</h1>
      <p className="mt-2 text-sm text-zinc-500">
        {count > 0 ? `${count.toLocaleString('fa-IR')} کالا آماده ثبت سفارش است.` : 'سبد خرید شما خالی است.'}
      </p>

      {!loading && items.length === 0 && (
        <div className="mt-8 rounded-2xl border border-line bg-panel p-8 text-center">
          <p className="text-sm text-zinc-400">برای تسویه حساب اول کالایی به سبد اضافه کنید.</p>
          <Link href="/products" className="btn btn-primary mt-4">
            رفتن به فروشگاه
          </Link>
        </div>
      )}

      {items.length > 0 && (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
          <form onSubmit={submit} className="space-y-6">
            <section className="rounded-2xl border border-line bg-panel p-5">
              <h2 className="text-sm font-bold">اطلاعات تحویل</h2>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-bold text-zinc-400">نام گیرنده</span>
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                    className="w-full rounded-xl border border-line bg-night px-3 py-2.5 text-sm outline-none focus:border-brand/70"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-bold text-zinc-400">شماره تماس</span>
                  <input
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    dir="ltr"
                    inputMode="tel"
                    required
                    className="w-full rounded-xl border border-line bg-night px-3 py-2.5 text-sm outline-none focus:border-brand/70"
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-1.5 block text-xs font-bold text-zinc-400">نشانی کامل</span>
                  <textarea
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    rows={3}
                    required
                    placeholder="استان، شهر، خیابان، پلاک و کد پستی"
                    className="w-full rounded-xl border border-line bg-night px-3 py-2.5 text-sm outline-none focus:border-brand/70"
                  />
                </label>
              </div>
            </section>

            <section className="rounded-2xl border border-line bg-panel p-5">
              <h2 className="text-sm font-bold">روش پرداخت</h2>
              <div className="mt-4 space-y-2">
                {['درگاه آنلاین', 'پرداخت در محل'].map((method) => (
                  <label
                    key={method}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                      payment === method ? 'border-brand bg-brand/5' : 'border-line'
                    }`}
                  >
                    <span className="font-bold">{method}</span>
                    <input
                      type="radio"
                      name="payment"
                      value={method}
                      checked={payment === method}
                      onChange={() => setPayment(method)}
                      className="size-4 accent-[var(--color-brand)]"
                    />
                  </label>
                ))}
              </div>
            </section>

            {error && (
              <p className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs leading-6 text-red-400">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                {error}
              </p>
            )}

            {shortages.length > 0 && (
              <p className="rounded-xl border border-brand/25 bg-brand/5 px-3 py-2.5 text-[11px] leading-6 text-brand">
                {shortages.map(({ product }) => `«${product.name}»`).join('، ')} ناموجود یا بیشتر از موجودی انبار است.
                <Link href="/cart" className="mx-1 font-bold underline">
                  اصلاح سبد خرید
                </Link>
              </p>
            )}

            <button type="submit" disabled={busy || shortages.length > 0} className="btn btn-primary w-full disabled:opacity-60">
              {busy ? 'در حال ثبت سفارش...' : `ثبت سفارش ${toman(total)}`}
            </button>

            <p className="flex items-center justify-center gap-2 text-xs text-zinc-500">
              <ShieldCheck className="size-4 text-brand-soft" />
              پرداخت امن و گارانتی پی‌اس پاشا
            </p>
          </form>

          <aside className="h-fit rounded-2xl border border-line bg-panel p-5">
            <h2 className="text-sm font-bold">کالاهای سفارش</h2>

            <ul className="mt-4 space-y-3">
              {items.map(({ line, product }) => (
                <li key={line.slug} className="flex items-center justify-between gap-2 text-xs">
                  <span className="min-w-0">
                    <span className="block truncate font-bold text-zinc-300">{product.name}</span>
                    <span className="mt-0.5 block text-zinc-500">
                      {line.qty.toLocaleString('fa-IR')} × {toman(product.price)}
                    </span>
                  </span>
                  <span className="shrink-0 font-bold">{toman(product.price * line.qty)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-2 border-t border-line pt-4 text-sm text-zinc-400">
              <div className="flex items-center justify-between">
                <span>جمع کالاها</span>
                <span>{toman(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>ارسال</span>
                <span>{shipping === 0 ? 'رایگان' : toman(shipping)}</span>
              </div>
              <div className="flex items-center justify-between text-base font-extrabold text-ink">
                <span>مبلغ نهایی</span>
                <span>{toman(total)}</span>
              </div>
            </div>

            <p className="mt-4 flex items-center gap-2 rounded-xl border border-line bg-night px-3 py-2 text-[11px] text-zinc-500">
              <Truck className="size-4 text-brand-soft" />
              {shipping === 0 ? 'ارسال این سفارش رایگان است.' : `ارسال ${toman(shipping)}؛ بالای ${toman(freeFrom)} رایگان.`}
            </p>

            <Link href="/cart" className="mt-4 flex items-center justify-center gap-1 text-xs font-bold text-brand-soft">
              <ChevronLeft className="size-3.5" />
              بازگشت به سبد خرید
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
