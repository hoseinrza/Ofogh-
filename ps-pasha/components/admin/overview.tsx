'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Banknote,
  Boxes,
  CheckCircle2,
  Clock,
  Eye,
  PackageCheck,
  Plus,
  ShoppingCart,
  TrendingDown,
  Users,
  XCircle,
} from 'lucide-react';
import { api, type ApiStats } from '@/lib/api';
import { fa, toman } from '@/lib/format';
import { useSession } from '@/components/session';
import { Alert } from '@/components/admin/ui';

type Analytics = { total: number; today: number; last7Days: number[] };

export default function AdminOverview() {
  const { user } = useSession();
  const [stats, setStats] = useState<ApiStats | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await api<{ data: ApiStats }>('/api/stats');
      setStats(result.data);
      api<{ data: Analytics }>('/api/analytics/stats')
        .then((res) => setAnalytics(res.data))
        .catch(() => {});
    } catch {
      setError('آمار دریافت نشد. اتصال بک‌اند را بررسی کنید.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading && !stats) {
    return (
      <div className="space-y-4">
        <div className="h-28 animate-pulse rounded-[1.15rem] bg-line/70" />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-[1.15rem] bg-line/70" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-[1.15rem] bg-line/70" />
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="space-y-3">
        <Alert tone="error">{error}</Alert>
        <button type="button" onClick={() => void load()} className="a-btn a-btn-ghost">
          تلاش دوباره
        </button>
      </div>
    );
  }

  if (!stats) return null;

  const cards = [
    { icon: Banknote, label: 'درآمد کل', value: toman(stats.revenue), tone: 'bg-emerald-500/10 text-emerald-600' },
    { icon: ShoppingCart, label: 'سفارش‌ها', value: fa(stats.orders), tone: 'bg-sky-500/10 text-sky-600' },
    { icon: Users, label: 'کاربران', value: fa(stats.users), tone: 'bg-violet-500/10 text-violet-600' },
    { icon: Boxes, label: 'محصولات', value: fa(stats.products), tone: 'bg-brand/10 text-brand' },
    { icon: PackageCheck, label: 'تحویل شده', value: fa(stats.delivered), tone: 'bg-teal-500/10 text-teal-600' },
    { icon: TrendingDown, label: 'کم‌موجود', value: fa(stats.lowStock), tone: 'bg-amber-500/10 text-amber-600' },
  ];

  const maxRevenue = Math.max(...stats.monthly.map((month) => month.revenue), 1);
  const maxVisit = Math.max(...(analytics?.last7Days ?? [0]), 1);
  const statuses = [
    { icon: Clock, label: 'در حال پردازش', value: stats.processing, tone: 'text-sky-600 bg-sky-500/10' },
    { icon: CheckCircle2, label: 'تحویل شده', value: stats.delivered, tone: 'text-emerald-600 bg-emerald-500/10' },
    { icon: XCircle, label: 'لغو شده', value: stats.cancelled, tone: 'text-red-600 bg-red-500/10' },
  ];

  return (
    <div className="space-y-4">
      {/* Welcome banner */}
      <section className="relative overflow-hidden rounded-[1.15rem] bg-[linear-gradient(125deg,#c5161c_0%,#9c1116_58%,#7d0c11_100%)] p-5 text-white shadow-[0_24px_48px_-30px_rgba(197,22,28,0.7)] sm:p-6">
        <div className="pointer-events-none absolute -left-10 -top-16 size-52 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 right-1/3 size-48 rounded-full bg-black/10 blur-2xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold text-white/70">پنل مدیریت پی‌اس پاشا</p>
            <h1 className="mt-1 text-xl font-black sm:text-2xl">
              سلام، {user?.name || 'مدیر'} 👋
            </h1>
            <p className="mt-2 max-w-md text-xs leading-5 text-white/80">
              خلاصه وضعیت فروش، سفارش‌ها و بازدیدهای فروشگاه در یک نگاه.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/products/new"
              className="flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2.5 text-xs font-black text-brand shadow-lg shadow-black/20 transition hover:bg-white/90"
            >
              <Plus className="size-4" />
              محصول جدید
            </Link>
            <Link
              href="/admin/orders"
              className="flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-white/25"
            >
              سفارش‌ها
              <ArrowLeft className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {error && <Alert tone="error">{error}</Alert>}

      {/* Stat cards */}
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="a-card flex items-center gap-3.5 p-4 sm:p-5">
            <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${card.tone}`}>
              <card.icon className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-zinc-500">{card.label}</p>
              <p className="mt-1 truncate text-base font-black sm:text-lg">{card.value}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Chart + visits */}
      <section className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <div className="a-card p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-sm font-black">درآمد ۱۲ ماه گذشته</h2>
              <p className="mt-0.5 text-[11px] text-zinc-500">روند فروش ماهانه فروشگاه</p>
            </div>
            <span className="rounded-full border border-line bg-surface/70 px-2.5 py-1 text-[10px] font-bold text-zinc-500">
              میانگین سفارش: {toman(stats.averageOrder)}
            </span>
          </div>

          <div className="relative mt-7 h-48">
            <div className="pointer-events-none absolute inset-x-0 bottom-6 top-0 flex flex-col justify-between">
              {[0, 1, 2, 3].map((line) => (
                <div key={line} className="border-t border-dashed border-line" />
              ))}
            </div>
            <div className="relative flex h-full items-end gap-1.5">
              {stats.monthly.map((month) => (
                <div key={month.period} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <div className="relative flex w-full flex-1 items-end justify-center">
                    <span className="pointer-events-none absolute -top-2 z-10 hidden -translate-y-full whitespace-nowrap rounded-lg bg-ink px-2 py-1 text-[10px] font-bold text-white shadow-lg group-hover:block">
                      {toman(month.revenue)}
                    </span>
                    <div
                      className="w-full max-w-9 rounded-t-lg bg-[linear-gradient(180deg,#e04146,#c5161c)] opacity-80 transition group-hover:opacity-100"
                      style={{ height: `${Math.max((month.revenue / maxRevenue) * 100, 2)}%` }}
                    />
                  </div>
                  <span className="text-[9px] font-bold text-zinc-600" dir="ltr">
                    {month.period.slice(5)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="a-card p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-black">بازدید سایت</h2>
              <p className="mt-0.5 text-[11px] text-zinc-500">آمار بازدید کاربران</p>
            </div>
            <span className="grid size-10 place-items-center rounded-2xl bg-brand/10 text-brand">
              <Eye className="size-5" />
            </span>
          </div>

          {analytics ? (
            <>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <div className="rounded-xl border border-line bg-surface/50 p-3 text-center">
                  <p className="text-[10px] text-zinc-500">کل</p>
                  <p className="mt-1 text-sm font-black">{fa(analytics.total)}</p>
                </div>
                <div className="rounded-xl border border-line bg-surface/50 p-3 text-center">
                  <p className="text-[10px] text-zinc-500">امروز</p>
                  <p className="mt-1 text-sm font-black">{fa(analytics.today)}</p>
                </div>
                <div className="rounded-xl border border-line bg-surface/50 p-3 text-center">
                  <p className="text-[10px] text-zinc-500">۷ روز</p>
                  <p className="mt-1 text-sm font-black">
                    {fa(analytics.last7Days.reduce((a, b) => a + b, 0))}
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <p className="mb-2 text-[10px] font-bold text-zinc-500">روند ۷ روز گذشته</p>
                <div className="flex h-20 items-end gap-1.5">
                  {analytics.last7Days.map((count, index) => (
                    <div
                      key={index}
                      className="flex-1 rounded-t-md bg-brand/60 transition hover:bg-brand"
                      style={{ height: `${Math.max((count / maxVisit) * 100, 4)}%` }}
                      title={fa(count)}
                    />
                  ))}
                </div>
              </div>
            </>
          ) : (
            <p className="mt-6 rounded-xl border border-dashed border-line bg-surface/40 p-4 text-center text-[11px] text-zinc-500">
              آمار بازدید در دسترس نیست.
            </p>
          )}
        </div>
      </section>

      {/* Order statuses */}
      <section className="a-card p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-sm font-black">وضعیت سفارش‌ها</h2>
          <Link href="/admin/orders" className="flex items-center gap-1 text-[11px] font-bold text-brand hover:underline">
            مشاهده همه
            <ArrowLeft className="size-3.5" />
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {statuses.map((item) => (
            <div key={item.label} className="flex items-center gap-3 rounded-xl border border-line bg-surface/40 p-3.5">
              <span className={`grid size-10 place-items-center rounded-xl ${item.tone}`}>
                <item.icon className="size-5" />
              </span>
              <div>
                <p className="text-[11px] text-zinc-500">{item.label}</p>
                <p className="mt-0.5 text-base font-black">{fa(item.value)}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
