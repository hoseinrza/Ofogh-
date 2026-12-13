import type { Metadata } from 'next';
import Link from 'next/link';
import { faqs, site } from '@/lib/site-content';

export const metadata: Metadata = {
  title: `سوالات متداول | ${site.name}`,
  description: faqs.lead,
};

export default function FaqPage() {
  return (
    <div className="container-page max-w-3xl py-8 sm:py-14">
      <h1 className="text-2xl font-black sm:text-3xl">{faqs.title}</h1>
      <p className="mt-3 text-sm leading-7 text-zinc-400">{faqs.lead}</p>

      {faqs.groups.map((group) => (
        <section key={group.title} className="mt-8">
          <h2 className="text-sm font-bold text-brand">{group.title}</h2>
          <div className="mt-3 space-y-3">
            {group.items.map((item) => (
              <details key={item.q} className="group rounded-2xl border border-line bg-panel p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold">
                  {item.q}
                  <span className="text-lg text-zinc-500 transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-7 text-zinc-400">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      ))}

      <p className="mt-8 text-sm text-zinc-400">
        پاسخ سوال خود را پیدا نکردید؟{' '}
        <Link href="/contact" className="font-bold text-brand hover:text-brand-soft">
          با ما تماس بگیرید
        </Link>
      </p>
    </div>
  );
}
