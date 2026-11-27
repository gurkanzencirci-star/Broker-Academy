import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  Bot,
  Briefcase,
  Calculator,
  CandlestickChart,
  CheckCircle2,
  Cpu,
  Crown,
  FileBarChart2,
  FlaskConical,
  Grid2x2,
  Layers,
  Lock,
  Plus,
  Radar,
  Search,
  Trash2,
  Users,
  Wifi,
  Zap,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import {
  APP_IMAGES,
  CURATED_BASKETS,
  EXPERT_ANALYSES,
  generateLiveSignals,
} from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { NavSection, TradeSubTab } from '../types';
import {
  formatInstrumentPrice,
  formatMoney,
  formatPct,
  formatPrice,
  getInstrumentPairLabel,
} from '../utils/formatters';
import { AssetIcon } from './AssetIcon';
import { BacktestLabView } from './BacktestLabView';
import { BinanceFuturesTerminal } from './BinanceFuturesTerminal';
import { CopyTradeView } from './CopyTradeView';
import { MarketScannerView } from './MarketScannerView';
import { triggerPaywallModal } from './MonetizationAndAds';
import { MultiChartView } from './MultiChartView';
import { OptionsDeskView } from './OptionsDeskView';
import { PairCommentsSection } from './PairCommentsSection';
import { PortfolioReportView } from './PortfolioReportView';
import { ProRiskCalculatorModal } from './ProRiskCalculatorModal';
import { PropFundChallengeView } from './PropFundChallengeView';
import { QuantAnalyticsView } from './QuantAnalyticsView';
import { RiskCalculatorView } from './RiskCalculatorView';
import { TradingBotsAndIpoView } from './TradingBotsAndIpoView';

const PRO_ONLY_TRADE_TABS = new Set<TradeSubTab>([
  'options',
  'quant',
  'bots',
  'multichart',
  'backtest',
  'copytrade',
]);

interface TradeHubViewProps {
  engine: GameEngine;
  initialSymbol?: string;
  initialTab?: TradeSubTab;
  selectionNonce?: number;
  onNavigate?: (
    section: NavSection,
    opts?: { symbol?: string; tradeTab?: TradeSubTab }
  ) => void;
}

