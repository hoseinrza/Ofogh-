'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/components/session';

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, ready } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace('/login');
    else if (user.role !== 'admin') router.replace('/account');
  }, [ready, user, router]);

  if (!ready || !user || user.role !== 'admin') {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <div className="flex flex-col items-center gap-3 text-xs text-zinc-500">
          <span className="size-7 animate-spin rounded-full border-2 border-line border-t-brand" />
          در حال بررسی دسترسی...
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
