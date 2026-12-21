'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  AlertCircle,
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Headphones,
  Loader2,
  Lock,
  MapPin,
  Pencil,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
  Truck,
  UserRound,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useCart } from '@/components/cart-provider';
import { useSession } from '@/components/session';
import { useCartData } from '@/components/use-cart-data';
import { useCoupon } from '@/components/use-coupon';
import CouponField from '@/components/coupon-field';
import OrderTotals from '@/components/order-totals';
import StepIndicator from '@/components/step-indicator';
import { api, ApiError, type ApiProduct } from '@/lib/api';
import { enDigits, fa, normalizePhone, toman } from '@/lib/format';
import { imageSrc } from '@/lib/image';

type Province = { code: number; title: string; cities: { code: number; title: string }[] };
type FieldKey = 'name' | 'phone' | 'provinceCode' | 'cityCode' | 'address' | 'postalCode';
type FormState = {
  name: string;
  phone: string;
  address: string;
  postalCode: string;
  provinceCode: string;
  cityCode: string;
};

const STEPS = ['سبد خرید', 'اطلاعات و ارسال', 'پرداخت'];
const FIELD_ORDER: FieldKey[] = ['name', 'phone', 'provinceCode', 'cityCode', 'address', 'postalCode'];

const BASE_INPUT =
  'w-full rounded-xl border bg-night px-3.5 py-3 text-[13px] text-ink outline-none transition placeholder:text-zinc-600 focus:ring-4 disabled:cursor-not-allowed disabled:opacity-50';

const inputClass = (invalid?: boolean) =>
  `${BASE_INPUT} ${
    invalid
      ? 'border-red-400 focus:border-red-400 focus:ring-red-400/10'
      : 'border-line focus:border-brand focus:ring-brand/10'
  }`;

const TRUST = [
  { icon: ShieldCheck, label: 'پرداخت امن' },
  { icon: BadgeCheck, label: 'تضمین اصالت کالا' },
  { icon: Headphones, label: 'پشتیبانی ۷ روز هفته' },
];

