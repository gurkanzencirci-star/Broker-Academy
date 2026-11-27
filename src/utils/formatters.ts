import {
  CandleData,
  CurrencyDisplay,
  MarginMode,
  MarketCategory,
  PositionSide,
} from '../types';

const TRY_NATIVE_SYMBOLS = new Set([
  'BIST100',
  'GAUTRY',
  'XAGTRY',
  'USDTRY',
  'EURTRY',
  'GBPTRY',
  'CHFTRY',
  'JPYTRY',
  'CADTRY',
  'AUDTRY',
]);

function getActiveLocaleLang(): 'tr' | 'en' {
  if (typeof document !== 'undefined' && document.documentElement.lang === 'en') {
    return 'en';
  }
  return 'tr';
}

/**
 * Returns true if the instrument natively trades in Turkish Lira (BIST stocks, BIST100,
 * Turkish TEFAS funds, Gram Gold/Silver TRY, and TRY FX crosses).
 * Prevents BIST shares from being mislabeled as USDT or confusingly displayed in USD on TRY charts.
 */
export function isTryNativeInstrument(
  instrument?: { symbol?: string; category?: MarketCategory } | null
): boolean {
  if (!instrument) return false;
  if (instrument.category === 'bist' || instrument.category === 'fund') return true;
  if (instrument.symbol && TRY_NATIVE_SYMBOLS.has(instrument.symbol.toUpperCase())) return true;
  return false;
}

export function getEffectiveInstrumentCurrency(
  instrument: { symbol?: string; category?: MarketCategory } | null | undefined,
  preferredCurrency: CurrencyDisplay
): CurrencyDisplay {
  if (isTryNativeInstrument(instrument)) return 'TRY';
  return preferredCurrency;
}

export function getInstrumentPairLabel(
  instrument: { symbol: string; category?: MarketCategory } | null | undefined,
  mode: 'spot' | 'usdm' | 'coinm' | 'scalp',
  currency: CurrencyDisplay
): string {
  if (!instrument) return 'BTCUSDT';
  const sym = instrument.symbol;
  if (isTryNativeInstrument(instrument)) {
    if (mode === 'spot') return `${sym}/TRY`;
    return getActiveLocaleLang() === 'en' ? `${sym}/TRY Futures` : `${sym}/TRY VİOP`;
  }
  if (mode === 'spot') {
    return `${sym}/${currency === 'TRY' ? 'TRY' : 'USDT'}`;
  }
  if (mode === 'coinm') {
    return `${sym}USD CM`;
  }
  return `${sym}USDT`;
}

export function formatMoney(
  amountTry: number,
  currency: CurrencyDisplay = 'TRY',
  usdTryRate = 38.5,
  compact = false
): string {
  const safeAmount = Number.isFinite(amountTry) ? amountTry : 0;
  const safeRate = Number.isFinite(usdTryRate) && usdTryRate > 0 ? usdTryRate : 38.5;
  const lang = getActiveLocaleLang();
  const isEn = lang === 'en';
  const val = currency === 'USD' ? safeAmount / Math.max(1, safeRate) : safeAmount;
  const symbol = currency === 'USD' ? '$' : '₺';
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  const fmtCompactNum = (n: number, dec: number) =>
    isEn ? n.toFixed(dec) : n.toFixed(dec).replace('.', ',');

  if (compact) {
    if (isEn) {
      if (abs >= 1e15) return `${sign}${symbol}${fmtCompactNum(abs / 1e15, 2)}Q`;
      if (abs >= 1e12) return `${sign}${symbol}${fmtCompactNum(abs / 1e12, 2)}T`;
      if (abs >= 1e9) return `${sign}${symbol}${fmtCompactNum(abs / 1e9, 2)}B`;
      if (abs >= 1e6) return `${sign}${symbol}${fmtCompactNum(abs / 1e6, 2)}M`;
      if (abs >= 1e3) return `${sign}${symbol}${fmtCompactNum(abs / 1e3, 1)}K`;
    } else {
      if (abs >= 1e15) return `${sign}${fmtCompactNum(abs / 1e15, 2)} Katrilyon ${symbol}`;
      if (abs >= 1e12) return `${sign}${fmtCompactNum(abs / 1e12, 2)} Trilyon ${symbol}`;
      if (abs >= 1e9) return `${sign}${fmtCompactNum(abs / 1e9, 2)} Mr ${symbol}`;
      if (abs >= 1e6) return `${sign}${fmtCompactNum(abs / 1e6, 2)} M ${symbol}`;
      if (abs >= 1e3) return `${sign}${fmtCompactNum(abs / 1e3, 1)} Bin ${symbol}`;
    }
  }

  const formatted = new Intl.NumberFormat(isEn ? 'en-US' : 'tr-TR', {
    minimumFractionDigits: abs < 100 && abs > 0 ? 2 : 0,
    maximumFractionDigits: abs < 1 ? 6 : abs < 100 ? 2 : 0,
  }).format(abs);

  return currency === 'USD' ? `${sign}$${formatted}` : `${sign}${formatted} ₺`;
}

