import React, { useMemo, useState } from 'react';
import { Flame, Gauge, Layers, TrendingDown, TrendingUp } from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { GameEngine } from '../hooks/useGameEngine';
import { MarketCategory } from '../types';
import { formatInstrumentPrice, formatPct } from '../utils/formatters';
import { AssetIcon } from './AssetIcon';

interface MarketHeatmapPanelProps {
  engine: GameEngine;
  onSelectSymbol: (symbol: string) => void;
}

type HeatmapFilter = 'all' | MarketCategory;

export const MarketHeatmapPanel: React.FC<MarketHeatmapPanelProps> = ({
  engine,
  onSelectSymbol,
}) => {
  const { state, markets } = engine;
  const { t } = useAppSettings();
  const [cat, setCat] = useState<HeatmapFilter>('all');

  const sentiment = useMemo(() => {
    if (markets.length === 0) {
      return { score: 50, label: t('Nötr', 'Neutral'), color: '#FCD535', advancers: 0, decliners: 0 };
    }
    const advancers = markets.filter((m) => m.change24h >= 0).length;
    const decliners = markets.length - advancers;
    const breadthPct = (advancers / markets.length) * 100;
    const avgChange = markets.reduce((acc, m) => acc + m.change24h, 0) / markets.length;
    const rawScore = Math.round(breadthPct * 0.65 + (50 + avgChange * 7.5) * 0.35);
    const score = Math.max(8, Math.min(94, rawScore));

    if (score >= 72)
      return { score, label: t('Aşırı Açgözlülük', 'Extreme Greed'), color: '#0ECB81', advancers, decliners };
    if (score >= 56)
      return { score, label: t('Açgözlülük', 'Greed'), color: '#34D399', advancers, decliners };
    if (score >= 44)
      return { score, label: t('Dengeli / Nötr', 'Neutral'), color: '#FCD535', advancers, decliners };
    if (score >= 28)
      return { score, label: t('Korku', 'Fear'), color: '#FB923C', advancers, decliners };
    return { score, label: t('Aşırı Korku', 'Extreme Fear'), color: '#F6465D', advancers, decliners };
  }, [markets, t]);

  const sectorStats = useMemo(() => {
    const groups: Record<MarketCategory, { label: string; sum: number; count: number }> = {
      crypto: { label: t('Kripto', 'Crypto'), sum: 0, count: 0 },
      bist: { label: 'BIST 100', sum: 0, count: 0 },
      global: { label: t('ABD & FX', 'US & FX'), sum: 0, count: 0 },
      commodity: { label: t('Altın & Emtia', 'Gold & FX'), sum: 0, count: 0 },
      fund: { label: t('Fonlar', 'Funds'), sum: 0, count: 0 },
    };
    for (const m of markets) {
      if (groups[m.category]) {
        groups[m.category].sum += m.change24h;
        groups[m.category].count += 1;
      }
    }
    return Object.entries(groups)
      .filter(([, v]) => v.count > 0)
      .map(([key, v]) => ({
        id: key as MarketCategory,
        label: v.label,
        avgChange: v.sum / v.count,
      }))
      .sort((a, b) => b.avgChange - a.avgChange);
  }, [markets, t]);

  const tiles = useMemo(() => {
    const pool = cat === 'all' ? markets : markets.filter((m) => m.category === cat);
    return [...pool]
      .sort(
        (a, b) =>
          Math.abs(b.change24h) * 0.4 +
          b.volume24h * 1e-9 -
          (Math.abs(a.change24h) * 0.4 + a.volume24h * 1e-9)
      )
      .slice(0, 18);
  }, [markets, cat]);

  const getTileStyle = (chg: number) => {
    if (chg >= 4) return 'bg-[#0B3B2A] border-[#0ECB81]/65 hover:border-[#0ECB81] text-[#D1FAE5]';
    if (chg >= 1.2) return 'bg-[#0E2C22] border-[#0ECB81]/40 hover:border-[#0ECB81] text-[#EAECEF]';
    if (chg >= 0) return 'bg-[#12201C] border-[#0ECB81]/25 hover:border-[#0ECB81]/60 text-[#EAECEF]';
    if (chg <= -4) return 'bg-[#3D141C] border-[#F6465D]/65 hover:border-[#F6465D] text-[#FEE2E2]';
    if (chg <= -1.2) return 'bg-[#2B141A] border-[#F6465D]/40 hover:border-[#F6465D] text-[#EAECEF]';
    return 'bg-[#1F1518] border-[#F6465D]/25 hover:border-[#F6465D]/60 text-[#EAECEF]';
  };

  const gaugeAngle = -90 + (sentiment.score / 100) * 180;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
      {/* Left 8 Cols: Live Multi-Asset Market Heatmap */}
      <div className="xl:col-span-8 bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 flex flex-col justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#FCD535]" />
              {t('Canlı Piyasa Isı Haritası', 'Live Market Heatmap')}
            </h3>
            <p className="text-xs text-[#848E9C]">
              {t(
                'Anlık momentum ve hacme göre renk kodlu piyasa haritası — herhangi bir kutuya tıkla, hemen işlem aç',
                'Color-coded by real-time momentum and volume — click any tile to open its chart'
              )}
            </p>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
            {(
              [
                { id: 'all', label: t('Tümü', 'All') },
                { id: 'crypto', label: t('Kripto', 'Crypto') },
                { id: 'bist', label: 'BIST' },
                { id: 'global', label: t('ABD/FX', 'US/FX') },
                { id: 'commodity', label: t('Emtia', 'Commodities') },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setCat(f.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  cat === f.id
                    ? 'gold-gradient text-[#0B0E11]'
                    : 'bg-[#0B0E11] border border-[#2B3139] text-[#EAECEF] hover:border-[#FCD535]/50'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {tiles.map((m, idx) => {
            const up = m.change24h >= 0;
            const isHeroTile = idx < 2;
            return (
              <button
                key={m.symbol}
                type="button"
                onClick={() => onSelectSymbol(m.symbol)}
                className={`rounded-xl border p-2.5 text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 active:scale-[0.98] ${
                  isHeroTile ? 'col-span-3 sm:col-span-2 min-h-[88px]' : 'min-h-[76px]'
                } ${getTileStyle(m.change24h)}`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <AssetIcon symbol={m.symbol} category={m.category} size="xs" />
                    <span className="font-display font-extrabold text-xs text-white truncate">
                      {m.symbol}
                    </span>
                  </div>
                  <span
                    className={`font-mono font-extrabold text-[11px] tabular-nums shrink-0 ${
                      up ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                    }`}
                  >
                    {formatPct(m.change24h)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1 text-[10px] font-mono tabular-nums opacity-85">
                  <span className="truncate font-sans">{m.name}</span>
                  <span className="shrink-0 text-white">
                    {formatInstrumentPrice(m.priceTry, m, state.currency, state.usdTryRate)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right 4 Cols: Fear & Greed Sentiment Gauge + Sector Breadth */}
      <div className="xl:col-span-4 bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display font-bold text-base text-white flex items-center gap-1.5">
              <Gauge className="w-4 h-4 text-[#FCD535]" />
              {t('Korku & Açgözlülük Endeksi', 'Fear & Greed Index')}
            </h3>
            <p className="text-[11px] text-[#848E9C]">
              {t(
                `${markets.length} paritenin anlık yönünden hesaplanır`,
                `Calculated live across ${markets.length} instruments`
              )}
            </p>
          </div>
          <span
            className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#0B0E11] border border-[#2B3139]"
            style={{ color: sentiment.color }}
          >
            {sentiment.label}
          </span>
        </div>

        {/* Semicircular SVG Gauge */}
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 220 124" className="w-52 h-28 overflow-visible">
            <defs>
              <linearGradient id="fgGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#F6465D" />
                <stop offset="35%" stopColor="#FB923C" />
                <stop offset="55%" stopColor="#FCD535" />
                <stop offset="100%" stopColor="#0ECB81" />
              </linearGradient>
            </defs>
            <path
              d="M 22 108 A 88 88 0 0 1 198 108"
              fill="none"
              stroke="#2B3139"
              strokeWidth="14"
              strokeLinecap="round"
            />
            <path
              d="M 22 108 A 88 88 0 0 1 198 108"
              fill="none"
              stroke="url(#fgGrad)"
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray="276"
              strokeDashoffset={276 - (sentiment.score / 100) * 276}
            />
            <g transform={`translate(110, 108) rotate(${gaugeAngle})`}>
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="-68"
                stroke="#FFFFFF"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="0" cy="0" r="5" fill="#FCD535" />
            </g>
            <text
              x="110"
              y="92"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="26"
              fontWeight="800"
              fontFamily="JetBrains Mono, monospace"
            >
              {sentiment.score}
            </text>
            <text x="18" y="122" fill="#F6465D" fontSize="9.5" fontWeight="700">
              {t('KORKU', 'FEAR')}
            </text>
            <text x="155" y="122" fill="#0ECB81" fontSize="9.5" fontWeight="700">
              {t('AÇGÖZLÜLÜK', 'GREED')}
            </text>
          </svg>

          <div className="w-full grid grid-cols-2 gap-2 text-xs font-mono tabular-nums mt-1">
            <div className="px-3 py-1.5 rounded-lg bg-[#0B0E11] border border-[#2B3139] flex items-center justify-between">
              <span className="font-sans text-[11px] text-[#848E9C] flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-[#0ECB81]" /> {t('Yükselen', 'Advancing')}
              </span>
              <strong className="text-[#0ECB81]">{sentiment.advancers}</strong>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-[#0B0E11] border border-[#2B3139] flex items-center justify-between">
              <span className="font-sans text-[11px] text-[#848E9C] flex items-center gap-1">
                <TrendingDown className="w-3.5 h-3.5 text-[#F6465D]" /> {t('Düşen', 'Declining')}
              </span>
              <strong className="text-[#F6465D]">{sentiment.decliners}</strong>
            </div>
          </div>
        </div>

        {/* Sector Performance Bar */}
        <div className="space-y-1.5 pt-2 border-t border-[#2B3139]">
          <div className="text-[11px] font-semibold text-[#848E9C] flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#FCD535]" />
            {t('Piyasa Bazlı 24s Ortalama Performans', '24h Average Sector Performance')}
          </div>
          <div className="space-y-1.5">
            {sectorStats.map((s) => {
              const up = s.avgChange >= 0;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setCat(s.id)}
                  className="w-full flex items-center justify-between text-xs hover:bg-[#0B0E11] px-2 py-1 rounded-lg transition-colors cursor-pointer"
                >
                  <span className="text-[#EAECEF] font-medium">{s.label}</span>
                  <span
                    className={`font-mono font-bold tabular-nums ${
                      up ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                    }`}
                  >
                    {formatPct(s.avgChange)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
