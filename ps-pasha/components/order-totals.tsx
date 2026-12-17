import { toman } from '@/lib/format';

export default function OrderTotals({
  subtotal,
  savings = 0,
  discount = 0,
  couponLabel,
  shipping,
  shippingPending = false,
  total,
}: {
  subtotal: number;
  savings?: number;
  discount?: number;
  couponLabel?: string;
  shipping: number;
  shippingPending?: boolean;
  total: number;
}) {
  return (
    <div>
      <div className="space-y-2.5 text-[12.5px]">
        <div className="flex items-center justify-between gap-2 text-zinc-400">
          <span>جمع کالاها</span>
          <span className="font-bold text-zinc-300">{toman(subtotal)}</span>
        </div>

        {savings > 0 && (
          <div className="flex items-center justify-between gap-2 text-zinc-400">
            <span>سود شما از تخفیف محصولات</span>
            <span className="font-bold text-ok">{toman(savings)}</span>
          </div>
        )}

        {discount > 0 && (
          <div className="flex items-center justify-between gap-2 text-zinc-400">
            <span className="truncate">کد تخفیف{couponLabel ? ` (${couponLabel})` : ''}</span>
            <span className="shrink-0 font-bold text-ok">{toman(discount)}</span>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 text-zinc-400">
          <span>هزینه ارسال</span>
          {shippingPending ? (
            <span className="text-[11px] font-bold text-zinc-500">در حال محاسبه…</span>
          ) : shipping === 0 ? (
            <span className="font-bold text-ok">رایگان</span>
          ) : (
            <span className="font-bold text-zinc-300">{toman(shipping)}</span>
          )}
        </div>
      </div>

      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-dashed border-line pt-3.5">
        <span className="text-[13px] font-extrabold text-ink">مبلغ قابل پرداخت</span>
        <span className="text-lg font-black text-ink">{toman(total)}</span>
      </div>
    </div>
  );
}
