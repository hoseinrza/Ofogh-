'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Check, LayoutDashboard, LogOut, Package, UserRound } from 'lucide-react';
import { useSession } from '@/components/session';
import { api, ApiError, type ApiOrder } from '@/lib/api';
import { faDate, statusLabel, statusStyle } from '@/lib/labels';
import { toman } from '@/lib/format';

export default function AccountPage() {
  const { user, ready, logout, updateUser } = useSession();
  const router = useRouter();

  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [profileMessage, setProfileMessage] = useState('');
  const [profileError, setProfileError] = useState('');

  useEffect(() => {
    if (ready && !user) router.replace('/login');
  }, [ready, user, router]);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setPhone(user.phone ?? '');
    setEmail(user.email);
  }, [user]);

  const loadOrders = useCallback(async () => {
    try {
      const result = await api<{ data: ApiOrder[] }>('/api/orders');
      setOrders(result.data);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) void loadOrders();
  }, [user, loadOrders]);

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault();
    setProfileMessage('');
    setProfileError('');

    try {
      const result = await api<{ data: typeof user }>('/api/auth/profile', {
        method: 'PATCH',
        json: { name, phone, email },
      });
      if (result.data) updateUser(result.data);
      setProfileMessage('اطلاعات حساب ذخیره شد.');
    } catch (error) {
      setProfileError(error instanceof ApiError ? error.message : 'ذخیره نشد.');
    }
  }

  if (!ready || !user) {
    return <div className="container-page py-20 text-center text-sm text-zinc-500">در حال بارگذاری...</div>;
  }

  return (
    <div className="container-page max-w-4xl py-6 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-zinc-500">حساب کاربری</p>
          <h1 className="mt-2 text-2xl font-black sm:text-3xl">سلام، {user.name}</h1>
          <p className="mt-2 text-sm text-zinc-500">{user.phone ?? user.email}</p>
        </div>
        <div className="flex gap-2">
          {user.role === 'admin' && (
            <Link href="/admin" className="btn btn-ghost">
              <LayoutDashboard className="size-4" />
              پنل مدیریت
            </Link>
          )}
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push('/');
            }}
            className="btn btn-ghost"
          >
            <LogOut className="size-4" />
            خروج
          </button>
        </div>
      </div>

      <div className="mt-8 space-y-6">
        <section className="rounded-2xl border border-line bg-panel p-5">
          <h2 className="flex items-center gap-2 text-sm font-bold">
            <Package className="size-4 text-brand-soft" />
            سفارش‌های من
          </h2>

          {loading ? (
            <p className="mt-4 text-sm text-zinc-500">در حال بارگذاری سفارش‌ها...</p>
          ) : orders.length === 0 ? (
            <div className="mt-4 rounded-xl border border-line bg-night p-6 text-center">
              <p className="text-sm text-zinc-400">هنوز سفارشی ثبت نکرده‌اید.</p>
              <Link href="/products" className="btn btn-primary mt-4">
                رفتن به فروشگاه
              </Link>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {orders.map((order) => (
                <li key={order.id} className="rounded-xl border border-line bg-night p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold" dir="ltr">
                        {order.id}
                      </span>
                      <span className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${statusStyle(order.status)}`}>
                        {statusLabel(order.status)}
                      </span>
                    </div>
                    <span className="text-xs text-zinc-500">{faDate(order.createdAt)}</span>
                  </div>

                  <ul className="mt-3 space-y-1 text-xs text-zinc-400">
                    {order.items.map((item) => (
                      <li key={`${order.id}-${item.name}`} className="flex items-center justify-between gap-2">
                        <span className="truncate">
                          {item.name} × {item.quantity.toLocaleString('fa-IR')}
                        </span>
                        <span className="shrink-0">{toman(item.price * item.quantity)}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-xs">
                    <span className="text-zinc-500">{order.itemsCount.toLocaleString('fa-IR')} کالا</span>
                    <span className="text-sm font-extrabold">{toman(order.total)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <form onSubmit={saveProfile} className="rounded-2xl border border-line bg-panel p-5">
          <h2 className="flex items-center gap-2 text-sm font-bold">
            <UserRound className="size-4 text-brand-soft" />
            اطلاعات حساب
          </h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-zinc-400">نام</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full rounded-xl border border-line bg-night px-3 py-2.5 text-sm outline-none focus:border-brand/70"
                required
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-zinc-400">شماره موبایل</span>
              <input
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                dir="ltr"
                className="w-full rounded-xl border border-line bg-night px-3 py-2.5 text-sm outline-none focus:border-brand/70"
                required
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-bold text-zinc-400">ایمیل</span>
              <input
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                type="email"
                dir="ltr"
                className="w-full rounded-xl border border-line bg-night px-3 py-2.5 text-sm outline-none focus:border-brand/70"
                required
              />
            </label>
          </div>

          {profileError && (
            <p className="mt-4 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
              <AlertCircle className="size-4" />
              {profileError}
            </p>
          )}
          {profileMessage && (
            <p className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-ok">
              <Check className="size-4" />
              {profileMessage}
            </p>
          )}

          <button type="submit" className="btn btn-primary mt-5">
            ذخیره اطلاعات
          </button>
        </form>
      </div>
    </div>
  );
}
