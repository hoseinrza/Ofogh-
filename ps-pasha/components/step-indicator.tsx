import { Check } from 'lucide-react';
import { fa } from '@/lib/format';

/** 1-based step progress bar used on the cart and checkout pages. */
export default function StepIndicator({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex items-center gap-1 sm:gap-2" aria-label="مراحل خرید">
      {steps.map((title, index) => {
        const step = index + 1;
        const done = step < current;
        const active = step === current;

        return (
          <li
            key={title}
            aria-current={active ? 'step' : undefined}
            className={`flex items-center gap-1.5 sm:gap-2.5 ${index === steps.length - 1 ? 'shrink-0' : 'min-w-0 flex-1'}`}
          >
            <span
              className={`grid size-7 shrink-0 place-items-center rounded-full text-[11px] font-black transition sm:size-8 sm:text-xs ${
                active
                  ? 'bg-brand text-white shadow-[0_8px_18px_-10px_rgba(197,22,28,0.95)] ring-4 ring-brand/15'
                  : done
                    ? 'bg-brand/10 text-brand'
                    : 'border border-line bg-panel text-zinc-500'
              }`}
            >
              {done ? <Check className="size-3.5 sm:size-4" /> : fa(step)}
            </span>
            <span
              className={`truncate text-[10.5px] font-bold sm:text-xs ${
                active ? 'text-ink' : done ? 'text-zinc-300' : 'text-zinc-500'
              }`}
            >
              {title}
            </span>
            {index < steps.length - 1 && (
              <span
                aria-hidden
                className={`mx-0.5 h-0.5 min-w-3 flex-1 rounded-full sm:mx-1.5 ${done ? 'bg-brand/60' : 'bg-line'}`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
