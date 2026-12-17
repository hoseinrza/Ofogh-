'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  couponDiscount,
  loadStoredCoupon,
  saveStoredCoupon,
  validateCoupon,
  type AppliedCoupon,
} from '@/lib/coupon';

/** Keeps the applied coupon in localStorage so the cart and checkout stay in sync. */
export function useCoupon(subtotal: number) {
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const subtotalRef = useRef(subtotal);

  subtotalRef.current = subtotal;

  useEffect(() => {
    setCoupon(loadStoredCoupon());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveStoredCoupon(coupon);
  }, [coupon, hydrated]);

  const apply = useCallback(async (raw: string) => {
    const code = raw.trim();
    if (!code) {
      setError('کد تخفیف را وارد کنید.');
      return false;
    }

    setBusy(true);
    setError('');
    const result = await validateCoupon(code, subtotalRef.current);
    setBusy(false);

    if (!result.ok) {
      setError(result.message);
      return false;
    }

    setCoupon(result.coupon);
    return true;
  }, []);

  const remove = useCallback(() => {
    setCoupon(null);
    setError('');
  }, []);

  const clearError = useCallback(() => setError(''), []);

  const discount = useMemo(() => (coupon ? couponDiscount(coupon, subtotal) : 0), [coupon, subtotal]);

  return { coupon, discount, busy, error, apply, remove, clearError };
}
