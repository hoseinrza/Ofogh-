import Link from 'next/link';
import { Clock, Mail, MapPin, Phone, ShieldCheck, Truck, Headphones } from 'lucide-react';
import Logo from './logo';
import type { Category } from '@/lib/catalog';
import { site } from '@/lib/site-content';

const perks = [
  { icon: ShieldCheck, text: 'ضمانت اصالت کالا' },
  { icon: Truck, text: 'ارسال به سراسر کشور' },
  { icon: Headphones, text: 'پشتیبانی هر روز ۱۰ تا ۲۲' },
];

const supportLinks = [
  { href: '/about', label: 'درباره ما' },
  { href: '/faq', label: 'سوالات متداول' },
  { href: '/blog', label: 'وبلاگ' },
  { href: '/returns', label: 'شرایط مرجوعی کالا' },
  { href: '/terms', label: 'قوانین و سیاست‌ها' },
  { href: '/contact', label: 'تماس با ما' },
];

export default function Footer({ categories }: { categories: Category[] }) {
  const roots = [...categories].sort((a, b) => b.total - a.total).slice(0, 6);
  const [primaryPhone, ...otherPhones] = site.phones;

  return (
    <footer className="mt-20 border-t border-line bg-surface">
      <div className="h-1 bg-gradient-to-l from-brand via-sale to-brand" />

      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.4fr] lg:gap-8">
        <div>
          <Logo />
          <p className="mt-4 text-sm leading-7 text-zinc-500">{site.short}</p>
          <ul className="mt-5 space-y-2 text-xs text-zinc-400">
            {perks.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2">
                <Icon className="size-4 shrink-0 text-brand" />
                {text}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
            <span className="h-4 w-1 rounded-full bg-brand" />
            خرید
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-zinc-500">
            {roots.map((category) => (
              <li key={category.slug}>
                <Link className="hover:text-brand" href={`/products?cat=${encodeURIComponent(category.slug)}`}>
                  {category.name}
                </Link>
              </li>
            ))}
            <li>
              <Link className="font-bold text-brand hover:text-brand-soft" href="/products">
                همه محصولات
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
            <span className="h-4 w-1 rounded-full bg-brand" />
            پشتیبانی
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-zinc-500">
            {supportLinks.map((link) => (
              <li key={link.href}>
                <Link className="hover:text-brand" href={link.href}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
            <span className="h-4 w-1 rounded-full bg-brand" />
            تماس با ما
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-zinc-500">
            {primaryPhone ? (
              <li className="flex items-center gap-2">
                <Phone className="size-4 shrink-0 text-brand" />
                <a
                  className="text-base font-bold text-ink hover:text-brand"
                  href={`tel:${primaryPhone.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))}`}
                  dir="ltr"
                >
                  {primaryPhone}
                </a>
              </li>
            ) : null}
            {otherPhones.map((phone) => (
              <li key={phone} className="flex items-center gap-2">
                <Phone className="size-4 shrink-0" />
                <a
                  className="hover:text-brand"
                  href={`tel:${phone.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))}`}
                  dir="ltr"
                >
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

      <div className="border-t border-line">
        <div className="container-page flex flex-col items-center justify-between gap-6 py-6 sm:flex-row">
          <div className="flex flex-col items-center gap-3 sm:items-start">
            <p className="text-xs text-zinc-500">© ۱۴۰۵ پی‌اس پاشا. همه حقوق برای این فروشگاه محفوظ است.</p>
            <p className="text-[11px] text-zinc-400">پرداخت امن با درگاه زرین‌پال · ارسال با پست پیشتاز</p>
          </div>

          <a
            referrerPolicy="origin"
            href="https://trustseal.enamad.ir/?id=728302&Code=IUBhZEfr2xihB3dg7qgEvroYA566B6l2"
            target="_blank"
            rel="noopener noreferrer"
            title="نماد اعتماد الکترونیکی"
            className="flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-2 shadow-sm transition hover:border-brand/40 hover:shadow"
          >
            <img
              src="/enamad.png"
              alt="نماد اعتماد الکترونیکی"
              width={62}
              height={68}
              className="h-16 w-auto"
              loading="lazy"
            />
            <span className="text-right leading-5">
              <span className="block text-xs font-bold text-ink">نماد اعتماد الکترونیکی</span>
              <span className="block text-[11px] text-zinc-500">کلیک کنید</span>
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
