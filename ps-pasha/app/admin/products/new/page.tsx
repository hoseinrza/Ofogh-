'use client';

import AdminGuard from '@/components/admin/guard';
import ProductForm from '@/components/admin/product-form';

export default function NewProductPage() {
  return (
    <AdminGuard>
      <ProductForm productId={null} />
    </AdminGuard>
  );
}
