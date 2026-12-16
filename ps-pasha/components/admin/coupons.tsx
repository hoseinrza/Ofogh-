'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { api, ApiError, type ApiCoupon } from '@/lib/api';

type Draft = {
  code: string;
  label: string;
  discountPercent: string;
  discountAmount: string;
  maxDiscount: string;
  isActive: boolean;
};

const emptyDraft: Draft = { code: '', label: '', discountPercent: '', discountAmount: '', maxDiscount: '', isActive: true };

export default function AdminCoupons() {
  const [items, setItems] = useState<ApiCoupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [editing, setEditing] = useState<number | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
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

  useEffect(() => { void load(); }, [load]);

  function startEdit(c: ApiCoupon) {
    setEditing(c.id);
    setDraft({
      code: c.code,
      label: c.label,
      discountPercent: c.discountPercent != null ? String(c.discountPercent) : '',
      discountAmount: c.discountAmount != null ? String(c.discountAmount) : '',
      maxDiscount: c.maxDiscount != null ? String(c.maxDiscount) : '',
      isActive: c.isActive,
    });
    setShowForm(true);
  }

  function startNew() {
    setEditing(null);
    setDraft(emptyDraft);
    setShowForm(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setMessage('');
    const payload = {
      code: draft.code,
      label: draft.label,
      discount_percent: draft.discountPercent ? Number(draft.discountPercent) : null,
      discount_amount: draft.discountAmount ? Number(draft.discountAmount) : null,
      max_discount: draft.maxDiscount ? Number(draft.maxDiscount) : null,
      is_active: draft.isActive,
    };
    try {
      if (editing) {
        await api(`/api/coupons/${editing}`, { method: 'PATCH', json: payload });
        setMessage('کد تخفیف بروزرسانی شد.');
      } else {
        await api('/api/coupons', { method: 'POST', json: payload });
        setMessage('کد تخفیف ایجاد شد.');
      }
      setShowForm(false);
      setEditing(null);
      setDraft(emptyDraft);
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'ذخیره انجام نشد.');
    }
  }

  async function remove(c: ApiCoupon) {
    if (!window.confirm(`کد «${c.code}» حذف شود؟`)) return;
    try {
      await api(`/api/coupons/${c.id}`, { method: 'DELETE' });
      setMessage('حذف شد.');
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'حذف انجام نشد.');
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-500">{items.length} کد تخفیف</p>
        <button onClick={startNew} className="btn btn-primary">
          <Plus className="size-4" />کد جدید
        </button>
      </div>
      {message && <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-ok">{message}</p>}
      {error && <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">{error}</p>}

      {showForm && (
        <form onSubmit={save} className="rounded-2xl border border-line bg-panel p-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs text-zinc-400">کد</span>
              <input value={draft.code} onChange={(e) => setDraft({ ...draft, code: e.target.value })} required dir="ltr" className="w-full rounded-xl border border-line bg-panel px-3 py-2 text-sm outline-none focus:border-brand/70" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-zinc-400">عنوان</span>
              <input value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} required className="w-full rounded-xl border border-line bg-panel px-3 py-2 text-sm outline-none focus:border-brand/70" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-zinc-400">درصد تخفیف</span>
              <input value={draft.discountPercent} onChange={(e) => setDraft({ ...draft, discountPercent: e.target.value })} type="number" min={0} max={100} dir="ltr" className="w-full rounded-xl border border-line bg-panel px-3 py-2 text-sm outline-none focus:border-brand/70" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-zinc-400">مبلغ تخفیف (تومان)</span>
              <input value={draft.discountAmount} onChange={(e) => setDraft({ ...draft, discountAmount: e.target.value })} type="number" min={0} dir="ltr" className="w-full rounded-xl border border-line bg-panel px-3 py-2 text-sm outline-none focus:border-brand/70" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-zinc-400">حداکثر تخفیف (تومان)</span>
              <input value={draft.maxDiscount} onChange={(e) => setDraft({ ...draft, maxDiscount: e.target.value })} type="number" min={0} dir="ltr" className="w-full rounded-xl border border-line bg-panel px-3 py-2 text-sm outline-none focus:border-brand/70" />
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={draft.isActive} onChange={(e) => setDraft({ ...draft, isActive: e.target.checked })} className="size-4 accent-[var(--color-brand)]" />
              فعال
            </label>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn btn-primary">ذخیره</button>
            <button type="button" onClick={() => { setShowForm(false); setEditing(null); setDraft(emptyDraft); }} className="btn btn-ghost">انصراف</button>
          </div>
        </form>
      )}

      {loading && <p className="text-sm text-zinc-500">در حال بارگذاری...</p>}
      <div className="overflow-x-auto rounded-2xl border border-line bg-panel">
        <table className="w-full min-w-[640px] text-right text-sm">
          <thead className="border-b border-line text-xs text-zinc-500">
            <tr>
              <th className="px-4 py-3 font-bold">کد</th>
              <th className="px-4 py-3 font-bold">عنوان</th>
              <th className="px-4 py-3 font-bold">درصد</th>
              <th className="px-4 py-3 font-bold">مبلغ</th>
              <th className="px-4 py-3 font-bold">وضعیت</th>
              <th className="px-4 py-3 font-bold">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.map((c) => (
              <tr key={c.id} className="hover:bg-surface/60">
                <td className="px-4 py-3 font-bold" dir="ltr">{c.code}</td>
                <td className="px-4 py-3 text-xs text-zinc-400">{c.label}</td>
                <td className="px-4 py-3 text-xs">{c.discountPercent != null ? `${c.discountPercent}%` : '—'}</td>
                <td className="px-4 py-3 text-xs">{c.discountAmount != null ? c.discountAmount.toLocaleString('fa-IR') : '—'}</td>
                <td className="px-4 py-3 text-xs">{c.isActive ? 'فعال' : 'غیرفعال'}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button onClick={() => startEdit(c)} className="grid size-8 place-items-center rounded-lg border border-line text-zinc-400 hover:text-ink" aria-label="ویرایش">
                      <Pencil className="size-4" />
                    </button>
                    <button onClick={() => remove(c)} className="grid size-8 place-items-center rounded-lg border border-line text-red-400 hover:bg-red-500/10" aria-label="حذف">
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
  );
}
