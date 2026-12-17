'use client';

import AdminGuard from '@/components/admin/guard';
import AdminComments from '@/components/admin/comments';

export default function AdminCommentsPage() {
  return (
    <AdminGuard>
      <AdminComments />
    </AdminGuard>
  );
}
