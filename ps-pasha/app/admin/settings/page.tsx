'use client';

import AdminGuard from '@/components/admin/guard';
import AdminIntegrations from '@/components/admin/integrations';

export default function AdminSettingsPage() {
  return (
    <AdminGuard>
      <AdminIntegrations />
    </AdminGuard>
  );
}
