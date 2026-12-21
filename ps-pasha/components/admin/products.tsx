'use client';

import Link from 'next/link';
import { imageSrc } from '@/lib/image';
import { useCallback, useEffect, useState } from 'react';
import { Boxes, ChevronLeft, ChevronRight, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { api, ApiError, type ApiProduct } from '@/lib/api';
import { fa, toman } from '@/lib/format';
import { Alert, EmptyState, LoadingCard, PageHeader, SearchField } from '@/components/admin/ui';

const PAGE_SIZE = 20;

function StockBadge({ stock }: { stock: number }) {
  if (stock <= 0) {
    return (
      <span className="inline-flex rounded-full border border-red-500/25 bg-red-500/10 px-2 py-0.5 text-[10px] font-bold text-red-600">
        ناموجود
      </span>
    );
  }
  if (stock < 5) {
    return (
      <span className="inline-flex rounded-full border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-600">
        کم‌موجود · {fa(stock)}
      </span>
    );
  }
  return (
    <span className="inline-flex rounded-full border border-line bg-surface px-2 py-0.5 text-[10px] font-bold text-zinc-500">
      {fa(stock)} عدد
    </span>
  );
}

function FeaturedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-600">
      <Star className="size-3 fill-current" />
      ویژه
    </span>
  );
}

