import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Flame,
  Radar,
  Search,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { GameEngine } from '../hooks/useGameEngine';
import { MarketCategory, MarketInstrument } from '../types';
import { formatInstrumentPrice, formatMoney, formatPct } from '../utils/formatters';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { AssetIcon } from './AssetIcon';

interface MarketScannerViewProps {
  engine: GameEngine;
  onJumpToSymbol: (symbol: string) => void;
}

type ScanPreset = 'all' | 'oversold' | 'overbought' | 'volatile' | 'breakout';

function computeSparklineRsi(pts: number[]): number {
  if (pts.length < 4) return 50;
  let gains = 0;
  let losses = 0;
  for (let i = 1; i < pts.length; i++) {
    const diff = pts[i] - pts[i - 1];
    if (diff >= 0) gains += diff;
    else losses -= diff;
  }
  if (losses === 0) return gains > 0 ? 82 : 50;
  const rs = gains / losses;
  return Math.max(8, Math.min(92, 100 - 100 / (1 + rs)));
}

function pearsonCorrelation(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  if (len < 4) return 0;
  const ra: number[] = [];
  const rb: number[] = [];
  for (let i = 1; i < len; i++) {
    ra.push(a[i - 1] !== 0 ? (a[i] - a[i - 1]) / a[i - 1] : 0);
    rb.push(b[i - 1] !== 0 ? (b[i] - b[i - 1]) / b[i - 1] : 0);
  }
  const n = ra.length;
  const meanA = ra.reduce((s, v) => s + v, 0) / n;
  const meanB = rb.reduce((s, v) => s + v, 0) / n;
  let num = 0;
  let denA = 0;
  let denB = 0;
  for (let i = 0; i < n; i++) {
    const da = ra[i] - meanA;
    const db = rb[i] - meanB;
    num += da * db;
    denA += da * da;
    denB += db * db;
  }
  const denom = Math.sqrt(denA * denB);
  if (denom === 0) return 0;
  return Math.max(-1, Math.min(1, num / denom));
}

const CORR_SYMBOLS = ['BTC', 'ETH', 'SOL', 'THYAO', 'ASELS', 'GAUTRY', 'NVDA', 'USDTRY'];

