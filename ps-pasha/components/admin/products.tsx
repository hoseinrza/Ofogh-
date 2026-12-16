'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { api, ApiError, type ApiProduct } from '@/lib/api';
import { toman } from '@/lib/format';

export default function AdminProducts() {
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const filtered = query.trim()
    ? products.filter((p) => (p.name + ' ' + p.slug).toLowerCase().includes(query.trim().toLowerCase()))
    : products;

  const load = useCallback(async () => {
    try {
      const productList = await api<{ data: ApiProduct[] }>('/api/products');
      setProducts(productList.data);
    } catch {
      setError('فهرست محصولات دریافت نشد.');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function remove(product: ApiProduct) {
    if (!window.confirm(`محصول «${product.name}» حذف شود؟`)) return;
    setError('');
    setMessage('');
    try {
      await api(`/api/products/${product.id}`, { method: 'DELETE' });
      setMessage('محصول حذف شد.');
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'حذف انجام نشد.');
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="جستجوی محصول..."
          className="w-64 rounded-xl border border-line bg-panel px-3 py-2 text-sm outline-none focus:border-brand/70"
        />
        <p className="text-sm text-zinc-500">{filtered.length.toLocaleString('fa-IR')} محصول</p>
        <Link href="/admin/products/new" className="btn btn-primary">
          <Plus className="size-4" />
          محصول جدید
        </Link>
      </div>

      {message && <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-ok">{message}</p>}
      {error && <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">{error}</p>}

      <div className="overflow-x-auto rounded-2xl border border-line bg-panel">
        <table className="w-full min-w-[720px] text-right text-sm">
          <thead className="border-b border-line text-xs text-zinc-500">
            <tr>
              <th className="px-4 py-3 font-bold">محصول</th>
              <th className="px-4 py-3 font-bold">دسته</th>
              <th className="px-4 py-3 font-bold">قیمت</th>
              <th className="px-4 py-3 font-bold">موجودی</th>
              <th className="px-4 py-3 font-bold">ویژه</th>
              <th className="px-4 py-3 font-bold">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((product) => (
              <tr key={product.id} className="hover:bg-night/60">
                <td className="px-4 py-3">
                  <p className="font-bold">{product.name}</p>
                  <p className="mt-0.5 text-[11px] text-zinc-600" dir="ltr">{product.slug}</p>
                </td>
                <td className="px-4 py-3 text-xs text-zinc-400">{product.categoryName}</td>
                <td className="px-4 py-3 text-xs">{toman(product.price)}</td>
                <td className={`px-4 py-3 text-xs ${product.stock < 5 ? 'text-amber-500' : 'text-zinc-400'}`}>
                  {product.stock.toLocaleString('fa-IR')}
                </td>
                <td className="px-4 py-3 text-xs">{product.isFeatured ? 'بله' : '—'}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Link href={`/admin/products/${product.id}`} className="grid size-8 place-items-center rounded-lg border border-line text-zinc-400 hover:text-ink" aria-label="ویرایش">
                      <Pencil className="size-4" />
                    </Link>
                    <button type="button" onClick={() => remove(product)} className="grid size-8 place-items-center rounded-lg border border-line text-red-400 hover:bg-red-500/10" aria-label="حذف">
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
