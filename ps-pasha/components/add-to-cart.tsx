'use client';

import { useState } from 'react';
import { Check, ShoppingCart } from 'lucide-react';
import { useCart } from './cart-provider';

export default function AddToCart({ slug, full = false }: { slug: string; full?: boolean }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  function handleClick() {
    add(slug);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  }

  if (full) {
    return (
      <button type="button" onClick={handleClick} className="btn btn-primary w-full">
        {added ? <Check className="size-5" /> : <ShoppingCart className="size-5" />}
        {added ? 'به سبد اضافه شد' : 'افزودن به سبد خرید'}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="افزودن به سبد خرید"
      className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand/15 text-brand transition hover:bg-brand hover:text-white sm:size-10 sm:rounded-xl"
    >
      {added ? <Check className="size-5" /> : <ShoppingCart className="size-5" />}
    </button>
  );
}
