'use client';

import { useEffect, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';

/** Mobile sheet that opens the shop filters from the bottom of the screen. */
export default function FilterSheet({
  count,
  active,
  children,
}: {
  count: string;
  active: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }

    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-9 items-center gap-1.5 rounded-lg bg-surface px-2.5 text-[11px] font-bold text-zinc-400 transition hover:text-brand"
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <SlidersHorizontal className="size-4 text-brand" />
        فیلترها
        {active && (
          <span className="rounded-md bg-brand px-1.5 py-0.5 text-[10px] text-white">فعال</span>
        )}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
          <button
            type="button"
            aria-label="بستن فیلترها"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-label="فیلترها"
            className="relative flex max-h-[85vh] w-full flex-col overflow-hidden rounded-t-2xl bg-panel shadow-[0_-20px_60px_-30px_rgba(16,18,24,0.6)] sm:max-w-md sm:rounded-2xl"
          >
            <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-line sm:hidden" />

            <div className="flex items-center justify-between gap-2 px-4 py-3">
              <p className="flex items-center gap-1.5 text-[13px] font-black">
                <SlidersHorizontal className="size-4 text-brand" />
                فیلترها
              </p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="بستن"
                className="grid size-8 place-items-center rounded-lg bg-surface text-zinc-500 transition hover:text-brand"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-2">{children}</div>

            <div className="border-t border-line p-3">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="btn btn-primary w-full"
              >
                نمایش {count} کالا
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
