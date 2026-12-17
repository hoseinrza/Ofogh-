'use client';

import AdminGuard from '@/components/admin/guard';
import AdminOrders from '@/components/admin/orders';

export default function AdminOrdersPage() {
  return (
    <AdminGuard>
      <AdminOrders />
    </AdminGuard>
  );
}
