'use client';

import { useCallback, useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { api, ApiError, type ApiUser } from '@/lib/api';
import { useSession } from '@/components/session';
import { faDate } from '@/lib/labels';

export default function AdminUsers() {
  const { user: me } = useSession();
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [query, setQuery] = useState('');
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
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="جستجوی کاربر (نام، ایمیل، موبایل)..."
          className="w-72 rounded-xl border border-line bg-panel px-3 py-2 text-sm outline-none focus:border-brand/70"
        />
        <p className="text-sm text-zinc-500">{filtered.length.toLocaleString('fa-IR')} کاربر</p>
      </div>
      {error && <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">{error}</p>}

      <div className="overflow-x-auto rounded-2xl border border-line bg-panel">
        <table className="w-full min-w-[680px] text-right text-sm">
          <thead className="border-b border-line text-xs text-zinc-500">
            <tr>
              <th className="px-4 py-3 font-bold">نام</th>
              <th className="px-4 py-3 font-bold">ایمیل</th>
              <th className="px-4 py-3 font-bold">موبایل</th>
              <th className="px-4 py-3 font-bold">عضویت</th>
              <th className="px-4 py-3 font-bold">نقش</th>
              <th className="px-4 py-3 font-bold">حذف</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((user) => (
              <tr key={user.id} className="hover:bg-night/60">
                <td className="px-4 py-3 font-bold">{user.name}</td>
                <td className="px-4 py-3 text-xs text-zinc-400" dir="ltr">
                  {user.email}
                </td>
                <td className="px-4 py-3 text-xs text-zinc-400" dir="ltr">
                  {user.phone ?? '—'}
                </td>
                <td className="px-4 py-3 text-xs text-zinc-500">{faDate(user.createdAt)}</td>
                <td className="px-4 py-3">
                  <select
                    value={user.role}
                    disabled={busyId === user.id}
                    onChange={(event) => changeRole(user, event.target.value as 'admin' | 'customer')}
                    className="rounded-lg border border-line bg-night px-2 py-1.5 text-xs outline-none focus:border-brand/70"
                    aria-label="نقش کاربر"
                  >
                    <option value="customer">مشتری</option>
                    <option value="admin">مدیر</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    disabled={me?.id === user.id}
                    onClick={() => remove(user)}
                    className="grid size-8 place-items-center rounded-lg border border-line text-red-400 hover:bg-red-500/10 disabled:opacity-30"
                    aria-label="حذف کاربر"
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
  );
}
