'use client';

import { useEffect, useState } from 'react';

const toPersianDigits = (value: string) => value.replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);

type Left = { hours: string; minutes: string; seconds: string };

function remaining(): Left {
  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  const diff = Math.max(0, end.getTime() - now.getTime());

  const hours = Math.floor(diff / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1000);

  return {
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}

/** Countdown to the end of today's deals. */
export default function DealsTimer() {
  const [left, setLeft] = useState<Left | null>(null);

  useEffect(() => {
    const tick = () => setLeft(remaining());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const cells: { value: string; label: string }[] = [
    { value: left?.hours ?? '--', label: 'ساعت' },
    { value: left?.minutes ?? '--', label: 'دقیقه' },
    { value: left?.seconds ?? '--', label: 'ثانیه' },
  ];

  return (
    <div className="flex items-center gap-1.5" aria-label="زمان باقی‌مانده پیشنهادهای امروز">
      {cells.map((cell) => (
        <div
          key={cell.label}
          className="min-w-11 rounded-lg bg-surface px-1.5 py-1 text-center sm:min-w-12"
        >
          <div className="text-[13px] font-black tabular-nums text-ink" dir="ltr">
            {cell.value === '--' ? '--' : toPersianDigits(cell.value)}
          </div>
          <div className="text-[9px] text-zinc-500">{cell.label}</div>
        </div>
      ))}
    </div>
  );
}
