import { api } from './api';

export type AppliedCoupon = {
  code: string;
  label: string;
  discountPercent: number | null;
  discountAmount: number | null;
  maxDiscount: number | null;
};

const STORAGE_KEY = 'ps-pasha-coupon';

export function loadStoredCoupon(): AppliedCoupon | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<AppliedCoupon> | null;
    if (!parsed || typeof parsed.code !== 'string' || !parsed.code.trim()) return null;

    return {
      code: parsed.code,
      label: typeof parsed.label === 'string' && parsed.label ? parsed.label : parsed.code,
      discountPercent: typeof parsed.discountPercent === 'number' ? parsed.discountPercent : null,
      discountAmount: typeof parsed.discountAmount === 'number' ? parsed.discountAmount : null,
      maxDiscount: typeof parsed.maxDiscount === 'number' ? parsed.maxDiscount : null,
    };
  } catch {
    return null;
  }
}

export function saveStoredCoupon(coupon: AppliedCoupon | null) {
  if (typeof window === 'undefined') return;

  try {
    if (coupon) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(coupon));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // storage can be unavailable in private mode; the coupon still works for this page view
  }
}

/** Mirrors the backend Coupon::discount_for calculation. */
export function couponDiscount(coupon: AppliedCoupon, subtotal: number): number {
  if (subtotal <= 0) return 0;

  const raw =
    coupon.discountPercent != null
      ? Math.floor((subtotal * coupon.discountPercent) / 100)
      : coupon.discountAmount ?? 0;
  const capped = coupon.maxDiscount != null ? Math.min(raw, coupon.maxDiscount) : raw;

  return Math.max(0, Math.min(capped, subtotal));
}

type ValidateResponse = {
  success: boolean;
  message?: string;
  data?: {
    code: string;
    label: string;
    discountPercent: number | null;
    discountAmount: number | null;
    maxDiscount: number | null;
    discount: number;
  };
};

export type CouponResult =
  | { ok: true; coupon: AppliedCoupon; discount: number }
  | { ok: false; message: string };

export async function validateCoupon(code: string, subtotal: number): Promise<CouponResult> {
  try {
    const result = await api<ValidateResponse>(
      `/api/coupons/validate?code=${encodeURIComponent(code)}&subtotal=${subtotal}`,
    );

    if (!result.success || !result.data) {
      return { ok: false, message: result.message || 'کد تخفیف وارد شده معتبر نیست.' };
    }

    if (result.data.discount <= 0) {
      return { ok: false, message: 'این کد تخفیف برای مبلغ سبد فعلی تخفیفی ندارد.' };
    }

    return {
      ok: true,
      discount: result.data.discount,
      coupon: {
        code: result.data.code,
        label: result.data.label || result.data.code,
        discountPercent: result.data.discountPercent,
        discountAmount: result.data.discountAmount,
        maxDiscount: result.data.maxDiscount,
      },
    };
  } catch (caught) {
    return {
      ok: false,
      message: caught instanceof Error && caught.message ? caught.message : 'بررسی کد تخفیف انجام نشد. دوباره تلاش کنید.',
    };
  }
}
