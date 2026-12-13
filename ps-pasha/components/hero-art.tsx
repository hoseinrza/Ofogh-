/**
 * Custom vector hero art: a console and controller in three-quarter view.
 * All shapes are plain SVG so the scene can be rebuilt layer by layer in Figma.
 * Layer order: grid, glow, console, controller, floating shapes, light accents.
 */
export default function HeroArt({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1600 620"
      role="img"
      aria-label="تصویر برداری کنسول بازی و دسته کنترلر با نور قرمز"
      className={className}
    >
      <defs>
        <linearGradient id="psFront" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#f1f2f6" />
          <stop offset="100%" stopColor="#d8dae2" />
        </linearGradient>
        <linearGradient id="psSide" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c9ccd6" />
          <stop offset="100%" stopColor="#9aa0ad" />
        </linearGradient>
        <linearGradient id="psCore" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#26272e" />
          <stop offset="100%" stopColor="#101116" />
        </linearGradient>
        <linearGradient id="padBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#d6d9e1" />
        </linearGradient>
        <linearGradient id="padGrip" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#eff0f4" />
          <stop offset="100%" stopColor="#b9bcc6" />
        </linearGradient>
        <linearGradient id="redLine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#c5161c" stopOpacity="0.1" />
          <stop offset="50%" stopColor="#ff3b40" />
          <stop offset="100%" stopColor="#c5161c" stopOpacity="0.1" />
        </linearGradient>
        <radialGradient id="glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#c5161c" stopOpacity="0.55" />
          <stop offset="60%" stopColor="#c5161c" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#c5161c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="floor" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* grid */}
      <g stroke="#ffffff" strokeOpacity="0.06" strokeWidth="1">
        {Array.from({ length: 9 }).map((_, index) => (
          <line key={`v${index}`} x1={index * 200} y1="0" x2={index * 200} y2="620" />
        ))}
        {Array.from({ length: 4 }).map((_, index) => (
          <line key={`h${index}`} x1="0" y1={index * 200} x2="1600" y2={index * 200} />
        ))}
      </g>

      {/* glow behind the console */}
      <ellipse cx="1050" cy="300" rx="420" ry="300" fill="url(#glow)" />

      {/* floor shadow */}
      <ellipse cx="1010" cy="520" rx="330" ry="46" fill="url(#floor)" />

      {/* console body, three-quarter view */}
      <g>
        <path d="M905 150 L1140 112 L1140 470 L905 508 Z" fill="url(#psFront)" />
        <path d="M1140 112 L1200 146 L1200 504 L1140 470 Z" fill="url(#psSide)" />
        <path d="M930 168 L1115 140 L1115 458 L930 486 Z" fill="url(#psCore)" opacity="0.96" />
        <path d="M930 168 L1115 140 L1115 172 L930 200 Z" fill="#f7f8fb" opacity="0.16" />
        <path d="M948 214 L1097 192 L1097 200 L948 222 Z" fill="#ffffff" opacity="0.22" />
        <path d="M948 226 L1097 204 L1097 208 L948 230 Z" fill="#ffffff" opacity="0.12" />
        <path d="M1140 112 L1200 146 L1200 176 L1140 142 Z" fill="#ffffff" opacity="0.5" />
        <path d="M1146 240 L1196 258 L1196 262 L1146 244 Z" fill="#c5161c" opacity="0.7" />
        {/* stand */}
        <path d="M960 508 L1160 476 L1180 492 L980 524 Z" fill="#202127" opacity="0.85" />
        <path d="M980 524 L1180 492 L1180 500 L980 532 Z" fill="#c5161c" opacity="0.35" />
      </g>

      {/* controller, three-quarter view */}
      <g transform="translate(470 262) scale(1.12) rotate(-9)">
        {/* grips */}
        <path d="M60 60 C20 110 26 190 64 214 C96 234 128 206 138 168 L150 112 Z" fill="url(#padGrip)" />
        <path d="M300 60 C340 110 334 190 296 214 C264 234 232 206 222 168 L210 112 Z" fill="url(#padGrip)" opacity="0.92" />
        {/* body */}
        <path
          d="M180 34 C246 34 292 52 306 76 C318 96 312 128 300 146 L272 178 C258 194 238 202 214 202 L146 202 C122 202 102 194 88 178 L60 146 C48 128 42 96 54 76 C68 52 114 34 180 34 Z"
          fill="url(#padBody)"
        />
        {/* top highlight */}
        <path d="M96 62 C130 44 232 44 266 62" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="6" fill="none" strokeLinecap="round" />
        {/* touch pad */}
        <rect x="126" y="60" width="108" height="38" rx="8" fill="#e5e7ee" stroke="#c2c6d2" strokeWidth="2" />
        {/* sticks */}
        <circle cx="108" cy="150" r="26" fill="#2b2c33" />
        <circle cx="108" cy="150" r="18" fill="#f4f5f8" />
        <circle cx="252" cy="150" r="26" fill="#2b2c33" />
        <circle cx="252" cy="150" r="18" fill="#f4f5f8" />
        {/* dpad */}
        <g fill="#2b2c33">
          <rect x="88" y="88" width="10" height="30" rx="3" />
          <rect x="78" y="98" width="30" height="10" rx="3" />
        </g>
        {/* face buttons */}
        <g fill="none" stroke="#9aa0ad" strokeWidth="3">
          <circle cx="258" cy="96" r="7" stroke="#c5161c" />
          <circle cx="278" cy="104" r="7" />
          <path d="M258 122 l8 12 h-16 z" />
          <rect x="284" y="128" width="13" height="13" rx="2" />
        </g>
        {/* light bar */}
        <path d="M146 40 L214 40" stroke="url(#redLine)" strokeWidth="6" strokeLinecap="round" />
      </g>

      {/* floating shapes: PlayStation symbols, low contrast */}
      <g fill="none" strokeLinecap="round">
        <rect x="250" y="120" width="54" height="54" rx="6" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="3" transform="rotate(16 277 147)" />
        <path d="M700 96 l34 56 h-68 z" stroke="#c5161c" strokeOpacity="0.7" strokeWidth="3" />
        <path d="M1320 430 l30 30 M1350 430 l-30 30" stroke="#ffffff" strokeOpacity="0.3" strokeWidth="4" />
        <circle cx="420" cy="470" r="22" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="3" />
        <circle cx="1268" cy="150" r="10" stroke="#c5161c" strokeOpacity="0.8" strokeWidth="3" />
        <rect x="1460" y="300" width="26" height="26" rx="4" stroke="#ffffff" strokeOpacity="0.16" strokeWidth="3" transform="rotate(-22 1473 313)" />
        <path d="M170 300 l22 38 h-44 z" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="3" />
        <rect x="760" y="520" width="40" height="40" rx="5" stroke="#ffffff" strokeOpacity="0.1" strokeWidth="3" transform="rotate(28 780 540)" />
      </g>

      {/* red accent dots */}
      <g fill="#c5161c">
        <circle cx="640" cy="180" r="5" opacity="0.8" />
        <circle cx="1180" cy="70" r="4" opacity="0.55" />
        <circle cx="330" cy="380" r="4" opacity="0.5" />
      </g>
    </svg>
  );
}
