'use client';

import AdminGuard from '@/components/admin/guard';
import AdminHeroBanners from '@/components/admin/hero-banners';

export default function AdminHeroBannersPage() {
  return (
    <AdminGuard>
      <AdminHeroBanners />
    </AdminGuard>
  );
}
