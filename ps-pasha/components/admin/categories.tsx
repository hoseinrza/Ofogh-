'use client';

import { useCallback, useEffect, useState } from 'react';
import { Folder, FolderTree, Pencil, Plus, Trash2 } from 'lucide-react';
import { api, ApiError, type ApiCategory } from '@/lib/api';
import { fa } from '@/lib/format';
import { Alert, EmptyState, LoadingCard, Modal, PageHeader, SearchField } from '@/components/admin/ui';

type Draft = { id: number | null; name: string; slug: string; icon: string; parentId: number | null };

export default function AdminCategories() {
  const [items, setItems] = useState<ApiCategory[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await api<{ data: ApiCategory[] }>('/api/categories');
      setItems(res.data);
    } catch {
      setError('فهرست دسته‌بندی‌ها دریافت نشد.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function startCreate(parentId: number | null = null) {
    setMessage('');
    setError('');
    setDraft({ id: null, name: '', slug: '', icon: 'tag', parentId });
  }

  function startEdit(c: ApiCategory) {
    setMessage('');
    setError('');
    setDraft({ id: c.id, name: c.name, slug: c.slug, icon: c.icon, parentId: c.parentId });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setBusy(true);
    setError('');
    try {
      const payload: Record<string, unknown> = {
        name: draft.name,
        slug: draft.slug,
        icon: draft.icon,
        parent_id: draft.parentId,
      };
      if (draft.id) {
        await api(`/api/categories/${draft.id}`, { method: 'PATCH', json: payload });
      } else {
        await api('/api/categories', { method: 'POST', json: payload });
      }
      setMessage(draft.id ? 'دسته‌بندی ویرایش شد.' : 'دسته‌بندی جدید ساخته شد.');
      setDraft(null);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'ذخیره انجام نشد.');
    } finally {
      setBusy(false);
    }
  }

  async function remove(c: ApiCategory) {
    if (!window.confirm(`دسته «${c.name}» حذف شود؟`)) return;
    setMessage('');
    setError('');
    try {
      await api(`/api/categories/${c.id}`, { method: 'DELETE' });
      setMessage('دسته‌بندی حذف شد.');
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'حذف انجام نشد.');
    }
  }

  const parentName = (id: number | null) => (id ? items.find((item) => item.id === id)?.name ?? '—' : '—');

  const row = (c: ApiCategory, depth = 0) => (
    <div
      key={c.id}
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-panel px-3.5 py-3 transition hover:border-brand/25"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
          {depth === 0 ? <FolderTree className="size-4" /> : <Folder className="size-4" />}
        </span>
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 text-sm font-bold">
            {c.name}
            <span className="rounded-full border border-line bg-surface px-2 py-0.5 text-[10px] font-bold text-zinc-500">
              {fa(c.count)} محصول
            </span>
          </p>
          <p className="mt-0.5 truncate text-[10px] text-zinc-500" dir="ltr">
            {c.slug}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => startCreate(c.id)} className="a-icon-btn" title="افزودن زیرمجموعه" aria-label="افزودن زیرمجموعه">
          <Plus className="size-4" />
        </button>
        <button type="button" onClick={() => startEdit(c)} className="a-icon-btn" title="ویرایش" aria-label="ویرایش">
          <Pencil className="size-4" />
        </button>
        <button type="button" onClick={() => remove(c)} className="a-icon-btn a-icon-btn-danger" title="حذف" aria-label="حذف">
          <Trash2 className="size-4" />
        </button>
      </div>
    </div>
  );

  const filtered = query.trim()
    ? items.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()))
    : items;

  const childrenOf = (parentId: number | null) =>
    items.filter((c) => (c.parentId ?? null) === parentId);

  function renderTree(parentId: number | null, depth: number): React.ReactNode {
    return childrenOf(parentId).map((c) => {
      const children = childrenOf(c.id);
      return (
        <div key={c.id}>
          {row(c, depth)}
          {children.length > 0 && (
            <div className="ms-4 mt-2 space-y-2 border-s-2 border-line ps-3">
              {renderTree(c.id, depth + 1)}
            </div>
          )}
        </div>
      );
    });
  }

  return (
    <div className="space-y-4">
      <PageHeader title="دسته‌بندی‌ها" subtitle="ساخت و ویرایش مجموعه‌ها و زیرمجموعه‌های فروشگاه">
        <SearchField value={query} onChange={setQuery} placeholder="جستجوی دسته..." className="w-48 sm:w-64" />
        <button type="button" onClick={() => startCreate(null)} className="a-btn a-btn-primary">
          <Plus className="size-4" />
          دسته جدید
        </button>
      </PageHeader>

      <Alert tone="ok">{message}</Alert>
      <Alert tone="error">{error}</Alert>

      {loading ? (
        <LoadingCard />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FolderTree}
          title={query.trim() ? 'دسته‌ای با این جستجو پیدا نشد.' : 'هنوز دسته‌بندی ثبت نشده است.'}
          hint="با دکمه «دسته جدید» اولین مجموعه را بسازید."
        />
      ) : query.trim() ? (
        <div className="space-y-2">
          {filtered.map((c) => (
            <div key={c.id}>
              {row(c)}
              {c.parentId && (
                <p className="mt-1 pe-1 text-[10px] text-zinc-500">زیرمجموعه: {parentName(c.parentId)}</p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">{renderTree(null, 0)}</div>
      )}

      <Modal
        open={draft !== null}
        title={draft?.id ? 'ویرایش دسته‌بندی' : 'دسته‌بندی جدید'}
        subtitle="نام، نامک و جایگاه دسته را مشخص کنید."
        onClose={() => setDraft(null)}
      >
        {draft && (
          <form onSubmit={save} className="space-y-4">
            <label className="block">
              <span className="a-label">نام دسته</span>
              <input
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="مثلاً کنسول‌های بازی"
                required
                className="a-input"
              />
            </label>
            <label className="block">
              <span className="a-label">نامک (slug)</span>
              <input
                value={draft.slug}
                onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                placeholder="playstation-consoles"
                dir="ltr"
                required
                className="a-input"
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="a-label">آیکن</span>
                <input
                  value={draft.icon}
                  onChange={(e) => setDraft({ ...draft, icon: e.target.value })}
                  placeholder="tag"
                  dir="ltr"
                  className="a-input"
                />
              </label>
              <label className="block">
                <span className="a-label">دسته والد</span>
                <select
                  value={draft.parentId ?? ''}
                  onChange={(e) => setDraft({ ...draft, parentId: e.target.value ? Number(e.target.value) : null })}
                  className="a-input"
                >
                  <option value="">بدون والد (مجموعه اصلی)</option>
                  {items
                    .filter((c) => c.id !== draft.id)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </label>
            </div>
            <div className="flex items-center justify-end gap-2 border-t border-line pt-4">
              <button type="button" onClick={() => setDraft(null)} className="a-btn a-btn-ghost">
                انصراف
              </button>
              <button type="submit" disabled={busy} className="a-btn a-btn-primary">
                {busy ? 'در حال ذخیره...' : 'ذخیره دسته'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
