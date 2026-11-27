import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Columns2,
  Grid2x2,
  RefreshCw,
  Search,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { fetchRealCandles, generateRealisticCandles } from '../services/binanceService';
import { CandleData, MarketInstrument } from '../types';
import { formatPct, formatPrice } from '../utils/formatters';
import { AssetIcon } from './AssetIcon';

type MultiTf = '5m' | '15m' | '1h' | '4h';

interface MultiChartViewProps {
  engine: GameEngine;
  onJumpToSymbol: (symbol: string) => void;
}

const PRESET_PACKS: { id: string; label: string; symbols: [string, string, string, string] }[] = [
  { id: 'crypto', label: 'Kripto Liderler', symbols: ['BTC', 'ETH', 'SOL', 'BNB'] },
  { id: 'turkiye', label: 'BIST + Altın + Döviz', symbols: ['THYAO', 'ASELS', 'GAUTRY', 'USDTRY'] },
  { id: 'global', label: 'Küresel Devler', symbols: ['NVDA', 'AAPL', 'TSLA', 'EURUSD'] },
  { id: 'mixed', label: 'Karma Makro', symbols: ['BTC', 'GAUTRY', 'THYAO', 'NVDA'] },
];

interface MiniChartCellProps {
  instrument: MarketInstrument;
  timeframe: MultiTf;
  engine: GameEngine;
  allMarkets: MarketInstrument[];
  onChangeSymbol: (nextSymbol: string) => void;
  onJumpToSymbol: (symbol: string) => void;
}

