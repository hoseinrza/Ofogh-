import type { Metadata } from 'next';
import './globals.css';
import { CartProvider } from '@/components/cart-provider';
import { SessionProvider } from '@/components/session';
import Header from '@/components/header';
import Footer from '@/components/footer';

export const metadata: Metadata = {
  title: 'پی‌اس پاشا | فروشگاه تخصصی پلی‌استیشن',
  description: 'خرید کنسول پلی‌استیشن ۵، دسته دوال سنس، هدست و بازی اورجینال با گارانتی معتبر و ارسال سریع.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var t=localStorage.getItem('ps-pasha-theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';}document.documentElement.dataset.theme=t;}catch(e){}})();",
          }}
        />
      </head>
      <body className="min-h-screen font-sans text-zinc-100 antialiased">
        <SessionProvider>
          <CartProvider>
            <Header />
            <main>{children}</main>
            <Footer />
          </CartProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
