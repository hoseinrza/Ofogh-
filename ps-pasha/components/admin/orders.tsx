'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { api, ApiError, type ApiOrder } from '@/lib/api';
import { faDate, statusLabel, statusStyle } from '@/lib/labels';
import { toman } from '@/lib/format';

const CHANGES = [
  { value: 'processing', label: 'در حال پردازش' },
  { value: 'shipped', label: 'ارسال شده' },
  { value: 'delivered', label: 'تحویل شده' },
  { value: 'cancelled', label: 'لغو شده' },
];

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

  useEffect(() => { void load(); }, [load]);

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
    ? orders.filter((o) => (o.id + ' ' + o.customerName + ' ' + o.customerPhone + ' ' + o.address).toLowerCase().includes(query.trim().toLowerCase()))
    : orders;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="جستجوی سفارش (شماره، مشتری، تلفن، آدرس)..."
          className="w-72 rounded-xl border border-line bg-panel px-3 py-2 text-sm outline-none focus:border-brand/70"
        />
        <div className="flex items-center gap-3">
          <p className="text-sm text-zinc-500">{filtered.length.toLocaleString('fa-IR')} سفارش</p>
          <button type="button" onClick={load} className="btn btn-ghost">
            <RefreshCw className="size-4" />
            به‌روزرسانی
          </button>
        </div>
      </div>

      {error && <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">{error}</p>}
      {loading && <p className="text-sm text-zinc-500">در حال بارگذاری...</p>}

      {!loading && filtered.length === 0 && (
        <p className="rounded-2xl border border-line bg-panel p-8 text-center text-sm text-zinc-500">سفارشی ثبت نشده است.</p>
      )}

      <ul className="space-y-3">
        {filtered.map((order) => (
          <li key={order.id} className="rounded-2xl border border-line bg-panel p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold" dir="ltr">{order.id}</span>
                <span className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${statusStyle(order.status)}`}>
                  {statusLabel(order.status)}
                </span>
                <span className="text-xs text-zinc-500">{faDate(order.createdAt)}</span>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={order.status}
                  disabled={busyId === order.id}
                  onChange={(event) => changeStatus(order, event.target.value)}
                  className="rounded-xl border border-line bg-night px-2 py-1.5 text-xs outline-none focus:border-brand/70"
                  aria-label="تغییر وضعیت سفارش"
                >
                  {!CHANGES.some((change) => change.value === order.status) && (
                    <option value={order.status}>{statusLabel(order.status)}</option>
                  )}
                  {CHANGES.map((change) => (
                    <option key={change.value} value={change.value}>{change.label}</option>
                  ))}
                </select>
                <span className="text-sm font-extrabold">{toman(order.total)}</span>
                <button type="button" onClick={() => setDetail(order)} className="btn btn-ghost text-xs">جزئیات</button>
              </div>
            </div>

            <div className="mt-3 grid gap-2 text-xs text-zinc-400 sm:grid-cols-2">
              <p>مشتری: <span className="font-bold text-zinc-300">{order.customerName}</span></p>
              <p dir="ltr" className="sm:text-left">{order.customerPhone}</p>
              <p className="sm:col-span-2">آدرس: <span className="text-zinc-300">{order.address}</span></p>
            </div>
          </li>
        ))}
      </ul>

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setDetail(null)}>
          <div className="max-h-[85vh] w-full max-w-2xl overflow-auto rounded-2xl border border-line bg-panel p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black">جزئیات سفارش {detail.id}</h2>
              <button onClick={() => setDetail(null)}><X className="size-5" /></button>
            </div>

            <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <p><span className="text-zinc-500">مشتری:</span> {detail.customerName}</p>
              <p dir="ltr"><span className="text-zinc-500">تلفن:</span> {detail.customerPhone}</p>
              <p className="sm:col-span-2"><span className="text-zinc-500">آدرس:</span> {detail.address}</p>
              <p><span className="text-zinc-500">پست:</span> {detail.postalCode ?? '—'}</p>
              <p><span className="text-zinc-500">روش ارسال:</span> {detail.shippingMethod ?? 'پست پیشتاز'}</p>
              <p><span className="text-zinc-500">پرداخت:</span> {detail.paymentMethod}</p>
              <p><span className="text-zinc-500">کد تخفیف:</span> {detail.couponCode ?? '—'}</p>
              <p><span className="text-zinc-500">تاریخ:</span> {faDate(detail.createdAt)}</p>
            </div>

            <div className="mt-4 border-t border-line pt-4">
              <h3 className="mb-2 text-sm font-bold">اقلام</h3>
              <ul className="space-y-1 text-sm">
                {detail.items.map((item, i) => (
                  <li key={i} className="flex items-center justify-between gap-2">
                    <span>{item.name} × {item.quantity.toLocaleString('fa-IR')}</span>
                    <span>{toman(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4 border-t border-line pt-4 space-y-1 text-sm">
              <div className="flex justify-between"><span className="text-zinc-500">جمع کالاها</span><span>{toman(detail.subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-zinc-500">تخفیف</span><span>{toman(detail.discount)}</span></div>
              <div className="flex justify-between"><span className="text-zinc-500">ارسال</span><span>{toman(detail.shipping)}</span></div>
              <div className="flex justify-between font-extrabold"><span>جمع کل</span><span>{toman(detail.total)}</span></div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <span className="text-sm text-zinc-500">وضعیت:</span>
              <select
                value={detail.status}
                disabled={busyId === detail.id}
                onChange={(event) => changeStatus(detail, event.target.value)}
                className="rounded-xl border border-line bg-night px-2 py-1.5 text-xs outline-none focus:border-brand/70"
              >
                {!CHANGES.some((change) => change.value === detail.status) && (
                  <option value={detail.status}>{statusLabel(detail.status)}</option>
                )}
                {CHANGES.map((change) => (
                  <option key={change.value} value={change.value}>{change.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
