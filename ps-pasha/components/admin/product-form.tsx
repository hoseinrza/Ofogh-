'use client';

import Link from 'next/link';
import { imageSrc } from '@/lib/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowRight, ImageIcon, ImagePlus, Save, Star, Trash2, Truck } from 'lucide-react';
import { api, ApiError, type ApiCategory, type ApiProduct, type ApiTag, type ApiTapinCategory } from '@/lib/api';
import { Alert, LoadingCard, PageHeader } from '@/components/admin/ui';

type Draft = {
  name: string;
  slug: string;
  categoryId: number;
  tagIds: number[];
  price: string;
  oldPrice: string;
  stock: string;
  image: string;
  gallery: string[];
  description: string;
  isFeatured: boolean;
  weight: string;
  tapinCategoryId: string;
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
  const [tapinCategories, setTapinCategories] = useState<ApiTapinCategory[]>([]);
  const [tapinProductId, setTapinProductId] = useState<number | null>(null);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [cats, tagsRes] = await Promise.all([
          api<{ data: ApiCategory[] }>('/api/categories'),
          api<{ data: ApiTag[] }>('/api/tags'),
        ]);
        api<{ data: ApiTapinCategory[] }>('/api/tapin/categories')
          .then((res) => {
            if (active) setTapinCategories(Array.isArray(res.data) ? res.data : []);
          })
          .catch(() => {
            if (active) setTapinCategories([]);
          });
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
            gallery: (product.images ?? []).filter((img) => Boolean(img) && img !== product.image),
            description: product.description ?? '',
            isFeatured: product.isFeatured,
            weight: String(product.weight ?? 500),
            tapinCategoryId: product.tapinCategoryId ?? '',
          });
          setTapinProductId(product.tapinProductId ?? null);
        } else {
          setDraft({
            name: '',
            slug: '',
            categoryId: cats.data[0]?.id ?? 1,
            tagIds: [],
            price: '',
            oldPrice: '',
            stock: '0',
            image: '',
            gallery: [],
            description: '',
            isFeatured: false,
            weight: '500',
            tapinCategoryId: '',
          });
          setTapinProductId(null);
        }
      } catch {
        if (active) setError('بارگذاری اطلاعات محصول انجام نشد.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [productId]);

  function onImageFile(file: File | null) {
    if (!file || !draft) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setDraft({ ...draft, image: reader.result });
    };
    reader.readAsDataURL(file);
  }

  function onGalleryFiles(files: FileList | null) {
    if (!files || !draft) return;
    const list = Array.from(files);
    if (list.length === 0) return;
    let pending = list.length;
    const results: string[] = [];
    list.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') results.push(reader.result);
        pending -= 1;
        if (pending === 0) {
          setDraft((current) => (current ? { ...current, gallery: [...current.gallery, ...results] } : current));
        }
      };
      reader.readAsDataURL(file);
    });
  }

  function buildPayload(current: Draft) {
    const weight = Number(current.weight);
    return {
      name: current.name,
      slug: current.slug,
      category_id: current.categoryId,
      tags: current.tagIds,
      price: Number(current.price),
      old_price: current.oldPrice ? Number(current.oldPrice) : null,
      stock: Number(current.stock),
      image: current.image,
      gallery: current.gallery,
      description: current.description,
      is_featured: current.isFeatured,
      weight: Number.isFinite(weight) && weight >= 50 ? Math.round(weight) : 500,
      tapin_category_id: current.tapinCategoryId.trim() || null,
    };
  }

  async function syncToTapin() {
    if (!draft || !productId) return;
    setSyncing(true);
    setError('');
    setMessage('');
    try {
      await api(`/api/products/${productId}`, { method: 'PATCH', json: buildPayload(draft) });
      const res = await api<{ data?: { productId?: number; tapinProductId?: number | null } }>(
        `/api/products/${productId}/tapin-sync`,
        { method: 'POST' },
      );
      const id = res.data?.tapinProductId ?? res.data?.productId ?? null;
      if (typeof id === 'number') setTapinProductId(id);
      setMessage('محصول با تاپین همگام شد.');
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'ارسال محصول به تاپین انجام نشد.');
    } finally {
      setSyncing(false);
    }
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!draft) return;
    setBusy(true);
    setError('');
    setMessage('');
    const payload = buildPayload(draft);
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

  if (loading) {
    return <LoadingCard label="در حال بارگذاری فرم محصول..." />;
  }

  if (error && !draft) {
    return (
      <div className="space-y-3">
        <Alert tone="error">{error}</Alert>
        <Link href="/admin/products" className="a-btn a-btn-ghost">
          <ArrowRight className="size-4" />
          بازگشت به محصولات
        </Link>
      </div>
    );
  }

  if (!draft) return null;

  return (
    <form onSubmit={save} className="space-y-4">
      <PageHeader
        title={productId ? 'ویرایش محصول' : 'محصول جدید'}
        subtitle="اطلاعات، قیمت و تصویر محصول را کامل کنید."
      >
        <Link href="/admin/products" className="a-btn a-btn-ghost">
          <ArrowRight className="size-4" />
          بازگشت
        </Link>
        <button type="submit" disabled={busy} className="a-btn a-btn-primary">
          <Save className="size-4" />
          {busy ? 'در حال ذخیره...' : productId ? 'ذخیره تغییرات' : 'انتشار محصول'}
        </button>
      </PageHeader>

      <Alert tone="ok">{message}</Alert>
      <Alert tone="error">{error}</Alert>

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <section className="a-card space-y-4 p-5">
            <div>
              <h2 className="text-sm font-black">اطلاعات اصلی</h2>
              <p className="mt-0.5 text-[11px] text-zinc-500">عنوان، نامک و توضیحات محصول</p>
            </div>

            <label className="block">
              <span className="a-label">عنوان محصول</span>
              <input
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="مثلاً دسته بازی DualSense"
                required
                className="a-input text-sm font-bold"
              />
            </label>

            <label className="block">
              <span className="a-label">نامک (slug)</span>
              <input
                value={draft.slug}
                onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                dir="ltr"
                placeholder="dualsense-controller"
                required
                className="a-input"
              />
              <span className="mt-1 block text-[10px] text-zinc-500">
                در نشانی محصول استفاده می‌شود؛ فقط حروف انگلیسی، عدد و خط تیره.
              </span>
            </label>

            <label className="block">
              <span className="a-label">توضیحات</span>
              <textarea
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                rows={13}
                placeholder="مشخصات و توضیحات کامل محصول..."
                className="a-input min-h-64 resize-y leading-6"
              />
            </label>
          </section>

          <section className="a-card p-5">
            <div className="mb-3">
              <h2 className="text-sm font-black">تگ‌ها</h2>
              <p className="mt-0.5 text-[11px] text-zinc-500">تگ‌های مرتبط با محصول را انتخاب کنید.</p>
            </div>
            {tags.length === 0 ? (
              <p className="rounded-xl border border-dashed border-line bg-surface/40 p-4 text-center text-[11px] text-zinc-500">
                هنوز تگی ثبت نشده است. از بخش «تگ‌ها» تگ بسازید.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => {
                  const checked = draft.tagIds.includes(t.id);
                  return (
                    <label
                      key={t.id}
                      className={`flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-[11px] font-bold transition ${
                        checked
                          ? 'border-brand/40 bg-brand/5 text-brand'
                          : 'border-line bg-panel text-zinc-500 hover:border-brand/30'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          const next = e.target.checked
                            ? [...draft.tagIds, t.id]
                            : draft.tagIds.filter((id) => id !== t.id);
                          setDraft({ ...draft, tagIds: next });
                        }}
                        className="size-3.5 accent-[var(--color-brand)]"
                      />
                      {t.name}
                    </label>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <section className="a-card p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-black">تصویر شاخص</h2>
                <p className="mt-0.5 text-[11px] text-zinc-500">تصویر اصلی محصول در فروشگاه</p>
              </div>
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                <ImageIcon className="size-4" />
              </span>
            </div>

            <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl border border-dashed border-line bg-surface/40">
              {draft.image ? (
                <img src={imageSrc(draft.image)} alt="" className="size-full object-contain" />
              ) : (
                <div className="flex flex-col items-center gap-1.5 text-zinc-500">
                  <ImagePlus className="size-7" />
                  <span className="text-[10px]">هنوز تصویری انتخاب نشده است.</span>
                </div>
              )}
            </div>

            <div className="mt-3 flex items-center gap-2">
              <label className="a-btn a-btn-ghost flex-1 cursor-pointer">
                <ImagePlus className="size-4" />
                {draft.image ? 'تغییر تصویر' : 'انتخاب تصویر'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    onImageFile(e.target.files?.[0] ?? null);
                    e.target.value = '';
                  }}
                />
              </label>
              {draft.image && (
                <button
                  type="button"
                  onClick={() => setDraft({ ...draft, image: '' })}
                  className="a-icon-btn a-icon-btn-danger"
                  title="حذف تصویر"
                  aria-label="حذف تصویر"
                >
                  <Trash2 className="size-4" />
                </button>
              )}
            </div>
          </section>

          <section className="a-card p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-black">تصاویر دیگر (گالری)</h2>
                <p className="mt-0.5 text-[11px] text-zinc-500">تصاویر اضافی محصول در صفحهٔ جزئیات</p>
              </div>
              <label className="a-btn a-btn-ghost cursor-pointer py-2 text-[11px]">
                <ImagePlus className="size-3.5" />
                افزودن
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    onGalleryFiles(e.target.files);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>

            {draft.gallery.length === 0 ? (
              <p className="rounded-xl border border-dashed border-line bg-surface/40 p-4 text-center text-[11px] text-zinc-500">
                هنوز تصویر اضافی‌ای انتخاب نشده است.
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {draft.gallery.map((src, index) => (
                  <div key={`${src.slice(0, 24)}-${index}`} className="relative aspect-square overflow-hidden rounded-xl border border-line bg-surface/40">
                    <img src={imageSrc(src)} alt="" className="size-full object-cover" loading="lazy" />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({ ...draft, gallery: draft.gallery.filter((_, i) => i !== index) })
                      }
                      className="absolute left-1 top-1 grid size-6 place-items-center rounded-full bg-black/60 text-white hover:bg-red-600"
                      aria-label="حذف تصویر"
                      title="حذف تصویر"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="a-card p-5">
            <h2 className="mb-3 text-sm font-black">دسته و قیمت</h2>
            <div className="space-y-3.5">
              <label className="block">
                <span className="a-label">دسته‌بندی</span>
                <select
                  value={draft.categoryId}
                  onChange={(e) => setDraft({ ...draft, categoryId: Number(e.target.value) })}
                  className="a-input"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-1">
                <label className="block">
                  <span className="a-label">قیمت (تومان)</span>
                  <input
                    value={draft.price}
                    onChange={(e) => setDraft({ ...draft, price: e.target.value })}
                    type="number"
                    min={0}
                    dir="ltr"
                    required
                    className="a-input"
                  />
                </label>
                <label className="block">
                  <span className="a-label">قیمت قبل از تخفیف (تومان)</span>
                  <input
                    value={draft.oldPrice}
                    onChange={(e) => setDraft({ ...draft, oldPrice: e.target.value })}
                    type="number"
                    min={0}
                    dir="ltr"
                    placeholder="اختیاری"
                    className="a-input"
                  />
                </label>
                <label className="block">
                  <span className="a-label">موجودی</span>
                  <input
                    value={draft.stock}
                    onChange={(e) => setDraft({ ...draft, stock: e.target.value })}
                    type="number"
                    min={0}
                    dir="ltr"
                    required
                    className="a-input"
                  />
                </label>
              </div>
            </div>
          </section>

          <section className="a-card p-5">
            <div className="mb-3 flex items-center gap-2">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                <Truck className="size-4" />
              </span>
              <div>
                <h2 className="text-sm font-black">ارسال با تاپین</h2>
                <p className="mt-0.5 text-[11px] text-zinc-500">وزن و دسته‌بندی مورد نیاز پست</p>
              </div>
            </div>

            <div className="space-y-3.5">
              <label className="block">
                <span className="a-label">وزن محصول (گرم)</span>
                <input
                  value={draft.weight}
                  onChange={(e) => setDraft({ ...draft, weight: e.target.value })}
                  type="number"
                  min={50}
                  max={30000}
                  dir="ltr"
                  required
                  className="a-input"
                />
                <span className="mt-1 block text-[10px] text-zinc-500">
                  وزن کالا با بسته‌بندی، بین ۵۰ تا ۳۰۰۰۰ گرم. در استعلام هزینه ارسال تاپین استفاده می‌شود.
                </span>
              </label>

              <label className="block">
                <span className="a-label">دسته‌بندی محصول در تاپین</span>
                <input
                  value={draft.tapinCategoryId}
                  onChange={(e) => setDraft({ ...draft, tapinCategoryId: e.target.value })}
                  list="tapin-category-list"
                  dir="ltr"
                  placeholder="شناسه گروه محصول (UUID)"
                  className="a-input"
                />
                <datalist id="tapin-category-list">
                  {tapinCategories.map((item) => (
                    <option key={item.categoryId} value={item.categoryId}>
                      {item.title}
                    </option>
                  ))}
                </datalist>
                <span className="mt-1 block text-[10px] text-zinc-500">
                  {tapinCategories.length > 0
                    ? 'از فهرست دسته‌های تاپین انتخاب کنید.'
                    : 'برای دریافت فهرست دسته‌ها، توکن تاپین را در بخش تنظیمات وارد کنید؛ یا شناسه را دستی وارد کنید.'}
                </span>
              </label>

              <div className="rounded-xl border border-line bg-surface/40 px-3.5 py-3 text-[11px]">
                {tapinProductId ? (
                  <span className="font-bold text-emerald-600">
                    شناسه محصول در تاپین: <span dir="ltr">{tapinProductId}</span>
                  </span>
                ) : (
                  <span className="text-zinc-500">هنوز به تاپین ارسال نشده است.</span>
                )}
              </div>

              <button
                type="button"
                onClick={syncToTapin}
                disabled={!productId || syncing || busy || !draft.tapinCategoryId.trim()}
                className="a-btn a-btn-ghost w-full disabled:opacity-50"
              >
                <Truck className="size-4" />
                {syncing ? 'در حال ارسال به تاپین...' : tapinProductId ? 'به‌روزرسانی در تاپین' : 'ذخیره و ارسال به تاپین'}
              </button>
              {!productId && (
                <span className="block text-[10px] text-zinc-500">
                  پس از انتشار محصول، می‌توانید آن را به تاپین ارسال کنید.
                </span>
              )}
            </div>
          </section>

          <section className="a-card p-5">
            <h2 className="mb-3 text-sm font-black">انتشار</h2>
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-line bg-surface/40 px-3.5 py-3">
              <span className="flex items-center gap-2">
                <Star className={`size-4 ${draft.isFeatured ? 'fill-amber-500 text-amber-500' : 'text-zinc-500'}`} />
                <span>
                  <span className="block text-xs font-bold">محصول ویژه</span>
                  <span className="block text-[10px] text-zinc-500">نمایش در بخش پیشنهاد ویژه</span>
                </span>
              </span>
              <input
                type="checkbox"
                checked={draft.isFeatured}
                onChange={(e) => setDraft({ ...draft, isFeatured: e.target.checked })}
                className="size-4 accent-[var(--color-brand)]"
              />
            </label>
            <button type="submit" disabled={busy} className="a-btn a-btn-primary mt-3 w-full">
              <Save className="size-4" />
              {busy ? 'در حال ذخیره...' : productId ? 'ذخیره تغییرات' : 'انتشار محصول'}
            </button>
          </section>
        </aside>
      </div>
    </form>
  );
}
