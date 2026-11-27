import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  Calculator,
  Cpu,
  Flame,
  Gauge,
  Grid,
  Layers,
  Search,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { MarketCategory, MarketInstrument } from '../types';
import { formatMoney, formatPct, formatPrice } from '../utils/formatters';
import { AssetIcon } from './AssetIcon';

interface QuantAnalyticsViewProps {
  engine: GameEngine;
  selectedSymbol: string;
  onSelectSymbol: (symbol: string) => void;
}

type QuantSubTab = 'corr_mtf' | 'pivots' | 'breadth' | 'derivatives' | 'stress' | 'calculators';
type PivotMethod = 'classic' | 'fibonacci' | 'camarilla' | 'woodie';

const BENCHMARK_SYMBOLS = [
  'BTC',
  'ETH',
  'SOL',
  'THYAO',
  'GARAN',
  'NVDA',
  'AAPL',
  'XAUUSD',
  'USDTRY',
  'SP500',
];

const DERIVATIVES_SYMBOLS = [
  'BTC',
  'ETH',
  'SOL',
  'BNB',
  'XRP',
  'DOGE',
  'AVAX',
  'SUI',
  'LINK',
  'ARB',
  'ADA',
  'TON',
];

function computeReturns(series: number[]): number[] {
  const out: number[] = [];
  for (let i = 1; i < series.length; i++) {
    const prev = series[i - 1];
    if (prev > 0) out.push((series[i] - prev) / prev);
  }
  return out;
}

function pearsonCorrelation(a: number[], b: number[]): number {
  const n = Math.min(a.length, b.length);
  if (n < 3) return 0;
  const xa = a.slice(a.length - n);
  const xb = b.slice(b.length - n);
  const meanA = xa.reduce((s, v) => s + v, 0) / n;
  const meanB = xb.reduce((s, v) => s + v, 0) / n;
  let num = 0;
  let denA = 0;
  let denB = 0;
  for (let i = 0; i < n; i++) {
    const da = xa[i] - meanA;
    const db = xb[i] - meanB;
    num += da * db;
    denA += da * da;
    denB += db * db;
  }
  const den = Math.sqrt(denA * denB);
  if (den <= 1e-12) return 0;
  return Math.max(-1, Math.min(1, num / den));
}

function computeInstrumentMtf(inst: MarketInstrument) {
  const sp = inst.sparkline.length >= 6 ? inst.sparkline : [inst.basePriceTry, inst.priceTry];
  const n = sp.length;
  const last = inst.priceTry;
  const ret = (back: number) => {
    const idx = Math.max(0, n - 1 - back);
    const ref = sp[idx] || last;
    return ref > 0 ? ((last - ref) / ref) * 100 : 0;
  };
  const rangePos =
    inst.high24h > inst.low24h
      ? (last - inst.low24h) / (inst.high24h - inst.low24h)
      : 0.5;

  const scores = {
    m5: ret(1) * 2.2 + (rangePos - 0.5) * 1.4,
    m15: ret(2) * 1.8 + inst.change24h * 0.15,
    h1: ret(4) * 1.4 + inst.change24h * 0.25,
    h4: ret(8) * 1.1 + inst.change24h * 0.45,
    d1: inst.change24h * 0.65 + (rangePos - 0.5) * 2.0,
  };

  const toLabel = (score: number): 'SB' | 'B' | 'N' | 'S' | 'SS' => {
    if (score >= 1.6) return 'SB';
    if (score >= 0.45) return 'B';
    if (score <= -1.6) return 'SS';
    if (score <= -0.45) return 'S';
    return 'N';
  };

  const composite =
    (scores.m5 + scores.m15 + scores.h1 + scores.h4 + scores.d1) / 5;

  return {
    m5: toLabel(scores.m5),
    m15: toLabel(scores.m15),
    h1: toLabel(scores.h1),
    h4: toLabel(scores.h4),
    d1: toLabel(scores.d1),
    composite,
    compositeLabel: toLabel(composite),
    rangePct: Math.round(rangePos * 100),
  };
}

