'use client';

import { useState } from 'react';
import { BadgePercent, Check, Loader2, X } from 'lucide-react';
import type { AppliedCoupon } from '@/lib/coupon';
import { toman } from '@/lib/format';

export default function CouponField({
  coupon,
  discount,
  busy,
  error,
  onApply,
  onRemove,
}: {
  coupon: AppliedCoupon | null;
  discount: number;
  busy: boolean;
  error: string;
  onApply: (code: string) => Promise<boolean>;
  onRemove: () => void;
}) {
  const [code, setCode] = useState('');

  if (coupon) {
    return (
      <div className="rounded-xl border border-ok/30 bg-ok/[0.06] p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-ok/15 text-ok">
              <Check className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12px] font-bold text-ink">{coupon.label || coupon.code}</p>
              <p className="mt-0.5 text-[10px] text-zinc-500">
                کد <span className="font-bold" dir="ltr">{coupon.code}</span> اعمال شد
                {discount > 0 ? ` • ${toman(discount)} تخفیف` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRemove}
            aria-label="حذف کد تخفیف"
            className="grid size-7 shrink-0 place-items-center rounded-lg text-zinc-500 transition hover:bg-red-500/10 hover:text-red-500"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          const ok = await onApply(code);
          if (ok) setCode('');
        }}
        className="flex gap-2"
      >
        <div className="relative min-w-0 flex-1">
          <BadgePercent className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
          <input
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="کد تخفیف دارید؟"
            aria-label="کد تخفیف"
            autoComplete="off"
            dir="ltr"
            className="w-full rounded-xl border border-line bg-night py-2.5 pr-9 pl-3 text-left text-xs font-bold text-ink outline-none transition placeholder:font-normal placeholder:text-zinc-600 focus:border-brand focus:ring-4 focus:ring-brand/10"
          />
        </div>
        <button
          type="submit"
          disabled={busy || !code.trim()}
          className="btn btn-ghost shrink-0 rounded-xl px-3.5 py-2.5 text-xs disabled:opacity-50"
        >
          {busy ? <Loader2 className="size-4 animate-spin" /> : 'اعمال کد'}
        </button>
      </form>
      {error && <p className="mt-2 text-[11px] font-bold leading-5 text-red-500">{error}</p>}
    </div>
  );
}
