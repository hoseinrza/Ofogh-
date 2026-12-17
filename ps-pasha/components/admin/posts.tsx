'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CalendarDays,
  ExternalLink,
  Eye,
  EyeOff,
  ImagePlus,
  Newspaper,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { api, ApiError, type ApiPost } from '@/lib/api';
import { fa } from '@/lib/format';
import { formatDate } from '@/lib/blog';
import BlogCover from '@/components/blog-cover';
import { Alert, EmptyState, LoadingCard, Modal, PageHeader, SearchField } from '@/components/admin/ui';

type Draft = {
  id: number | null;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  cover: string;
  publishedAt: string;
  isPublished: boolean;
};

function today() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => (typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('bad file')));
    reader.onerror = () => reject(new Error('bad file'));
    reader.readAsDataURL(file);
  });
}

export default function AdminPosts() {
  const [items, setItems] = useState<ApiPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await api<{ data: ApiPost[] }>('/api/posts/admin');
      setItems(res.data);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'فهرست نوشته‌ها دریافت نشد.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((p) => p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q));
  }, [items, query]);

  const publishedCount = items.filter((p) => p.isPublished).length;

  function startCreate() {
    setMessage('');
    setError('');
    setFormError('');
    setSlugTouched(false);
    setDraft({
      id: null,
      title: '',
      slug: '',
      excerpt: '',
      body: '',
      cover: '',
      publishedAt: today(),
      isPublished: true,
    });
  }

  function startEdit(p: ApiPost) {
    setMessage('');
    setError('');
    setFormError('');
    setSlugTouched(true);
    setDraft({
      id: p.id,
      title: p.title,
      slug: p.slug,
      excerpt: p.excerpt,
      body: p.body,
      cover: p.cover || '',
      publishedAt: (p.publishedAt || today()).slice(0, 10),
      isPublished: p.isPublished,
    });
  }

  function setTitle(value: string) {
    setDraft((current) => {
      if (!current) return current;
      const next = { ...current, title: value };
      if (!current.id && !slugTouched) next.slug = slugify(value);
      return next;
    });
  }

  async function onCoverFile(file: File | null) {
    if (!file || !draft) return;
    setFormError('');
    setUploading(true);
    try {
      const dataUrl = await readFile(file);
      setDraft((current) => (current ? { ...current, cover: dataUrl } : current));
    } catch {
      setFormError('خواندن فایل تصویر انجام نشد.');
    } finally {
      setUploading(false);
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    const slug = draft.slug.trim();
    if (!draft.title.trim()) {
      setFormError('عنوان نوشته را وارد کنید.');
      return;
    }
    if (!slug) {
      setFormError('نامک (slug) را وارد کنید؛ مثلاً ps5-buying-guide.');
      return;
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      setFormError('نامک (slug) فقط می‌تواند شامل حروف انگلیسی کوچک، عدد و خط تیره باشد.');
      return;
    }
    if (!draft.publishedAt) {
      setFormError('تاریخ انتشار را انتخاب کنید.');
      return;
    }
    if (!draft.body.trim()) {
      setFormError('متن نوشته را وارد کنید.');
      return;
    }

    setBusy(true);
    setFormError('');
    try {
      const payload = {
        title: draft.title.trim(),
        slug,
        excerpt: draft.excerpt.trim(),
        body: draft.body.trim(),
        cover: draft.cover.trim(),
        published_at: draft.publishedAt,
        is_published: draft.isPublished,
      };
      if (draft.id) {
        await api(`/api/posts/${draft.id}`, { method: 'PATCH', json: payload });
      } else {
        await api('/api/posts', { method: 'POST', json: payload });
      }
      setMessage(draft.id ? 'نوشته ویرایش شد.' : 'نوشته جدید ساخته شد.');
      setDraft(null);
      await load();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'ذخیره انجام نشد.');
    } finally {
      setBusy(false);
    }
  }

  async function toggle(p: ApiPost) {
    setMessage('');
    setError('');
    try {
      await api(`/api/posts/${p.id}`, { method: 'PATCH', json: { is_published: !p.isPublished } });
      setMessage(p.isPublished ? 'نوشته به پیش‌نویس منتقل شد.' : 'نوشته منتشر شد.');
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'تغییر وضعیت انجام نشد.');
    }
  }

  async function remove(p: ApiPost) {
    if (!window.confirm(`نوشته «${p.title}» حذف شود؟`)) return;
    setMessage('');
    setError('');
    try {
      await api(`/api/posts/${p.id}`, { method: 'DELETE' });
      setMessage('نوشته حذف شد.');
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'حذف انجام نشد.');
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader title="وبلاگ" subtitle="نوشته‌ها و مقاله‌های وبلاگ فروشگاه را بنویسید و مدیریت کنید">
        <span className="hidden rounded-full border border-line bg-panel px-3 py-2 text-[11px] font-bold text-zinc-500 sm:inline-flex">
          {fa(items.length)} نوشته · {fa(publishedCount)} منتشرشده
        </span>
        <button type="button" onClick={startCreate} className="a-btn a-btn-primary">
          <Plus className="size-4" />
          نوشته جدید
        </button>
      </PageHeader>

      <Alert tone="ok">{message}</Alert>
      <Alert tone="error">{error}</Alert>

      {loading ? (
        <LoadingCard />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Newspaper}
          title="هنوز نوشته‌ای ثبت نشده است."
          hint="با دکمه «نوشته جدید» اولین مقاله وبلاگ را بنویسید و منتشر کنید."
        >
          <button type="button" onClick={startCreate} className="a-btn a-btn-primary">
            <Plus className="size-4" />
            نوشته جدید
          </button>
        </EmptyState>
      ) : (
        <>
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="جستجو در عنوان یا نامک نوشته‌ها..."
            className="max-w-md"
          />

          {filtered.length === 0 ? (
            <EmptyState icon={Newspaper} title="نوشته‌ای با این عنوان پیدا نشد." hint="عبارت جستجو را تغییر دهید." />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((p) => (
                <article key={p.id} className="a-card flex flex-col overflow-hidden transition hover:border-brand/25">
                  <div className="relative">
                    <BlogCover src={p.cover} alt={p.title} className="aspect-[16/9]" />
                    <span
                      className={`absolute right-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold shadow ${
                        p.isPublished ? 'bg-emerald-500 text-white' : 'bg-black/70 text-white/85'
                      }`}
                    >
                      {p.isPublished ? 'منتشرشده' : 'پیش‌نویس'}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col gap-2 p-4">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-zinc-500">
                      <CalendarDays className="size-3.5" />
                      {formatDate(p.publishedAt) || 'بدون تاریخ'}
                    </div>
                    <h3 className="line-clamp-2 text-sm font-black leading-6">{p.title}</h3>
                    <p className="line-clamp-2 text-[11px] leading-5 text-zinc-500">{p.excerpt || 'بدون خلاصه'}</p>
                    <p className="truncate text-[10px] text-zinc-500" dir="ltr">
                      /blog/{p.slug}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3">
                      <Link
                        href={`/blog/${p.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-brand hover:underline"
                      >
                        <ExternalLink className="size-3.5" />
                        مشاهده در سایت
                      </Link>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggle(p)}
                          className="a-icon-btn"
                          title={p.isPublished ? 'تبدیل به پیش‌نویس' : 'انتشار'}
                          aria-label={p.isPublished ? 'تبدیل به پیش‌نویس' : 'انتشار'}
                        >
                          {p.isPublished ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => startEdit(p)}
                          className="a-icon-btn"
                          title="ویرایش"
                          aria-label="ویرایش"
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(p)}
                          className="a-icon-btn a-icon-btn-danger"
                          title="حذف"
                          aria-label="حذف"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      <Modal
        open={draft !== null}
        title={draft?.id ? 'ویرایش نوشته' : 'نوشته جدید'}
        subtitle="عنوان، خلاصه و متن مقاله را وارد کنید. هر خط جدید در متن، یک پاراگراف می‌شود."
        onClose={() => !busy && setDraft(null)}
        size="lg"
      >
        {draft && (
          <form onSubmit={save} noValidate className="space-y-4">
            <Alert tone="error">{formError}</Alert>

            <label className="block">
              <span className="a-label">عنوان نوشته</span>
              <input
                value={draft.title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثلاً راهنمای خرید پلی‌استیشن ۵"
                maxLength={200}
                className="a-input"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="a-label">نامک (slug)</span>
                <input
                  value={draft.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setDraft({ ...draft, slug: e.target.value });
                  }}
                  placeholder="ps5-buying-guide"
                  dir="ltr"
                  maxLength={200}
                  className="a-input"
                />
                <span className="mt-1 block text-[10px] leading-5 text-zinc-500">
                  آدرس نوشته: <span dir="ltr">/blog/{draft.slug || 'slug'}</span>
                </span>
              </label>
              <label className="block">
                <span className="a-label">تاریخ انتشار</span>
                <input
                  type="date"
                  value={draft.publishedAt}
                  onChange={(e) => setDraft({ ...draft, publishedAt: e.target.value })}
                  dir="ltr"
                  className="a-input"
                />
              </label>
            </div>

            <label className="block">
              <span className="a-label">خلاصه</span>
              <textarea
                value={draft.excerpt}
                onChange={(e) => setDraft({ ...draft, excerpt: e.target.value })}
                rows={2}
                maxLength={1000}
                placeholder="یک یا دو جمله کوتاه که در کارت نوشته و زیر عنوان نمایش داده می‌شود."
                className="a-input resize-none"
              />
            </label>

            <label className="block">
              <span className="a-label">متن نوشته</span>
              <textarea
                value={draft.body}
                onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                rows={10}
                placeholder="متن کامل مقاله؛ برای شروع پاراگراف جدید یک خط خالی بگذارید یا Enter بزنید."
                className="a-input resize-y leading-7"
              />
            </label>

            <div>
              <span className="a-label">تصویر کاور</span>
              {draft.cover ? (
                <div className="relative overflow-hidden rounded-xl border border-line">
                  <img src={draft.cover} alt="پیش‌نمایش کاور" className="aspect-[16/9] w-full bg-surface object-cover" />
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, cover: '' })}
                    className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-lg bg-black/70 px-2 py-1 text-[10px] font-bold text-white transition hover:bg-black"
                  >
                    <X className="size-3.5" />
                    حذف تصویر
                  </button>
                </div>
              ) : (
                <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-surface px-4 py-7 text-center transition hover:border-brand/50">
                  <ImagePlus className="size-6 text-brand" />
                  <span className="text-[11px] font-bold">{uploading ? 'در حال خواندن تصویر...' : 'انتخاب تصویر کاور'}</span>
                  <span className="text-[10px] leading-5 text-zinc-500">
                    نسبت پیشنهادی ۱۶:۹ — اگر تصویری انتخاب نکنید، طرح گرافیکی برند نمایش داده می‌شود.
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => {
                      void onCoverFile(e.target.files?.[0] ?? null);
                      e.target.value = '';
                    }}
                  />
                </label>
              )}
              <label className="mt-2 block">
                <span className="mb-1 block text-[10px] text-zinc-500">یا آدرس تصویر (URL):</span>
                <input
                  value={draft.cover.startsWith('data:') ? '' : draft.cover}
                  onChange={(e) => setDraft({ ...draft, cover: e.target.value })}
                  placeholder="https://example.com/cover.jpg"
                  dir="ltr"
                  maxLength={2000}
                  className="a-input"
                />
              </label>
            </div>

            <label className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface px-3 py-2.5">
              <span>
                <span className="block text-xs font-bold">انتشار در وبلاگ</span>
                <span className="block text-[10px] text-zinc-500">نوشته‌های پیش‌نویس در سایت نمایش داده نمی‌شوند.</span>
              </span>
              <input
                type="checkbox"
                checked={draft.isPublished}
                onChange={(e) => setDraft({ ...draft, isPublished: e.target.checked })}
                className="size-4 accent-[var(--color-brand)]"
              />
            </label>

            <div className="flex items-center justify-end gap-2 border-t border-line pt-4">
              <button type="button" onClick={() => setDraft(null)} disabled={busy} className="a-btn a-btn-ghost">
                انصراف
              </button>
              <button type="submit" disabled={busy || uploading} className="a-btn a-btn-primary">
                {busy ? 'در حال ذخیره...' : draft.id ? 'ذخیره تغییرات' : 'ساخت نوشته'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
