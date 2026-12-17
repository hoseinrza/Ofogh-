'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  FileText,
  ListChecks,
  Loader2,
  LogIn,
  MessageSquare,
  Send,
  Star,
} from 'lucide-react';
import { api, ApiError, type ApiComment } from '@/lib/api';
import { useSession } from '@/components/session';
import { fa } from '@/lib/format';
import type { Product } from '@/lib/products';

type Tab = 'description' | 'specs' | 'reviews';

const TABS: { key: Tab; label: string; icon: typeof FileText }[] = [
  { key: 'description', label: 'توضیحات', icon: FileText },
  { key: 'specs', label: 'مشخصات', icon: ListChecks },
  { key: 'reviews', label: 'نظرات', icon: MessageSquare },
];

function formatCommentDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return new Intl.DateTimeFormat('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' }).format(date);
  } catch {
    return '';
  }
}

export default function ProductTabs({ product }: { product: Product }) {
  const { user } = useSession();
  const [tab, setTab] = useState<Tab>('description');
  const [comments, setComments] = useState<ApiComment[]>([]);
  const [reviewCount, setReviewCount] = useState(product.reviews);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [body, setBody] = useState('');
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const paragraphs = useMemo(
    () =>
      product.description
        .split(/\r?\n+/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean),
    [product.description],
  );

  const loadComments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await api<{ data: ApiComment[] }>(`/api/products/${product.slug}/comments`);
      setComments(result.data);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'نظرات دریافت نشد.');
    } finally {
      setLoading(false);
    }
  }, [product.slug]);

  useEffect(() => {
    if (tab === 'reviews') void loadComments();
  }, [tab, loadComments]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!body.trim()) return;
    setSubmitting(true);
    setMessage('');
    setError('');
    try {
      await api(`/api/products/${product.slug}/comments`, {
        method: 'POST',
        json: { body: body.trim(), rating },
      });
      setBody('');
      setRating(5);
      setMessage('نظر شما ثبت شد و پس از تایید نمایش داده می‌شود.');
      setReviewCount((value) => value + 1);
      await loadComments();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'ثبت نظر انجام نشد.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card-block mt-6 overflow-hidden sm:mt-10">
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-line p-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-2 sm:p-3">
        {TABS.map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;

          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              aria-pressed={active}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-[12.5px] font-bold transition sm:px-4 ${
                active
                  ? 'bg-brand text-white shadow-[0_10px_20px_-14px_rgba(197,22,28,0.95)]'
                  : 'text-zinc-400 hover:bg-surface hover:text-ink'
              }`}
            >
              <Icon className="size-4" />
              {item.label}
              {item.key === 'reviews' && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-black leading-none ${
                    active ? 'bg-white/20 text-white' : 'bg-surface text-zinc-500'
                  }`}
                >
                  {fa(reviewCount)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="p-4 sm:p-6">
        {tab === 'description' && (
          <div className="space-y-4">
            {paragraphs.length ? (
              paragraphs.map((paragraph, index) => (
                <p key={index} className="text-[13px] leading-8 text-zinc-400 sm:text-sm sm:leading-9">
                  {paragraph}
                </p>
              ))
            ) : (
              <p className="text-sm text-zinc-500">توضیحی برای این محصول ثبت نشده است.</p>
            )}
          </div>
        )}

        {tab === 'specs' &&
          (product.specs.length ? (
            <dl className="grid gap-2.5 sm:grid-cols-2 sm:gap-3">
              {product.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="flex items-start justify-between gap-3 rounded-xl border border-line bg-surface/40 px-3.5 py-3 text-[12.5px]"
                >
                  <dt className="shrink-0 text-zinc-500">{spec.label}</dt>
                  <dd className="text-left font-bold leading-6 text-zinc-200">{spec.value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-sm text-zinc-500">مشخصاتی برای این محصول ثبت نشده است.</p>
          ))}

        {tab === 'reviews' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface/40 p-4">
              <div className="flex items-center gap-3.5">
                <span className="text-3xl font-black leading-none text-ink">
                  {fa(Number((product.rating || 0).toFixed(1)))}
                </span>
                <div>
                  <div className="flex items-center gap-0.5">
                    {[0, 1, 2, 3, 4].map((index) => (
                      <Star
                        key={index}
                        className={`size-4 ${
                          index < Math.round(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-zinc-600'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-500">{fa(reviewCount)} نظر ثبت‌شده برای این محصول</p>
                </div>
              </div>
              <span className="chip bg-panel text-zinc-500">
                <MessageSquare className="size-3.5 text-brand" />
                تجربه خریداران
              </span>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[0, 1, 2].map((item) => (
                  <div key={item} className="h-24 animate-pulse rounded-2xl bg-surface" />
                ))}
              </div>
            ) : error && comments.length === 0 ? (
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-xs text-red-500">
                <span>{error}</span>
                <button
                  type="button"
                  onClick={() => void loadComments()}
                  className="shrink-0 rounded-lg bg-red-500/15 px-2.5 py-1 text-[11px] font-bold"
                >
                  تلاش دوباره
                </button>
              </div>
            ) : comments.length === 0 ? (
              <div className="flex flex-col items-center rounded-2xl border border-dashed border-line px-4 py-8 text-center">
                <span className="grid size-12 place-items-center rounded-2xl bg-brand/10 text-brand">
                  <MessageSquare className="size-6" />
                </span>
                <p className="mt-3 text-[13px] font-bold text-ink">هنوز نظری ثبت نشده است</p>
                <p className="mt-1 text-[11px] text-zinc-500">
                  اولین نفری باشید که تجربه خود از این محصول را می‌نویسد.
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {comments.map((comment) => {
                  const author = comment.user?.name?.trim() || 'کاربر پی‌اس پاشا';
                  const date = formatCommentDate(comment.createdAt);

                  return (
                    <li key={comment.id} className="rounded-2xl border border-line bg-panel p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand/10 text-xs font-black text-brand">
                            {author.slice(0, 1)}
                          </span>
                          <div>
                            <p className="text-[12.5px] font-bold text-ink">{author}</p>
                            <div className="mt-0.5 flex items-center gap-0.5">
                              {[0, 1, 2, 3, 4].map((index) => (
                                <Star
                                  key={index}
                                  className={`size-3 ${
                                    index < comment.rating ? 'fill-amber-400 text-amber-400' : 'text-zinc-600'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                        {date && <span className="shrink-0 text-[10px] text-zinc-500">{date}</span>}
                      </div>
                      <p className="mt-3 text-[12.5px] leading-7 text-zinc-400">{comment.body}</p>
                    </li>
                  );
                })}
              </ul>
            )}

            {user ? (
              <form onSubmit={submit} className="rounded-2xl border border-line bg-surface/40 p-4 sm:p-5">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                    <MessageSquare className="size-4" />
                  </span>
                  <div>
                    <p className="text-[13px] font-black text-ink">ثبت نظر شما</p>
                    <p className="mt-0.5 text-[10.5px] text-zinc-500">
                      تجربه خود از این محصول را با دیگران به اشتراک بگذارید.
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <span className="text-[11.5px] font-bold text-zinc-400">امتیاز شما:</span>
                  <div className="flex items-center gap-0.5" role="radiogroup" aria-label="امتیاز به محصول">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={rating === value}
                        aria-label={`${value} از ۵ ستاره`}
                        onClick={() => setRating(value)}
                        className="rounded-md p-0.5 transition hover:scale-110"
                      >
                        <Star
                          className={`size-6 ${value <= rating ? 'fill-amber-400 text-amber-400' : 'text-zinc-600'}`}
                        />
                      </button>
                    ))}
                  </div>
                  <span className="text-[11px] font-bold text-zinc-500">{fa(rating)} از ۵</span>
                </div>

                <textarea
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  rows={4}
                  placeholder="نظر خود را درباره کیفیت، ارسال یا تجربه استفاده بنویسید..."
                  className="mt-3 w-full resize-none rounded-xl border border-line bg-night px-3.5 py-3 text-[13px] leading-7 text-ink outline-none transition placeholder:text-zinc-600 focus:border-brand focus:ring-4 focus:ring-brand/10"
                />

                {message && (
                  <p className="mt-2.5 flex items-center gap-1.5 text-[11.5px] font-bold text-ok">
                    <CheckCircle2 className="size-4 shrink-0" />
                    {message}
                  </p>
                )}
                {error && comments.length > 0 && <p className="mt-2.5 text-[11.5px] font-bold text-red-500">{error}</p>}

                <div className="mt-3 flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting || !body.trim()}
                    className="btn btn-primary gap-2 rounded-xl px-5 py-2.5 text-xs disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        در حال ارسال…
                      </>
                    ) : (
                      <>
                        <Send className="size-4" />
                        ارسال نظر
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface/40 p-4">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                    <LogIn className="size-4" />
                  </span>
                  <p className="text-[12px] leading-6 text-zinc-400">برای ثبت نظر و امتیاز، ابتدا وارد حساب کاربری خود شوید.</p>
                </div>
                <Link
                  href={`/login?next=/products/${product.slug}`}
                  className="btn btn-ghost shrink-0 gap-1.5 rounded-xl px-4 py-2.5 text-xs"
                >
                  <LogIn className="size-4" />
                  ورود به حساب
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
