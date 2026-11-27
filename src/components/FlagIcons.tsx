import React from 'react';

interface FlagProps {
  className?: string;
}

/** Crisp vector Turkish flag (official red #E30A17 with white crescent & 5-point star) */
export const TurkeyFlag: React.FC<FlagProps> = ({ className = 'w-4 h-3' }) => (
  <svg
    viewBox="0 0 30 20"
    className={`${className} rounded-[2px] ring-1 ring-black/15 shrink-0 inline-block`}
    aria-hidden="true"
  >
    <rect width="30" height="20" fill="#E30A17" />
    <circle cx="11.2" cy="10" r="5" fill="#FFFFFF" />
    <circle cx="12.5" cy="10" r="4" fill="#E30A17" />
    <polygon
      fill="#FFFFFF"
      points="18.6,7.4 19.22,9.24 21.15,9.27 19.6,10.42 20.18,12.26 18.6,11.15 17.02,12.26 17.6,10.42 16.05,9.27 17.98,9.24"
      transform="rotate(-18 18.6 10)"
    />
  </svg>
);

/** Crisp vector United Kingdom flag (Union Jack) for English language selection */
export const UkFlag: React.FC<FlagProps> = ({ className = 'w-4 h-3' }) => (
  <svg
    viewBox="0 0 30 20"
    className={`${className} rounded-[2px] ring-1 ring-black/15 shrink-0 inline-block`}
    aria-hidden="true"
  >
    <clipPath id="ukFlagClipSvg">
      <rect width="30" height="20" rx="1" />
    </clipPath>
    <g clipPath="url(#ukFlagClipSvg)">
      <rect width="30" height="20" fill="#012169" />
      <path d="M0,0 L30,20 M30,0 L0,20" stroke="#FFFFFF" strokeWidth="4" />
      <path d="M0,0 L30,20 M30,0 L0,20" stroke="#C8102E" strokeWidth="2" />
      <path d="M15,0 V20 M0,10 H30" stroke="#FFFFFF" strokeWidth="6.4" />
      <path d="M15,0 V20 M0,10 H30" stroke="#C8102E" strokeWidth="3.6" />
    </g>
  </svg>
);