export function formatPrice(
  priceTry: number,
  currency: CurrencyDisplay = 'TRY',
  usdTryRate = 38.5
): string {
  const safePrice = Number.isFinite(priceTry) ? priceTry : 0;
  const safeRate = Number.isFinite(usdTryRate) && usdTryRate > 0 ? usdTryRate : 38.5;
  const lang = getActiveLocaleLang();
  const isEn = lang === 'en';
  const val = currency === 'USD' ? safePrice / Math.max(1, safeRate) : safePrice;
  const abs = Math.abs(val);

  let decimals = 2;
  if (abs === 0) decimals = 2;
  else if (abs < 0.001) decimals = 7;
  else if (abs < 0.05) decimals = 5;
  else if (abs < 2) decimals = 4;
  else if (abs < 1000) decimals = 2;
  else decimals = 2;

  const formatted = new Intl.NumberFormat(isEn ? 'en-US' : 'tr-TR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(val);

  return currency === 'USD' ? `$${formatted}` : `${formatted} ₺`;
}

export function formatInstrumentPrice(
  priceTry: number,
  instrument: { symbol?: string; category?: MarketCategory } | null | undefined,
  preferredCurrency: CurrencyDisplay = 'TRY',
  usdTryRate = 38.5
): string {
  const effectiveCurrency = getEffectiveInstrumentCurrency(instrument, preferredCurrency);
  return formatPrice(priceTry, effectiveCurrency, usdTryRate);
}

export function formatPct(val: number, showSign = true): string {
  const safeVal = Number.isFinite(val) ? val : 0;
  const lang = getActiveLocaleLang();
  const sign = showSign && safeVal > 0 ? '+' : '';
  if (lang === 'en') {
    return `${sign}${safeVal.toFixed(2)}%`;
  }
  return `${sign}%${safeVal.toFixed(2).replace('.', ',')}`;
}

/**
 * Realistic Futures Liquidation Price Calculator (1x - 125x)
 * Maintenance Margin Rate (MMR) is always strictly below Initial Margin Rate (1 / leverage)
 * so high-leverage positions (50x - 125x) have a genuine, realistic liquidation cushion
 * rather than liquidating immediately on entry.
 */
export function getMaintenanceMarginRate(leverage: number): number {
  const safeLev = Math.min(125, Math.max(1, leverage));
  const initialMarginRate = 1 / safeLev;
  // Tier-1 perpetual schedule: base 0.4% MMR, capped at 35% of initial margin for high leverage
  // At 125x: IMR = 0.80%, MMR = 0.28% -> ~0.52% realistic move before liquidation
  // At 100x: IMR = 1.00%, MMR = 0.35% -> ~0.65% realistic move before liquidation
  // At 50x:  IMR = 2.00%, MMR = 0.40% -> ~1.60% realistic move before liquidation
  return Math.min(0.004, initialMarginRate * 0.35);
}

export interface LiquidationCalcInput {
  side: PositionSide;
  entryPrice: number;
  leverage: number;
  margin: number;
  marginMode: MarginMode;
  walletBalance?: number;
  takeProfit?: number;
  stopLoss?: number;
}

export interface LiquidationCalcResult {
  positionSizeNotional: number;
  quantity: number;
  maintenanceMarginRate: number;
  maintenanceMarginAmount: number;
  liquidationPrice: number;
  distanceToLiqPct: number;
  estimatedFee: number;
  riskLevel: 'Düşük' | 'Orta' | 'Yüksek' | 'Kritik';
  tpPnl?: number;
  tpRoePct?: number;
  slPnl?: number;
  slRoePct?: number;
  riskRewardRatio?: number;
  isSlAfterLiq?: boolean;
}

export function calculateLiquidationMetrics(input: LiquidationCalcInput): LiquidationCalcResult {
  const {
    side,
    entryPrice,
    leverage,
    margin,
    marginMode,
    walletBalance = margin,
    takeProfit,
    stopLoss,
  } = input;

  const safeEntry = Math.max(entryPrice, 0.0000001);
  const safeLev = Math.min(125, Math.max(1, leverage));
  const safeMargin = Math.max(margin, 1);

  const positionSizeNotional = safeMargin * safeLev;
  const quantity = positionSizeNotional / safeEntry;
  const mmr = getMaintenanceMarginRate(safeLev);
  const maintenanceMarginAmount = positionSizeNotional * mmr;
  const estimatedFee = positionSizeNotional * 0.0004; // 0.04% futures taker fee

  const effectiveMargin =
    marginMode === 'cross' ? Math.max(safeMargin, walletBalance) : safeMargin;

  // Liquidation occurs when Unrealized Loss reaches (EffectiveMargin - MaintenanceMargin)
  // Always guarantee at least 55% of initial margin loss buffer before forced liquidation
  const maxLossBeforeLiq = Math.max(
    safeMargin * 0.55,
    effectiveMargin - maintenanceMarginAmount
  );
  const priceMoveToLiq = maxLossBeforeLiq / quantity;

  let liquidationPrice =
    side === 'LONG' ? safeEntry - priceMoveToLiq : safeEntry + priceMoveToLiq;
  if (liquidationPrice < 0) liquidationPrice = 0;

  const distanceToLiqPct =
    side === 'LONG'
      ? ((safeEntry - liquidationPrice) / safeEntry) * 100
      : ((liquidationPrice - safeEntry) / safeEntry) * 100;

  let riskLevel: LiquidationCalcResult['riskLevel'] = 'Düşük';
  if (distanceToLiqPct < 1.2 || safeLev >= 75) riskLevel = 'Kritik';
  else if (distanceToLiqPct < 4 || safeLev >= 25) riskLevel = 'Yüksek';
  else if (distanceToLiqPct < 12 || safeLev >= 8) riskLevel = 'Orta';

  let tpPnl: number | undefined;
  let tpRoePct: number | undefined;
  if (takeProfit && takeProfit > 0) {
    const diff = side === 'LONG' ? takeProfit - safeEntry : safeEntry - takeProfit;
    tpPnl = diff * quantity - estimatedFee * 2;
    tpRoePct = (tpPnl / safeMargin) * 100;
  }

  let slPnl: number | undefined;
  let slRoePct: number | undefined;
  let isSlAfterLiq = false;
  if (stopLoss && stopLoss > 0) {
    const diff = side === 'LONG' ? stopLoss - safeEntry : safeEntry - stopLoss;
    slPnl = diff * quantity - estimatedFee * 2;
    slRoePct = (slPnl / safeMargin) * 100;
    isSlAfterLiq =
      side === 'LONG' ? stopLoss <= liquidationPrice : stopLoss >= liquidationPrice;
  }

  let riskRewardRatio: number | undefined;
  if (tpPnl !== undefined && slPnl !== undefined && slPnl < 0 && tpPnl > 0) {
    riskRewardRatio = tpPnl / Math.abs(slPnl);
  }

  return {
    positionSizeNotional,
    quantity,
    maintenanceMarginRate: mmr,
    maintenanceMarginAmount,
    liquidationPrice,
    distanceToLiqPct,
    estimatedFee,
    riskLevel,
    tpPnl,
    tpRoePct,
    slPnl,
    slRoePct,
    riskRewardRatio,
    isSlAfterLiq,
  };
}

export interface CareerLevelDef {
  level: number;
  xp: number;
  title: string;
  titleEn: string;
  tier: string;
  tierEn: string;
  accent: string;
  secondaryAccent: string;
  stars: number;
}

export const CAREER_LEVELS: CareerLevelDef[] = [
  { level: 1, xp: 0, title: 'Jr. Piyasa Analisti', titleEn: 'Jr. Market Analyst', tier: 'Bronz Kademe', tierEn: 'Bronze Tier', accent: '#CD7F32', secondaryAccent: '#7C2D12', stars: 1 },
  { level: 2, xp: 250, title: 'Kıdemli Piyasa Analisti', titleEn: 'Senior Market Analyst', tier: 'Bronz Kademe', tierEn: 'Bronze Tier', accent: '#F59E0B', secondaryAccent: '#92400E', stars: 2 },
  { level: 3, xp: 650, title: 'Lisanslı Broker', titleEn: 'Licensed Broker', tier: 'Gümüş Kademe', tierEn: 'Silver Tier', accent: '#CBD5E1', secondaryAccent: '#475569', stars: 2 },
  { level: 4, xp: 1300, title: 'Kıdemli Yatırım Uzmanı', titleEn: 'Senior Investment Specialist', tier: 'Gümüş Kademe', tierEn: 'Silver Tier', accent: '#E2E8F0', secondaryAccent: '#64748B', stars: 3 },
  { level: 5, xp: 2200, title: 'Türev & Kaldıraç Stratejisti', titleEn: 'Derivatives Strategist', tier: 'Altın Kademe', tierEn: 'Gold Tier', accent: '#FCD535', secondaryAccent: '#B45309', stars: 3 },
  { level: 6, xp: 3500, title: 'Portföy Yönetim Direktörü', titleEn: 'Portfolio Director', tier: 'Altın Kademe', tierEn: 'Gold Tier', accent: '#FBBF24', secondaryAccent: '#92400E', stars: 4 },
  { level: 7, xp: 5200, title: 'Hazine & Fon Başkanı', titleEn: 'Head of Treasury & Funds', tier: 'Platin Kademe', tierEn: 'Platinum Tier', accent: '#38BDF8', secondaryAccent: '#0369A1', stars: 4 },
  { level: 8, xp: 7500, title: 'Yatırım Bankası Direktörü', titleEn: 'Investment Banking Director', tier: 'Platin Kademe', tierEn: 'Platinum Tier', accent: '#22D3EE', secondaryAccent: '#0E7490', stars: 4 },
  { level: 9, xp: 10500, title: 'Holding İcra Başkanı (CEO)', titleEn: 'Holding Chief Executive (CEO)', tier: 'Elmas Kademe', tierEn: 'Diamond Tier', accent: '#A78BFA', secondaryAccent: '#5B21B6', stars: 5 },
  { level: 10, xp: 15000, title: 'Yönetim Kurulu Başkanı', titleEn: 'Chairman of the Board', tier: 'Elmas Kademe', tierEn: 'Diamond Tier', accent: '#C084FC', secondaryAccent: '#6B21A8', stars: 5 },
  { level: 11, xp: 22000, title: 'Küresel Sermaye Lideri', titleEn: 'Global Capital Leader', tier: 'Zümrüt Kademe', tierEn: 'Emerald Tier', accent: '#0ECB81', secondaryAccent: '#047857', stars: 5 },
  { level: 12, xp: 32000, title: 'Grandmaster Finans Mimarı', titleEn: 'Grandmaster Financial Architect', tier: 'Kraliyet Zirvesi', tierEn: 'Royal Summit', accent: '#FCD535', secondaryAccent: '#EA580C', stars: 5 },
];

export function calculateLevelFromXp(xp: number, lang?: 'tr' | 'en'): {
  level: number;
  title: string;
  tier: string;
  accent: string;
  secondaryAccent: string;
  stars: number;
  nextTitle: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPct: number;
} {
  let active = CAREER_LEVELS[0];
  let next = CAREER_LEVELS[1];

  for (let i = 0; i < CAREER_LEVELS.length; i++) {
    if (xp >= CAREER_LEVELS[i].xp) {
      active = CAREER_LEVELS[i];
      next = CAREER_LEVELS[i + 1] ?? {
        ...CAREER_LEVELS[i],
        level: CAREER_LEVELS[i].level + 1,
        xp: CAREER_LEVELS[i].xp + 15000,
      };
    }
  }

  const isEn = (lang ?? getActiveLocaleLang()) === 'en';
  const span = Math.max(1, next.xp - active.xp);
  const progressPct = Math.min(100, Math.max(0, ((xp - active.xp) / span) * 100));

  return {
    level: active.level,
    title: isEn ? active.titleEn : active.title,
    tier: isEn ? active.tierEn : active.tier,
    accent: active.accent,
    secondaryAccent: active.secondaryAccent,
    stars: active.stars,
    nextTitle: isEn ? next.titleEn : next.title,
    currentLevelXp: xp - active.xp,
    nextLevelXp: span,
    progressPct,
  };
}

// Technical Indicators for Chart Overlay
export function computeEMA(candles: CandleData[], period: number): (number | null)[] {
  const k = 2 / (period + 1);
  const result: (number | null)[] = [];
  let prevEma: number | null = null;

  for (let i = 0; i < candles.length; i++) {
    const close = candles[i].close;
    if (i < period - 1) {
      result.push(null);
    } else if (i === period - 1) {
      let sum = 0;
      for (let j = 0; j < period; j++) sum += candles[j].close;
      prevEma = sum / period;
      result.push(prevEma);
    } else if (prevEma !== null) {
      prevEma = close * k + prevEma * (1 - k);
      result.push(prevEma);
    }
  }
  return result;
}

export function computeBollingerBands(
  candles: CandleData[],
  period = 20,
  mult = 2
): { upper: (number | null)[]; middle: (number | null)[]; lower: (number | null)[] } {
  const upper: (number | null)[] = [];
  const middle: (number | null)[] = [];
  const lower: (number | null)[] = [];

  for (let i = 0; i < candles.length; i++) {
    if (i < period - 1) {
      upper.push(null);
      middle.push(null);
      lower.push(null);
    } else {
      let sum = 0;
      for (let j = i - period + 1; j <= i; j++) sum += candles[j].close;
      const mean = sum / period;
      let variance = 0;
      for (let j = i - period + 1; j <= i; j++) {
        variance += Math.pow(candles[j].close - mean, 2);
      }
      const std = Math.sqrt(variance / period);
      middle.push(mean);
      upper.push(mean + mult * std);
      lower.push(mean - mult * std);
    }
  }
  return { upper, middle, lower };
}

export function computeRSI(candles: CandleData[], period = 14): (number | null)[] {
  const rsi: (number | null)[] = [];
  let avgGain = 0;
  let avgLoss = 0;

  for (let i = 0; i < candles.length; i++) {
    if (i === 0) {
      rsi.push(null);
      continue;
    }
    const change = candles[i].close - candles[i - 1].close;
    const gain = change > 0 ? change : 0;
    const loss = change < 0 ? -change : 0;

    if (i < period) {
      avgGain += gain;
      avgLoss += loss;
      rsi.push(null);
    } else if (i === period) {
      avgGain = (avgGain + gain) / period;
      avgLoss = (avgLoss + loss) / period;
      const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
      rsi.push(100 - 100 / (1 + rs));
    } else {
      avgGain = (avgGain * (period - 1) + gain) / period;
      avgLoss = (avgLoss * (period - 1) + loss) / period;
      const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
      rsi.push(100 - 100 / (1 + rs));
    }
  }
  return rsi;
}

export function computeSMA(candles: CandleData[], period = 50): (number | null)[] {
  const out: (number | null)[] = [];
  for (let i = 0; i < candles.length; i++) {
    if (i < period - 1) {
      out.push(null);
    } else {
      let sum = 0;
      for (let j = i - period + 1; j <= i; j++) sum += candles[j].close;
      out.push(sum / period);
    }
  }
  return out;
}

export function computeVWAP(candles: CandleData[]): (number | null)[] {
  const out: (number | null)[] = [];
  let cumPV = 0;
  let cumVol = 0;
  for (let i = 0; i < candles.length; i++) {
    const c = candles[i];
    const typical = (c.high + c.low + c.close) / 3;
    const vol = Math.max(c.volume, 1);
    cumPV += typical * vol;
    cumVol += vol;
    out.push(cumPV / cumVol);
  }
  return out;
}

export function computeMACD(
  candles: CandleData[],
  fast = 12,
  slow = 26,
  signalPeriod = 9
): {
  macd: (number | null)[];
  signal: (number | null)[];
  histogram: (number | null)[];
} {
  const emaFast = computeEMA(candles, fast);
  const emaSlow = computeEMA(candles, slow);
  const macd: (number | null)[] = candles.map((_, i) =>
    emaFast[i] !== null && emaSlow[i] !== null
      ? (emaFast[i] as number) - (emaSlow[i] as number)
      : null
  );

  const signal: (number | null)[] = [];
  const k = 2 / (signalPeriod + 1);
  let prevSig: number | null = null;
  let validCount = 0;
  let sumInit = 0;

  for (let i = 0; i < macd.length; i++) {
    const v = macd[i];
    if (v === null) {
      signal.push(null);
      continue;
    }
    validCount += 1;
    if (validCount < signalPeriod) {
      sumInit += v;
      signal.push(null);
    } else if (validCount === signalPeriod) {
      sumInit += v;
      prevSig = sumInit / signalPeriod;
      signal.push(prevSig);
    } else if (prevSig !== null) {
      prevSig = v * k + prevSig * (1 - k);
      signal.push(prevSig);
    }
  }

  const histogram: (number | null)[] = macd.map((m, i) =>
    m !== null && signal[i] !== null ? m - (signal[i] as number) : null
  );

  return { macd, signal, histogram };
}

export interface ChartSignalMarker {
  index: number;
  side: 'BUY' | 'SELL';
  price: number;
  reason: string;
}

export function detectChartSignals(
  candles: CandleData[],
  ema9: (number | null)[],
  ema21: (number | null)[],
  rsi: (number | null)[]
): ChartSignalMarker[] {
  const markers: ChartSignalMarker[] = [];
  let lastSignalIdx = -5;

  for (let i = 1; i < candles.length; i++) {
    if (i - lastSignalIdx < 4) continue;
    const e9 = ema9[i];
    const e21 = ema21[i];
    const pe9 = ema9[i - 1];
    const pe21 = ema21[i - 1];
    const r = rsi[i];
    const pr = rsi[i - 1];

    // EMA Golden Cross or RSI Oversold Reversal -> BUY
    const isEn = getActiveLocaleLang() === 'en';
    if (
      (e9 !== null && e21 !== null && pe9 !== null && pe21 !== null && pe9 <= pe21 && e9 > e21) ||
      (r !== null && pr !== null && pr < 32 && r >= 32)
    ) {
      const isCross = pe9 !== null && pe21 !== null && pe9 <= pe21 && e9! > e21!;
      markers.push({
        index: i,
        side: 'BUY',
        price: candles[i].low,
        reason: isCross
          ? isEn ? 'EMA Golden Cross' : 'EMA Kesişim'
          : isEn ? 'RSI Oversold Bounce' : 'RSI Dip Dönüş',
      });
      lastSignalIdx = i;
      continue;
    }

    // EMA Death Cross or RSI Overbought Rejection -> SELL
    if (
      (e9 !== null && e21 !== null && pe9 !== null && pe21 !== null && pe9 >= pe21 && e9 < e21) ||
      (r !== null && pr !== null && pr > 68 && r <= 68)
    ) {
      const isCross = pe9 !== null && pe21 !== null && pe9 >= pe21 && e9! < e21!;
      markers.push({
        index: i,
        side: 'SELL',
        price: candles[i].high,
        reason: isCross
          ? isEn ? 'EMA Death Cross' : 'EMA Satış'
          : isEn ? 'RSI Overbought Pullback' : 'RSI Tepe Dönüş',
      });
      lastSignalIdx = i;
    }
  }
  return markers;
}

// ============================================================================
// ADVANCED TECHNICAL INDICATORS & AUTO S/R + BUY/SELL + STOP-LOSS ZONES
// ============================================================================

export function computeATR(candles: CandleData[], period = 14): (number | null)[] {
  const out: (number | null)[] = [];
  if (candles.length === 0) return out;
  const trs: number[] = [];
  for (let i = 0; i < candles.length; i++) {
    const c = candles[i];
    if (i === 0) {
      trs.push(c.high - c.low);
    } else {
      const prevClose = candles[i - 1].close;
      trs.push(Math.max(c.high - c.low, Math.abs(c.high - prevClose), Math.abs(c.low - prevClose)));
    }
  }

  let prevAtr: number | null = null;
  for (let i = 0; i < candles.length; i++) {
    if (i < period - 1) {
      out.push(null);
    } else if (i === period - 1) {
      let sum = 0;
      for (let j = 0; j < period; j++) sum += trs[j];
      prevAtr = sum / period;
      out.push(prevAtr);
    } else if (prevAtr !== null) {
      prevAtr = (prevAtr * (period - 1) + trs[i]) / period;
      out.push(prevAtr);
    }
  }
  return out;
}

export function computeSuperTrend(
  candles: CandleData[],
  period = 10,
  multiplier = 3
): { values: (number | null)[]; trend: (1 | -1 | null)[] } {
  const atr = computeATR(candles, period);
  const values: (number | null)[] = new Array(candles.length).fill(null);
  const trend: (1 | -1 | null)[] = new Array(candles.length).fill(null);

  const upperBand: (number | null)[] = new Array(candles.length).fill(null);
  const lowerBand: (number | null)[] = new Array(candles.length).fill(null);

  for (let i = 0; i < candles.length; i++) {
    const a = atr[i];
    if (a === null) continue;
    const hl2 = (candles[i].high + candles[i].low) / 2;
    const basicUpper = hl2 + multiplier * a;
    const basicLower = hl2 - multiplier * a;

    if (i === 0 || upperBand[i - 1] === null || lowerBand[i - 1] === null) {
      upperBand[i] = basicUpper;
      lowerBand[i] = basicLower;
      trend[i] = 1;
      values[i] = basicLower;
      continue;
    }

    const prevUpper = upperBand[i - 1] as number;
    const prevLower = lowerBand[i - 1] as number;
    const prevClose = candles[i - 1].close;

    upperBand[i] = basicUpper < prevUpper || prevClose > prevUpper ? basicUpper : prevUpper;
    lowerBand[i] = basicLower > prevLower || prevClose < prevLower ? basicLower : prevLower;

    const prevTrend = trend[i - 1] ?? 1;
    if (prevTrend === 1) {
      if (candles[i].close < (lowerBand[i] as number)) {
        trend[i] = -1;
        values[i] = upperBand[i];
      } else {
        trend[i] = 1;
        values[i] = lowerBand[i];
      }
    } else {
      if (candles[i].close > (upperBand[i] as number)) {
        trend[i] = 1;
        values[i] = lowerBand[i];
      } else {
        trend[i] = -1;
        values[i] = upperBand[i];
      }
    }
  }

  return { values, trend };
}

export function computeIchimoku(candles: CandleData[]): {
  tenkan: (number | null)[];
  kijun: (number | null)[];
  spanA: (number | null)[];
  spanB: (number | null)[];
} {
  const highLowMid = (idx: number, len: number): number | null => {
    if (idx < len - 1) return null;
    let hi = -Infinity;
    let lo = Infinity;
    for (let j = idx - len + 1; j <= idx; j++) {
      if (candles[j].high > hi) hi = candles[j].high;
      if (candles[j].low < lo) lo = candles[j].low;
    }
    return (hi + lo) / 2;
  };

  const tenkan: (number | null)[] = [];
  const kijun: (number | null)[] = [];
  const spanA: (number | null)[] = [];
  const spanB: (number | null)[] = [];

  for (let i = 0; i < candles.length; i++) {
    const t = highLowMid(i, 9);
    const k = highLowMid(i, 26);
    tenkan.push(t);
    kijun.push(k);
    spanA.push(t !== null && k !== null ? (t + k) / 2 : null);
    spanB.push(highLowMid(i, 52));
  }

  return { tenkan, kijun, spanA, spanB };
}

export function computeStochRSI(
  candles: CandleData[],
  period = 14,
  smoothK = 3,
  smoothD = 3
): { k: (number | null)[]; d: (number | null)[] } {
  const rsi = computeRSI(candles, period);
  const rawStoch: (number | null)[] = [];

  for (let i = 0; i < rsi.length; i++) {
    if (i < period * 2 - 1 || rsi[i] === null) {
      rawStoch.push(null);
      continue;
    }
    let minR = Infinity;
    let maxR = -Infinity;
    for (let j = i - period + 1; j <= i; j++) {
      const rv = rsi[j];
      if (rv !== null) {
        if (rv < minR) minR = rv;
        if (rv > maxR) maxR = rv;
      }
    }
    const span = maxR - minR;
    rawStoch.push(span > 0.0001 ? ((rsi[i]! - minR) / span) * 100 : 50);
  }

  const smaArr = (arr: (number | null)[], len: number): (number | null)[] =>
    arr.map((_, i) => {
      if (i < len - 1) return null;
      let sum = 0;
      let count = 0;
      for (let j = i - len + 1; j <= i; j++) {
        if (arr[j] !== null) {
          sum += arr[j] as number;
          count += 1;
        }
      }
      return count === len ? sum / len : null;
    });

  const k = smaArr(rawStoch, smoothK);
  const d = smaArr(k, smoothD);
  return { k, d };
}

export interface SupportResistanceZone {
  type: 'support' | 'resistance';
  low: number;
  high: number;
  mid: number;
  touches: number;
  strength: 'Güçlü' | 'Orta';
}

export function computeSupportResistanceZones(
  candles: CandleData[]
): { supports: SupportResistanceZone[]; resistances: SupportResistanceZone[] } {
  if (candles.length < 12) return { supports: [], resistances: [] };

  const lastClose = candles[candles.length - 1].close;
  const atrSeries = computeATR(candles, 14);
  const latestAtr =
    atrSeries[atrSeries.length - 1] ?? Math.max(lastClose * 0.004, (candles[candles.length - 1].high - candles[candles.length - 1].low));
  const clusterTol = Math.max(latestAtr * 0.65, lastClose * 0.003);

  const swingHighs: number[] = [];
  const swingLows: number[] = [];

  for (let i = 2; i < candles.length - 2; i++) {
    const c = candles[i];
    if (
      c.high >= candles[i - 1].high &&
      c.high >= candles[i - 2].high &&
      c.high >= candles[i + 1].high &&
      c.high >= candles[i + 2].high
    ) {
      swingHighs.push(c.high);
    }
    if (
      c.low <= candles[i - 1].low &&
      c.low <= candles[i - 2].low &&
      c.low <= candles[i + 1].low &&
      c.low <= candles[i + 2].low
    ) {
      swingLows.push(c.low);
    }
  }

  // Fallback to window extremes if trend is very tight
  if (swingHighs.length === 0) {
    swingHighs.push(Math.max(...candles.map((c) => c.high)));
  }
  if (swingLows.length === 0) {
    swingLows.push(Math.min(...candles.map((c) => c.low)));
  }

  const clusterLevels = (
    levels: number[],
    type: 'support' | 'resistance'
  ): SupportResistanceZone[] => {
    const sorted = [...levels].sort((a, b) => a - b);
    const clusters: number[][] = [];
    for (const lvl of sorted) {
      const lastCluster = clusters[clusters.length - 1];
      if (lastCluster && Math.abs(lvl - lastCluster[lastCluster.length - 1]) <= clusterTol) {
        lastCluster.push(lvl);
      } else {
        clusters.push([lvl]);
      }
    }

    return clusters
      .map((grp) => {
        const avg = grp.reduce((s, v) => s + v, 0) / grp.length;
        const pad = Math.max(latestAtr * 0.28, avg * 0.0014);
        const low = Math.min(...grp) - pad * 0.5;
        const high = Math.max(...grp) + pad * 0.5;
        return {
          type,
          low: Math.max(0.0000001, low),
          high,
          mid: avg,
          touches: grp.length,
          strength: (grp.length >= 2 ? 'Güçlü' : 'Orta') as 'Güçlü' | 'Orta',
        };
      })
      .sort((a, b) => Math.abs(a.mid - lastClose) - Math.abs(b.mid - lastClose));
  };

  const allSupports = clusterLevels(
    swingLows.filter((p) => p <= lastClose * 1.004),
    'support'
  );
  const allResistances = clusterLevels(
    swingHighs.filter((p) => p >= lastClose * 0.996),
    'resistance'
  );

  // Guarantee at least 1 nearest support & 1 nearest resistance
  if (allSupports.length === 0) {
    const minLow = Math.min(...candles.slice(-30).map((c) => c.low));
    const pad = latestAtr * 0.25;
    allSupports.push({
      type: 'support',
      low: Math.max(0.0000001, minLow - pad),
      high: minLow + pad,
      mid: minLow,
      touches: 1,
      strength: 'Orta',
    });
  }
  if (allResistances.length === 0) {
    const maxHigh = Math.max(...candles.slice(-30).map((c) => c.high));
    const pad = latestAtr * 0.25;
    allResistances.push({
      type: 'resistance',
      low: maxHigh - pad,
      high: maxHigh + pad,
      mid: maxHigh,
      touches: 1,
      strength: 'Orta',
    });
  }

  return {
    supports: allSupports.slice(0, 2),
    resistances: allResistances.slice(0, 2),
  };
}

export interface TradeZoneAnalysis {
  direction: 'LONG' | 'SHORT' | 'NEUTRAL';
  entryPrice: number;
  buyZone: { low: number; high: number };
  sellZone: { low: number; high: number };
  stopLossZone: { low: number; high: number; trigger: number };
  takeProfit1: number;
  takeProfit2: number;
  riskReward: number;
  atr: number;
  atrPct: number;
  rsi: number;
  superTrendDir: 1 | -1;
  confidence: number;
  nearestSupport: SupportResistanceZone | null;
  nearestResistance: SupportResistanceZone | null;
}

export function computeTradeZoneAnalysis(candles: CandleData[]): TradeZoneAnalysis | null {
  if (candles.length < 15) return null;

  const last = candles[candles.length - 1];
  const price = last.close;
  const ema9 = computeEMA(candles, 9);
  const ema21 = computeEMA(candles, 21);
  const rsiArr = computeRSI(candles, 14);
  const vwapArr = computeVWAP(candles);
  const atrArr = computeATR(candles, 14);
  const st = computeSuperTrend(candles, 10, 3);
  const sr = computeSupportResistanceZones(candles);

  const i = candles.length - 1;
  const e9 = ema9[i] ?? price;
  const e21 = ema21[i] ?? price;
  const rsiVal = rsiArr[i] ?? 50;
  const vw = vwapArr[i] ?? price;
  const atr = atrArr[i] ?? Math.max(price * 0.005, last.high - last.low);
  const atrPct = (atr / Math.max(price, 0.000001)) * 100;
  const stDir: 1 | -1 = st.trend[i] === -1 ? -1 : 1;

  let score = 0;
  if (e9 > e21) score += 1.5;
  else score -= 1.5;
  if (stDir === 1) score += 1.5;
  else score -= 1.5;
  if (price >= vw) score += 1;
  else score -= 1;
  if (rsiVal < 36) score += 1.2;
  else if (rsiVal > 66) score -= 1.2;
  else if (rsiVal > 52) score += 0.4;
  else score -= 0.4;

  const direction: 'LONG' | 'SHORT' | 'NEUTRAL' =
    score >= 1.2 ? 'LONG' : score <= -1.2 ? 'SHORT' : 'NEUTRAL';

  const nearestSupport = sr.supports[0] ?? null;
  const nearestResistance = sr.resistances[0] ?? null;

  // Buy (Demand) Zone anchored to nearest support or dynamic pullback band
  const buyHigh = nearestSupport
    ? Math.min(price * 0.999, Math.max(nearestSupport.high, price - atr * 0.35))
    : price - atr * 0.35;
  const buyLow = Math.max(0.0000001, Math.min(buyHigh - atr * 0.45, nearestSupport?.low ?? price - atr * 0.95));

  // Sell (Supply) Zone anchored to nearest resistance or dynamic extension band
  const sellLow = nearestResistance
    ? Math.max(price * 1.001, Math.min(nearestResistance.low, price + atr * 0.35))
    : price + atr * 0.35;
  const sellHigh = Math.max(sellLow + atr * 0.45, nearestResistance?.high ?? price + atr * 0.95);

  const isLongBias = direction !== 'SHORT';
  const slTrigger = isLongBias
    ? Math.max(0.0000001, Math.min(buyLow - atr * 0.35, price - atr * 1.4))
    : Math.max(sellHigh + atr * 0.35, price + atr * 1.4);

  const slZone = isLongBias
    ? { low: Math.max(0.0000001, slTrigger - atr * 0.35), high: slTrigger + atr * 0.12, trigger: slTrigger }
    : { low: slTrigger - atr * 0.12, high: slTrigger + atr * 0.35, trigger: slTrigger };

  const riskDist = Math.max(atr * 0.5, Math.abs(price - slTrigger));
  const takeProfit1 = isLongBias ? price + riskDist * 1.6 : Math.max(0.0000001, price - riskDist * 1.6);
  const takeProfit2 = isLongBias ? price + riskDist * 2.8 : Math.max(0.0000001, price - riskDist * 2.8);
  const riskReward = Number((Math.abs(takeProfit1 - price) / riskDist).toFixed(2));
  const confidence = Math.min(95, Math.max(54, Math.round(60 + Math.abs(score) * 7.5)));

  return {
    direction,
    entryPrice: price,
    buyZone: { low: buyLow, high: buyHigh },
    sellZone: { low: sellLow, high: sellHigh },
    stopLossZone: slZone,
    takeProfit1,
    takeProfit2,
    riskReward,
    atr,
    atrPct,
    rsi: rsiVal,
    superTrendDir: stDir,
    confidence,
    nearestSupport,
    nearestResistance,
  };
}

export type FeedbackToneType =
  | 'buy'
  | 'sell'
  | 'profit'
  | 'loss'
  | 'liquidation'
  | 'whale'
  | 'win'
  | 'alert'
  | 'click';

// Institutional Web Audio Feedback Synthesizer (Zero external assets/API cost)
export function playFeedbackTone(type: FeedbackToneType, enabled: boolean): void {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playNote = (
      freq: number,
      startOffset: number,
      duration: number,
      wave: OscillatorType,
      peakGain: number,
      endFreq?: number
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(freq, now + startOffset);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + startOffset + duration);
      }
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.linearRampToValueAtTime(peakGain, now + startOffset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + startOffset + duration);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    if (type === 'buy') {
      playNote(523.25, 0, 0.11, 'sine', 0.065, 783.99);
    } else if (type === 'sell') {
      playNote(659.25, 0, 0.12, 'triangle', 0.06, 440);
    } else if (type === 'profit') {
      // Bright celebratory ascending major arpeggio (C5 -> E5 -> G5 -> C6)
      playNote(523.25, 0, 0.12, 'sine', 0.075);
      playNote(659.25, 0.07, 0.12, 'sine', 0.075);
      playNote(783.99, 0.14, 0.14, 'sine', 0.08);
      playNote(1046.5, 0.21, 0.24, 'triangle', 0.08);
    } else if (type === 'loss') {
      // Muted two-step descending tone (D4 -> A3)
      playNote(311.13, 0, 0.14, 'triangle', 0.065, 261.63);
      playNote(233.08, 0.12, 0.2, 'sine', 0.06, 196.0);
    } else if (type === 'liquidation') {
      // Urgent triple warning pulse for forced liquidation
      playNote(320, 0, 0.13, 'sawtooth', 0.06, 180);
      playNote(320, 0.16, 0.13, 'sawtooth', 0.06, 170);
      playNote(260, 0.32, 0.26, 'sawtooth', 0.07, 110);
    } else if (type === 'whale') {
      // Deep sonar ping + harmonic shimmer for whale movement
      playNote(196, 0, 0.28, 'sine', 0.055, 164.81);
      playNote(880, 0.05, 0.18, 'sine', 0.035, 1174.66);
    } else if (type === 'win') {
      playNote(587.33, 0, 0.1, 'sine', 0.07);
      playNote(783.99, 0.08, 0.1, 'sine', 0.07);
      playNote(1046.5, 0.16, 0.22, 'sine', 0.075);
    } else if (type === 'alert') {
      playNote(260, 0, 0.2, 'sawtooth', 0.05, 165);
    } else {
      playNote(520, 0, 0.05, 'sine', 0.03);
    }
  } catch {
    // Ignore audio context autoplay blocks
  }
}