export const QuantAnalyticsView: React.FC<QuantAnalyticsViewProps> = ({
  engine,
  selectedSymbol,
  onSelectSymbol,
}) => {
  const { t } = useAppSettings();
  const {
    state,
    markets,
    marketMap,
    netWorthTry,
    empireValueTry,
    placeLimitOrder,
    addPriceAlert,
    openLeveragedPosition,
  } = engine;

  const [subTab, setSubTab] = useState<QuantSubTab>('corr_mtf');
  const [pivotSymbol, setPivotSymbol] = useState<string>(selectedSymbol);
  const [pivotSearch, setPivotSearch] = useState('');
  const [pivotMethod, setPivotMethod] = useState<PivotMethod>('classic');

  // Stress-test shocks by category (%)
  const [shocks, setShocks] = useState<Record<MarketCategory, number>>({
    crypto: -35,
    bist: -20,
    global: -25,
    commodity: 12,
    fund: -5,
  });

  // Calculators state
  const [dcaInitial, setDcaInitial] = useState(50_000);
  const [dcaMonthly, setDcaMonthly] = useState(10_000);
  const [dcaMonthlyReturnPct, setDcaMonthlyReturnPct] = useState(3.5);
  const [dcaMonths, setDcaMonths] = useState(24);

  const [kellyWinRate, setKellyWinRate] = useState(54);
  const [kellyRR, setKellyRR] = useState(1.8);

  const [avgEntry1Price, setAvgEntry1Price] = useState(100);
  const [avgEntry1Amount, setAvgEntry1Amount] = useState(25_000);
  const [avgEntry2Price, setAvgEntry2Price] = useState(84);
  const [avgEntry2Amount, setAvgEntry2Amount] = useState(25_000);

  const activePivotInst = marketMap[pivotSymbol] ?? marketMap[selectedSymbol] ?? markets[0];
  const activeDerivInst = marketMap[selectedSymbol] ?? markets[0];

  // 1) Correlation Matrix & MTF Data
  const benchmarkInstruments = useMemo(() => {
    const picked: MarketInstrument[] = [];
    for (const sym of BENCHMARK_SYMBOLS) {
      if (marketMap[sym]) picked.push(marketMap[sym]);
    }
    if (picked.length < 10) {
      for (const m of markets) {
        if (!picked.some((p) => p.symbol === m.symbol)) {
          picked.push(m);
        }
        if (picked.length >= 10) break;
      }
    }
    return picked;
  }, [marketMap, markets]);

  const correlationMatrix = useMemo(() => {
    const returnsList = benchmarkInstruments.map((inst) => computeReturns(inst.sparkline));
    return benchmarkInstruments.map((_, i) =>
      benchmarkInstruments.map((__, j) =>
        i === j ? 1 : pearsonCorrelation(returnsList[i], returnsList[j])
      )
    );
  }, [benchmarkInstruments]);

  const mtfRows = useMemo(() => {
    const baseList = [
      ...(marketMap[selectedSymbol] ? [marketMap[selectedSymbol]] : []),
      ...benchmarkInstruments.filter((b) => b.symbol !== selectedSymbol),
    ].slice(0, 9);
    return baseList.map((inst) => ({
      inst,
      mtf: computeInstrumentMtf(inst),
    }));
  }, [benchmarkInstruments, marketMap, selectedSymbol]);

  // 2) Pivot Points & Fibonacci Levels
  const pivotData = useMemo(() => {
    if (!activePivotInst) return null;
    const H = Math.max(activePivotInst.high24h, activePivotInst.priceTry * 1.005);
    const L = Math.min(activePivotInst.low24h, activePivotInst.priceTry * 0.995);
    const C = activePivotInst.priceTry;
    const R = Math.max(0.00001, H - L);

    let P = (H + L + C) / 3;
    let r1 = 0;
    let r2 = 0;
    let r3 = 0;
    let s1 = 0;
    let s2 = 0;
    let s3 = 0;

    if (pivotMethod === 'classic') {
      r1 = 2 * P - L;
      s1 = 2 * P - H;
      r2 = P + R;
      s2 = P - R;
      r3 = H + 2 * (P - L);
      s3 = L - 2 * (H - P);
    } else if (pivotMethod === 'fibonacci') {
      r1 = P + 0.382 * R;
      r2 = P + 0.618 * R;
      r3 = P + 1.0 * R;
      s1 = P - 0.382 * R;
      s2 = P - 0.618 * R;
      s3 = P - 1.0 * R;
    } else if (pivotMethod === 'camarilla') {
      r1 = C + (R * 1.1) / 12;
      r2 = C + (R * 1.1) / 6;
      r3 = C + (R * 1.1) / 4;
      s1 = C - (R * 1.1) / 12;
      s2 = C - (R * 1.1) / 6;
      s3 = C - (R * 1.1) / 4;
    } else {
      // Woodie
      P = (H + L + 2 * C) / 4;
      r1 = 2 * P - L;
      s1 = 2 * P - H;
      r2 = P + R;
      s2 = P - R;
      r3 = r1 + R;
      s3 = s1 - R;
    }

    const pivots = [
      { id: 'R3', label: t('Direnç 3 (R3)', 'Resistance 3 (R3)'), price: r3, type: 'res' as const },
      { id: 'R2', label: t('Direnç 2 (R2)', 'Resistance 2 (R2)'), price: r2, type: 'res' as const },
      { id: 'R1', label: t('Direnç 1 (R1)', 'Resistance 1 (R1)'), price: r1, type: 'res' as const },
      { id: 'P', label: t('Merkez Pivot (P)', 'Central Pivot (P)'), price: P, type: 'pivot' as const },
      { id: 'S1', label: t('Destek 1 (S1)', 'Support 1 (S1)'), price: Math.max(0.0001, s1), type: 'sup' as const },
      { id: 'S2', label: t('Destek 2 (S2)', 'Support 2 (S2)'), price: Math.max(0.0001, s2), type: 'sup' as const },
      { id: 'S3', label: t('Destek 3 (S3)', 'Support 3 (S3)'), price: Math.max(0.0001, s3), type: 'sup' as const },
    ];

    const fibs = [
      { ratio: '1.618', name: t('Altın Uzatma (Ext)', 'Golden Extension'), price: L + R * 1.618, highlight: false },
      { ratio: '1.272', name: t('Uzatma Hedefi', 'Extension Target'), price: L + R * 1.272, highlight: false },
      { ratio: '0.786', name: t('Derin Geri Çekilme', 'Deep Retracement'), price: H - R * 0.214, highlight: false },
      { ratio: '0.618', name: t('Altın Oran (Golden)', 'Golden Pocket'), price: H - R * 0.382, highlight: true },
      { ratio: '0.500', name: t('Denge Orta Nokta', 'Equilibrium 50%'), price: H - R * 0.5, highlight: false },
      { ratio: '0.382', name: t('Trend Desteği', 'Trend Support'), price: H - R * 0.618, highlight: true },
      { ratio: '0.236', name: t('Sığ Geri Çekilme', 'Shallow Pullback'), price: H - R * 0.764, highlight: false },
    ];

    return { H, L, C, pivots, fibs };
  }, [activePivotInst, pivotMethod, t]);

  const filteredPivotSymbols = useMemo(() => {
    const q = pivotSearch.trim().toLowerCase();
    if (!q) return markets.slice(0, 24);
    return markets
      .filter(
        (m) =>
          m.symbol.toLowerCase().includes(q) || m.name.toLowerCase().includes(q)
      )
      .slice(0, 24);
  }, [markets, pivotSearch]);

  // 3) Market Breadth & Live Fear/Greed
  const breadthData = useMemo(() => {
    const total = Math.max(1, markets.length);
    const adv = markets.filter((m) => m.change24h > 0.05).length;
    const dec = markets.filter((m) => m.change24h < -0.05).length;
    const flat = total - adv - dec;
    const avgChange = markets.reduce((s, m) => s + m.change24h, 0) / total;
    const advRatio = adv / total;

    // Live Fear & Greed score 0-100 derived purely from real synced breadth + momentum
    const rawFg = 50 + (advRatio - 0.5) * 65 + Math.max(-25, Math.min(25, avgChange * 7.5));
    const fearGreed = Math.round(Math.max(4, Math.min(96, rawFg)));

    const categories: { id: MarketCategory; label: string }[] = [
      { id: 'crypto', label: t('Kripto', 'Crypto') },
      { id: 'bist', label: t('BIST', 'BIST') },
      { id: 'global', label: t('Global Hisse', 'Global Equities') },
      { id: 'commodity', label: t('Emtia & Döviz', 'Commodities & FX') },
      { id: 'fund', label: t('Fon & ETF', 'Funds & ETFs') },
    ];

    const categoryStats = categories.map((cat) => {
      const list = markets.filter((m) => m.category === cat.id);
      const cAvg =
        list.length > 0
          ? list.reduce((s, m) => s + m.change24h, 0) / list.length
          : 0;
      const cAdv = list.filter((m) => m.change24h > 0).length;
      const leader = [...list].sort((a, b) => b.change24h - a.change24h)[0];
      return {
        ...cat,
        count: list.length,
        avgChange: cAvg,
        advPct: list.length > 0 ? Math.round((cAdv / list.length) * 100) : 50,
        leader,
      };
    });

    const sortedByChg = [...markets].sort((a, b) => b.change24h - a.change24h);
    const topGainers = sortedByChg.slice(0, 6);
    const topLosers = sortedByChg.slice(-6).reverse();
    const topVolatility = [...markets]
      .sort(
        (a, b) =>
          (b.high24h - b.low24h) / Math.max(0.0001, b.priceTry) -
          (a.high24h - a.low24h) / Math.max(0.0001, a.priceTry)
      )
      .slice(0, 6);

    return {
      total,
      adv,
      dec,
      flat,
      avgChange,
      fearGreed,
      categoryStats,
      topGainers,
      topLosers,
      topVolatility,
    };
  }, [markets, t]);

  // 4) Derivatives Funding & Liquidation Clusters
  const derivativesRows = useMemo(() => {
    const list = DERIVATIVES_SYMBOLS.map((s) => marketMap[s]).filter(
      Boolean
    ) as MarketInstrument[];
    return list.map((inst) => {
      // Realistic funding rate tied directly to real 24h momentum & volatility
      const funding8h = Math.max(
        -0.075,
        Math.min(0.095, 0.01 + inst.change24h * 0.0038)
      );
      const apr = funding8h * 3 * 365;
      const longPct = Math.round(
        Math.max(32, Math.min(72, 50 + inst.change24h * 1.9))
      );
      const oiTry = inst.volume24h * 0.42;
      return { inst, funding8h, apr, longPct, oiTry };
    });
  }, [marketMap]);

  const liqClusters = useMemo(() => {
    if (!activeDerivInst) return [];
    const p = activeDerivInst.priceTry;
    const tiers = [100, 50, 25, 10];
    return tiers.map((lev) => {
      const dist = (0.94 / lev) * 100;
      return {
        lev,
        distPct: dist,
        shortSqueezePrice: p * (1 + dist / 100),
        longFlushPrice: Math.max(0.0001, p * (1 - dist / 100)),
      };
    });
  }, [activeDerivInst]);

  // 5) Portfolio Macro Stress-Test
  const stressReport = useMemo(() => {
    let spotBefore = 0;
    let spotAfter = 0;
    const spotDetails = Object.values(state.holdings)
      .filter((h) => h.quantity > 0)
      .map((h) => {
        const inst = marketMap[h.symbol];
        if (!inst) return null;
        const val = h.quantity * inst.priceTry;
        const shockPct = shocks[inst.category] ?? 0;
        const stressedVal = Math.max(0, val * (1 + shockPct / 100));
        spotBefore += val;
        spotAfter += stressedVal;
        return {
          symbol: h.symbol,
          category: inst.category,
          shockPct,
          val,
          stressedVal,
          delta: stressedVal - val,
        };
      })
      .filter(Boolean) as {
      symbol: string;
      category: MarketCategory;
      shockPct: number;
      val: number;
      stressedVal: number;
      delta: number;
    }[];

    let posEquityBefore = 0;
    let posEquityAfter = 0;
    let liquidatedCount = 0;
    const posDetails = state.positions.map((pos) => {
      const inst = marketMap[pos.symbol];
      const liveP = inst ? inst.priceTry : pos.entryPriceTry;
      const shockPct = inst ? (shocks[inst.category] ?? 0) : 0;
      const stressedPrice = Math.max(0.0001, liveP * (1 + shockPct / 100));

      const curPnl =
        (pos.side === 'LONG' ? liveP - pos.entryPriceTry : pos.entryPriceTry - liveP) *
        pos.quantity;
      const curEq = Math.max(0, pos.marginTry + curPnl);
      posEquityBefore += curEq;

      const isLiq =
        pos.side === 'LONG'
          ? stressedPrice <= pos.liquidationPriceTry
          : stressedPrice >= pos.liquidationPriceTry;

      let stressedEq = 0;
      if (isLiq) {
        liquidatedCount += 1;
        stressedEq = 0;
      } else {
        const stPnl =
          (pos.side === 'LONG'
            ? stressedPrice - pos.entryPriceTry
            : pos.entryPriceTry - stressedPrice) * pos.quantity;
        stressedEq = Math.max(0, pos.marginTry + stPnl);
      }
      posEquityAfter += stressedEq;

      return {
        pos,
        shockPct,
        stressedPrice,
        isLiq,
        curEq,
        stressedEq,
        delta: stressedEq - curEq,
      };
    });

    const totalDelta = spotAfter - spotBefore + (posEquityAfter - posEquityBefore);
    const stressedNetWorth = Math.max(0, netWorthTry + totalDelta);
    const netWorthPctDelta = netWorthTry > 0 ? (totalDelta / netWorthTry) * 100 : 0;

    return {
      spotBefore,
      spotAfter,
      spotDetails,
      posEquityBefore,
      posEquityAfter,
      posDetails,
      liquidatedCount,
      totalDelta,
      stressedNetWorth,
      netWorthPctDelta,
      protectedAssetsTry: state.cashTry + empireValueTry,
    };
  }, [state.holdings, state.positions, state.cashTry, marketMap, shocks, netWorthTry, empireValueTry]);

  // 6) DCA / Compound, Kelly & Average-Down Calculations
  const dcaProjection = useMemo(() => {
    const r = dcaMonthlyReturnPct / 100;
    const points: { month: number; invested: number; value: number }[] = [];
    let val = Math.max(0, dcaInitial);
    let inv = Math.max(0, dcaInitial);
    points.push({ month: 0, invested: inv, value: val });
    for (let m = 1; m <= dcaMonths; m++) {
      val = val * (1 + r) + Math.max(0, dcaMonthly);
      inv += Math.max(0, dcaMonthly);
      points.push({ month: m, invested: inv, value: val });
    }
    const finalPt = points[points.length - 1];
    return {
      points,
      finalInvested: finalPt.invested,
      finalValue: finalPt.value,
      profit: finalPt.value - finalPt.invested,
      multiple: finalPt.invested > 0 ? finalPt.value / finalPt.invested : 1,
    };
  }, [dcaInitial, dcaMonthly, dcaMonthlyReturnPct, dcaMonths]);

  const kellyMetrics = useMemo(() => {
    const p = Math.max(0.01, Math.min(0.99, kellyWinRate / 100));
    const q = 1 - p;
    const b = Math.max(0.1, kellyRR);
    const fullKelly = Math.max(0, (p * b - q) / b);
    const halfKelly = fullKelly / 2;
    const quarterKelly = fullKelly / 4;
    const expectancyR = p * b - q;
    return {
      fullPct: fullKelly * 100,
      halfPct: halfKelly * 100,
      quarterPct: quarterKelly * 100,
      expectancyR,
      halfRiskTry: netWorthTry * halfKelly,
      quarterRiskTry: netWorthTry * quarterKelly,
    };
  }, [kellyWinRate, kellyRR, netWorthTry]);

  const avgDownMetrics = useMemo(() => {
    const qty1 = avgEntry1Price > 0 ? avgEntry1Amount / avgEntry1Price : 0;
    const qty2 = avgEntry2Price > 0 ? avgEntry2Amount / avgEntry2Price : 0;
    const totalAmt = avgEntry1Amount + avgEntry2Amount;
    const totalQty = qty1 + qty2;
    const newAvg = totalQty > 0 ? totalAmt / totalQty : 0;
    const distFromEntry2 =
      avgEntry2Price > 0 ? ((newAvg - avgEntry2Price) / avgEntry2Price) * 100 : 0;
    return { totalAmt, totalQty, newAvg, distFromEntry2 };
  }, [avgEntry1Price, avgEntry1Amount, avgEntry2Price, avgEntry2Amount]);

  const renderMtfBadge = (code: 'SB' | 'B' | 'N' | 'S' | 'SS') => {
    const map = {
      SB: { text: t('G. AL', 'S. BUY'), cls: 'bg-[#0ECB81]/20 text-[#0ECB81] border-[#0ECB81]/40' },
      B: { text: t('AL', 'BUY'), cls: 'bg-[#0ECB81]/10 text-[#0ECB81] border-[#0ECB81]/25' },
      N: { text: t('NÖTR', 'NEUT'), cls: 'bg-[#2B3139] text-[#B7BDC6] border-[#3B424D]' },
      S: { text: t('SAT', 'SELL'), cls: 'bg-[#F6465D]/10 text-[#F6465D] border-[#F6465D]/25' },
      SS: { text: t('G. SAT', 'S. SELL'), cls: 'bg-[#F6465D]/20 text-[#F6465D] border-[#F6465D]/40' },
    };
    const item = map[code];
    return (
      <span className={`inline-block px-1.5 py-0.5 rounded border text-[10px] font-bold ${item.cls}`}>
        {item.text}
      </span>
    );
  };

  const fgLabel =
    breadthData.fearGreed >= 72
      ? t('Aşırı Açgözlülük', 'Extreme Greed')
      : breadthData.fearGreed >= 56
        ? t('Açgözlülük', 'Greed')
        : breadthData.fearGreed >= 44
          ? t('Nötr Denge', 'Neutral')
          : breadthData.fearGreed >= 28
            ? t('Korku', 'Fear')
            : t('Aşırı Korku', 'Extreme Fear');

  const fgColor =
    breadthData.fearGreed >= 56
      ? '#0ECB81'
      : breadthData.fearGreed <= 43
        ? '#F6465D'
        : '#FCD535';

  const TABS: { id: QuantSubTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'corr_mtf', label: t('Korelasyon & MTF', 'Correlation & MTF'), icon: Grid },
    { id: 'pivots', label: t('Pivot & Fibonacci', 'Pivot & Fibonacci'), icon: Layers },
    { id: 'breadth', label: t('Piyasa Genişliği', 'Market Breadth'), icon: Gauge },
    { id: 'derivatives', label: t('Fonlama & Likidasyon', 'Funding & Liq Radar'), icon: Flame },
    { id: 'stress', label: t('Stres Testi', 'Stress Test'), icon: ShieldAlert },
    { id: 'calculators', label: t('DCA, Bileşik & Kelly', 'DCA & Kelly Pro'), icon: Calculator },
  ];

  return (
    <div className="space-y-4">
      {/* Institutional Quant Visual Hero & Sub-Navigation */}
      <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl overflow-hidden">
        <div className="media-hero-dark relative min-h-[140px] flex flex-col justify-end p-4 sm:p-5">
          <img
            src={APP_IMAGES.quantDesk}
            alt="Kurumsal Quant Analiz Masası"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/82 to-[#0B0E11]/50" />
          <div className="relative z-10 flex flex-wrap items-end justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl gold-gradient text-[#0B0E11] flex items-center justify-center shrink-0 shadow-md">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#FCD535]">
                  {t('KURUMSAL QUANT & TÜREV ANALİZ MASASI', 'INSTITUTIONAL QUANT & DERIVATIVES DESK')}
                </div>
                <h2 className="font-display font-extrabold text-lg sm:text-xl text-white">
                  {t('Çoklu Varlık Korelasyon, Pivot, Likidasyon & Stres Testi', 'Multi-Asset Correlation, Pivots, Liquidation & Stress Testing')}
                </h2>
              </div>
            </div>
            <div className="flex items-center gap-2.5 text-xs font-mono tabular-nums">
              <div className="px-3 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-sm text-white">
                <div className="font-sans text-[10px] text-slate-300">{t('Canlı Veri Havuzu', 'Live Universe')}</div>
                <div className="font-extrabold text-sm">{markets.length} {t('Varlık', 'Assets')}</div>
              </div>
              <div className="px-3 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-sm min-w-[140px]">
                <div className="flex items-center justify-between text-[10px] font-sans text-slate-300">
                  <span>{fgLabel}</span>
                  <span className="font-mono font-bold" style={{ color: fgColor }}>{breadthData.fearGreed}/100</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/15 overflow-hidden mt-1">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${breadthData.fearGreed}%`, backgroundColor: fgColor }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-3 sm:p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 border-t border-[#2B3139]">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  active
                    ? 'gold-gradient text-[#0B0E11] border-transparent shadow-sm'
                    : 'bg-[#0B0E11] border-[#2B3139] text-[#EAECEF] hover:border-[#FCD535]/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SUB-TAB 1: CORRELATION MATRIX & MTF CONSENSUS */}
      {subTab === 'corr_mtf' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* 10x10 Pearson Correlation Heatmap */}
          <div className="xl:col-span-7 bg-[#181A20] border border-[#2B3139] rounded-2xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="font-display font-bold text-base text-[#EAECEF]">
                  {t('Canlı 10×10 Varlık Korelasyon Matrisi (Pearson)', 'Live 10×10 Cross-Asset Correlation Matrix')}
                </h3>
                <p className="text-[11px] text-[#848E9C]">
                  {t(
                    'Gerçek canlı fiyat serilerinden hesaplanır. +1 birlikte hareket, -1 ters korelasyon (hedge).',
                    'Computed from live price series. +1 moves together, -1 inverse hedge.'
                  )}
                </p>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-mono">
                <span className="px-2 py-0.5 rounded bg-[#0ECB81]/25 text-[#0ECB81]">+0.70+</span>
                <span className="px-2 py-0.5 rounded bg-[#2B3139] text-[#B7BDC6]">0.00</span>
                <span className="px-2 py-0.5 rounded bg-[#F6465D]/25 text-[#F6465D]">-0.70-</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-[10px] font-mono tabular-nums border-collapse">
                <thead>
                  <tr>
                    <th className="p-1 text-left text-[#848E9C]"></th>
                    {benchmarkInstruments.map((inst) => (
                      <th key={inst.symbol} className="p-1 text-center text-[#EAECEF] font-bold">
                        <button
                          type="button"
                          onClick={() => onSelectSymbol(inst.symbol)}
                          className="hover:text-[#FCD535] cursor-pointer"
                        >
                          {inst.symbol.slice(0, 5)}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {benchmarkInstruments.map((rowInst, i) => (
                    <tr key={rowInst.symbol}>
                      <td className="p-1 font-bold text-[#EAECEF] whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onSelectSymbol(rowInst.symbol)}
                          className="hover:text-[#FCD535] cursor-pointer"
                        >
                          {rowInst.symbol}
                        </button>
                      </td>
                      {benchmarkInstruments.map((colInst, j) => {
                        const val = correlationMatrix[i]?.[j] ?? 0;
                        const abs = Math.abs(val);
                        const bg =
                          i === j
                            ? 'bg-[#FCD535]/20 text-[#FCD535]'
                            : val >= 0.5
                              ? 'bg-[#0ECB81]/30 text-[#0ECB81]'
                              : val >= 0.2
                                ? 'bg-[#0ECB81]/12 text-[#0ECB81]'
                                : val <= -0.5
                                  ? 'bg-[#F6465D]/30 text-[#F6465D]'
                                  : val <= -0.2
                                    ? 'bg-[#F6465D]/12 text-[#F6465D]'
                                    : 'bg-[#0B0E11] text-[#848E9C]';
                        return (
                          <td key={`${rowInst.symbol}_${colInst.symbol}`} className="p-0.5">
                            <button
                              type="button"
                              onClick={() => onSelectSymbol(colInst.symbol)}
                              title={`${rowInst.symbol} vs ${colInst.symbol}: ${val.toFixed(2)}`}
                              className={`w-full py-1.5 rounded text-center font-semibold transition-transform hover:scale-105 cursor-pointer ${bg} ${
                                abs > 0.7 && i !== j ? 'font-bold' : ''
                              }`}
                            >
                              {val.toFixed(2)}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Multi-Timeframe Technical Consensus Matrix */}
          <div className="xl:col-span-5 bg-[#181A20] border border-[#2B3139] rounded-2xl p-4">
            <div className="mb-3">
              <h3 className="font-display font-bold text-base text-[#EAECEF]">
                {t('Çoklu Zaman Dilimi (MTF) Teknik Konsensüs', 'Multi-Timeframe (MTF) Consensus')}
              </h3>
              <p className="text-[11px] text-[#848E9C]">
                {t(
                  '5dk → 1G arası canlı momentum ve fiyat bandı konsensüsü. Tek tıkla grafiğe geç.',
                  'Live 5m to 1D momentum & range consensus. Click to open in terminal.'
                )}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-[11px] font-mono tabular-nums">
                <thead>
                  <tr className="text-[10px] text-[#848E9C] border-b border-[#2B3139]">
                    <th className="py-1.5 text-left">{t('Parite', 'Pair')}</th>
                    <th className="py-1.5 text-center">5m</th>
                    <th className="py-1.5 text-center">15m</th>
                    <th className="py-1.5 text-center">1H</th>
                    <th className="py-1.5 text-center">4H</th>
                    <th className="py-1.5 text-center">1D</th>
                    <th className="py-1.5 text-right">{t('İşlem', 'Trade')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2B3139]/60">
                  {mtfRows.map(({ inst, mtf }) => (
                    <tr key={inst.symbol} className="hover:bg-[#1E2329]/70">
                      <td className="py-2 pr-1">
                        <button
                          type="button"
                          onClick={() => onSelectSymbol(inst.symbol)}
                          className="flex items-center gap-1.5 text-left cursor-pointer"
                        >
                          <AssetIcon symbol={inst.symbol} category={inst.category} size="xs" />
                          <div>
                            <div className="font-bold text-[#EAECEF] hover:text-[#FCD535]">
                              {inst.symbol}
                            </div>
                            <div
                              className={`text-[10px] ${
                                inst.change24h >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                              }`}
                            >
                              {formatPct(inst.change24h)}
                            </div>
                          </div>
                        </button>
                      </td>
                      <td className="py-2 text-center">{renderMtfBadge(mtf.m5)}</td>
                      <td className="py-2 text-center">{renderMtfBadge(mtf.m15)}</td>
                      <td className="py-2 text-center">{renderMtfBadge(mtf.h1)}</td>
                      <td className="py-2 text-center">{renderMtfBadge(mtf.h4)}</td>
                      <td className="py-2 text-center">{renderMtfBadge(mtf.d1)}</td>
                      <td className="py-2 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            const side = mtf.composite >= 0 ? 'LONG' : 'SHORT';
                            const margin = Math.min(state.cashTry * 0.1, 20_000);
                            if (margin >= 100) {
                              openLeveragedPosition({
                                symbol: inst.symbol,
                                side,
                                leverage: Math.min(inst.maxLeverage, 10),
                                marginTry: margin,
                                marginMode: 'isolated',
                              });
                            } else {
                              onSelectSymbol(inst.symbol);
                            }
                          }}
                          className={`px-2 py-1 rounded text-[10px] font-bold cursor-pointer ${
                            mtf.composite >= 0
                              ? 'bg-[#0ECB81] text-[#0B0E11]'
                              : 'bg-[#F6465D] text-white'
                          }`}
                        >
                          {mtf.composite >= 0 ? '10x L' : '10x S'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: PIVOT POINTS & FIBONACCI ENGINE */}
      {subTab === 'pivots' && activePivotInst && pivotData && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Symbol Selector */}
          <div className="lg:col-span-3 bg-[#181A20] border border-[#2B3139] rounded-2xl p-3 flex flex-col gap-2.5 max-h-[540px]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#848E9C] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={pivotSearch}
                onChange={(e) => setPivotSearch(e.target.value)}
                placeholder={t('254 varlıkta ara...', 'Search 254 assets...')}
                className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-[#0B0E11] border border-[#2B3139] text-xs text-[#EAECEF] focus:outline-none focus:border-[#FCD535]"
              />
            </div>
            <div className="overflow-y-auto space-y-1 flex-1 pr-1">
              {filteredPivotSymbols.map((m) => (
                <button
                  key={m.symbol}
                  type="button"
                  onClick={() => setPivotSymbol(m.symbol)}
                  className={`w-full px-2.5 py-2 rounded-lg border text-left flex items-center justify-between transition-colors cursor-pointer ${
                    m.symbol === activePivotInst.symbol
                      ? 'bg-[#2B3139] border-[#FCD535] text-[#EAECEF]'
                      : 'bg-[#0B0E11] border-[#2B3139]/70 text-[#B7BDC6] hover:border-[#474D57]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#EAECEF] truncate">{m.symbol}</div>
                    <div className="text-[10px] text-[#848E9C] truncate">{m.name}</div>
                  </div>
                  <div className="text-right font-mono tabular-nums shrink-0">
                    <div className="text-[11px] font-bold text-[#EAECEF]">
                      {formatPrice(m.priceTry, state.currency, state.usdTryRate)}
                    </div>
                    <div
                      className={`text-[10px] ${
                        m.change24h >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                      }`}
                    >
                      {formatPct(m.change24h)}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Center Pivot Table */}
          <div className="lg:col-span-5 bg-[#181A20] border border-[#2B3139] rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AssetIcon
                  symbol={activePivotInst.symbol}
                  category={activePivotInst.category}
                  size="sm"
                />
                <div>
                  <div className="font-display font-bold text-base text-[#EAECEF]">
                    {activePivotInst.symbol} · {t('Pivot Seviyeleri', 'Pivot Levels')}
                  </div>
                  <div className="text-[11px] font-mono text-[#FCD535] tabular-nums">
                    {t('Canlı:', 'Live:')}{' '}
                    {formatPrice(activePivotInst.priceTry, state.currency, state.usdTryRate)}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 bg-[#0B0E11] border border-[#2B3139] p-0.5 rounded-lg text-[10px] font-bold">
                {(['classic', 'fibonacci', 'camarilla', 'woodie'] as PivotMethod[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPivotMethod(m)}
                    className={`px-2 py-1 rounded capitalize cursor-pointer ${
                      pivotMethod === m
                        ? 'gold-gradient text-[#0B0E11]'
                        : 'text-[#848E9C] hover:text-[#EAECEF]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 font-mono tabular-nums text-xs">
              {pivotData.pivots.map((row) => {
                const distPct = ((row.price - activePivotInst.priceTry) / activePivotInst.priceTry) * 100;
                const badgeCls =
                  row.type === 'res'
                    ? 'text-[#F6465D] bg-[#F6465D]/12 border-[#F6465D]/30'
                    : row.type === 'sup'
                      ? 'text-[#0ECB81] bg-[#0ECB81]/12 border-[#0ECB81]/30'
                      : 'text-[#FCD535] bg-[#FCD535]/12 border-[#FCD535]/30';
                return (
                  <div
                    key={row.id}
                    className="p-2.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded border text-[11px] font-bold ${badgeCls}`}>
                        {row.id}
                      </span>
                      <div>
                        <div className="text-[#EAECEF] font-bold">
                          {formatPrice(row.price, state.currency, state.usdTryRate)}
                        </div>
                        <div className="text-[10px] font-sans text-[#848E9C]">{row.label}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[11px] font-bold ${
                          distPct >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                        }`}
                      >
                        {distPct >= 0 ? '+' : ''}
                        {distPct.toFixed(2)}%
                      </span>
                      <button
                        type="button"
                        title={t('Bu seviyeye Limit Emri kur', 'Place Limit Order at level')}
                        onClick={() => {
                          const isBuy = row.price <= activePivotInst.priceTry;
                          const amt = Math.min(state.cashTry * 0.15, 25_000);
                          if (amt < 100) return;
                          placeLimitOrder({
                            symbol: activePivotInst.symbol,
                            mode: 'futures',
                            side: isBuy ? 'LONG' : 'SHORT',
                            limitPriceTry: row.price,
                            amountTry: amt,
                            leverage: Math.min(activePivotInst.maxLeverage, 10),
                            marginMode: 'isolated',
                            triggerCondition: isBuy ? 'lte' : 'gte',
                          });
                        }}
                        className="px-2 py-1 rounded bg-[#1E2329] border border-[#2B3139] hover:border-[#FCD535] text-[10px] font-sans font-bold text-[#EAECEF] cursor-pointer"
                      >
                        {t('Limit', 'Limit')}
                      </button>
                      <button
                        type="button"
                        title={t('Fiyat alarmı kur', 'Set price alert')}
                        onClick={() =>
                          addPriceAlert(
                            activePivotInst.symbol,
                            row.price,
                            row.price >= activePivotInst.priceTry ? 'above' : 'below'
                          )
                        }
                        className="p-1.5 rounded bg-[#1E2329] border border-[#2B3139] hover:border-[#FCD535] text-[#FCD535] cursor-pointer"
                      >
                        <Bell className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Fibonacci Retracement & Golden Pocket */}
          <div className="lg:col-span-4 bg-[#181A20] border border-[#2B3139] rounded-2xl p-4 space-y-3">
            <div>
              <h3 className="font-display font-bold text-base text-[#EAECEF]">
                {t('Fibonacci Geri Çekilme & Altın Cep', 'Fibonacci Retracement & Golden Pocket')}
              </h3>
              <p className="text-[11px] text-[#848E9C] mt-0.5">
                {t('24s En Düşük:', '24h Low:')}{' '}
                <span className="font-mono text-[#EAECEF]">
                  {formatPrice(pivotData.L, state.currency, state.usdTryRate)}
                </span>{' '}
                · {t('24s En Yüksek:', '24h High:')}{' '}
                <span className="font-mono text-[#EAECEF]">
                  {formatPrice(pivotData.H, state.currency, state.usdTryRate)}
                </span>
              </p>
            </div>

            <div className="space-y-1.5 font-mono tabular-nums text-xs">
              {pivotData.fibs.map((f) => {
                const dist = ((f.price - activePivotInst.priceTry) / activePivotInst.priceTry) * 100;
                return (
                  <div
                    key={f.ratio}
                    className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                      f.highlight
                        ? 'bg-[#FCD535]/10 border-[#FCD535]/40'
                        : 'bg-[#0B0E11] border-[#2B3139]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[#FCD535] font-bold">{f.ratio}</span>
                        <span className="text-[10px] font-sans text-[#B7BDC6]">{f.name}</span>
                      </div>
                      <div className="text-[#EAECEF] font-bold mt-0.5">
                        {formatPrice(f.price, state.currency, state.usdTryRate)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className={dist >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'}>
                        {dist >= 0 ? '+' : ''}
                        {dist.toFixed(2)}%
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          addPriceAlert(
                            activePivotInst.symbol,
                            f.price,
                            f.price >= activePivotInst.priceTry ? 'above' : 'below'
                          )
                        }
                        className="p-1.5 rounded bg-[#1E2329] border border-[#2B3139] hover:border-[#FCD535] text-[#FCD535] cursor-pointer"
                      >
                        <Bell className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: MARKET BREADTH & FEAR/GREED */}
      {subTab === 'breadth' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Fear & Greed Semi-Circle Gauge */}
            <div className="lg:col-span-4 bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 flex flex-col items-center justify-between">
              <div className="w-full flex items-center justify-between">
                <h3 className="font-display font-bold text-base text-[#EAECEF]">
                  {t('Canlı Korku & Açgözlülük', 'Live Fear & Greed Index')}
                </h3>
                <span className="text-[10px] font-mono text-[#848E9C]">
                  {breadthData.total} {t('enstrüman', 'assets')}
                </span>
              </div>

              <svg viewBox="0 0 220 128" className="w-full max-w-[240px] my-2">
                <path
                  d="M 20 110 A 90 90 0 0 1 200 110"
                  fill="none"
                  stroke="#2B3139"
                  strokeWidth="16"
                  strokeLinecap="round"
                />
                <path
                  d="M 20 110 A 90 90 0 0 1 200 110"
                  fill="none"
                  stroke={fgColor}
                  strokeWidth="16"
                  strokeLinecap="round"
                  strokeDasharray={`${(breadthData.fearGreed / 100) * 283} 283`}
                />
                <text
                  x="110"
                  y="92"
                  textAnchor="middle"
                  fill="#EAECEF"
                  fontSize="32"
                  fontWeight="800"
                  fontFamily="monospace"
                >
                  {breadthData.fearGreed}
                </text>
                <text
                  x="110"
                  y="114"
                  textAnchor="middle"
                  fill={fgColor}
                  fontSize="12"
                  fontWeight="700"
                >
                  {fgLabel}
                </text>
              </svg>

              <div className="w-full grid grid-cols-3 gap-2 text-center font-mono tabular-nums text-xs">
                <div className="p-2 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
                  <div className="text-[10px] font-sans text-[#0ECB81]">{t('Yükselen', 'Advancing')}</div>
                  <div className="font-bold text-[#0ECB81] text-sm">{breadthData.adv}</div>
                </div>
                <div className="p-2 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
                  <div className="text-[10px] font-sans text-[#848E9C]">{t('Yatay', 'Flat')}</div>
                  <div className="font-bold text-[#EAECEF] text-sm">{breadthData.flat}</div>
                </div>
                <div className="p-2 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
                  <div className="text-[10px] font-sans text-[#F6465D]">{t('Düşen', 'Declining')}</div>
                  <div className="font-bold text-[#F6465D] text-sm">{breadthData.dec}</div>
                </div>
              </div>
            </div>

            {/* Category Rotation Strength */}
            <div className="lg:col-span-8 bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div>
                <h3 className="font-display font-bold text-base text-[#EAECEF]">
                  {t('Piyasa Rotasyonu & Kategori Güç Endeksi', 'Sector & Market Rotation Strength')}
                </h3>
                <p className="text-xs text-[#848E9C] mt-0.5">
                  {t(
                    '254 canlı varlığın 5 ana varlık sınıfına göre ortalama 24s getirisi ve yükselme oranı.',
                    '24h mean return and advancing breadth across all 5 live asset classes.'
                  )}
                </p>
              </div>

              <div className="space-y-3">
                {breadthData.categoryStats.map((cat) => (
                  <div
                    key={cat.id}
                    className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139] space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#EAECEF]">{cat.label}</span>
                        <span className="text-[10px] font-mono text-[#848E9C]">
                          ({cat.count} {t('varlık', 'assets')})
                        </span>
                      </div>
                      <div className="flex items-center gap-3 font-mono tabular-nums">
                        {cat.leader && (
                          <button
                            type="button"
                            onClick={() => onSelectSymbol(cat.leader!.symbol)}
                            className="text-[11px] text-[#FCD535] hover:underline cursor-pointer"
                          >
                            {t('Lider:', 'Leader:')} {cat.leader.symbol} ({formatPct(cat.leader.change24h)})
                          </button>
                        )}
                        <span
                          className={`font-bold ${
                            cat.avgChange >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                          }`}
                        >
                          {t('Ort.', 'Avg')} {formatPct(cat.avgChange)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 rounded-full bg-[#2B3139] overflow-hidden flex">
                        <div
                          className="h-full bg-[#0ECB81]"
                          style={{ width: `${cat.advPct}%` }}
                        />
                        <div
                          className="h-full bg-[#F6465D]"
                          style={{ width: `${100 - cat.advPct}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-mono text-[#848E9C] w-20 text-right tabular-nums">
                        %{cat.advPct} {t('Alıcılı', 'Bullish')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Top Gainers / Top Losers / Top Volatility */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                title: t('En Çok Yükselenler (24s)', 'Top Gainers (24h)'),
                icon: TrendingUp,
                color: 'text-[#0ECB81]',
                list: breadthData.topGainers,
                metric: (m: MarketInstrument) => formatPct(m.change24h),
              },
              {
                title: t('En Çok Düşenler (24s)', 'Top Losers (24h)'),
                icon: TrendingDown,
                color: 'text-[#F6465D]',
                list: breadthData.topLosers,
                metric: (m: MarketInstrument) => formatPct(m.change24h),
              },
              {
                title: t('En Yüksek Volatilite (Scalp)', 'Highest Volatility (Scalp)'),
                icon: Activity,
                color: 'text-[#FCD535]',
                list: breadthData.topVolatility,
                metric: (m: MarketInstrument) =>
                  `%${(((m.high24h - m.low24h) / Math.max(0.0001, m.priceTry)) * 100).toFixed(2)}`,
              },
            ].map((block) => {
              const Icon = block.icon;
              return (
                <div
                  key={block.title}
                  className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-4 space-y-2.5"
                >
                  <div className="flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${block.color}`} />
                    <h4 className="font-display font-bold text-sm text-[#EAECEF]">
                      {block.title}
                    </h4>
                  </div>
                  <div className="space-y-1.5">
                    {block.list.map((m) => (
                      <button
                        key={m.symbol}
                        type="button"
                        onClick={() => onSelectSymbol(m.symbol)}
                        className="w-full p-2 rounded-xl bg-[#0B0E11] border border-[#2B3139] hover:border-[#FCD535]/60 flex items-center justify-between text-xs cursor-pointer"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <AssetIcon symbol={m.symbol} category={m.category} size="xs" />
                          <div className="text-left min-w-0">
                            <div className="font-bold text-[#EAECEF] truncate">{m.symbol}</div>
                            <div className="text-[10px] text-[#848E9C] truncate">{m.name}</div>
                          </div>
                        </div>
                        <div className="text-right font-mono tabular-nums shrink-0">
                          <div className="text-[#EAECEF] font-bold">
                            {formatPrice(m.priceTry, state.currency, state.usdTryRate)}
                          </div>
                          <div className={`text-[11px] font-bold ${block.color}`}>
                            {block.metric(m)}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-TAB 4: DERIVATIVES FUNDING & LIQUIDATION CLUSTER RADAR */}
      {subTab === 'derivatives' && activeDerivInst && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* Perpetual Funding Rate & Long/Short Sentiment */}
          <div className="xl:col-span-7 bg-[#181A20] border border-[#2B3139] rounded-2xl p-4">
            <div className="mb-3">
              <h3 className="font-display font-bold text-base text-[#EAECEF]">
                {t('Sürekli Vadeli (Perpetual) Fonlama & Long/Short Oranları', 'Perpetual Funding Rates & Long/Short Sentiment')}
              </h3>
              <p className="text-[11px] text-[#848E9C]">
                {t(
                  'Pozitif fonlamada Long tarafı Short tarafına ödeme yapar. Arbitraj ve aşırı kalabalık yön takibi.',
                  'Positive funding means Longs pay Shorts. Track crowded positioning & carry APR.'
                )}
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono tabular-nums">
                <thead>
                  <tr className="text-[10px] text-[#848E9C] border-b border-[#2B3139]">
                    <th className="py-2 text-left">{t('Kontrat', 'Contract')}</th>
                    <th className="py-2 text-right">{t('Fiyat', 'Mark Price')}</th>
                    <th className="py-2 text-right">{t('8s Fonlama', '8h Funding')}</th>
                    <th className="py-2 text-right">{t('Yıllık APR', 'Annual APR')}</th>
                    <th className="py-2 text-center">{t('Long / Short', 'L/S Ratio')}</th>
                    <th className="py-2 text-right">{t('Açık Faiz (OI)', 'Est. OI')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2B3139]/60">
                  {derivativesRows.map((r) => (
                    <tr key={r.inst.symbol} className="hover:bg-[#1E2329]/70">
                      <td className="py-2">
                        <button
                          type="button"
                          onClick={() => onSelectSymbol(r.inst.symbol)}
                          className="font-bold text-[#EAECEF] hover:text-[#FCD535] cursor-pointer"
                        >
                          {r.inst.symbol}USDT
                        </button>
                      </td>
                      <td className="py-2 text-right text-[#EAECEF]">
                        {formatPrice(r.inst.priceTry, state.currency, state.usdTryRate)}
                      </td>
                      <td
                        className={`py-2 text-right font-bold ${
                          r.funding8h >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                        }`}
                      >
                        {r.funding8h >= 0 ? '+' : ''}
                        {r.funding8h.toFixed(4)}%
                      </td>
                      <td className="py-2 text-right text-[#FCD535]">
                        {r.apr >= 0 ? '+' : ''}
                        {r.apr.toFixed(1)}%
                      </td>
                      <td className="py-2 px-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] text-[#0ECB81]">{r.longPct}%</span>
                          <div className="h-1.5 w-16 rounded-full bg-[#2B3139] overflow-hidden flex">
                            <div className="bg-[#0ECB81]" style={{ width: `${r.longPct}%` }} />
                            <div className="bg-[#F6465D]" style={{ width: `${100 - r.longPct}%` }} />
                          </div>
                          <span className="text-[10px] text-[#F6465D]">{100 - r.longPct}%</span>
                        </div>
                      </td>
                      <td className="py-2 text-right text-[#B7BDC6]">
                        {formatMoney(r.oiTry, state.currency, state.usdTryRate, true)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Liquidation Cluster Magnet Radar */}
          <div className="xl:col-span-5 bg-[#181A20] border border-[#2B3139] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-base text-[#EAECEF]">
                  {activeDerivInst.symbol} · {t('Likidasyon Mıknatıs Radarı', 'Liquidation Magnet Radar')}
                </h3>
                <p className="text-[11px] text-[#848E9C]">
                  {t(
                    'Yüksek kaldıraçlı pozisyonların stop/tasfiye kümelenme bölgeleri.',
                    'Estimated stop & forced liquidation clusters across leverage tiers.'
                  )}
                </p>
              </div>
              <span className="font-mono text-xs font-bold text-[#FCD535] tabular-nums">
                {formatPrice(activeDerivInst.priceTry, state.currency, state.usdTryRate)}
              </span>
            </div>

            {/* Short Squeeze Zones (Above) */}
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#F6465D] flex items-center gap-1">
                <ArrowUpRight className="w-3.5 h-3.5" />
                {t('Short Likidasyon Bölgeleri (Üst Likidite)', 'Short Liquidation Clusters (Upside Magnets)')}
              </div>
              {[...liqClusters].reverse().map((c) => (
                <div
                  key={`sq_${c.lev}`}
                  className="p-2.5 rounded-xl bg-[#F6465D]/10 border border-[#F6465D]/30 flex items-center justify-between font-mono tabular-nums text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 rounded bg-[#F6465D] text-white text-[10px] font-bold">
                      {c.lev}x SHORT
                    </span>
                    <span className="font-bold text-[#EAECEF]">
                      {formatPrice(c.shortSqueezePrice, state.currency, state.usdTryRate)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[#0ECB81]">+{c.distPct.toFixed(2)}%</span>
                    <button
                      type="button"
                      onClick={() =>
                        addPriceAlert(activeDerivInst.symbol, c.shortSqueezePrice, 'above')
                      }
                      className="p-1 rounded bg-[#0B0E11] border border-[#2B3139] text-[#FCD535] cursor-pointer"
                    >
                      <Bell className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Live Mark Divider */}
            <div className="py-1.5 px-3 rounded-lg bg-[#0B0E11] border border-[#FCD535]/40 flex items-center justify-between text-xs font-mono">
              <span className="text-[#848E9C]">{t('Anlık İşaret Fiyatı', 'Current Mark Price')}</span>
              <span className="font-bold text-[#FCD535]">
                {formatPrice(activeDerivInst.priceTry, state.currency, state.usdTryRate)}
              </span>
            </div>

            {/* Long Flush Zones (Below) */}
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#0ECB81] flex items-center gap-1">
                <ArrowDownRight className="w-3.5 h-3.5" />
                {t('Long Likidasyon Bölgeleri (Alt Likidite)', 'Long Liquidation Clusters (Downside Magnets)')}
              </div>
              {liqClusters.map((c) => (
                <div
                  key={`lf_${c.lev}`}
                  className="p-2.5 rounded-xl bg-[#0ECB81]/10 border border-[#0ECB81]/30 flex items-center justify-between font-mono tabular-nums text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 rounded bg-[#0ECB81] text-[#0B0E11] text-[10px] font-bold">
                      {c.lev}x LONG
                    </span>
                    <span className="font-bold text-[#EAECEF]">
                      {formatPrice(c.longFlushPrice, state.currency, state.usdTryRate)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[#F6465D]">-{c.distPct.toFixed(2)}%</span>
                    <button
                      type="button"
                      onClick={() =>
                        addPriceAlert(activeDerivInst.symbol, c.longFlushPrice, 'below')
                      }
                      className="p-1 rounded bg-[#0B0E11] border border-[#2B3139] text-[#FCD535] cursor-pointer"
                    >
                      <Bell className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 5: PORTFOLIO MACRO STRESS-TEST SIMULATOR */}
      {subTab === 'stress' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* Scenario Presets & Category Shock Sliders */}
          <div className="xl:col-span-5 bg-[#181A20] border border-[#2B3139] rounded-2xl p-4 space-y-4">
            <div>
              <h3 className="font-display font-bold text-base text-[#EAECEF]">
                {t('Makro Şok & Siyah Kuğu Senaryoları', 'Macro Shock & Black-Swan Scenarios')}
              </h3>
              <p className="text-[11px] text-[#848E9C] mt-0.5">
                {t(
                  'Mevcut gerçek spot varlıklarına ve açık kaldıraçlı pozisyonlarına anında uygulanır (bakiyeni değiştirmez).',
                  'Simulated directly on your actual live holdings and leveraged positions (read-only).'
                )}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                {
                  name: t('2020 COVID Çöküşü', '2020 COVID Crash'),
                  vals: { crypto: -45, bist: -25, global: -32, commodity: -10, fund: -12 },
                },
                {
                  name: t('Kripto Kışı (-%55)', 'Crypto Winter (-55%)'),
                  vals: { crypto: -55, bist: -5, global: -12, commodity: 8, fund: -2 },
                },
                {
                  name: t('Kur Atağı (+%25)', 'FX Spike (+25%)'),
                  vals: { crypto: 18, bist: 10, global: 25, commodity: 25, fund: 8 },
                },
                {
                  name: t('Altın & Emtia Rallisi', 'Gold & Commodity Rally'),
                  vals: { crypto: 8, bist: -4, global: -6, commodity: 28, fund: 6 },
                },
                {
                  name: t('Faiz İndirimi Boğası', 'Rate-Cut Bull Run'),
                  vals: { crypto: 35, bist: 22, global: 18, commodity: 8, fund: 10 },
                },
                {
                  name: t('Sıfırla (%0)', 'Reset (0%)'),
                  vals: { crypto: 0, bist: 0, global: 0, commodity: 0, fund: 0 },
                },
              ].map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => setShocks(preset.vals)}
                  className="px-3 py-2 rounded-xl bg-[#0B0E11] border border-[#2B3139] hover:border-[#FCD535] text-xs font-bold text-[#EAECEF] text-left cursor-pointer"
                >
                  {preset.name}
                </button>
              ))}
            </div>

            <div className="space-y-3 pt-2 border-t border-[#2B3139]">
              {(
                [
                  { id: 'crypto', label: t('Kripto Varlıklar', 'Crypto Assets') },
                  { id: 'bist', label: t('BIST Hisseleri', 'BIST Equities') },
                  { id: 'global', label: t('Global Hisseler', 'Global Equities') },
                  { id: 'commodity', label: t('Emtia & Döviz', 'Commodities & FX') },
                  { id: 'fund', label: t('Fon & ETF', 'Funds & ETFs') },
                ] as { id: MarketCategory; label: string }[]
              ).map((cat) => (
                <div key={cat.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#EAECEF] font-semibold">{cat.label}</span>
                    <span
                      className={`font-mono font-bold tabular-nums ${
                        shocks[cat.id] > 0
                          ? 'text-[#0ECB81]'
                          : shocks[cat.id] < 0
                            ? 'text-[#F6465D]'
                            : 'text-[#848E9C]'
                      }`}
                    >
                      {shocks[cat.id] > 0 ? '+' : ''}
                      {shocks[cat.id]}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-60}
                    max={60}
                    step={1}
                    value={shocks[cat.id]}
                    onChange={(e) =>
                      setShocks((prev) => ({ ...prev, [cat.id]: Number(e.target.value) }))
                    }
                    className="w-full accent-[#FCD535] cursor-pointer"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Stress-Test Impact Dashboard */}
          <div className="xl:col-span-7 bg-[#181A20] border border-[#2B3139] rounded-2xl p-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono tabular-nums">
              <div className="p-3.5 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
                <div className="text-[10px] font-sans text-[#848E9C] uppercase">
                  {t('Mevcut Net Servet', 'Current Net Worth')}
                </div>
                <div className="text-lg font-bold text-[#EAECEF] mt-1">
                  {formatMoney(netWorthTry, state.currency, state.usdTryRate, true)}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
                <div className="text-[10px] font-sans text-[#848E9C] uppercase">
                  {t('Senaryo Sonrası Servet', 'Stressed Net Worth')}
                </div>
                <div
                  className={`text-lg font-bold mt-1 ${
                    stressReport.totalDelta >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                  }`}
                >
                  {formatMoney(stressReport.stressedNetWorth, state.currency, state.usdTryRate, true)}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
                <div className="text-[10px] font-sans text-[#848E9C] uppercase">
                  {t('Tahmini K/Z Etkisi', 'Projected PnL Impact')}
                </div>
                <div
                  className={`text-lg font-bold mt-1 ${
                    stressReport.totalDelta >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                  }`}
                >
                  {stressReport.totalDelta >= 0 ? '+' : ''}
                  {formatMoney(stressReport.totalDelta, state.currency, state.usdTryRate, true)} (
                  {stressReport.netWorthPctDelta >= 0 ? '+' : ''}
                  {stressReport.netWorthPctDelta.toFixed(1)}%)
                </div>
              </div>
            </div>

            {stressReport.liquidatedCount > 0 && (
              <div className="p-3 rounded-xl bg-[#F6465D]/15 border border-[#F6465D]/40 flex items-center gap-2.5 text-xs text-[#F6465D]">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span className="font-semibold">
                  {t(
                    `DİKKAT: Bu senaryoda ${stressReport.liquidatedCount} adet açık kaldıraçlı pozisyonun ZORUNLU LİKİDASYONA uğrar! Stop-Loss veya ek teminat düşün.`,
                    `WARNING: ${stressReport.liquidatedCount} open leveraged position(s) would be LIQUIDATED under this shock!`
                  )}
                </span>
              </div>
            )}

            {/* Open Leveraged Positions Impact */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#EAECEF]">
                {t('Açık Vadeli Pozisyon Etkisi', 'Open Leveraged Positions Impact')} (
                {stressReport.posDetails.length})
              </div>
              {stressReport.posDetails.length === 0 ? (
                <div className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139] text-xs text-[#848E9C]">
                  {t(
                    'Şu an açık kaldıraçlı pozisyonun yok. Vadeli işlem açtığında likidasyon riski burada canlı test edilir.',
                    'No open leveraged positions right now. Open a position to stress-test liquidation risk.'
                  )}
                </div>
              ) : (
                <div className="space-y-1.5">
                  {stressReport.posDetails.map((d) => (
                    <div
                      key={d.pos.id}
                      className={`p-2.5 rounded-xl border flex items-center justify-between text-xs font-mono tabular-nums ${
                        d.isLiq
                          ? 'bg-[#F6465D]/12 border-[#F6465D]/40'
                          : 'bg-[#0B0E11] border-[#2B3139]'
                      }`}
                    >
                      <div>
                        <span className="font-bold text-[#EAECEF]">
                          {d.pos.symbol} {d.pos.leverage}x {d.pos.side}
                        </span>
                        <span className="text-[10px] text-[#848E9C] ml-2">
                          ({d.shockPct >= 0 ? '+' : ''}
                          {d.shockPct}%)
                        </span>
                      </div>
                      <div className="text-right">
                        {d.isLiq ? (
                          <span className="text-[#F6465D] font-bold">
                            {t('LİKİDASYON', 'LIQUIDATED')} (
                            {formatMoney(d.delta, state.currency, state.usdTryRate, true)})
                          </span>
                        ) : (
                          <span className={d.delta >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'}>
                            {d.delta >= 0 ? '+' : ''}
                            {formatMoney(d.delta, state.currency, state.usdTryRate, true)}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Spot Holdings Impact */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#EAECEF]">
                {t('Spot Portföy Etkisi', 'Spot Holdings Impact')} ({stressReport.spotDetails.length})
              </div>
              {stressReport.spotDetails.length === 0 ? (
                <div className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139] text-xs text-[#848E9C]">
                  {t('Spot portföyünde henüz varlık bulunmuyor.', 'No spot holdings yet.')}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[180px] overflow-y-auto">
                  {stressReport.spotDetails.map((s) => (
                    <div
                      key={s.symbol}
                      className="p-2.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] flex items-center justify-between text-xs font-mono tabular-nums"
                    >
                      <span className="font-bold text-[#EAECEF]">{s.symbol}</span>
                      <span className={s.delta >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'}>
                        {s.delta >= 0 ? '+' : ''}
                        {formatMoney(s.delta, state.currency, state.usdTryRate, true)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 6: DCA / COMPOUND, KELLY CRITERION & AVERAGE-DOWN */}
      {subTab === 'calculators' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* DCA & Compound Wealth Simulator */}
          <div className="xl:col-span-6 bg-[#181A20] border border-[#2B3139] rounded-2xl p-4 space-y-4">
            <div>
              <h3 className="font-display font-bold text-base text-[#EAECEF]">
                {t('DCA & Bileşik Getiri Projeksiyonu', 'DCA & Compound Wealth Simulator')}
              </h3>
              <p className="text-[11px] text-[#848E9C]">
                {t('Düzenli aylık alım (DCA) ve bileşik getiri eğrisi.', 'Dollar-Cost Averaging & compound growth trajectory.')}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <label className="space-y-1">
                <span className="text-[10px] text-[#848E9C]">{t('Başlangıç (₺)', 'Initial (₺)')}</span>
                <input
                  type="number"
                  value={dcaInitial}
                  onChange={(e) => setDcaInitial(Math.max(0, Number(e.target.value)))}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B0E11] border border-[#2B3139] font-mono text-[#EAECEF]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] text-[#848E9C]">{t('Aylık Ekleme (₺)', 'Monthly (₺)')}</span>
                <input
                  type="number"
                  value={dcaMonthly}
                  onChange={(e) => setDcaMonthly(Math.max(0, Number(e.target.value)))}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B0E11] border border-[#2B3139] font-mono text-[#EAECEF]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] text-[#848E9C]">{t('Aylık Getiri %', 'Monthly %')}</span>
                <input
                  type="number"
                  step="0.5"
                  value={dcaMonthlyReturnPct}
                  onChange={(e) => setDcaMonthlyReturnPct(Math.max(-20, Math.min(40, Number(e.target.value))))}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B0E11] border border-[#2B3139] font-mono text-[#EAECEF]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] text-[#848E9C]">{t('Süre (Ay)', 'Months')}</span>
                <input
                  type="number"
                  min={3}
                  max={120}
                  value={dcaMonths}
                  onChange={(e) => setDcaMonths(Math.max(3, Math.min(120, Number(e.target.value))))}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B0E11] border border-[#2B3139] font-mono text-[#EAECEF]"
                />
              </label>
            </div>

            {/* SVG Projection Chart */}
            <div className="p-2.5 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
              {(() => {
                const W = 420;
                const H = 160;
                const maxV = Math.max(1, ...dcaProjection.points.map((p) => p.value));
                const toX = (m: number) => 12 + (m / Math.max(1, dcaMonths)) * (W - 24);
                const toY = (v: number) => H - 16 - (v / maxV) * (H - 30);
                const valPath = dcaProjection.points
                  .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.month).toFixed(1)} ${toY(p.value).toFixed(1)}`)
                  .join(' ');
                const invPath = dcaProjection.points
                  .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.month).toFixed(1)} ${toY(p.invested).toFixed(1)}`)
                  .join(' ');
                const areaPath = `${valPath} L ${toX(dcaMonths).toFixed(1)} ${H - 16} L 12 ${H - 16} Z`;
                return (
                  <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-[160px]">
                    <path d={areaPath} fill="rgba(14,203,129,0.16)" />
                    <path d={invPath} fill="none" stroke="#848E9C" strokeDasharray="4 3" strokeWidth="1.5" />
                    <path d={valPath} fill="none" stroke="#0ECB81" strokeWidth="2.2" />
                    <text x="14" y="14" fill="#0ECB81" fontSize="10" fontWeight="bold">
                      {t('Bileşik Değer', 'Compounded')}
                    </text>
                    <text x="120" y="14" fill="#848E9C" fontSize="10">
                      --- {t('Toplam Anapara', 'Principal')}
                    </text>
                  </svg>
                );
              })()}
            </div>

            <div className="grid grid-cols-3 gap-2 font-mono tabular-nums text-xs">
              <div className="p-2.5 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
                <div className="text-[10px] font-sans text-[#848E9C]">{t('Toplam Anapara', 'Invested')}</div>
                <div className="font-bold text-[#EAECEF] mt-0.5">
                  {formatMoney(dcaProjection.finalInvested, state.currency, state.usdTryRate, true)}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
                <div className="text-[10px] font-sans text-[#0ECB81]">{t('Net Bileşik Kâr', 'Compound Gain')}</div>
                <div className="font-bold text-[#0ECB81] mt-0.5">
                  +{formatMoney(dcaProjection.profit, state.currency, state.usdTryRate, true)}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
                <div className="text-[10px] font-sans text-[#FCD535]">{t('Final Servet', 'Final Equity')}</div>
                <div className="font-bold text-[#FCD535] mt-0.5">
                  {formatMoney(dcaProjection.finalValue, state.currency, state.usdTryRate, true)} ({dcaProjection.multiple.toFixed(2)}x)
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Kelly Criterion + Average Down & Drawdown Recovery */}
          <div className="xl:col-span-6 space-y-4">
            {/* Kelly Criterion Optimal Sizing */}
            <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-base text-[#EAECEF]">
                  {t('Kelly Kriteri Optimal Risk Boyutlandırıcı', 'Kelly Criterion Optimal Risk Sizer')}
                </h3>
                <Zap className="w-4 h-4 text-[#FCD535]" />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="text-[#848E9C]">{t('Kazanma Oranı (%)', 'Win Rate (%)')}: <strong className="text-[#EAECEF] font-mono">%{kellyWinRate}</strong></span>
                  <input
                    type="range"
                    min={20}
                    max={85}
                    value={kellyWinRate}
                    onChange={(e) => setKellyWinRate(Number(e.target.value))}
                    className="w-full accent-[#0ECB81]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[#848E9C]">{t('Ödül / Risk (R:R)', 'Reward / Risk (R:R)')}: <strong className="text-[#EAECEF] font-mono">1:{kellyRR.toFixed(1)}</strong></span>
                  <input
                    type="range"
                    min={0.5}
                    max={5}
                    step={0.1}
                    value={kellyRR}
                    onChange={(e) => setKellyRR(Number(e.target.value))}
                    className="w-full accent-[#FCD535]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-2 font-mono tabular-nums text-xs">
                <div className="p-2.5 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
                  <div className="text-[10px] font-sans text-[#848E9C]">{t('Tam Kelly (Agresif)', 'Full Kelly')}</div>
                  <div className="text-sm font-bold text-[#F6465D] mt-0.5">
                    %{kellyMetrics.fullPct.toFixed(1)}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-[#0B0E11] border border-[#FCD535]/40">
                  <div className="text-[10px] font-sans text-[#FCD535]">{t('Yarım Kelly (Kurumsal)', 'Half Kelly (Pro)')}</div>
                  <div className="text-sm font-bold text-[#FCD535] mt-0.5">
                    %{kellyMetrics.halfPct.toFixed(1)}
                  </div>
                  <div className="text-[10px] text-[#848E9C]">
                    {formatMoney(kellyMetrics.halfRiskTry, state.currency, state.usdTryRate, true)}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
                  <div className="text-[10px] font-sans text-[#0ECB81]">{t('Çeyrek Kelly (Güvenli)', 'Quarter Kelly')}</div>
                  <div className="text-sm font-bold text-[#0ECB81] mt-0.5">
                    %{kellyMetrics.quarterPct.toFixed(1)}
                  </div>
                  <div className="text-[10px] text-[#848E9C]">
                    {formatMoney(kellyMetrics.quarterRiskTry, state.currency, state.usdTryRate, true)}
                  </div>
                </div>
              </div>
              <div className="text-[11px] font-mono text-[#B7BDC6]">
                {t('İşlem Başı Beklenen Değer (Expectancy):', 'Expectancy per Trade:')}{' '}
                <span className={kellyMetrics.expectancyR >= 0 ? 'text-[#0ECB81] font-bold' : 'text-[#F6465D] font-bold'}>
                  {kellyMetrics.expectancyR >= 0 ? '+' : ''}
                  {kellyMetrics.expectancyR.toFixed(2)}R
                </span>
              </div>
            </div>

            {/* Average-Down Cost Basis & Drawdown Recovery */}
            <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-4 space-y-3">
              <h3 className="font-display font-bold text-base text-[#EAECEF]">
                {t('Maliyet Düşürme (Average-Down) & Drawdown Telafisi', 'Average-Down Basis & Drawdown Recovery')}
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                <label className="space-y-1">
                  <span className="text-[10px] font-sans text-[#848E9C]">{t('1. Giriş Fiyatı', 'Entry 1 Price')}</span>
                  <input
                    type="number"
                    value={avgEntry1Price}
                    onChange={(e) => setAvgEntry1Price(Math.max(0.01, Number(e.target.value)))}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#0B0E11] border border-[#2B3139] text-[#EAECEF]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] font-sans text-[#848E9C]">{t('1. Tutar (₺)', 'Entry 1 Size')}</span>
                  <input
                    type="number"
                    value={avgEntry1Amount}
                    onChange={(e) => setAvgEntry1Amount(Math.max(0, Number(e.target.value)))}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#0B0E11] border border-[#2B3139] text-[#EAECEF]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] font-sans text-[#848E9C]">{t('2. Ekleme Fiyatı', 'Entry 2 Price')}</span>
                  <input
                    type="number"
                    value={avgEntry2Price}
                    onChange={(e) => setAvgEntry2Price(Math.max(0.01, Number(e.target.value)))}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#0B0E11] border border-[#2B3139] text-[#EAECEF]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] font-sans text-[#848E9C]">{t('2. Ekleme (₺)', 'Entry 2 Size')}</span>
                  <input
                    type="number"
                    value={avgEntry2Amount}
                    onChange={(e) => setAvgEntry2Amount(Math.max(0, Number(e.target.value)))}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#0B0E11] border border-[#2B3139] text-[#EAECEF]"
                  />
                </label>
              </div>

              <div className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139] flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums">
                <div>
                  <span className="text-[#848E9C] font-sans">{t('Yeni Ağırlıklı Ortalama:', 'New Weighted Avg:')} </span>
                  <strong className="text-[#FCD535] text-sm">{avgDownMetrics.newAvg.toFixed(2)}</strong>
                </div>
                <div>
                  <span className="text-[#848E9C] font-sans">{t('Başabaşa Uzaklık:', 'To Breakeven:')} </span>
                  <strong className="text-[#0ECB81]">
                    {avgDownMetrics.distFromEntry2 >= 0 ? '+' : ''}
                    {avgDownMetrics.distFromEntry2.toFixed(2)}%
                  </strong>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-1.5 text-center font-mono tabular-nums text-[10px]">
                {[10, 20, 35, 50, 75].map((dd) => {
                  const rec = (1 / (1 - dd / 100) - 1) * 100;
                  return (
                    <div key={dd} className="p-1.5 rounded-lg bg-[#0B0E11] border border-[#2B3139]">
                      <div className="text-[#F6465D] font-bold">-{dd}%</div>
                      <div className="text-[#0ECB81] font-bold mt-0.5">+{rec.toFixed(0)}%</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
