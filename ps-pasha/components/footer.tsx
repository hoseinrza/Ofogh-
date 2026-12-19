import Link from 'next/link';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import Logo from './logo';
import type { Category } from '@/lib/catalog';
import { site } from '@/lib/site-content';

export default function Footer({ categories }: { categories: Category[] }) {
  const roots = [...categories].sort((a, b) => b.total - a.total);

  return (
    <footer className="mt-20 border-t border-line bg-surface">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-4 text-sm leading-7 text-zinc-500">{site.short}</p>
          <p className="mt-3 text-xs leading-6 text-zinc-500">
            ما ضمانت اصالت کالا و بازگشت وجه در صورت مغایرت با نسخه اورجینال را می‌دهیم.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold text-ink">خرید</h3>
          <ul className="mt-4 space-y-3 text-sm text-zinc-500">
            {roots.map((category) => (
              <li key={category.slug}>
                <Link className="hover:text-brand" href={`/products?cat=${encodeURIComponent(category.slug)}`}>
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold text-ink">پشتیبانی</h3>
          <ul className="mt-4 space-y-3 text-sm text-zinc-500">
            <li><Link className="hover:text-brand" href="/about">درباره ما</Link></li>
            <li><Link className="hover:text-brand" href="/faq">سوالات متداول</Link></li>
            <li><Link className="hover:text-brand" href="/blog">وبلاگ</Link></li>
            <li><Link className="hover:text-brand" href="/returns">شرایط مرجوعی کالا</Link></li>
            <li><Link className="hover:text-brand" href="/terms">قوانین و سیاست‌ها</Link></li>
            <li><Link className="hover:text-brand" href="/contact">تماس با ما</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold text-ink">تماس با ما</h3>
          <ul className="mt-4 space-y-3 text-sm text-zinc-500">
            {site.phones.map((phone) => (
              <li key={phone} className="flex items-center gap-2">
                <Phone className="size-4 shrink-0" />
                <a className="hover:text-brand" href={`tel:${phone.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))}`} dir="ltr">
                  {phone}
                </a>
              </li>
            ))}
            <li className="flex items-start gap-2 leading-6">
              <MapPin className="mt-1 size-4 shrink-0" />
              {site.address}
            </li>
            <li className="flex items-center gap-2">
              <Mail className="size-4 shrink-0" />
              <span dir="ltr">{site.email}</span>
            </li>
            <li className="flex items-center gap-2">
              <Clock className="size-4 shrink-0" />
              {site.hours}
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line py-5">
        <div className="container-page flex flex-col items-center justify-center gap-4 text-center">
          <a
            referrerPolicy="origin"
            href="https://trustseal.enamad.ir/?id=728302&Code=IUBhZEfr2xihB3dg7qgEvroYA566B6l2"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block"
            title="نماد اعتماد الکترونیکی"
          >
            <img
              referrerPolicy="origin"
              src="https://trustseal.enamad.ir/logo.aspx?id=728302&Code=IUBhZEfr2xihB3dg7qgEvroYA566B6l2"
              alt="نماد اعتماد الکترونیکی"
              className="h-24 w-auto"
              style={{ cursor: 'pointer' }}
            />
          </a>
          <p className="text-xs text-zinc-500">
            © ۱۴۰۵ پی‌اس پاشا. همه حقوق برای این فروشگاه محفوظ است.
          </p>
        </div>
      </div>
    </footer>
  );
}
