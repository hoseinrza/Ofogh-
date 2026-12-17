'use client';

import AdminGuard from '@/components/admin/guard';
import AdminCategories from '@/components/admin/categories';

export default function AdminCategoriesPage() {
  return (
    <AdminGuard>
      <AdminCategories />
    </AdminGuard>
  );
}
