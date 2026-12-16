'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, ChevronLeft, Search } from 'lucide-react';
import { api, ApiError, type ApiCategory } from '@/lib/api';

type Draft = { id: number | null; name: string; slug: string; icon: string; parentId: number | null };

export default function AdminCategories() {
  const [items, setItems] = useState<ApiCategory[]>([]);
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await api<{ data: ApiCategory[] }>('/api/categories');
      setItems(res.data);
    } catch {
      setError('فهرست دریافت نشد.');
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  function startCreate(parentId: number | null = null) {
    setDraft({ id: null, name: '', slug: '', icon: 'tag', parentId });
  }

  function startEdit(c: ApiCategory) {
    setDraft({ id: c.id, name: c.name, slug: c.slug, icon: c.icon, parentId: c.parentId });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    try {
      const payload: any = { name: draft.name, slug: draft.slug, icon: draft.icon, parent_id: draft.parentId };
      if (draft.id) {
        await api(`/api/categories/${draft.id}`, { method: 'PATCH', json: payload });
      } else {
        await api('/api/categories', { method: 'POST', json: payload });
      }
      setMessage('ذخیره شد.');
      setDraft(null);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'ذخیره انجام نشد.');
    }
  }

  async function remove(c: ApiCategory) {
    if (!window.confirm(`حذف «${c.name}»؟`)) return;
    try {
      await api(`/api/categories/${c.id}`, { method: 'DELETE' });
      setMessage('حذف شد.');
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'حذف انجام نشد.');
    }
  }

  const filtered = query.trim()
    ? items.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()))
    : items;

  // build tree
  const childrenOf = (parentId: number | null) =>
    filtered.filter((c) => (c.parentId ?? null) === parentId);

  function renderRows(parentId: number | null, depth: number) {
    return childrenOf(parentId).map((c) => (
      <div key={c.id}>
        <div
          className="flex items-center justify-between gap-3 rounded-xl border border-line bg-panel px-4 py-3"
          style={{ marginInlineStart: depth * 24 }}
        >
          <div className="flex items-center gap-2">
            {depth > 0 && <ChevronLeft className="size-3 text-zinc-500" />}
            <span className="font-bold">{c.name}</span>
            <span className="text-xs text-zinc-500" dir="ltr">{c.slug}</span>
            <span className="rounded-full bg-brand/15 px-2 py-0.5 text-[10px] text-brand">{c.count} محصول</span>
          </div>
          <div className="flex gap-2">
            <button onClick={() => startCreate(c.id)} className="grid size-8 place-items-center rounded-lg border border-line text-zinc-400 hover:text-ink" title="زیرمجموعه">
              <Plus className="size-4" />
            </button>
            <button onClick={() => startEdit(c)} className="grid size-8 place-items-center rounded-lg border border-line text-zinc-400 hover:text-ink">
              <Pencil className="size-4" />
            </button>
            <button onClick={() => remove(c)} className="grid size-8 place-items-center rounded-lg border border-line text-red-400 hover:bg-red-500/10">
              <Trash2 className="size-4" />
            </button>
          </div>
        </div>
        <div className="mt-2 space-y-2">{renderRows(c.id, depth + 1)}</div>
      </div>
    ));
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجوی دسته..."
            className="w-64 rounded-xl border border-line bg-panel py-2 pe-3 ps-9 text-sm outline-none focus:border-brand/70"
          />
        </div>
        <button onClick={() => startCreate(null)} className="btn btn-primary"><Plus className="size-4" />دسته جدید</button>
      </div>
      {message && <p className="text-xs text-ok">{message}</p>}
      {error && <p className="text-xs text-red-400">{error}</p>}

      {draft && (
        <form onSubmit={save} className="rounded-2xl border border-brand/40 bg-panel p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">{draft.id ? 'ویرایش دسته' : 'دسته جدید'}</h3>
            <button type="button" onClick={() => setDraft(null)}><X className="size-4" /></button>
          </div>
          <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="نام" required className="w-full rounded-xl border border-line bg-night px-3 py-2 text-sm" />
          <input value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} placeholder="slug" dir="ltr" required className="w-full rounded-xl border border-line bg-night px-3 py-2 text-sm" />
          <input value={draft.icon} onChange={(e) => setDraft({ ...draft, icon: e.target.value })} placeholder="icon" className="w-full rounded-xl border border-line bg-night px-3 py-2 text-sm" />
          <select
            value={draft.parentId ?? ''}
            onChange={(e) => setDraft({ ...draft, parentId: e.target.value ? Number(e.target.value) : null })}
            className="w-full rounded-xl border border-line bg-night px-3 py-2 text-sm"
          >
            <option value="">بدون والد (مجموعه اصلی)</option>
            {items.filter((c) => c.id !== draft.id).map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <button type="submit" className="btn btn-primary">ذخیره</button>
        </form>
      )}

      <div className="space-y-2">
        {renderRows(null, 0)}
        {filtered.filter((c) => c.parentId && !items.some((p) => p.id === c.parentId)).length === 0 && filtered.length === 0 && (
          <p className="text-sm text-zinc-500 text-center py-8">دسته‌ای یافت نشد.</p>
        )}
      </div>
    </div>
  );
}
