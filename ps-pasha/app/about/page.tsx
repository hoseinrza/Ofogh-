import type { Metadata } from 'next';
import Link from 'next/link';
import { about, site } from '@/lib/site-content';

export const metadata: Metadata = {
  title: `درباره ما | ${site.name}`,
  description: about.lead,
};

export default function AboutPage() {
  return (
    <div className="container-page max-w-3xl py-8 sm:py-14">
      <h1 className="text-2xl font-black sm:text-3xl">{about.title}</h1>
      <p className="mt-3 text-sm leading-7 text-zinc-400">{about.lead}</p>

      <section className="mt-8 rounded-3xl border border-line bg-panel p-6">
        <span className="text-xs font-bold text-brand">{about.introTitle}</span>
        <h2 className="mt-2 text-lg font-black">{about.introHeading}</h2>
        <p className="mt-3 text-sm leading-7 text-zinc-400">{about.intro}</p>
      </section>

      <div className="mt-6 space-y-4">
        {about.sections.map((section) => (
          <section key={section.title} className="rounded-3xl border border-line bg-panel p-6">
            <span className="text-xs font-bold text-brand">{section.kicker}</span>
            <h2 className="mt-2 text-lg font-black">{section.title}</h2>
            <p className="mt-3 text-sm leading-7 text-zinc-400">{section.text}</p>
          </section>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        <Link href="/products" className="btn btn-primary">مشاهده محصولات</Link>
        <Link href="/contact" className="btn btn-ghost">تماس با ما</Link>
      </div>
    </div>
  );
}
