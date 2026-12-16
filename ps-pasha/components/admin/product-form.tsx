'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api, ApiError, type ApiCategory, type ApiProduct, type ApiTag } from '@/lib/api';

type Draft = {
  name: string;
  slug: string;
  categoryId: number;
  tagIds: number[];
  price: string;
  oldPrice: string;
  stock: string;
  image: string;
  description: string;
  isFeatured: boolean;
};

export default function ProductForm({ productId }: { productId: number | null }) {
  const router = useRouter();
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [tags, setTags] = useState<ApiTag[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [cats, tagsRes] = await Promise.all([
          api<{ data: ApiCategory[] }>('/api/categories'),
          api<{ data: ApiTag[] }>('/api/tags'),
        ]);
        if (!active) return;
        setCategories(cats.data);
        setTags(tagsRes.data);
        if (productId) {
          const p = await api<{ data: ApiProduct }>(`/api/products/${productId}`);
          if (!active) return;
          const product = p.data;
          setDraft({
            name: product.name,
            slug: product.slug,
            categoryId: product.categoryId,
            tagIds: product.tags ?? [],
            price: String(product.price),
            oldPrice: product.oldPrice ? String(product.oldPrice) : '',
            stock: String(product.stock),
            image: product.image,
            description: product.description,
            isFeatured: product.isFeatured,
          });
        } else {
          setDraft({
            name: '', slug: '', categoryId: cats.data[0]?.id ?? 1, tagIds: [], price: '', oldPrice: '', stock: '0',
            image: '', description: '', isFeatured: false,
          });
        }
      } catch {
        if (active) setError('بارگذاری انجام نشد.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [productId]);

  function onImageFile(file: File | null) {
    if (!file || !draft) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setDraft({ ...draft, image: reader.result });
    };
    reader.readAsDataURL(file);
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
      tags: draft.tagIds,
      price: Number(draft.price),
      old_price: draft.oldPrice ? Number(draft.oldPrice) : null,
      stock: Number(draft.stock),
      image: draft.image,
      description: draft.description,
      is_featured: draft.isFeatured,
    };
    try {
      if (productId) {
        await api(`/api/products/${productId}`, { method: 'PATCH', json: payload });
        setMessage('محصول ذخیره شد.');
      } else {
        await api('/api/products', { method: 'POST', json: payload });
        setMessage('محصول جدید ساخته شد.');
      }
      router.push('/admin/products');
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'ذخیره محصول انجام نشد.');
    } finally {
      setBusy(false);
    }
  }

  if (loading || !draft) {
    return <div className="container-page py-20 text-center text-sm text-zinc-500">در حال بارگذاری...</div>;
  }

  return (
    <form onSubmit={save} className="container-page py-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-black">{productId ? 'ویرایش محصول' : 'محصول جدید'}</h1>
        <div className="flex gap-2">
          <Link href="/admin/products" className="btn btn-ghost">بازگشت</Link>
          <button type="submit" disabled={busy} className="btn btn-primary disabled:opacity-60">
            {busy ? 'در حال ذخیره...' : 'انتشار'}
          </button>
        </div>
      </div>

      {message && <p className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-ok">{message}</p>}
      {error && <p className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">{error}</p>}

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          <input
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            placeholder="عنوان محصول"
            required
            className="w-full rounded-xl border border-line bg-panel px-4 py-3 text-lg font-bold outline-none focus:border-brand/70"
          />
          <input
            value={draft.slug}
            onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
            dir="ltr"
            placeholder="نامک (slug)"
            required
            className="w-full rounded-xl border border-line bg-panel px-4 py-2 text-sm outline-none focus:border-brand/70"
          />
          <textarea
            value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            rows={14}
            placeholder="توضیحات محصول..."
            className="w-full rounded-xl border border-line bg-panel px-4 py-3 text-sm outline-none focus:border-brand/70"
          />
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-line bg-panel p-4">
            <h3 className="mb-3 text-sm font-bold">انتشار</h3>
            <label className="mb-3 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={draft.isFeatured} onChange={(e) => setDraft({ ...draft, isFeatured: e.target.checked })} className="size-4 accent-[var(--color-brand)]" />
              محصول ویژه
            </label>
            <button type="submit" disabled={busy} className="btn btn-primary w-full disabled:opacity-60">
              {busy ? 'در حال ذخیره...' : 'ذخیره'}
            </button>
          </div>

          <div className="rounded-xl border border-line bg-panel p-4 space-y-3">
            <h3 className="text-sm font-bold">دسته و قیمت</h3>
            <label className="block">
              <span className="mb-1 block text-xs text-zinc-400">دسته</span>
              <select value={draft.categoryId} onChange={(e) => setDraft({ ...draft, categoryId: Number(e.target.value) })} className="w-full rounded-xl border border-line bg-panel px-3 py-2 text-sm outline-none focus:border-brand/70">
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-zinc-400">تگ‌ها</span>
              <div className="max-h-32 overflow-y-auto rounded-xl border border-line bg-night p-2 text-sm">
                {tags.length === 0 && <span className="text-xs text-zinc-500">تگی ثبت نشده.</span>}
                {tags.map((t) => (
                  <label key={t.id} className="flex items-center gap-2 py-1 text-xs">
                    <input
                      type="checkbox"
                      checked={draft.tagIds.includes(t.id)}
                      onChange={(e) => {
                        const next = e.target.checked
                          ? [...draft.tagIds, t.id]
                          : draft.tagIds.filter((id) => id !== t.id);
                        setDraft({ ...draft, tagIds: next });
                      }}
                      className="size-4 accent-[var(--color-brand)]"
                    />
                    {t.name}
                  </label>
                ))}
              </div>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-zinc-400">قیمت (تومان)</span>
              <input value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} type="number" min={0} dir="ltr" required className="w-full rounded-xl border border-line bg-panel px-3 py-2 text-sm outline-none focus:border-brand/70" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-zinc-400">قیمت قبل از تخفیف</span>
              <input value={draft.oldPrice} onChange={(e) => setDraft({ ...draft, oldPrice: e.target.value })} type="number" min={0} dir="ltr" className="w-full rounded-xl border border-line bg-panel px-3 py-2 text-sm outline-none focus:border-brand/70" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-zinc-400">موجودی</span>
              <input value={draft.stock} onChange={(e) => setDraft({ ...draft, stock: e.target.value })} type="number" min={0} dir="ltr" required className="w-full rounded-xl border border-line bg-panel px-3 py-2 text-sm outline-none focus:border-brand/70" />
            </label>
          </div>

          <div className="rounded-xl border border-line bg-panel p-4">
            <h3 className="mb-3 text-sm font-bold">تصویر شاخص</h3>
            <input type="file" accept="image/*" onChange={(e) => onImageFile(e.target.files?.[0] ?? null)} className="w-full text-xs" />
            {draft.image && <img src={draft.image} alt="" className="mt-3 h-40 w-full rounded-xl object-contain bg-black" />}
          </div>
        </aside>
      </div>
    </form>
  );
}
