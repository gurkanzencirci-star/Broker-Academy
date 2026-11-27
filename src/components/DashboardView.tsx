import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Bell,
  Building2,
  Calculator,
  CandlestickChart,
  Coins,
  Crown,
  Gamepad2,
  Gift,
  GraduationCap,
  Lock,
  Radio,
  Search,
  Share2,
  ShieldCheck,
  Star,
  TrendingDown,
  TrendingUp,
  Wallet,
  Zap,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { HoldingSubTab, MarketCategory, MarketInstrument, NavSection, TradeSubTab } from '../types';
import { formatInstrumentPrice, formatMoney, formatPct } from '../utils/formatters';
import { AcademySubTab } from './AcademyHubView';
import { AssetAllocationPieCard } from './AssetAllocationPieCard';
import { AssetIcon } from './AssetIcon';
import { D3EquityCurve, D3Sparkline } from './D3Sparkline';
import { FinancialNewsFeed } from './FinancialNewsFeed';
import { GameSubTab } from './GameArenaView';
import { LiveGlobalMarquee } from './LiveGlobalMarquee';
import { LiveMarketChat } from './LiveMarketChat';
import { MarketHeatmapPanel } from './MarketHeatmapPanel';
import { MarketSentimentGaugeCard } from './MarketSentimentGaugeCard';
import { triggerPaywallModal } from './MonetizationAndAds';
import { PortfolioHeatmapCard } from './PortfolioHeatmapCard';
import { PortfolioReportCardModal } from './PortfolioReportCardModal';
import { PriceAlertsCenter } from './PriceAlertsCenter';
import { ProRiskCalculatorModal } from './ProRiskCalculatorModal';
import { WorldEconomicAgendaPanel } from './WorldEconomicAgendaPanel';

interface DashboardViewProps {
  engine: GameEngine;
  onNavigate: (
    section: NavSection,
    opts?: {
      symbol?: string;
      tradeTab?: TradeSubTab;
      holdingTab?: HoldingSubTab;
      academyTab?: AcademySubTab;
      gameTab?: GameSubTab;
    }
  ) => void;
}

type WatchlistTab = 'popular' | MarketCategory | 'favorites';
type MarketSort = 'default' | 'gainers' | 'losers';
type SummaryFilter = 'benchmarks' | 'gainers' | 'losers';
type ActionConsoleTab = 'order' | 'positions' | 'alerts' | 'whales';
type HubDeckTab = 'markets' | 'portfolio' | 'agenda' | 'heatmap' | 'news';

const QUICK_SYMBOLS = ['BTC', 'ETH', 'SOL', 'THYAO', 'GAUTRY', 'NVDA'] as const;

interface CompactMoverCardProps {
  inst: MarketInstrument;
  subtitle: string;
  currency: 'TRY' | 'USD';
  usdTryRate: number;
  onOpenChart: (symbol: string) => void;
  onLoadTicket: (symbol: string) => void;
  tradeLabel: string;
}

const CompactMoverCard: React.FC<CompactMoverCardProps> = ({
  inst,
  subtitle,
  currency,
  usdTryRate,
  onOpenChart,
  onLoadTicket,
  tradeLabel,
}) => {
  const [hoveredPrice, setHoveredPrice] = useState<number | null>(null);
  const up = inst.change24h >= 0;

  const sparkData = useMemo(() => {
    const base =
      inst.sparkline && inst.sparkline.length >= 2 ? inst.sparkline : [inst.priceTry, inst.priceTry];
    return [...base.slice(-21), inst.priceTry];
  }, [inst.sparkline, inst.priceTry]);

  const displayedPriceTry = hoveredPrice ?? inst.priceTry;

  return (
    <div
      onClick={() => onOpenChart(inst.symbol)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenChart(inst.symbol);
        }
      }}
      className="group relative rounded-xl bg-[#0B1019] hover:bg-[#111826] border border-white/[0.07] hover:border-[#F5D37A]/35 p-3.5 flex flex-col justify-between gap-2 transition-all duration-200 cursor-pointer overflow-hidden"
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] opacity-65 group-hover:opacity-100 transition-opacity"
        style={{
          background: up
            ? 'linear-gradient(90deg, rgba(14,203,129,0.75) 0%, transparent 80%)'
            : 'linear-gradient(90deg, rgba(246,70,93,0.75) 0%, transparent 80%)',
        }}
      />

      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <AssetIcon symbol={inst.symbol} category={inst.category} size="sm" />
          <div className="min-w-0">
            <div className="font-mono font-bold text-xs text-white group-hover:text-[#F5D37A] transition-colors truncate">
              {inst.symbol}
            </div>
            <div className="text-[10.5px] text-[#7D8899] truncate">{subtitle}</div>
          </div>
        </div>

        <div
          className={`inline-flex items-center gap-0.5 font-mono text-[11px] font-bold tabular-nums shrink-0 ${
            up ? 'text-[#0ECB81]' : 'text-[#F6465D]'
          }`}
        >
          {up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          <span>{formatPct(inst.change24h)}</span>
        </div>
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <div className="font-mono font-extrabold text-base text-white tabular-nums tracking-tight truncate">
          {formatInstrumentPrice(displayedPriceTry, inst, currency, usdTryRate)}
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onLoadTicket(inst.symbol);
          }}
          className="text-[10.5px] font-semibold text-[#8D98A9] hover:text-[#F5D37A] transition-colors cursor-pointer shrink-0"
        >
          {tradeLabel} →
        </button>
      </div>

      <div className="w-full h-10" onClick={(e) => e.stopPropagation()}>
        <D3Sparkline
          values={sparkData}
          positive={up}
          width={210}
          height={40}
          interactive
          showBaseline
          className="w-full h-full cursor-crosshair"
          onHoverValue={(val) => setHoveredPrice(val)}
        />
      </div>
    </div>
  );
};

