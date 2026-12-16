'use client';

import { useSession } from '@/components/session';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import ProductForm from '@/components/admin/product-form';

export default function NewProductPage() {
  const { user, ready } = useSession();
  const router = useRouter();
  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace('/login');
    else if (user.role !== 'admin') router.replace('/account');
  }, [ready, user, router]);
  if (!ready || !user || user.role !== 'admin') {
    return <div className="container-page py-20 text-center text-sm text-zinc-500">در حال بررسی دسترسی...</div>;
  }
  return <ProductForm productId={null} />;
}
