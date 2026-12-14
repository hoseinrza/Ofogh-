'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { fa } from '@/lib/format';

export type HeroSlide = {
  kicker: string;
  title: string;
  accent?: string;
  text: string;
  primary: { href: string; label: string };
  secondary?: { href: string; label: string };
  stats?: { value: string; label: string }[];
  media: ReactNode;
};

/** Hero slider: three slides, auto play, arrows, dots, counter and swipe. */
export default function HeroSlider({ slides, interval = 7000 }: { slides: HeroSlide[]; interval?: number }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  const go = useCallback(
    (next: number) => setIndex(((next % slides.length) + slides.length) % slides.length),
    [slides.length],
  );

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const id = window.setInterval(() => setIndex((current) => (current + 1) % slides.length), interval);
    return () => window.clearInterval(id);
  }, [paused, interval, slides.length, index]);

  return (
    <div
      className="theme-dark relative overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') go(index + 1);
        if (event.key === 'ArrowRight') go(index - 1);
      }}
      role="region"
      aria-roledescription="اسلایدر"
      aria-label="پیشنهادهای اصلی فروشگاه"
      tabIndex={-1}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-2/3 bg-[radial-gradient(circle_at_60%_50%,rgba(197,22,28,0.24),transparent_65%)]"
      />

      <div
        className="relative grid"
        onTouchStart={(event) => {
          touchX.current = event.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          if (touchX.current === null) return;
          const delta = (event.changedTouches[0]?.clientX ?? 0) - touchX.current;
          touchX.current = null;
          if (Math.abs(delta) < 40) return;
          go(delta > 0 ? index - 1 : index + 1);
        }}
      >
        {slides.map((slide, slideIndex) => {
          const active = slideIndex === index;

          return (
            <div
              key={slide.title}
              aria-hidden={!active}
              role="group"
              aria-roledescription="اسلاید"
              aria-label={`${fa(slideIndex + 1)} از ${fa(slides.length)}`}
              className={`col-start-1 row-start-1 flex flex-col justify-center p-4 pb-14 transition duration-500 ease-out sm:p-6 sm:pb-14 lg:p-8 lg:pb-12 ${
                active
                  ? 'translate-x-0 opacity-100'
                  : 'pointer-events-none translate-x-6 opacity-0'
              }`}
            >
              <div className="grid items-center gap-3 lg:grid-cols-[0.9fr_1.1fr] lg:gap-6">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-bold text-zinc-200 sm:text-[11px]">
                    <span className="size-1.5 rounded-full bg-brand" />
                    {slide.kicker}
                  </span>

                  <h2 className="mt-3 text-[1.4rem] font-black leading-[1.45] text-ink sm:text-3xl sm:leading-[1.35] lg:text-[2.4rem]">
                    {slide.title}
                    {slide.accent && (
                      <>
                        <br />
                        <span className="text-brand-soft">{slide.accent}</span>
                      </>
                    )}
                  </h2>

                  <p className="mt-2.5 max-w-md text-[12px] leading-6 text-zinc-400 sm:text-sm sm:leading-7">
                    {slide.text}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Link
                      href={slide.primary.href}
                      className="btn btn-primary !px-4 !text-[12px] sm:!px-5 sm:!text-sm"
                      tabIndex={active ? 0 : -1}
                    >
                      {slide.primary.label}
                      <ChevronLeft className="size-4" />
                    </Link>
                    {slide.secondary && (
                      <Link
                        href={slide.secondary.href}
                        tabIndex={active ? 0 : -1}
                        className="btn !px-3.5 !text-[12px] text-white ring-1 ring-white/25 hover:bg-white/10 sm:!px-4 sm:!text-sm"
                      >
                        {slide.secondary.label}
                      </Link>
                    )}
                  </div>

                  {slide.stats && (
                    <dl className="mt-4 grid max-w-md grid-cols-3 gap-2 border-t border-white/10 pt-3">
                      {slide.stats.map((stat) => (
                        <div key={stat.label} className="text-center">
                          <dt className="text-[13px] font-black text-ink sm:text-sm">{stat.value}</dt>
                          <dd className="mt-0.5 text-[10px] text-zinc-500">{stat.label}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>

                <div className="-mx-3 sm:mx-0">{slide.media}</div>
              </div>
            </div>
          );
        })}
      </div>

      {slides.length > 1 && (
        <>
          <div className="absolute bottom-3 right-3 flex items-center gap-1.5 sm:right-4">
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="اسلاید قبلی"
              className="grid size-8 place-items-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-brand"
            >
              <ChevronRight className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="اسلاید بعدی"
              className="grid size-8 place-items-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-brand"
            >
              <ChevronLeft className="size-4" />
            </button>
          </div>

          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
            {slides.map((slide, dotIndex) => (
              <button
                key={slide.title}
                type="button"
                onClick={() => go(dotIndex)}
                aria-label={`اسلاید ${fa(dotIndex + 1)}`}
                aria-current={dotIndex === index}
                className={`h-1.5 rounded-full transition-all ${
                  dotIndex === index ? 'w-7 bg-brand' : 'w-3 bg-white/25 hover:bg-white/40'
                }`}
              />
            ))}
          </div>

          <span className="absolute bottom-3 left-3 text-[11px] font-black tabular-nums text-zinc-500 sm:left-4">
            {fa(index + 1)} / {fa(slides.length)}
          </span>

          <div aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 bg-white/10">
            <div
              key={index}
              style={{ animationDuration: `${interval}ms` }}
              className={`h-full bg-brand/80 ${paused ? '[animation-play-state:paused]' : ''} hero-progress-bar`}
            />
          </div>
        </>
      )}
    </div>
  );
}
