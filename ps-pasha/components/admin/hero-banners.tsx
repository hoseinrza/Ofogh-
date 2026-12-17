'use client';

import { useCallback, useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Eye, EyeOff, ImageIcon, Plus, Trash2 } from 'lucide-react';
import { api, ApiError, type ApiHeroBanner } from '@/lib/api';
import { fa } from '@/lib/format';
import { Alert, EmptyState, LoadingCard, PageHeader } from '@/components/admin/ui';

export default function AdminHeroBanners() {
  const [items, setItems] = useState<ApiHeroBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const res = await api<{ data: ApiHeroBanner[] }>('/api/hero-banners/admin');
      setItems(res.data);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'فهرست دریافت نشد.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function onFile(file: File | null) {
    if (!file) return;
    setMessage('');
    setError('');
    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result !== 'string') {
        setUploading(false);
        return;
      }
      try {
        await api('/api/hero-banners', {
          method: 'POST',
          json: { image: reader.result, sort_order: items.length, is_active: true },
        });
        setMessage('بنر افزوده شد.');
        await load();
      } catch (e) {
        setError(e instanceof ApiError ? e.message : 'افزودن انجام نشد.');
      } finally {
        setUploading(false);
      }
    };
    reader.onerror = () => {
      setError('خواندن فایل تصویر انجام نشد.');
      setUploading(false);
    };
    reader.readAsDataURL(file);
  }

  async function toggle(b: ApiHeroBanner) {
    setMessage('');
    setError('');
    try {
      await api(`/api/hero-banners/${b.id}`, { method: 'PATCH', json: { is_active: !b.isActive } });
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'تغییر انجام نشد.');
    }
  }

  async function remove(b: ApiHeroBanner) {
    if (!window.confirm('حذف این بنر؟')) return;
    setMessage('');
    setError('');
    try {
      await api(`/api/hero-banners/${b.id}`, { method: 'DELETE' });
      setMessage('بنر حذف شد.');
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'حذف انجام نشد.');
    }
  }

  async function move(b: ApiHeroBanner, dir: -1 | 1) {
    const idx = items.findIndex((x) => x.id === b.id);
    const swap = items[idx + dir];
    if (!swap) return;
    setMessage('');
    setError('');
    try {
      await api(`/api/hero-banners/${b.id}`, { method: 'PATCH', json: { sort_order: swap.sortOrder } });
      await api(`/api/hero-banners/${swap.id}`, { method: 'PATCH', json: { sort_order: b.sortOrder } });
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'جابجایی انجام نشد.');
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader title="بنرهای هیرو" subtitle="تصاویر اسلایدر بالای صفحه اصلی را مدیریت کنید">
        <span className="hidden rounded-full border border-line bg-panel px-3 py-2 text-[11px] font-bold text-zinc-500 sm:inline-flex">
          {fa(items.length)} بنر
        </span>
        <label className={`a-btn a-btn-primary cursor-pointer ${uploading ? 'pointer-events-none opacity-60' : ''}`}>
          <Plus className="size-4" />
          {uploading ? 'در حال افزودن...' : 'افزودن بنر'}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              onFile(e.target.files?.[0] ?? null);
              e.target.value = '';
            }}
          />
        </label>
      </PageHeader>

      <Alert tone="ok">{message}</Alert>
      <Alert tone="error">{error}</Alert>

      {loading ? (
        <LoadingCard />
      ) : items.length === 0 ? (
        <EmptyState
          icon={ImageIcon}
          title="هنوز بنری اضافه نشده است."
          hint="یک تصویر با نسبت ۳×۱ (مثلاً ۲۱۷۲×۷۲۴) با دکمه «افزودن بنر» بارگذاری کنید."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((b, i) => (
            <article key={b.id} className="a-card group overflow-hidden transition hover:border-brand/25">
              <div className="relative bg-black">
                <img src={b.image} alt="" className="aspect-[3/1] w-full object-contain" />
                <span
                  className={`absolute right-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold shadow ${
                    b.isActive ? 'bg-emerald-500 text-white' : 'bg-black/65 text-white/80'
                  }`}
                >
                  {b.isActive ? 'فعال' : 'غیرفعال'}
                </span>
                <span className="absolute left-2.5 top-2.5 rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-bold text-white">
                  {fa(b.sortOrder + 1)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 p-3">
                <span className="text-[10px] font-bold text-zinc-500">محل نمایش: {fa(i + 1)}</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => move(b, -1)}
                    disabled={i === 0}
                    className="a-icon-btn"
                    title="انتقال به قبل"
                    aria-label="انتقال به قبل"
                  >
                    <ChevronUp className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(b, 1)}
                    disabled={i === items.length - 1}
                    className="a-icon-btn"
                    title="انتقال به بعد"
                    aria-label="انتقال به بعد"
                  >
                    <ChevronDown className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggle(b)}
                    className="a-icon-btn"
                    title={b.isActive ? 'غیرفعال کردن' : 'فعال کردن'}
                    aria-label={b.isActive ? 'غیرفعال کردن' : 'فعال کردن'}
                  >
                    {b.isActive ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(b)}
                    className="a-icon-btn a-icon-btn-danger"
                    title="حذف"
                    aria-label="حذف"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
