type Props = {
  /** dark = white text (for dark sections), light = dark text (for light sections). */
  tone?: 'dark' | 'light';
  className?: string;
};

/**
 * PS PASHA logo, rebuilt as vectors to match the site theme.
 * Shape language from the original logo: bold Persian wordmark plus a sphere
 * with a red sweep. The sphere keeps the brand red #C5161C.
 */
export default function Logo({ tone = 'light', className = '' }: Props) {
  const text = tone === 'dark' ? '#ffffff' : '#202127';
  const sub = tone === 'dark' ? '#a9aab3' : '#777982';

  return (
    <span className={`flex items-center gap-2.5 ${className}`} aria-label="پی‌اس پاشا">
      <svg viewBox="0 0 48 48" className="size-9 shrink-0 sm:size-10" role="img" aria-hidden>
        <defs>
          <linearGradient id="logoSphere" x1="0.15" y1="0" x2="0.85" y2="1">
            <stop offset="0%" stopColor="#2b2c33" />
            <stop offset="100%" stopColor="#15161a" />
          </linearGradient>
          <linearGradient id="logoSweep" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ff4b50" />
            <stop offset="100%" stopColor="#c5161c" />
          </linearGradient>
          <clipPath id="logoClip">
            <circle cx="24" cy="24" r="23" />
          </clipPath>
        </defs>

        <circle cx="24" cy="24" r="23" fill="url(#logoSphere)" />
        <circle cx="24" cy="24" r="23" fill="none" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="1.5" />

        <g clipPath="url(#logoClip)">
          <path d="M-4 31 C 12 21, 30 21, 52 12 L52 22 C 30 30, 12 31, -4 40 Z" fill="url(#logoSweep)" />
          <path d="M-4 37 C 12 28, 30 27, 52 19" fill="none" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1.4" />
        </g>

        <circle cx="17" cy="14" r="4" fill="#ffffff" fillOpacity="0.12" />
      </svg>

      <span className="flex flex-col leading-none">
        <svg viewBox="0 0 132 34" className="h-6 w-auto sm:h-7" role="img" aria-label="پی‌اس پاشا">
          <text
            x="131"
            y="24"
            textAnchor="end"
            fill={text}
            fontSize="26"
            fontWeight="900"
            fontFamily="Vazirmatn, Tahoma, sans-serif"
            direction="rtl"
          >
            پی‌اس پاشا
          </text>
        </svg>
        <span
          className="mt-0.5 hidden text-[9px] font-semibold tracking-[0.18em] sm:block"
          style={{ color: sub }}
          dir="ltr"
        >
          PS PASHA STORE
        </span>
      </span>
    </span>
  );
}