export function exportTradesToCSV(trades: Array<{
  id: string;
  timestamp: number;
  symbol: string;
  name: string;
  category: string;
  type: string;
  leverage: number;
  quantity: number;
  priceTry: number;
  notionalTry: number;
  feeTry: number;
  realizedPnlTry: number;
}>): void {
  const isEn = getActiveLocaleLang() === 'en';
  const headers = isEn
    ? [
        'Date',
        'Symbol',
        'Asset',
        'Market',
        'Order Type',
        'Leverage',
        'Quantity',
        'Price (TRY)',
        'Notional (TRY)',
        'Fee (TRY)',
        'Realized PnL (TRY)',
      ]
    : [
        'Tarih',
        'Sembol',
        'Varlık',
        'Piyasa',
        'İşlem Tipi',
        'Kaldıraç',
        'Miktar',
        'Fiyat (TRY)',
        'Hacim (TRY)',
        'Komisyon (TRY)',
        'Gerçekleşen K/Z (TRY)',
      ];
  const rows = trades.map((t) => [
    new Date(t.timestamp).toLocaleString(isEn ? 'en-US' : 'tr-TR'),
    t.symbol,
    `"${t.name}"`,
    t.category.toUpperCase(),
    t.type,
    `${t.leverage}x`,
    t.quantity.toFixed(6),
    t.priceTry.toFixed(4),
    t.notionalTry.toFixed(2),
    t.feeTry.toFixed(2),
    t.realizedPnlTry.toFixed(2),
  ]);

  const csvContent =
    '\uFEFF' + [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `broker-academy-${isEn ? 'report' : 'rapor'}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
