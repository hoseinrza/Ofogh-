'use client';

import { useEffect, useMemo, useState } from 'react';
import { api, type ApiProduct } from '@/lib/api';
import { toProduct } from '@/lib/store';
import type { Product } from '@/lib/products';
import { useCart, type CartLine } from './cart-provider';

export type StoreSettings = {
  storeName?: string;
  shippingCost?: number;
};

export type CartItem = {
  line: CartLine;
  product: Product;
};

export const DEFAULT_SHIPPING_COST = 45_000;

/** Loads the cart's products and shipping settings and resolves cart lines against them. */
export function useCartData() {
  const { lines } = useCart();
  const [catalog, setCatalog] = useState<Product[]>([]);
  const [settings, setSettings] = useState<StoreSettings>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Only the products currently in the cart are fetched (the full catalog has 24k+ rows).
  const slugKey = useMemo(
    () => Array.from(new Set(lines.map((line) => line.slug))).sort().join(','),
    [lines],
  );

  useEffect(() => {
    let active = true;

    const productsRequest = slugKey
      ? api<{ data: ApiProduct[] }>(`/api/products?compact=1&slugs=${encodeURIComponent(slugKey)}`)
      : Promise.resolve({ data: [] as ApiProduct[] });

    Promise.all([productsRequest, api<{ data: StoreSettings }>('/api/settings')])
      .then(([products, config]) => {
        if (!active) return;
        setCatalog((products.data ?? []).map(toProduct));
        setSettings(config.data ?? {});
      })
      .catch(() => {
        if (active) setError('فروشگاه در دسترس نیست. اتصال اینترنت یا بک‌اند را بررسی کنید.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slugKey]);

  const items = useMemo<CartItem[]>(
    () =>
      lines
        .map((line) => ({ line, product: catalog.find((item) => item.slug === line.slug) }))
        .filter((item): item is CartItem => Boolean(item.product)),
    [lines, catalog],
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.product.price * item.line.qty, 0),
    [items],
  );

  const savings = useMemo(
    () =>
      items.reduce((sum, item) => {
        const oldPrice = item.product.oldPrice;
        return sum + (oldPrice && oldPrice > item.product.price ? (oldPrice - item.product.price) * item.line.qty : 0);
      }, 0),
    [items],
  );

  const count = useMemo(() => items.reduce((sum, item) => sum + item.line.qty, 0), [items]);

  const shortages = useMemo(
    () => items.filter(({ line, product }) => (product.stock ?? 0) < line.qty),
    [items],
  );

  const missingSlugs = useMemo(
    () => (loading || error ? [] : lines.filter((line) => !catalog.some((item) => item.slug === line.slug)).map((line) => line.slug)),
    [lines, catalog, loading, error],
  );

  return {
    catalog,
    settings,
    loading,
    error,
    items,
    subtotal,
    savings,
    count,
    shortages,
    missingSlugs,
    shippingCost: settings.shippingCost ?? DEFAULT_SHIPPING_COST,
  };
}
