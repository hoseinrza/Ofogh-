'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { api, ApiError, type ApiTag } from '@/lib/api';

type Draft = { id: number | null; name: string; slug: string; description: string };

export default function AdminTags() {
  const [items, setItems] = useState<ApiTag[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await api<{ data: ApiTag[] }>('/api/tags');
      setItems(res.data);
    } catch {
      setError('فهرست دریافت نشد.');
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  function startCreate() { setDraft({ id: null, name: '', slug: '', description: '' }); }
  function startEdit(t: ApiTag) { setDraft({ id: t.id, name: t.name, slug: t.slug, description: t.description }); }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    try {
      if (draft.id) {
        await api(`/api/tags/${draft.id}`, { method: 'PATCH', json: { name: draft.name, slug: draft.slug, description: draft.description } });
      } else {
        await api('/api/tags', { method: 'POST', json: { name: draft.name, slug: draft.slug, description: draft.description } });
      }
      setMessage('ذخیره شد.');
      setDraft(null);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'ذخیره انجام نشد.');
    }
  }

  async function remove(t: ApiTag) {
    if (!window.confirm(`حذف «${t.name}»؟`)) return;
    try {
      await api(`/api/tags/${t.id}`, { method: 'DELETE' });
      setMessage('حذف شد.');
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'حذف انجام نشد.');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-500">{items.length} تگ</p>
        <button onClick={startCreate} className="btn btn-primary"><Plus className="size-4" />تگ جدید</button>
      </div>
      {message && <p className="text-xs text-ok">{message}</p>}
      {error && <p className="text-xs text-red-400">{error}</p>}

      {draft && (
        <form onSubmit={save} className="rounded-2xl border border-brand/40 bg-panel p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">{draft.id ? 'ویرایش' : 'جدید'}</h3>
            <button type="button" onClick={() => setDraft(null)}><X className="size-4" /></button>
          </div>
          <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="نام" required className="w-full rounded-xl border border-line bg-night px-3 py-2 text-sm" />
          <input value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} placeholder="slug" dir="ltr" required className="w-full rounded-xl border border-line bg-night px-3 py-2 text-sm" />
          <textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} rows={3} placeholder="توضیحات" className="w-full rounded-xl border border-line bg-night px-3 py-2 text-sm" />
          <button type="submit" className="btn btn-primary">ذخیره</button>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-line bg-panel">
        <table className="w-full text-right text-sm">
          <thead className="border-b border-line text-xs text-zinc-500">
            <tr>
              <th className="px-4 py-3">نام</th>
              <th className="px-4 py-3">slug</th>
              <th className="px-4 py-3">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.map((t) => (
              <tr key={t.id}>
                <td className="px-4 py-3 font-bold">{t.name}</td>
                <td className="px-4 py-3 text-xs" dir="ltr">{t.slug}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => startEdit(t)} className="grid size-8 place-items-center rounded-lg border border-line text-zinc-400 hover:text-ink"><Pencil className="size-4" /></button>
                    <button onClick={() => remove(t)} className="grid size-8 place-items-center rounded-lg border border-line text-red-400 hover:bg-red-500/10"><Trash2 className="size-4" /></button>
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