const MiniChartCell: React.FC<MiniChartCellProps> = ({
  instrument,
  timeframe,
  engine,
  allMarkets,
  onChangeSymbol,
  onJumpToSymbol,
}) => {
  const { state, openLeveragedPosition } = engine;
  const [candles, setCandles] = useState<CandleData[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerQuery, setPickerQuery] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      if (state.dataFeedMode === 'binance') {
        const real = await fetchRealCandles(instrument, timeframe, state.usdTryRate, 55);
        if (!cancelled && real && real.candles.length > 8) {
          setCandles(real.candles);
          setLoading(false);
          return;
        }
      }
      if (!cancelled) {
        setCandles(generateRealisticCandles(instrument, timeframe, 55));
        setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instrument.symbol, timeframe, state.dataFeedMode]);

  // Sync live price tick onto last candle
  useEffect(() => {
    setCandles((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      const p = instrument.priceTry;
      return [
        ...prev.slice(0, -1),
        { ...last, close: p, high: Math.max(last.high, p), low: Math.min(last.low, p) },
      ];
    });
  }, [instrument.priceTry]);

  const pickerResults = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    if (!q) return allMarkets.slice(0, 18);
    return allMarkets
      .filter(
        (m) =>
          m.symbol.toLowerCase().includes(q) ||
          m.name.toLowerCase().includes(q) ||
          m.sector.toLowerCase().includes(q)
      )
      .slice(0, 18);
  }, [allMarkets, pickerQuery]);

  // Compute quick EMA9 + RSI14 bias
  const technicals = useMemo(() => {
    if (candles.length < 16) return { emaPath: '', rsi: 50, bias: 'NÖTR' as const };
    const closes = candles.map((c) => c.close);
    const k = 2 / (9 + 1);
    let ema = closes[0];
    const emaArr: number[] = [ema];
    for (let i = 1; i < closes.length; i++) {
      ema = closes[i] * k + ema * (1 - k);
      emaArr.push(ema);
    }

    let gains = 0;
    let losses = 0;
    for (let i = closes.length - 14; i < closes.length; i++) {
      const diff = closes[i] - closes[i - 1];
      if (diff >= 0) gains += diff;
      else losses -= diff;
    }
    const rs = losses === 0 ? 10 : gains / losses;
    const rsi = 100 - 100 / (1 + rs);
    const lastClose = closes[closes.length - 1];
    const lastEma = emaArr[emaArr.length - 1];
    const bias =
      lastClose > lastEma && rsi < 72
        ? ('AL EĞİLİMİ' as const)
        : lastClose < lastEma && rsi > 28
        ? ('SAT EĞİLİMİ' as const)
        : ('NÖTR' as const);

    return { emaArr, rsi, bias };
  }, [candles]);

  const svgData = useMemo(() => {
    const W = 520;
    const H = 210;
    const padX = 12;
    const padY = 16;
    if (candles.length === 0) return { W, H, items: [], emaLine: '', lastY: H / 2 };

    const min = Math.min(...candles.map((c) => c.low));
    const max = Math.max(...candles.map((c) => c.high));
    const span = Math.max(max - min, max * 0.001, 1e-8);
    const step = (W - padX * 2) / candles.length;
    const bodyW = Math.max(3, step * 0.62);
    const toY = (v: number) => H - padY - ((v - min) / span) * (H - padY * 2);

    const items = candles.map((c, i) => {
      const cx = padX + i * step + step / 2;
      const openY = toY(c.open);
      const closeY = toY(c.close);
      const highY = toY(c.high);
      const lowY = toY(c.low);
      const up = c.close >= c.open;
      return {
        cx,
        highY,
        lowY,
        top: Math.min(openY, closeY),
        height: Math.max(1.5, Math.abs(closeY - openY)),
        bodyW,
        up,
      };
    });

    const emaLine = technicals.emaArr
      ? technicals.emaArr
          .map((v, i) => {
            const x = padX + i * step + step / 2;
            const y = toY(v);
            return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
          })
          .join(' ')
      : '';

    const lastY = toY(candles[candles.length - 1].close);
    return { W, H, items, emaLine, lastY };
  }, [candles, technicals.emaArr]);

  const up = instrument.change24h >= 0;

  const quickTrade = (side: 'LONG' | 'SHORT') => {
    const safeMargin = Math.min(state.cashTry * 0.85, Math.max(500, Math.min(state.cashTry * 0.08, 25_000)));
    const lev = Math.min(5, instrument.maxLeverage);
    openLeveragedPosition({
      symbol: instrument.symbol,
      side,
      leverage: lev,
      marginMode: 'isolated',
      marginTry: safeMargin,
      takeProfitTry: side === 'LONG' ? instrument.priceTry * 1.04 : instrument.priceTry * 0.96,
      stopLossTry: side === 'LONG' ? instrument.priceTry * 0.98 : instrument.priceTry * 1.02,
    });
  };

  return (
    <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-4 flex flex-col gap-3 relative">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <AssetIcon symbol={instrument.symbol} category={instrument.category} size="sm" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setPickerOpen((v) => !v)}
                className="font-display font-bold text-sm text-white hover:text-[#FCD535] transition-colors cursor-pointer flex items-center gap-1"
                title="Parite Değiştir"
              >
                {instrument.symbol}
                <span className="text-[10px] text-[#848E9C] font-normal">▼</span>
              </button>
              <span className="text-[10px] font-mono text-[#848E9C] bg-[#0B0E11] px-1.5 py-0.5 rounded border border-[#2B3139]">
                {timeframe}
              </span>
            </div>
            <div className="text-[11px] text-[#848E9C] truncate max-w-[140px]">{instrument.name}</div>
          </div>
        </div>

        <div className="text-right font-mono tabular-nums">
          <div className="text-sm font-bold text-white">
            {formatPrice(instrument.priceTry, state.currency, state.usdTryRate)}
          </div>
          <div className={`text-[11px] font-bold ${up ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>
            {formatPct(instrument.change24h)}
          </div>
        </div>
      </div>

      {/* Inline Symbol Picker Dropdown */}
      {pickerOpen && (
        <div className="absolute left-3 right-3 top-14 z-30 bg-[#0B0E11] border border-[#FCD535]/60 rounded-xl p-2.5 shadow-2xl space-y-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#848E9C] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={pickerQuery}
              onChange={(e) => setPickerQuery(e.target.value)}
              placeholder="Parite ara (BTC, THYAO, NVDA, ALTIN)..."
              autoFocus
              className="w-full bg-[#181A20] border border-[#2B3139] rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#FCD535]"
            />
          </div>
          <div className="max-h-48 overflow-y-auto divide-y divide-[#2B3139]/60">
            {pickerResults.map((m) => (
              <button
                key={m.symbol}
                onClick={() => {
                  onChangeSymbol(m.symbol);
                  setPickerOpen(false);
                  setPickerQuery('');
                }}
                className="w-full py-1.5 px-2 hover:bg-[#1E2329] rounded flex items-center justify-between text-xs cursor-pointer"
              >
                <span className="font-bold text-white">
                  {m.symbol}{' '}
                  <span className="font-normal text-[#848E9C] ml-1">{m.name}</span>
                </span>
                <span
                  className={`font-mono text-[11px] ${
                    m.change24h >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                  }`}
                >
                  {formatPct(m.change24h)}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Mini Candlestick Chart + EMA9 */}
      <div className="bg-[#0B0E11] border border-[#2B3139] rounded-xl p-2 relative overflow-hidden">
        {loading && (
          <div className="absolute inset-0 bg-[#0B0E11]/70 flex items-center justify-center z-10 text-[11px] text-[#848E9C]">
            <RefreshCw className="w-3.5 h-3.5 animate-spin mr-1.5 text-[#FCD535]" />
            Yükleniyor...
          </div>
        )}
        <svg viewBox={`0 0 ${svgData.W} ${svgData.H}`} className="w-full h-44 sm:h-48">
          {/* Subtle Horizontal Grid */}
          {[0.25, 0.5, 0.75].map((r) => (
            <line
              key={r}
              x1="0"
              x2={svgData.W}
              y1={svgData.H * r}
              y2={svgData.H * r}
              stroke="#1E2329"
              strokeWidth="1"
            />
          ))}

          {/* Current Price Dashed Line */}
          <line
            x1="0"
            x2={svgData.W}
            y1={svgData.lastY}
            y2={svgData.lastY}
            stroke={up ? '#0ECB81' : '#F6465D'}
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.7"
          />

          {/* Candlesticks */}
          {svgData.items.map((c, idx) => (
            <g key={idx}>
              <line
                x1={c.cx}
                x2={c.cx}
                y1={c.highY}
                y2={c.lowY}
                stroke={c.up ? '#0ECB81' : '#F6465D'}
                strokeWidth="1.2"
              />
              <rect
                x={c.cx - c.bodyW / 2}
                y={c.top}
                width={c.bodyW}
                height={c.height}
                fill={c.up ? '#0ECB81' : '#F6465D'}
                rx="0.8"
              />
            </g>
          ))}

          {/* EMA 9 Line */}
          {svgData.emaLine && (
            <path
              d={svgData.emaLine}
              fill="none"
              stroke="#FCD535"
              strokeWidth="1.6"
              opacity="0.9"
            />
          )}
        </svg>

        {/* Subtle Chart Legend Overlay */}
        <div className="flex items-center justify-between text-[10px] font-mono px-1 pt-1 text-[#848E9C]">
          <span>
            <span className="text-[#FCD535]">EMA9</span> · RSI14:{' '}
            <strong className="text-white">{technicals.rsi.toFixed(0)}</strong>
          </span>
          <span
            className={`font-sans font-bold ${
              technicals.bias === 'AL EĞİLİMİ'
                ? 'text-[#0ECB81]'
                : technicals.bias === 'SAT EĞİLİMİ'
                ? 'text-[#F6465D]'
                : 'text-[#FCD535]'
            }`}
          >
            {technicals.bias}
          </span>
        </div>
      </div>

      {/* Quick Action Footer */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => quickTrade('LONG')}
            disabled={state.cashTry < 500}
            className="px-2.5 py-1.5 rounded-lg bg-[#0ECB81]/15 hover:bg-[#0ECB81] text-[#0ECB81] hover:text-[#0B0E11] text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-40"
          >
            <TrendingUp className="w-3 h-3" />
            Hızlı Long
          </button>
          <button
            onClick={() => quickTrade('SHORT')}
            disabled={state.cashTry < 500}
            className="px-2.5 py-1.5 rounded-lg bg-[#F6465D]/15 hover:bg-[#F6465D] text-[#F6465D] hover:text-white text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-40"
          >
            <TrendingDown className="w-3 h-3" />
            Hızlı Short
          </button>
        </div>

        <button
          onClick={() => onJumpToSymbol(instrument.symbol)}
          className="px-2.5 py-1.5 rounded-lg bg-[#1E2329] border border-[#2B3139] hover:border-[#FCD535] text-[11px] font-semibold text-[#FCD535] flex items-center gap-1 cursor-pointer transition-colors"
        >
          Pro Terminal
          <ArrowUpRight className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};

export const MultiChartView: React.FC<MultiChartViewProps> = ({ engine, onJumpToSymbol }) => {
  const { markets, marketMap } = engine;
  const [layout, setLayout] = useState<'2' | '4'>('4');
  const [timeframe, setTimeframe] = useState<MultiTf>('15m');
  const [slotSymbols, setSlotSymbols] = useState<[string, string, string, string]>([
    'BTC',
    'GAUTRY',
    'THYAO',
    'NVDA',
  ]);

  const visibleCount = layout === '2' ? 2 : 4;

  const updateSlot = (idx: number, sym: string) => {
    setSlotSymbols((prev) => {
      const next = [...prev] as [string, string, string, string];
      next[idx] = sym;
      return next;
    });
  };

  return (
    <div className="space-y-4 animate-page-enter">
      {/* Visual Multi-Chart Command Desk Banner */}
      <div className="media-hero-dark relative rounded-2xl overflow-hidden border border-[#2B3139] min-h-[152px] flex items-end shadow-lg">
        <img
          src={APP_IMAGES.marketScannerWall}
          alt="Kurumsal Çoklu Grafik İzleme Masası"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/84 to-[#0B0E11]/45" />
        <div className="relative z-10 w-full p-4 sm:p-5 flex flex-col lg:flex-row lg:items-end justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold text-[#FCD535] tracking-wider uppercase">
              Kurumsal Çoklu Grafik İzleme Masası · 1:1 Gerçek Mum Akışı
            </div>
            <h3 className="font-display font-extrabold text-lg sm:text-xl text-white mt-0.5">
              Aynı Anda {visibleCount} Canlı Pariteyi Yan Yana Takip Et
            </h3>
            <p className="text-xs text-[#EAECEF]/85 mt-0.5 max-w-2xl">
              Kripto, BIST 100, ABD hisseleri, altın ve döviz paritelerinde gerçek mum grafikleriyle EMA9 &amp; RSI14 takibi yap.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Preset Packs */}
            <div className="flex items-center gap-1 bg-[#0B0E11]/88 border border-white/15 backdrop-blur-md p-1 rounded-xl overflow-x-auto">
              {PRESET_PACKS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSlotSymbols(p.symbols)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-[#EAECEF] hover:bg-[#2B3139] hover:text-[#FCD535] cursor-pointer whitespace-nowrap"
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Timeframe Switch */}
            <div className="flex items-center gap-1 bg-[#0B0E11]/88 border border-white/15 backdrop-blur-md p-1 rounded-xl">
              {(['5m', '15m', '1h', '4h'] as const).map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-mono font-bold cursor-pointer ${
                    timeframe === tf ? 'bg-[#2B3139] text-[#FCD535]' : 'text-[#B7BDC6] hover:text-white'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>

            {/* 2x vs 4x Layout Toggle */}
            <div className="flex items-center gap-1 bg-[#0B0E11]/88 border border-white/15 backdrop-blur-md p-1 rounded-xl">
              <button
                onClick={() => setLayout('2')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                  layout === '2' ? 'gold-gradient text-[#0B0E11]' : 'text-[#B7BDC6] hover:text-white'
                }`}
              >
                <Columns2 className="w-3.5 h-3.5" />
                2’li
              </button>
              <button
                onClick={() => setLayout('4')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                  layout === '4' ? 'gold-gradient text-[#0B0E11]' : 'text-[#B7BDC6] hover:text-white'
                }`}
              >
                <Grid2x2 className="w-3.5 h-3.5" />
                4’lü
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Multi-Chart Responsive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {slotSymbols.slice(0, visibleCount).map((sym, idx) => {
          const inst = marketMap[sym] ?? markets[idx] ?? markets[0];
          if (!inst) return null;
          return (
            <MiniChartCell
              key={`${idx}_${inst.symbol}`}
              instrument={inst}
              timeframe={timeframe}
              engine={engine}
              allMarkets={markets}
              onChangeSymbol={(nextSym) => updateSlot(idx, nextSym)}
              onJumpToSymbol={onJumpToSymbol}
            />
          );
        })}
      </div>
    </div>
  );
};
