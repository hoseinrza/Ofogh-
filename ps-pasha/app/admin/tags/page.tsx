'use client';

import AdminGuard from '@/components/admin/guard';
import AdminTags from '@/components/admin/tags';

export default function AdminTagsPage() {
  return (
    <AdminGuard>
      <AdminTags />
    </AdminGuard>
  );
}
