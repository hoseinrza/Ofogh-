'use client';

import { useCallback, useEffect, useState } from 'react';
import { Trash2, Users } from 'lucide-react';
import { api, ApiError, type ApiUser } from '@/lib/api';
import { useSession } from '@/components/session';
import { faDate } from '@/lib/labels';
import { fa } from '@/lib/format';
import { Alert, Avatar, EmptyState, LoadingCard, PageHeader, SearchField } from '@/components/admin/ui';

export default function AdminUsers() {
  const { user: me } = useSession();
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);

  const filtered = query.trim()
    ? users.filter((u) => (u.name + ' ' + u.email + ' ' + (u.phone ?? '')).toLowerCase().includes(query.trim().toLowerCase()))
    : users;

  const load = useCallback(async () => {
    try {
      const result = await api<{ data: ApiUser[] }>('/api/users');
      setUsers(result.data);
      setError('');
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'فهرست کاربران دریافت نشد.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function changeRole(user: ApiUser, role: 'admin' | 'customer') {
    setBusyId(user.id);
    try {
      await api(`/api/users/${user.id}`, { method: 'PATCH', json: { role } });
      setUsers((current) => current.map((item) => (item.id === user.id ? { ...item, role } : item)));
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'تغییر نقش انجام نشد.');
    } finally {
      setBusyId(null);
    }
  }

  async function remove(user: ApiUser) {
    if (!window.confirm(`حساب «${user.name}» حذف شود؟`)) return;

    setBusyId(user.id);
    try {
      await api(`/api/users/${user.id}`, { method: 'DELETE' });
      setUsers((current) => current.filter((item) => item.id !== user.id));
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'حذف انجام نشد.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader title="کاربران" subtitle="مدیریت حساب‌ها، نقش‌ها و دسترسی کاربران">
        <SearchField value={query} onChange={setQuery} placeholder="جستجوی کاربر (نام، ایمیل، موبایل)..." className="w-60 sm:w-80" />
        <span className="hidden rounded-full border border-line bg-panel px-3 py-2 text-[11px] font-bold text-zinc-500 sm:inline-flex">
          {fa(filtered.length)} کاربر
        </span>
      </PageHeader>

      <Alert tone="error">{error}</Alert>

      {loading ? (
        <LoadingCard />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title={query.trim() ? 'کاربری با این جستجو پیدا نشد.' : 'هنوز کاربری ثبت نشده است.'}
          hint="نام، ایمیل یا شماره موبایل دیگری را امتحان کنید."
        />
      ) : (
        <div className="a-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-right">
              <thead className="border-b border-line bg-surface/40">
                <tr>
                  <th className="a-th">کاربر</th>
                  <th className="a-th">موبایل</th>
                  <th className="a-th">تاریخ عضویت</th>
                  <th className="a-th">نقش</th>
                  <th className="a-th">حذف</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((user) => (
                  <tr key={user.id} className="transition hover:bg-surface/50">
                    <td className="a-td">
                      <div className="flex items-center gap-3">
                        <Avatar name={user.name} />
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 truncate font-bold">
                            {user.name}
                            {me?.id === user.id && (
                              <span className="rounded-full bg-brand/10 px-1.5 py-0.5 text-[9px] font-bold text-brand">شما</span>
                            )}
                          </p>
                          <p className="mt-0.5 truncate text-[10px] text-zinc-500" dir="ltr">
                            {user.email || '—'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="a-td text-xs text-zinc-500" dir="ltr">
                      {user.phone ?? '—'}
                    </td>
                    <td className="a-td text-[11px] text-zinc-500">{faDate(user.createdAt)}</td>
                    <td className="a-td">
                      <select
                        value={user.role}
                        disabled={busyId === user.id}
                        onChange={(event) => changeRole(user, event.target.value as 'admin' | 'customer')}
                        className={`a-input w-28 py-1.5 text-xs font-bold ${
                          user.role === 'admin' ? 'text-brand' : 'text-zinc-500'
                        }`}
                        aria-label="نقش کاربر"
                      >
                        <option value="customer">مشتری</option>
                        <option value="admin">مدیر</option>
                      </select>
                    </td>
                    <td className="a-td">
                      <button
                        type="button"
                        disabled={me?.id === user.id || busyId === user.id}
                        onClick={() => remove(user)}
                        className="a-icon-btn a-icon-btn-danger"
                        aria-label="حذف کاربر"
                        title="حذف کاربر"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
