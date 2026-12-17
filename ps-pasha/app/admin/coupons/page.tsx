'use client';

import AdminGuard from '@/components/admin/guard';
import AdminCoupons from '@/components/admin/coupons';

export default function AdminCouponsPage() {
  return (
    <AdminGuard>
      <AdminCoupons />
    </AdminGuard>
  );
}
