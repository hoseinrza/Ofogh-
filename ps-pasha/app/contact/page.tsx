import type { Metadata } from 'next';
import { Mail, MapPin, Phone } from 'lucide-react';
import { contact, site } from '@/lib/site-content';

export const metadata: Metadata = {
  title: `تماس با ما | ${site.name}`,
  description: contact.lead,
};

export default function ContactPage() {
  return (
    <div className="container-page max-w-3xl py-8 sm:py-14">
      <h1 className="text-2xl font-black sm:text-3xl">{contact.title}</h1>
      <p className="mt-3 text-sm leading-7 text-zinc-400">{contact.lead}</p>

      <section className="mt-8 rounded-3xl border border-line bg-panel p-6">
        <h2 className="text-lg font-black">راه‌های ارتباطی</h2>

        <div className="mt-5 space-y-5 text-sm">
          <div className="flex items-start gap-3">
            <MapPin className="mt-1 size-5 shrink-0 text-brand" />
            <div>
              <p className="font-bold">مراجعه حضوری</p>
              <p className="mt-1 leading-7 text-zinc-400">{site.address}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Phone className="mt-1 size-5 shrink-0 text-brand" />
            <div>
              <p className="font-bold">شماره‌های تماس</p>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-zinc-400" dir="ltr">
                {site.phones.map((phone) => (
                  <a
                    key={phone}
                    className="hover:text-brand"
                    href={`tel:${phone.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))}`}
                  >
                    {phone}
                  </a>
                ))}
              </div>
              <p className="mt-2 text-xs text-zinc-500">{site.hours}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Mail className="mt-1 size-5 shrink-0 text-brand" />
            <div>
              <p className="font-bold">آدرس ایمیل</p>
              <a className="mt-1 block text-zinc-400 hover:text-brand" href={`mailto:${site.email}`} dir="ltr">
                {site.email}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-6 border-t border-line pt-5">
          <p className="text-sm font-bold">شبکه‌های اجتماعی</p>
          <p className="mt-2 text-sm text-zinc-400">{site.socials.join(' · ')}</p>
        </div>
      </section>
    </div>
  );
}
