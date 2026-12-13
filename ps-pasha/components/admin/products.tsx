'use client';

import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { api, ApiError, type ApiCategory, type ApiProduct } from '@/lib/api';
import { toman } from '@/lib/format';

type Draft = {
  id: number | null;
  name: string;
  slug: string;
  categoryId: number;
  price: string;
  oldPrice: string;
  stock: string;
  image: string;
  description: string;
  isFeatured: boolean;
};

const emptyDraft = (categoryId: number): Draft => ({
  id: null,
  name: '',
  slug: '',
  categoryId,
  price: '',
  oldPrice: '',
  stock: '0',
  image: '',
  description: '',
  isFeatured: false,
});

export default function AdminProducts() {
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [productList, categoryList] = await Promise.all([
        api<{ data: ApiProduct[] }>('/api/products'),
        api<{ data: ApiCategory[] }>('/api/categories'),
      ]);
      setProducts(productList.data);
      setCategories(categoryList.data);
    } catch {
      setError('فهرست محصولات دریافت نشد.');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function startCreate() {
    setError('');
    setMessage('');
    setDraft(emptyDraft(categories[0]?.id ?? 1));
  }

  function startEdit(product: ApiProduct) {
    setError('');
    setMessage('');
    setDraft({
      id: product.id,
      name: product.name,
      slug: product.slug,
      categoryId: product.categoryId,
      price: String(product.price),
      oldPrice: product.oldPrice ? String(product.oldPrice) : '',
      stock: String(product.stock),
      image: product.image,
      description: product.description,
      isFeatured: product.isFeatured,
    });
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!draft) return;

    setBusy(true);
    setError('');
    setMessage('');

    const payload = {
      name: draft.name,
      slug: draft.slug,
      category_id: draft.categoryId,
      price: Number(draft.price),
      old_price: draft.oldPrice ? Number(draft.oldPrice) : null,
      stock: Number(draft.stock),
      image: draft.image,
      description: draft.description,
      is_featured: draft.isFeatured,
    };

    try {
      if (draft.id) {
        await api(`/api/products/${draft.id}`, { method: 'PATCH', json: payload });
        setMessage('محصول ذخیره شد.');
      } else {
        await api('/api/products', { method: 'POST', json: payload });
        setMessage('محصول جدید ساخته شد.');
      }
      setDraft(null);
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'ذخیره محصول انجام نشد.');
    } finally {
      setBusy(false);
    }
  }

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
        <p className="text-sm text-zinc-500">{products.length.toLocaleString('fa-IR')} محصول در فروشگاه</p>
        <button type="button" onClick={startCreate} className="btn btn-primary">
          <Plus className="size-4" />
          محصول جدید
        </button>
      </div>

      {message && <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-ok">{message}</p>}
      {error && <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">{error}</p>}

      {draft && (
        <form onSubmit={save} className="rounded-2xl border border-brand/40 bg-panel p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">{draft.id ? 'ویرایش محصول' : 'محصول جدید'}</h2>
            <button type="button" onClick={() => setDraft(null)} className="text-zinc-500 hover:text-ink" aria-label="بستن">
              <X className="size-5" />
            </button>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-bold text-zinc-400">نام محصول</span>
              <input
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                className="w-full rounded-xl border border-line bg-night px-3 py-2.5 text-sm outline-none focus:border-brand/70"
                required
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-zinc-400">نامک (slug)</span>
              <input
                value={draft.slug}
                onChange={(event) => setDraft({ ...draft, slug: event.target.value })}
                dir="ltr"
                placeholder="ps5-pro"
                className="w-full rounded-xl border border-line bg-night px-3 py-2.5 text-sm outline-none focus:border-brand/70"
                required
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-zinc-400">دسته</span>
              <select
                value={draft.categoryId}
                onChange={(event) => setDraft({ ...draft, categoryId: Number(event.target.value) })}
                className="w-full rounded-xl border border-line bg-night px-3 py-2.5 text-sm outline-none focus:border-brand/70"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-zinc-400">قیمت (تومان)</span>
              <input
                value={draft.price}
                onChange={(event) => setDraft({ ...draft, price: event.target.value })}
                type="number"
                min={0}
                dir="ltr"
                className="w-full rounded-xl border border-line bg-night px-3 py-2.5 text-sm outline-none focus:border-brand/70"
                required
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-zinc-400">قیمت قبل از تخفیف</span>
              <input
                value={draft.oldPrice}
                onChange={(event) => setDraft({ ...draft, oldPrice: event.target.value })}
                type="number"
                min={0}
                dir="ltr"
                className="w-full rounded-xl border border-line bg-night px-3 py-2.5 text-sm outline-none focus:border-brand/70"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-zinc-400">موجودی</span>
              <input
                value={draft.stock}
                onChange={(event) => setDraft({ ...draft, stock: event.target.value })}
                type="number"
                min={0}
                dir="ltr"
                className="w-full rounded-xl border border-line bg-night px-3 py-2.5 text-sm outline-none focus:border-brand/70"
                required
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-zinc-400">آدرس تصویر</span>
              <input
                value={draft.image}
                onChange={(event) => setDraft({ ...draft, image: event.target.value })}
                dir="ltr"
                placeholder="/images/console.jpg"
                className="w-full rounded-xl border border-line bg-night px-3 py-2.5 text-sm outline-none focus:border-brand/70"
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-bold text-zinc-400">توضیحات</span>
              <textarea
                value={draft.description}
                onChange={(event) => setDraft({ ...draft, description: event.target.value })}
                rows={3}
                className="w-full rounded-xl border border-line bg-night px-3 py-2.5 text-sm outline-none focus:border-brand/70"
              />
            </label>

            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input
                type="checkbox"
                checked={draft.isFeatured}
                onChange={(event) => setDraft({ ...draft, isFeatured: event.target.checked })}
                className="size-4 accent-[var(--color-brand)]"
              />
              نمایش در محصولات ویژه
            </label>
          </div>

          <button type="submit" disabled={busy} className="btn btn-primary mt-5 disabled:opacity-60">
            {busy ? 'در حال ذخیره...' : 'ذخیره محصول'}
          </button>
        </form>
      )}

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
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-night/60">
                <td className="px-4 py-3">
                  <p className="font-bold">{product.name}</p>
                  <p className="mt-0.5 text-[11px] text-zinc-600" dir="ltr">
                    {product.slug}
                  </p>
                </td>
                <td className="px-4 py-3 text-xs text-zinc-400">{product.categoryName}</td>
                <td className="px-4 py-3 text-xs">{toman(product.price)}</td>
                <td className={`px-4 py-3 text-xs ${product.stock < 5 ? 'text-amber-500' : 'text-zinc-400'}`}>
                  {product.stock.toLocaleString('fa-IR')}
                </td>
                <td className="px-4 py-3 text-xs">{product.isFeatured ? 'بله' : '—'}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(product)}
                      className="grid size-8 place-items-center rounded-lg border border-line text-zinc-400 hover:text-ink"
                      aria-label="ویرایش"
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(product)}
                      className="grid size-8 place-items-center rounded-lg border border-line text-red-400 hover:bg-red-500/10"
                      aria-label="حذف"
                    >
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