export const DashboardView: React.FC<DashboardViewProps> = ({ engine, onNavigate }) => {
  const {
    state,
    markets,
    marketMap,
    liveWhaleTrades,
    spotPortfolioValueTry,
    leveragedMetrics,
    empireValueTry,
    dailyPassiveIncomeTry,
    netWorthTry,
    levelInfo,
    currentOffice,
    hasPaidMembership,
    buySpot,
    openLeveragedPosition,
    closeLeveragedPosition,
    toggleWatchlist,
    claimDailyCheckIn,
  } = engine;

  const { t, maskMoney } = useAppSettings();
  const isProModeActive = hasPaidMembership && state.appMode === 'pro';

  const [summaryFilter, setSummaryFilter] = useState<SummaryFilter>('benchmarks');
  const [watchlistTab, setWatchlistTab] = useState<WatchlistTab>('popular');
  const [marketSort, setMarketSort] = useState<MarketSort>('default');
  const [searchQuery, setSearchQuery] = useState('');
  const [consoleTab, setConsoleTab] = useState<ActionConsoleTab>('order');
  const [hubTab, setHubTab] = useState<HubDeckTab>('markets');
  const [hoveredEquity, setHoveredEquity] = useState<number | null>(null);
  const [riskCalcOpen, setRiskCalcOpen] = useState(false);
  const [reportCardOpen, setReportCardOpen] = useState(false);

  // Instant Quick-Trade Ticket State
  const [quickSym, setQuickSym] = useState<string>('BTC');
  const [quickMode, setQuickMode] = useState<'spot' | 'leverage'>('spot');
  const [quickAmountTry, setQuickAmountTry] = useState<number>(() =>
    Math.max(1_000, Math.round(Math.min(25_000, state.cashTry * 0.25) / 100) * 100)
  );
  const [quickLev, setQuickLev] = useState<number>(10);

  const effectiveQuickMode: 'spot' | 'leverage' = isProModeActive ? quickMode : 'spot';
  const quickInst = marketMap[quickSym] ?? markets[0];
  const canCheckIn = Date.now() - state.lastDailyCheckIn >= 60_000 * 60 * 12;

  const marketBreadth = useMemo(() => {
    let advancers = 0;
    let decliners = 0;
    for (const m of markets) {
      if (m.change24h >= 0) advancers += 1;
      else decliners += 1;
    }
    return { advancers, decliners };
  }, [markets]);

  const quickSummaryItems = useMemo(() => {
    if (summaryFilter === 'gainers') {
      return [...markets]
        .sort((a, b) => b.change24h - a.change24h)
        .slice(0, 4)
        .map((inst) => ({ inst, subtitle: inst.name }));
    }
    if (summaryFilter === 'losers') {
      return [...markets]
        .sort((a, b) => a.change24h - b.change24h)
        .slice(0, 4)
        .map((inst) => ({ inst, subtitle: inst.name }));
    }
    const specs = [
      { sym: 'BTC', subTr: 'Kripto Lideri', subEn: 'Crypto Benchmark' },
      { sym: 'BIST100', subTr: 'Borsa İstanbul', subEn: 'BIST 100 Index' },
      { sym: 'GAUTRY', subTr: 'Gram Altın (₺)', subEn: 'Gold Gram (TRY)' },
      { sym: 'USDTRY', subTr: 'Döviz Kuru', subEn: 'FX Reference' },
    ];
    const resolved = specs
      .map((s) => {
        const inst = marketMap[s.sym];
        return inst ? { inst, subtitle: t(s.subTr, s.subEn) } : null;
      })
      .filter((x): x is { inst: MarketInstrument; subtitle: string } => Boolean(x));

    if (resolved.length < 4) {
      const seen = new Set(resolved.map((r) => r.inst.symbol));
      for (const m of markets) {
        if (!seen.has(m.symbol)) {
          resolved.push({ inst: m, subtitle: m.name });
          if (resolved.length === 4) break;
        }
      }
    }
    return resolved;
  }, [markets, marketMap, summaryFilter, t]);

  const equityStats = useMemo(() => {
    const pts = state.netWorthHistory;
    const rawVals = pts.length >= 2 ? pts.map((p) => p.netWorthTry) : [netWorthTry, netWorthTry];
    const series = [...rawVals.slice(-24), netWorthTry];
    const first = series[0] || 1;
    const deltaPct = ((netWorthTry - first) / first) * 100;
    return {
      series,
      first,
      deltaPct,
      pointCount: Math.min(24, Math.max(1, pts.length)),
    };
  }, [state.netWorthHistory, netWorthTry]);

  const visibleMarkets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let baseList = markets;

    if (q) {
      baseList = markets.filter(
        (m) =>
          m.symbol.toLowerCase().includes(q) ||
          m.name.toLowerCase().includes(q) ||
          m.sector.toLowerCase().includes(q)
      );
    } else if (watchlistTab === 'favorites') {
      baseList = state.watchlist
        .map((s) => marketMap[s])
        .filter((x): x is NonNullable<typeof x> => Boolean(x));
    } else if (watchlistTab === 'popular') {
      const picks = ['BTC', 'ETH', 'SOL', 'THYAO', 'ASELS', 'NVDA', 'GAUTRY', 'USDTRY'];
      baseList = picks
        .map((s) => marketMap[s])
        .filter((x): x is NonNullable<typeof x> => Boolean(x));
    } else {
      baseList = markets.filter((m) => m.category === watchlistTab);
    }

    if (marketSort === 'gainers') {
      baseList = [...baseList].sort((a, b) => b.change24h - a.change24h);
    } else if (marketSort === 'losers') {
      baseList = [...baseList].sort((a, b) => a.change24h - b.change24h);
    }

    return baseList.slice(0, 6);
  }, [markets, marketMap, watchlistTab, marketSort, searchQuery, state.watchlist]);

  const handleSelectQuickMode = (target: 'spot' | 'leverage') => {
    if (target === 'leverage' && !isProModeActive) {
      triggerPaywallModal('pro_mode');
      return;
    }
    setQuickMode(target);
  };

  const applyCashPct = (pct: number) => {
    const raw = Math.floor((state.cashTry * pct) / 100) * 100;
    setQuickAmountTry(Math.max(500, raw));
  };

  const handleQuickExecute = (side: 'LONG' | 'SHORT' | 'SPOT_BUY') => {
    if (!quickInst) return;
    if (side !== 'SPOT_BUY' && !isProModeActive) {
      triggerPaywallModal('pro_mode');
      return;
    }
    const amt = Math.min(state.cashTry * 0.98, quickAmountTry);
    if (amt < 100) return;
    if (side === 'SPOT_BUY') {
      buySpot(quickInst.symbol, amt);
      return;
    }
    const maxAllowedLev = Math.max(
      quickInst.maxLeverage,
      state.adminConfig?.maxLeverageOverride ?? 125
    );
    openLeveragedPosition({
      symbol: quickInst.symbol,
      side,
      leverage: Math.min(quickLev, maxAllowedLev),
      marginMode: 'isolated',
      marginTry: amt,
    });
  };

  const marketPortfolioTry =
    spotPortfolioValueTry + leveragedMetrics.totalMargin + leveragedMetrics.totalUnrealizedPnl;
  const isUp = equityStats.deltaPct >= 0;

  const allocTotal = Math.max(
    1,
    Math.max(0, state.cashTry) + Math.max(0, marketPortfolioTry) + Math.max(0, empireValueTry)
  );
  const cashAllocPct = Math.round((Math.max(0, state.cashTry) / allocTotal) * 100);
  const marketAllocPct = Math.round((Math.max(0, marketPortfolioTry) / allocTotal) * 100);
  const holdingAllocPct = Math.max(0, 100 - cashAllocPct - marketAllocPct);

  const creditGrade =
    state.creditScore >= 850
      ? 'AAA'
      : state.creditScore >= 750
      ? 'AA'
      : state.creditScore >= 650
      ? 'A'
      : state.creditScore >= 550
      ? 'BBB'
      : 'BB';

  const quickNotionalTry =
    effectiveQuickMode === 'leverage' ? quickAmountTry * quickLev : quickAmountTry;
  const quickEstQty =
    quickInst && quickInst.priceTry > 0 ? quickNotionalTry / quickInst.priceTry : 0;

  const displayedNetWorth = hoveredEquity ?? netWorthTry;
  const xpProgressPct = Math.max(4, Math.min(100, Math.round(levelInfo.progressPct ?? 0)));

  // 6 High-Impact Visual Quick-Access Banner Cards ("Hızlı Erişim Kartları")
  const QUICK_ACCESS_BANNERS = [
    {
      id: 'qa_trade',
      titleTr: 'Borsa & 125x Vadeli',
      titleEn: 'Exchange & 125x',
      subtitleTr: 'Spot · Vadeli · Scalp',
      subtitleEn: 'Spot · Futures · Scalp',
      metric:
        state.positions.length > 0
          ? `${state.positions.length} ${t('Açık Pozisyon', 'Open Pos')}`
          : `${markets.length} ${t('Parite', 'Pairs')}`,
      accent: '#0ECB81',
      image: APP_IMAGES.propFundDesk,
      icon: CandlestickChart,
      onClick: () => onNavigate('trade', { tradeTab: 'terminal' }),
    },
    {
      id: 'qa_brokerage',
      titleTr: 'Aracı Kurum HQ',
      titleEn: 'Brokerage HQ',
      subtitleTr: 'Listeleme · Ekip · SPK',
      subtitleEn: 'Listings · Team · Audit',
      metric: state.zncFinance?.established
        ? `Lisans Sv.${state.zncFinance.licenseTier}`
        : t('Kurumu Kur', 'Launch HQ'),
      accent: '#F5D37A',
      image: APP_IMAGES.zncHqSkyline,
      icon: ShieldCheck,
      onClick: () => onNavigate('brokerage'),
    },
    {
      id: 'qa_holding',
      titleTr: 'Holding & 3D Şehir',
      titleEn: 'Holding & 3D City',
      subtitleTr: 'İştirakler · Halka Arz',
      subtitleEn: 'Subsidiaries · IPO',
      metric: `${state.employees.length} ${t('Ekip', 'Staff')} · ${creditGrade}`,
      accent: '#38BDF8',
      image: APP_IMAGES.empireCity3d,
      icon: Building2,
      onClick: () => onNavigate('holding', { holdingTab: 'overview' }),
    },
    {
      id: 'qa_arena',
      titleTr: 'Oyun Arenası',
      titleEn: 'Game Arena',
      subtitleTr: '60FPS · Boss · 5x5',
      subtitleEn: '60FPS · Boss · Mines',
      metric: `${state.arenaWins}W / ${state.arenaLosses}L`,
      accent: '#F6465D',
      image: APP_IMAGES.duelArena,
      icon: Gamepad2,
      onClick: () => onNavigate('game', { gameTab: 'rush' }),
    },
    {
      id: 'qa_academy',
      titleTr: 'Akademi & Sertifika',
      titleEn: 'Academy & Cert',
      subtitleTr: 'Ders Yolu · 16 Formasyon',
      subtitleEn: 'Roadmap · 16 Patterns',
      metric: `${state.completedModules.length} ${t('Ders Bitti', 'Completed')}`,
      accent: '#A855F7',
      image: APP_IMAGES.academyStudio,
      icon: GraduationCap,
      onClick: () => onNavigate('academy', { academyTab: 'learn' }),
    },
    {
      id: 'qa_wealth',
      titleTr: 'Gelir & Şehirler',
      titleEn: 'Wealth & Cities',
      subtitleTr: '6 Metropol · Pasif Akış',
      subtitleEn: '6 Cities · Passive Yield',
      metric: `+${formatMoney(dailyPassiveIncomeTry, state.currency, state.usdTryRate, true)}/${t('g', 'd')}`,
      accent: '#F59E0B',
      image: APP_IMAGES.tycoonSkyline,
      icon: Coins,
      onClick: () => onNavigate('wealth'),
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-5 animate-page-enter">
      {/* 0. SLIM LIVE MARKET & BREAKING NEWS MARQUEE */}
      <LiveGlobalMarquee engine={engine} onNavigate={onNavigate} />

      {/* =====================================================================
          1. ABOVE-THE-FOLD EXECUTIVE HERO SPLIT (8-Col Portfolio Banner + 4-Col Trade Desk)
          ===================================================================== */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        {/* LEFT 8 COLS: Visual Obsidian Portfolio Hero + D3 Curve + Integrated Progression + 4 KPIs */}
        <div className="xl:col-span-8 rounded-2xl bg-[#0E131E] border border-white/[0.08] overflow-hidden flex flex-col justify-between relative">
          {/* Cinematic Architectural Top Backdrop (Subtle Scrim — Never Competes With Numbers) */}
          <div className="relative overflow-hidden">
            <img
              src={APP_IMAGES.holdingTower}
              alt={state.holdingName}
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-[0.14] scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0A0E17]/65 via-[#0E131E]/92 to-[#0E131E]" />
            <div className="relative z-10 h-[2px] w-full bg-gradient-to-r from-[#F5D37A]/85 via-[#0ECB81]/40 to-transparent" />

            <div className="relative z-10 p-4 sm:p-5 space-y-4">
              {/* Top Identity Metadata + Utility Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
                  <span className="font-display font-extrabold text-[#F5D37A] truncate">
                    {state.holdingName}
                  </span>
                  <span className="text-white/20" aria-hidden="true">·</span>
                  <span className="text-[#9AA6B8] truncate">{currentOffice.name}</span>
                  <span className="text-white/20 hidden sm:inline" aria-hidden="true">·</span>
                  <span className="font-mono text-[#0ECB81] hidden sm:inline tabular-nums">
                    Lv.{levelInfo.level} · {creditGrade} · {state.dailyStreak} {t('Gün Seri', 'd Streak')}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {canCheckIn && (
                    <button
                      type="button"
                      onClick={claimDailyCheckIn}
                      className="h-7 px-2.5 rounded-lg bg-[#0ECB81] hover:brightness-105 text-[#07090D] text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer transition-all"
                    >
                      <Gift className="w-3.5 h-3.5" />
                      <span>{t('Günlük Ödül', 'Daily Bonus')}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setRiskCalcOpen(true)}
                    className="h-7 px-2.5 rounded-lg bg-[#141C2B]/90 hover:bg-[#1C263B] border border-white/[0.08] text-[11px] font-semibold text-slate-200 hover:text-[#FCD535] inline-flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Calculator className="w-3.5 h-3.5 text-[#FCD535]" />
                    <span>{t('Risk', 'Risk')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportCardOpen(true)}
                    className="h-7 px-2.5 rounded-lg bg-[#141C2B]/90 hover:bg-[#1C263B] border border-white/[0.08] text-[11px] font-semibold text-slate-200 hover:text-[#0ECB81] inline-flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Share2 className="w-3.5 h-3.5 text-[#0ECB81]" />
                    <span>{t('Karne', 'Card')}</span>
                  </button>
                  {!hasPaidMembership && (
                    <button
                      type="button"
                      onClick={() => triggerPaywallModal('pro_mode')}
                      className="h-7 px-2.5 rounded-lg bg-[#F5D37A]/15 hover:bg-[#F5D37A]/25 border border-[#F5D37A]/40 text-[#F5D37A] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Crown className="w-3 h-3" />
                      <span>PRO</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Hero Net Worth + Passive Yield */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <div className="text-xs font-medium text-[#8D98A9]">
                    {hoveredEquity !== null
                      ? t('Seçili Nokta Servet Değeri', 'Selected Point Net Worth')
                      : t('Toplam Konsolide Net Servet', 'Total Consolidated Net Worth')}
                  </div>
                  <div className="flex items-baseline gap-3 flex-wrap mt-1">
                    <h2 className="font-mono font-extrabold text-3xl sm:text-[40px] leading-none text-white tabular-nums tracking-tight">
                      {maskMoney(formatMoney(displayedNetWorth, state.currency, state.usdTryRate, true))}
                    </h2>
                    <span
                      className={`inline-flex items-center gap-1 font-mono text-xs font-bold tabular-nums ${
                        isUp ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                      }`}
                    >
                      {isUp ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                      {formatPct(equityStats.deltaPct)}
                    </span>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 text-left sm:text-right">
                  <div className="text-[11px] font-medium text-[#7D8899]">
                    {t('Günlük Pasif Gelir', 'Daily Passive Yield')}
                  </div>
                  <div className="font-mono font-bold text-sm sm:text-base text-[#0ECB81] tabular-nums">
                    +{maskMoney(formatMoney(dailyPassiveIncomeTry, state.currency, state.usdTryRate, true))}/{t('gün', 'd')}
                  </div>
                </div>
              </div>

              {/* Interactive D3.js Equity Curve */}
              <div className="rounded-xl bg-[#090D15]/90 border border-white/[0.06] px-3.5 pt-2.5 pb-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#7D8899] mb-1">
                  <span>
                    {t('Servet Eğrisi', 'Equity Curve')} · {equityStats.pointCount} {t('Gün', 'Days')}
                  </span>
                  <span className="tabular-nums text-[#9AA6B8]">
                    {levelInfo.title} · {state.xp.toLocaleString('tr-TR')} XP (%{xpProgressPct})
                  </span>
                </div>
                <D3EquityCurve
                  values={equityStats.series}
                  positive={isUp}
                  onHoverPoint={(val) => setHoveredEquity(val)}
                />
              </div>

              {/* Clean Allocation Ratio Bar */}
              <div className="space-y-1.5">
                <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden flex">
                  <div className="h-full bg-[#F5D37A] transition-all duration-500" style={{ width: `${cashAllocPct}%` }} />
                  <div className="h-full bg-[#38BDF8] transition-all duration-500" style={{ width: `${marketAllocPct}%` }} />
                  <div className="h-full bg-[#0ECB81] transition-all duration-500" style={{ width: `${holdingAllocPct}%` }} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-[#C8D0DC]">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#F5D37A]" />
                      <span className="font-sans text-[#848E9C]">{t('Nakit', 'Cash')}</span> {cashAllocPct}%
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#38BDF8]" />
                      <span className="font-sans text-[#848E9C]">{t('Piyasa', 'Markets')}</span> {marketAllocPct}%
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#0ECB81]" />
                      <span className="font-sans text-[#848E9C]">{t('Holding', 'Holding')}</span> {holdingAllocPct}%
                    </span>
                  </div>
                  <span className="text-[#7D8899]">1 USD = {state.usdTryRate.toFixed(2)} ₺</span>
                </div>
              </div>
            </div>
          </div>

          {/* 4 Hairline Bottom KPIs (Clickable Direct Navigation) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-white/[0.07] bg-[#0A0E16] divide-y sm:divide-y-0 sm:divide-x divide-white/[0.07]">
            <button
              type="button"
              onClick={() => onNavigate('wealth')}
              className="px-4 py-3 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
            >
              <div className="text-[11px] text-[#7D8899]">{t('Likit Kasa', 'Available Cash')}</div>
              <div className="font-mono font-bold text-sm sm:text-[15px] text-[#F5D37A] tabular-nums mt-0.5 truncate">
                {maskMoney(formatMoney(state.cashTry, state.currency, state.usdTryRate, true))}
              </div>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('trade', { tradeTab: 'portfolio' })}
              className="px-4 py-3 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
            >
              <div className="text-[11px] text-[#7D8899]">{t('Piyasa Portföyü', 'Market Portfolio')}</div>
              <div className="font-mono font-bold text-sm sm:text-[15px] text-white tabular-nums mt-0.5 truncate">
                {maskMoney(formatMoney(marketPortfolioTry, state.currency, state.usdTryRate, true))}
              </div>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('holding', { holdingTab: 'overview' })}
              className="px-4 py-3 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
            >
              <div className="text-[11px] text-[#7D8899]">{t('Holding Değeri', 'Holding Value')}</div>
              <div className="font-mono font-bold text-sm sm:text-[15px] text-white tabular-nums mt-0.5 truncate">
                {maskMoney(formatMoney(empireValueTry, state.currency, state.usdTryRate, true))}
              </div>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('trade', { tradeTab: 'terminal' })}
              className="px-4 py-3 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
            >
              <div className="text-[11px] text-[#7D8899]">{t('Açık Pozisyon K/Z', 'Open Unrealized PnL')}</div>
              <div
                className={`font-mono font-bold text-sm sm:text-[15px] tabular-nums mt-0.5 truncate ${
                  leveragedMetrics.totalUnrealizedPnl > 0
                    ? 'text-[#0ECB81]'
                    : leveragedMetrics.totalUnrealizedPnl < 0
                    ? 'text-[#F6465D]'
                    : 'text-[#C8D0DC]'
                }`}
              >
                {leveragedMetrics.totalUnrealizedPnl > 0 ? '+' : ''}
                {maskMoney(formatMoney(leveragedMetrics.totalUnrealizedPnl, state.currency, state.usdTryRate, true))}
              </div>
            </button>
          </div>
        </div>

        {/* RIGHT 4 COLS: INSTANT TRADE, POSITIONS, ALERTS & WHALES CONSOLE */}
        <div className="xl:col-span-4 rounded-2xl bg-[#0E131E] border border-white/[0.08] overflow-hidden flex flex-col justify-between">
          <div>
            <div className="p-2 border-b border-white/[0.07] bg-[#0A0E16] grid grid-cols-4 gap-1">
              {(
                [
                  { id: 'order', label: t('Emir', 'Trade'), icon: Zap },
                  { id: 'positions', label: `${t('Poz', 'Pos')} (${state.positions.length})`, icon: Wallet },
                  { id: 'alerts', label: `${t('Alarm', 'Alerts')} (${state.priceAlerts.length})`, icon: Bell },
                  { id: 'whales', label: t('Balina', 'Whales'), icon: Radio },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = consoleTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setConsoleTab(tab.id)}
                    className={`py-2 px-1.5 rounded-lg text-[10.5px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                      active ? 'bg-[#1C2538] text-[#F5D37A]' : 'text-[#848E9C] hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="p-4">
              {consoleTab === 'order' && quickInst && (
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-1.5">
                    {QUICK_SYMBOLS.map((sym) => (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => setQuickSym(sym)}
                        className={`py-1.5 rounded-lg text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                          quickSym === sym
                            ? 'bg-[#1D2638] text-[#F5D37A] border border-[#F5D37A]/45'
                            : 'bg-[#090D15] text-[#8D98A9] border border-white/[0.06] hover:text-white'
                        }`}
                      >
                        {sym}
                      </button>
                    ))}
                  </div>

                  <div className="rounded-xl bg-[#090D15] border border-white/[0.07] px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <AssetIcon symbol={quickInst.symbol} category={quickInst.category} size="sm" />
                      <div className="min-w-0">
                        <div className="font-mono font-bold text-xs text-white truncate">
                          {quickInst.symbol}
                        </div>
                        <div className="text-[10px] text-[#7D8899] truncate">{quickInst.name}</div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono font-bold text-sm text-white tabular-nums">
                        {formatInstrumentPrice(
                          quickInst.priceTry,
                          quickInst,
                          state.currency,
                          state.usdTryRate
                        )}
                      </div>
                      <div
                        className={`font-mono text-[10px] font-bold tabular-nums ${
                          quickInst.change24h >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                        }`}
                      >
                        {formatPct(quickInst.change24h)}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1 p-0.5 rounded-xl bg-[#090D15] border border-white/[0.07]">
                    <button
                      type="button"
                      onClick={() => handleSelectQuickMode('spot')}
                      className={`py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        effectiveQuickMode === 'spot'
                          ? 'bg-[#1D2638] text-white'
                          : 'text-[#848E9C] hover:text-white'
                      }`}
                    >
                      Spot
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectQuickMode('leverage')}
                      className={`py-1.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                        effectiveQuickMode === 'leverage'
                          ? 'bg-[#1D2638] text-[#F5D37A]'
                          : 'text-[#F5D37A]/80 hover:text-[#F5D37A]'
                      }`}
                    >
                      {!isProModeActive && <Lock className="w-3 h-3 shrink-0" />}
                      <span>{t('Vadeli', 'Futures')}</span>
                      {!isProModeActive && <span className="text-[9px] font-mono font-bold opacity-80">PRO</span>}
                    </button>
                  </div>

                  {effectiveQuickMode === 'leverage' && (
                    <div className="grid grid-cols-4 gap-1.5">
                      {[5, 10, 25, 50].map((lv) => (
                        <button
                          key={lv}
                          type="button"
                          onClick={() => setQuickLev(lv)}
                          className={`py-1.5 rounded-lg font-mono text-[11px] font-bold transition-colors cursor-pointer ${
                            quickLev === lv
                              ? 'bg-[#F5D37A] text-[#07090D]'
                              : 'bg-[#090D15] border border-white/[0.07] text-[#C8D0DC] hover:text-white'
                          }`}
                        >
                          {lv}x
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#848E9C]">
                        {effectiveQuickMode === 'spot'
                          ? t('İşlem Tutarı', 'Order Amount')
                          : t('Teminat (Marjin)', 'Margin')}
                      </span>
                      <span className="font-mono text-[#9AA5B6] tabular-nums">
                        {t('Kasa', 'Avail')}:{' '}
                        {maskMoney(formatMoney(state.cashTry, state.currency, state.usdTryRate, true))}
                      </span>
                    </div>

                    <div className="relative">
                      <input
                        type="number"
                        min={100}
                        step={500}
                        value={quickAmountTry}
                        onChange={(e) => setQuickAmountTry(Math.max(0, Number(e.target.value)))}
                        className="w-full h-10 pl-3.5 pr-12 rounded-xl bg-[#090D15] border border-white/[0.08] font-mono font-bold text-sm text-white tabular-nums focus:border-[#F5D37A]/60 focus:outline-none"
                      />
                      <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] font-mono font-bold text-[#7D8899]">
                        TRY
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-1.5">
                      {[
                        { pct: 0.1, label: '%10' },
                        { pct: 0.25, label: '%25' },
                        { pct: 0.5, label: '%50' },
                        { pct: 0.95, label: 'MAX' },
                      ].map((b) => (
                        <button
                          key={b.label}
                          type="button"
                          onClick={() => applyCashPct(b.pct)}
                          className="py-1.5 rounded-lg bg-[#090D15] hover:bg-[#161E2E] border border-white/[0.07] font-mono text-[11px] font-bold text-[#C8D0DC] hover:text-[#F5D37A] transition-colors cursor-pointer"
                        >
                          {b.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#090D15] border border-white/[0.06] px-3 py-2 flex items-center justify-between text-[11px] font-mono tabular-nums">
                    <span className="font-sans text-[#7D8899]">{t('Tahmini Miktar', 'Est. Qty')}</span>
                    <span className="font-bold text-white">
                      {quickEstQty >= 1 ? quickEstQty.toFixed(3) : quickEstQty.toFixed(5)} {quickInst.symbol}
                    </span>
                  </div>

                  {effectiveQuickMode === 'spot' ? (
                    <button
                      type="button"
                      onClick={() => handleQuickExecute('SPOT_BUY')}
                      className="w-full h-10 rounded-xl bg-[#0ECB81] hover:brightness-105 text-[#07090D] font-extrabold text-xs transition-all cursor-pointer"
                    >
                      {quickInst.symbol} {t('Spot Satın Al', 'Buy Spot')}
                    </button>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleQuickExecute('LONG')}
                        className="h-10 rounded-xl bg-[#0ECB81] hover:brightness-105 text-[#07090D] font-extrabold text-xs transition-all cursor-pointer"
                      >
                        LONG {quickLev}x
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickExecute('SHORT')}
                        className="h-10 rounded-xl bg-[#F6465D] hover:brightness-105 text-white font-extrabold text-xs transition-all cursor-pointer"
                      >
                        SHORT {quickLev}x
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => onNavigate('trade', { symbol: quickInst.symbol, tradeTab: 'terminal' })}
                    className="w-full py-1 text-[11px] font-semibold text-[#8D98A9] hover:text-[#F5D37A] inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  >
                    {t('Tam Borsa Terminalini Aç', 'Open Full Exchange Terminal')}{' '}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {consoleTab === 'positions' && (
                <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-0.5">
                  {state.positions.length === 0 ? (
                    <div className="py-10 text-center space-y-3">
                      <p className="text-xs text-[#848E9C]">
                        {t('Aktif açık pozisyonunuz bulunmuyor.', 'No open positions right now.')}
                      </p>
                      <button
                        type="button"
                        onClick={() => setConsoleTab('order')}
                        className="px-3.5 py-2 rounded-xl gold-gradient text-[#07090D] text-xs font-bold cursor-pointer"
                      >
                        {t('Hızlı Emir Oluştur', 'Place Quick Order')}
                      </button>
                    </div>
                  ) : (
                    state.positions.slice(0, 6).map((pos) => {
                      const inst = marketMap[pos.symbol];
                      const currentPrice = inst ? inst.priceTry : pos.entryPriceTry;
                      const priceDelta =
                        pos.side === 'LONG'
                          ? (currentPrice - pos.entryPriceTry) / pos.entryPriceTry
                          : (pos.entryPriceTry - currentPrice) / pos.entryPriceTry;
                      const pnlTry = pos.notionalTry * priceDelta;
                      const roePct = pos.marginTry > 0 ? (pnlTry / pos.marginTry) * 100 : 0;

                      return (
                        <div
                          key={pos.id}
                          className="rounded-xl bg-[#090D15] border border-white/[0.07] p-3 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`text-[10px] font-mono font-bold ${
                                  pos.side === 'LONG' ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                                }`}
                              >
                                {pos.side} {pos.leverage}x
                              </span>
                              <span className="text-white/20">·</span>
                              <span className="font-mono font-bold text-xs text-white truncate">
                                {pos.symbol}
                              </span>
                            </div>
                            <div
                              className={`font-mono text-xs font-bold tabular-nums mt-1 ${
                                pnlTry >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                              }`}
                            >
                              {pnlTry >= 0 ? '+' : ''}
                              {maskMoney(formatMoney(pnlTry, state.currency, state.usdTryRate, true))} (
                              {formatPct(roePct)})
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => closeLeveragedPosition(pos.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#161D2B] hover:bg-[#F6465D]/20 border border-white/[0.08] hover:border-[#F6465D]/40 text-[11px] font-bold text-[#C8D0DC] hover:text-[#F6465D] cursor-pointer shrink-0 transition-colors"
                          >
                            {t('Kapat', 'Close')}
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {consoleTab === 'alerts' && (
                <PriceAlertsCenter
                  engine={engine}
                  defaultSymbol={quickSym}
                  compact
                  onNavigate={onNavigate}
                />
              )}

              {consoleTab === 'whales' && (
                <div className="space-y-2 max-h-[340px] overflow-y-auto pr-0.5">
                  {liveWhaleTrades.length === 0 ? (
                    <div className="py-10 text-center text-xs text-[#848E9C]">
                      {t('Canlı kurumsal blok emirler izleniyor...', 'Streaming live institutional trades...')}
                    </div>
                  ) : (
                    liveWhaleTrades.slice(0, 7).map((w) => (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => onNavigate('trade', { symbol: w.symbol, tradeTab: 'terminal' })}
                        className="w-full p-2.5 rounded-xl bg-[#090D15] hover:bg-[#141B29] border border-white/[0.06] flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="font-mono font-bold text-xs text-white truncate">
                            {w.symbol}{' '}
                            <span className={w.side === 'BUY' ? 'text-[#0ECB81]' : 'text-[#F6465D]'}>
                              {w.side}
                            </span>
                          </div>
                          <div className="text-[10px] font-mono text-[#7D8899] tabular-nums">
                            {new Date(w.timestamp).toLocaleTimeString('tr-TR', {
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit',
                            })}
                          </div>
                        </div>
                        <span className="font-mono font-bold text-xs text-[#F5D37A] tabular-nums shrink-0">
                          ${(w.notionalUsd / 1000).toFixed(0)}K
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. HIZLI ERİŞİM KARTLARI (6 CINEMATIC VISUAL BANNER CARDS)
          ===================================================================== */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display font-bold text-sm sm:text-[15px] text-white">
            {t('Hızlı Erişim Kartları', 'Quick Access Command Cards')}
          </h2>
          <span className="text-xs text-[#7D8899] hidden sm:inline">
            {t('Tüm finans, holding, arena ve akademi modüllerine tek tıkla geç', 'Jump straight into trading, brokerage, holding, arena & academy')}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
          {QUICK_ACCESS_BANNERS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={card.onClick}
                className="banner-card-fx group relative h-[118px] sm:h-[126px] rounded-2xl overflow-hidden border border-white/[0.1] hover:border-[#F5D37A]/55 text-left flex flex-col justify-between p-3.5 cursor-pointer bg-[#0B1019]"
              >
                <img
                  src={card.image}
                  alt={t(card.titleTr, card.titleEn)}
                  referrerPolicy="no-referrer"
                  className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-50 group-hover:scale-105 group-hover:opacity-65 transition-all duration-300"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06090F]/95 via-[#070A12]/72 to-[#070A12]/35" />

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span
                    className="w-8 h-8 rounded-xl flex items-center justify-center backdrop-blur-md border shrink-0"
                    style={{
                      backgroundColor: `${card.accent}22`,
                      borderColor: `${card.accent}55`,
                      color: card.accent,
                    }}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-white/60 group-hover:text-[#F5D37A] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                </div>

                <div className="relative z-10 space-y-0.5 min-w-0">
                  <div className="font-display font-extrabold text-[13px] text-white group-hover:text-[#F5D37A] transition-colors truncate">
                    {t(card.titleTr, card.titleEn)}
                  </div>
                  <div className="flex items-center justify-between gap-1 text-[10.5px]">
                    <span className="text-[#AEB8C7] truncate">{t(card.subtitleTr, card.subtitleEn)}</span>
                  </div>
                  <div
                    className="font-mono text-[10.5px] font-bold tabular-nums truncate pt-0.5"
                    style={{ color: card.accent }}
                  >
                    {card.metric}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          3. UNIFIED SINGLE-VIEWPORT MARKETS & INTELLIGENCE DECK (Zero Endless Scroll!)
          ===================================================================== */}
      <section className="rounded-2xl bg-[#0E131E] border border-white/[0.08] overflow-hidden">
        {/* Crisp Single-Row Segmented Deck Header */}
        <div className="px-4 sm:px-5 py-3 border-b border-white/[0.07] bg-[#0A0E16] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h2 className="font-display font-bold text-sm sm:text-[15px] text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#F5D37A]" />
              <span>{t('Canlı Piyasalar & Analiz Merkezi', 'Live Markets & Intelligence Deck')}</span>
            </h2>
            <span className="text-white/20 hidden sm:inline" aria-hidden="true">·</span>
            <div className="text-xs font-mono tabular-nums flex items-center gap-2">
              <span className="text-[#0ECB81] font-semibold">
                {marketBreadth.advancers} {t('Yükselen', 'Up')}
              </span>
              <span className="text-white/20">/</span>
              <span className="text-[#F6465D] font-semibold">
                {marketBreadth.decliners} {t('Düşen', 'Down')}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#070A10] border border-white/[0.07] overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'markets', label: t('Piyasalar', 'Markets') },
                { id: 'portfolio', label: t('Portföy & Dağılım', 'Portfolio & Pie') },
                { id: 'agenda', label: t('Ekonomik Gündem', 'World Agenda') },
                { id: 'heatmap', label: t('Isı Haritası', 'Heatmap') },
                { id: 'news', label: t('Haber & Topluluk', 'News & Chat') },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setHubTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  hubTab === tab.id
                    ? 'bg-[#1C2538] text-[#F5D37A]'
                    : 'text-[#848E9C] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* TAB 1: COMPACT LIVE MOVERS + STREAMLINED 6-ROW EXCHANGE BOARD */}
        {hubTab === 'markets' && (
          <div className="p-4 sm:p-5 space-y-4">
            {/* 4 Live Sparkline Movers */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#9AA6B8]">
                  {t('Anlık Piyasa Nabzı (Grafik Üzerinde Gezin)', 'Live Market Pulse (Hover Sparklines)')}
                </span>
                <div className="inline-flex items-center p-0.5 rounded-lg bg-[#090D15] border border-white/[0.07]">
                  {(
                    [
                      { id: 'benchmarks', label: t('Ana Endeksler', 'Benchmarks') },
                      { id: 'gainers', label: t('Yükselenler', 'Gainers') },
                      { id: 'losers', label: t('Düşenler', 'Losers') },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSummaryFilter(opt.id)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                        summaryFilter === opt.id
                          ? 'bg-[#1D2536] text-[#F5D37A]'
                          : 'text-[#848E9C] hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {quickSummaryItems.map(({ inst, subtitle }) => (
                  <CompactMoverCard
                    key={inst.symbol}
                    inst={inst}
                    subtitle={subtitle}
                    currency={state.currency}
                    usdTryRate={state.usdTryRate}
                    tradeLabel={t('Emir', 'Trade')}
                    onOpenChart={(sym) => onNavigate('trade', { symbol: sym, tradeTab: 'terminal' })}
                    onLoadTicket={(sym) => {
                      setQuickSym(sym);
                      setConsoleTab('order');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Clean Compact Market Table (6 Rows Max — Full Scanner 1 Click Away) */}
            <div className="rounded-xl bg-[#0A0E16] border border-white/[0.07] overflow-hidden">
              <div className="px-3.5 sm:px-4 py-2.5 border-b border-white/[0.06] flex flex-col md:flex-row md:items-center justify-between gap-2.5">
                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                  {(
                    [
                      { id: 'popular', label: t('Popüler', 'Popular') },
                      { id: 'crypto', label: t('Kripto', 'Crypto') },
                      { id: 'bist', label: 'BIST 100' },
                      { id: 'global', label: t('Küresel', 'Global') },
                      { id: 'commodity', label: t('Emtia', 'Gold & FX') },
                      { id: 'favorites', label: t('Favoriler', 'Watchlist') },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setWatchlistTab(tab.id);
                        setSearchQuery('');
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                        watchlistTab === tab.id && !searchQuery
                          ? 'bg-[#1C2434] text-[#F5D37A]'
                          : 'text-[#8D98A9] hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="inline-flex items-center p-0.5 rounded-lg bg-[#070A10] border border-white/[0.07]">
                    {(
                      [
                        { id: 'default', label: t('Tümü', 'All') },
                        { id: 'gainers', label: t('Yükselen', 'Top') },
                        { id: 'losers', label: t('Düşen', 'Low') },
                      ] as const
                    ).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setMarketSort(s.id)}
                        className={`px-2 py-1 rounded-md text-[10px] font-semibold transition-colors cursor-pointer ${
                          marketSort === s.id ? 'bg-[#1D2536] text-white' : 'text-[#848E9C] hover:text-white'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                  <div className="relative flex-1 sm:w-40">
                    <Search className="w-3.5 h-3.5 text-[#647082] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t('Sembol ara...', 'Search...')}
                      className="w-full h-8 pl-8 pr-2.5 rounded-lg bg-[#070A10] border border-white/[0.08] text-xs text-white placeholder:text-[#647082] focus:border-[#F5D37A]/60 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="divide-y divide-white/[0.05]">
                {visibleMarkets.length === 0 ? (
                  <div className="py-10 text-center text-xs text-[#848E9C]">
                    {t('Gösterilecek enstrüman bulunamadı.', 'No matching instruments found.')}
                  </div>
                ) : (
                  visibleMarkets.map((inst) => {
                    const up = inst.change24h >= 0;
                    const isFav = state.watchlist.includes(inst.symbol);
                    const isSelectedInTicket = quickSym === inst.symbol;
                    return (
                      <div
                        key={inst.symbol}
                        className={`px-3.5 sm:px-4 py-2.5 grid grid-cols-12 items-center gap-2 transition-colors ${
                          isSelectedInTicket ? 'bg-[#151D2B]/75' : 'hover:bg-white/[0.03]'
                        }`}
                      >
                        <div className="col-span-5 sm:col-span-4 flex items-center gap-2 min-w-0">
                          <button
                            type="button"
                            onClick={() => toggleWatchlist(inst.symbol)}
                            className="p-0.5 text-[#586375] hover:text-[#F5D37A] cursor-pointer shrink-0 transition-colors"
                            aria-label="Favorite"
                          >
                            <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-[#F5D37A] text-[#F5D37A]' : ''}`} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onNavigate('trade', { symbol: inst.symbol, tradeTab: 'terminal' })}
                            className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer group"
                          >
                            <AssetIcon symbol={inst.symbol} category={inst.category} size="sm" />
                            <div className="min-w-0">
                              <div className="font-mono font-bold text-xs sm:text-[13px] text-white group-hover:text-[#F5D37A] transition-colors truncate">
                                {inst.symbol}
                              </div>
                              <div className="text-[10.5px] text-[#7D8899] truncate">{inst.name}</div>
                            </div>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onNavigate('trade', { symbol: inst.symbol, tradeTab: 'terminal' })}
                          className="col-span-4 sm:col-span-3 text-right font-mono font-bold text-xs sm:text-[13px] text-white tabular-nums cursor-pointer"
                        >
                          {formatInstrumentPrice(inst.priceTry, inst, state.currency, state.usdTryRate)}
                        </button>

                        <div className="col-span-3 sm:col-span-2 flex justify-end">
                          <span
                            className={`font-mono text-xs font-bold tabular-nums ${
                              up ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                            }`}
                          >
                            {formatPct(inst.change24h)}
                          </span>
                        </div>

                        <div className="hidden sm:flex sm:col-span-2 justify-center">
                          <D3Sparkline
                            values={inst.sparkline}
                            positive={up}
                            width={80}
                            height={24}
                            className="w-[80px] h-[24px]"
                          />
                        </div>

                        <div className="hidden sm:flex sm:col-span-1 justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              setQuickSym(inst.symbol);
                              setConsoleTab('order');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className={`px-2 py-1 rounded-md text-[10px] font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                              isSelectedInTicket
                                ? 'bg-[#F5D37A] text-[#07090D] border-[#F5D37A]'
                                : 'bg-white/[0.04] hover:bg-[#F5D37A]/15 border-white/[0.08] hover:border-[#F5D37A]/40 text-[#C8D0DC] hover:text-[#F5D37A]'
                            }`}
                          >
                            {t('Al/Sat', 'Trade')}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="px-4 py-2.5 border-t border-white/[0.06] bg-[#080B12] flex items-center justify-between text-xs">
                <span className="text-[#7D8899]">
                  {t(`${markets.length} canlı enstrüman aktif`, `${markets.length} live instruments active`)}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('trade', { tradeTab: 'scanner' })}
                  className="font-bold text-[#F5D37A] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  {t('Tüm Piyasaları Aç', 'Open All Markets')} <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PORTFOLIO HEATMAP + RECHARTS PIE + MARKET SENTIMENT */}
        {hubTab === 'portfolio' && (
          <div className="p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
              <div className="xl:col-span-7 flex flex-col [&>*]:flex-1">
                <PortfolioHeatmapCard engine={engine} onNavigate={onNavigate} />
              </div>
              <div className="xl:col-span-5 flex flex-col [&>*]:flex-1">
                <AssetAllocationPieCard engine={engine} onNavigate={onNavigate} />
              </div>
            </div>
            <MarketSentimentGaugeCard
              markets={markets}
              onSelectSymbol={(sym) => onNavigate('trade', { symbol: sym, tradeTab: 'terminal' })}
            />
          </div>
        )}

        {/* TAB 3: WORLD ECONOMIC AGENDA */}
        {hubTab === 'agenda' && (
          <div className="p-4 sm:p-5">
            <WorldEconomicAgendaPanel engine={engine} onNavigate={onNavigate} />
          </div>
        )}

        {/* TAB 4: FULL MARKET HEATMAP */}
        {hubTab === 'heatmap' && (
          <div className="p-4 sm:p-5">
            <MarketHeatmapPanel
              engine={engine}
              onSelectSymbol={(sym) => onNavigate('trade', { symbol: sym, tradeTab: 'terminal' })}
            />
          </div>
        )}

        {/* TAB 5: LIVE NEWS & COMMUNITY SIDE-BY-SIDE */}
        {hubTab === 'news' && (
          <div className="p-4 sm:p-5 grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            <div className="xl:col-span-7">
              <FinancialNewsFeed engine={engine} onNavigate={onNavigate} />
            </div>
            <div className="xl:col-span-5">
              <LiveMarketChat
                engine={engine}
                onSelectSymbol={(sym) => onNavigate('trade', { symbol: sym, tradeTab: 'terminal' })}
              />
            </div>
          </div>
        )}
      </section>

      {/* Modals */}
      <ProRiskCalculatorModal
        open={riskCalcOpen}
        engine={engine}
        initialSymbol={quickSym}
        onClose={() => setRiskCalcOpen(false)}
        onJumpToSymbol={(sym) => onNavigate('trade', { symbol: sym, tradeTab: 'terminal' })}
      />
      <PortfolioReportCardModal
        open={reportCardOpen}
        engine={engine}
        onClose={() => setReportCardOpen(false)}
      />
    </div>
  );
};
