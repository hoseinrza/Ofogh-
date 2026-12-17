'use client';

import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { fa } from '@/lib/format';
import { imageSrc } from '@/lib/image';

export default function ProductGallery({
  images,
  alt,
  discountPercent = 0,
  outOfStock = false,
}: {
  images: string[];
  alt: string;
  discountPercent?: number;
  outOfStock?: boolean;
}) {
  const list = images.filter(Boolean).length ? images.filter(Boolean) : ['/images/hero.jpg'];
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  const safeActive = Math.min(active, list.length - 1);
  const multiple = list.length > 1;

  const next = useCallback(() => setActive((index) => (index + 1) % list.length), [list.length]);
  const prev = useCallback(() => setActive((index) => (index - 1 + list.length) % list.length), [list.length]);

  useEffect(() => {
    if (!zoomed) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setZoomed(false);
      else if (event.key === 'ArrowLeft') next();
      else if (event.key === 'ArrowRight') prev();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [zoomed, next, prev]);

  return (
    <div>
      <div className="group relative overflow-hidden rounded-3xl border border-line bg-panel shadow-[0_22px_50px_-42px_rgba(16,18,24,0.55)]">
        <div className="relative aspect-square w-full overflow-hidden bg-[radial-gradient(circle_at_50%_38%,rgba(197,22,28,0.08),transparent_62%)] sm:aspect-[4/3] lg:aspect-square">
          <button
            type="button"
            onClick={() => setZoomed(true)}
            aria-label="نمایش بزرگ تصویر محصول"
            className="absolute inset-0 cursor-zoom-in"
          >
            <Image
              src={imageSrc(list[safeActive])}
              alt={alt}
              fill
              priority
              unoptimized
              sizes="(min-width: 1024px) 600px, 100vw"
              className="object-contain p-4 transition duration-500 group-hover:scale-[1.03] sm:p-8"
            />
          </button>

          <div className="pointer-events-none absolute right-3 top-3 flex flex-col items-end gap-1.5">
            {outOfStock && (
              <span className="rounded-lg bg-ink px-2 py-1 text-[10.5px] font-bold text-panel shadow-sm">
                ناموجود
              </span>
            )}
            {discountPercent > 0 && (
              <span className="rounded-lg bg-sale px-2 py-1 text-[11px] font-black text-white shadow-[0_8px_18px_-10px_rgba(255,119,0,0.95)]">
                {fa(discountPercent)}٪ تخفیف
              </span>
            )}
          </div>

          {multiple && (
            <>
              <button
                type="button"
                onClick={prev}
                aria-label="تصویر قبلی"
                className="absolute right-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full border border-line bg-panel/85 text-zinc-400 shadow-sm backdrop-blur transition hover:border-brand hover:text-brand sm:size-10"
              >
                <ChevronRight className="size-5" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="تصویر بعدی"
                className="absolute left-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full border border-line bg-panel/85 text-zinc-400 shadow-sm backdrop-blur transition hover:border-brand hover:text-brand sm:size-10"
              >
                <ChevronLeft className="size-5" />
              </button>
              <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-panel/85 px-2.5 py-1 text-[10.5px] font-bold text-zinc-400 backdrop-blur">
                {fa(safeActive + 1)} از {fa(list.length)}
              </span>
            </>
          )}

          <span className="pointer-events-none absolute bottom-3 right-3 hidden items-center gap-1 rounded-full bg-panel/85 px-2.5 py-1 text-[10px] font-bold text-zinc-500 backdrop-blur sm:inline-flex">
            <Expand className="size-3.5" />
            بزرگ‌نمایی
          </span>
        </div>
      </div>

      {multiple && (
        <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {list.map((src, index) => (
            <button
              key={`${src}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`تصویر ${index + 1} از ${list.length}`}
              aria-current={index === safeActive}
              className={`relative size-16 shrink-0 overflow-hidden rounded-xl border-2 bg-panel transition sm:size-20 ${
                index === safeActive
                  ? 'border-brand shadow-[0_10px_22px_-14px_rgba(197,22,28,0.85)]'
                  : 'border-line hover:border-brand/40'
              }`}
            >
              <Image
                src={imageSrc(src)}
                alt={`${alt} ${index + 1}`}
                fill
                unoptimized
                sizes="80px"
                className="object-contain p-1.5"
              />
            </button>
          ))}
        </div>
      )}

      {zoomed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="نمایش بزرگ تصویر محصول"
          onClick={() => setZoomed(false)}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm sm:p-10"
        >
          <button
            type="button"
            onClick={() => setZoomed(false)}
            aria-label="بستن نمایش تصویر"
            className="absolute left-4 top-4 z-10 grid size-10 place-items-center rounded-full bg-panel/95 text-zinc-400 shadow-lg transition hover:text-brand"
          >
            <X className="size-5" />
          </button>

          <div
            onClick={(event) => event.stopPropagation()}
            className="relative flex h-full max-h-[90vh] w-full max-w-4xl flex-col"
          >
            <div className="relative min-h-0 flex-1 overflow-hidden rounded-2xl bg-panel">
              <Image
                src={imageSrc(list[safeActive])}
                alt={alt}
                fill
                unoptimized
                sizes="90vw"
                className="object-contain p-4 sm:p-8"
              />

              {multiple && (
                <>
                  <button
                    type="button"
                    onClick={prev}
                    aria-label="تصویر قبلی"
                    className="absolute right-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-panel/90 text-zinc-400 shadow-md transition hover:border-brand hover:text-brand"
                  >
                    <ChevronRight className="size-5" />
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="تصویر بعدی"
                    className="absolute left-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-panel/90 text-zinc-400 shadow-md transition hover:border-brand hover:text-brand"
                  >
                    <ChevronLeft className="size-5" />
                  </button>
                </>
              )}
            </div>

            {multiple && (
              <div className="mt-3 flex items-center justify-center gap-2">
                {list.map((src, index) => (
                  <button
                    key={`zoom-${src}-${index}`}
                    type="button"
                    onClick={() => setActive(index)}
                    aria-label={`تصویر ${index + 1} از ${list.length}`}
                    aria-current={index === safeActive}
                    className={`relative size-12 overflow-hidden rounded-lg border-2 bg-panel transition ${
                      index === safeActive ? 'border-brand' : 'border-white/15 hover:border-white/40'
                    }`}
                  >
                    <Image
                      src={imageSrc(src)}
                      alt={`${alt} ${index + 1}`}
                      fill
                      unoptimized
                      sizes="48px"
                      className="object-contain p-1"
                    />
                  </button>
                ))}
                <span className="rounded-full bg-panel/90 px-3 py-1 text-[11px] font-bold text-zinc-300">
                  {fa(safeActive + 1)} از {fa(list.length)}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
