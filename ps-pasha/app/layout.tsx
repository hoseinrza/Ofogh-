import type { Metadata } from 'next';
import './globals.css';
import { CartProvider } from '@/components/cart-provider';
import { SessionProvider } from '@/components/session';
import SiteChrome from '@/components/site-chrome';
import AnalyticsPing from '@/components/analytics-ping';
import WinterTheme from '@/components/winter-theme';
import { getCategories } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'پی‌اس پاشا | فروشگاه تخصصی پلی‌استیشن',
  description: 'فروشگاه پی اس پاشا کنسول‌های بازی، لوازم جانبی و بازی‌های اورجینال پلی‌استیشن، ایکس‌باکس و نینتندو را ارائه می‌دهد.',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const categories = await getCategories();

  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var t=localStorage.getItem('ps-pasha-theme');if(t!=='dark'){t='light';}document.documentElement.dataset.theme=t;}catch(e){}})();",
          }}
        />
      </head>
      <body className="min-h-screen font-sans text-ink antialiased">
        <SessionProvider>
          <CartProvider>
            <SiteChrome categories={categories}>{children}</SiteChrome>
            <WinterTheme />
            <AnalyticsPing />
          </CartProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
