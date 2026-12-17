'use client';

import AdminGuard from '@/components/admin/guard';
import AdminPosts from '@/components/admin/posts';

export default function AdminPostsPage() {
  return (
    <AdminGuard>
      <AdminPosts />
    </AdminGuard>
  );
}
