import React from 'react';
import { useAppSettings } from '../contexts/AppSettingsContext';

export interface VisualBannerItem<T extends string> {
  id: T;
  titleTr: string;
  titleEn: string;
  subtitleTr?: string;
  subtitleEn?: string;
  badge?: string;
  image: string;
  icon: React.ComponentType<{ className?: string }>;
  accent?: string;
}

interface VisualBannerNavProps<T extends string> {
  items: VisualBannerItem<T>[];
  activeId: T;
  onSelect: (id: T) => void;
  columnsClass?: string;
  compact?: boolean;
}

/**
 * Refined Photographic Workspace Card Navigation
 * Calm hairline frames, crisp gradient scrims, active gold ring, zero visual noise.
 */
export function VisualBannerNav<T extends string>({
  items,
  activeId,
  onSelect,
  columnsClass = 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6',
  compact = false,
}: VisualBannerNavProps<T>) {
  const { lang } = useAppSettings();

  return (
    <div className={`grid ${columnsClass} gap-3`}>
      {items.map((item) => {
        const Icon = item.icon;
        const active = item.id === activeId;
        const title = lang === 'en' ? item.titleEn : item.titleTr;
        const subtitle = lang === 'en' ? item.subtitleEn : item.subtitleTr;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            className={`media-hero-dark group relative overflow-hidden rounded-xl text-left transition-all duration-200 cursor-pointer flex flex-col justify-between ${
              compact ? 'min-h-[76px] p-3' : 'min-h-[86px] sm:min-h-[92px] p-3.5'
            } ${
              active
                ? 'ring-2 ring-[#F0B90B] ring-offset-2 ring-offset-[#F7F8FA] dark:ring-offset-[#0A0D12] border border-transparent shadow-md'
                : 'border border-slate-200/80 dark:border-[#232A36] hover:border-slate-300 dark:hover:border-slate-600 shadow-xs'
            }`}
          >
            {/* Background Photography */}
            <img
              src={item.image}
              alt={title}
              referrerPolicy="no-referrer"
              className={`absolute inset-0 w-full h-full object-cover transition-transform duration-500 ${
                active ? 'scale-105 brightness-95' : 'group-hover:scale-105 brightness-75 group-hover:brightness-90'
              }`}
            />

            {/* Calm High-Contrast Scrim */}
            <div
              className={`hero-scrim-vertical absolute inset-0 transition-opacity ${
                active
                  ? 'bg-gradient-to-t from-[#0A0D12]/92 via-[#0A0D12]/50 to-[#0A0D12]/25'
                  : 'bg-gradient-to-t from-[#0A0D12]/92 via-[#0A0D12]/65 to-[#0A0D12]/40'
              }`}
            />

            {/* Top Row: Minimal Icon + Quiet Metric */}
            <div className="relative z-10 flex items-center justify-between gap-2 w-full">
              <span
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                  active
                    ? 'gold-gradient text-[#0B0E11] shadow-xs'
                    : 'bg-white/15 backdrop-blur-sm text-white/90'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
              </span>

              {item.badge && (
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold tabular-nums truncate max-w-[110px] ${
                    active
                      ? 'bg-[#FCD535] text-[#0B0E11]'
                      : 'bg-[#0A0D12]/70 text-slate-100 backdrop-blur-xs'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </div>

            {/* Bottom Row: Clean Title & Subtle Subtitle */}
            <div className="relative z-10 mt-2.5 min-w-0">
              <div
                className={`font-display font-bold text-xs sm:text-[13px] leading-tight truncate ${
                  active ? 'text-[#FCD535]' : 'text-white'
                }`}
              >
                {title}
              </div>
              {subtitle && (
                <div className="text-[10px] text-slate-300 leading-tight mt-0.5 truncate">
                  {subtitle}
                </div>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
