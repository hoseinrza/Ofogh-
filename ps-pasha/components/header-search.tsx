'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';

export default function HeaderSearch({
  className = '',
  autoFocus = false,
  onDone,
}: {
  className?: string;
  autoFocus?: boolean;
  onDone?: () => void;
}) {
  const [value, setValue] = useState('');
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const term = value.trim();
    router.push(term ? `/products?q=${encodeURIComponent(term)}` : '/products');
    onDone?.();
    input.current?.blur();
  }

  return (
    <form onSubmit={submit} role="search" className={`relative ${className}`}>
      <input
        ref={input}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        autoFocus={autoFocus}
        type="search"
        placeholder="جستجوی کنسول، بازی یا لوازم جانبی…"
        aria-label="جستجوی محصول"
        className="h-11 w-full rounded-full border border-zinc-600/40 bg-surface pr-4 pl-14 text-[12px] font-semibold text-ink outline-none transition placeholder:text-zinc-600 hover:border-zinc-500/60 focus:border-brand/50 focus:bg-panel sm:text-[13px] [&::-webkit-search-cancel-button]:hidden"
      />

      {value && (
        <button
          type="button"
          onClick={() => {
            setValue('');
            input.current?.focus();
          }}
          aria-label="پاک کردن جستجو"
          className="absolute left-12 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-zinc-500 transition hover:bg-panel hover:text-ink"
        >
          <X className="size-3.5" />
        </button>
      )}

      <button
        type="submit"
        aria-label="جستجو"
        className="absolute left-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-brand text-white transition hover:bg-brand-soft"
      >
        <Search className="size-4" />
      </button>
    </form>
  );
}
