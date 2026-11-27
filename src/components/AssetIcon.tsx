import React from 'react';
import { MarketCategory } from '../types';

interface AssetIconProps {
  symbol: string;
  category?: MarketCategory;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const BRAND_PALETTES: Record<string, { bg: string; fg: string; glyph?: string }> = {
  BTC: { bg: '#F7931A', fg: '#FFFFFF', glyph: '₿' },
  ETH: { bg: '#627EEA', fg: '#FFFFFF', glyph: 'Ξ' },
  SOL: { bg: '#9945FF', fg: '#FFFFFF', glyph: '◎' },
  BNB: { bg: '#F3BA2F', fg: '#0B0E11', glyph: '◆' },
  XRP: { bg: '#23292F', fg: '#00AAE4', glyph: '✕' },
  DOGE: { bg: '#C2A633', fg: '#0B0E11', glyph: 'Ð' },
  AVAX: { bg: '#E84142', fg: '#FFFFFF', glyph: '▲' },
  ADA: { bg: '#0033AD', fg: '#FFFFFF', glyph: '✳' },
  TON: { bg: '#0098EA', fg: '#FFFFFF', glyph: '▽' },
  TRX: { bg: '#EF0027', fg: '#FFFFFF', glyph: '◈' },
  LINK: { bg: '#2A5ADA', fg: '#FFFFFF', glyph: '⬡' },
  DOT: { bg: '#E6007A', fg: '#FFFFFF', glyph: '●' },
  SUI: { bg: '#4DA2FF', fg: '#0B0E11', glyph: '💧' },
  PEPE: { bg: '#3D993E', fg: '#FFFFFF', glyph: 'P' },
  SHIB: { bg: '#FFA409', fg: '#0B0E11', glyph: 'S' },
  LTC: { bg: '#345D9D', fg: '#FFFFFF', glyph: 'Ł' },
  UNI: { bg: '#FF007A', fg: '#FFFFFF', glyph: 'U' },
  ARB: { bg: '#28A0F0', fg: '#FFFFFF', glyph: 'A' },
  OP: { bg: '#FF0420', fg: '#FFFFFF', glyph: 'OP' },
  INJ: { bg: '#00F2FE', fg: '#0B0E11', glyph: 'IN' },
  FET: { bg: '#1D2951', fg: '#5CE1E6', glyph: 'AI' },
  RENDER: { bg: '#000000', fg: '#FFFFFF', glyph: 'R' },
  // Commodities & FX
  GAUTRY: { bg: '#FCD535', fg: '#0B0E11', glyph: 'Au' },
  XAUUSD: { bg: '#EAB308', fg: '#0B0E11', glyph: 'Au' },
  XAGTRY: { bg: '#CBD5E1', fg: '#0B0E11', glyph: 'Ag' },
  XAGUSD: { bg: '#94A3B8', fg: '#0B0E11', glyph: 'Ag' },
  BRENT: { bg: '#1E293B', fg: '#F59E0B', glyph: 'OIL' },
  USDTRY: { bg: '#0ECB81', fg: '#0B0E11', glyph: '$' },
  EURTRY: { bg: '#2563EB', fg: '#FFFFFF', glyph: '€' },
  GBPTRY: { bg: '#7C3AED', fg: '#FFFFFF', glyph: '£' },
  EURUSD: { bg: '#1D4ED8', fg: '#FFFFFF', glyph: '€$' },
  GBPUSD: { bg: '#6D28D9', fg: '#FFFFFF', glyph: '£$' },
  USDJPY: { bg: '#DC2626', fg: '#FFFFFF', glyph: '¥' },
  // US Giants
  NVDA: { bg: '#76B900', fg: '#0B0E11', glyph: 'NV' },
  AAPL: { bg: '#E5E7EB', fg: '#0B0E11', glyph: 'AA' },
  MSFT: { bg: '#00A4EF', fg: '#FFFFFF', glyph: 'MS' },
  TSLA: { bg: '#E31937', fg: '#FFFFFF', glyph: 'T' },
  AMZN: { bg: '#FF9900', fg: '#0B0E11', glyph: 'AZ' },
  GOOGL: { bg: '#4285F4', fg: '#FFFFFF', glyph: 'G' },
  META: { bg: '#0668E1', fg: '#FFFFFF', glyph: 'M' },
  NFLX: { bg: '#E50914', fg: '#FFFFFF', glyph: 'N' },
  AMD: { bg: '#ED1C24', fg: '#FFFFFF', glyph: 'AM' },
  // BIST Leaders
  THYAO: { bg: '#C8102E', fg: '#FFFFFF', glyph: 'TH' },
  ASELS: { bg: '#0F4C81', fg: '#FFFFFF', glyph: 'AS' },
  GARAN: { bg: '#00854A', fg: '#FFFFFF', glyph: 'GR' },
  AKBNK: { bg: '#E30613', fg: '#FFFFFF', glyph: 'AK' },
  KCHOL: { bg: '#003876', fg: '#FFFFFF', glyph: 'KC' },
  SAHOL: { bg: '#00529B', fg: '#FFFFFF', glyph: 'SA' },
  TUPRS: { bg: '#EA580C', fg: '#FFFFFF', glyph: 'TP' },
  EREGL: { bg: '#475569', fg: '#FFFFFF', glyph: 'ER' },
  BIMAS: { bg: '#DC2626', fg: '#FFFFFF', glyph: 'BM' },
  SISE: { bg: '#0284C7', fg: '#FFFFFF', glyph: 'SS' },
  FROTO: { bg: '#1D4ED8', fg: '#FFFFFF', glyph: 'FR' },
  SASA: { bg: '#0EA5E9', fg: '#FFFFFF', glyph: 'SS' },
};

const CATEGORY_FALLBACKS: Record<MarketCategory, { bg: string; fg: string; ring: string }> = {
  crypto: { bg: '#2B2412', fg: '#FCD535', ring: '#FCD53540' },
  bist: { bg: '#2B1519', fg: '#FCA5A5', ring: '#F6465D40' },
  global: { bg: '#112236', fg: '#38BDF8', ring: '#38BDF840' },
  commodity: { bg: '#2A2311', fg: '#FCD535', ring: '#EAB30850' },
  fund: { bg: '#122922', fg: '#0ECB81', ring: '#0ECB8140' },
};

const SIZE_CLASSES: Record<NonNullable<AssetIconProps['size']>, string> = {
  xs: 'w-5 h-5 text-[9px]',
  sm: 'w-7 h-7 text-[10px]',
  md: 'w-9 h-9 text-xs',
  lg: 'w-11 h-11 text-sm',
};

function hashHue(str: string): string {
  const palette = ['#0EA5E9', '#8B5CF6', '#10B981', '#F59E0B', '#EC4899', '#3B82F6', '#14B8A6'];
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % palette.length;
  return palette[Math.abs(h)];
}

export const AssetIcon: React.FC<AssetIconProps> = ({
  symbol,
  category = 'crypto',
  size = 'sm',
  className = '',
}) => {
  const key = symbol.toUpperCase();
  const brand = BRAND_PALETTES[key];
  const fallback = CATEGORY_FALLBACKS[category] ?? CATEGORY_FALLBACKS.crypto;
  const label = brand?.glyph ?? key.slice(0, key.length >= 4 ? 2 : 3);

  const bgColor = brand ? brand.bg : category === 'crypto' ? hashHue(key) : fallback.bg;
  const fgColor = brand ? brand.fg : category === 'crypto' ? '#FFFFFF' : fallback.fg;

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full font-display font-extrabold tracking-tight shrink-0 select-none shadow-sm ${SIZE_CLASSES[size]} ${className}`}
      style={{
        backgroundColor: bgColor,
        color: fgColor,
        boxShadow: brand ? 'inset 0 0 0 1px rgba(255,255,255,0.18)' : `inset 0 0 0 1px ${fallback.ring}`,
      }}
      aria-hidden="true"
    >
      {label}
    </span>
  );
};
