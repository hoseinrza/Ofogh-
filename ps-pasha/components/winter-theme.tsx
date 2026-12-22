'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Temporary winter theme: falling snow, settled snow banks and a snowman.
 *
 * Remove after the season: delete `<WinterTheme />` from `app/layout.tsx`
 * and the "winter" block at the bottom of `globals.css`. Setting
 * `NEXT_PUBLIC_WINTER_THEME=0` hides it without a code change.
 */

const WINTER_ENABLED = process.env.NEXT_PUBLIC_WINTER_THEME !== '0';

// Deterministic pseudo-random flakes (same values on server and client, so
// hydration never mismatches). A tiny LCG is enough for snow.
function makeFlakes(count: number) {
  let seed = 20261222;
  const next = () => {
    seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648;
    return seed / 2_147_483_648;
  };

  return Array.from({ length: count }, () => {
    const size = 3 + next() * 5; // 3–8 px
    return {
      left: next() * 100, // vw %
      size,
      duration: 8 + next() * 9, // seconds to cross the screen
      delay: -(next() * 16), // negative: flakes are already mid-fall
      drift: 8 + next() * 14, // sway amplitude, px
      swayDuration: 2.2 + next() * 2.6,
      opacity: 0.35 + next() * 0.55,
    };
  });
}

const FLAKES = makeFlakes(38);

function SnowmanSvg() {
  return (
    <svg width="118" height="150" viewBox="0 0 120 152" fill="none" role="presentation">
      {/* Snow mound he stands on. */}
      <ellipse cx="60" cy="140" rx="54" ry="11" fill="#ffffff" />
      <ellipse cx="60" cy="138" rx="54" ry="11" fill="#ffffff" />

      {/* Base ball. */}
      <circle cx="60" cy="110" r="27" fill="#ffffff" stroke="#e8eaf0" strokeWidth="1.5" />
      {/* Middle ball. */}
      <circle cx="60" cy="75" r="20" fill="#ffffff" stroke="#e8eaf0" strokeWidth="1.5" />
      {/* Head. */}
      <circle cx="60" cy="44" r="14" fill="#ffffff" stroke="#e8eaf0" strokeWidth="1.5" />

      {/* Soft shading. */}
      <ellipse cx="50" cy="116" rx="10" ry="6" fill="#f1f2f5" opacity="0.9" />
      <ellipse cx="52" cy="80" rx="7" ry="4" fill="#f1f2f5" opacity="0.9" />

      {/* Stick arms. */}
      <path d="M42 70 L20 56 M26 60 L21 50 M26 60 L32 50" stroke="#8a6b45" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M78 70 L100 62 M92 65 L97 55 M92 65 L86 53" stroke="#8a6b45" strokeWidth="2.4" strokeLinecap="round" />

      {/* Scarf (brand red). */}
      <rect x="48" y="56" width="24" height="7" rx="3.5" fill="#c5161c" />
      <path d="M66 58 q4 8 1 15 l-7 -1 q2 -7 0 -13 z" fill="#a5131a" />

      {/* Face. */}
      <circle cx="54.5" cy="41" r="1.8" fill="#202127" />
      <circle cx="65.5" cy="41" r="1.8" fill="#202127" />
      <polygon points="60,44 71,46.5 60,48.5" fill="#ff7700" />
      <circle cx="55" cy="48" r="0.9" fill="#202127" opacity="0.55" />
      <circle cx="59" cy="49.5" r="0.9" fill="#202127" opacity="0.55" />
      <circle cx="63" cy="49.5" r="0.9" fill="#202127" opacity="0.55" />
      <circle cx="67" cy="48" r="0.9" fill="#202127" opacity="0.55" />

      {/* Coal buttons. */}
      <circle cx="60" cy="68" r="1.9" fill="#202127" />
      <circle cx="60" cy="76" r="1.9" fill="#202127" />
      <circle cx="60" cy="84" r="1.9" fill="#202127" />

      {/* Bucket hat, slightly tilted. */}
      <g transform="rotate(-9 60 28)">
        <rect x="48" y="20" width="24" height="13" rx="2" fill="#3d3e46" />
        <rect x="43" y="32" width="34" height="4.5" rx="2.25" fill="#2b2c33" />
        <rect x="48" y="20" width="24" height="4" rx="2" fill="#4a4b55" />
      </g>

      {/* A few settled flakes on the balls. */}
      <circle cx="44" cy="98" r="1.4" fill="#ffffff" />
      <circle cx="74" cy="94" r="1.4" fill="#ffffff" />
      <circle cx="50" cy="60" r="1.2" fill="#ffffff" />
    </svg>
  );
}

export default function WinterTheme() {
  const [popped, setPopped] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  if (!WINTER_ENABLED) return null;

  const poke = () => {
    setPopped(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setPopped(false), 950);
  };

  return (
    <div aria-hidden="true">
      {/* Falling snow, over everything except drawers/modals. */}
      <div className="winter-snowfall pointer-events-none fixed inset-0 z-[45] overflow-hidden">
        {FLAKES.map((flake, index) => (
          <span
            key={index}
            className="winter-flake"
            style={{
              left: `${flake.left}vw`,
              width: flake.size,
              height: flake.size,
              opacity: flake.opacity,
              animationDuration: `${flake.duration}s`,
              animationDelay: `${flake.delay}s`,
            }}
          >
            <i
              style={{
                animationDuration: `${flake.swayDuration}s`,
                ['--winter-drift' as string]: `${flake.drift}px`,
              }}
            />
          </span>
        ))}
      </div>

      {/* Snow settled at the bottom edge of the screen. */}
      <div className="winter-banks pointer-events-none fixed inset-x-0 bottom-0 z-30 h-24 overflow-hidden">
        <div className="winter-bank -bottom-14 -left-16 h-40 w-[62vw]" />
        <div className="winter-bank -bottom-16 left-[28vw] h-44 w-[70vw]" />
        <div className="winter-bank -bottom-14 -right-16 h-40 w-[58vw]" />
        <div className="absolute inset-x-0 bottom-0 h-8 bg-white" />
      </div>

      {/* The snowman — poke him. Desktop only, the mobile nav owns that corner. */}
      <button
        type="button"
        onClick={poke}
        className="winter-snowman fixed bottom-0 left-[-26px] z-30 hidden origin-bottom-left scale-[0.7] cursor-pointer border-0 bg-transparent p-0 md:block"
        data-pop={popped}
        title="آدم‌برفی پاشا"
      >
        <SnowmanSvg />
      </button>
    </div>
  );
}
