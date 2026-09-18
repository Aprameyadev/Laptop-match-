import React from 'react';
import { Link } from '../router.tsx';

interface BrandLogoProps {
  variant?: 'full' | 'compact' | 'mark-only';
  theme?: 'light' | 'dark' | 'auto';
  className?: string;
  href?: string;
}

export function BrandMark({ className = 'w-9 h-9', invert = false }: { className?: string; invert?: boolean }) {
  return (
    <div
      className={`relative rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 duration-200 ${
        invert
          ? 'bg-stone-100 text-stone-950 shadow-sm border border-stone-200'
          : 'bg-stone-900 text-amber-400 shadow-md shadow-stone-900/20 border border-stone-800'
      } ${className}`}
    >
      {/* Precision Geometric Brand Mark SVG */}
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-5 h-5"
        aria-hidden="true"
      >
        {/* Outer Calibrated Frame */}
        <rect
          x="4.5"
          y="6.5"
          width="27"
          height="18"
          rx="3"
          stroke="currentColor"
          strokeWidth="1.75"
          className={invert ? 'stroke-stone-900' : 'stroke-stone-100'}
        />
        {/* Display screen inner guideline */}
        <line
          x1="8"
          y1="19.5"
          x2="28"
          y2="19.5"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeOpacity="0.3"
        />
        {/* Central Precision Chevron / Match Calibrator */}
        <path
          d="M13 14.5L18 9.5L23 14.5"
          stroke="#F59E0B"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="14.5" r="1.5" fill="#F59E0B" />
        {/* Lower Laptop Base / Academic Architecture Deck */}
        <path
          d="M2 26.5C2 25.3954 2.89543 24.5 4 24.5H32C33.1046 24.5 34 25.3954 34 26.5V27C34 28.1046 33.1046 29 32 29H4C2.89543 29 2 28.1046 2 27V26.5Z"
          fill="currentColor"
          className={invert ? 'fill-stone-800' : 'fill-stone-200'}
        />
        {/* Trackpad Notch */}
        <rect
          x="15"
          y="25.5"
          width="6"
          height="1.5"
          rx="0.75"
          className={invert ? 'fill-stone-400' : 'fill-stone-900'}
        />
      </svg>
      {/* Micro-seal pip */}
      <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500 ring-2 ring-stone-900/80"></span>
      </span>
    </div>
  );
}

export function BrandLogo({
  variant = 'full',
  theme = 'auto',
  className = '',
  href = '/'
}: BrandLogoProps) {
  const isDark = theme === 'dark';

  const logoContent = (
    <div className={`flex items-center gap-3 group ${className}`}>
      <BrandMark invert={isDark} />
      
      {variant !== 'mark-only' && (
        <div className="flex flex-col text-left">
          <div className="flex items-center gap-1.5 leading-none">
            <span
              className={`font-black tracking-tight text-lg font-sans ${
                isDark ? 'text-white' : 'text-stone-950'
              }`}
            >
              Laptop<span className="font-light text-amber-600">Match</span>
            </span>
            <span className="text-[10px] font-bold tracking-wider px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-700 border border-amber-500/20 uppercase font-mono">
              TM
            </span>
          </div>

          {variant === 'full' && (
            <span
              className={`text-[9.5px] font-bold tracking-widest uppercase mt-1 ${
                isDark ? 'text-stone-400' : 'text-stone-500'
              }`}
            >
              The Academic Hardware Standard
            </span>
          )}
        </div>
      )}
    </div>
  );

  if (!href) {
    return logoContent;
  }

  return (
    <Link href={href} className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-lg">
      {logoContent}
    </Link>
  );
}