function Field({
  id,
  label,
  required,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-[11.5px] font-bold text-zinc-300">
          {label}
          {required && <span className="mr-0.5 text-brand">*</span>}
        </label>
        {hint && <span className="text-[10px] text-zinc-500">{hint}</span>}
      </div>
      {children}
      {error && (
        <p className="mt-1.5 flex items-start gap-1 text-[11px] font-bold leading-5 text-red-500">
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

function SelectWrap({ children }: { children: ReactNode }) {
  return (
    <div className="relative">
      {children}
      <ChevronDown className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
    </div>
  );
}

function SectionHead({
  icon: Icon,
  title,
  subtitle,
  action,
}: {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-line px-4 py-4 sm:px-6">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="text-sm font-black text-ink">{title}</h2>
        {subtitle && <p className="mt-0.5 text-[11px] text-zinc-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function ReviewBlock({
  icon: Icon,
  title,
  className = '',
  children,
}: {
  icon: LucideIcon;
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`rounded-2xl border border-line bg-surface/50 p-3.5 ${className}`}>
      <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold text-zinc-500">
        <Icon className="size-3.5 text-brand" />
        {title}
      </div>
      <div className="space-y-1 text-[12px] leading-6 text-zinc-400">{children}</div>
    </div>
  );
}

export default function CheckoutPage() {
  const { lines, clear } = useCart();
  const { user, ready } = useSession();
  const router = useRouter();
  const { loading, error: loadError, items, subtotal, savings, count, shortages, shippingCost } = useCartData();
  const coupon = useCoupon(subtotal);

  const [step, setStep] = useState<1 | 2>(1);
  const [form, setForm] = useState<FormState>({
    name: '',
    phone: '',
    address: '',
    postalCode: '',
    provinceCode: '',
    cityCode: '',
  });
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});

  const [provinces, setProvinces] = useState<Province[]>([]);
  const [provincesLoading, setProvincesLoading] = useState(true);

  const [quotedShipping, setQuotedShipping] = useState<number | null>(null);
  const [quoting, setQuoting] = useState(false);
  const [quoteError, setQuoteError] = useState(false);

  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [placed, setPlaced] = useState<{ id: string; total: number; itemsCount: number } | null>(null);
  const [summaryOpen, setSummaryOpen] = useState(false);

  // Checkout requires an account so the order can be tracked.
  useEffect(() => {
    if (ready && !user) router.replace('/login?next=/checkout');
  }, [ready, user, router]);

  // Prefill recipient details from the signed-in profile.
  useEffect(() => {
    if (!user) return;
    setForm((current) => ({
      ...current,
      name: current.name || user.name || '',
      phone: current.phone || normalizePhone(user.phone ?? ''),
    }));
  }, [user]);

  // Provinces and cities list (Tapin). If it fails, shipping is still quoted with the default rate.
  useEffect(() => {
    let active = true;

    api<{ entries?: Province[] }>('/api/shipping/provinces')
      .then((result) => {
        if (active) setProvinces(Array.isArray(result.entries) ? result.entries : []);
      })
      .catch(() => {
        if (active) setProvinces([]);
      })
      .finally(() => {
        if (active) setProvincesLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const cities = useMemo(
    () => provinces.find((province) => String(province.code) === form.provinceCode)?.cities ?? [],
    [provinces, form.provinceCode],
  );
  const provinceTitle = provinces.find((province) => String(province.code) === form.provinceCode)?.title ?? '';
  const cityTitle = cities.find((city) => String(city.code) === form.cityCode)?.title ?? '';

  const packageWeight = useMemo(
    () => items.reduce((sum, item) => sum + 500 * item.line.qty, 0) || 500,
    [items],
  );

  const shipping = items.length === 0 ? 0 : quotedShipping ?? shippingCost;
  const discount = Math.min(coupon.discount, subtotal);
  const total = Math.max(0, subtotal - discount + shipping);

  // Live Tapin shipping quote once the destination is known.
  useEffect(() => {
    if (!form.provinceCode || !form.cityCode || items.length === 0) {
      setQuotedShipping(null);
      setQuoting(false);
      setQuoteError(false);
      return;
    }

    let active = true;
    setQuotedShipping(null);
    setQuoting(true);
    setQuoteError(false);

    api<{ shipping: number }>('/api/shipping/quote', {
      method: 'POST',
      json: {
        to_province: Number(form.provinceCode),
        to_city: Number(form.cityCode),
        weight: packageWeight,
        price: subtotal,
        customer_name: form.name.trim(),
        mobile: normalizePhone(form.phone),
        address: form.address.trim(),
        postal_code: form.postalCode.trim(),
        items: items.map(({ line, product }) => ({
          title: product.name,
          price: product.price,
          weight: product.weight ?? 500,
          count: line.qty,
        })),
      },
    })
      .then((result) => {
        if (!active) return;
        if (typeof result.shipping === 'number') setQuotedShipping(result.shipping);
        else setQuoteError(true);
      })
      .catch(() => {
        if (active) setQuoteError(true);
      })
      .finally(() => {
        if (active) setQuoting(false);
      });

    return () => {
      active = false;
    };
  }, [form.provinceCode, form.cityCode, packageWeight, subtotal, items.length, step]);

  function setField(key: FieldKey, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function handleProvinceChange(value: string) {
    setForm((current) => ({ ...current, provinceCode: value, cityCode: '' }));
    setErrors((current) => ({ ...current, provinceCode: undefined, cityCode: undefined }));
  }

  function validate(): boolean {
    const next: Partial<Record<FieldKey, string>> = {};
    const name = form.name.trim();
    const phone = normalizePhone(form.phone);
    const address = form.address.trim();
    const postal = form.postalCode.trim();

    if (name.length < 3) next.name = 'نام و نام خانوادگی گیرنده را کامل وارد کنید.';
    if (!/^09\d{9}$/.test(phone)) next.phone = 'شماره موبایل معتبر ۱۱ رقمی وارد کنید؛ مثلاً ۰۹۱۲۱۲۳۴۵۶۷.';

    if (provinces.length > 0) {
      if (!form.provinceCode) next.provinceCode = 'استان مقصد را انتخاب کنید.';
      else if (!form.cityCode) next.cityCode = 'شهر مقصد را انتخاب کنید.';
    }

    if (address.length < 10) next.address = 'نشانی کامل پستی را وارد کنید (حداقل ۱۰ کاراکتر).';
    if (postal && !/^\d{10}$/.test(postal)) next.postalCode = 'کد پستی باید دقیقاً ۱۰ رقم باشد.';

    setErrors(next);

    const firstInvalid = FIELD_ORDER.find((key) => next[key]);
    if (firstInvalid) {
      window.setTimeout(() => document.getElementById(`field-${firstInvalid}`)?.focus(), 60);
      return false;
    }

    if (phone !== form.phone) setForm((current) => ({ ...current, phone }));
    return true;
  }

  function goToStep(target: 1 | 2) {
    setStep(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goToReview() {
    if (!validate()) return;
    setSubmitError('');
    goToStep(2);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();

    if (step === 1) {
      goToReview();
      return;
    }

    setSubmitError('');

    if (shortages.length > 0) {
      setSubmitError('بعضی کالاهای سبد ناموجود شده‌اند. به سبد خرید برگرد و تعداد را اصلاح کن.');
      return;
    }

    if (!validate()) {
      goToStep(1);
      return;
    }

    setBusy(true);

    try {
      const slugList = Array.from(new Set(lines.map((line) => line.slug))).join(',');
      const catalogResponse = await api<{ data: ApiProduct[] }>(
        `/api/products?compact=1&slugs=${encodeURIComponent(slugList)}`,
      );
      const ids = new Map(catalogResponse.data.map((product) => [product.slug, product.id]));

      const orderItems = lines
        .map((line) => ({ product_id: ids.get(line.slug), quantity: line.qty }))
        .filter((item): item is { product_id: number; quantity: number } => Number.isInteger(item.product_id));

      if (orderItems.length === 0) {
        setSubmitError('کالاهای سبد در فروشگاه پیدا نشد. سبد را دوباره پر کنید.');
        return;
      }

      const result = await api<{ data: { orderId: string; trackingCode: string; paymentUrl?: string | null } }>(
        '/api/orders',
        {
          method: 'POST',
          json: {
            customer_name: form.name.trim(),
            customer_phone: normalizePhone(form.phone),
            address: form.address.trim(),
            payment_method: 'online',
            shipping_method: 'tapin',
            postal_code: form.postalCode.trim() || undefined,
            province_code: form.provinceCode ? Number(form.provinceCode) : undefined,
            city_code: form.cityCode ? Number(form.cityCode) : undefined,
            package_weight: packageWeight,
            coupon_code: coupon.coupon?.code || undefined,
            callback_url: window.location.origin,
            items: orderItems,
          },
        },
      );

      if (result.data.paymentUrl) {
        window.location.href = result.data.paymentUrl;
        return;
      }

      const placedTotal = total;
      const placedCount = count;

      clear();
      coupon.remove();
      setPlaced({ id: result.data.orderId, total: placedTotal, itemsCount: placedCount });
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) {
        router.replace('/login?next=/checkout');
        return;
      }
      setSubmitError(caught instanceof ApiError ? caught.message : 'ثبت سفارش انجام نشد. دوباره تلاش کنید.');
    } finally {
      setBusy(false);
    }
  }

  if (!ready || !user) {
    return (
      <div className="container-page flex max-w-6xl flex-col items-center py-24 text-center">
        <Loader2 className="size-7 animate-spin text-brand" />
        <p className="mt-4 text-xs text-zinc-500">در حال بررسی حساب کاربری…</p>
      </div>
    );
  }

  if (placed) {
    return (
      <div className="container-page max-w-2xl py-6 sm:py-14">
        <div className="card-block overflow-hidden">
          <div className="relative overflow-hidden bg-[linear-gradient(135deg,#c5161c_0%,#9c1116_55%,#6f0b0f_100%)] px-6 py-9 text-center text-white">
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(255,255,255,0.18),transparent_55%)]"
            />
            <span className="relative mx-auto grid size-16 place-items-center rounded-2xl bg-white/15 backdrop-blur">
              <CheckCircle2 className="size-9" />
            </span>
            <h1 className="relative mt-4 text-xl font-black sm:text-2xl">سفارش شما با موفقیت ثبت شد</h1>
            <p className="relative mt-2 text-xs leading-6 text-white/80">
              از خرید شما سپاسگزاریم؛ همکاران پی‌اس پاشا به‌زودی سفارش را بررسی می‌کنند.
            </p>
          </div>

          <div className="p-5 sm:p-7">
            <dl className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-surface p-3.5 text-center">
                <dt className="text-[10px] text-zinc-500">شماره سفارش</dt>
                <dd className="mt-1 text-sm font-black text-ink" dir="ltr">{placed.id}</dd>
              </div>
              <div className="rounded-2xl bg-surface p-3.5 text-center">
                <dt className="text-[10px] text-zinc-500">مبلغ سفارش</dt>
                <dd className="mt-1 text-sm font-black text-ink">{toman(placed.total)}</dd>
              </div>
              <div className="rounded-2xl bg-surface p-3.5 text-center">
                <dt className="text-[10px] text-zinc-500">تعداد کالا</dt>
                <dd className="mt-1 text-sm font-black text-ink">{fa(placed.itemsCount)} عدد</dd>
              </div>
            </dl>

            <div className="mt-5 rounded-2xl border border-line bg-surface/50 p-4 text-[11.5px] leading-6 text-zinc-400">
              <p className="font-bold text-ink">مرحله بعدی چیست؟</p>
              <p className="mt-1">
                برای هماهنگی پرداخت و ارسال، کارشناسان ما با شماره{' '}
                <span dir="ltr" className="font-bold text-ink">{normalizePhone(form.phone)}</span> با شما تماس می‌گیرند.
                وضعیت سفارش را می‌توانید از بخش «سفارش‌های من» پیگیری کنید.
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <Link href="/account" className="btn btn-primary rounded-xl px-6 py-3">
                سفارش‌های من
              </Link>
              <Link href="/products" className="btn btn-ghost rounded-xl px-6 py-3">
                ادامه خرید
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const shippingHint = !form.provinceCode || !form.cityCode
    ? 'برای مشاهده هزینه دقیق ارسال، استان و شهر مقصد را انتخاب کنید.'
    : quoting
      ? null
      : quoteError
        ? 'محاسبه برخط هزینه ارسال ممکن نشد؛ هزینه تقریبی نمایش داده شده است.'
        : `هزینه ارسال برای وزن تقریبی ${fa(packageWeight)} گرم محاسبه شد.`;

  const summaryBody = (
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
          shippingPending={quoting}
          total={total}
        />
      </div>
    </>
  );

  return (
    <div className="container-page max-w-6xl py-4 pb-40 sm:py-8 lg:pb-16">
      <nav className="flex items-center gap-1.5 text-[11px] text-zinc-500" aria-label="مسیر صفحه">
        <Link href="/" className="transition hover:text-brand">خانه</Link>
        <ChevronLeft className="size-3" />
        <Link href="/cart" className="transition hover:text-brand">سبد خرید</Link>
        <ChevronLeft className="size-3" />
        <span className="text-zinc-300">تسویه حساب</span>
      </nav>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black sm:text-3xl">تسویه حساب</h1>
          <p className="mt-1.5 text-xs text-zinc-500 sm:text-sm">
            {count > 0 ? `${fa(count)} کالا آماده ثبت سفارش است.` : 'سبد خرید شما خالی است.'}
          </p>
        </div>
        <Link href="/cart" className="btn btn-ghost hidden rounded-xl px-4 py-2.5 sm:inline-flex">
          <ChevronRight className="size-4" />
          بازگشت به سبد خرید
        </Link>
      </div>

      <div className="card-block mt-4 p-3.5 sm:mt-5 sm:p-4">
        <StepIndicator steps={STEPS} current={step + 1} />
      </div>

      {loadError && (
        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-xs leading-6 text-red-500">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {loadError}
        </div>
      )}

      {loading ? (
        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-4">
            <div className="card-block h-16 animate-pulse" />
            <div className="card-block h-80 animate-pulse" />
            <div className="card-block h-44 animate-pulse" />
          </div>
          <div className="card-block hidden h-96 animate-pulse lg:block" />
        </div>
      ) : items.length === 0 ? (
        <div className="card-block mt-5 flex flex-col items-center px-6 py-14 text-center">
          <span className="grid size-20 place-items-center rounded-3xl bg-brand/10 text-brand">
            <ShoppingBag className="size-9" />
          </span>
          <h2 className="mt-5 text-base font-black sm:text-lg">سبد خرید شما خالی است</h2>
          <p className="mt-2 max-w-sm text-xs leading-6 text-zinc-500">
            برای تسویه حساب ابتدا کالایی به سبد خرید اضافه کنید.
          </p>
          <Link href="/products" className="btn btn-primary mt-6 rounded-xl px-5 py-3">
            رفتن به فروشگاه
            <ChevronLeft className="size-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <form id="checkout-form" onSubmit={submit} noValidate className="min-w-0 space-y-4">
            {submitError && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-xs leading-6 text-red-500">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                {submitError}
              </div>
            )}

            {shortages.length > 0 && (
              <div className="flex flex-wrap items-start justify-between gap-2 rounded-2xl border border-brand/25 bg-brand/5 px-3.5 py-3 text-[11.5px] leading-6 text-brand">
                <span className="flex items-start gap-2">
                  <AlertCircle className="mt-1 size-4 shrink-0" />
                  {shortages.map(({ product }) => `«${product.name}»`).join('، ')} ناموجود یا بیشتر از موجودی انبار است.
                </span>
                <Link href="/cart" className="shrink-0 rounded-lg bg-brand/10 px-2.5 py-1 text-[11px] font-bold transition hover:bg-brand/20">
                  اصلاح سبد خرید
                </Link>
              </div>
            )}

            {step === 1 ? (
              <>
                <section className="card-block overflow-hidden">
                  <SectionHead
                    icon={MapPin}
                    title="اطلاعات گیرنده و نشانی تحویل"
                    subtitle="سفارش به نام و نشانی زیر ارسال می‌شود."
                  />

                  <div className="space-y-5 p-4 sm:p-6">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field id="field-name" label="نام و نام خانوادگی گیرنده" required error={errors.name}>
                        <input
                          id="field-name"
                          value={form.name}
                          onChange={(event) => setField('name', event.target.value)}
                          placeholder="مثلاً علی رضایی"
                          autoComplete="name"
                          className={inputClass(Boolean(errors.name))}
                        />
                      </Field>

                      <Field
                        id="field-phone"
                        label="شماره موبایل"
                        required
                        error={errors.phone}
                        hint="برای هماهنگی ارسال سفارش"
                      >
                        <input
                          id="field-phone"
                          value={form.phone}
                          onChange={(event) =>
                            setField('phone', enDigits(event.target.value).replace(/[^\d+]/g, '').slice(0, 14))
                          }
                          onBlur={() => {
                            const normalized = normalizePhone(form.phone);
                            if (normalized && normalized !== form.phone) setField('phone', normalized);
                          }}
                          dir="ltr"
                          inputMode="tel"
                          autoComplete="tel"
                          placeholder="0912 123 4567"
                          className={`${inputClass(Boolean(errors.phone))} text-left`}
                        />
                      </Field>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field id="field-provinceCode" label="استان" required error={errors.provinceCode}>
                        <SelectWrap>
                          <select
                            id="field-provinceCode"
                            value={form.provinceCode}
                            onChange={(event) => handleProvinceChange(event.target.value)}
                            className={`${inputClass(Boolean(errors.provinceCode))} appearance-none pl-9`}
                          >
                            <option value="">
                              {provincesLoading ? 'در حال بارگذاری استان‌ها…' : 'انتخاب استان'}
                            </option>
                            {provinces.map((province) => (
                              <option key={province.code} value={province.code}>
                                {province.title}
                              </option>
                            ))}
                          </select>
                        </SelectWrap>
                      </Field>

                      <Field id="field-cityCode" label="شهر" required error={errors.cityCode}>
                        <SelectWrap>
                          <select
                            id="field-cityCode"
                            value={form.cityCode}
                            onChange={(event) => setField('cityCode', event.target.value)}
                            disabled={!form.provinceCode || cities.length === 0}
                            className={`${inputClass(Boolean(errors.cityCode))} appearance-none pl-9`}
                          >
                            <option value="">
                              {!form.provinceCode
                                ? 'اول استان را انتخاب کنید'
                                : cities.length === 0
                                  ? 'شهری ثبت نشده است'
                                  : 'انتخاب شهر'}
                            </option>
                            {cities.map((city) => (
                              <option key={city.code} value={city.code}>
                                {city.title}
                              </option>
                            ))}
                          </select>
                        </SelectWrap>
                      </Field>
                    </div>

                    <Field id="field-address" label="نشانی کامل پستی" required error={errors.address}>
                      <textarea
                        id="field-address"
                        value={form.address}
                        onChange={(event) => setField('address', event.target.value)}
                        rows={3}
                        placeholder="خیابان، کوچه، پلاک، واحد"
                        autoComplete="street-address"
                        className={`${inputClass(Boolean(errors.address))} resize-none leading-6`}
                      />
                    </Field>

                    <div className="sm:max-w-xs">
                      <Field id="field-postalCode" label="کد پستی" error={errors.postalCode} hint="۱۰ رقم — اختیاری">
                        <input
                          id="field-postalCode"
                          value={form.postalCode}
                          onChange={(event) =>
                            setField('postalCode', enDigits(event.target.value).replace(/\D/g, '').slice(0, 10))
                          }
                          dir="ltr"
                          inputMode="numeric"
                          maxLength={10}
                          placeholder="1234567890"
                          autoComplete="postal-code"
                          className={`${inputClass(Boolean(errors.postalCode))} text-left`}
                        />
                      </Field>
                    </div>
                  </div>
                </section>

                <section className="card-block overflow-hidden">
                  <SectionHead
                    icon={Truck}
                    title="روش ارسال"
                    subtitle="هزینه ارسال بر اساس وزن و مقصد محاسبه می‌شود."
                  />

                  <div className="p-4 sm:p-6">
                    <div className="flex items-start gap-3 rounded-2xl border-2 border-brand bg-brand/[0.04] p-4">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand text-white shadow-[0_10px_20px_-12px_rgba(197,22,28,0.95)]">
                        <Truck className="size-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-[13px] font-black text-ink">پست پیشتاز — سراسر کشور</p>
                          <span className="text-[13px] font-black text-brand">
                            {quoting ? (
                              <span className="flex items-center gap-1.5 text-[11px] font-bold text-zinc-500">
                                <Loader2 className="size-3.5 animate-spin" />
                                در حال محاسبه هزینه…
                              </span>
                            ) : (
                              toman(shipping)
                            )}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] leading-5 text-zinc-500">
                          ارسال به تمام نقاط کشور از طریق پست پیشتاز؛ تحویل معمولاً بین ۲ تا ۴ روز کاری.
                        </p>
                        {shippingHint && (
                          <p className="mt-2 text-[11px] leading-5 text-zinc-400">{shippingHint}</p>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 grid gap-2 sm:grid-cols-3">
                      {TRUST.map((item) => (
                        <div key={item.label} className="flex items-center gap-2 rounded-xl bg-surface/60 px-3 py-2">
                          <item.icon className="size-4 shrink-0 text-brand" />
                          <span className="text-[11px] font-bold text-zinc-400">{item.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>

                <div className="hidden items-center gap-3 lg:flex">
                  <Link href="/cart" className="btn btn-ghost rounded-xl px-5 py-3">
                    <ChevronRight className="size-4" />
                    بازگشت به سبد
                  </Link>
                  <button type="submit" className="btn btn-primary flex-1 rounded-xl py-3 text-sm">
                    ادامه و بازبینی سفارش
                    <ChevronLeft className="size-4" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <section className="card-block overflow-hidden">
                  <SectionHead
                    icon={ReceiptText}
                    title="بازبینی اطلاعات سفارش"
                    subtitle="اطلاعات را بررسی کنید و در صورت نیاز ویرایش کنید."
                    action={
                      <button
                        type="button"
                        onClick={() => goToStep(1)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-surface px-2.5 py-1.5 text-[11px] font-bold text-zinc-300 transition hover:text-brand"
                      >
                        <Pencil className="size-3.5" />
                        ویرایش اطلاعات
                      </button>
                    }
                  />

                  <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-6">
                    <ReviewBlock icon={UserRound} title="گیرنده">
                      <p className="font-bold text-ink">{form.name.trim()}</p>
                      <p dir="ltr" className="text-right">{normalizePhone(form.phone)}</p>
                    </ReviewBlock>

                    <ReviewBlock icon={Truck} title="روش ارسال">
                      <div className="flex items-center justify-between gap-2">
                        <span>پست پیشتاز — سراسر کشور</span>
                        <b className="text-ink">{toman(shipping)}</b>
                      </div>
                      <p className="text-[11px] text-zinc-500">تحویل معمولاً ۲ تا ۴ روز کاری</p>
                    </ReviewBlock>

                    <ReviewBlock icon={MapPin} title="نشانی تحویل" className="sm:col-span-2">
                      <p className="font-bold text-ink">
                        {[provinceTitle, cityTitle].filter(Boolean).join('، ') || 'نشانی تحویل'}
                      </p>
                      <p>{form.address.trim()}</p>
                      {form.postalCode.trim() && (
                        <p>
                          کد پستی: <span dir="ltr">{form.postalCode.trim()}</span>
                        </p>
                      )}
                    </ReviewBlock>
                  </div>
                </section>

                <section className="card-block overflow-hidden">
                  <SectionHead
                    icon={Lock}
                    title="پرداخت آنلاین"
                    subtitle="پرداخت از طریق درگاه امن بانکی انجام می‌شود."
                  />

                  <div className="p-4 sm:p-6">
                    <div className="flex items-start gap-3 rounded-2xl border border-line bg-surface/50 p-3.5">
                      <ShieldCheck className="mt-0.5 size-5 shrink-0 text-ok" />
                      <p className="text-[11.5px] leading-6 text-zinc-400">
                        پس از ثبت سفارش، مبلغ <b className="font-black text-ink">{toman(total)}</b> از طریق درگاه امن
                        بانکی دریافت می‌شود. اطلاعات سفارش شما نزد پی‌اس پاشا محفوظ می‌ماند.
                      </p>
                    </div>

                    <div className="mt-4 hidden items-center gap-3 lg:flex">
                      <button type="button" onClick={() => goToStep(1)} className="btn btn-ghost rounded-xl px-5 py-3">
                        <ChevronRight className="size-4" />
                        بازگشت
                      </button>
                      <button
                        type="submit"
                        disabled={busy || shortages.length > 0}
                        className="btn btn-primary flex-1 rounded-xl py-3 text-sm disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {busy ? (
                          <>
                            <Loader2 className="size-4 animate-spin" />
                            در حال ثبت سفارش…
                          </>
                        ) : (
                          <>
                            <Lock className="size-4" />
                            ثبت و پرداخت {toman(total)}
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </section>
              </>
            )}
          </form>

          <aside className="hidden lg:block">
            <div className="card-block sticky top-24 overflow-hidden">
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <h2 className="text-sm font-black text-ink">خلاصه سفارش</h2>
                <span className="chip bg-surface text-zinc-500">{fa(count)} کالا</span>
              </div>

              <div className="p-5">
                <ul className="space-y-3">
                  {items.map(({ line, product }) => (
                    <li key={line.slug} className="flex items-center gap-3">
                      <span className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-line bg-surface">
                        <Image
                          src={imageSrc(product.image)}
                          alt={product.name}
                          fill
                          unoptimized
                          sizes="48px"
                          className="object-contain p-1"
                        />
                        <span className="absolute -left-1 -top-1 grid size-5 place-items-center rounded-full bg-ink text-[10px] font-black text-panel">
                          {fa(line.qty)}
                        </span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12px] font-bold text-zinc-300">{product.name}</span>
                        <span className="mt-0.5 block text-[10.5px] text-zinc-500">
                          {fa(line.qty)} عدد × {toman(product.price)}
                        </span>
                      </span>
                      <span className="shrink-0 text-[12px] font-black text-ink">
                        {toman(product.price * line.qty)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 border-t border-line pt-4">{summaryBody}</div>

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

                <Link
                  href="/cart"
                  className="mt-4 flex items-center justify-center gap-1 text-[11px] font-bold text-zinc-500 transition hover:text-brand"
                >
                  <ChevronRight className="size-3.5" />
                  بازگشت به سبد خرید
                </Link>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Mobile sticky action bar with a collapsible order summary. */}
      {!loading && items.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 lg:hidden">
          {summaryOpen && (
            <div className="mx-3 mb-2 max-h-[62vh] overflow-y-auto rounded-2xl border border-line bg-panel p-4 shadow-[0_-20px_50px_-30px_rgba(16,18,24,0.6)]">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xs font-black text-ink">خلاصه سفارش</h2>
                <button
                  type="button"
                  onClick={() => setSummaryOpen(false)}
                  aria-label="بستن خلاصه سفارش"
                  className="grid size-7 place-items-center rounded-lg text-zinc-500 transition hover:bg-surface"
                >
                  <X className="size-4" />
                </button>
              </div>

              <ul className="space-y-2.5">
                {items.map(({ line, product }) => (
                  <li key={line.slug} className="flex items-center justify-between gap-2 text-[11.5px]">
                    <span className="min-w-0">
                      <span className="block truncate font-bold text-zinc-300">{product.name}</span>
                      <span className="mt-0.5 block text-[10.5px] text-zinc-500">
                        {fa(line.qty)} عدد × {toman(product.price)}
                      </span>
                    </span>
                    <span className="shrink-0 font-bold text-ink">{toman(product.price * line.qty)}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-3 border-t border-line pt-3">{summaryBody}</div>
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
                <span className="block truncate text-base font-black text-ink">{toman(total)}</span>
              </button>

              {step === 1 ? (
                <button type="submit" form="checkout-form" className="btn btn-primary rounded-xl px-5 py-3 text-sm">
                  ادامه
                  <ChevronLeft className="size-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={busy || shortages.length > 0}
                  className="btn btn-primary rounded-xl px-5 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busy ? <Loader2 className="size-4 animate-spin" /> : <Lock className="size-4" />}
                  {busy ? 'در حال ثبت…' : 'ثبت و پرداخت'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
