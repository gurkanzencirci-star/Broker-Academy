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
 * Full-Bleed Visual Banner & Card Deck Navigation
 * Renders each module as an illustrated obsidian banner card with studio artwork,
 * measured WCAG AA dark gradient scrim, glowing icon emblem, hover zoom, and tabular telemetry.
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
            className={`banner-card-fx group relative overflow-hidden rounded-2xl text-left cursor-pointer flex flex-col justify-between ${
              compact ? 'min-h-[96px] p-3' : 'min-h-[112px] p-3.5'
            } ${
              active
                ? 'border border-[#FCD535]/85 shadow-[0_12px_28px_-10px_rgba(252,213,53,0.45)] ring-1 ring-[#FCD535]/35'
                : 'border border-white/12 hover:border-[#FCD535]/45 shadow-[0_8px_20px_-10px_rgba(0,0,0,0.65)]'
            }`}
          >
            {/* Full-Bleed Studio Artwork Backdrop with Smooth Hover Zoom */}
            {item.image && (
              <img
                src={item.image}
                alt={title}
                referrerPolicy="no-referrer"
                className={`absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-108 ${
                  active ? 'scale-105 opacity-65' : 'opacity-45 group-hover:opacity-62'
                }`}
              />
            )}

            {/* Measured Obsidian Scrim for Crisp WCAG AA Readability */}
            <div
              aria-hidden="true"
              className={`absolute inset-0 transition-opacity duration-300 ${
                active
                  ? 'bg-gradient-to-t from-[#060910]/96 via-[#0A0F1A]/75 to-[#080C15]/40'
                  : 'bg-gradient-to-t from-[#060910]/96 via-[#0B101C]/82 to-[#090D16]/55 group-hover:via-[#0B101C]/72'
              }`}
            />

            {/* Active Golden Specular Top Line */}
            {active && (
              <span
                aria-hidden="true"
                className="absolute top-0 left-3 right-3 h-[2.5px] rounded-full bg-gradient-to-r from-transparent via-[#FCD535] to-transparent z-10"
              />
            )}

            {/* Top Row: Glowing Icon Emblem + Tabular Telemetry Badge */}
            <div className="relative z-10 flex items-center justify-between gap-2 w-full">
              <span
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200 ${
                  active
                    ? 'gold-gradient text-[#0B0E11] shadow-[0_0_16px_rgba(252,213,53,0.5)]'
                    : 'bg-[#0C121E]/85 backdrop-blur-md border border-white/15 text-[#F5D37A] group-hover:border-[#FCD535]/60 group-hover:bg-[#141D2E]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
              </span>

              {item.badge && (
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-extrabold tabular-nums truncate max-w-[116px] backdrop-blur-md ${
                    active
                      ? 'bg-[#FCD535]/20 border border-[#FCD535]/55 text-[#FCD535]'
                      : 'bg-[#080C14]/80 border border-white/15 text-slate-200 group-hover:border-[#FCD535]/40 group-hover:text-[#F5D37A]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </div>

            {/* Bottom Row: High-Contrast Title & Subtitle */}
            <div className="relative z-10 mt-3 min-w-0">
              <div
                className={`font-display font-extrabold text-[13px] sm:text-sm leading-tight truncate drop-shadow-sm transition-colors ${
                  active ? 'text-[#FCD535]' : 'text-white group-hover:text-[#FDE68A]'
                }`}
              >
                {title}
              </div>
              {subtitle && (
                <div className="text-[10.5px] text-slate-300/90 leading-snug mt-0.5 truncate">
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
