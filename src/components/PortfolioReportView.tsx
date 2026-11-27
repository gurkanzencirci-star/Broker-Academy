import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Download,
  Edit3,
  Flame,
  Gauge,
  LineChart,
  Play,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { MarginMode, NavSection, PositionSide, TradeSubTab } from '../types';
import {
  calculateLiquidationMetrics,
  exportTradesToCSV,
  formatMoney,
  formatPct,
  formatPrice,
} from '../utils/formatters';
import { AssetIcon } from './AssetIcon';
import { TradingJournalPanel } from './TradingJournalPanel';

interface PortfolioReportViewProps {
  engine: GameEngine;
  onNavigate?: (
    section: NavSection,
    opts?: { symbol?: string; tradeTab?: TradeSubTab }
  ) => void;
}

const SIM_LEVERAGE_PRESETS = [2, 5, 10, 20, 50, 100, 125] as const;

export const PortfolioReportView: React.FC<PortfolioReportViewProps> = ({
  engine,
  onNavigate,
}) => {
  const {
    state,
    markets,
    marketMap,
    spotPortfolioValueTry,
    leveragedMetrics,
    empireValueTry,
    totalCopyAllocatedTry,
    totalCopyPnlTry,
    totalVaultBalanceTry,
    totalLoanDebtTry,
    netWorthTry,
    sellSpot,
    openLeveragedPosition,
    updatePositionTpSl,
    closeLeveragedPosition,
    closePartialPosition,
    closeAllPositions,
    recordCalculatorUse,
  } = engine;

  // Customizable Dashboard Panels
  const [widgets, setWidgets] = useState({
    riskSimulator: true,
    netWorthCurve: true,
    assetAllocation: true,
    leveragedTable: true,
    holdingsTable: true,
    journal: true,
    tradeAnalytics: true,
  });
  const [tradeFilter, setTradeFilter] = useState<'all' | 'spot' | 'futures' | 'profit' | 'loss'>('all');

  // Interactive Equity Chart Hover State
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  // Interactive Leverage & Liquidation Risk Simulator State
  const [simSymbol, setSimSymbol] = useState<string>('BTC');
  const [simSide, setSimSide] = useState<PositionSide>('LONG');
  const [simMarginMode, setSimMarginMode] = useState<MarginMode>('isolated');
  const [simMarginTry, setSimMarginTry] = useState<number>(50_000);
  const [simLeverage, setSimLeverage] = useState<number>(20);
  const [simShockPct, setSimShockPct] = useState<number>(-4);

  // Inline TP/SL Editor State for Open Positions Control Panel
  const [editingPosId, setEditingPosId] = useState<string | null>(null);
  const [editTp, setEditTp] = useState<string>('');
  const [editSl, setEditSl] = useState<string>('');

  const simInstrument = marketMap[simSymbol] ?? markets[0];
  const simEntryPrice = simInstrument?.priceTry ?? 1;
  const effectiveSimLev = Math.min(simLeverage, simInstrument?.maxLeverage ?? 125);

  const simMetrics = useMemo(() => {
    const base = calculateLiquidationMetrics({
      side: simSide,
      entryPrice: simEntryPrice,
      leverage: effectiveSimLev,
      margin: Math.max(100, simMarginTry),
      marginMode: simMarginMode,
      walletBalance: state.cashTry,
    });

    const shockedPrice = Math.max(0.00001, simEntryPrice * (1 + simShockPct / 100));
    const qty = base.positionSizeNotional / Math.max(0.00001, simEntryPrice);
    const rawPnl =
      simSide === 'LONG'
        ? (shockedPrice - simEntryPrice) * qty
        : (simEntryPrice - shockedPrice) * qty;
    const isLiquidated =
      simSide === 'LONG'
        ? shockedPrice <= base.liquidationPrice
        : shockedPrice >= base.liquidationPrice;
    const effectivePnl = isLiquidated ? -Math.max(100, simMarginTry) : rawPnl;
    const roePct = simMarginTry > 0 ? (effectivePnl / simMarginTry) * 100 : 0;

    return {
      ...base,
      shockedPrice,
      effectivePnl,
      roePct,
      isLiquidated,
    };
  }, [simSide, simEntryPrice, effectiveSimLev, simMarginTry, simMarginMode, state.cashTry, simShockPct]);

  // Live held instruments pulse cards (spot + leveraged)
  const watchedHeldMarkets = useMemo(() => {
    const syms = new Set<string>();
    for (const pos of state.positions) syms.add(pos.symbol);
    for (const h of Object.keys(state.holdings)) syms.add(h);
    if (syms.size < 4) {
      for (const fallback of ['BTC', 'ETH', 'THYAO', 'GAUTRY', 'NVDA']) {
        syms.add(fallback);
        if (syms.size >= 5) break;
      }
    }
    return Array.from(syms)
      .map((s) => marketMap[s])
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .slice(0, 6);
  }, [state.positions, state.holdings, marketMap]);

  // Detailed Performance Analytics
  const analytics = useMemo(() => {
    const closedTrades = state.trades.filter(
      (t) =>
        t.type === 'SPOT_SELL' ||
        t.type === 'LONG_CLOSE' ||
        t.type === 'SHORT_CLOSE' ||
        t.type === 'LIQUIDATION'
    );
    const wins = closedTrades.filter((t) => t.realizedPnlTry > 0);
    const losses = closedTrades.filter((t) => t.realizedPnlTry < 0);

    const grossProfit = wins.reduce((a, b) => a + b.realizedPnlTry, 0);
    const grossLoss = Math.abs(losses.reduce((a, b) => a + b.realizedPnlTry, 0));
    const netRealized = grossProfit - grossLoss;
    const totalFees = state.trades.reduce((a, b) => a + b.feeTry, 0);
    const winRate = closedTrades.length > 0 ? (wins.length / closedTrades.length) * 100 : 0;
    const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : grossProfit > 0 ? 9.9 : 0;
    const bestTrade = closedTrades.reduce(
      (best, cur) => (cur.realizedPnlTry > best ? cur.realizedPnlTry : best),
      0
    );

    let peak = 0;
    let maxDd = 0;
    for (const pt of state.netWorthHistory) {
      if (pt.netWorthTry > peak) peak = pt.netWorthTry;
      if (peak > 0) {
        const dd = ((peak - pt.netWorthTry) / peak) * 100;
        if (dd > maxDd) maxDd = dd;
      }
    }

    // Institutional Hedge-Fund Metrics: Sharpe, Sortino, Expectancy, Payoff, Streaks, Long/Short Win Rate
    const eqReturns: number[] = [];
    for (let i = 1; i < state.netWorthHistory.length; i++) {
      const prevV = state.netWorthHistory[i - 1].netWorthTry;
      const curV = state.netWorthHistory[i].netWorthTry;
      if (prevV > 0) eqReturns.push((curV - prevV) / prevV);
    }
    const meanRet =
      eqReturns.length > 0
        ? eqReturns.reduce((s, r) => s + r, 0) / eqReturns.length
        : 0;
    const variance =
      eqReturns.length > 1
        ? eqReturns.reduce((s, r) => s + (r - meanRet) ** 2, 0) / (eqReturns.length - 1)
        : 0;
    const stdDev = Math.sqrt(variance);
    const downReturns = eqReturns.filter((r) => r < 0);
    const downVar =
      downReturns.length > 0
        ? downReturns.reduce((s, r) => s + r * r, 0) / downReturns.length
        : 0;
    const downDev = Math.sqrt(downVar);

    const sharpeRatio = stdDev > 1e-6 ? Math.max(-5, Math.min(9.9, (meanRet / stdDev) * Math.sqrt(252))) : 0;
    const sortinoRatio = downDev > 1e-6 ? Math.max(-5, Math.min(12, (meanRet / downDev) * Math.sqrt(252))) : sharpeRatio;

    const avgWinTry = wins.length > 0 ? grossProfit / wins.length : 0;
    const avgLossTry = losses.length > 0 ? grossLoss / losses.length : 0;
    const payoffRatio = avgLossTry > 0 ? avgWinTry / avgLossTry : avgWinTry > 0 ? 3.0 : 0;
    const expectancyTry = closedTrades.length > 0 ? netRealized / closedTrades.length : 0;

    // Win/Loss Streaks (chronological)
    let curWin = 0;
    let curLoss = 0;
    let maxWinStreak = 0;
    let maxLossStreak = 0;
    for (const tr of [...closedTrades].reverse()) {
      if (tr.realizedPnlTry > 0) {
        curWin += 1;
        curLoss = 0;
        if (curWin > maxWinStreak) maxWinStreak = curWin;
      } else if (tr.realizedPnlTry < 0) {
        curLoss += 1;
        curWin = 0;
        if (curLoss > maxLossStreak) maxLossStreak = curLoss;
      }
    }

    const longClosed = closedTrades.filter((t) => t.type === 'LONG_CLOSE' || t.type === 'SPOT_SELL');
    const shortClosed = closedTrades.filter((t) => t.type === 'SHORT_CLOSE');
    const longWinRate =
      longClosed.length > 0
        ? (longClosed.filter((t) => t.realizedPnlTry > 0).length / longClosed.length) * 100
        : 0;
    const shortWinRate =
      shortClosed.length > 0
        ? (shortClosed.filter((t) => t.realizedPnlTry > 0).length / shortClosed.length) * 100
        : 0;

    return {
      totalTrades: state.trades.length,
      closedCount: closedTrades.length,
      winRate,
      profitFactor,
      netRealized,
      totalFees,
      bestTrade,
      maxDd,
      sharpeRatio,
      sortinoRatio,
      avgWinTry,
      avgLossTry,
      payoffRatio,
      expectancyTry,
      maxWinStreak,
      maxLossStreak,
      longWinRate,
      shortWinRate,
      longCount: longClosed.length,
      shortCount: shortClosed.length,
    };
  }, [state.trades, state.netWorthHistory]);

  const allocationSlices = useMemo(() => {
    const raw = [
      { label: 'Likit Kasa', value: Math.max(0, state.cashTry), color: '#FCD535' },
      { label: 'Spot Portföy', value: Math.max(0, spotPortfolioValueTry), color: '#0ECB81' },
      {
        label: 'Vadeli Teminat',
        value: Math.max(0, leveragedMetrics.totalMargin + leveragedMetrics.totalUnrealizedPnl),
        color: '#FB923C',
      },
      {
        label: 'Staking & Mevduat',
        value: Math.max(0, totalVaultBalanceTry),
        color: '#22D3EE',
      },
      {
        label: 'Copy Trade Sermayesi',
        value: Math.max(0, totalCopyAllocatedTry + totalCopyPnlTry),
        color: '#38BDF8',
      },
      { label: 'Holding & Şirketler', value: Math.max(0, empireValueTry), color: '#A78BFA' },
    ];
    const grossTotal = Math.max(
      1,
      raw.reduce((sum, item) => sum + item.value, 0)
    );
    return raw.map((r) => ({ ...r, pct: (r.value / grossTotal) * 100 }));
  }, [
    state.cashTry,
    spotPortfolioValueTry,
    leveragedMetrics,
    totalVaultBalanceTry,
    totalCopyAllocatedTry,
    totalCopyPnlTry,
    empireValueTry,
  ]);

  const filteredTrades = useMemo(() => {
    return state.trades.filter((t) => {
      if (tradeFilter === 'spot') return t.type === 'SPOT_BUY' || t.type === 'SPOT_SELL';
      if (tradeFilter === 'futures') return t.leverage > 1 || t.type === 'LIQUIDATION';
      if (tradeFilter === 'profit') return t.realizedPnlTry > 0;
      if (tradeFilter === 'loss') return t.realizedPnlTry < 0;
      return true;
    });
  }, [state.trades, tradeFilter]);

  // Interactive Equity Curve Geometry
  const curveData = useMemo(() => {
    const basePts = state.netWorthHistory;
    const pts = [
      ...basePts,
      { day: state.day, timestamp: Date.now(), netWorthTry, cashTry: state.cashTry },
    ];
    if (pts.length < 2) {
      return { pts: [], coords: [], line: '', area: '', min: 0, max: 0 };
    }
    const w = 680;
    const h = 195;
    const vals = pts.map((p) => p.netWorthTry);
    const min = Math.min(...vals) * 0.985;
    const max = Math.max(...vals) * 1.015;
    const span = Math.max(1, max - min);

    const coords = pts.map((p, idx) => {
      const x = (idx / Math.max(1, pts.length - 1)) * w;
      const y = h - 18 - ((p.netWorthTry - min) / span) * (h - 36);
      return { x, y, pt: p };
    });

    const line = coords
      .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');
    const area = `${line} L ${w} ${h} L 0 ${h} Z`;
    return { pts, coords, line, area, min, max };
  }, [state.netWorthHistory, state.day, netWorthTry, state.cashTry]);

  const hoveredPoint =
    hoverIdx !== null && curveData.coords[hoverIdx]
      ? curveData.coords[hoverIdx]
      : curveData.coords[curveData.coords.length - 1] ?? null;

  const handleOpenSimulatedPosition = () => {
    if (!simInstrument) return;
    recordCalculatorUse();
    const safeMargin = Math.min(state.cashTry * 0.95, Math.max(500, simMarginTry));
    if (safeMargin < 500) return;
    openLeveragedPosition({
      symbol: simInstrument.symbol,
      side: simSide,
      leverage: effectiveSimLev,
      marginMode: simMarginMode,
      marginTry: safeMargin,
      takeProfitTry:
        simSide === 'LONG' ? simEntryPrice * 1.05 : simEntryPrice * 0.95,
      stopLossTry:
        simSide === 'LONG'
          ? Math.max(simMetrics.liquidationPrice * 1.01, simEntryPrice * 0.97)
          : Math.min(simMetrics.liquidationPrice * 0.99, simEntryPrice * 1.03),
    });
  };

  const renderMiniSparkline = (values: number[], up: boolean) => {
    if (!values || values.length < 2) return null;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = Math.max(0.0001, max - min);
    const d = values
      .map((v, idx) => {
        const x = (idx / (values.length - 1)) * 96;
        const y = 26 - ((v - min) / span) * 22;
        return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
    return (
      <svg viewBox="0 0 96 28" className="w-24 h-7 shrink-0">
        <path
          d={d}
          fill="none"
          stroke={up ? '#0ECB81' : '#F6465D'}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  };

  return (
    <div className="space-y-5">
      {/* Executive Wealth Visual Hero with Live SVG Asset Allocation Donut */}
      <div className="media-hero-dark relative rounded-2xl overflow-hidden border border-[#2B3139] p-5">
        <img
          src={APP_IMAGES.holdingTower}
          alt="Özel Varlık Yönetimi ve Portföy Merkezi"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/86 to-[#0B0E11]/60" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#FCD535]">
              ÖZEL VARLIK YÖNETİMİ · HEDGE FON ANALİTİĞİ &amp; RİSK SİMÜLATÖRÜ
            </div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white">
              {state.holdingName} · Canlı Portföy &amp; Bilanço Raporu
            </h2>
            <div className="flex flex-wrap items-center gap-4 pt-1 font-mono tabular-nums">
              <div>
                <div className="font-sans text-[10px] text-slate-300">Toplam Net Servet</div>
                <div className="text-xl font-extrabold text-[#FCD535]">
                  {formatMoney(netWorthTry, state.currency, state.usdTryRate, true)}
                </div>
              </div>
              <div className="h-8 w-px bg-white/15" />
              <div>
                <div className="font-sans text-[10px] text-slate-300">Kazanma Oranı</div>
                <div className="text-base font-extrabold text-[#0ECB81]">
                  %{analytics.winRate.toFixed(1)}
                </div>
              </div>
              <div className="h-8 w-px bg-white/15" />
              <div>
                <div className="font-sans text-[10px] text-slate-300">Sharpe / Profit Factor</div>
                <div className="text-base font-extrabold text-white">
                  {analytics.sharpeRatio.toFixed(2)} · {analytics.profitFactor.toFixed(2)}x
                </div>
              </div>
            </div>
          </div>

          {/* Live SVG Asset Allocation Donut Ring */}
          <div className="flex items-center gap-4 p-3 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-sm shrink-0">
            <div className="relative w-20 h-20 shrink-0">
              <svg viewBox="0 0 80 80" className="w-20 h-20 -rotate-90">
                <circle cx="40" cy="40" r="30" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="10" />
                {(() => {
                  const circ = 2 * Math.PI * 30;
                  let offset = 0;
                  return allocationSlices.map((seg) => {
                    const len = (Math.max(0, seg.pct) / 100) * circ;
                    const dashOffset = -offset;
                    offset += len;
                    if (len < 0.5) return null;
                    return (
                      <circle
                        key={seg.label}
                        cx="40"
                        cy="40"
                        r="30"
                        fill="none"
                        stroke={seg.color}
                        strokeWidth="10"
                        strokeDasharray={`${len.toFixed(2)} ${circ.toFixed(2)}`}
                        strokeDashoffset={dashOffset.toFixed(2)}
                      />
                    );
                  });
                })()}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[9px] text-slate-300">Dağılım</span>
                <span className="text-[11px] font-mono font-extrabold text-white">100%</span>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-1 text-[11px]">
              {allocationSlices.slice(0, 5).map((seg) => (
                <div key={seg.label} className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-1.5 text-slate-200">
                    <span className="w-2 h-2 rounded-sm shrink-0" style={{ backgroundColor: seg.color }} />
                    <span className="truncate max-w-[115px]">{seg.label}</span>
                  </span>
                  <span className="font-mono font-bold text-white tabular-nums">
                    %{seg.pct.toFixed(0)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Top Toolbar: Panel Customization + CSV Export */}
      <div className="surface-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#848E9C] flex items-center gap-1.5 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#FCD535]" />
            Portföy Modülleri:
          </span>
          {(
            [
              { key: 'riskSimulator', label: 'Kaldıraç & Likidasyon Simülatörü' },
              { key: 'leveragedTable', label: 'Pozisyon Kontrol Paneli' },
              { key: 'netWorthCurve', label: 'İnteraktif Değer Grafiği' },
              { key: 'assetAllocation', label: 'Varlık Dağılımı' },
              { key: 'holdingsTable', label: 'Spot Varlıklar' },
              { key: 'journal', label: 'İşlem Günlüğü' },
              { key: 'tradeAnalytics', label: 'İşlem Geçmişi' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() =>
                setWidgets((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
              }
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                widgets[item.key]
                  ? 'bg-[#2B3139] border-[#FCD535]/60 text-[#FCD535]'
                  : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => exportTradesToCSV(state.trades)}
          className="gold-gradient text-[#0B0E11] font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          Portföy Raporu (CSV)
        </button>
      </div>

      {/* Live Portfolio Exposure & 5-KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="surface-panel rounded-2xl p-4">
          <div className="text-xs text-[#848E9C]">Toplam Net Portföy</div>
          <div className="mt-1.5 font-mono text-xl font-extrabold text-white tabular-nums">
            {formatMoney(netWorthTry, state.currency, state.usdTryRate, true)}
          </div>
          <div className="text-[11px] font-mono text-[#0ECB81] mt-1 tabular-nums">
            Likit: {formatMoney(state.cashTry, state.currency, state.usdTryRate, true)}
          </div>
        </div>

        <div className="surface-panel rounded-2xl p-4">
          <div className="text-xs text-[#848E9C]">Anlık Vadeli K/Z</div>
          <div
            className={`mt-1.5 font-mono text-xl font-extrabold tabular-nums ${
              leveragedMetrics.totalUnrealizedPnl >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
            }`}
          >
            {leveragedMetrics.totalUnrealizedPnl >= 0 ? '+' : ''}
            {formatMoney(leveragedMetrics.totalUnrealizedPnl, state.currency, state.usdTryRate, true)}
          </div>
          <div className="text-[11px] font-mono text-[#848E9C] mt-1 tabular-nums">
            {state.positions.length} açık pozisyon · Teminat{' '}
            {formatMoney(leveragedMetrics.totalMargin, state.currency, state.usdTryRate, true)}
          </div>
        </div>

        <div className="surface-panel rounded-2xl p-4">
          <div className="text-xs text-[#848E9C]">Gerçekleşen Net K/Z</div>
          <div
            className={`mt-1.5 font-mono text-xl font-extrabold tabular-nums ${
              analytics.netRealized >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
            }`}
          >
            {analytics.netRealized >= 0 ? '+' : ''}
            {formatMoney(analytics.netRealized, state.currency, state.usdTryRate, true)}
          </div>
          <div className="text-[11px] text-[#848E9C] mt-1">
            {analytics.closedCount} kapanmış işlem
          </div>
        </div>

        <div className="surface-panel rounded-2xl p-4">
          <div className="text-xs text-[#848E9C]">Kazanma Oranı & Kâr Faktörü</div>
          <div className="mt-1.5 font-mono text-xl font-extrabold text-[#FCD535] tabular-nums">
            %{analytics.winRate.toFixed(1)}{' '}
            <span className="text-xs text-[#B7BDC6] font-normal">
              ({analytics.profitFactor.toFixed(2)} PF)
            </span>
          </div>
          <div className="text-[11px] text-[#848E9C] mt-1">
            Toplam {analytics.totalTrades} işlem
          </div>
        </div>

        <div className="surface-panel rounded-2xl p-4">
          <div className="text-xs text-[#848E9C]">Maks. Düşüş (Drawdown)</div>
          <div className="mt-1.5 font-mono text-xl font-extrabold text-[#FB923C] tabular-nums">
            -%{analytics.maxDd.toFixed(2)}
          </div>
          <div className="text-[11px] font-mono text-[#848E9C] mt-1 tabular-nums">
            Komisyon: {formatMoney(analytics.totalFees, state.currency, state.usdTryRate, true)}
          </div>
        </div>
      </div>

      {/* Institutional Hedge-Fund Risk & Edge Telemetry Strip */}
      <div className="surface-panel rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-[#FCD535]" />
            <h3 className="font-display font-bold text-sm text-white">
              Kurumsal Fon Performans &amp; İstatistik Karnesi
            </h3>
          </div>
          <span className="text-[11px] font-mono text-[#848E9C]">
            Sharpe · Sortino · Expectancy · Seri Analizi
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 font-mono tabular-nums">
          <div className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
            <div className="text-[10px] font-sans text-[#848E9C]">Sharpe Oranı</div>
            <div
              className={`text-base font-extrabold mt-0.5 ${
                analytics.sharpeRatio >= 1.2
                  ? 'text-[#0ECB81]'
                  : analytics.sharpeRatio >= 0
                    ? 'text-[#FCD535]'
                    : 'text-[#F6465D]'
              }`}
            >
              {analytics.sharpeRatio.toFixed(2)}
            </div>
            <div className="text-[10px] font-sans text-[#848E9C]">
              {analytics.sharpeRatio >= 1.5 ? 'Kurumsal Üstü' : analytics.sharpeRatio >= 0.5 ? 'Dengeli' : 'Gelişiyor'}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
            <div className="text-[10px] font-sans text-[#848E9C]">Sortino Oranı</div>
            <div
              className={`text-base font-extrabold mt-0.5 ${
                analytics.sortinoRatio >= 1.5 ? 'text-[#0ECB81]' : 'text-[#EAECEF]'
              }`}
            >
              {analytics.sortinoRatio.toFixed(2)}
            </div>
            <div className="text-[10px] font-sans text-[#848E9C]">Aşağı yön riski</div>
          </div>

          <div className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
            <div className="text-[10px] font-sans text-[#848E9C]">İşlem Başı Beklenti</div>
            <div
              className={`text-base font-extrabold mt-0.5 ${
                analytics.expectancyTry >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
              }`}
            >
              {analytics.expectancyTry >= 0 ? '+' : ''}
              {formatMoney(analytics.expectancyTry, state.currency, state.usdTryRate, true)}
            </div>
            <div className="text-[10px] font-sans text-[#848E9C]">Expectancy / işlem</div>
          </div>

          <div className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
            <div className="text-[10px] font-sans text-[#848E9C]">Ort. Kâr / Zarar</div>
            <div className="text-base font-extrabold text-[#FCD535] mt-0.5">
              {analytics.payoffRatio.toFixed(2)}x
            </div>
            <div className="text-[10px] text-[#848E9C] truncate">
              +{formatMoney(analytics.avgWinTry, state.currency, state.usdTryRate, true)} / -
              {formatMoney(analytics.avgLossTry, state.currency, state.usdTryRate, true)}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
            <div className="text-[10px] font-sans text-[#848E9C]">Long / Short Başarı</div>
            <div className="text-sm font-extrabold mt-1 flex items-center gap-1.5">
              <span className="text-[#0ECB81]">L %{analytics.longWinRate.toFixed(0)}</span>
              <span className="text-[#848E9C]">·</span>
              <span className="text-[#F6465D]">S %{analytics.shortWinRate.toFixed(0)}</span>
            </div>
            <div className="text-[10px] font-sans text-[#848E9C] mt-0.5">
              {analytics.longCount}L / {analytics.shortCount}S kapanış
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
            <div className="text-[10px] font-sans text-[#848E9C]">En Uzun Seri</div>
            <div className="text-sm font-extrabold mt-1 flex items-center gap-1.5">
              <span className="text-[#0ECB81]">{analytics.maxWinStreak} Kâr</span>
              <span className="text-[#848E9C]">/</span>
              <span className="text-[#F6465D]">{analytics.maxLossStreak} Zarar</span>
            </div>
            <div className="text-[10px] font-sans text-[#848E9C] mt-0.5">
              En İyi: {formatMoney(analytics.bestTrade, state.currency, state.usdTryRate, true)}
            </div>
          </div>
        </div>
      </div>

      {/* Real-Time Market Pulse Cards for Portfolio Assets */}
      <div className="surface-panel rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#0ECB81]" />
            <h3 className="font-display font-bold text-sm text-white">
              Portföy & Takip Varlıkları Canlı Piyasa Nabzı
            </h3>
          </div>
          <span className="text-[11px] text-[#848E9C]">
            Grafiğe veya simülatöre aktarmak için tıkla
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2.5">
          {watchedHeldMarkets.map((m) => {
            const up = m.change24h >= 0;
            const isSimSelected = m.symbol === simSymbol;
            return (
              <div
                key={m.symbol}
                className={`p-3 rounded-xl border transition-all space-y-2 ${
                  isSimSelected
                    ? 'bg-[#1E2329] border-[#FCD535]'
                    : 'bg-[#0B0E11] border-[#2B3139] hover:border-[#474D57]'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <AssetIcon symbol={m.symbol} category={m.category} size="xs" />
                    <span className="font-display font-bold text-xs text-white truncate">
                      {m.symbol}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-mono font-bold tabular-nums ${
                      up ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                    }`}
                  >
                    {formatPct(m.change24h)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-xs text-[#EAECEF] tabular-nums">
                    {formatPrice(m.priceTry, state.currency, state.usdTryRate)}
                  </span>
                  {renderMiniSparkline(m.sparkline, up)}
                </div>
                <div className="flex items-center gap-1.5 pt-1 border-t border-[#2B3139]/60">
                  <button
                    type="button"
                    onClick={() => setSimSymbol(m.symbol)}
                    className="flex-1 py-1 rounded-md bg-[#181A20] border border-[#2B3139] hover:border-[#FCD535] text-[10px] font-bold text-[#FCD535] cursor-pointer"
                  >
                    Risk Simüle Et
                  </button>
                  {onNavigate && (
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate('trade', { symbol: m.symbol, tradeTab: 'terminal' })
                      }
                      className="px-2 py-1 rounded-md bg-[#181A20] border border-[#2B3139] hover:border-[#0ECB81] text-[10px] font-semibold text-[#B7BDC6] hover:text-white cursor-pointer"
                      title="Canlı Grafik"
                    >
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* INTERACTIVE LEVERAGE & LIQUIDATION RISK SIMULATOR */}
      {widgets.riskSimulator && simInstrument && (
        <div className="surface-panel rounded-2xl p-5 space-y-5 border-[#FCD535]/30">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#2B3139]">
            <div>
              <h2 className="font-display font-bold text-base sm:text-lg text-white flex items-center gap-2">
                <Gauge className="w-5 h-5 text-[#FCD535]" />
                Kaldıraç & Likidasyon Risk Simülatörü (Canlı Stres Testi)
              </h2>
              <p className="text-xs text-[#848E9C] mt-0.5">
                Gerçek zamanlı piyasa fiyatlarıyla kaldıracın likidasyon mesafesine, marjin güvenliğine ve ani fiyat şoklarına etkisini anlık test et.
              </p>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
              <span className="px-2.5 py-1 rounded-lg bg-[#0B0E11] border border-[#2B3139] text-[#EAECEF]">
                Anlık {simInstrument.symbol}:{' '}
                <strong className="text-[#FCD535]">
                  {formatPrice(simEntryPrice, state.currency, state.usdTryRate)}
                </strong>
              </span>
              <span
                className={`px-2.5 py-1 rounded-lg font-bold border ${
                  simMetrics.riskLevel === 'Kritik'
                    ? 'bg-[#F6465D]/15 border-[#F6465D]/50 text-[#F6465D]'
                    : simMetrics.riskLevel === 'Yüksek'
                    ? 'bg-[#FB923C]/15 border-[#FB923C]/50 text-[#FB923C]'
                    : simMetrics.riskLevel === 'Orta'
                    ? 'bg-[#FCD535]/15 border-[#FCD535]/50 text-[#FCD535]'
                    : 'bg-[#0ECB81]/15 border-[#0ECB81]/50 text-[#0ECB81]'
                }`}
              >
                Risk Seviyesi: {simMetrics.riskLevel}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Left 5 Cols: Interactive Controls */}
            <div className="xl:col-span-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#848E9C] mb-1">
                    Enstrüman Seçimi
                  </label>
                  <select
                    value={simSymbol}
                    onChange={(e) => setSimSymbol(e.target.value)}
                    className="w-full bg-[#0B0E11] border border-[#2B3139] focus:border-[#FCD535] rounded-xl px-3 py-2 text-xs font-mono font-bold text-white focus:outline-none"
                  >
                    {markets.slice(0, 60).map((m) => (
                      <option key={m.symbol} value={m.symbol}>
                        {m.symbol} — {m.name} ({m.maxLeverage}x)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#848E9C] mb-1">
                    Marjin Modu
                  </label>
                  <div className="grid grid-cols-2 gap-1.5 bg-[#0B0E11] p-1 rounded-xl border border-[#2B3139]">
                    {(['isolated', 'cross'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setSimMarginMode(mode)}
                        className={`py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                          simMarginMode === mode
                            ? 'bg-[#2B3139] text-[#FCD535]'
                            : 'text-[#848E9C] hover:text-white'
                        }`}
                      >
                        {mode === 'isolated' ? 'İzole (Isolated)' : 'Çapraz (Cross)'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Direction LONG / SHORT */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSimSide('LONG');
                    if (simShockPct > 0) setSimShockPct(-Math.abs(simShockPct));
                  }}
                  className={`py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border cursor-pointer transition-colors ${
                    simSide === 'LONG'
                      ? 'bg-[#0ECB81] text-[#0B0E11] border-[#0ECB81]'
                      : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C] hover:text-white'
                  }`}
                >
                  <TrendingUp className="w-4 h-4" />
                  LONG (Yükseliş)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSimSide('SHORT');
                    if (simShockPct < 0) setSimShockPct(Math.abs(simShockPct));
                  }}
                  className={`py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border cursor-pointer transition-colors ${
                    simSide === 'SHORT'
                      ? 'bg-[#F6465D] text-white border-[#F6465D]'
                      : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C] hover:text-white'
                  }`}
                >
                  <TrendingDown className="w-4 h-4" />
                  SHORT (Düşüş)
                </button>
              </div>

              {/* Margin Amount Input + Quick % */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#848E9C] font-semibold">Teminat (Marjin Tutarı)</span>
                  <span className="font-mono font-bold text-white tabular-nums">
                    {formatMoney(simMarginTry, state.currency, state.usdTryRate, true)}
                  </span>
                </div>
                <input
                  type="range"
                  min={5_000}
                  max={Math.max(500_000, Math.round(state.cashTry))}
                  step={5_000}
                  value={simMarginTry}
                  onChange={(e) => setSimMarginTry(Number(e.target.value))}
                  className="w-full accent-[#FCD535] cursor-pointer"
                />
                <div className="grid grid-cols-4 gap-1.5">
                  {[10_000, 50_000, 100_000, 250_000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setSimMarginTry(amt)}
                      className={`py-1 rounded-lg font-mono text-[11px] font-bold border cursor-pointer tabular-nums ${
                        simMarginTry === amt
                          ? 'bg-[#2B3139] border-[#FCD535] text-[#FCD535]'
                          : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C]'
                      }`}
                    >
                      {formatMoney(amt, state.currency, state.usdTryRate, true)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Leverage Slider + Presets */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#848E9C] font-semibold">Kaldıraç Çarpanı</span>
                  <span className="font-mono text-sm font-extrabold text-[#FCD535] tabular-nums">
                    {effectiveSimLev}x{' '}
                    <span className="text-[10px] text-[#848E9C] font-normal">
                      (Maks {simInstrument.maxLeverage}x)
                    </span>
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={simInstrument.maxLeverage}
                  step={1}
                  value={effectiveSimLev}
                  onChange={(e) => setSimLeverage(Number(e.target.value))}
                  className="w-full accent-[#FCD535] cursor-pointer"
                />
                <div className="flex flex-wrap gap-1.5">
                  {SIM_LEVERAGE_PRESETS.filter((l) => l <= simInstrument.maxLeverage).map((lev) => (
                    <button
                      key={lev}
                      type="button"
                      onClick={() => setSimLeverage(lev)}
                      className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold border cursor-pointer tabular-nums ${
                        effectiveSimLev === lev
                          ? 'gold-gradient text-[#0B0E11] border-[#FCD535]'
                          : 'bg-[#0B0E11] border-[#2B3139] text-[#B7BDC6]'
                      }`}
                    >
                      {lev}x
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right 7 Cols: Visual Liquidation Gauge & Stress Test Output */}
            <div className="xl:col-span-7 space-y-4">
              {/* 4 Live Simulation Telemetry Readouts */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono tabular-nums">
                <div className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
                  <div className="font-sans text-[10px] text-[#848E9C]">Pozisyon Büyüklüğü</div>
                  <div className="text-sm font-extrabold text-white mt-0.5">
                    {formatMoney(
                      simMetrics.positionSizeNotional,
                      state.currency,
                      state.usdTryRate,
                      true
                    )}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#0B0E11] border border-[#F6465D]/40">
                  <div className="font-sans text-[10px] text-[#848E9C]">Tahmini Likidasyon</div>
                  <div className="text-sm font-extrabold text-[#F6465D] mt-0.5">
                    {formatPrice(simMetrics.liquidationPrice, state.currency, state.usdTryRate)}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
                  <div className="font-sans text-[10px] text-[#848E9C]">Likidasyon Mesafesi</div>
                  <div
                    className={`text-sm font-extrabold mt-0.5 ${
                      simMetrics.distanceToLiqPct < 3
                        ? 'text-[#F6465D]'
                        : simMetrics.distanceToLiqPct < 8
                        ? 'text-[#FCD535]'
                        : 'text-[#0ECB81]'
                    }`}
                  >
                    %{simMetrics.distanceToLiqPct.toFixed(2)}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
                  <div className="font-sans text-[10px] text-[#848E9C]">Sürdürme Marjini</div>
                  <div className="text-sm font-extrabold text-[#38BDF8] mt-0.5">
                    {formatMoney(
                      simMetrics.maintenanceMarginAmount,
                      state.currency,
                      state.usdTryRate,
                      true
                    )}
                  </div>
                </div>
              </div>

              {/* Visual Liquidation Safety Meter */}
              <div className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B3139] space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    {simMetrics.distanceToLiqPct < 4 ? (
                      <ShieldAlert className="w-4 h-4 text-[#F6465D]" />
                    ) : (
                      <ShieldCheck className="w-4 h-4 text-[#0ECB81]" />
                    )}
                    Likidasyon Güvenlik Kalkanı
                  </span>
                  <span className="font-mono text-xs text-[#B7BDC6] tabular-nums">
                    {simSide === 'LONG' ? 'Fiyat -' : 'Fiyat +'}
                    %{simMetrics.distanceToLiqPct.toFixed(2)} giderse pozisyon tasfiye olur
                  </span>
                </div>
                <div className="h-3 rounded-full bg-[#181A20] overflow-hidden border border-[#2B3139]">
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{
                      width: `${Math.min(100, Math.max(4, simMetrics.distanceToLiqPct * 2.5))}%`,
                      backgroundColor:
                        simMetrics.distanceToLiqPct < 3
                          ? '#F6465D'
                          : simMetrics.distanceToLiqPct < 8
                          ? '#FCD535'
                          : '#0ECB81',
                    }}
                  />
                </div>
              </div>

              {/* Interactive Price-Shock Stress Test Slider */}
              <div
                className={`p-4 rounded-xl border space-y-3 ${
                  simMetrics.isLiquidated
                    ? 'bg-[#F6465D]/10 border-[#F6465D]'
                    : 'bg-[#0B0E11] border-[#2B3139]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-[#FB923C]" />
                    Fiyat Şoku Stres Testi ({simShockPct >= 0 ? '+' : ''}
                    %{simShockPct.toFixed(1)})
                  </div>
                  <div className="font-mono text-xs text-[#B7BDC6] tabular-nums">
                    Simüle Fiyat:{' '}
                    <strong className="text-white">
                      {formatPrice(simMetrics.shockedPrice, state.currency, state.usdTryRate)}
                    </strong>
                  </div>
                </div>

                <input
                  type="range"
                  min={-25}
                  max={25}
                  step={0.5}
                  value={simShockPct}
                  onChange={(e) => setSimShockPct(Number(e.target.value))}
                  className="w-full accent-[#FCD535] cursor-pointer"
                />

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="font-mono tabular-nums">
                    <div className="font-sans text-[10px] text-[#848E9C]">
                      Simüle Kâr / Zarar (ROE)
                    </div>
                    <div
                      className={`text-base font-extrabold ${
                        simMetrics.isLiquidated
                          ? 'text-[#F6465D]'
                          : simMetrics.effectivePnl >= 0
                          ? 'text-[#0ECB81]'
                          : 'text-[#F6465D]'
                      }`}
                    >
                      {simMetrics.isLiquidated ? (
                        <span className="inline-flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4" />
                          LİKİDASYON TETİKLENDİ (-%100 ROE)
                        </span>
                      ) : (
                        <>
                          {simMetrics.effectivePnl >= 0 ? '+' : ''}
                          {formatMoney(
                            simMetrics.effectivePnl,
                            state.currency,
                            state.usdTryRate,
                            true
                          )}{' '}
                          ({formatPct(simMetrics.roePct)})
                        </>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenSimulatedPosition}
                    disabled={state.cashTry < 500}
                    className="px-4 py-2.5 rounded-xl gold-gradient text-[#0B0E11] font-extrabold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-40 whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Bu Senaryoyu Canlı Aç ({simSide} {effectiveSimLev}x)
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* OPEN POSITIONS CONTROL PANEL (WITH LIQUIDATION BAR + INLINE TP/SL) */}
      {widgets.leveragedTable && (
        <div className="surface-panel rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-bold text-base text-white">
                Açık Pozisyon Kontrol Paneli ({state.positions.length})
              </h3>
              <p className="text-xs text-[#848E9C]">
                Canlı K/Z takibi, görsel likidasyon mesafesi çubuğu, anlık TP/SL güncelleme ve kademeli (%25 / %50 / %100) kapanış
              </p>
            </div>
            {state.positions.length > 0 && (
              <div className="flex items-center gap-3">
                <div className="text-right font-mono text-xs tabular-nums">
                  <span className="text-[#848E9C]">Toplam Anlık K/Z: </span>
                  <span
                    className={`font-extrabold ${
                      leveragedMetrics.totalUnrealizedPnl >= 0
                        ? 'text-[#0ECB81]'
                        : 'text-[#F6465D]'
                    }`}
                  >
                    {leveragedMetrics.totalUnrealizedPnl >= 0 ? '+' : ''}
                    {formatMoney(
                      leveragedMetrics.totalUnrealizedPnl,
                      state.currency,
                      state.usdTryRate,
                      true
                    )}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={closeAllPositions}
                  className="px-3 py-1.5 rounded-lg bg-[#2A151D] border border-[#F6465D]/40 text-[#FCA5A5] hover:bg-[#3A1C26] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Tümünü Kapat
                </button>
              </div>
            )}
          </div>

          {state.positions.length === 0 ? (
            <div className="py-8 rounded-xl bg-[#0B0E11] border border-[#2B3139] text-center space-y-2">
              <div className="text-xs text-[#848E9C]">
                Şu anda açık kaldıraçlı pozisyon bulunmuyor.
              </div>
              <div className="text-[11px] text-[#B7BDC6]">
                Yukarıdaki Risk Simülatöründen tek tıkla pozisyon açabilir veya Pro Terminale geçebilirsin.
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {state.positions.map((pos) => {
                const inst = marketMap[pos.symbol];
                const mark = inst?.priceTry ?? pos.entryPriceTry;
                const diff =
                  pos.side === 'LONG' ? mark - pos.entryPriceTry : pos.entryPriceTry - mark;
                const pnl = diff * pos.quantity;
                const roe = pos.marginTry > 0 ? (pnl / pos.marginTry) * 100 : 0;

                // Visual Liquidation Safety Distance (%)
                const distToLiqPct =
                  mark > 0
                    ? Math.max(
                        0,
                        pos.side === 'LONG'
                          ? ((mark - pos.liquidationPriceTry) / mark) * 100
                          : ((pos.liquidationPriceTry - mark) / mark) * 100
                      )
                    : 0;
                const isEditing = editingPosId === pos.id;

                return (
                  <div
                    key={pos.id}
                    className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B3139] space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <AssetIcon symbol={pos.symbol} category={inst?.category} size="sm" />
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-display font-bold text-sm text-white">
                              {pos.symbol}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                pos.side === 'LONG'
                                  ? 'bg-[#0ECB81]/15 text-[#0ECB81]'
                                  : 'bg-[#F6465D]/15 text-[#F6465D]'
                              }`}
                            >
                              {pos.side} {pos.leverage}x
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-[#181A20] border border-[#2B3139] text-[10px] text-[#848E9C] uppercase">
                              {pos.marginMode === 'isolated' ? 'İzole' : 'Çapraz'}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono text-[#848E9C] tabular-nums mt-0.5">
                            Teminat:{' '}
                            {formatMoney(pos.marginTry, state.currency, state.usdTryRate, true)} ·
                            Giriş: {formatPrice(pos.entryPriceTry, state.currency, state.usdTryRate)}{' '}
                            · Güncel: {formatPrice(mark, state.currency, state.usdTryRate)}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 flex-wrap">
                        <div className="text-right font-mono tabular-nums">
                          <div className="font-sans text-[10px] text-[#848E9C]">Anlık K/Z (ROE)</div>
                          <div
                            className={`text-sm font-extrabold ${
                              pnl >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                            }`}
                          >
                            {pnl >= 0 ? '+' : ''}
                            {formatMoney(pnl, state.currency, state.usdTryRate, true)} (
                            {formatPct(roe)})
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              if (isEditing) {
                                setEditingPosId(null);
                              } else {
                                setEditingPosId(pos.id);
                                setEditTp(pos.takeProfitTry ? String(Number(pos.takeProfitTry.toFixed(2))) : '');
                                setEditSl(pos.stopLossTry ? String(Number(pos.stopLossTry.toFixed(2))) : '');
                              }
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-[#181A20] border border-[#2B3139] hover:border-[#38BDF8] text-[11px] font-semibold text-[#38BDF8] flex items-center gap-1 cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" />
                            TP/SL
                          </button>
                          <button
                            type="button"
                            onClick={() => closePartialPosition(pos.id, 25)}
                            className="px-2 py-1.5 rounded-lg bg-[#181A20] border border-[#2B3139] hover:border-[#FCD535] text-[11px] font-semibold text-[#FCD535] cursor-pointer"
                          >
                            %25
                          </button>
                          <button
                            type="button"
                            onClick={() => closePartialPosition(pos.id, 50)}
                            className="px-2 py-1.5 rounded-lg bg-[#181A20] border border-[#2B3139] hover:border-[#FCD535] text-[11px] font-semibold text-[#FCD535] cursor-pointer"
                          >
                            %50
                          </button>
                          <button
                            type="button"
                            onClick={() => closeLeveragedPosition(pos.id)}
                            className="px-3 py-1.5 rounded-lg bg-[#F6465D]/15 border border-[#F6465D]/50 hover:bg-[#F6465D] hover:text-white text-[11px] font-bold text-[#F6465D] cursor-pointer transition-colors"
                          >
                            Kapat
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Visual Liquidation Proximity Bar + Active TP/SL */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center pt-2 border-t border-[#2B3139]/60">
                      <div className="md:col-span-7 space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                          <span className="font-sans text-[#848E9C]">
                            Likidasyon Fiyatı:{' '}
                            <strong className="text-[#FB923C]">
                              {formatPrice(pos.liquidationPriceTry, state.currency, state.usdTryRate)}
                            </strong>
                          </span>
                          <span
                            className={`font-bold ${
                              distToLiqPct < 3
                                ? 'text-[#F6465D]'
                                : distToLiqPct < 8
                                ? 'text-[#FCD535]'
                                : 'text-[#0ECB81]'
                            }`}
                          >
                            Güvenlik Mesafesi: %{distToLiqPct.toFixed(2)}
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-[#181A20] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${Math.min(100, Math.max(5, distToLiqPct * 3))}%`,
                              backgroundColor:
                                distToLiqPct < 3
                                  ? '#F6465D'
                                  : distToLiqPct < 8
                                  ? '#FCD535'
                                  : '#0ECB81',
                            }}
                          />
                        </div>
                      </div>

                      <div className="md:col-span-5 flex items-center justify-end gap-3 text-[11px] font-mono tabular-nums">
                        <span className="text-[#0ECB81]">
                          TP:{' '}
                          {pos.takeProfitTry
                            ? formatPrice(pos.takeProfitTry, state.currency, state.usdTryRate)
                            : 'Yok'}
                        </span>
                        <span className="text-[#F6465D]">
                          SL:{' '}
                          {pos.stopLossTry
                            ? formatPrice(pos.stopLossTry, state.currency, state.usdTryRate)
                            : 'Yok'}
                        </span>
                        {onNavigate && (
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate('trade', { symbol: pos.symbol, tradeTab: 'terminal' })
                            }
                            className="font-sans text-[#FCD535] hover:underline font-semibold cursor-pointer"
                          >
                            Grafiğe Git →
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Inline TP/SL Editor Drawer */}
                    {isEditing && (
                      <div className="p-3 rounded-xl bg-[#181A20] border border-[#38BDF8]/40 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="text-[11px] text-[#0ECB81] font-semibold">
                            TP (₺):
                            <input
                              type="number"
                              step="any"
                              value={editTp}
                              onChange={(e) => setEditTp(e.target.value)}
                              placeholder="Boş = Kaldır"
                              className="ml-1.5 w-32 bg-[#0B0E11] border border-[#2B3139] rounded-lg px-2 py-1 font-mono text-xs text-white focus:outline-none focus:border-[#0ECB81]"
                            />
                          </label>
                          <label className="text-[11px] text-[#F6465D] font-semibold">
                            SL (₺):
                            <input
                              type="number"
                              step="any"
                              value={editSl}
                              onChange={(e) => setEditSl(e.target.value)}
                              placeholder="Boş = Kaldır"
                              className="ml-1.5 w-32 bg-[#0B0E11] border border-[#2B3139] rounded-lg px-2 py-1 font-mono text-xs text-white focus:outline-none focus:border-[#F6465D]"
                            />
                          </label>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              const tpNum = parseFloat(editTp);
                              const slNum = parseFloat(editSl);
                              updatePositionTpSl(
                                pos.id,
                                Number.isFinite(tpNum) && tpNum > 0 ? tpNum : undefined,
                                Number.isFinite(slNum) && slNum > 0 ? slNum : undefined
                              );
                              setEditingPosId(null);
                            }}
                            className="px-3 py-1.5 rounded-lg gold-gradient text-[#0B0E11] font-bold text-xs cursor-pointer"
                          >
                            Kaydet
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingPosId(null)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#0B0E11] border border-[#2B3139] text-xs text-[#848E9C] cursor-pointer"
                          >
                            Vazgeç
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Interactive Net Worth Curve & Asset Allocation */}
      {(widgets.netWorthCurve || widgets.assetAllocation) && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {widgets.netWorthCurve && (
            <div
              className={`${
                widgets.assetAllocation ? 'lg:col-span-8' : 'lg:col-span-12'
              } surface-panel rounded-2xl p-5`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="font-display font-bold text-base text-white">
                    İnteraktif Portföy & Holding Değer Eğrisi
                  </h3>
                  <p className="text-xs text-[#848E9C]">
                    Grafik üzerinde gezinerek günlük sermaye ve nakit değişimini incele
                  </p>
                </div>
                {hoveredPoint && (
                  <div className="text-right font-mono tabular-nums bg-[#0B0E11] border border-[#2B3139] px-3 py-1.5 rounded-xl">
                    <div className="text-sm font-extrabold text-[#0ECB81]">
                      {formatMoney(
                        hoveredPoint.pt.netWorthTry,
                        state.currency,
                        state.usdTryRate,
                        true
                      )}
                    </div>
                    <div className="text-[10px] text-[#848E9C]">
                      Gün {hoveredPoint.pt.day} · Kasa{' '}
                      {formatMoney(hoveredPoint.pt.cashTry, state.currency, state.usdTryRate, true)}
                    </div>
                  </div>
                )}
              </div>

              <svg
                viewBox="0 0 680 195"
                className="w-full h-52 overflow-visible select-none"
                onMouseLeave={() => setHoverIdx(null)}
              >
                <defs>
                  <linearGradient id="nwGradInteractive" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0ECB81" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#0ECB81" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                {/* Horizontal Subtle Guide Lines */}
                {[0.2, 0.5, 0.8].map((r) => (
                  <line
                    key={r}
                    x1={0}
                    y1={195 * r}
                    x2={680}
                    y2={195 * r}
                    stroke="#2B3139"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                ))}
                {curveData.area && <path d={curveData.area} fill="url(#nwGradInteractive)" />}
                {curveData.line && (
                  <path
                    d={curveData.line}
                    fill="none"
                    stroke="#0ECB81"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                )}
                {hoveredPoint && (
                  <>
                    <line
                      x1={hoveredPoint.x}
                      y1={8}
                      x2={hoveredPoint.x}
                      y2={190}
                      stroke="#FCD535"
                      strokeDasharray="3 3"
                      strokeWidth="1.2"
                    />
                    <circle
                      cx={hoveredPoint.x}
                      cy={hoveredPoint.y}
                      r={5}
                      fill="#FCD535"
                      stroke="#0B0E11"
                      strokeWidth="2"
                    />
                  </>
                )}
                {/* Invisible hover hit zones */}
                {curveData.coords.map((c, idx) => {
                  const colW = 680 / Math.max(1, curveData.coords.length);
                  return (
                    <rect
                      key={idx}
                      x={Math.max(0, c.x - colW / 2)}
                      y={0}
                      width={colW}
                      height={195}
                      fill="transparent"
                      className="cursor-crosshair"
                      onMouseEnter={() => setHoverIdx(idx)}
                    />
                  );
                })}
              </svg>
            </div>
          )}

          {widgets.assetAllocation && (
            <div
              className={`${
                widgets.netWorthCurve ? 'lg:col-span-4' : 'lg:col-span-12'
              } surface-panel rounded-2xl p-5 flex flex-col justify-between`}
            >
              <div>
                <h3 className="font-display font-bold text-base text-white">
                  Varlık Dağılımı
                </h3>
                <p className="text-xs text-[#848E9C] mt-0.5">
                  Sermaye sınıflarına göre ağırlıklar
                </p>
              </div>

              <div className="my-5 space-y-3.5">
                {allocationSlices.map((s) => (
                  <div key={s.label}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-[#EAECEF] font-medium">{s.label}</span>
                      <span className="font-mono text-white tabular-nums">
                        %{s.pct.toFixed(1)} ·{' '}
                        {formatMoney(s.value, state.currency, state.usdTryRate, true)}
                      </span>
                    </div>
                    <div className="h-2 w-full bg-[#0B0E11] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(2, s.pct)}%`,
                          backgroundColor: s.color,
                        }}
                      />
                    </div>
                  </div>
                ))}

                {totalLoanDebtTry > 0 && (
                  <div className="pt-3 border-t border-[#2B3139]/70 flex items-center justify-between text-xs">
                    <span className="text-[#F6465D] font-medium">Aktif Kurumsal Kredi Borcu</span>
                    <span className="font-mono font-semibold text-[#F6465D] tabular-nums">
                      -{formatMoney(totalLoanDebtTry, state.currency, state.usdTryRate, true)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Spot Holdings Breakdown */}
      {widgets.holdingsTable && (
        <div className="surface-panel rounded-2xl p-5">
          <h3 className="font-display font-bold text-base text-white mb-3">
            Spot Portföy Varlıklarım ({Object.keys(state.holdings).length})
          </h3>
          {Object.keys(state.holdings).length === 0 ? (
            <div className="py-6 text-center text-xs text-[#848E9C]">
              Spot portföyünde henüz varlık bulunmuyor.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#2B3139] text-[11px] text-[#848E9C]">
                    <th className="py-2 pr-3">Varlık</th>
                    <th className="py-2 px-3 text-right">Miktar</th>
                    <th className="py-2 px-3 text-right">Ort. Maliyet</th>
                    <th className="py-2 px-3 text-right">Güncel Fiyat</th>
                    <th className="py-2 px-3 text-right">Toplam Değer</th>
                    <th className="py-2 px-3 text-right">Anlık K/Z</th>
                    <th className="py-2 pl-3 text-right">Hızlı İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2B3139]/60 text-xs font-mono tabular-nums">
                  {Object.values(state.holdings).map((h) => {
                    const m = marketMap[h.symbol];
                    const curPrice = m?.priceTry ?? h.avgCostTry;
                    const value = h.quantity * curPrice;
                    const pnl = value - h.quantity * h.avgCostTry;
                    const pct =
                      h.avgCostTry > 0 ? ((curPrice - h.avgCostTry) / h.avgCostTry) * 100 : 0;

                    return (
                      <tr key={h.symbol} className="hover:bg-[#1E2329]/50">
                        <td className="py-2.5 pr-3 font-sans">
                          <span className="font-bold text-white">{h.symbol}</span>
                          <span className="text-[#848E9C] ml-2">{m?.name}</span>
                        </td>
                        <td className="py-2.5 px-3 text-right text-[#EAECEF]">
                          {h.quantity.toFixed(4)}
                        </td>
                        <td className="py-2.5 px-3 text-right text-[#B7BDC6]">
                          {formatPrice(h.avgCostTry, state.currency, state.usdTryRate)}
                        </td>
                        <td className="py-2.5 px-3 text-right text-white">
                          {formatPrice(curPrice, state.currency, state.usdTryRate)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold text-[#FCD535]">
                          {formatMoney(value, state.currency, state.usdTryRate, true)}
                        </td>
                        <td
                          className={`py-2.5 px-3 text-right font-bold ${
                            pnl >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                          }`}
                        >
                          {pnl >= 0 ? '+' : ''}
                          {formatMoney(pnl, state.currency, state.usdTryRate, true)} (
                          {formatPct(pct)})
                        </td>
                        <td className="py-2.5 pl-3 text-right font-sans whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {onNavigate && (
                              <button
                                type="button"
                                onClick={() =>
                                  onNavigate('trade', {
                                    symbol: h.symbol,
                                    tradeTab: 'terminal',
                                  })
                                }
                                className="px-2 py-1 rounded-lg bg-[#1E2329] border border-[#2B3139] hover:border-[#FCD535]/50 text-[11px] text-[#EAECEF] inline-flex items-center gap-1 cursor-pointer"
                              >
                                <LineChart className="w-3 h-3 text-[#FCD535]" />
                                Grafik
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => sellSpot(h.symbol, h.quantity * 0.5)}
                              className="px-2 py-1 rounded-lg bg-[#1E2329] border border-[#2B3139] hover:border-[#FCD535]/50 text-[11px] font-semibold text-[#FCD535] cursor-pointer"
                            >
                              Sat %50
                            </button>
                            <button
                              type="button"
                              onClick={() => sellSpot(h.symbol, h.quantity)}
                              className="px-2 py-1 rounded-lg bg-[#2A151D] border border-[#F6465D]/40 text-[11px] font-semibold text-[#FCA5A5] cursor-pointer"
                            >
                              Sat %100
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Trading Journal */}
      {widgets.journal && <TradingJournalPanel engine={engine} />}

      {/* Detailed Historical Trades Log */}
      {widgets.tradeAnalytics && (
        <div className="surface-panel rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="font-display font-bold text-base text-white">
                Geçmiş İşlem Analizi & Rapor Defteri
              </h3>
              <p className="text-xs text-[#848E9C]">
                Tüm spot alım-satım, kaldıraç açılış/kapanış ve likidasyon kayıtları
              </p>
            </div>

            <div className="flex items-center gap-1 bg-[#0B0E11] p-1 rounded-xl border border-[#2B3139]">
              {(
                [
                  { id: 'all', label: 'Tümü' },
                  { id: 'spot', label: 'Spot' },
                  { id: 'futures', label: 'Vadeli' },
                  { id: 'profit', label: 'Kârlı' },
                  { id: 'loss', label: 'Zararlı' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setTradeFilter(f.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                    tradeFilter === f.id
                      ? 'gold-gradient text-[#0B0E11]'
                      : 'text-[#848E9C] hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#2B3139] text-[11px] text-[#848E9C]">
                  <th className="py-2 pr-3">Zaman</th>
                  <th className="py-2 px-3">Parite</th>
                  <th className="py-2 px-3">İşlem Tipi</th>
                  <th className="py-2 px-3 text-right">Fiyat</th>
                  <th className="py-2 px-3 text-right">Hacim</th>
                  <th className="py-2 px-3 text-right">Komisyon</th>
                  <th className="py-2 pl-3 text-right">Net K/Z</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2B3139]/60 text-xs font-mono tabular-nums">
                {filteredTrades.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-8 text-center font-sans text-xs text-[#848E9C]"
                    >
                      Bu filtreye uygun geçmiş işlem kaydı bulunamadı.
                    </td>
                  </tr>
                ) : (
                  filteredTrades.slice(0, 50).map((t) => (
                    <tr key={t.id} className="hover:bg-[#1E2329]/50">
                      <td className="py-2.5 pr-3 text-[#848E9C] whitespace-nowrap">
                        {new Date(t.timestamp).toLocaleTimeString('tr-TR', {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })}
                      </td>
                      <td className="py-2.5 px-3 font-sans font-semibold text-white">
                        {t.symbol}{' '}
                        {t.leverage > 1 && (
                          <span className="font-mono text-[11px] text-[#FCD535]">
                            {t.leverage}x
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-sans text-[#EAECEF]">
                        {t.type === 'SPOT_BUY'
                          ? 'Spot Alım'
                          : t.type === 'SPOT_SELL'
                          ? 'Spot Satış'
                          : t.type === 'LONG_OPEN'
                          ? 'Long Açılış'
                          : t.type === 'SHORT_OPEN'
                          ? 'Short Açılış'
                          : t.type === 'LONG_CLOSE'
                          ? 'Long Kapanış'
                          : t.type === 'SHORT_CLOSE'
                          ? 'Short Kapanış'
                          : 'Likidasyon'}
                      </td>
                      <td className="py-2.5 px-3 text-right text-[#EAECEF]">
                        {formatPrice(t.priceTry, state.currency, state.usdTryRate)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-[#B7BDC6]">
                        {formatMoney(t.notionalTry, state.currency, state.usdTryRate, true)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-[#848E9C]">
                        {formatMoney(t.feeTry, state.currency, state.usdTryRate, true)}
                      </td>
                      <td
                        className={`py-2.5 pl-3 text-right font-bold ${
                          t.realizedPnlTry > 0
                            ? 'text-[#0ECB81]'
                            : t.realizedPnlTry < 0
                            ? 'text-[#F6465D]'
                            : 'text-[#848E9C]'
                        }`}
                      >
                        {t.realizedPnlTry === 0
                          ? '—'
                          : `${t.realizedPnlTry > 0 ? '+' : ''}${formatMoney(
                              t.realizedPnlTry,
                              state.currency,
                              state.usdTryRate,
                              true
                            )}`}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
