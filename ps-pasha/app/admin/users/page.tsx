'use client';

import AdminGuard from '@/components/admin/guard';
import AdminUsers from '@/components/admin/users';

export default function AdminUsersPage() {
  return (
    <AdminGuard>
      <AdminUsers />
    </AdminGuard>
  );
}
