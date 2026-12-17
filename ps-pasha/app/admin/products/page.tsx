'use client';

import AdminGuard from '@/components/admin/guard';
import AdminProducts from '@/components/admin/products';

export default function AdminProductsPage() {
  return (
    <AdminGuard>
      <AdminProducts />
    </AdminGuard>
  );
}
