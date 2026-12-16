'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { API_URL } from '@/lib/api';

export default function AnalyticsPing() {
  const pathname = usePathname();
  useEffect(() => {
    if (!pathname) return;
    fetch(`${API_URL}/api/analytics/view`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: pathname }),
    }).catch(() => {});
  }, [pathname]);
  return null;
}
