import type { Metadata } from 'next';
import Link from 'next/link';
import { returns, site } from '@/lib/site-content';

export const metadata: Metadata = {
  title: `شرایط مرجوعی کالا | ${site.name}`,
  description: returns.lead,
};

export default function ReturnsPage() {
  return (
    <div className="container-page max-w-3xl py-8 sm:py-14">
      <h1 className="text-2xl font-black sm:text-3xl">{returns.title}</h1>
      <p className="mt-3 text-sm leading-7 text-zinc-400">{returns.lead}</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {returns.promises.map((item) => (
          <div key={item.title} className="rounded-2xl border border-line bg-panel p-5">
            <h2 className="text-sm font-bold">{item.title}</h2>
            <p className="mt-2 text-xs leading-6 text-zinc-500">{item.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 space-y-4">
        {returns.blocks.map((block) => (
          <section key={block.title} className="rounded-3xl border border-line bg-panel p-6">
            <h2 className="text-base font-black">{block.title}</h2>
            {'text' in block && block.text && (
              <p className="mt-3 text-sm leading-7 text-zinc-400">{block.text}</p>
            )}
            {'intro' in block && block.intro && (
              <p className="mt-3 text-sm leading-7 text-zinc-400">{block.intro}</p>
            )}
            {'items' in block && block.items && (
              <ul className="mt-3 space-y-2 text-sm leading-7 text-zinc-400">
                {block.items.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" />
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <p className="mt-8 text-sm text-zinc-400">
        برای ثبت درخواست،{' '}
        <Link href="/contact" className="font-bold text-brand hover:text-brand-soft">
          با پشتیبانی تماس بگیرید
        </Link>
        .
      </p>
    </div>
  );
}
