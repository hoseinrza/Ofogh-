'use client';

import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Tags, Trash2 } from 'lucide-react';
import { api, ApiError, type ApiTag } from '@/lib/api';
import { fa } from '@/lib/format';
import { Alert, EmptyState, LoadingCard, Modal, PageHeader } from '@/components/admin/ui';

type Draft = { id: number | null; name: string; slug: string; description: string };

export default function AdminTags() {
  const [items, setItems] = useState<ApiTag[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await api<{ data: ApiTag[] }>('/api/tags');
      setItems(res.data);
    } catch {
      setError('فهرست تگ‌ها دریافت نشد.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function startCreate() {
    setMessage('');
    setError('');
    setDraft({ id: null, name: '', slug: '', description: '' });
  }

  function startEdit(t: ApiTag) {
    setMessage('');
    setError('');
    setDraft({ id: t.id, name: t.name, slug: t.slug, description: t.description });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setBusy(true);
    setError('');
    try {
      if (draft.id) {
        await api(`/api/tags/${draft.id}`, {
          method: 'PATCH',
          json: { name: draft.name, slug: draft.slug, description: draft.description },
        });
      } else {
        await api('/api/tags', {
          method: 'POST',
          json: { name: draft.name, slug: draft.slug, description: draft.description },
        });
      }
      setMessage(draft.id ? 'تگ ویرایش شد.' : 'تگ جدید ساخته شد.');
      setDraft(null);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'ذخیره انجام نشد.');
    } finally {
      setBusy(false);
    }
  }

  async function remove(t: ApiTag) {
    if (!window.confirm(`تگ «${t.name}» حذف شود؟`)) return;
    setMessage('');
    setError('');
    try {
      await api(`/api/tags/${t.id}`, { method: 'DELETE' });
      setMessage('تگ حذف شد.');
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'حذف انجام نشد.');
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader title="تگ‌ها" subtitle="برچسب‌هایی برای دسته‌بندی سریع‌تر و فیلتر محصولات">
        <span className="hidden rounded-full border border-line bg-panel px-3 py-2 text-[11px] font-bold text-zinc-500 sm:inline-flex">
          {fa(items.length)} تگ
        </span>
        <button type="button" onClick={startCreate} className="a-btn a-btn-primary">
          <Plus className="size-4" />
          تگ جدید
        </button>
      </PageHeader>

      <Alert tone="ok">{message}</Alert>
      <Alert tone="error">{error}</Alert>

      {loading ? (
        <LoadingCard />
      ) : items.length === 0 ? (
        <EmptyState icon={Tags} title="هنوز تگی ثبت نشده است." hint="با دکمه «تگ جدید» اولین برچسب را بسازید." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((t) => (
            <article key={t.id} className="a-card flex flex-col gap-3 p-4 transition hover:border-brand/25">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                    <Tags className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-black">{t.name}</h3>
                    <p className="mt-0.5 truncate text-[10px] text-zinc-500" dir="ltr">
                      {t.slug}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button type="button" onClick={() => startEdit(t)} className="a-icon-btn" aria-label="ویرایش" title="ویرایش">
                    <Pencil className="size-4" />
                  </button>
                  <button type="button" onClick={() => remove(t)} className="a-icon-btn a-icon-btn-danger" aria-label="حذف" title="حذف">
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
              <p className="line-clamp-2 min-h-8 text-[11px] leading-5 text-zinc-500">
                {t.description || 'بدون توضیحات'}
              </p>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={draft !== null}
        title={draft?.id ? 'ویرایش تگ' : 'تگ جدید'}
        subtitle="نام و نامک تگ را وارد کنید."
        onClose={() => setDraft(null)}
      >
        {draft && (
          <form onSubmit={save} className="space-y-4">
            <label className="block">
              <span className="a-label">نام تگ</span>
              <input
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="مثلاً تخفیف ویژه"
                required
                className="a-input"
              />
            </label>
            <label className="block">
              <span className="a-label">نامک (slug)</span>
              <input
                value={draft.slug}
                onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                placeholder="special-offer"
                dir="ltr"
                required
                className="a-input"
              />
            </label>
            <label className="block">
              <span className="a-label">توضیحات</span>
              <textarea
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                rows={3}
                placeholder="توضیح کوتاه درباره این تگ"
                className="a-input resize-none"
              />
            </label>
            <div className="flex items-center justify-end gap-2 border-t border-line pt-4">
              <button type="button" onClick={() => setDraft(null)} className="a-btn a-btn-ghost">
                انصراف
              </button>
              <button type="submit" disabled={busy} className="a-btn a-btn-primary">
                {busy ? 'در حال ذخیره...' : 'ذخیره تگ'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
