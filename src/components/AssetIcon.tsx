import React from 'react';
import { MarketCategory } from '../types';

interface AssetIconProps {
  symbol: string;
  category?: MarketCategory;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

interface BrandBadgeSpec {
  bg: string;
  fg: string;
  accent?: string;
  glyph: string;
  ring?: string;
}

// 1:1 Authentic Corporate Brand Colors & Official Monograms for BIST 100, US Tech, FX & Indices
const BRAND_SPECS: Record<string, BrandBadgeSpec> = {
  // === CRYPTO ASSETS (fallback brand palette for coins without custom vector path) ===
  BTC: { bg: '#F7931A', fg: '#FFFFFF', glyph: '₿' },
  ETH: { bg: '#627EEA', fg: '#FFFFFF', glyph: 'Ξ' },
  SOL: { bg: '#131722', fg: '#14F195', accent: '#9945FF', glyph: 'SOL' },
  BNB: { bg: '#F0B90B', fg: '#0B0E11', glyph: 'BNB' },
  XRP: { bg: '#11161D', fg: '#FFFFFF', accent: '#00AAE4', glyph: 'X' },
  ADA: { bg: '#0033AD', fg: '#FFFFFF', glyph: 'ADA' },
  DOGE: { bg: '#C2A633', fg: '#FFFFFF', glyph: 'Ð' },
  AVAX: { bg: '#E84142', fg: '#FFFFFF', glyph: 'A' },
  TRX: { bg: '#EB0029', fg: '#FFFFFF', glyph: 'TRX' },
  TON: { bg: '#0098EA', fg: '#FFFFFF', glyph: 'TON' },
  LINK: { bg: '#2A5ADA', fg: '#FFFFFF', glyph: '⬡' },
  DOT: { bg: '#E6007A', fg: '#FFFFFF', glyph: '●' },
  LTC: { bg: '#345D9D', fg: '#FFFFFF', glyph: 'Ł' },
  BCH: { bg: '#0AC18E', fg: '#FFFFFF', glyph: '₿' },
  SUI: { bg: '#4DA2FF', fg: '#FFFFFF', glyph: 'S' },
  UNI: { bg: '#FF007A', fg: '#FFFFFF', glyph: 'U' },
  NEAR: { bg: '#00EC97', fg: '#0B0E11', glyph: 'N' },
  APT: { bg: '#111827', fg: '#FFFFFF', glyph: 'APT' },
  ARB: { bg: '#28A0F0', fg: '#FFFFFF', glyph: 'ARB' },
  OP: { bg: '#FF0420', fg: '#FFFFFF', glyph: 'OP' },
  POL: { bg: '#8247E5', fg: '#FFFFFF', glyph: 'POL' },
  AAVE: { bg: '#2EBAC6', fg: '#FFFFFF', accent: '#B6509E', glyph: 'A' },
  ATOM: { bg: '#2E3148', fg: '#FFFFFF', glyph: '⚛' },
  SHIB: { bg: '#FFA409', fg: '#111827', glyph: 'SHB' },
  PEPE: { bg: '#4C9540', fg: '#FFFFFF', glyph: 'PEP' },
  WIF: { bg: '#D97706', fg: '#FFFFFF', glyph: 'WIF' },
  BONK: { bg: '#F97316', fg: '#FFFFFF', glyph: 'BNK' },
  RENDER: { bg: '#111827', fg: '#FFFFFF', accent: '#EF4444', glyph: 'RN' },
  FET: { bg: '#1D2951', fg: '#38BDF8', glyph: 'ASI' },
  TAO: { bg: '#111827', fg: '#FFFFFF', glyph: 'τ' },
  INJ: { bg: '#00F2FE', fg: '#081222', glyph: 'INJ' },
  TIA: { bg: '#7B2BF9', fg: '#FFFFFF', glyph: 'TIA' },
  HBAR: { bg: '#111827', fg: '#FFFFFF', glyph: 'ℏ' },
  XLM: { bg: '#0B0E11', fg: '#FFFFFF', glyph: 'XLM' },
  XMR: { bg: '#FF6600', fg: '#FFFFFF', glyph: 'ɱ' },
  FIL: { bg: '#0090FF', fg: '#FFFFFF', glyph: '⨎' },
  ICP: { bg: '#29ABE2', fg: '#FFFFFF', accent: '#ED1E79', glyph: '∞' },
  VET: { bg: '#15BDFF', fg: '#0B0E11', glyph: 'V' },
  ALGO: { bg: '#111827', fg: '#FFFFFF', glyph: 'Λ' },
  ONDO: { bg: '#0F172A', fg: '#38BDF8', glyph: 'OND' },
  ENA: { bg: '#111827', fg: '#E2E8F0', glyph: 'ENA' },
  PENDLE: { bg: '#0A2540', fg: '#38BDF8', glyph: 'PND' },
  JUP: { bg: '#19232D', fg: '#C7F284', glyph: 'JUP' },
  RAY: { bg: '#131A35', fg: '#5AC4BE', glyph: 'RAY' },
  HYPE: { bg: '#072723', fg: '#97FCE4', glyph: 'HYP' },
  PAXG: { bg: '#D4AF37', fg: '#0B0E11', glyph: 'Au' },
  USDC: { bg: '#2775CA', fg: '#FFFFFF', glyph: '$' },
  MKR: { bg: '#1AAB9B', fg: '#FFFFFF', glyph: 'MKR' },
  STX: { bg: '#5546FF', fg: '#FFFFFF', glyph: 'STX' },
  SEI: { bg: '#9B1C1C', fg: '#FFFFFF', glyph: 'SEI' },
  WLD: { bg: '#111827', fg: '#FFFFFF', glyph: 'WLD' },
  KAS: { bg: '#49EACB', fg: '#071C19', glyph: 'KAS' },
  GRT: { bg: '#6747ED', fg: '#FFFFFF', glyph: 'GRT' },
  LDO: { bg: '#00A3FF', fg: '#FFFFFF', glyph: 'LDO' },
  CRV: { bg: '#1F2937', fg: '#F59E0B', glyph: 'CRV' },
  CHZ: { bg: '#CD0124', fg: '#FFFFFF', glyph: 'CHZ' },
  SAND: { bg: '#00ADEF', fg: '#FFFFFF', glyph: 'SND' },
  MANA: { bg: '#FF2D55', fg: '#FFFFFF', glyph: 'MNA' },
  AXS: { bg: '#0055D5', fg: '#FFFFFF', glyph: 'AXS' },
  GALA: { bg: '#111827', fg: '#FFFFFF', glyph: 'GLA' },
  IMX: { bg: '#111827', fg: '#17B5CB', glyph: 'IMX' },
  DYDX: { bg: '#6966FF', fg: '#FFFFFF', glyph: 'dYd' },

  // === BIST 100 & BORSA İSTANBUL HİSSELERİ (AUTHENTIC CORPORATE IDENTITY) ===
  BIST100: { bg: '#C8102E', fg: '#FFFFFF', ring: '#FCD535', glyph: '100' },
  BIST30: { bg: '#B91C1C', fg: '#FFFFFF', ring: '#FCD535', glyph: 'B30' },
  XBANK: { bg: '#1E3A8A', fg: '#FFFFFF', glyph: 'BNK' },
  XUSIN: { bg: '#0F766E', fg: '#FFFFFF', glyph: 'SNY' },
  XHOLD: { bg: '#334155', fg: '#FCD535', glyph: 'HLD' },
  THYAO: { bg: '#C70A0C', fg: '#FFFFFF', glyph: 'THY' },
  PGSUS: { bg: '#FFB81C', fg: '#0B0E11', glyph: 'PGS' },
  TAVHL: { bg: '#003865', fg: '#FFFFFF', glyph: 'TAV' },
  CLEBI: { bg: '#003DA5', fg: '#FFFFFF', glyph: 'CLB' },
  ASELS: { bg: '#004B87', fg: '#FFFFFF', ring: '#38BDF8', glyph: 'ASL' },
  SDTTR: { bg: '#0F2C59', fg: '#38BDF8', glyph: 'SDT' },
  ALTNY: { bg: '#1E293B', fg: '#F59E0B', glyph: 'ALT' },
  OTKAR: { bg: '#0B3C5D', fg: '#FFFFFF', glyph: 'OTK' },
  GARAN: { bg: '#00853E', fg: '#FFFFFF', glyph: 'GRN' },
  AKBNK: { bg: '#E30613', fg: '#FFFFFF', glyph: 'AKB' },
  ISCTR: { bg: '#003A70', fg: '#FFFFFF', glyph: 'İŞB' },
  YKBNK: { bg: '#004990', fg: '#FFFFFF', glyph: 'YKB' },
  HALKB: { bg: '#005696', fg: '#FFFFFF', glyph: 'HLK' },
  VAKBN: { bg: '#FFB81C', fg: '#111827', glyph: 'VKB' },
  TSKB: { bg: '#0054A6', fg: '#FFFFFF', glyph: 'TSK' },
  SKBNK: { bg: '#007A33', fg: '#FFFFFF', glyph: 'ŞKR' },
  ALBRK: { bg: '#E35205', fg: '#FFFFFF', glyph: 'ALB' },
  QNBFB: { bg: '#5C068C', fg: '#FFFFFF', glyph: 'QNB' },
  ISMEN: { bg: '#003A70', fg: '#FCD535', glyph: 'İŞY' },
  KCHOL: { bg: '#C8102E', fg: '#FFFFFF', glyph: 'KOÇ' },
  SAHOL: { bg: '#0033A0', fg: '#FFFFFF', glyph: 'SA' },
  ALARK: { bg: '#00629B', fg: '#FFFFFF', glyph: 'ALR' },
  DOHOL: { bg: '#004B87', fg: '#FFFFFF', glyph: 'DGN' },
  AGHOL: { bg: '#002D72', fg: '#FFFFFF', glyph: 'AGH' },
  TKFEN: { bg: '#004B87', fg: '#F59E0B', glyph: 'TKF' },
  BRYAT: { bg: '#E30613', fg: '#FFFFFF', glyph: 'BRY' },
  TUPRS: { bg: '#E30613', fg: '#FFFFFF', ring: '#F59E0B', glyph: 'TPR' },
  PETKM: { bg: '#0054A6', fg: '#FFFFFF', glyph: 'PTK' },
  AYGAZ: { bg: '#0055A5', fg: '#FCD535', glyph: 'AYG' },
  ASTOR: { bg: '#0D47A1', fg: '#FCD535', glyph: 'AST' },
  KONTR: { bg: '#15803D', fg: '#FFFFFF', glyph: 'KNT' },
  GESAN: { bg: '#0284C7', fg: '#FFFFFF', glyph: 'GSN' },
  EUPWR: { bg: '#1D4ED8', fg: '#FFFFFF', glyph: 'EUP' },
  SMRTG: { bg: '#EA580C', fg: '#FFFFFF', glyph: 'SMR' },
  ALFAS: { bg: '#F59E0B', fg: '#0B0E11', glyph: 'ALF' },
  CWENE: { bg: '#0EA5E9', fg: '#FFFFFF', glyph: 'CWE' },
  ENJSA: { bg: '#F59E0B', fg: '#0B0E11', glyph: 'ENJ' },
  AKSEN: { bg: '#DC2626', fg: '#FFFFFF', glyph: 'AKS' },
  ZOREN: { bg: '#0F766E', fg: '#FFFFFF', glyph: 'ZRN' },
  ODAS: { bg: '#1E40AF', fg: '#FFFFFF', glyph: 'ODA' },
  GWIND: { bg: '#16A34A', fg: '#FFFFFF', glyph: 'GWN' },
  BIMAS: { bg: '#D62828', fg: '#FFFFFF', glyph: 'BİM' },
  MGROS: { bg: '#FF671F', fg: '#FFFFFF', glyph: 'MGR' },
  SOKM: { bg: '#FCD535', fg: '#0B0E11', glyph: 'ŞOK' },
  EREGL: { bg: '#005696', fg: '#FFFFFF', glyph: 'ERG' },
  ISDMR: { bg: '#1E3A8A', fg: '#FFFFFF', glyph: 'İSD' },
  KRDMD: { bg: '#991B1B', fg: '#FFFFFF', glyph: 'KRD' },
  SISE: { bg: '#0066B3', fg: '#FFFFFF', glyph: 'ŞİŞ' },
  FROTO: { bg: '#003478', fg: '#FFFFFF', glyph: 'FRD' },
  TOASO: { bg: '#9E1B32', fg: '#FFFFFF', glyph: 'TOF' },
  DOAS: { bg: '#111827', fg: '#F5D37A', glyph: 'DOA' },
  TTRAK: { bg: '#1D4ED8', fg: '#FFFFFF', glyph: 'TTR' },
  KARSN: { bg: '#2563EB', fg: '#FFFFFF', glyph: 'KRS' },
  EGEEN: { bg: '#0F172A', fg: '#38BDF8', glyph: 'EGE' },
  TCELL: { bg: '#2855AC', fg: '#FFD200', glyph: 'TCL' },
  TTKOM: { bg: '#005BAA', fg: '#38BDF8', glyph: 'TTK' },
  SASA: { bg: '#004B87', fg: '#FFFFFF', glyph: 'SAS' },
  HEKTS: { bg: '#15803D', fg: '#FFFFFF', glyph: 'HKT' },
  GUBRF: { bg: '#166534', fg: '#FFFFFF', glyph: 'GBR' },
  ENKAI: { bg: '#003366', fg: '#FFFFFF', glyph: 'ENK' },
  EKGYO: { bg: '#0054A6', fg: '#FFFFFF', glyph: 'EKG' },
  ISGYO: { bg: '#003A70', fg: '#38BDF8', glyph: 'İŞG' },
  TRGYO: { bg: '#7C2D12', fg: '#FDE68A', glyph: 'TRG' },
  AEFES: { bg: '#0033A0', fg: '#FFFFFF', glyph: 'EFS' },
  CCOLA: { bg: '#E61D2B', fg: '#FFFFFF', glyph: 'CCI' },
  ULKER: { bg: '#E30613', fg: '#FFFFFF', glyph: 'ÜLK' },
  TABGD: { bg: '#D97706', fg: '#FFFFFF', glyph: 'TAB' },
  ARCLK: { bg: '#E30613', fg: '#FFFFFF', glyph: 'ARÇ' },
  VESTL: { bg: '#E30613', fg: '#FFFFFF', glyph: 'VST' },
  VESBE: { bg: '#DC2626', fg: '#FFFFFF', glyph: 'VSB' },
  MAVI: { bg: '#0038A8', fg: '#FFFFFF', glyph: 'MVİ' },
  VAKKO: { bg: '#111827', fg: '#F5D37A', glyph: 'VKK' },
  KOZAL: { bg: '#B45309', fg: '#FEF3C7', glyph: 'KZL' },
  KOZAA: { bg: '#92400E', fg: '#FEF3C7', glyph: 'KZA' },
  CIMSA: { bg: '#0033A0', fg: '#FFFFFF', glyph: 'ÇMS' },
  OYAKC: { bg: '#C8102E', fg: '#FFFFFF', glyph: 'OYK' },
  MIATK: { bg: '#4F46E5', fg: '#FFFFFF', glyph: 'MİA' },
  LOGO: { bg: '#E30613', fg: '#FFFFFF', glyph: 'LGO' },
  YEOTK: { bg: '#0D9488', fg: '#FFFFFF', glyph: 'YEO' },
  BRSAN: { bg: '#E30613', fg: '#FFFFFF', glyph: 'BRS' },
  MPARK: { bg: '#0284C7', fg: '#FFFFFF', glyph: 'MPK' },
  ECILC: { bg: '#DC2626', fg: '#FFFFFF', glyph: 'ECZ' },
  TURSG: { bg: '#004B87', fg: '#FFFFFF', glyph: 'TSG' },
  ANSGR: { bg: '#003A70', fg: '#FFFFFF', glyph: 'ANS' },

  // === US & GLOBAL EQUITIES ===
  AAPL: { bg: '#1C1F26', fg: '#FFFFFF', glyph: 'AAPL' },
  NVDA: { bg: '#76B900', fg: '#0B0E11', glyph: 'NV' },
  TSLA: { bg: '#CC0000', fg: '#FFFFFF', glyph: 'T' },
  MSFT: { bg: '#00A4EF', fg: '#FFFFFF', glyph: 'MS' },
  AMZN: { bg: '#FF9900', fg: '#0B0E11', glyph: 'a' },
  META: { bg: '#0668E1', fg: '#FFFFFF', glyph: '∞' },
  GOOGL: { bg: '#4285F4', fg: '#FFFFFF', glyph: 'G' },
  AMD: { bg: '#111827', fg: '#FFFFFF', accent: '#ED1C24', glyph: 'AMD' },
  NFLX: { bg: '#E50914', fg: '#FFFFFF', glyph: 'N' },
  PLTR: { bg: '#111827', fg: '#FFFFFF', glyph: 'PLT' },
  COIN: { bg: '#0052FF', fg: '#FFFFFF', glyph: 'C' },
  JPM: { bg: '#113A5D', fg: '#FFFFFF', glyph: 'JPM' },
  V: { bg: '#1A1F71', fg: '#FFFFFF', glyph: 'V' },
  MA: { bg: '#EB001B', fg: '#FFFFFF', accent: '#F79E1B', glyph: 'M' },
  KO: { bg: '#F40009', fg: '#FFFFFF', glyph: 'KO' },
  MSTR: { bg: '#D9232E', fg: '#FFFFFF', glyph: '₿' },
  SP500: { bg: '#1D4ED8', fg: '#FFFFFF', glyph: '500' },
  NDX100: { bg: '#0284C7', fg: '#FFFFFF', glyph: 'NDX' },
  DJI30: { bg: '#1E3A8A', fg: '#FFFFFF', glyph: 'DJI' },
  DAX40: { bg: '#0F172A', fg: '#FCD535', glyph: 'DAX' },

  // === FX & COMMODITIES ===
  USDTRY: { bg: '#15803D', fg: '#FFFFFF', glyph: '$' },
  EURTRY: { bg: '#1D4ED8', fg: '#FCD535', glyph: '€' },
  GBPTRY: { bg: '#4C1D95', fg: '#FFFFFF', glyph: '£' },
  CHFTRY: { bg: '#DC2626', fg: '#FFFFFF', glyph: '₣' },
  JPYTRY: { bg: '#B91C1C', fg: '#FFFFFF', glyph: '¥' },
  EURUSD: { bg: '#1D4ED8', fg: '#FFFFFF', glyph: '€/$' },
  GBPUSD: { bg: '#4C1D95', fg: '#FFFFFF', glyph: '£/$' },
  GAUTRY: { bg: '#D4AF37', fg: '#0B0E11', ring: '#FDE68A', glyph: 'Au' },
  CEYREK: { bg: '#EAB308', fg: '#0B0E11', ring: '#FEF08A', glyph: 'ÇY' },
  CUMHUR: { bg: '#CA8A04', fg: '#0B0E11', ring: '#FEF08A', glyph: 'AT' },
  XAUUSD: { bg: '#D4AF37', fg: '#0B0E11', ring: '#FDE68A', glyph: 'Au' },
  XAGTRY: { bg: '#94A3B8', fg: '#0B0E11', glyph: 'Ag' },
  XAGUSD: { bg: '#94A3B8', fg: '#0B0E11', glyph: 'Ag' },
  BRENT: { bg: '#1F2937', fg: '#F59E0B', glyph: 'OIL' },
  WTI: { bg: '#111827', fg: '#F97316', glyph: 'WTI' },
  NGAS: { bg: '#0369A1', fg: '#FFFFFF', glyph: 'GAS' },
  COPPER: { bg: '#B45309', fg: '#FFFFFF', glyph: 'Cu' },
};

const SIZE_PX: Record<NonNullable<AssetIconProps['size']>, number> = {
  xs: 24,
  sm: 32,
  md: 38,
  lg: 46,
};

const SIZE_CLASSES: Record<NonNullable<AssetIconProps['size']>, string> = {
  xs: 'w-6 h-6',
  sm: 'w-8 h-8',
  md: 'w-9 h-9',
  lg: 'w-11 h-11',
};

function renderAuthenticSvgMark(sym: string, px: number): React.ReactNode | null {
  switch (sym) {
    case 'BTC':
    case 'BCH':
      return (
        <svg viewBox="0 0 32 32" width={px} height={px} className="w-full h-full">
          <circle cx="16" cy="16" r="16" fill={sym === 'BTC' ? '#F7931A' : '#0AC18E'} />
          <path
            d="M22.2 14.1c.3-2-1.2-3.1-3.3-3.8l.7-2.7-1.6-.4-.7 2.6c-.4-.1-.9-.2-1.3-.3l.7-2.6-1.6-.4-.7 2.7c-.3-.1-.7-.2-1-.2v0l-2.3-.6-.4 1.7s1.2.3 1.2.3c.7.2.8.6.8 1l-.8 3.1c.1 0 .1 0 .2.1h-.2l-1.1 4.4c-.1.2-.3.5-.8.4 0 0-1.2-.3-1.2-.3l-.8 1.9 2.2.5c.4.1.8.2 1.2.3l-.7 2.8 1.6.4.7-2.7c.4.1.9.2 1.3.3l-.7 2.7 1.6.4.7-2.8c2.8.5 4.9.3 5.8-2.2.7-2 0-3.2-1.5-4 1.1-.2 1.9-.9 2.1-2.4zm-3.8 5.3c-.5 2-4 .9-5.1.7l.9-3.6c1.1.3 4.7.8 4.2 2.9zm.5-5.3c-.5 1.8-3.4.9-4.3.7l.8-3.3c.9.2 4 .7 3.5 2.6z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'ETH':
      return (
        <svg viewBox="0 0 32 32" width={px} height={px} className="w-full h-full">
          <circle cx="16" cy="16" r="16" fill="#627EEA" />
          <polygon points="16,5 16,13.1 22.8,16.1" fill="#FFFFFF" fillOpacity="0.62" />
          <polygon points="16,5 9.2,16.1 16,13.1" fill="#FFFFFF" />
          <polygon points="16,21.5 16,27 22.8,17.5" fill="#FFFFFF" fillOpacity="0.62" />
          <polygon points="16,27 16,21.5 9.2,17.5" fill="#FFFFFF" />
          <polygon points="16,20.2 22.8,16.1 16,13.1" fill="#FFFFFF" fillOpacity="0.3" />
          <polygon points="9.2,16.1 16,20.2 16,13.1" fill="#FFFFFF" fillOpacity="0.78" />
        </svg>
      );
    case 'SOL':
      return (
        <svg viewBox="0 0 32 32" width={px} height={px} className="w-full h-full">
          <defs>
            <linearGradient id="solGrad" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#9945FF" />
              <stop offset="100%" stopColor="#14F195" />
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r="16" fill="#0B0F17" />
          <path d="M9.5 11.8l2-2.2h11.6l-2 2.2H9.5z" fill="url(#solGrad)" />
          <path d="M22.5 17.1l-2-2.2H8.9l2 2.2h11.6z" fill="url(#solGrad)" />
          <path d="M9.5 22.4l2-2.2h11.6l-2 2.2H9.5z" fill="url(#solGrad)" />
        </svg>
      );
    case 'BNB':
      return (
        <svg viewBox="0 0 32 32" width={px} height={px} className="w-full h-full">
          <circle cx="16" cy="16" r="16" fill="#F0B90B" />
          <path
            d="M16 7.5l3.2 3.2-5.4 5.4-3.2-3.2L16 7.5zm0 17l-3.2-3.2 5.4-5.4 3.2 3.2L16 24.5zM7.5 16l2.4-2.4 2.4 2.4-2.4 2.4L7.5 16zm17 0l-2.4 2.4-2.4-2.4 2.4-2.4 2.4 2.4zM16 13.4l2.6 2.6-2.6 2.6-2.6-2.6L16 13.4z"
            fill="#0B0E11"
          />
        </svg>
      );
    case 'XRP':
      return (
        <svg viewBox="0 0 32 32" width={px} height={px} className="w-full h-full">
          <circle cx="16" cy="16" r="16" fill="#11161F" />
          <path
            d="M8.5 9.5h3.1l4.4 4.3 4.4-4.3h3.1l-6 5.9a2.1 2.1 0 01-3 0l-6-5.9zm15 13h-3.1l-4.4-4.3-4.4 4.3H8.5l6-5.9a2.1 2.1 0 013 0l6 5.9z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'ADA':
      return (
        <svg viewBox="0 0 32 32" width={px} height={px} className="w-full h-full">
          <circle cx="16" cy="16" r="16" fill="#0033AD" />
          <circle cx="16" cy="16" r="2.2" fill="#FFFFFF" />
          {[0, 60, 120, 180, 240, 300].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <React.Fragment key={deg}>
                <circle cx={16 + Math.cos(rad) * 5.6} cy={16 + Math.sin(rad) * 5.6} r="1.4" fill="#FFFFFF" />
                <circle cx={16 + Math.cos(rad + 0.52) * 9.3} cy={16 + Math.sin(rad + 0.52) * 9.3} r="1.05" fill="#FFFFFF" fillOpacity="0.82" />
              </React.Fragment>
            );
          })}
        </svg>
      );
    case 'DOGE':
      return (
        <svg viewBox="0 0 32 32" width={px} height={px} className="w-full h-full">
          <circle cx="16" cy="16" r="16" fill="#C2A633" />
          <path
            d="M12.2 9.5h4.3c4.1 0 6.8 2.4 6.8 6.5s-2.7 6.5-6.8 6.5h-4.3V9.5zm2.7 2.4v8.2h1.6c2.5 0 4-1.5 4-4.1s-1.5-4.1-4-4.1h-1.6z"
            fill="#FFFFFF"
          />
          <rect x="10" y="15" width="7.2" height="2" rx="1" fill="#FFFFFF" />
        </svg>
      );
    case 'AVAX':
      return (
        <svg viewBox="0 0 32 32" width={px} height={px} className="w-full h-full">
          <circle cx="16" cy="16" r="16" fill="#E84142" />
          <path d="M15.9 8.2l-7.2 13h4.1l3.1-5.8 3.1 5.8h4.1l-7.2-13z" fill="#FFFFFF" />
          <circle cx="21.2" cy="19.5" r="2.2" fill="#FFFFFF" />
        </svg>
      );
    case 'TON':
      return (
        <svg viewBox="0 0 32 32" width={px} height={px} className="w-full h-full">
          <circle cx="16" cy="16" r="16" fill="#0098EA" />
          <path
            d="M10.5 11.2h11c1.3 0 2.1 1.4 1.4 2.5L16 24.4 9.1 13.7c-.7-1.1.1-2.5 1.4-2.5zm5.5 2v7.3l4.1-6.7c.1-.2 0-.6-.3-.6H16zm-2 0h-3.8c-.3 0-.4.4-.3.6l4.1 6.7v-7.3z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'TRX':
      return (
        <svg viewBox="0 0 32 32" width={px} height={px} className="w-full h-full">
          <circle cx="16" cy="16" r="16" fill="#EB0029" />
          <path
            d="M9.2 9.4l13.8 2.6-6.9 12.1-6.9-14.7zm2.8 2.2l4.1 8.5 3.8-6.7-7.9-1.8z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'LINK':
      return (
        <svg viewBox="0 0 32 32" width={px} height={px} className="w-full h-full">
          <circle cx="16" cy="16" r="16" fill="#2A5ADA" />
          <polygon
            points="16,7.5 23.4,11.8 23.4,20.2 16,24.5 8.6,20.2 8.6,11.8"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'LTC':
      return (
        <svg viewBox="0 0 32 32" width={px} height={px} className="w-full h-full">
          <circle cx="16" cy="16" r="16" fill="#345D9D" />
          <path
            d="M14.2 9h3.2l-1.9 7.1 2.2-.8-.5 2.1-2.2.8-.6 2.1h6.8l-.7 2.7H10.5l1.6-6.1-1.9.7.5-2.1 1.9-.7L14.2 9z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'SUI':
      return (
        <svg viewBox="0 0 32 32" width={px} height={px} className="w-full h-full">
          <circle cx="16" cy="16" r="16" fill="#4DA2FF" />
          <path
            d="M16 7.5c3.5 4.2 6.2 7.5 6.2 11a6.2 6.2 0 11-12.4 0c0-3.5 2.7-6.8 6.2-11zm0 5.4c-1.7 2.2-3 4-3 5.7a3 3 0 006 0c0-1.7-1.3-3.5-3-5.7z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'THYAO':
      return (
        <svg viewBox="0 0 32 32" width={px} height={px} className="w-full h-full">
          <circle cx="16" cy="16" r="16" fill="#C70A0C" />
          <circle cx="16" cy="16" r="11.2" fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeOpacity="0.85" />
          <path
            d="M10.5 19.5c3.8-1.4 7.5-4.3 10.6-8.4-1.3 4.3-4.2 7.7-8.4 9.7l5.8 0.3c-2.8 1.5-5.8 1.4-8-.6z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'GARAN':
      return (
        <svg viewBox="0 0 32 32" width={px} height={px} className="w-full h-full">
          <circle cx="16" cy="16" r="16" fill="#00853E" />
          <circle cx="16" cy="14" r="5.4" fill="#A3E635" />
          <path d="M16 14v10" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M16 17.5l3.5-2.5M16 18.5l-3.5-2.5" stroke="#00853E" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'ASELS':
      return (
        <svg viewBox="0 0 32 32" width={px} height={px} className="w-full h-full">
          <circle cx="16" cy="16" r="16" fill="#004B87" />
          <path d="M16 7.8l7.5 15h-3.6l-1.5-3.2h-4.8l-1.5 3.2H8.5l7.5-15zm0 5.4l-1.5 3.6h3l-1.5-3.6z" fill="#FFFFFF" />
          <circle cx="16" cy="23.5" r="1.4" fill="#38BDF8" />
        </svg>
      );
    case 'TCELL':
      return (
        <svg viewBox="0 0 32 32" width={px} height={px} className="w-full h-full">
          <circle cx="16" cy="16" r="16" fill="#2855AC" />
          <circle cx="16" cy="17.5" r="6.5" fill="#FFD200" />
          <circle cx="12.2" cy="10.2" r="2" fill="#FFD200" />
          <circle cx="19.8" cy="10.2" r="2" fill="#FFD200" />
          <path d="M12.8 12l1.6 3M19.2 12l-1.6 3" stroke="#FFD200" strokeWidth="1.6" />
        </svg>
      );
    case 'GAUTRY':
    case 'XAUUSD':
    case 'CEYREK':
    case 'CUMHUR':
      return (
        <svg viewBox="0 0 32 32" width={px} height={px} className="w-full h-full">
          <defs>
            <linearGradient id="goldBarGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#F5B82E" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r="16" fill="url(#goldBarGrad)" />
          <circle cx="16" cy="16" r="12.5" fill="none" stroke="#0B0E11" strokeOpacity="0.22" strokeWidth="1.3" />
          <text
            x="16"
            y="19.5"
            textAnchor="middle"
            fill="#0B0E11"
            fontWeight="900"
            fontSize={sym === 'CEYREK' || sym === 'CUMHUR' ? '10' : '11.5'}
            fontFamily="ui-monospace, monospace"
          >
            {sym === 'CEYREK' ? 'ÇY' : sym === 'CUMHUR' ? 'ATA' : 'Au'}
          </text>
        </svg>
      );
    default:
      return null;
  }
}

function hashHue(str: string): string {
  const palette = ['#2563EB', '#0D9488', '#7C3AED', '#DB2777', '#D97706', '#059669', '#DC2626', '#4F46E5', '#0284C7'];
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return palette[h % palette.length];
}

export const AssetIcon: React.FC<AssetIconProps> = ({
  symbol,
  category,
  size = 'md',
  className = '',
}) => {
  const sym = symbol.toUpperCase();
  const px = SIZE_PX[size];
  const customMark = renderAuthenticSvgMark(sym, px);

  if (customMark) {
    return (
      <div
        className={`${SIZE_CLASSES[size]} rounded-full shrink-0 overflow-hidden shadow-sm ring-1 ring-white/15 flex items-center justify-center ${className}`}
        aria-hidden="true"
      >
        {customMark}
      </div>
    );
  }

  const spec = BRAND_SPECS[sym];
  const bg =
    spec?.bg ??
    (category === 'bist'
      ? '#C8102E'
      : category === 'commodity'
      ? '#B45309'
      : category === 'fund'
      ? '#1D4ED8'
      : hashHue(sym));
  const fg = spec?.fg ?? '#FFFFFF';
  const glyph = spec?.glyph ?? sym.replace(/[^A-Z0-9]/g, '').slice(0, 3);
  const isBist = category === 'bist';
  const fontSize =
    glyph.length >= 4 ? '7.5' : glyph.length === 3 ? '9' : glyph.length === 2 ? '11' : '13';

  return (
    <div
      className={`${SIZE_CLASSES[size]} rounded-full shrink-0 overflow-hidden shadow-sm flex items-center justify-center ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" width={px} height={px} className="w-full h-full">
        <defs>
          <linearGradient id={`bg_${sym.replace(/[^A-Z0-9]/g, '')}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={bg} />
            <stop offset="100%" stopColor={spec?.accent ?? bg} stopOpacity="0.88" />
          </linearGradient>
        </defs>
        <circle cx="16" cy="16" r="16" fill={`url(#bg_${sym.replace(/[^A-Z0-9]/g, '')})`} />
        <circle
          cx="16"
          cy="16"
          r="14.5"
          fill="none"
          stroke={spec?.ring ?? '#FFFFFF'}
          strokeOpacity={spec?.ring ? '0.65' : '0.18'}
          strokeWidth={spec?.ring ? '1.6' : '1'}
        />
        {isBist && (
          <path
            d="M7.5 23.5h17"
            stroke={fg}
            strokeOpacity="0.28"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        )}
        <text
          x="16"
          y="19.6"
          textAnchor="middle"
          fill={fg}
          fontWeight="800"
          fontSize={fontSize}
          fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
          letterSpacing="-0.03em"
        >
          {glyph}
        </text>
      </svg>
    </div>
  );
};
