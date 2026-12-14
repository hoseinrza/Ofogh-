'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

type Props = {
  title?: string;
  sub?: string;
  href?: string;
  linkLabel?: string;
  children: ReactNode;
};

/** Horizontal product rail with snap scrolling and arrow buttons (RTL aware). */
export default function ProductCarousel({ title, sub, href, linkLabel = 'نمایش همه', children }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    const element = trackRef.current;
    if (!element) return;
    const offset = Math.abs(element.scrollLeft);
    setCanPrev(offset > 8);
    setCanNext(offset + element.clientWidth < element.scrollWidth - 8);
  }, []);

  useEffect(() => {
    update();
    const element = trackRef.current;
    if (!element) return;

    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [update]);

  function move(direction: -1 | 1) {
    const element = trackRef.current;
    if (!element) return;
    element.scrollBy({ left: direction * element.clientWidth * 0.85, behavior: 'smooth' });
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          {title && <h2 className="text-xl font-black sm:text-2xl">{title}</h2>}
          {sub && <p className="mt-1.5 text-xs text-zinc-500 sm:text-sm">{sub}</p>}
        </div>

        <div className="flex items-center gap-2">
          {href && (
            <Link href={href} className="btn btn-ghost !px-3 !py-2 !text-xs sm:!px-4 sm:!text-sm">
              {linkLabel}
              <ChevronLeft className="size-4" />
            </Link>
          )}
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => move(1)}
              disabled={!canPrev}
              aria-label="قبلی"
              className="grid size-9 place-items-center rounded-xl border border-line bg-panel text-ink transition hover:border-brand hover:text-brand disabled:opacity-30 disabled:hover:border-line disabled:hover:text-ink"
            >
              <ChevronRight className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => move(-1)}
              disabled={!canNext}
              aria-label="بعدی"
              className="grid size-9 place-items-center rounded-xl border border-line bg-panel text-ink transition hover:border-brand hover:text-brand disabled:opacity-30 disabled:hover:border-line disabled:hover:text-ink"
            >
              <ChevronLeft className="size-4" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={trackRef}
        onScroll={update}
        className="mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] sm:mt-6 sm:gap-4 [&::-webkit-scrollbar]:hidden"
      >
        {Array.isArray(children) ? (
          children.map((child, index) => (
            <div key={index} className="w-[68%] shrink-0 snap-start sm:w-[232px] lg:w-[252px]">
              {child}
            </div>
          ))
        ) : (
          <div className="w-[68%] shrink-0 snap-start sm:w-[232px] lg:w-[252px]">{children}</div>
        )}
      </div>
    </div>
  );
}
