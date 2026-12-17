'use client';

import { useState } from 'react';
import { Check, ShoppingCart } from 'lucide-react';
import { useCart } from './cart-provider';

export default function AddToCart({
  slug,
  full = false,
  variant = 'icon',
  disabled = false,
  className = '',
}: {
  slug: string;
  full?: boolean;
  variant?: 'icon' | 'pill';
  disabled?: boolean;
  className?: string;
}) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  function handleClick() {
    if (disabled) return;
    add(slug);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  }

  if (full) {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled}
        className={`btn w-full ${disabled ? 'cursor-not-allowed bg-surface text-zinc-500' : 'btn-primary'} ${className}`}
      >
        {disabled ? 'این کالا ناموجود است' : added ? 'به سبد اضافه شد' : 'افزودن به سبد خرید'}
        {!disabled && (added ? <Check className="size-5" /> : <ShoppingCart className="size-5" />)}
      </button>
    );
  }

  if (variant === 'pill') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label="افزودن به سبد خرید"
        className="grid w-9 shrink-0 place-items-center border-r border-white/25 text-white transition hover:bg-black/15"
      >
        {added ? <Check className="size-4" /> : <ShoppingCart className="size-4" />}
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