const TRADE_MODULES: {
  id: TradeSubTab;
  labelTr: string;
  labelEn: string;
  tagTr: string;
  tagEn: string;
  icon: React.ComponentType<{ className?: string }>;
  tint: string;
}[] = [
  {
    id: 'terminal',
    labelTr: 'Vadeli & Spot',
    labelEn: 'Futures & Spot',
    tagTr: '125x Canlı',
    tagEn: '125x Live',
    icon: CandlestickChart,
    tint: 'bg-amber-50 text-amber-600 border-amber-200',
  },
  {
    id: 'propfund',
    labelTr: 'Prop Fon & Hedge',
    labelEn: 'Prop & Hedge Fund',
    tagTr: '250M ₺ · 2/20',
    tagEn: '250M ₺ · 2/20',
    icon: Crown,
    tint: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    id: 'options',
    labelTr: 'Opsiyon & Varant',
    labelEn: 'Options Desk',
    tagTr: 'Call · Put · Δ',
    tagEn: 'Call · Put · Δ',
    icon: Layers,
    tint: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  {
    id: 'quant',
    labelTr: 'Quant & Analiz',
    labelEn: 'Quant Suite',
    tagTr: 'Pivot · Stres',
    tagEn: 'Pivots · Stress',
    icon: Cpu,
    tint: 'bg-amber-50 text-amber-700 border-amber-300',
  },
  {
    id: 'bots',
    labelTr: 'Bot & Halka Arz',
    labelEn: 'Bots & IPO',
    tagTr: 'Grid · DCA · Arz',
    tagEn: 'Grid · DCA · IPO',
    icon: Bot,
    tint: 'bg-emerald-50 text-emerald-700 border-emerald-300',
  },
  {
    id: 'multichart',
    labelTr: 'Çoklu Grafik',
    labelEn: 'Multi-Chart',
    tagTr: '2’li / 4’lü',
    tagEn: '2x / 4x Grid',
    icon: Grid2x2,
    tint: 'bg-sky-50 text-sky-600 border-sky-200',
  },
  {
    id: 'scanner',
    labelTr: 'Tarayıcı',
    labelEn: 'Scanner',
    tagTr: 'RSI & Trend',
    tagEn: 'RSI & Trend',
    icon: Radar,
    tint: 'bg-emerald-50 text-emerald-600 border-emerald-200',
  },
  {
    id: 'signals',
    labelTr: 'Sinyaller',
    labelEn: 'Signals',
    tagTr: 'AL / SAT',
    tagEn: 'BUY / SELL',
    icon: Zap,
    tint: 'bg-orange-50 text-orange-600 border-orange-200',
  },
  {
    id: 'portfolio',
    labelTr: 'Portföy',
    labelEn: 'Portfolio',
    tagTr: 'Sharpe · K/Z',
    tagEn: 'Sharpe · PnL',
    icon: BarChart3,
    tint: 'bg-indigo-50 text-indigo-600 border-indigo-200',
  },
  {
    id: 'copytrade',
    labelTr: 'Copy Trade',
    labelEn: 'Copy Trade',
    tagTr: 'Liderler',
    tagEn: 'Leaders',
    icon: Users,
    tint: 'bg-teal-50 text-teal-600 border-teal-200',
  },
  {
    id: 'baskets',
    labelTr: 'Sepet Yap',
    labelEn: 'Baskets',
    tagTr: 'Karma Fon',
    tagEn: 'Theme Funds',
    icon: Briefcase,
    tint: 'bg-violet-50 text-violet-600 border-violet-200',
  },
  {
    id: 'analyses',
    labelTr: 'Analizler',
    labelEn: 'Research',
    tagTr: 'Hedef Fiyat',
    tagEn: 'Targets',
    icon: FileBarChart2,
    tint: 'bg-cyan-50 text-cyan-600 border-cyan-200',
  },
  {
    id: 'backtest',
    labelTr: 'Backtest',
    labelEn: 'Backtest',
    tagTr: 'Strateji',
    tagEn: 'Strategy Lab',
    icon: FlaskConical,
    tint: 'bg-fuchsia-50 text-fuchsia-600 border-fuchsia-200',
  },
  {
    id: 'calculator',
    labelTr: '125x Hesap',
    labelEn: '125x Calc',
    tagTr: 'Likidasyon',
    tagEn: 'Liquidation',
    icon: Calculator,
    tint: 'bg-rose-50 text-rose-600 border-rose-200',
  },
];

export const TradeHubView: React.FC<TradeHubViewProps> = ({
  engine,
  initialSymbol,
  initialTab = 'terminal',
  selectionNonce = 0,
  onNavigate,
}) => {
  const {
    state,
    markets,
    marketMap,
    binanceConnected,
    buySpot,
    buyBasket,
    openLeveragedPosition,
    setDataFeedMode,
  } = engine;

  const [activeTab, setActiveTab] = useState<TradeSubTab>(initialTab);
  const [selectedSymbol, setSelectedSymbol] = useState<string>(initialSymbol || 'BTC');
  const [quickRiskCalcOpen, setQuickRiskCalcOpen] = useState(false);

  // Signals & Baskets state
  const [signalFilter, setSignalFilter] = useState<'Tümü' | 'AL' | 'SAT'>('Tümü');
  const [basketBudget, setBasketBudget] = useState<number>(100_000);
  const [customBasketName, setCustomBasketName] = useState<string>('Özel Karma Sepetim');
  const [customSymbols, setCustomSymbols] = useState<string[]>(['BTC', 'THYAO', 'GAUTRY']);
  const [customPickerSearch, setCustomPickerSearch] = useState<string>('');

  const selectCoin = (sym: string, switchToTerminal = true) => {
    const inst = marketMap[sym];
    if (!inst) return;
    setSelectedSymbol(sym);
    if (switchToTerminal) {
      setActiveTab('terminal');
    }
  };

  const isProModeActive = engine.hasPaidMembership && state.appMode === 'pro';

  const handleSelectTab = (tab: TradeSubTab) => {
    if (!isProModeActive && PRO_ONLY_TRADE_TABS.has(tab)) {
      triggerPaywallModal('pro_mode');
      return;
    }
    setActiveTab(tab);
  };

  useEffect(() => {
    if (!isProModeActive && PRO_ONLY_TRADE_TABS.has(activeTab)) {
      setActiveTab('terminal');
    }
  }, [isProModeActive, activeTab]);

  useEffect(() => {
    if (initialSymbol && marketMap[initialSymbol]) {
      setSelectedSymbol(initialSymbol);
      if (initialTab) {
        if (!isProModeActive && PRO_ONLY_TRADE_TABS.has(initialTab)) {
          setActiveTab('terminal');
        } else {
          setActiveTab(initialTab);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSymbol, selectionNonce]);

  useEffect(() => {
    if (initialTab) {
      if (!isProModeActive && PRO_ONLY_TRADE_TABS.has(initialTab)) {
        triggerPaywallModal('pro_mode');
        setActiveTab('terminal');
      } else {
        setActiveTab(initialTab);
      }
    }
  }, [initialTab, isProModeActive]);

  const { t, maskMoney } = useAppSettings();

  // Live 1:1 BIST 100 composite benchmark (falls back to BIST average only while syncing)
  const bistIndex = useMemo(() => {
    const bistLive = marketMap['BIST100'];
    if (bistLive) {
      return { pts: bistLive.priceTry, changePct: bistLive.change24h };
    }
    const bistList = markets.filter((m) => m.category === 'bist');
    const avgPct =
      bistList.length > 0
        ? bistList.reduce((acc, m) => acc + m.change24h, 0) / bistList.length
        : 0;
    const basePts = 10_245.6 * (1 + avgPct / 100);
    return { pts: basePts, changePct: avgPct };
  }, [markets, marketMap]);

  const liveSignals = useMemo(() => {
    const all = generateLiveSignals(markets);
    if (signalFilter === 'AL') return all.filter((s) => s.recommendedSide === 'LONG');
    if (signalFilter === 'SAT') return all.filter((s) => s.recommendedSide === 'SHORT');
    return all;
  }, [markets, signalFilter]);

  type TradeWorkspaceGroup = 'desk' | 'derivatives' | 'analytics' | 'portfolio';

  const WORKSPACE_GROUPS: {
    id: TradeWorkspaceGroup;
    titleTr: string;
    titleEn: string;
    subtitleTr: string;
    subtitleEn: string;
    tabs: TradeSubTab[];
    icon: React.ComponentType<{ className?: string }>;
    image: string;
    accent: string;
  }[] = [
    {
      id: 'desk',
      titleTr: 'İşlem & Prop Masası',
      titleEn: 'Trading & Prop Desk',
      subtitleTr: '125x Vadeli, Prop Sınavı, Hedge Fon & Grafik',
      subtitleEn: '125x Futures, Prop Exam, Hedge Fund & Chart',
      tabs: ['terminal', 'propfund', 'multichart', 'calculator'],
      icon: CandlestickChart,
      image: APP_IMAGES.propFundDesk,
      accent: '#FCD535',
    },
    {
      id: 'derivatives',
      titleTr: 'Türev & Otomasyon',
      titleEn: 'Derivatives & Bots',
      subtitleTr: 'Opsiyonlar, Grid Bot, IPO & Copy Trade',
      subtitleEn: 'Options, Grid Bots, IPO & Copy Trade',
      tabs: ['options', 'bots', 'copytrade'],
      icon: Bot,
      image: APP_IMAGES.optionsDesk,
      accent: '#A855F7',
    },
    {
      id: 'analytics',
      titleTr: 'Analiz & Sinyaller',
      titleEn: 'Analytics & Signals',
      subtitleTr: 'Canlı Sinyal, Tarayıcı, Quant & Rapor',
      subtitleEn: 'Live Signals, Scanner, Quant & Research',
      tabs: ['signals', 'scanner', 'quant', 'analyses'],
      icon: Cpu,
      image: APP_IMAGES.signalsBanner,
      accent: '#38BDF8',
    },
    {
      id: 'portfolio',
      titleTr: 'Portföy & Strateji',
      titleEn: 'Portfolio & Strategy',
      subtitleTr: 'K/Z Bilançosu, Tema Fonları & Backtest',
      subtitleEn: 'P&L Report, Theme Baskets & Backtest',
      tabs: ['portfolio', 'baskets', 'backtest'],
      icon: Briefcase,
      image: APP_IMAGES.wealthBaskets,
      accent: '#0ECB81',
    },
  ];

  const activeGroupObj =
    WORKSPACE_GROUPS.find((g) => g.tabs.includes(activeTab)) ?? WORKSPACE_GROUPS[0];
  const btcQuote = marketMap['BTC'];
  const usdQuote = marketMap['USDTRY'];

  return (
    <div className="space-y-3.5 animate-page-enter">
      {/* =====================================================================
          SLEEK INSTITUTIONAL EXCHANGE COMMAND BAR (Minimal Chrome, Max Chart Area)
          ===================================================================== */}
      <div className="rounded-2xl bg-[#0C111B] border border-white/[0.08] overflow-hidden">
        {/* Row 1: Workspace Pillars + Live Benchmarks + Feed & Risk Controls */}
        <div className="px-3.5 sm:px-4 py-2.5 border-b border-white/[0.06] flex flex-wrap items-center justify-between gap-2.5">
          {/* Left: 4 Exchange Workspaces */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {WORKSPACE_GROUPS.map((grp) => {
              const Icon = grp.icon;
              const isSelected = activeGroupObj.id === grp.id;
              const badgeText =
                grp.id === 'desk' && state.positions.length > 0
                  ? `${state.positions.length}`
                  : grp.id === 'derivatives' &&
                    state.gridBots.filter((b) => b.status === 'active').length > 0
                  ? `${state.gridBots.filter((b) => b.status === 'active').length}`
                  : null;
              const allGroupTabsPro = grp.tabs.every((tabId) => PRO_ONLY_TRADE_TABS.has(tabId));
              const groupLocked = !isProModeActive && allGroupTabsPro;

              return (
                <button
                  key={grp.id}
                  type="button"
                  onClick={() => {
                    if (groupLocked) {
                      triggerPaywallModal('pro_mode');
                      return;
                    }
                    if (!grp.tabs.includes(activeTab)) {
                      const firstAllowed =
                        grp.tabs.find((tabId) => isProModeActive || !PRO_ONLY_TRADE_TABS.has(tabId)) ??
                        'terminal';
                      handleSelectTab(firstAllowed);
                    }
                  }}
                  className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 border ${
                    isSelected
                      ? 'bg-[#172033] text-[#F5D37A] border-[#F5D37A]/40'
                      : 'bg-transparent border-transparent text-[#8D98A9] hover:bg-white/[0.04] hover:text-white'
                  }`}
                >
                  {groupLocked ? (
                    <Lock className="w-3.5 h-3.5 text-[#F5D37A]" />
                  ) : (
                    <Icon className="w-3.5 h-3.5" />
                  )}
                  <span>{t(grp.titleTr, grp.titleEn)}</span>
                  {badgeText && (
                    <span className="px-1.5 py-0.5 rounded bg-[#0ECB81]/20 text-[#0ECB81] font-mono text-[10px] font-extrabold tabular-nums leading-none">
                      {badgeText}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right: Benchmarks + Cash + Risk Calc + Live Feed */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="hidden 2xl:flex items-center gap-3 px-3 h-8 rounded-lg bg-[#070A10] border border-white/[0.06] text-[11px] font-mono tabular-nums">
              <span className="flex items-center gap-1.5">
                <span className="font-sans text-[10px] font-semibold text-[#7D8899]">BIST 100</span>
                <span className="font-bold text-white">
                  {bistIndex.pts.toLocaleString('tr-TR', { maximumFractionDigits: 1 })}
                </span>
                <span className={bistIndex.changePct >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'}>
                  {formatPct(bistIndex.changePct)}
                </span>
              </span>
              {btcQuote && (
                <>
                  <span className="text-white/15">|</span>
                  <button
                    type="button"
                    onClick={() => selectCoin('BTC', true)}
                    className="flex items-center gap-1.5 hover:opacity-80 cursor-pointer"
                  >
                    <span className="font-sans text-[10px] font-semibold text-[#7D8899]">BTC</span>
                    <span className="font-bold text-white">
                      {formatInstrumentPrice(btcQuote.priceTry, btcQuote, state.currency, state.usdTryRate)}
                    </span>
                    <span className={btcQuote.change24h >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'}>
                      {formatPct(btcQuote.change24h)}
                    </span>
                  </button>
                </>
              )}
              {usdQuote && (
                <>
                  <span className="text-white/15">|</span>
                  <span className="flex items-center gap-1">
                    <span className="font-sans text-[10px] font-semibold text-[#7D8899]">USD/TRY</span>
                    <span className="font-bold text-white">{state.usdTryRate.toFixed(2)} ₺</span>
                  </span>
                </>
              )}
            </div>

            <div className="h-8 px-2.5 rounded-lg bg-[#070A10] border border-white/[0.06] text-[11px] font-mono tabular-nums flex items-center gap-1.5">
              <span className="font-sans text-[10px] text-[#7D8899]">{t('Kasa', 'Cash')}</span>
              <span className="font-bold text-[#F5D37A]">
                {maskMoney(formatMoney(state.cashTry, state.currency, state.usdTryRate, true))}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setQuickRiskCalcOpen(true)}
              className="h-8 px-2.5 rounded-lg bg-[#141C2B] hover:bg-[#1C273D] border border-[#F5D37A]/30 text-[11px] font-bold text-[#F5D37A] flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t('Risk Hesapla', 'Risk Calc')}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setDataFeedMode(state.dataFeedMode === 'binance' ? 'simulation' : 'binance')
              }
              className="h-8 px-2.5 rounded-lg bg-[#070A10] border border-white/[0.08] hover:border-[#F5D37A]/45 text-[11px] font-semibold text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
            >
              {state.dataFeedMode === 'binance' ? (
                <>
                  <Wifi className={`w-3.5 h-3.5 ${binanceConnected ? 'text-[#0ECB81]' : 'text-[#F5D37A]'}`} />
                  <span className="hidden sm:inline">
                    {binanceConnected ? t('1:1 Canlı', '1:1 Live') : t('Bağlanıyor', 'Syncing')}
                  </span>
                </>
              ) : (
                <>
                  <Cpu className="w-3.5 h-3.5 text-[#F5D37A]" />
                  <span className="hidden sm:inline">{t('Simülasyon', 'Sim')}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Row 2: Active Workspace Sub-Tools + Inline Lite Upgrade Trigger */}
        <div className="px-3.5 sm:px-4 py-2 bg-[#080C14] flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1.5 shrink-0">
            {activeGroupObj.tabs.map((tabId) => {
              const mod = TRADE_MODULES.find((m) => m.id === tabId);
              if (!mod) return null;
              const Icon = mod.icon;
              const active = activeTab === mod.id;
              const isLocked = !isProModeActive && PRO_ONLY_TRADE_TABS.has(mod.id);
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => handleSelectTab(mod.id)}
                  className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 border ${
                    active
                      ? 'gold-gradient text-[#07090D] border-[#FCD535] shadow-[0_4px_14px_-6px_rgba(252,213,53,0.45)]'
                      : isLocked
                      ? 'bg-[#0C111B] border-[#F5D37A]/20 text-[#9AA6B8] hover:border-[#F5D37A]/50 hover:text-[#F5D37A]'
                      : 'bg-[#111724] border-white/[0.07] text-[#C8D0DC] hover:bg-[#182032] hover:text-white'
                  }`}
                >
                  {isLocked ? (
                    <Lock className="w-3.5 h-3.5 shrink-0 text-[#F5D37A]" />
                  ) : (
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{t(mod.labelTr, mod.labelEn)}</span>
                  <span
                    className={`hidden md:inline font-mono text-[10px] ${
                      active ? 'text-[#07090D]/75 font-bold' : 'text-[#7D8899]'
                    }`}
                  >
                    · {t(mod.tagTr, mod.tagEn)}
                  </span>
                </button>
              );
            })}
          </div>

          {!isProModeActive && (
            <button
              type="button"
              onClick={() => {
                if (engine.hasPaidMembership) {
                  engine.setAppMode('pro');
                } else {
                  triggerPaywallModal('pro_mode');
                }
              }}
              className="h-8 px-3 rounded-lg bg-[#F5D37A]/15 hover:bg-[#F5D37A]/25 border border-[#F5D37A]/40 text-[#F5D37A] font-extrabold text-[11px] flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap transition-colors"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>
                {engine.hasPaidMembership
                  ? t('125x PRO Moda Geç', 'Switch to PRO')
                  : t('125x Vadeli PRO Aç', 'Unlock 125x PRO')}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: 1:1 BINANCE FUTURES (USDⓈ-M / COIN-M) & SPOT PRO TERMINAL */}
      {activeTab === 'terminal' && (
        <BinanceFuturesTerminal
          engine={engine}
          selectedSymbol={selectedSymbol}
          onSelectSymbol={(sym) => selectCoin(sym, false)}
          onOpenTab={(tab) => handleSelectTab(tab)}
          onNavigate={onNavigate}
        />
      )}

      {/* TAB 1P: PROP FIRM FUNDED EXAMS & ZNCQUANT 2/20 HEDGE FUND MANAGER */}
      {activeTab === 'propfund' && <PropFundChallengeView engine={engine} />}

      {/* TAB 1A: LIVE BLACK-SCHOLES OPTIONS & WARRANTS DESK */}
      {activeTab === 'options' && (
        <OptionsDeskView
          engine={engine}
          initialSymbol={selectedSymbol}
          onJumpToSymbol={(sym) => selectCoin(sym, true)}
        />
      )}

      {/* TAB 1B: INSTITUTIONAL QUANT & DERIVATIVES ANALYTICS SUITE */}
      {activeTab === 'quant' && (
        <QuantAnalyticsView
          engine={engine}
          selectedSymbol={selectedSymbol}
          onSelectSymbol={(sym) => selectCoin(sym, true)}
        />
      )}

      {/* TAB 1C: ALGORITHMIC GRID BOTS, AUTO-DCA, MARKET IPO LAUNCHPAD & 0% SWAP */}
      {activeTab === 'bots' && (
        <TradingBotsAndIpoView
          engine={engine}
          selectedSymbol={selectedSymbol}
          onSelectSymbol={(sym) => selectCoin(sym, true)}
        />
      )}

      {/* LIVE COMMENTS & ANALYSIS UNDER OPTIONS / QUANT / BOTS FOR ACTIVE PAIR */}
      {(activeTab === 'options' || activeTab === 'quant' || activeTab === 'bots') &&
        (marketMap[selectedSymbol] ?? markets[0]) && (
          <PairCommentsSection
            instrument={marketMap[selectedSymbol] ?? markets[0]}
            pairLabel={getInstrumentPairLabel(
              marketMap[selectedSymbol] ?? markets[0],
              'spot',
              state.currency
            )}
            candles={[]}
            currency={state.currency}
            usdTryRate={state.usdTryRate}
            playerName={state.playerName}
          />
        )}

      {/* TAB 2: CANLI AL-SAT SİNYALLERİ */}
      {activeTab === 'signals' && (
        <div className="space-y-5">
          <div className="media-hero-dark relative rounded-2xl overflow-hidden border border-[#2B3139] min-h-[168px] flex items-end">
            <img
              src={APP_IMAGES.signalsBanner}
              alt="Canlı Al-Sat Sinyalleri ve Teknik Radar"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/80 to-transparent" />
            <div className="relative z-10 p-6 flex flex-wrap items-end justify-between gap-4 w-full">
              <div>
                <div className="text-xs font-semibold text-[#0ECB81]">
                  CANLI TEKNİK SİNYAL RADARI · SIFIR MALİYET
                </div>
                <h2 className="font-display font-bold text-2xl text-[#EAECEF] mt-0.5">
                  Anlık Al-Sat Sinyalleri &amp; Hedef Seviyeleri
                </h2>
                <p className="text-xs text-[#B7BDC6] mt-1 max-w-xl">
                  Her sinyal gerçek zamanlı fiyat momentumu, RSI ve volatilite bandından üretilir. Tek tıkla TP/SL ayarlı pozisyon açabilirsin.
                </p>
              </div>

              <div className="flex items-center gap-1.5 bg-[#0B0E11]/90 border border-[#2B3139] p-1 rounded-xl">
                {(['Tümü', 'AL', 'SAT'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setSignalFilter(f)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      signalFilter === f
                        ? 'gold-gradient text-[#0B0E11]'
                        : 'text-[#EAECEF] hover:bg-[#1E2329]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {liveSignals.map((sig) => {
              const isLong = sig.recommendedSide === 'LONG';
              const inst = marketMap[sig.symbol];
              return (
                <div
                  key={sig.symbol}
                  className="surface-panel rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-[#474D57] transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => selectCoin(sig.symbol, true)}
                        className="flex items-center gap-2.5 text-left cursor-pointer"
                      >
                        <AssetIcon symbol={sig.symbol} category={inst?.category} size="sm" />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-display font-bold text-lg text-[#EAECEF] hover:text-[#FCD535]">
                              {sig.symbol}
                            </span>
                            <span
                              className={`text-xs font-bold ${
                                isLong ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                              }`}
                            >
                              {sig.strength}
                            </span>
                          </div>
                          <div className="text-xs text-[#848E9C]">
                            {sig.name} · {sig.timeframe}
                          </div>
                        </div>
                      </button>

                      <div className="text-right font-mono tabular-nums">
                        <div className="text-base font-bold text-[#EAECEF]">
                          {formatPrice(sig.priceTry, state.currency, state.usdTryRate)}
                        </div>
                        <div className="text-[11px] text-[#FCD535]">
                          Güven %{sig.confidencePct} · RSI {sig.rsiEstimate}
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-[#B7BDC6] mt-3 leading-relaxed">
                      {sig.trendNote}
                    </p>

                    <div className="mt-3 grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
                      <div className="p-2 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
                        <div className="text-[10px] font-sans text-[#0ECB81]">HEDEF 1</div>
                        <div className="font-bold text-[#EAECEF] mt-0.5">
                          {formatPrice(sig.tp1Try, state.currency, state.usdTryRate)}
                        </div>
                      </div>
                      <div className="p-2 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
                        <div className="text-[10px] font-sans text-[#FCD535]">HEDEF 2</div>
                        <div className="font-bold text-[#EAECEF] mt-0.5">
                          {formatPrice(sig.tp2Try, state.currency, state.usdTryRate)}
                        </div>
                      </div>
                      <div className="p-2 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
                        <div className="text-[10px] font-sans text-[#F6465D]">STOP-LOSS</div>
                        <div className="font-bold text-[#EAECEF] mt-0.5">
                          {formatPrice(sig.slTry, state.currency, state.usdTryRate)}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#2B3139]">
                    <button
                      type="button"
                      onClick={() => {
                        const safeMargin = Math.min(
                          state.cashTry * 0.9,
                          Math.max(500, Math.min(state.cashTry * 0.1, 50_000))
                        );
                        openLeveragedPosition({
                          symbol: sig.symbol,
                          side: sig.recommendedSide,
                          leverage: sig.suggestedLeverage,
                          marginTry: safeMargin,
                          marginMode: 'isolated',
                          takeProfitTry: sig.tp1Try,
                          stopLossTry: sig.slTry,
                        });
                      }}
                      disabled={state.cashTry < 100}
                      className={`py-2.5 rounded-xl font-bold text-xs cursor-pointer disabled:opacity-40 ${
                        isLong ? 'bg-[#0ECB81] text-[#0B0E11]' : 'bg-[#F6465D] text-white'
                      }`}
                    >
                      Sinyali Uygula ({sig.suggestedLeverage}x)
                    </button>
                    <button
                      type="button"
                      onClick={() => selectCoin(sig.symbol, true)}
                      className="py-2.5 rounded-xl bg-[#1E2329] border border-[#2B3139] hover:border-[#FCD535]/60 text-xs font-semibold text-[#EAECEF] cursor-pointer"
                    >
                      Grafikte İncele
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: SEPET YAPMA */}
      {activeTab === 'baskets' && (
        <div className="space-y-6">
          <div className="media-hero-dark relative rounded-2xl overflow-hidden border border-[#2B3139] min-h-[164px] flex items-end shadow-lg">
            <img
              src={APP_IMAGES.wealthBaskets}
              alt="Özel Varlık ve Tematik Yatırım Sepetleri"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-55"
            />
            <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/84 to-[#0B0E11]/45" />
            <div className="relative z-10 w-full p-5 sm:p-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#FCD535]">
                  ÖZEL VARLIK YÖNETİMİ · TEMATİK FON &amp; KARMA SEPETLER
                </div>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white mt-1">
                  Tek Tıkla Yatırım Sepeti Oluştur
                </h2>
                <p className="text-xs text-[#EAECEF]/85 mt-1 max-w-xl">
                  Bütçeni seç, ister hazır uzman sepetlerini tek tıkla satın al ister kendi özel karma fonunu anında kur.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 bg-[#0B0E11]/85 border border-white/15 backdrop-blur-md p-2 rounded-xl">
                <span className="text-xs text-[#B7BDC6] px-1">Sepet Bütçesi:</span>
                {[25_000, 100_000, 250_000, 1_000_000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setBasketBudget(amt)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                      basketBudget === amt
                        ? 'gold-gradient text-[#0B0E11]'
                        : 'bg-[#181A20] border border-[#2B3139] text-[#EAECEF]'
                    }`}
                  >
                    {formatMoney(amt, state.currency, state.usdTryRate, true)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {CURATED_BASKETS.map((basket) => {
              const palette = ['#FCD535', '#0ECB81', '#38BDF8', '#A78BFA', '#F97316'];
              const circ = 2 * Math.PI * 20;
              let accOffset = 0;
              return (
              <div
                key={basket.id}
                className="surface-panel rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-semibold" style={{ color: basket.themeColor }}>
                          {basket.riskLevel}
                        </span>
                        <span className="text-[#474D57]">·</span>
                        <span className="font-mono font-bold text-[#0ECB81]">
                          {basket.expectedAnnualPct}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-lg text-[#EAECEF] mt-1">
                        {basket.name}
                      </h3>
                      <p className="text-xs text-[#848E9C] mt-1">{basket.subtitle}</p>
                    </div>

                    {/* Visual SVG Mini Donut Allocation Ring */}
                    <div className="relative w-14 h-14 shrink-0">
                      <svg viewBox="0 0 52 52" className="w-14 h-14 -rotate-90">
                        <circle
                          cx="26"
                          cy="26"
                          r="20"
                          fill="none"
                          stroke="rgba(255,255,255,0.08)"
                          strokeWidth="6"
                        />
                        {basket.items.map((it, idx) => {
                          const segLen = (it.weightPct / 100) * circ;
                          const dashOffset = -accOffset;
                          accOffset += segLen;
                          return (
                            <circle
                              key={it.symbol}
                              cx="26"
                              cy="26"
                              r="20"
                              fill="none"
                              stroke={palette[idx % palette.length]}
                              strokeWidth="6"
                              strokeDasharray={`${segLen.toFixed(2)} ${circ.toFixed(2)}`}
                              strokeDashoffset={dashOffset.toFixed(2)}
                            />
                          );
                        })}
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center font-mono text-[10px] font-extrabold text-white">
                        {basket.items.length}x
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 h-2 w-full rounded-full overflow-hidden flex gap-0.5 bg-[#0B0E11]">
                    {basket.items.map((it, idx) => (
                      <div
                        key={it.symbol}
                        style={{
                          width: `${it.weightPct}%`,
                          backgroundColor: palette[idx % palette.length],
                        }}
                      />
                    ))}
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs font-mono tabular-nums">
                    {basket.items.map((it) => {
                      const m = marketMap[it.symbol];
                      return (
                        <button
                          key={it.symbol}
                          type="button"
                          onClick={() => selectCoin(it.symbol, true)}
                          className="w-full flex items-center justify-between hover:bg-[#1E2329] rounded px-1 py-0.5 cursor-pointer"
                        >
                          <span className="flex items-center gap-1.5 text-[#EAECEF] font-semibold">
                            <AssetIcon symbol={it.symbol} category={m?.category} size="xs" />
                            <span>{it.symbol}</span>
                            <span className="font-sans text-[11px] text-[#848E9C] font-normal">
                              {m?.name}
                            </span>
                          </span>
                          <span className="text-[#FCD535]">
                            %{it.weightPct} (
                            {formatMoney(
                              (basketBudget * it.weightPct) / 100,
                              state.currency,
                              state.usdTryRate,
                              true
                            )}
                            )
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const allocs = basket.items.map((it) => ({
                      symbol: it.symbol,
                      amountTry: (basketBudget * it.weightPct) / 100,
                    }));
                    buyBasket(allocs, basket.name);
                  }}
                  disabled={state.cashTry < basketBudget}
                  className="w-full py-3 rounded-xl gold-gradient text-[#0B0E11] font-bold text-xs disabled:opacity-40 cursor-pointer"
                >
                  Sepeti Satın Al ·{' '}
                  {formatMoney(basketBudget, state.currency, state.usdTryRate, true)}
                </button>
              </div>
              );
            })}
          </div>

          <div className="surface-panel rounded-2xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 space-y-3">
              <h3 className="font-display font-bold text-base text-[#FCD535]">
                Kendi Özel Sepetini Tasarla
              </h3>
              <input
                type="text"
                value={customBasketName}
                onChange={(e) => setCustomBasketName(e.target.value)}
                className="w-full bg-[#0B0E11] border border-[#2B3139] rounded-xl px-3.5 py-2 text-sm text-[#EAECEF] focus:outline-none focus:border-[#FCD535]"
              />
              <div className="relative">
                <Search className="w-4 h-4 text-[#848E9C] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={customPickerSearch}
                  onChange={(e) => setCustomPickerSearch(e.target.value)}
                  placeholder="Sepete eklenecek varlık ara (ETH, ASELS, BRENT)..."
                  className="w-full bg-[#0B0E11] border border-[#2B3139] rounded-xl pl-9 pr-3 py-2 text-xs text-[#EAECEF] focus:outline-none focus:border-[#FCD535]"
                />
              </div>
              <div className="max-h-48 overflow-y-auto divide-y divide-[#2B3139]/60 rounded-xl border border-[#2B3139] bg-[#0B0E11]">
                {markets
                  .filter(
                    (m) =>
                      !customPickerSearch ||
                      m.symbol.toLowerCase().includes(customPickerSearch.toLowerCase()) ||
                      m.name.toLowerCase().includes(customPickerSearch.toLowerCase())
                  )
                  .slice(0, 24)
                  .map((m) => {
                    const added = customSymbols.includes(m.symbol);
                    return (
                      <button
                        key={m.symbol}
                        type="button"
                        onClick={() => {
                          if (added) {
                            setCustomSymbols((prev) => prev.filter((s) => s !== m.symbol));
                          } else if (customSymbols.length < 8) {
                            setCustomSymbols((prev) => [...prev, m.symbol]);
                          }
                        }}
                        className="w-full px-3 py-2 flex items-center justify-between text-xs hover:bg-[#1E2329] cursor-pointer"
                      >
                        <span className="flex items-center gap-2 text-[#EAECEF] font-semibold">
                          <AssetIcon symbol={m.symbol} category={m.category} size="xs" />
                          <span>{m.symbol}</span>
                          <span className="text-[#848E9C] font-normal">· {m.name}</span>
                        </span>
                        {added ? (
                          <CheckCircle2 className="w-4 h-4 text-[#0ECB81]" />
                        ) : (
                          <Plus className="w-4 h-4 text-[#FCD535]" />
                        )}
                      </button>
                    );
                  })}
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between gap-4">
              <div>
                <div className="text-xs text-[#848E9C] mb-2">
                  Seçili Varlıklar ({customSymbols.length}/8) — Eşit Ağırlıklı Dağıtım
                </div>
                {customSymbols.length === 0 ? (
                  <div className="p-6 text-center text-xs text-[#848E9C] bg-[#0B0E11] rounded-xl">
                    Soldaki listeden en az 1 varlık seç.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {customSymbols.map((sym) => {
                      const share = basketBudget / customSymbols.length;
                      return (
                        <div
                          key={sym}
                          className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139] flex items-center justify-between"
                        >
                          <div className="flex items-center gap-2">
                            <AssetIcon
                              symbol={sym}
                              category={marketMap[sym]?.category}
                              size="xs"
                            />
                            <div>
                              <div className="font-bold text-sm text-[#EAECEF]">{sym}</div>
                              <div className="text-[11px] font-mono text-[#0ECB81]">
                                {formatMoney(share, state.currency, state.usdTryRate, true)} (%
                                {(100 / customSymbols.length).toFixed(0)})
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setCustomSymbols((prev) => prev.filter((s) => s !== sym))
                            }
                            className="text-[#848E9C] hover:text-[#F6465D] cursor-pointer"
                            aria-label="Kaldır"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  if (customSymbols.length === 0) return;
                  const each = basketBudget / customSymbols.length;
                  buyBasket(
                    customSymbols.map((sym) => ({ symbol: sym, amountTry: each })),
                    customBasketName || 'Özel Sepet'
                  );
                }}
                disabled={customSymbols.length === 0 || state.cashTry < basketBudget}
                className="w-full py-3.5 rounded-xl gold-gradient text-[#0B0E11] font-bold text-sm disabled:opacity-40 cursor-pointer"
              >
                Özel Sepetimi Kur (
                {formatMoney(basketBudget, state.currency, state.usdTryRate, true)})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: UZMAN ANALİZLERİ */}
      {activeTab === 'analyses' && (
        <div className="space-y-5">
          <div className="media-hero-dark relative rounded-2xl overflow-hidden border border-[#2B3139] min-h-[156px] flex items-end shadow-lg">
            <img
              src={APP_IMAGES.researchDesk}
              alt="Kurumsal Araştırma ve Hedef Fiyat Raporları"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-55"
            />
            <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/84 to-[#0B0E11]/45" />
            <div className="relative z-10 w-full p-5 sm:p-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#FCD535]">
                  KURUMSAL ARAŞTIRMA MASASI · CANLI HEDEF FİYAT RAPORLARI
                </div>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white mt-1">
                  Stratejist Hedef Fiyatları, Destek &amp; Direnç Haritası
                </h2>
                <p className="text-xs text-[#EAECEF]/85 mt-1 max-w-2xl">
                  Tüm hedef fiyatlar, destek ve direnç bantları canlı 1:1 piyasa fiyatları üzerinden dinamik olarak güncellenir.
                </p>
              </div>
              <div className="px-3.5 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-md font-mono text-xs text-white tabular-nums">
                <span className="text-[#B7BDC6] font-sans">Aktif Rapor: </span>
                <strong className="text-[#0ECB81]">{EXPERT_ANALYSES.length} Kurumsal Dosya</strong>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {EXPERT_ANALYSES.map((report) => {
            const m = marketMap[report.symbol];
            const livePrice = m?.priceTry ?? 100;
            const targetPrice = livePrice * report.targetMultiplier;
            const upsidePct = (report.targetMultiplier - 1) * 100;
            const supportPrice = livePrice * report.supportMult;
            const resistancePrice = livePrice * report.resistanceMult;
            const rangeMin = supportPrice;
            const rangeMax = Math.max(targetPrice, resistancePrice);
            const livePosPct = Math.max(
              8,
              Math.min(92, ((livePrice - rangeMin) / Math.max(1e-6, rangeMax - rangeMin)) * 100)
            );
            const resPosPct = Math.max(
              livePosPct + 6,
              Math.min(96, ((resistancePrice - rangeMin) / Math.max(1e-6, rangeMax - rangeMin)) * 100)
            );

            return (
              <div
                key={report.id}
                className="surface-panel rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-[#848E9C]">
                        <strong className="text-[#EAECEF]">{report.analystName}</strong> ·{' '}
                        {report.analystRole}
                      </div>
                      <button
                        type="button"
                        onClick={() => selectCoin(report.symbol, true)}
                        className="flex items-center gap-2 mt-1.5 cursor-pointer"
                      >
                        <AssetIcon symbol={report.symbol} category={m?.category} size="sm" />
                        <span className="font-display font-bold text-xl text-[#FCD535]">
                          {report.symbol}
                        </span>
                        <span className="text-sm text-[#B7BDC6]">{m?.name}</span>
                        <span className="text-xs font-bold text-[#0ECB81]">· {report.rating}</span>
                      </button>
                    </div>

                    <div className="text-right font-mono tabular-nums">
                      <div className="text-[11px] text-[#848E9C]">HEDEF FİYAT</div>
                      <div className="text-base font-bold text-[#0ECB81]">
                        {formatPrice(targetPrice, state.currency, state.usdTryRate)}
                      </div>
                      <div className="text-xs font-bold text-[#0ECB81]">
                        +%{upsidePct.toFixed(0)} Potansiyel
                      </div>
                    </div>
                  </div>

                  <h3 className="font-display font-bold text-base text-[#EAECEF] leading-snug">
                    {report.headline}
                  </h3>
                  <p className="text-xs text-[#B7BDC6] leading-relaxed">{report.summary}</p>

                  <div className="grid grid-cols-3 gap-2 text-xs font-mono tabular-nums pt-1">
                    <div className="p-2.5 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
                      <div className="text-[10px] font-sans text-[#848E9C]">DESTEK</div>
                      <div className="font-bold text-[#F6465D] mt-0.5">
                        {formatPrice(supportPrice, state.currency, state.usdTryRate)}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#0B0E11] border border-[#FCD535]/35">
                      <div className="text-[10px] font-sans text-[#FCD535]">ANLIK FİYAT</div>
                      <div className="font-bold text-[#EAECEF] mt-0.5">
                        {formatPrice(livePrice, state.currency, state.usdTryRate)}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
                      <div className="text-[10px] font-sans text-[#848E9C]">DİRENÇ</div>
                      <div className="font-bold text-[#0ECB81] mt-0.5">
                        {formatPrice(resistancePrice, state.currency, state.usdTryRate)}
                      </div>
                    </div>
                  </div>

                  {/* Visual Support -> Live -> Resistance -> Target Price Range Bar */}
                  <div className="pt-1 space-y-1.5">
                    <div className="relative h-2 rounded-full bg-[#0B0E11] border border-[#2B3139] overflow-hidden">
                      <div
                        className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#F6465D] via-[#FCD535] to-[#0ECB81] opacity-80"
                        style={{ width: `${livePosPct}%` }}
                      />
                      <div
                        className="absolute top-0 bottom-0 w-1 bg-white shadow"
                        style={{ left: `calc(${livePosPct}% - 2px)` }}
                        title="Anlık Fiyat"
                      />
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-[#38BDF8]"
                        style={{ left: `${resPosPct}%` }}
                        title="Direnç"
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-mono text-[#848E9C] tabular-nums">
                      <span className="text-[#F6465D]">Destek</span>
                      <span className="text-[#FCD535]">Anlık Konum</span>
                      <span className="text-[#0ECB81]">Hedef (+%{upsidePct.toFixed(0)})</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 text-[11px] text-[#848E9C]">
                    {report.catalysts.map((c, idx) => (
                      <span key={idx}>• {c}</span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#2B3139]">
                  <span className="text-xs text-[#848E9C]">Vade: {report.horizon}</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const amount = Math.min(
                          state.cashTry * 0.9,
                          Math.max(500, Math.min(state.cashTry * 0.15, 75_000))
                        );
                        buySpot(report.symbol, amount);
                      }}
                      disabled={state.cashTry < 100}
                      className="px-4 py-2 rounded-xl gold-gradient text-[#0B0E11] font-bold text-xs cursor-pointer disabled:opacity-40"
                    >
                      1 Tık Spot Al
                    </button>
                    <button
                      type="button"
                      onClick={() => selectCoin(report.symbol, true)}
                      className="px-3.5 py-2 rounded-xl bg-[#1E2329] border border-[#2B3139] hover:border-[#FCD535]/50 text-xs font-semibold text-[#EAECEF] flex items-center gap-1 cursor-pointer"
                    >
                      Terminale Git
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          </div>
        </div>
      )}

      {/* TAB 5: LİKİDASYON & RİSK HESAPLAYICI */}
      {activeTab === 'calculator' && (
        <RiskCalculatorView
          engine={engine}
          onJumpToTrade={(sym) => selectCoin(sym, true)}
        />
      )}

      {/* TAB 6: PORTFÖY & DETAYLI RAPORLAMA */}
      {activeTab === 'portfolio' && (
        <PortfolioReportView
          engine={engine}
          onNavigate={(sec, opts) => {
            if (opts?.symbol) selectCoin(opts.symbol, true);
            if (sec === 'trade' && opts?.tradeTab) {
              setActiveTab(opts.tradeTab);
            } else {
              onNavigate?.(sec, opts);
            }
          }}
        />
      )}

      {/* TAB 7: COPY TRADE & CANLI ANALİSTLER */}
      {activeTab === 'copytrade' && (
        <CopyTradeView
          engine={engine}
          onJumpToSymbol={(sym) => selectCoin(sym, true)}
        />
      )}

      {/* TAB 8: ÇOKLU GRAFİK DÜZENİ (2'Lİ / 4'LÜ EKRAN) */}
      {activeTab === 'multichart' && (
        <MultiChartView
          engine={engine}
          onJumpToSymbol={(sym) => selectCoin(sym, true)}
        />
      )}

      {/* TAB 9: STRATEJİ GERİYE DÖNÜK TEST (BACKTEST) LABORATUVARI */}
      {activeTab === 'backtest' && (
        <BacktestLabView
          engine={engine}
          onJumpToSymbol={(sym) => selectCoin(sym, true)}
        />
      )}

      {/* TAB 10: CANLI PİYASA TARAYICI & KORELASYON MATRİSİ */}
      {activeTab === 'scanner' && (
        <MarketScannerView
          engine={engine}
          onJumpToSymbol={(sym) => selectCoin(sym, true)}
        />
      )}

      {/* Quick Institutional Risk & Liquidation Calculator Modal */}
      <ProRiskCalculatorModal
        open={quickRiskCalcOpen}
        engine={engine}
        initialSymbol={selectedSymbol}
        onClose={() => setQuickRiskCalcOpen(false)}
        onJumpToSymbol={(sym) => selectCoin(sym, true)}
      />
    </div>
  );
};
