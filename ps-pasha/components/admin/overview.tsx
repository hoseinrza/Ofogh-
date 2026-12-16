'use client';

import { useEffect, useState } from 'react';
import { Banknote, Boxes, PackageCheck, ShoppingCart, TrendingDown, Users } from 'lucide-react';
import { api, type ApiStats } from '@/lib/api';
import { toman } from '@/lib/format';

export default function AdminOverview() {
  const [stats, setStats] = useState<ApiStats | null>(null);
  const [analytics, setAnalytics] = useState<{ total: number; today: number; last7Days: number[] } | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api<{ data: ApiStats }>('/api/stats')
      .then((result) => setStats(result.data))
      .catch(() => setError('آمار دریافت نشد.'));
    api<{ data: { total: number; today: number; last7Days: number[] } }>('/api/analytics/stats')
      .then((result) => setAnalytics(result.data))
      .catch(() => {});
  }, []);

  if (error) return <p className="text-sm text-red-400">{error}</p>;
  if (!stats) return <p className="text-sm text-zinc-500">در حال بارگذاری آمار...</p>;

  const cards = [
    { icon: Banknote, label: 'درآمد کل', value: toman(stats.revenue) },
    { icon: ShoppingCart, label: 'سفارش‌ها', value: stats.orders.toLocaleString('fa-IR') },
    { icon: Users, label: 'کاربران', value: stats.users.toLocaleString('fa-IR') },
    { icon: Boxes, label: 'محصولات', value: stats.products.toLocaleString('fa-IR') },
    { icon: PackageCheck, label: 'تحویل شده', value: stats.delivered.toLocaleString('fa-IR') },
    { icon: TrendingDown, label: 'کم‌موجود', value: stats.lowStock.toLocaleString('fa-IR') },
  ];

  const maxRevenue = Math.max(...stats.monthly.map((month) => month.revenue), 1);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-line bg-panel p-5">
            <span className="flex items-center gap-2 text-xs text-zinc-500">
              <card.icon className="size-4 text-brand-soft" />
              {card.label}
            </span>
            <p className="mt-3 text-lg font-black">{card.value}</p>
          </div>
        ))}
      </div>

      {analytics && (
        <div className="rounded-2xl border border-line bg-panel p-5">
          <h2 className="text-sm font-bold mb-3">بازدیدها</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="text-center">
              <p className="text-xs text-zinc-500">کل</p>
              <p className="mt-1 text-lg font-black">{analytics.total.toLocaleString('fa-IR')}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-zinc-500">امروز</p>
              <p className="mt-1 text-lg font-black">{analytics.today.toLocaleString('fa-IR')}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-zinc-500">۷ روز گذشته</p>
              <p className="mt-1 text-lg font-black">{analytics.last7Days.reduce((a, b) => a + b, 0).toLocaleString('fa-IR')}</p>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-line bg-panel p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-sm font-bold">درآمد ۱۲ ماه گذشته</h2>
          <span className="text-xs text-zinc-500">میانگین سفارش: {toman(stats.averageOrder)}</span>
        </div>

        <div className="mt-6 flex h-40 items-end gap-1.5">
          {stats.monthly.map((month) => (
            <div key={month.period} className="group relative flex flex-1 flex-col items-center gap-2">
              <div
                className="w-full rounded-t-md bg-brand/70 transition group-hover:bg-brand"
                style={{ height: `${Math.max((month.revenue / maxRevenue) * 100, 2)}%` }}
                title={`${month.period}: ${toman(month.revenue)}`}
              />
              <span className="text-[9px] text-zinc-600" dir="ltr">
                {month.period.slice(5)}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'در حال پردازش', value: stats.processing },
          { label: 'لغو شده', value: stats.cancelled },
          { label: 'تحویل شده', value: stats.delivered },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border border-line bg-panel p-4 text-center">
            <p className="text-xs text-zinc-500">{item.label}</p>
            <p className="mt-2 text-lg font-black">{item.value.toLocaleString('fa-IR')}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
