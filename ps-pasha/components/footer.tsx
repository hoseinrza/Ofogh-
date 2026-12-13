import Link from 'next/link';
import { Gamepad2, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-footer">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-brand to-indigo-500 text-white">
              <Gamepad2 className="size-5" />
            </span>
            <span className="text-lg font-black">پی‌اس پاشا</span>
          </div>
          <p className="mt-4 text-sm leading-7 text-zinc-400">
            فروشگاه تخصصی پلی‌استیشن؛ کنسول، دسته، هدست و بازی اورجینال با گارانتی معتبر و پشتیبانی واقعی.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold text-ink">خرید</h3>
          <ul className="mt-4 space-y-3 text-sm text-zinc-400">
            <li><Link className="hover:text-ink" href="/products?cat=consoles">کنسول‌های پلی‌استیشن</Link></li>
            <li><Link className="hover:text-ink" href="/products?cat=controllers">دسته و لوازم جانبی</Link></li>
            <li><Link className="hover:text-ink" href="/products?cat=games">بازی‌های اورجینال</Link></li>
            <li><Link className="hover:text-ink" href="/products?cat=services">اشتراک پلی‌استیشن پلاس</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold text-ink">پشتیبانی</h3>
          <ul className="mt-4 space-y-3 text-sm text-zinc-400">
            <li><Link className="hover:text-ink" href="/cart">سبد خرید</Link></li>
            <li><Link className="hover:text-ink" href="/products">رهگیری سفارش</Link></li>
            <li><span>شرایط گارانتی و مرجوعی</span></li>
            <li><span>پرسش‌های متداول</span></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold text-ink">تماس با ما</h3>
          <ul className="mt-4 space-y-3 text-sm text-zinc-400">
            <li className="flex items-center gap-2"><Phone className="size-4" /> ۰۲۱-۹۱۰۰۲۲۳۴</li>
            <li className="flex items-center gap-2"><MapPin className="size-4" /> تهران، خیابان ولیعصر، پلاک ۱۲۴</li>
            <li>شنبه تا پنجشنبه، ۱۰ تا ۲۰</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line/70 py-5">
        <p className="container-page text-center text-xs text-zinc-500">
          © ۱۴۰۵ پی‌اس پاشا. همه حقوق برای این فروشگاه محفوظ است. PLAYSTATION نام تجاری شرکت سونی است.
        </p>
      </div>
    </footer>
  );
}
