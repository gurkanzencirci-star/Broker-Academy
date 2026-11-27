import React from 'react';
import { APP_IMAGES } from '../data/signalsAndBaskets';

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
  const iconBox =
    size === 'sm' ? 'w-8 h-8 rounded-lg' : size === 'lg' ? 'w-12 h-12 rounded-2xl' : 'w-9 h-9 rounded-xl';
  const titleCls =
    size === 'sm'
      ? 'text-[15px]'
      : size === 'lg'
      ? 'text-xl sm:text-2xl'
      : 'text-base';

  return (
    <div data-no-i18n="true" className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <div
        className={`${iconBox} relative overflow-hidden bg-[#090C11] border border-[#E8C26A]/45 shadow-lg shadow-black/40 shrink-0`}
      >
        <img
          src={APP_IMAGES.icon}
          alt="BrokerAcademy"
          className="w-full h-full object-cover scale-[1.06]"
        />
        <div className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/10" />
      </div>

      <div className="text-left leading-none">
        <div
          className={`font-display font-extrabold tracking-tight whitespace-nowrap ${titleCls}`}
        >
          <span className="text-[#F5D37A]">Broker</span>
          <span className="text-white">Academy</span>
        </div>
        {showSubtitle && (
          <div className="hidden sm:block text-[10px] font-medium text-[#848E9C] tracking-[0.08em] uppercase mt-1 whitespace-nowrap">
            Trading · Academy · Holding
          </div>
        )}
      </div>
    </div>
  );
};
