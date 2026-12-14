'use client';

import { useRouter } from 'next/navigation';
import { ChevronDown } from 'lucide-react';

export type SortOption = { value: string; label: string };

export default function ShopSort({
  value,
  options,
  params,
}: {
  value: string;
  options: SortOption[];
  params: Record<string, string>;
}) {
  const router = useRouter();

  function change(next: string) {
    const search = new URLSearchParams(params);
    if (next === 'new') search.delete('sort');
    else search.set('sort', next);
    search.delete('page');
    const query = search.toString();
    router.push(query ? `/products?${query}` : '/products', { scroll: false });
  }

  return (
    <label className="relative flex h-9 min-w-0 items-center gap-1.5 rounded-lg bg-surface px-2.5 text-[11px] font-bold text-zinc-500">
      <span className="shrink-0 text-zinc-600">چیدمان:</span>
      <select
        value={value}
        onChange={(event) => change(event.target.value)}
        aria-label="ترتیب نمایش محصولات"
        className="max-w-[88px] min-w-0 appearance-none bg-transparent pl-4 text-[11px] font-bold text-ink outline-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute left-2 size-3.5 text-zinc-600" />
    </label>
  );
}
