'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  CalendarDays,
  CreditCard,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  ShoppingCart,
  Ticket,
  Truck,
  User,
} from 'lucide-react';
import { api, ApiError, type ApiOrder } from '@/lib/api';
import { faDate, statusLabel, statusStyle } from '@/lib/labels';
import { fa, toman } from '@/lib/format';
import { Alert, EmptyState, LoadingCard, Modal, PageHeader, SearchField } from '@/components/admin/ui';

const CHANGES = [
  { value: 'processing', label: 'در حال پردازش' },
  { value: 'shipped', label: 'ارسال شده' },
  { value: 'delivered', label: 'تحویل شده' },
  { value: 'cancelled', label: 'لغو شده' },
];

function InfoRow({
  icon: Icon,
  label,
  value,
  ltr,
  wide,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  ltr?: boolean;
  wide?: boolean;
}) {
  return (
    <div className={`flex items-start gap-2.5 rounded-xl border border-line bg-surface/40 p-3 ${wide ? 'sm:col-span-2' : ''}`}>
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-panel text-zinc-500">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] text-zinc-500">{label}</p>
        <p className="mt-0.5 break-words text-xs font-bold" dir={ltr ? 'ltr' : undefined}>
          {value}
        </p>
      </div>
    </div>
  );
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [detail, setDetail] = useState<ApiOrder | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api<{ data: ApiOrder[] }>('/api/orders');
      setOrders(result.data);
      setError('');
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'سفارش‌ها دریافت نشد.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function changeStatus(order: ApiOrder, status: string) {
    setBusyId(order.id);
    setError('');
    try {
      await api(`/api/orders/${order.id}/status`, { method: 'PATCH', json: { status } });
      setOrders((current) => current.map((item) => (item.id === order.id ? { ...item, status } : item)));
      if (detail?.id === order.id) setDetail({ ...detail, status });
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'تغییر وضعیت انجام نشد.');
    } finally {
      setBusyId('');
    }
  }

  const filtered = query.trim()
    ? orders.filter((o) =>
        (o.id + ' ' + o.customerName + ' ' + o.customerPhone + ' ' + o.address)
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
      )
    : orders;

  return (
    <div className="space-y-4">
      <PageHeader title="سفارش‌ها" subtitle="بررسی سفارش‌ها، تغییر وضعیت و مشاهده جزئیات ارسال">
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="جستجو: شماره، مشتری، تلفن، آدرس..."
          className="w-56 sm:w-80"
        />
        <button type="button" onClick={() => void load()} className="a-btn a-btn-ghost" disabled={loading}>
          <RefreshCw className={`size-4 ${loading ? 'animate-spin' : ''}`} />
          به‌روزرسانی
        </button>
      </PageHeader>

      <Alert tone="error">{error}</Alert>

      {loading ? (
        <LoadingCard label="در حال بارگذاری سفارش‌ها..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title={query.trim() ? 'سفارشی با این جستجو پیدا نشد.' : 'سفارشی ثبت نشده است.'}
          hint="با ثبت سفارش جدید توسط مشتری، سفارش‌ها اینجا نمایش داده می‌شوند."
        />
      ) : (
        <>
          <p className="text-[11px] font-bold text-zinc-500">{fa(filtered.length)} سفارش</p>
          <ul className="space-y-3">
            {filtered.map((order) => (
              <li key={order.id} className="a-card p-4 transition hover:border-brand/25 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-surface px-2.5 py-1 text-xs font-black" dir="ltr">
                      #{order.id}
                    </span>
                    <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${statusStyle(order.status)}`}>
                      {statusLabel(order.status)}
                    </span>
                    <span className="flex items-center gap-1 text-[11px] text-zinc-500">
                      <CalendarDays className="size-3.5" />
                      {faDate(order.createdAt)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-black text-brand">{toman(order.total)}</span>
                    <select
                      value={order.status}
                      disabled={busyId === order.id}
                      onChange={(event) => changeStatus(order, event.target.value)}
                      className="a-input w-auto py-1.5 text-[11px] font-bold"
                      aria-label="تغییر وضعیت سفارش"
                    >
                      {!CHANGES.some((change) => change.value === order.status) && (
                        <option value={order.status}>{statusLabel(order.status)}</option>
                      )}
                      {CHANGES.map((change) => (
                        <option key={change.value} value={change.value}>
                          {change.label}
                        </option>
                      ))}
                    </select>
                    <button type="button" onClick={() => setDetail(order)} className="a-btn a-btn-ghost py-1.5 text-[11px]">
                      جزئیات
                    </button>
                  </div>
                </div>

                <div className="mt-3 grid gap-2 rounded-xl border border-line bg-surface/40 p-3 text-xs sm:grid-cols-3">
                  <p className="flex items-center gap-1.5 text-zinc-500">
                    <User className="size-3.5 shrink-0" />
                    <span className="font-bold text-ink">{order.customerName}</span>
                  </p>
                  <p className="flex items-center gap-1.5 text-zinc-500" dir="ltr">
                    <Phone className="size-3.5 shrink-0" />
                    <span className="font-bold text-ink">{order.customerPhone}</span>
                  </p>
                  <p className="flex items-center gap-1.5 text-zinc-500 sm:col-span-3">
                    <MapPin className="size-3.5 shrink-0" />
                    <span className="line-clamp-1 text-ink">{order.address}</span>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <Modal
        open={detail !== null}
        title={`جزئیات سفارش ${detail?.id ?? ''}`}
        subtitle={detail ? faDate(detail.createdAt) : undefined}
        onClose={() => setDetail(null)}
        size="lg"
      >
        {detail && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${statusStyle(detail.status)}`}>
                {statusLabel(detail.status)}
              </span>
              <span className="text-base font-black text-brand">{toman(detail.total)}</span>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <InfoRow icon={User} label="مشتری" value={detail.customerName} />
              <InfoRow icon={Phone} label="تلفن" value={detail.customerPhone} ltr />
              <InfoRow icon={MapPin} label="آدرس" value={detail.address} wide />
              <InfoRow icon={MapPin} label="کد پستی" value={detail.postalCode ?? '—'} ltr />
              <InfoRow icon={Truck} label="روش ارسال" value={detail.shippingMethod ?? 'پست پیشتاز'} />
              <InfoRow icon={CreditCard} label="روش پرداخت" value={detail.paymentMethod} />
              <InfoRow icon={Ticket} label="کد تخفیف" value={detail.couponCode ?? '—'} ltr />
            </div>

            <div>
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-black">
                <Package className="size-4 text-brand" />
                اقلام سفارش
              </h3>
              <ul className="divide-y divide-line rounded-xl border border-line">
                {detail.items.map((item, i) => (
                  <li key={i} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
                    <span className="min-w-0">
                      <span className="font-bold">{item.name}</span>
                      <span className="ms-1.5 text-zinc-500">× {fa(item.quantity)}</span>
                    </span>
                    <span className="shrink-0 font-bold">{toman(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-1.5 rounded-xl border border-line bg-surface/50 p-4 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-500">جمع کالاها</span>
                <span>{toman(detail.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">تخفیف</span>
                <span className="text-emerald-600">− {toman(detail.discount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">هزینه ارسال</span>
                <span>{toman(detail.shipping)}</span>
              </div>
              <div className="mt-2 flex justify-between border-t border-line pt-2 text-sm font-black">
                <span>جمع کل</span>
                <span className="text-brand">{toman(detail.total)}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
              <span className="text-xs font-bold text-zinc-500">تغییر وضعیت سفارش</span>
              <select
                value={detail.status}
                disabled={busyId === detail.id}
                onChange={(event) => changeStatus(detail, event.target.value)}
                className="a-input w-44 py-1.5 text-xs font-bold"
                aria-label="وضعیت سفارش"
              >
                {!CHANGES.some((change) => change.value === detail.status) && (
                  <option value={detail.status}>{statusLabel(detail.status)}</option>
                )}
                {CHANGES.map((change) => (
                  <option key={change.value} value={change.value}>
                    {change.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
