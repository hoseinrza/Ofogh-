'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BarChart3, Boxes, ShoppingCart, Users } from 'lucide-react';
import { useSession } from '@/components/session';
import AdminOverview from '@/components/admin/overview';
import AdminProducts from '@/components/admin/products';
import AdminOrders from '@/components/admin/orders';
import AdminUsers from '@/components/admin/users';

const TABS = [
  { key: 'overview', label: 'نمای کلی', icon: BarChart3 },
  { key: 'products', label: 'محصولات', icon: Boxes },
  { key: 'orders', label: 'سفارش‌ها', icon: ShoppingCart },
  { key: 'users', label: 'کاربران', icon: Users },
] as const;

type Tab = (typeof TABS)[number]['key'];

export default function AdminPage() {
  const { user, ready } = useSession();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('overview');

  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace('/login');
    else if (user.role !== 'admin') router.replace('/account');
  }, [ready, user, router]);

  if (!ready || !user || user.role !== 'admin') {
    return <div className="container-page py-20 text-center text-sm text-zinc-500">در حال بررسی دسترسی...</div>;
  }

  return (
    <div className="container-page py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-zinc-500">پنل مدیریت</p>
          <h1 className="mt-2 text-3xl font-black">مدیر فروشگاه</h1>
          <p className="mt-2 text-sm text-zinc-500">محصولات، سفارش‌ها و کاربران پی‌اس پاشا را اینجا مدیریت کنید.</p>
        </div>
        <Link href="/account" className="btn btn-ghost">
          حساب من
        </Link>
      </div>

      <div className="mt-8 flex flex-wrap gap-1 rounded-2xl border border-line bg-panel p-1">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              tab === item.key ? 'bg-brand text-white shadow-lg shadow-brand/25' : 'text-zinc-400 hover:text-ink'
            }`}
          >
            <item.icon className="size-4" />
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === 'overview' && <AdminOverview />}
        {tab === 'products' && <AdminProducts />}
        {tab === 'orders' && <AdminOrders />}
        {tab === 'users' && <AdminUsers />}
      </div>
    </div>
  );
}