export const MarketScannerView: React.FC<MarketScannerViewProps> = ({
  engine,
  onJumpToSymbol,
}) => {
  const { state, markets, marketMap, openLeveragedPosition } = engine;
  const [preset, setPreset] = useState<ScanPreset>('all');
  const [category, setCategory] = useState<'all' | MarketCategory>('all');
  const [query, setQuery] = useState('');

  const enriched = useMemo(() => {
    return markets.map((m) => {
      const rsi = computeSparklineRsi(m.sparkline);
      const rangeSpan = Math.max(m.high24h - m.low24h, m.priceTry * 0.001);
      const rangePosPct = Math.max(
        0,
        Math.min(100, ((m.priceTry - m.low24h) / rangeSpan) * 100)
      );
      const volScore = Math.abs(m.change24h);
      const signalLabel =
        rsi <= 36
          ? 'Aşırı Satım · Dip'
          : rsi >= 66
          ? 'Aşırı Alım · Tepe'
          : rangePosPct >= 82
          ? 'Zirve Kırılımı'
          : volScore >= 3.2
          ? 'Yüksek Volatilite'
          : 'Dengeli Trend';
      return { m, rsi, rangePosPct, volScore, signalLabel };
    });
  }, [markets]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enriched
      .filter(({ m, rsi, rangePosPct, volScore }) => {
        if (category !== 'all' && m.category !== category) return false;
        if (
          q &&
          !m.symbol.toLowerCase().includes(q) &&
          !m.name.toLowerCase().includes(q) &&
          !m.sector.toLowerCase().includes(q)
        ) {
          return false;
        }
        if (preset === 'oversold') return rsi <= 42 || m.change24h <= -2.0;
        if (preset === 'overbought') return rsi >= 62 || m.change24h >= 2.5;
        if (preset === 'volatile') return volScore >= 2.2;
        if (preset === 'breakout') return rangePosPct >= 75 && m.change24h > 0;
        return true;
      })
      .sort((a, b) => {
        if (preset === 'oversold') return a.rsi - b.rsi;
        if (preset === 'overbought') return b.rsi - a.rsi;
        if (preset === 'breakout') return b.rangePosPct - a.rangePosPct;
        return b.volScore - a.volScore;
      })
      .slice(0, 30);
  }, [enriched, category, query, preset]);

  const corrMatrix = useMemo(() => {
    const items = CORR_SYMBOLS.map((s) => marketMap[s]).filter(
      (x): x is MarketInstrument => Boolean(x)
    );
    return items.map((row) => ({
      symbol: row.symbol,
      cells: items.map((col) => ({
        symbol: col.symbol,
        val: row.symbol === col.symbol ? 1 : pearsonCorrelation(row.sparkline, col.sparkline),
      })),
    }));
  }, [marketMap]);

  const quickTrade = (inst: MarketInstrument, side: 'LONG' | 'SHORT') => {
    const margin = Math.min(state.cashTry * 0.85, Math.max(500, Math.min(state.cashTry * 0.08, 25_000)));
    openLeveragedPosition({
      symbol: inst.symbol,
      side,
      leverage: Math.min(5, inst.maxLeverage),
      marginMode: 'isolated',
      marginTry: margin,
      takeProfitTry: side === 'LONG' ? inst.priceTry * 1.04 : inst.priceTry * 0.96,
      stopLossTry: side === 'LONG' ? inst.priceTry * 0.98 : inst.priceTry * 1.02,
    });
  };

  return (
    <div className="space-y-5 animate-page-enter">
      {/* Photographic Quant Scanner Hero Banner */}
      <div className="media-hero-dark relative rounded-2xl overflow-hidden border border-[#2B3139] min-h-[168px] flex items-end shadow-lg">
        <img
          src={APP_IMAGES.marketScannerWall}
          alt="Canlı Teknik Piyasa Tarayıcısı"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/82 to-[#0B0E11]/45" />
        <div className="relative z-10 w-full p-5 sm:p-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-xl">
            <div className="text-[11px] font-bold text-[#FCD535] tracking-wider flex items-center gap-1.5 uppercase">
              <Radar className="w-4 h-4" />
              Canlı Teknik Piyasa Tarayıcısı & Korelasyon Matrisi
            </div>
            <h3 className="font-display font-extrabold text-xl sm:text-2xl text-white mt-1">
              {markets.length}+ Parite Arasından Anlık Fırsatları Tara
            </h3>
            <p className="text-xs text-[#EAECEF]/85 mt-1">
              Aşırı satım (dip), aşırı alım (düzeltme), zirve kırılımı ve yüksek volatilite filtreleriyle fırsatları saniyeler içinde yakala.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <div className="grid grid-cols-3 gap-1.5 font-mono tabular-nums">
              <div className="px-2.5 py-1.5 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-md text-center">
                <div className="font-sans text-[10px] text-[#B7BDC6]">Dip Fırsat</div>
                <div className="text-xs font-extrabold text-[#0ECB81]">
                  {enriched.filter((x) => x.rsi <= 42 || x.m.change24h <= -2.0).length}
                </div>
              </div>
              <div className="px-2.5 py-1.5 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-md text-center">
                <div className="font-sans text-[10px] text-[#B7BDC6]">Kırılım</div>
                <div className="text-xs font-extrabold text-[#FCD535]">
                  {enriched.filter((x) => x.rangePosPct >= 75 && x.m.change24h > 0).length}
                </div>
              </div>
              <div className="px-2.5 py-1.5 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-md text-center">
                <div className="font-sans text-[10px] text-[#B7BDC6]">Volatil</div>
                <div className="text-xs font-extrabold text-[#F6465D]">
                  {enriched.filter((x) => x.volScore >= 2.2).length}
                </div>
              </div>
            </div>

            <div className="relative w-full sm:w-56">
              <Search className="w-4 h-4 text-[#B7BDC6] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Parite veya sektör ara..."
                className="w-full bg-[#0B0E11]/90 border border-white/20 backdrop-blur-md rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-[#B7BDC6] focus:outline-none focus:border-[#FCD535]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Filters & Screener Table */}
      <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-4 sm:p-5 space-y-4">

        {/* Scanner Strategy & Category Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'En Hareketliler', icon: Flame },
                { id: 'oversold', label: 'Aşırı Satım (Dip)', icon: TrendingUp },
                { id: 'overbought', label: 'Aşırı Alım (Tepe)', icon: TrendingDown },
                { id: 'breakout', label: 'Zirve Kırılımı', icon: ArrowUpRight },
                { id: 'volatile', label: 'Yüksek Volatilite', icon: Activity },
              ] as const
            ).map((p) => {
              const Icon = p.icon;
              return (
                <button
                  key={p.id}
                  onClick={() => setPreset(p.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    preset === p.id
                      ? 'gold-gradient text-[#0B0E11]'
                      : 'bg-[#0B0E11] border border-[#2B3139] text-[#EAECEF] hover:border-[#FCD535]/50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {p.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 bg-[#0B0E11] border border-[#2B3139] p-1 rounded-xl">
            {(
              [
                { id: 'all', label: 'Tümü' },
                { id: 'crypto', label: 'Kripto' },
                { id: 'bist', label: 'BIST' },
                { id: 'global', label: 'ABD/FX' },
                { id: 'commodity', label: 'Emtia' },
              ] as const
            ).map((c) => (
              <button
                key={c.id}
                onClick={() => setCategory(c.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  category === c.id ? 'bg-[#2B3139] text-[#FCD535]' : 'text-[#848E9C] hover:text-white'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Screener Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#2B3139] text-[11px] text-[#848E9C]">
                <th className="py-2.5 px-2">Parite</th>
                <th className="py-2.5 px-2 text-right">Fiyat</th>
                <th className="py-2.5 px-2 text-right">24s Değişim</th>
                <th className="py-2.5 px-2 text-center">RSI (14)</th>
                <th className="py-2.5 px-2 hidden md:table-cell">24s Bant Konumu</th>
                <th className="py-2.5 px-2 hidden sm:table-cell">Teknik Durum</th>
                <th className="py-2.5 px-2 text-right">Hızlı İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2B3139]/60 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#848E9C]">
                    Bu tarama filtresine uyan parite bulunamadı.
                  </td>
                </tr>
              ) : (
                filtered.map(({ m, rsi, rangePosPct, signalLabel }) => {
                  const up = m.change24h >= 0;
                  return (
                    <tr
                      key={m.symbol}
                      onClick={() => onJumpToSymbol(m.symbol)}
                      className="hover:bg-[#1E2329] transition-colors cursor-pointer"
                    >
                      <td className="py-2.5 px-2">
                        <div className="flex items-center gap-2">
                          <AssetIcon symbol={m.symbol} category={m.category} size="xs" />
                          <div className="min-w-0">
                            <div className="font-display font-bold text-white flex items-center gap-1.5">
                              <span>{m.symbol}</span>
                              <span className="text-[10px] font-mono text-[#848E9C]">
                                {m.maxLeverage}x
                              </span>
                            </div>
                            <div className="text-[10px] text-[#848E9C] truncate max-w-[130px]">
                              {m.name}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono font-bold text-white tabular-nums">
                        {formatInstrumentPrice(m.priceTry, m, state.currency, state.usdTryRate)}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono font-bold tabular-nums">
                        <span
                          className={`inline-block px-2 py-0.5 rounded ${
                            up
                              ? 'bg-[#0ECB81]/15 text-[#0ECB81]'
                              : 'bg-[#F6465D]/15 text-[#F6465D]'
                          }`}
                        >
                          {formatPct(m.change24h)}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono font-bold tabular-nums">
                        <span
                          className={
                            rsi <= 36
                              ? 'text-[#0ECB81]'
                              : rsi >= 66
                              ? 'text-[#F6465D]'
                              : 'text-[#EAECEF]'
                          }
                        >
                          {rsi.toFixed(0)}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 hidden md:table-cell">
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-1.5 rounded-full bg-[#0B0E11] overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${Math.max(5, rangePosPct)}%`,
                                backgroundColor:
                                  rangePosPct >= 75
                                    ? '#0ECB81'
                                    : rangePosPct <= 25
                                    ? '#F6465D'
                                    : '#FCD535',
                              }}
                            />
                          </div>
                          <span className="font-mono text-[10px] text-[#848E9C] tabular-nums">
                            %{rangePosPct.toFixed(0)}
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 px-2 hidden sm:table-cell">
                        <span className="text-[11px] font-semibold text-[#FCD535]">
                          {signalLabel}
                        </span>
                      </td>
                      <td
                        className="py-2.5 px-2 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => quickTrade(m, 'LONG')}
                            disabled={state.cashTry < 500}
                            className="px-2 py-1 rounded bg-[#0ECB81]/15 hover:bg-[#0ECB81] text-[#0ECB81] hover:text-[#0B0E11] font-bold text-[10px] cursor-pointer disabled:opacity-40"
                          >
                            Long
                          </button>
                          <button
                            onClick={() => quickTrade(m, 'SHORT')}
                            disabled={state.cashTry < 500}
                            className="px-2 py-1 rounded bg-[#F6465D]/15 hover:bg-[#F6465D] text-[#F6465D] hover:text-white font-bold text-[10px] cursor-pointer disabled:opacity-40"
                          >
                            Short
                          </button>
                          <button
                            onClick={() => onJumpToSymbol(m.symbol)}
                            className="px-2 py-1 rounded bg-[#2B3139] hover:bg-[#FCD535] text-[#FCD535] hover:text-[#0B0E11] font-bold text-[10px] cursor-pointer"
                          >
                            Grafik
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Multi-Asset Correlation Matrix */}
      <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="font-display font-bold text-base text-white">
              Çoklu Varlık Korelasyon Matrisi (Portföy Risk & Hedge Analizi)
            </h4>
            <p className="text-xs text-[#848E9C]">
              +1,00 birlikte hareketi, 0 bağımsızlığı, -1,00 ters yönlü hedge ilişkisini gösterir. Düşük korelasyonlu varlıklar portföy riskini azaltır.
            </p>
          </div>
          <div className="text-[11px] font-mono text-[#848E9C]">
            Canlı Getiri Serisi · {formatMoney(state.cashTry, state.currency, state.usdTryRate, true)} Likit
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-center border-collapse font-mono text-xs tabular-nums">
            <thead>
              <tr>
                <th className="py-2 px-2 text-left text-[#848E9C] font-sans text-[11px]">Varlık</th>
                {corrMatrix.map((row) => (
                  <th key={row.symbol} className="py-2 px-2 text-[#FCD535] font-bold">
                    {row.symbol}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2B3139]/50">
              {corrMatrix.map((row) => (
                <tr key={row.symbol}>
                  <td className="py-2 px-2 text-left font-bold text-white">{row.symbol}</td>
                  {row.cells.map((cell) => {
                    const isSelf = row.symbol === cell.symbol;
                    const bg = isSelf
                      ? 'bg-[#2B3139] text-[#FCD535]'
                      : cell.val >= 0.45
                      ? 'bg-[#0ECB81]/25 text-[#0ECB81]'
                      : cell.val <= -0.35
                      ? 'bg-[#F6465D]/25 text-[#F6465D]'
                      : 'bg-[#0B0E11] text-[#B7BDC6]';
                    return (
                      <td key={cell.symbol} className="p-1">
                        <div className={`py-1.5 rounded-lg font-semibold ${bg}`}>
                          {cell.val >= 0 ? '+' : ''}
                          {cell.val.toFixed(2)}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
