'use client';

import { useCallback, useEffect, useState } from 'react';
import { MessageSquare, Star, Trash2 } from 'lucide-react';
import { api, ApiError, type ApiComment } from '@/lib/api';
import { fa } from '@/lib/format';
import { faDate } from '@/lib/labels';
import { Alert, EmptyState, LoadingCard, PageHeader, SearchField } from '@/components/admin/ui';

export default function AdminComments() {
  const [comments, setComments] = useState<ApiComment[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const filtered = query.trim()
    ? comments.filter((c) =>
        (c.body + ' ' + (c.user?.name ?? '') + ' ' + (c.productName ?? '')).toLowerCase().includes(query.trim().toLowerCase()),
      )
    : comments;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api<{ data: ApiComment[] }>('/api/comments');
      setComments(result.data);
      setError('');
    } catch {
      setError('فهرست نظرات دریافت نشد.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function toggle(comment: ApiComment) {
    setBusyId(comment.id);
    setError('');
    setMessage('');
    try {
      await api(`/api/comments/${comment.id}`, { method: 'PATCH', json: { isApproved: !comment.isApproved } });
      setComments((current) => current.map((item) => (item.id === comment.id ? { ...item, isApproved: !comment.isApproved } : item)));
      setMessage('وضعیت نظر تغییر کرد.');
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'تغییر وضعیت انجام نشد.');
    } finally {
      setBusyId(null);
    }
  }

  async function remove(comment: ApiComment) {
    if (!window.confirm('این نظر حذف شود؟')) return;
    setBusyId(comment.id);
    setError('');
    setMessage('');
    try {
      await api(`/api/comments/${comment.id}`, { method: 'DELETE' });
      setComments((current) => current.filter((item) => item.id !== comment.id));
      setMessage('نظر حذف شد.');
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'حذف انجام نشد.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader title="نظرات" subtitle="مدیریت نظرات و امتیازهای کاربران">
        <SearchField value={query} onChange={setQuery} placeholder="جستجوی نظر..." className="w-full sm:w-64" />
        <span className="hidden rounded-full border border-line bg-panel px-3 py-2 text-[11px] font-bold text-zinc-500 sm:inline-flex">
          {fa(filtered.length)} نظر
        </span>
      </PageHeader>

      <Alert tone="ok">{message}</Alert>
      <Alert tone="error">{error}</Alert>

      {loading ? (
        <LoadingCard />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title={query.trim() ? 'نظری با این جستجو پیدا نشد.' : 'هنوز نظری ثبت نشده است.'}
          hint={query.trim() ? 'عبارت دیگری را امتحان کنید.' : 'نظرات کاربران پس از ثبت در اینجا نمایش داده می‌شوند.'}
        />
      ) : (
        <ul className="space-y-3">
          {filtered.map((comment) => (
            <li key={comment.id} className="a-card p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold">{comment.user?.name ?? 'کاربر'}</p>
                    <span className="text-[10px] text-zinc-500">·</span>
                    <p className="text-[11px] text-zinc-500">{comment.productName ?? `محصول #${comment.productId}`}</p>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-600">
                      <Star className="size-3 fill-current" />
                      {fa(comment.rating)}
                    </span>
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        comment.isApproved ? 'bg-emerald-500/10 text-emerald-600' : 'bg-zinc-500/10 text-zinc-500'
                      }`}
                    >
                      {comment.isApproved ? 'نمایش داده می‌شود' : 'پنهان'}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-7 text-zinc-400">{comment.body}</p>
                  <p className="mt-2 text-[10px] text-zinc-600">{faDate(comment.createdAt)}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === comment.id}
                    onClick={() => toggle(comment)}
                    className="a-btn a-btn-ghost py-2 text-[11px]"
                  >
                    {comment.isApproved ? 'پنهان' : 'نمایش'}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === comment.id}
                    onClick={() => remove(comment)}
                    className="a-icon-btn a-icon-btn-danger size-9"
                    aria-label="حذف"
                    title="حذف"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
