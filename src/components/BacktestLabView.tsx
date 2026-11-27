import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  FlaskConical,
  Play,
  RefreshCw,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { fetchBinanceKlines, generateRealisticCandles } from '../services/binanceService';
import { CandleData } from '../types';
import { formatMoney, formatPct, formatPrice } from '../utils/formatters';
import { AssetIcon } from './AssetIcon';

type StrategyId = 'ema_cross' | 'rsi_reversion' | 'bollinger_break' | 'macd_momentum';
type BacktestTf = '15m' | '1h' | '4h' | '1d';

interface BacktestTrade {
  id: number;
  side: 'LONG' | 'SHORT';
  entryBar: number;
  exitBar: number;
  entryPrice: number;
  exitPrice: number;
  pnlTry: number;
  returnPct: number;
  reason: 'Take-Profit' | 'Stop-Loss' | 'Ters Sinyal' | 'Seans Sonu';
}

interface BacktestLabViewProps {
  engine: GameEngine;
  onJumpToSymbol: (symbol: string) => void;
}

const STRATEGIES: {
  id: StrategyId;
  name: string;
  tag: string;
  description: string;
}[] = [
  {
    id: 'ema_cross',
    name: 'EMA 9 / 21 Trend Kesişimi',
    tag: 'Trend Takibi',
    description:
      'Hızlı EMA 9, yavaş EMA 21’i yukarı kestiğinde LONG; aşağı kestiğinde SHORT pozisyon açar.',
  },
  {
    id: 'rsi_reversion',
    name: 'RSI (14) Aşırı Bölge Dönüşü',
    tag: 'Ortalamaya Dönüş',
    description:
      'RSI 32 altından yukarı toparlandığında LONG; 68 üstünden aşağı döndüğünde SHORT sinyali üretir.',
  },
  {
    id: 'bollinger_break',
    name: 'Bollinger Bantları Kırılımı',
    tag: 'Volatilite',
    description:
      'Fiyat 20 periyotluk alt banda temas edip döndüğünde LONG; üst bandı reddettiğinde SHORT girer.',
  },
  {
    id: 'macd_momentum',
    name: 'MACD (12/26/9) Momentum',
    tag: 'Momentum',
    description:
      'MACD histogramı negatiften pozitife geçtiğinde LONG; pozitiften negatife geçtiğinde SHORT açar.',
  },
];

function computeEma(values: number[], period: number): number[] {
  const k = 2 / (period + 1);
  const out: number[] = [];
  let ema = values[0] ?? 0;
  for (let i = 0; i < values.length; i++) {
    ema = i === 0 ? values[i] : values[i] * k + ema * (1 - k);
    out.push(ema);
  }
  return out;
}

function computeRsi(values: number[], period = 14): number[] {
  const out: number[] = new Array(values.length).fill(50);
  if (values.length <= period) return out;
  let avgGain = 0;
  let avgLoss = 0;
  for (let i = 1; i <= period; i++) {
    const diff = values[i] - values[i - 1];
    if (diff >= 0) avgGain += diff;
    else avgLoss -= diff;
  }
  avgGain /= period;
  avgLoss /= period;
  out[period] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);

  for (let i = period + 1; i < values.length; i++) {
    const diff = values[i] - values[i - 1];
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? -diff : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    out[i] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
  }
  return out;
}

