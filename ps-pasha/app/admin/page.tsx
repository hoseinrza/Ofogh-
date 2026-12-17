'use client';

import AdminGuard from '@/components/admin/guard';
import AdminOverview from '@/components/admin/overview';

export default function AdminPage() {
  return (
    <AdminGuard>
      <AdminOverview />
    </AdminGuard>
  );
}
