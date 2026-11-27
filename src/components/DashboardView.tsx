import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Building2,
  CandlestickChart,
  Coins,
  Flame,
  Gamepad2,
  Gift,
  GraduationCap,
  Radio,
  Search,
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
import { HoldingSubTab, MarketCategory, NavSection, TradeSubTab } from '../types';
import { formatInstrumentPrice, formatMoney, formatPct } from '../utils/formatters';
import { AcademySubTab } from './AcademyHubView';
import { AssetIcon } from './AssetIcon';
import { FinancialNewsFeed } from './FinancialNewsFeed';
import { GameSubTab } from './GameArenaView';
import { LiveMarketChat } from './LiveMarketChat';
import { MarketHeatmapPanel } from './MarketHeatmapPanel';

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
type ActionConsoleTab = 'order' | 'positions' | 'whales';
type PulsePanelTab = 'heatmap' | 'news' | 'chat';

const QUICK_SYMBOLS = ['BTC', 'ETH', 'SOL', 'THYAO', 'GAUTRY', 'NVDA'] as const;

function MiniSparkline({ values, up }: { values: number[]; up: boolean }) {
  if (!values || values.length < 2) return null;
  const slice = values.slice(-16);
  const min = Math.min(...slice);
  const max = Math.max(...slice);
  const span = Math.max(1e-6, max - min);
  const W = 76;
  const H = 24;
  const path = slice
    .map((v, i, arr) => {
      const x = (i / Math.max(1, arr.length - 1)) * W;
      const y = H - 3 - ((v - min) / span) * (H - 6);
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-[76px] h-6 shrink-0" aria-hidden="true">
      <path
        d={path}
        fill="none"
        stroke={up ? '#059669' : '#DC2626'}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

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
    daySecondsRemaining,
    currentOffice,
    buySpot,
    openLeveragedPosition,
    closeLeveragedPosition,
    toggleWatchlist,
    claimDailyCheckIn,
  } = engine;

  const { lang, t } = useAppSettings();

  const [watchlistTab, setWatchlistTab] = useState<WatchlistTab>('popular');
  const [searchQuery, setSearchQuery] = useState('');
  const [consoleTab, setConsoleTab] = useState<ActionConsoleTab>('order');
  const [pulseTab, setPulseTab] = useState<PulsePanelTab>('heatmap');

  // Quick Order State
  const [quickSym, setQuickSym] = useState<string>('BTC');
  const [quickMode, setQuickMode] = useState<'leverage' | 'spot'>('leverage');
  const [quickAmountTry, setQuickAmountTry] = useState<number>(25_000);
  const [quickLev, setQuickLev] = useState<number>(10);

  const quickInst = marketMap[quickSym] ?? markets[0];
  const canCheckIn = Date.now() - state.lastDailyCheckIn >= 60_000 * 60 * 12;

  // Minimalist Net Worth Curve
  const wealthCurve = useMemo(() => {
    const pts = state.netWorthHistory;
    if (pts.length < 2) return { line: '', area: '', deltaPct: 0 };
    const vals = pts.map((p) => p.netWorthTry);
    const first = vals[0] || 1;
    const last = netWorthTry;
    const deltaPct = ((last - first) / first) * 100;
    const allVals = [...vals.slice(-20), last];
    const min = Math.min(...allVals) * 0.994;
    const max = Math.max(...allVals) * 1.006;
    const span = Math.max(1, max - min);
    const W = 260;
    const H = 56;
    const coords = allVals.map((v, i) => ({
      x: (i / Math.max(1, allVals.length - 1)) * W,
      y: H - 5 - ((v - min) / span) * (H - 10),
    }));
    const line = coords
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');
    return { line, area: `${line} L ${W} ${H} L 0 ${H} Z`, deltaPct };
  }, [state.netWorthHistory, netWorthTry]);

  // Filtered Watchlist Markets
  const visibleMarkets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      return markets
        .filter(
          (m) =>
            m.symbol.toLowerCase().includes(q) ||
            m.name.toLowerCase().includes(q) ||
            m.sector.toLowerCase().includes(q)
        )
        .slice(0, 8);
    }
    if (watchlistTab === 'favorites') {
      return state.watchlist
        .map((s) => marketMap[s])
        .filter((x): x is NonNullable<typeof x> => Boolean(x))
        .slice(0, 8);
    }
    if (watchlistTab === 'popular') {
      const picks = ['BTC', 'ETH', 'SOL', 'THYAO', 'ASELS', 'NVDA', 'GAUTRY', 'USDTRY'];
      return picks
        .map((s) => marketMap[s])
        .filter((x): x is NonNullable<typeof x> => Boolean(x));
    }
    return markets.filter((m) => m.category === watchlistTab).slice(0, 8);
  }, [markets, marketMap, watchlistTab, searchQuery, state.watchlist]);

  const handleQuickExecute = (side: 'LONG' | 'SHORT' | 'SPOT_BUY') => {
    if (!quickInst) return;
    const amt = Math.min(state.cashTry * 0.9, quickAmountTry);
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

  const WORKSPACE_PORTALS = [
    {
      id: 'trade',
      title: t('Borsa & Vadeli', 'Trade & Futures'),
      meta: `${state.adminConfig?.maxLeverageOverride ?? 125}x ${t('Canlı Terminal', 'Live Terminal')}`,
      image: APP_IMAGES.splashFloor,
      icon: CandlestickChart,
      onClick: () => onNavigate('trade', { tradeTab: 'terminal' }),
    },
    {
      id: 'wealth',
      title: t('Gelir Motorları', 'Wealth Engines'),
      meta: t('Arbitraj · 10 Girişim', 'Arbitrage · 10 Ventures'),
      image: APP_IMAGES.tycoonHero,
      icon: Coins,
      onClick: () => onNavigate('wealth'),
    },
    {
      id: 'holding',
      title: t('Holding & Yönetim', 'Holding & Corp'),
      meta: `${currentOffice.name} · +${formatMoney(
        dailyPassiveIncomeTry,
        state.currency,
        state.usdTryRate,
        true
      )}/${t('gün', 'd')}`,
      image: APP_IMAGES.holdingTower,
      icon: Building2,
      onClick: () => onNavigate('holding', { holdingTab: 'overview' }),
    },
    {
      id: 'autohr',
      title: t('Otomatik İK & Ekip', 'Auto-HR & Team'),
      meta: `${state.employees.length}/${state.hrSettings?.targetTeamSize ?? 4} ${t('Oto Alım & Kovma', 'Auto Hire & Fire')}`,
      image: APP_IMAGES.quantDesk,
      icon: ShieldCheck,
      onClick: () => onNavigate('holding', { holdingTab: 'operations' }),
    },
    {
      id: 'arena',
      title: t('Oyun Arenası', 'Game Arena'),
      meta: t('Düello · İhale · Küresel', 'Duels · Auctions · Cities'),
      image: APP_IMAGES.duelArena,
      icon: Gamepad2,
      onClick: () => onNavigate('game', { gameTab: 'missions' }),
    },
    {
      id: 'academy',
      title: t('Broker Akademi', 'Broker Academy'),
      meta: `${state.chartDrillsCompleted} ${t('Pratik', 'Drills')} · ${t('Yol Haritası', 'Skill Path')}`,
      image: APP_IMAGES.academyHero,
      icon: GraduationCap,
      onClick: () => onNavigate('academy', { academyTab: 'learn' }),
    },
  ];

  const isUp = wealthCurve.deltaPct >= 0;

  // Asset Allocation Breakdown Percentages
  const allocTotal = Math.max(
    1,
    Math.max(0, state.cashTry) + Math.max(0, marketPortfolioTry) + Math.max(0, empireValueTry)
  );
  const cashAllocPct = Math.round((Math.max(0, state.cashTry) / allocTotal) * 100);
  const marketAllocPct = Math.round((Math.max(0, marketPortfolioTry) / allocTotal) * 100);
  const holdingAllocPct = Math.max(0, 100 - cashAllocPct - marketAllocPct);

  // 4 Flagship Global Macro Benchmarks
  const macroBenchmarks = useMemo(() => {
    const picks = [
      { sym: 'BTC', tagTr: 'Kripto Lideri', tagEn: 'Crypto Benchmark' },
      { sym: 'THYAO', tagTr: 'BIST 100 Lideri', tagEn: 'BIST 100 Blue Chip' },
      { sym: 'GAUTRY', tagTr: 'Gram Altın (₺)', tagEn: 'Gold Gram (TRY)' },
      { sym: 'USDTRY', tagTr: 'Döviz Kuru', tagEn: 'FX Benchmark' },
    ];
    return picks
      .map((p) => {
        const inst = marketMap[p.sym];
        return inst ? { ...p, inst } : null;
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [marketMap]);

  return (
    <div className="space-y-6 animate-page-enter">
      {/* =====================================================================
          1. EXECUTIVE PRIVATE-BANKING WEALTH COMMAND HERO
          ===================================================================== */}
      <section className="media-hero-dark relative rounded-2xl overflow-hidden border border-slate-800/80 shadow-xl bg-[#0B0F17]">
        <img
          src={APP_IMAGES.holdingTower}
          alt={state.holdingName}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-22"
        />
        <div className="hero-scrim absolute inset-0 bg-gradient-to-br from-[#090D16]/96 via-[#0D1320]/92 to-[#131C2E]/84" />

        <div className="relative z-10 p-5 sm:p-7 space-y-6">
          {/* Top Executive Metadata + Primary Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0 space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FCD535] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span>{state.holdingName}</span>
                <span className="text-slate-600">·</span>
                <span className="text-slate-300">{currentOffice.name}</span>
                <span className="text-slate-600">·</span>
                <span className="font-mono tabular-nums text-emerald-400">
                  {t(`Gün ${state.day}`, `Day ${state.day}`)} ({daySecondsRemaining}s)
                </span>
              </div>
              <div className="text-xs text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span>
                  {t('Seviye', 'Level')} {levelInfo.level} · {levelInfo.title}
                </span>
                <span>·</span>
                <span className="font-mono tabular-nums text-slate-300">
                  {t('Kredi Notu', 'Credit Rating')} {state.creditScore}
                </span>
                <span>·</span>
                <span className="font-mono tabular-nums text-slate-300">
                  {state.positions.length} {t('Açık Pozisyon', 'Open Positions')}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {canCheckIn && (
                <button
                  type="button"
                  onClick={claimDailyCheckIn}
                  className="h-9 px-3.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-300 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Gift className="w-3.5 h-3.5" />
                  <span>{t('Günlük Ödül Al', 'Claim Daily Bonus')}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('holding', { holdingTab: 'overview' })}
                className="h-9 px-3.5 rounded-xl bg-white/8 hover:bg-white/14 border border-white/15 text-slate-100 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Building2 className="w-3.5 h-3.5 text-[#FCD535]" />
                <span>{t('Holding Merkezi', 'Holding Desk')}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('trade', { tradeTab: 'terminal' })}
                className="h-9 px-4 rounded-xl gold-gradient text-[#0B0E11] font-extrabold text-xs inline-flex items-center gap-1.5 shadow-md cursor-pointer transition-all hover:brightness-105"
              >
                <CandlestickChart className="w-3.5 h-3.5" />
                <span>{t('İşlem Terminali', 'Open Terminal')}</span>
              </button>
            </div>
          </div>

          {/* Primary Net Worth Figure + Smooth Equity Curve */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {t('Toplam Konsolide Net Servet', 'Total Consolidated Net Worth')}
              </div>
              <div className="flex items-baseline gap-3 flex-wrap">
                <h1 className="font-mono font-extrabold text-3xl sm:text-5xl text-white tabular-nums tracking-tight">
                  {formatMoney(netWorthTry, state.currency, state.usdTryRate, true)}
                </h1>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono font-bold tabular-nums ${
                    isUp
                      ? 'bg-emerald-500/15 text-[#0ECB81] border border-emerald-500/30'
                      : 'bg-rose-500/15 text-[#F6465D] border border-rose-500/30'
                  }`}
                >
                  {isUp ? (
                    <TrendingUp className="w-3.5 h-3.5" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5" />
                  )}
                  {formatPct(wealthCurve.deltaPct)}
                </span>
              </div>

              {/* Asset Allocation Proportional Bar */}
              <div className="pt-2 max-w-lg space-y-1.5">
                <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden flex">
                  <div
                    className="h-full bg-[#FCD535] transition-all duration-500"
                    style={{ width: `${cashAllocPct}%` }}
                  />
                  <div
                    className="h-full bg-[#38BDF8] transition-all duration-500"
                    style={{ width: `${marketAllocPct}%` }}
                  />
                  <div
                    className="h-full bg-[#0ECB81] transition-all duration-500"
                    style={{ width: `${holdingAllocPct}%` }}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-300 font-mono tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#FCD535]" />
                    <span className="font-sans text-slate-400">{t('Nakit', 'Cash')}</span> {cashAllocPct}%
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#38BDF8]" />
                    <span className="font-sans text-slate-400">{t('Piyasa', 'Markets')}</span> {marketAllocPct}%
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#0ECB81]" />
                    <span className="font-sans text-slate-400">{t('Holding', 'Holding')}</span> {holdingAllocPct}%
                  </span>
                </div>
              </div>
            </div>

            {wealthCurve.line && (
              <div className="w-full md:w-72 shrink-0 rounded-xl bg-white/[0.04] border border-white/10 p-3">
                <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1.5">
                  <span>{t('Servet Büyüme Eğrisi', 'Equity Performance')}</span>
                  <span className="font-mono text-slate-300">
                    {t(`Son ${Math.min(20, state.netWorthHistory.length)} Gün`, `Last ${Math.min(20, state.netWorthHistory.length)}d`)}
                  </span>
                </div>
                <svg viewBox="0 0 260 56" className="w-full h-14" aria-hidden="true">
                  <defs>
                    <linearGradient id="quietWealthGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor={isUp ? '#0ECB81' : '#F6465D'}
                        stopOpacity="0.30"
                      />
                      <stop
                        offset="100%"
                        stopColor={isUp ? '#0ECB81' : '#F6465D'}
                        stopOpacity="0"
                      />
                    </linearGradient>
                  </defs>
                  <path d={wealthCurve.area} fill="url(#quietWealthGrad)" />
                  <path
                    d={wealthCurve.line}
                    fill="none"
                    stroke={isUp ? '#0ECB81' : '#F6465D'}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            )}
          </div>
        </div>

        {/* 4 Clean Hairline-Divided Executive KPI Figures */}
        <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 border-t border-white/10 bg-black/30 divide-y lg:divide-y-0 sm:divide-x divide-white/10">
          <div className="px-5 py-3.5">
            <div className="text-[11px] font-medium text-slate-400">
              {t('Likit Kasa', 'Available Cash')}
            </div>
            <div className="font-mono font-bold text-sm sm:text-base text-[#FCD535] tabular-nums mt-0.5">
              {formatMoney(state.cashTry, state.currency, state.usdTryRate, true)}
            </div>
          </div>

          <div className="px-5 py-3.5">
            <div className="text-[11px] font-medium text-slate-400">
              {t('Piyasa Portföyü', 'Market Portfolio')}
            </div>
            <div className="font-mono font-bold text-sm sm:text-base text-white tabular-nums mt-0.5 flex items-baseline gap-2">
              <span>{formatMoney(marketPortfolioTry, state.currency, state.usdTryRate, true)}</span>
              {leveragedMetrics.totalUnrealizedPnl !== 0 && (
                <span
                  className={`text-[11px] font-semibold ${
                    leveragedMetrics.totalUnrealizedPnl >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                  }`}
                >
                  ({leveragedMetrics.totalUnrealizedPnl >= 0 ? '+' : ''}
                  {formatMoney(leveragedMetrics.totalUnrealizedPnl, state.currency, state.usdTryRate, true)})
                </span>
              )}
            </div>
          </div>

          <div className="px-5 py-3.5">
            <div className="text-[11px] font-medium text-slate-400">
              {t('Holding Varlık Değeri', 'Holding Valuation')}
            </div>
            <div className="font-mono font-bold text-sm sm:text-base text-white tabular-nums mt-0.5">
              {formatMoney(empireValueTry, state.currency, state.usdTryRate, true)}
            </div>
          </div>

          <div className="px-5 py-3.5">
            <div className="text-[11px] font-medium text-slate-400">
              {t('Günlük Net Pasif Gelir', 'Daily Net Passive Yield')}
            </div>
            <div className="font-mono font-bold text-sm sm:text-base text-[#0ECB81] tabular-nums mt-0.5">
              +{formatMoney(dailyPassiveIncomeTry, state.currency, state.usdTryRate, true)}/{t('gün', 'd')}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          1B. 4 LIVE GLOBAL BENCHMARK SNAPSHOT CARDS
          ===================================================================== */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {macroBenchmarks.map(({ sym, tagTr, tagEn, inst }) => {
          const up = inst.change24h >= 0;
          return (
            <button
              key={sym}
              type="button"
              onClick={() => onNavigate('trade', { symbol: inst.symbol, tradeTab: 'terminal' })}
              className="quiet-card rounded-xl p-3.5 hover:border-amber-400/70 transition-all text-left cursor-pointer group flex flex-col justify-between gap-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <AssetIcon symbol={inst.symbol} category={inst.category} size="xs" />
                  <div className="min-w-0">
                    <div className="font-display font-bold text-xs text-slate-900 dark:text-white truncate">
                      {inst.symbol}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      {t(tagTr, tagEn)}
                    </div>
                  </div>
                </div>
                <span
                  className={`font-mono text-[11px] font-bold tabular-nums ${
                    up ? 'text-emerald-600 dark:text-[#0ECB81]' : 'text-rose-600 dark:text-[#F6465D]'
                  }`}
                >
                  {formatPct(inst.change24h)}
                </span>
              </div>

              <div className="flex items-end justify-between gap-2">
                <div className="font-mono font-extrabold text-sm sm:text-base text-slate-950 dark:text-white tabular-nums">
                  {formatInstrumentPrice(inst.priceTry, inst, state.currency, state.usdTryRate)}
                </div>
                <MiniSparkline values={inst.sparkline} up={up} />
              </div>
            </button>
          );
        })}
      </section>


      {/* =====================================================================
          2. 6 CLEAN PHOTOGRAPHIC WORKSPACE PORTALS
          ===================================================================== */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {WORKSPACE_PORTALS.map((portal) => {
          const Icon = portal.icon;
          return (
            <button
              key={portal.id}
              type="button"
              onClick={portal.onClick}
              className="media-hero-dark group relative h-28 sm:h-32 rounded-xl overflow-hidden border border-slate-200/80 dark:border-[#232A36] hover:border-slate-300 dark:hover:border-slate-600 text-left cursor-pointer transition-all duration-200 hover:-translate-y-0.5 shadow-xs"
            >
              <img
                src={portal.image}
                alt={portal.title}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover brightness-80 group-hover:scale-105 group-hover:brightness-90 transition-all duration-500"
              />
              <div className="hero-scrim-vertical relative z-10 h-full bg-gradient-to-t from-[#0A0D12]/92 via-[#0A0D12]/45 to-[#0A0D12]/15 p-3.5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="w-7 h-7 rounded-lg bg-white/15 backdrop-blur-sm text-[#FCD535] flex items-center justify-center">
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-white/70 group-hover:text-[#FCD535] transition-colors" />
                </div>
                <div className="min-w-0">
                  <div className="font-display font-bold text-[13px] text-white leading-tight truncate">
                    {portal.title}
                  </div>
                  <div className="text-[11px] text-slate-300 truncate mt-0.5">
                    {portal.meta}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* =====================================================================
          3. FOCUSED SPLIT WORKSPACE (8 Cols Live Markets + 4 Cols Action Console)
          ===================================================================== */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT 8 COLS: Clean Live Markets Watchlist */}
        <div className="xl:col-span-8 quiet-card rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-[#232A36] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {(
                [
                  { id: 'popular', label: t('Popüler', 'Popular') },
                  { id: 'bist', label: 'BIST' },
                  { id: 'crypto', label: t('Kripto', 'Crypto') },
                  { id: 'global', label: t('Küresel', 'Global') },
                  { id: 'commodity', label: t('Emtia', 'FX & Gold') },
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
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    watchlistTab === tab.id && !searchQuery
                      ? 'bg-slate-900 text-white dark:bg-[#1E2532] dark:text-[#FCD535]'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#1A202B]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-48 shrink-0">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('Sembol filtrele...', 'Filter symbol...')}
                className="w-full h-8 pl-8 pr-3 rounded-lg bg-slate-50 dark:bg-[#0E1219] border border-slate-200/80 dark:border-[#232A36] text-xs placeholder:text-slate-400 focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-[#232A36]">
            {visibleMarkets.length === 0 ? (
              <div className="py-14 text-center text-xs text-slate-500">
                {t('Gösterilecek enstrüman bulunamadı.', 'No instruments found.')}
              </div>
            ) : (
              visibleMarkets.map((inst) => {
                const up = inst.change24h >= 0;
                const isFav = state.watchlist.includes(inst.symbol);
                return (
                  <div
                    key={inst.symbol}
                    onClick={() =>
                      onNavigate('trade', { symbol: inst.symbol, tradeTab: 'terminal' })
                    }
                    className="h-14 px-4 sm:px-5 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-[#1A202B]/60 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWatchlist(inst.symbol);
                        }}
                        className="p-1 text-slate-300 hover:text-amber-500 cursor-pointer shrink-0"
                        aria-label="Favorite"
                      >
                        <Star
                          className={`w-3.5 h-3.5 ${
                            isFav ? 'fill-amber-400 text-amber-400' : ''
                          }`}
                        />
                      </button>
                      <AssetIcon symbol={inst.symbol} category={inst.category} size="sm" />
                      <div className="min-w-0">
                        <div className="font-display font-bold text-[13px] text-slate-900 dark:text-white flex items-center gap-1.5">
                          <span>{inst.symbol}</span>
                          {inst.category === 'bist' && (
                            <span className="text-[10px] font-mono font-semibold text-slate-400">
                              TRY
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[140px] sm:max-w-[220px]">
                          {inst.name}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 sm:gap-6 shrink-0">
                      <div className="hidden sm:block">
                        <MiniSparkline values={inst.sparkline} up={up} />
                      </div>
                      <div className="text-right font-mono tabular-nums min-w-[84px]">
                        <div className="text-[13px] font-bold text-slate-900 dark:text-white">
                          {formatInstrumentPrice(inst.priceTry, inst, state.currency, state.usdTryRate)}
                        </div>
                        <div
                          className={`text-[11px] font-semibold ${
                            up ? 'text-emerald-600 dark:text-[#0ECB81]' : 'text-rose-600 dark:text-[#F6465D]'
                          }`}
                        >
                          {formatPct(inst.change24h)}
                        </div>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-amber-500 transition-colors hidden sm:block" />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT 4 COLS: Unified 3-Tab Action Console (Quick Order | Positions | Whales) */}
        <div className="xl:col-span-4 quiet-card rounded-2xl overflow-hidden">
          {/* Segmented Console Switcher */}
          <div className="p-2 border-b border-slate-100 dark:border-[#232A36] grid grid-cols-3 gap-1 bg-slate-50/70 dark:bg-[#0E1219]">
            <button
              type="button"
              onClick={() => setConsoleTab('order')}
              className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                consoleTab === 'order'
                  ? 'bg-white dark:bg-[#1A202B] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>{t('Hızlı Emir', 'Order')}</span>
            </button>
            <button
              type="button"
              onClick={() => setConsoleTab('positions')}
              className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                consoleTab === 'positions'
                  ? 'bg-white dark:bg-[#1A202B] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <span>{t('Pozisyon', 'Positions')}</span>
              {state.positions.length > 0 && (
                <span className="font-mono text-[10px] font-bold text-emerald-600 dark:text-[#0ECB81]">
                  {state.positions.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setConsoleTab('whales')}
              className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                consoleTab === 'whales'
                  ? 'bg-white dark:bg-[#1A202B] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Radio className="w-3.5 h-3.5 text-emerald-500" />
              <span>{t('Balina', 'Whales')}</span>
            </button>
          </div>

          {/* TAB 1: CLEAN QUICK ORDER */}
          {consoleTab === 'order' && (
            <div className="p-5 space-y-4">
              {/* Mode Switch */}
              <div className="flex items-center justify-between">
                <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-[#0E1219] border border-slate-200/70 dark:border-[#232A36]">
                  <button
                    type="button"
                    onClick={() => setQuickMode('leverage')}
                    className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                      quickMode === 'leverage'
                        ? 'bg-white dark:bg-[#1E2532] text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500'
                    }`}
                  >
                    {t('Vadeli', 'Futures')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickMode('spot')}
                    className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                      quickMode === 'spot'
                        ? 'bg-white dark:bg-[#1E2532] text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500'
                    }`}
                  >
                    Spot
                  </button>
                </div>

                {quickInst && (
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate('trade', { symbol: quickInst.symbol, tradeTab: 'terminal' })
                    }
                    className="text-[11px] font-semibold text-slate-500 hover:text-amber-600 inline-flex items-center gap-0.5 cursor-pointer"
                  >
                    {t('Grafik', 'Chart')} <ArrowUpRight className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* 6 Quick Symbols */}
              <div className="grid grid-cols-3 gap-1.5">
                {QUICK_SYMBOLS.map((sym) => {
                  const active = quickSym === sym;
                  return (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => setQuickSym(sym)}
                      className={`py-1.5 px-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900 dark:bg-[#1E2532] dark:text-[#FCD535] dark:border-[#F0B90B]/40'
                          : 'bg-slate-50 dark:bg-[#0E1219] text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-[#232A36] hover:border-slate-300'
                      }`}
                    >
                      {sym}
                    </button>
                  );
                })}
              </div>

              {/* Selected Live Quote */}
              {quickInst && (
                <div className="rounded-xl bg-slate-50 dark:bg-[#0E1219] border border-slate-200/70 dark:border-[#232A36] px-3.5 py-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <AssetIcon symbol={quickInst.symbol} category={quickInst.category} size="sm" />
                    <div className="min-w-0">
                      <div className="font-display font-bold text-sm text-slate-900 dark:text-white">
                        {quickInst.symbol}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">{quickInst.name}</div>
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums shrink-0">
                    <div className="font-bold text-sm text-slate-950 dark:text-white">
                      {formatInstrumentPrice(
                        quickInst.priceTry,
                        quickInst,
                        state.currency,
                        state.usdTryRate
                      )}
                    </div>
                    <div
                      className={`text-[11px] font-semibold ${
                        quickInst.change24h >= 0 ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {formatPct(quickInst.change24h)}
                    </div>
                  </div>
                </div>
              )}

              {/* Amount Presets */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>{t('İşlem Tutarı', 'Order Size')}</span>
                  <span className="font-mono tabular-nums">
                    {t('Kasa', 'Cash')}: {formatMoney(state.cashTry, state.currency, state.usdTryRate, true)}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[10_000, 25_000, 50_000, 100_000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setQuickAmountTry(amt)}
                      className={`py-1.5 rounded-lg border font-mono text-[11px] font-semibold cursor-pointer transition-colors ${
                        quickAmountTry === amt
                          ? 'bg-amber-50 border-amber-400 text-amber-900 dark:bg-amber-500/15 dark:text-[#FCD535]'
                          : 'bg-white dark:bg-[#12161E] border-slate-200 dark:border-[#232A36] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {formatMoney(amt, state.currency, state.usdTryRate, true)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Leverage Presets */}
              {quickMode === 'leverage' && (
                <div className="space-y-1.5">
                  <div className="text-[11px] text-slate-500">{t('Kaldıraç', 'Leverage')}</div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {[3, 5, 10, 20, 50].map((lv) => (
                      <button
                        key={lv}
                        type="button"
                        onClick={() => setQuickLev(lv)}
                        className={`py-1.5 rounded-lg border font-mono text-[11px] font-semibold cursor-pointer transition-colors ${
                          quickLev === lv
                            ? 'bg-slate-900 border-slate-900 text-white dark:bg-[#1E2532] dark:text-[#FCD535]'
                            : 'bg-white dark:bg-[#12161E] border-slate-200 dark:border-[#232A36] text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {lv}x
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Execution CTA */}
              {quickMode === 'spot' ? (
                <button
                  type="button"
                  onClick={() => handleQuickExecute('SPOT_BUY')}
                  disabled={state.cashTry < 100}
                  className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Wallet className="w-4 h-4" />
                  <span>
                    {quickInst?.symbol} {t('Spot Al', 'Buy Spot')} (
                    {formatMoney(quickAmountTry, state.currency, state.usdTryRate, true)})
                  </span>
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleQuickExecute('LONG')}
                    disabled={state.cashTry < 100}
                    className="h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 text-white font-bold text-xs cursor-pointer transition-colors"
                  >
                    LONG {Math.min(quickLev, quickInst?.maxLeverage ?? quickLev)}x
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickExecute('SHORT')}
                    disabled={state.cashTry < 100}
                    className="h-11 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-45 text-white font-bold text-xs cursor-pointer transition-colors"
                  >
                    SHORT {Math.min(quickLev, quickInst?.maxLeverage ?? quickLev)}x
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: OPEN POSITIONS */}
          {consoleTab === 'positions' && (
            <div className="p-4 space-y-2.5 max-h-[410px] overflow-y-auto">
              {state.positions.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <p className="text-xs text-slate-500">
                    {t('Açık vadeli pozisyonunuz bulunmuyor.', 'No open leveraged positions yet.')}
                  </p>
                  <button
                    type="button"
                    onClick={() => setConsoleTab('order')}
                    className="px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                  >
                    {t('Hızlı Emir Aç', 'Open Quick Trade')}
                  </button>
                </div>
              ) : (
                state.positions.map((pos) => {
                  const m = marketMap[pos.symbol];
                  const cur = m?.priceTry ?? pos.entryPriceTry;
                  const pnl =
                    (pos.side === 'LONG' ? cur - pos.entryPriceTry : pos.entryPriceTry - cur) *
                    pos.quantity;
                  const roe = pos.marginTry > 0 ? (pnl / pos.marginTry) * 100 : 0;
                  return (
                    <div
                      key={pos.id}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-[#0E1219] border border-slate-200/80 dark:border-[#232A36] flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-mono font-bold ${
                              pos.side === 'LONG' ? 'text-emerald-600' : 'text-rose-600'
                            }`}
                          >
                            {pos.leverage}x {pos.side}
                          </span>
                          <span className="font-display font-bold text-xs text-slate-900 dark:text-white">
                            {pos.symbol}
                          </span>
                        </div>
                        <div
                          className={`font-mono text-xs font-bold tabular-nums mt-0.5 ${
                            pnl >= 0 ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {pnl >= 0 ? '+' : ''}
                          {formatMoney(pnl, state.currency, state.usdTryRate, true)} (
                          {formatPct(roe)})
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => closeLeveragedPosition(pos.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-semibold cursor-pointer shrink-0"
                      >
                        {t('Kapat', 'Close')}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* TAB 3: LIVE VERIFIED BINANCE WHALE FEED */}
          {consoleTab === 'whales' && (
            <div className="divide-y divide-slate-100 dark:divide-[#232A36] max-h-[410px] overflow-y-auto">
              {liveWhaleTrades.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  {t('Canlı Binance blok emirleri bekleniyor...', 'Listening for live Binance block trades...')}
                </div>
              ) : (
                liveWhaleTrades.slice(0, 8).map((w) => {
                  const isBuy = w.side === 'BUY';
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() =>
                        onNavigate('trade', { symbol: w.symbol, tradeTab: 'terminal' })
                      }
                      className="w-full px-4 py-3 hover:bg-slate-50 dark:hover:bg-[#1A202B] transition-colors flex items-center justify-between gap-2 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <AssetIcon symbol={w.symbol} category="crypto" size="xs" />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                            <span>{w.symbol}</span>
                            <span
                              className={`text-[10px] font-mono font-bold ${
                                isBuy ? 'text-emerald-600' : 'text-rose-600'
                              }`}
                            >
                              {isBuy ? t('ALIM', 'BUY') : t('SATIŞ', 'SELL')}
                            </span>
                          </div>
                          <div className="text-[10px] font-mono text-slate-500 tabular-nums">
                            {w.quantity >= 100
                              ? w.quantity.toLocaleString(lang === 'en' ? 'en-US' : 'tr-TR', { maximumFractionDigits: 1 })
                              : w.quantity.toLocaleString(lang === 'en' ? 'en-US' : 'tr-TR', { maximumFractionDigits: 3 })}{' '}
                            @ ${w.priceUsd.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                          </div>
                        </div>
                      </div>

                      <div className="text-right font-mono tabular-nums shrink-0">
                        <div
                          className={`text-xs font-bold ${
                            isBuy ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          ${Math.round(w.notionalUsd).toLocaleString('en-US')}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {new Date(w.timestamp).toLocaleTimeString(lang === 'en' ? 'en-US' : 'tr-TR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>
      </section>

      {/* =====================================================================
          4. CALM TABBED MARKET PULSE (Heatmap | News | Community)
          ===================================================================== */}
      <section className="quiet-card rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 dark:border-[#232A36] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-500" />
            <h2 className="font-display font-bold text-sm text-slate-900 dark:text-white">
              {t('Piyasa Nabzı', 'Market Pulse')}
            </h2>
          </div>

          <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-[#0E1219] border border-slate-200/70 dark:border-[#232A36]">
            {(
              [
                { id: 'heatmap', label: t('Isı Haritası', 'Heatmap') },
                { id: 'news', label: t('Haberler', 'News') },
                { id: 'chat', label: t('Topluluk', 'Community') },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPulseTab(tab.id)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  pulseTab === tab.id
                    ? 'bg-white dark:bg-[#1E2532] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 sm:p-5">
          {pulseTab === 'heatmap' && (
            <MarketHeatmapPanel
              engine={engine}
              onSelectSymbol={(sym) =>
                onNavigate('trade', { symbol: sym, tradeTab: 'terminal' })
              }
            />
          )}
          {pulseTab === 'news' && (
            <FinancialNewsFeed engine={engine} onNavigate={onNavigate} />
          )}
          {pulseTab === 'chat' && (
            <LiveMarketChat
              engine={engine}
              onSelectSymbol={(sym) =>
                onNavigate('trade', { symbol: sym, tradeTab: 'terminal' })
              }
            />
          )}
        </div>
      </section>
    </div>
  );
};