export const BacktestLabView: React.FC<BacktestLabViewProps> = ({ engine, onJumpToSymbol }) => {
  const { state, markets, marketMap } = engine;

  const [symbol, setSymbol] = useState<string>('BTC');
  const [timeframe, setTimeframe] = useState<BacktestTf>('1h');
  const [strategyId, setStrategyId] = useState<StrategyId>('ema_cross');
  const [initialCapital, setInitialCapital] = useState<number>(100_000);
  const [leverage, setLeverage] = useState<number>(5);
  const [tpPct, setTpPct] = useState<number>(4);
  const [slPct, setSlPct] = useState<number>(2);
  const [candles, setCandles] = useState<CandleData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [runNonce, setRunNonce] = useState<number>(0);

  const selectedMarket = marketMap[symbol] ?? markets[0];

  useEffect(() => {
    if (!selectedMarket) return;
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      if (state.dataFeedMode === 'binance' && selectedMarket.binanceSymbol) {
        const real = await fetchBinanceKlines(
          selectedMarket.binanceSymbol,
          timeframe,
          state.usdTryRate,
          180
        );
        if (!cancelled && real && real.length > 40) {
          setCandles(real);
          setLoading(false);
          return;
        }
      }
      if (!cancelled) {
        setCandles(generateRealisticCandles(selectedMarket, timeframe, 180));
        setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbol, timeframe, state.dataFeedMode, runNonce]);

  const result = useMemo(() => {
    if (candles.length < 35) return null;
    const closes = candles.map((c) => c.close);
    const ema9 = computeEma(closes, 9);
    const ema21 = computeEma(closes, 21);
    const ema12 = computeEma(closes, 12);
    const ema26 = computeEma(closes, 26);
    const macdLine = ema12.map((v, i) => v - ema26[i]);
    const macdSig = computeEma(macdLine, 9);
    const macdHist = macdLine.map((v, i) => v - macdSig[i]);
    const rsi = computeRsi(closes, 14);

    // Bollinger 20
    const bbUpper: number[] = new Array(closes.length).fill(0);
    const bbLower: number[] = new Array(closes.length).fill(0);
    for (let i = 19; i < closes.length; i++) {
      const slice = closes.slice(i - 19, i + 1);
      const mean = slice.reduce((a, b) => a + b, 0) / 20;
      const variance = slice.reduce((a, b) => a + (b - mean) ** 2, 0) / 20;
      const std = Math.sqrt(variance);
      bbUpper[i] = mean + 1.85 * std;
      bbLower[i] = mean - 1.85 * std;
    }

    const feeRate = 0.0005; // 0.05% per leg
    let equity = initialCapital;
    let peakEquity = initialCapital;
    let maxDrawdownPct = 0;
    const equityCurve: number[] = [initialCapital];
    const trades: BacktestTrade[] = [];

    let openPos: { side: 'LONG' | 'SHORT'; entryPrice: number; entryBar: number; margin: number } | null = null;

    const getSignal = (i: number): 'LONG' | 'SHORT' | null => {
      if (i < 28) return null;
      if (strategyId === 'ema_cross') {
        if (ema9[i - 1] <= ema21[i - 1] && ema9[i] > ema21[i]) return 'LONG';
        if (ema9[i - 1] >= ema21[i - 1] && ema9[i] < ema21[i]) return 'SHORT';
        return null;
      }
      if (strategyId === 'rsi_reversion') {
        if (rsi[i - 1] < 34 && rsi[i] >= 34) return 'LONG';
        if (rsi[i - 1] > 66 && rsi[i] <= 66) return 'SHORT';
        return null;
      }
      if (strategyId === 'bollinger_break') {
        if (closes[i - 1] <= bbLower[i - 1] && closes[i] > bbLower[i]) return 'LONG';
        if (closes[i - 1] >= bbUpper[i - 1] && closes[i] < bbUpper[i]) return 'SHORT';
        return null;
      }
      // macd_momentum
      if (macdHist[i - 1] <= 0 && macdHist[i] > 0) return 'LONG';
      if (macdHist[i - 1] >= 0 && macdHist[i] < 0) return 'SHORT';
      return null;
    };

    const closePosition = (
      barIdx: number,
      exitPrice: number,
      reason: BacktestTrade['reason']
    ) => {
      if (!openPos) return;
      const movePct =
        openPos.side === 'LONG'
          ? (exitPrice - openPos.entryPrice) / openPos.entryPrice
          : (openPos.entryPrice - exitPrice) / openPos.entryPrice;
      const grossPnl = openPos.margin * leverage * movePct;
      const fee = openPos.margin * leverage * feeRate * 2;
      const netPnl = Math.max(-openPos.margin, grossPnl - fee);
      equity = Math.max(0, equity + netPnl);

      trades.push({
        id: trades.length + 1,
        side: openPos.side,
        entryBar: openPos.entryBar,
        exitBar: barIdx,
        entryPrice: openPos.entryPrice,
        exitPrice,
        pnlTry: netPnl,
        returnPct: (netPnl / openPos.margin) * 100,
        reason,
      });
      openPos = null;
    };

    for (let i = 28; i < candles.length; i++) {
      const bar = candles[i];

      // Check TP / SL intrabar
      if (openPos) {
        const tpPrice =
          openPos.side === 'LONG'
            ? openPos.entryPrice * (1 + tpPct / 100)
            : openPos.entryPrice * (1 - tpPct / 100);
        const slPrice =
          openPos.side === 'LONG'
            ? openPos.entryPrice * (1 - slPct / 100)
            : openPos.entryPrice * (1 + slPct / 100);

        if (openPos.side === 'LONG') {
          if (bar.low <= slPrice) closePosition(i, slPrice, 'Stop-Loss');
          else if (bar.high >= tpPrice) closePosition(i, tpPrice, 'Take-Profit');
        } else {
          if (bar.high >= slPrice) closePosition(i, slPrice, 'Stop-Loss');
          else if (bar.low <= tpPrice) closePosition(i, tpPrice, 'Take-Profit');
        }
      }

      const sig = getSignal(i);
      if (sig && equity > 100) {
        if (openPos && openPos.side !== sig) {
          closePosition(i, bar.close, 'Ters Sinyal');
        }
        if (!openPos) {
          openPos = {
            side: sig,
            entryPrice: bar.close,
            entryBar: i,
            margin: equity * 0.5, // Allocate 50% equity per position for disciplined risk
          };
        }
      }

      if (equity > peakEquity) peakEquity = equity;
      const dd = peakEquity > 0 ? ((peakEquity - equity) / peakEquity) * 100 : 0;
      if (dd > maxDrawdownPct) maxDrawdownPct = dd;
      equityCurve.push(equity);
    }

    if (openPos) {
      closePosition(candles.length - 1, candles[candles.length - 1].close, 'Seans Sonu');
      equityCurve[equityCurve.length - 1] = equity;
    }

    const wins = trades.filter((t) => t.pnlTry > 0);
    const losses = trades.filter((t) => t.pnlTry <= 0);
    const grossProfit = wins.reduce((a, b) => a + b.pnlTry, 0);
    const grossLoss = Math.abs(losses.reduce((a, b) => a + b.pnlTry, 0));
    const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : grossProfit > 0 ? 9.9 : 0;
    const winRate = trades.length > 0 ? (wins.length / trades.length) * 100 : 0;
    const netReturnPct = ((equity - initialCapital) / initialCapital) * 100;
    const buyHoldPct = ((closes[closes.length - 1] - closes[28]) / closes[28]) * 100;

    return {
      finalEquity: equity,
      netPnlTry: equity - initialCapital,
      netReturnPct,
      buyHoldPct,
      winRate,
      profitFactor,
      maxDrawdownPct,
      totalTrades: trades.length,
      winsCount: wins.length,
      equityCurve,
      trades: [...trades].reverse(),
    };
  }, [candles, strategyId, initialCapital, leverage, tpPct, slPct]);

  const curveSvg = useMemo(() => {
    if (!result || result.equityCurve.length < 2) return { line: '', area: '', baseLineY: 90 };
    const W = 680;
    const H = 175;
    const pts = result.equityCurve;
    const min = Math.min(...pts, initialCapital) * 0.985;
    const max = Math.max(...pts, initialCapital) * 1.015;
    const span = Math.max(1, max - min);
    const toY = (v: number) => H - 14 - ((v - min) / span) * (H - 28);
    const coords = pts.map((v, i) => ({
      x: (i / (pts.length - 1)) * W,
      y: toY(v),
    }));
    const line = coords
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');
    const area = `${line} L ${W} ${H} L 0 ${H} Z`;
    return { line, area, baseLineY: toY(initialCapital) };
  }, [result, initialCapital]);

  const popularChoices = ['BTC', 'ETH', 'SOL', 'BNB', 'THYAO', 'ASELS', 'GAUTRY', 'NVDA', 'AAPL', 'EURUSD'];
  const activeStrategy = STRATEGIES.find((s) => s.id === strategyId) ?? STRATEGIES[0];

  return (
    <div className="space-y-5 animate-page-enter">
      {/* Visual Quantitative Research Lab Hero Banner */}
      <div className="media-hero-dark relative rounded-2xl overflow-hidden border border-[#2B3139] min-h-[155px] flex flex-col justify-end p-5">
        <img
          src={APP_IMAGES.backtestLab}
          alt="Kantitatif Strateji Backtest Laboratuvarı"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/82 to-[#0B0E11]/45" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-bold text-[#FCD535] tracking-wider flex items-center gap-1.5">
              <FlaskConical className="w-4 h-4" />
              STRATEJİ GERİYE DÖNÜK TEST (BACKTEST) LABORATUVARI
            </div>
            <h3 className="font-display font-extrabold text-xl sm:text-2xl text-white mt-1">
              Alım-Satım Kurallarını Geçmiş Mum Verileriyle Risksiz Test Et
            </h3>
            <p className="text-xs text-slate-200/90 mt-1 max-w-2xl">
              Parite, zaman dilimi, indikatör stratejisi, kaldıraç ve TP/SL kurallarını belirle; sermaye eğrisini, kazanma oranını ve maksimum düşüşü gerçek komisyonlarla ölç.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setRunNonce((n) => n + 1)}
              className="px-4 py-2.5 rounded-xl gold-gradient text-[#0B0E11] font-bold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              Testi Yenile
            </button>
            <button
              onClick={() => onJumpToSymbol(symbol)}
              className="px-4 py-2.5 rounded-xl bg-[#0B0E11]/85 border border-white/20 hover:border-[#FCD535] text-xs font-semibold text-white hover:text-[#FCD535] flex items-center gap-1 cursor-pointer whitespace-nowrap backdrop-blur-sm"
            >
              {symbol} Terminale Geç
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main 12-Col Lab Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left 4 Cols: Strategy Configurator */}
        <div className="xl:col-span-4 bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-4">
          <div>
            <label className="text-[11px] font-bold text-[#848E9C] block mb-1.5">
              1. TEST EDİLECEK PARİTE
            </label>
            <select
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              className="w-full bg-[#0B0E11] border border-[#2B3139] rounded-xl px-3 py-2.5 text-xs font-semibold text-white focus:outline-none focus:border-[#FCD535]"
            >
              {markets.map((m) => (
                <option key={m.symbol} value={m.symbol}>
                  {m.symbol} — {m.name}
                </option>
              ))}
            </select>
            <div className="flex flex-wrap gap-1 mt-2">
              {popularChoices.map((sym) => (
                <button
                  key={sym}
                  onClick={() => setSymbol(sym)}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold cursor-pointer ${
                    symbol === sym
                      ? 'bg-[#FCD535] text-[#0B0E11]'
                      : 'bg-[#0B0E11] border border-[#2B3139] text-[#848E9C] hover:text-white'
                  }`}
                >
                  {sym}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-[#848E9C] block mb-1.5">
              2. İNDİKATÖR STRATEJİSİ
            </label>
            <div className="space-y-1.5">
              {STRATEGIES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setStrategyId(s.id)}
                  className={`w-full p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                    strategyId === s.id
                      ? 'bg-[#1E2329] border-[#FCD535]'
                      : 'bg-[#0B0E11] border-[#2B3139] hover:border-[#474D57]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-white">
                    <span>{s.name}</span>
                    <span className="text-[10px] font-normal text-[#FCD535]">{s.tag}</span>
                  </div>
                  <p className="text-[11px] text-[#848E9C] mt-1 leading-snug">{s.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Timeframe & Capital */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-[#848E9C] block mb-1">Zaman Dilimi</label>
              <div className="grid grid-cols-4 gap-1 bg-[#0B0E11] border border-[#2B3139] p-1 rounded-xl">
                {(['15m', '1h', '4h', '1d'] as const).map((tf) => (
                  <button
                    key={tf}
                    onClick={() => setTimeframe(tf)}
                    className={`py-1 rounded text-[11px] font-mono font-bold cursor-pointer ${
                      timeframe === tf ? 'bg-[#2B3139] text-[#FCD535]' : 'text-[#848E9C]'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-[#848E9C] block mb-1">
                Sermaye (₺)
              </label>
              <input
                type="number"
                min={5000}
                step={10000}
                value={initialCapital}
                onChange={(e) => setInitialCapital(Math.max(1000, Number(e.target.value) || 10000))}
                className="w-full bg-[#0B0E11] border border-[#2B3139] rounded-xl px-3 py-1.5 font-mono text-xs text-white focus:outline-none focus:border-[#FCD535]"
              />
            </div>
          </div>

          {/* Leverage / TP / SL Sliders */}
          <div className="space-y-3 pt-1">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-[#848E9C]">Kaldıraç Oranı</span>
                <span className="font-mono font-bold text-[#FCD535]">{leverage}x</span>
              </div>
              <input
                type="range"
                min={1}
                max={25}
                value={leverage}
                onChange={(e) => setLeverage(Number(e.target.value))}
                className="w-full accent-[#FCD535] cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#848E9C]">Kâr Al (TP)</span>
                  <span className="font-mono font-bold text-[#0ECB81]">+%{tpPct}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={20}
                  step={0.5}
                  value={tpPct}
                  onChange={(e) => setTpPct(Number(e.target.value))}
                  className="w-full accent-[#0ECB81] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#848E9C]">Zarar Durdur (SL)</span>
                  <span className="font-mono font-bold text-[#F6465D]">-%{slPct}</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={12}
                  step={0.5}
                  value={slPct}
                  onChange={(e) => setSlPct(Number(e.target.value))}
                  className="w-full accent-[#F6465D] cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right 8 Cols: Results, Equity Curve & Trade Ledger */}
        <div className="xl:col-span-8 space-y-4">
          {result && (
            <>
              {/* 4 KPI Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-4">
                  <div className="text-[11px] text-[#848E9C]">Strateji Net Getiri</div>
                  <div
                    className={`font-mono font-extrabold text-xl tabular-nums mt-1 ${
                      result.netReturnPct >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                    }`}
                  >
                    {formatPct(result.netReturnPct)}
                  </div>
                  <div className="text-[11px] font-mono text-[#B7BDC6] tabular-nums mt-0.5">
                    {result.netPnlTry >= 0 ? '+' : ''}
                    {formatMoney(result.netPnlTry, state.currency, state.usdTryRate, true)}
                  </div>
                </div>

                <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-4">
                  <div className="text-[11px] text-[#848E9C]">Kazanma Oranı</div>
                  <div className="font-mono font-extrabold text-xl text-[#FCD535] tabular-nums mt-1">
                    %{result.winRate.toFixed(1)}
                  </div>
                  <div className="text-[11px] text-[#848E9C] mt-0.5">
                    {result.winsCount} / {result.totalTrades} kârlı işlem
                  </div>
                </div>

                <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-4">
                  <div className="text-[11px] text-[#848E9C]">Kâr Faktörü</div>
                  <div className="font-mono font-extrabold text-xl text-white tabular-nums mt-1">
                    {result.profitFactor.toFixed(2)}
                  </div>
                  <div className="text-[11px] text-[#848E9C] mt-0.5">
                    Al & Tut: {formatPct(result.buyHoldPct)}
                  </div>
                </div>

                <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-4">
                  <div className="text-[11px] text-[#848E9C]">Maks. Düşüş (DD)</div>
                  <div className="font-mono font-extrabold text-xl text-[#FB923C] tabular-nums mt-1">
                    -%{result.maxDrawdownPct.toFixed(2)}
                  </div>
                  <div className="text-[11px] text-[#848E9C] mt-0.5">
                    180 mum · %0,05 komisyon
                  </div>
                </div>
              </div>

              {/* Equity Curve SVG */}
              <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <AssetIcon symbol={selectedMarket.symbol} category={selectedMarket.category} size="sm" />
                    <div>
                      <div className="text-sm font-display font-bold text-white flex items-center gap-2">
                        <span>{selectedMarket.symbol}</span>
                        <span className="text-xs font-normal text-[#FCD535]">
                          · {activeStrategy.name}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#848E9C]">
                        Sermaye Büyüme Eğrisi (Başlangıç:{' '}
                        {formatMoney(initialCapital, state.currency, state.usdTryRate, true)} →
                        Final:{' '}
                        <strong className="text-white">
                          {formatMoney(result.finalEquity, state.currency, state.usdTryRate, true)}
                        </strong>
                        )
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-[#848E9C] flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5 text-[#FCD535]" />
                    {candles.length} Mum Analiz Edildi
                  </span>
                </div>

                <svg viewBox="0 0 680 175" className="w-full h-44 overflow-visible">
                  <defs>
                    <linearGradient id="btEqGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor={result.netReturnPct >= 0 ? '#0ECB81' : '#F6465D'}
                        stopOpacity="0.28"
                      />
                      <stop
                        offset="100%"
                        stopColor={result.netReturnPct >= 0 ? '#0ECB81' : '#F6465D'}
                        stopOpacity="0.0"
                      />
                    </linearGradient>
                  </defs>
                  {/* Initial Capital Reference Line */}
                  <line
                    x1="0"
                    x2="680"
                    y1={curveSvg.baseLineY}
                    y2={curveSvg.baseLineY}
                    stroke="#474D57"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                  {curveSvg.area && <path d={curveSvg.area} fill="url(#btEqGrad)" />}
                  {curveSvg.line && (
                    <path
                      d={curveSvg.line}
                      fill="none"
                      stroke={result.netReturnPct >= 0 ? '#0ECB81' : '#F6465D'}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  )}
                </svg>
              </div>

              {/* Simulated Trade-by-Trade Log */}
              <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-display font-bold text-sm text-white">
                    Simülasyon İşlem Dökümü ({result.totalTrades} İşlem)
                  </h4>
                  <span className="text-[11px] text-[#848E9C] flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5 text-[#FCD535]" />
                    Geçmiş performans gelecek sonuçları garanti etmez
                  </span>
                </div>

                {result.trades.length === 0 ? (
                  <div className="py-8 text-center text-xs text-[#848E9C]">
                    Bu zaman dilimi ve parametrelerde sinyal oluşmadı. Zaman dilimini veya stratejiyi değiştirip tekrar dene.
                  </div>
                ) : (
                  <div className="overflow-x-auto max-h-72 overflow-y-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#2B3139] text-[11px] text-[#848E9C]">
                          <th className="py-2 pr-2">#</th>
                          <th className="py-2 px-2">Yön</th>
                          <th className="py-2 px-2 text-right">Giriş Fiyatı</th>
                          <th className="py-2 px-2 text-right">Çıkış Fiyatı</th>
                          <th className="py-2 px-2">Kapanış Nedeni</th>
                          <th className="py-2 pl-2 text-right">Net K/Z (ROE)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#2B3139]/60 text-xs font-mono tabular-nums">
                        {result.trades.slice(0, 30).map((t) => (
                          <tr key={t.id} className="hover:bg-[#1E2329]">
                            <td className="py-2 pr-2 text-[#848E9C]">{t.id}</td>
                            <td className="py-2 px-2 font-sans font-bold">
                              <span
                                className={`inline-flex items-center gap-1 ${
                                  t.side === 'LONG' ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                                }`}
                              >
                                {t.side === 'LONG' ? (
                                  <TrendingUp className="w-3 h-3" />
                                ) : (
                                  <TrendingDown className="w-3 h-3" />
                                )}
                                {t.side} {leverage}x
                              </span>
                            </td>
                            <td className="py-2 px-2 text-right text-[#EAECEF]">
                              {formatPrice(t.entryPrice, state.currency, state.usdTryRate)}
                            </td>
                            <td className="py-2 px-2 text-right text-[#EAECEF]">
                              {formatPrice(t.exitPrice, state.currency, state.usdTryRate)}
                            </td>
                            <td className="py-2 px-2 font-sans text-[#B7BDC6]">{t.reason}</td>
                            <td
                              className={`py-2 pl-2 text-right font-bold ${
                                t.pnlTry >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                              }`}
                            >
                              {t.pnlTry >= 0 ? '+' : ''}
                              {formatMoney(t.pnlTry, state.currency, state.usdTryRate, true)} (
                              {formatPct(t.returnPct)})
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
