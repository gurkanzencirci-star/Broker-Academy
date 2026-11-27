import React, { useId } from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showSubtitle = false,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const goldGradId = `baGold-${uid}`;
  const greenGradId = `baGreen-${uid}`;
  const iconBox =
    size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-9 h-9';
  const titleCls =
    size === 'sm'
      ? 'text-sm'
      : size === 'lg'
      ? 'text-xl sm:text-2xl'
      : 'text-sm lg:text-base';

  return (
    <div data-no-i18n="true" className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <div
        className={`${iconBox} rounded-xl bg-gradient-to-br from-[#1E2329] to-[#0B0E11] border border-[#FCD535]/55 flex items-center justify-center shadow-lg shadow-[#FCD535]/10 shrink-0`}
      >
        <svg
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-[78%] h-[78%]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={goldGradId} x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFE473" />
              <stop offset="55%" stopColor="#FCD535" />
              <stop offset="100%" stopColor="#D99B00" />
            </linearGradient>
            <linearGradient id={greenGradId} x1="10" y1="30" x2="32" y2="10" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0ECB81" />
              <stop offset="100%" stopColor="#34D399" />
            </linearGradient>
          </defs>
          {/* Outer Geometric Diamond Frame */}
          <path
            d="M20 3L35 11.5V28.5L20 37L5 28.5V11.5L20 3Z"
            stroke={`url(#${goldGradId})`}
            strokeWidth="2.2"
            fill="rgba(252, 213, 53, 0.06)"
          />
          {/* Rising Institutional Candlesticks */}
          <rect x="11.5" y="21" width="3.6" height="7" rx="1" fill={`url(#${goldGradId})`} />
          <line x1="13.3" y1="18" x2="13.3" y2="30" stroke={`url(#${goldGradId})`} strokeWidth="1.5" strokeLinecap="round" />

          <rect x="18.2" y="15.5" width="3.6" height="10.5" rx="1" fill={`url(#${goldGradId})`} />
          <line x1="20" y1="12.5" x2="20" y2="28.5" stroke={`url(#${goldGradId})`} strokeWidth="1.5" strokeLinecap="round" />

          <rect x="24.9" y="11" width="3.6" height="12" rx="1" fill={`url(#${greenGradId})`} />
          <line x1="26.7" y1="8.5" x2="26.7" y2="25.5" stroke={`url(#${greenGradId})`} strokeWidth="1.5" strokeLinecap="round" />

          {/* Crown Apex Accent */}
          <path d="M20 5.8L22.2 8.2H17.8L20 5.8Z" fill="#FCD535" />
        </svg>
      </div>

      <div className="text-left leading-none">
        <div
          className={`font-display font-extrabold tracking-tight text-[#FCD535] whitespace-nowrap ${titleCls}`}
        >
          Broker <span className="text-[#EAECEF]">Academy</span>
        </div>
        {showSubtitle && (
          <div className="hidden sm:block text-[10px] font-medium text-[#848E9C] tracking-wide mt-0.5 whitespace-nowrap">
            Trading Simulator & Holding
          </div>
        )}
      </div>
    </div>
  );
};
