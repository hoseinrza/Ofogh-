'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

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
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'تغییر وضعیت انجام نشد.');
    } finally {
      setBusyId('');
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-zinc-500">{orders.length.toLocaleString('fa-IR')} سفارش</p>
        <button type="button" onClick={load} className="btn btn-ghost">
          <RefreshCw className="size-4" />
          به‌روزرسانی
        </button>
      </div>

      {error && <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">{error}</p>}
      {loading && <p className="text-sm text-zinc-500">در حال بارگذاری...</p>}

      {!loading && orders.length === 0 && (
        <p className="rounded-2xl border border-line bg-panel p-8 text-center text-sm text-zinc-500">سفارشی ثبت نشده است.</p>
      )}

      <ul className="space-y-3">
        {orders.map((order) => (
          <li key={order.id} className="rounded-2xl border border-line bg-panel p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold" dir="ltr">
                  {order.id}
                </span>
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
                    <option key={change.value} value={change.value}>
                      {change.label}
                    </option>
                  ))}
                </select>
                <span className="text-sm font-extrabold">{toman(order.total)}</span>
              </div>
            </div>

            <div className="mt-3 grid gap-2 text-xs text-zinc-400 sm:grid-cols-2">
              <p>
                مشتری: <span className="font-bold text-zinc-300">{order.customerName}</span>
              </p>
              <p dir="ltr" className="sm:text-left">
                {order.customerPhone}
              </p>
            </div>

            <ul className="mt-3 space-y-1 border-t border-line pt-3 text-xs text-zinc-500">
              {order.items.map((item) => (
                <li key={`${order.id}-${item.name}`} className="flex items-center justify-between gap-2">
                  <span className="truncate">
                    {item.name} × {item.quantity.toLocaleString('fa-IR')}
                  </span>
                  <span>{toman(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
