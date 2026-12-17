'use client';

import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Ticket, Trash2 } from 'lucide-react';
import { api, ApiError, type ApiCoupon } from '@/lib/api';
import { fa, toman } from '@/lib/format';
import { Alert, EmptyState, LoadingCard, Modal, PageHeader } from '@/components/admin/ui';

type Draft = {
  code: string;
  label: string;
  discountPercent: string;
  discountAmount: string;
  maxDiscount: string;
  expiresAt: string;
  isActive: boolean;
};

const emptyDraft: Draft = {
  code: '',
  label: '',
  discountPercent: '',
  discountAmount: '',
  maxDiscount: '',
  expiresAt: '',
  isActive: true,
};

function discountText(c: ApiCoupon) {
  if (c.discountPercent != null) return `${fa(c.discountPercent)}٪`;
  if (c.discountAmount != null) return toman(c.discountAmount);
  return '—';
}

function toLocalInput(seconds: number | null) {
  if (!seconds) return '';
  const d = new Date(seconds * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function faDateTime(seconds: number) {
  return new Date(seconds * 1000).toLocaleString('fa-IR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function isExpired(c: ApiCoupon) {
  return c.expiresAt != null && c.expiresAt * 1000 <= Date.now();
}

export default function AdminCoupons() {
  const [items, setItems] = useState<ApiCoupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [editing, setEditing] = useState<number | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const res = await api<{ data: ApiCoupon[] }>('/api/coupons');
      setItems(res.data);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'فهرست دریافت نشد.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function startEdit(c: ApiCoupon) {
    setMessage('');
    setError('');
    setEditing(c.id);
    setDraft({
      code: c.code,
      label: c.label,
      discountPercent: c.discountPercent != null ? String(c.discountPercent) : '',
      discountAmount: c.discountAmount != null ? String(c.discountAmount) : '',
      maxDiscount: c.maxDiscount != null ? String(c.maxDiscount) : '',
      expiresAt: toLocalInput(c.expiresAt),
      isActive: c.isActive,
    });
    setShowForm(true);
  }

  function startNew() {
    setMessage('');
    setError('');
    setEditing(null);
    setDraft(emptyDraft);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditing(null);
    setDraft(emptyDraft);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setMessage('');
    setBusy(true);
    const payload = {
      code: draft.code,
      label: draft.label,
      discount_percent: draft.discountPercent ? Number(draft.discountPercent) : null,
      discount_amount: draft.discountAmount ? Number(draft.discountAmount) : null,
      max_discount: draft.maxDiscount ? Number(draft.maxDiscount) : null,
      is_active: draft.isActive,
      expires_at: draft.expiresAt ? Math.floor(new Date(draft.expiresAt).getTime() / 1000) : null,
    };
    try {
      if (editing) {
        await api(`/api/coupons/${editing}`, { method: 'PATCH', json: payload });
        setMessage('کد تخفیف بروزرسانی شد.');
      } else {
        await api('/api/coupons', { method: 'POST', json: payload });
        setMessage('کد تخفیف ایجاد شد.');
      }
      closeForm();
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'ذخیره انجام نشد.');
    } finally {
      setBusy(false);
    }
  }

  async function remove(c: ApiCoupon) {
    if (!window.confirm(`کد «${c.code}» حذف شود؟`)) return;
    setMessage('');
    setError('');
    try {
      await api(`/api/coupons/${c.id}`, { method: 'DELETE' });
      setMessage('کد تخفیف حذف شد.');
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'حذف انجام نشد.');
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader title="کدهای تخفیف" subtitle="ساخت و مدیریت کدهای تخفیف فروشگاه">
        <span className="hidden rounded-full border border-line bg-panel px-3 py-2 text-[11px] font-bold text-zinc-500 sm:inline-flex">
          {fa(items.length)} کد
        </span>
        <button type="button" onClick={startNew} className="a-btn a-btn-primary">
          <Plus className="size-4" />
          کد جدید
        </button>
      </PageHeader>

      <Alert tone="ok">{message}</Alert>
      <Alert tone="error">{error}</Alert>

      {loading ? (
        <LoadingCard />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title="هنوز کد تخفیفی ساخته نشده است."
          hint="با دکمه «کد جدید» اولین کد تخفیف را ایجاد کنید."
        >
          <button type="button" onClick={startNew} className="a-btn a-btn-primary">
            <Plus className="size-4" />
            کد جدید
          </button>
        </EmptyState>
      ) : (
        <div className="a-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-right">
              <thead className="border-b border-line bg-surface/40">
                <tr>
                  <th className="a-th">کد</th>
                  <th className="a-th">عنوان</th>
                  <th className="a-th">تخفیف</th>
                  <th className="a-th">حداکثر تخفیف</th>
                  <th className="a-th">مهلت استفاده</th>
                  <th className="a-th">وضعیت</th>
                  <th className="a-th">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((c) => (
                  <tr key={c.id} className="transition hover:bg-surface/50">
                    <td className="a-td">
                      <span
                        className="inline-flex rounded-lg border border-brand/20 bg-brand/5 px-2.5 py-1 text-xs font-black text-brand"
                        dir="ltr"
                      >
                        {c.code}
                      </span>
                    </td>
                    <td className="a-td text-xs font-bold">{c.label}</td>
                    <td className="a-td">
                      <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 text-[11px] font-bold">
                        {discountText(c)}
                      </span>
                    </td>
                    <td className="a-td text-[11px] text-zinc-500">
                      {c.maxDiscount != null ? toman(c.maxDiscount) : '—'}
                    </td>
                    <td className="a-td">
                      {c.expiresAt != null ? (
                        <span className={`text-[11px] font-bold ${isExpired(c) ? 'text-red-600' : 'text-zinc-500'}`}>
                          {faDateTime(c.expiresAt)}
                        </span>
                      ) : (
                        <span className="text-[11px] text-zinc-500">بدون محدودیت</span>
                      )}
                    </td>
                    <td className="a-td">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                          !c.isActive
                            ? 'border-line bg-surface text-zinc-500'
                            : isExpired(c)
                              ? 'border-red-500/25 bg-red-500/10 text-red-600'
                              : 'border-emerald-500/25 bg-emerald-500/10 text-emerald-600'
                        }`}
                      >
                        {!c.isActive ? 'غیرفعال' : isExpired(c) ? 'منقضی' : 'فعال'}
                      </span>
                    </td>
                    <td className="a-td">
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => startEdit(c)} className="a-icon-btn" aria-label="ویرایش" title="ویرایش">
                          <Pencil className="size-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(c)}
                          className="a-icon-btn a-icon-btn-danger"
                          aria-label="حذف"
                          title="حذف"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={showForm}
        title={editing ? 'ویرایش کد تخفیف' : 'کد تخفیف جدید'}
        subtitle="کد را با درصد یا مبلغ مشخص تخفیف تعریف کنید."
        onClose={closeForm}
      >
        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="a-label">کد تخفیف</span>
              <input
                value={draft.code}
                onChange={(e) => setDraft({ ...draft, code: e.target.value })}
                placeholder="PS10"
                dir="ltr"
                required
                className="a-input"
              />
            </label>
            <label className="block">
              <span className="a-label">عنوان</span>
              <input
                value={draft.label}
                onChange={(e) => setDraft({ ...draft, label: e.target.value })}
                placeholder="تخفیف ۱۰ درصدی"
                required
                className="a-input"
              />
            </label>
            <label className="block">
              <span className="a-label">درصد تخفیف</span>
              <input
                value={draft.discountPercent}
                onChange={(e) => setDraft({ ...draft, discountPercent: e.target.value })}
                type="number"
                min={0}
                max={100}
                dir="ltr"
                placeholder="10"
                className="a-input"
              />
            </label>
            <label className="block">
              <span className="a-label">مبلغ تخفیف (تومان)</span>
              <input
                value={draft.discountAmount}
                onChange={(e) => setDraft({ ...draft, discountAmount: e.target.value })}
                type="number"
                min={0}
                dir="ltr"
                placeholder="50000"
                className="a-input"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="a-label">حداکثر تخفیف (تومان)</span>
              <input
                value={draft.maxDiscount}
                onChange={(e) => setDraft({ ...draft, maxDiscount: e.target.value })}
                type="number"
                min={0}
                dir="ltr"
                placeholder="200000"
                className="a-input"
              />
            </label>
            <div className="block sm:col-span-2">
              <span className="a-label">مهلت استفاده (تاریخ و ساعت انقضا)</span>
              <input
                value={draft.expiresAt}
                onChange={(e) => setDraft({ ...draft, expiresAt: e.target.value })}
                type="datetime-local"
                dir="ltr"
                className="a-input"
              />
              <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] text-zinc-500">
                  اگر خالی باشد، کد بدون محدودیت زمانی است.
                </span>
                {draft.expiresAt && (
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, expiresAt: '' })}
                    className="text-[10px] font-bold text-brand hover:underline"
                  >
                    حذف محدودیت زمانی
                  </button>
                )}
              </div>
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-line bg-surface/40 px-4 py-3">
            <span>
              <span className="block text-xs font-bold">وضعیت کد</span>
              <span className="block text-[10px] text-zinc-500">کد فعال در ثبت سفارش قابل استفاده است.</span>
            </span>
            <input
              type="checkbox"
              checked={draft.isActive}
              onChange={(e) => setDraft({ ...draft, isActive: e.target.checked })}
              className="size-4 accent-[var(--color-brand)]"
            />
          </label>

          <div className="flex items-center justify-end gap-2 border-t border-line pt-4">
            <button type="button" onClick={closeForm} className="a-btn a-btn-ghost">
              انصراف
            </button>
            <button type="submit" disabled={busy} className="a-btn a-btn-primary">
              {busy ? 'در حال ذخیره...' : 'ذخیره کد تخفیف'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
