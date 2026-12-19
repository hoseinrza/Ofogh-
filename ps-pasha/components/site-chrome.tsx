'use client';

import { usePathname } from 'next/navigation';
import Header from '@/components/header';
import Footer from '@/components/footer';
import MobileBottomNav from '@/components/mobile-bottom-nav';
import CartDrawer from '@/components/cart-drawer';

export default function SiteChrome({ categories, children }: { categories: any; children: React.ReactNode }) {
  const pathname = usePathname() || '';
  const isAdmin = pathname.startsWith('/admin');
  const isProductPage = pathname.startsWith('/products/');
  const hideBottomNav = isProductPage || pathname === '/cart' || pathname.startsWith('/checkout');
  const hideFooterOnMobile = pathname === '/cart' || pathname.startsWith('/checkout');
  if (isAdmin) {
    return <>{children}</>;
  }
  return (
    <>
      <Header categories={categories} />
      <main>{children}</main>
      {hideFooterOnMobile ? (
        <div className="hidden lg:block">
          <Footer categories={categories} />
        </div>
      ) : (
        <Footer categories={categories} />
      )}
      {!hideBottomNav && (
        <>
          <MobileBottomNav />
          <div className="h-24 lg:hidden" aria-hidden />
        </>
      )}
      <CartDrawer />
    </>
  );
}
