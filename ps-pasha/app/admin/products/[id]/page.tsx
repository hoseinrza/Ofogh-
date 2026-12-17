'use client';

import { use } from 'react';
import AdminGuard from '@/components/admin/guard';
import ProductForm from '@/components/admin/product-form';

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const num = Number(id);

  if (!Number.isFinite(num)) {
    return (
      <div className="grid min-h-[50vh] place-items-center text-sm text-zinc-500">
        شناسه محصول نامعتبر است.
      </div>
    );
  }

  return (
    <AdminGuard>
      <ProductForm productId={num} />
    </AdminGuard>
  );
}
