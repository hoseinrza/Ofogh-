'use client';

import { usePathname } from 'next/navigation';
import Header from '@/components/header';
import Footer from '@/components/footer';

export default function SiteChrome({ categories, children }: { categories: any; children: React.ReactNode }) {
  const pathname = usePathname() || '';
  const isAdmin = pathname.startsWith('/admin');
  if (isAdmin) {
    return <>{children}</>;
  }
  return (
    <>
      <Header categories={categories} />
      <main>{children}</main>
      <Footer />
    </>
  );
}
