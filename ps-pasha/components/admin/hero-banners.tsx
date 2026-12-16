'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, Eye, EyeOff } from 'lucide-react';
import { api, ApiError, type ApiHeroBanner } from '@/lib/api';

export default function AdminHeroBanners() {
  const [items, setItems] = useState<ApiHeroBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api<{ data: ApiHeroBanner[] }>('/api/hero-banners/admin');
      setItems(res.data);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'فهرست دریافت نشد.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  function onFile(file: File | null) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result !== 'string') return;
      try {
        await api('/api/hero-banners', { method: 'POST', json: { image: reader.result, sortOrder: items.length, isActive: true } });
        setMessage('بنر افزوده شد.');
        await load();
      } catch (e) {
        setError(e instanceof ApiError ? e.message : 'افزودن انجام نشد.');
      }
    };
    reader.readAsDataURL(file);
  }

  async function toggle(b: ApiHeroBanner) {
    try {
      await api(`/api/hero-banners/${b.id}`, { method: 'PATCH', json: { isActive: !b.isActive } });
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'تغییر انجام نشد.');
    }
  }

  async function remove(b: ApiHeroBanner) {
    if (!window.confirm('حذف بنر؟')) return;
    try {
      await api(`/api/hero-banners/${b.id}`, { method: 'DELETE' });
      setMessage('حذف شد.');
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'حذف انجام نشد.');
    }
  }

  async function move(b: ApiHeroBanner, dir: -1 | 1) {
    const idx = items.findIndex((x) => x.id === b.id);
    const swap = items[idx + dir];
    if (!swap) return;
    try {
      await api(`/api/hero-banners/${b.id}`, { method: 'PATCH', json: { sortOrder: swap.sortOrder } });
      await api(`/api/hero-banners/${swap.id}`, { method: 'PATCH', json: { sortOrder: b.sortOrder } });
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'جابجایی انجام نشد.');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-500">{items.length} بنر</p>
        <label className="btn btn-primary cursor-pointer">
          <Plus className="size-4" />افزودن بنر
          <input type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0] ?? null)} />
        </label>
      </div>
      {message && <p className="text-xs text-ok">{message}</p>}
      {error && <p className="text-xs text-red-400">{error}</p>}

      {loading && <p className="text-sm text-zinc-500">در حال بارگذاری...</p>}
      {!loading && items.length === 0 && (
        <div className="rounded-2xl border border-dashed border-line bg-panel p-8 text-center text-sm text-zinc-500">
          هنوز بنری اضافه نشده است. با دکمه «افزودن بنر» یک تصویر ۳×۱ اضافه کنید.
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((b, i) => (
          <div key={b.id} className="overflow-hidden rounded-2xl border border-line bg-panel">
            <img src={b.image} alt="" className="aspect-[3/1] w-full object-contain bg-black" />
            <div className="flex items-center justify-between p-3">
              <span className="text-xs text-zinc-500">#{b.sortOrder}</span>
              <div className="flex gap-2">
                <button onClick={() => move(b, -1)} disabled={i === 0} className="grid size-8 place-items-center rounded-lg border border-line text-zinc-400 hover:text-ink disabled:opacity-30">↑</button>
                <button onClick={() => move(b, 1)} disabled={i === items.length - 1} className="grid size-8 place-items-center rounded-lg border border-line text-zinc-400 hover:text-ink disabled:opacity-30">↓</button>
                <button onClick={() => toggle(b)} className="grid size-8 place-items-center rounded-lg border border-line text-zinc-400 hover:text-ink">
                  {b.isActive ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                </button>
                <button onClick={() => remove(b)} className="grid size-8 place-items-center rounded-lg border border-line text-red-400 hover:bg-red-500/10">
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