export default function AdminProducts() {
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [total, setTotal] = useState(0);
  const [query, setQuery] = useState('');
  const [term, setTerm] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const visible = products;

  // Debounce the search box so typing does not hit the API on every keystroke.
  useEffect(() => {
    const timer = setTimeout(() => {
      setTerm(query.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [query]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        compact: '1',
        page: String(current),
        per_page: String(PAGE_SIZE),
      });
      if (term) params.set('search', term);
      const productList = await api<{ total?: number; data: ApiProduct[] }>(`/api/products?${params.toString()}`);
      setProducts(productList.data);
      setTotal(productList.total ?? productList.data.length);
      setError('');
    } catch {
      setError('فهرست محصولات دریافت نشد.');
    } finally {
      setLoading(false);
    }
  }, [current, term]);

  useEffect(() => {
    void load();
  }, [load]);

  function search(value: string) {
    setQuery(value);
  }

  async function remove(product: ApiProduct) {
    if (!window.confirm(`محصول «${product.name}» حذف شود؟`)) return;
    setError('');
    setMessage('');
    setBusyId(product.id);
    try {
      await api(`/api/products/${product.id}`, { method: 'DELETE' });
      setMessage('محصول حذف شد.');
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'حذف انجام نشد.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader title="محصولات" subtitle="مدیریت کالاها، قیمت‌ها و موجودی فروشگاه">
        <SearchField
          value={query}
          onChange={search}
          placeholder="جستجوی محصول..."
          className="w-full sm:w-64"
        />
        <span className="hidden rounded-full border border-line bg-panel px-3 py-2 text-[11px] font-bold text-zinc-500 sm:inline-flex">
          {fa(total)} محصول
        </span>
        <Link href="/admin/products/new" className="a-btn a-btn-primary w-full sm:w-auto">
          <Plus className="size-4" />
          محصول جدید
        </Link>
      </PageHeader>

      <Alert tone="ok">{message}</Alert>
      <Alert tone="error">{error}</Alert>

      {loading ? (
        <LoadingCard />
      ) : total === 0 ? (
        <EmptyState
          icon={Boxes}
          title={query.trim() ? 'محصولی با این جستجو پیدا نشد.' : 'هنوز محصولی ثبت نشده است.'}
          hint={query.trim() ? 'عبارت دیگری را امتحان کنید.' : 'اولین محصول را با دکمه «محصول جدید» اضافه کنید.'}
        >
          {!query.trim() && (
            <Link href="/admin/products/new" className="a-btn a-btn-primary">
              <Plus className="size-4" />
              محصول جدید
            </Link>
          )}
        </EmptyState>
      ) : (
        <>
          <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-zinc-500">
            <span>
              نمایش {fa((current - 1) * PAGE_SIZE + 1)} تا {fa(Math.min(current * PAGE_SIZE, total))} از{' '}
              {fa(total)} محصول
            </span>
            <span className="sm:hidden">
              صفحه {fa(current)} از {fa(totalPages)}
            </span>
          </div>

          {/* Mobile cards */}
          <ul className="space-y-3 lg:hidden">
            {visible.map((product) => (
              <li key={product.id} className="a-card p-4">
                <div className="flex items-start gap-3">
                  <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-surface/60">
                    {product.image ? (
                      <img src={imageSrc(product.image)} alt="" className="size-full object-cover" loading="lazy" />
                    ) : (
                      <Boxes className="size-6 text-zinc-500" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-bold leading-6">{product.name}</p>
                    <p className="mt-0.5 truncate text-[10px] text-zinc-600" dir="ltr">
                      {product.slug}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex rounded-lg bg-surface px-2 py-1 text-[10px] font-bold text-zinc-500">
                        {product.categoryName}
                      </span>
                      <StockBadge stock={product.stock} />
                      {product.isFeatured && <FeaturedBadge />}
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3">
                  <div className="min-w-0">
                    <p className="text-sm font-black text-brand">{toman(product.price)}</p>
                    {product.oldPrice && product.oldPrice > product.price && (
                      <p className="mt-0.5 text-[10px] text-zinc-600 line-through">{toman(product.oldPrice)}</p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="a-btn a-btn-ghost py-2 text-[11px]"
                    >
                      <Pencil className="size-3.5" />
                      ویرایش
                    </Link>
                    <button
                      type="button"
                      disabled={busyId === product.id}
                      onClick={() => remove(product)}
                      className="a-icon-btn a-icon-btn-danger size-9"
                      aria-label="حذف"
                      title="حذف"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {/* Desktop table */}
          <div className="a-card hidden overflow-hidden lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-right">
                <thead className="border-b border-line bg-surface/40">
                  <tr>
                    <th className="a-th">محصول</th>
                    <th className="a-th">دسته</th>
                    <th className="a-th">قیمت</th>
                    <th className="a-th">موجودی</th>
                    <th className="a-th">ویژه</th>
                    <th className="a-th">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {visible.map((product) => (
                    <tr key={product.id} className="transition hover:bg-surface/50">
                      <td className="a-td">
                        <div className="flex items-center gap-3">
                          <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-surface/60">
                            {product.image ? (
                              <img src={imageSrc(product.image)} alt="" className="size-full object-cover" loading="lazy" />
                            ) : (
                              <Boxes className="size-5 text-zinc-500" />
                            )}
                          </span>
                          <div className="min-w-0 max-w-[200px] xl:max-w-[320px]">
                            <p className="truncate font-bold">{product.name}</p>
                            <p className="mt-0.5 text-[10px] text-zinc-600" dir="ltr">
                              {product.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="a-td">
                        <span className="inline-flex rounded-lg bg-surface px-2 py-1 text-[11px] font-bold text-zinc-500">
                          {product.categoryName}
                        </span>
                      </td>
                      <td className="a-td">
                        <p className="text-xs font-black">{toman(product.price)}</p>
                        {product.oldPrice && product.oldPrice > product.price && (
                          <p className="mt-0.5 text-[10px] text-zinc-600 line-through">{toman(product.oldPrice)}</p>
                        )}
                      </td>
                      <td className="a-td">
                        <StockBadge stock={product.stock} />
                      </td>
                      <td className="a-td">
                        {product.isFeatured ? <FeaturedBadge /> : <span className="text-xs text-zinc-600">—</span>}
                      </td>
                      <td className="a-td">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/admin/products/${product.id}`}
                            className="a-icon-btn"
                            aria-label="ویرایش"
                            title="ویرایش"
                          >
                            <Pencil className="size-4" />
                          </Link>
                          <button
                            type="button"
                            disabled={busyId === product.id}
                            onClick={() => remove(product)}
                            className="a-icon-btn a-icon-btn-danger"
                            aria-label="حذف"
                            title="حذف"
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

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setPage(current - 1)}
                disabled={current <= 1}
                className="a-btn a-btn-ghost py-2 text-[11px]"
              >
                <ChevronRight className="size-4" />
                قبلی
              </button>
              <span className="rounded-lg border border-line bg-panel px-3 py-2 text-[11px] font-bold text-zinc-500">
                صفحه {fa(current)} از {fa(totalPages)}
              </span>
              <button
                type="button"
                onClick={() => setPage(current + 1)}
                disabled={current >= totalPages}
                className="a-btn a-btn-ghost py-2 text-[11px]"
              >
                بعدی
                <ChevronLeft className="size-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
