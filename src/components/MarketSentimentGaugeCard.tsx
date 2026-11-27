import React, { useMemo } from 'react';
import { Activity, Flame, Gauge, ShieldAlert, TrendingDown, TrendingUp } from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { MarketInstrument } from '../types';
import { formatPct } from '../utils/formatters';

interface MarketSentimentGaugeCardProps {
  markets: MarketInstrument[];
  onSelectSymbol?: (symbol: string) => void;
}

interface SectorStat {
  id: string;
  labelTr: string;
  labelEn: string;
  avgChange: number;
  count: number;
}

export const MarketSentimentGaugeCard: React.FC<MarketSentimentGaugeCardProps> = ({
  markets,
  onSelectSymbol,
}) => {
  const { t } = useAppSettings();

  const metrics = useMemo(() => {
    if (!markets.length) {
      return {
        index: 50,
        advancers: 0,
        decliners: 0,
        breadthPct: 50,
        avgVolatility: 0,
        sectors: [] as SectorStat[],
        hottest: null as MarketInstrument | null,
      };
    }

    let advancers = 0;
    let decliners = 0;
    let sumChange = 0;
    let sumAbsChange = 0;
    let hottest = markets[0];

    const buckets: Record<string, { sum: number; count: number }> = {
      crypto: { sum: 0, count: 0 },
      bist: { sum: 0, count: 0 },
      global: { sum: 0, count: 0 },
      commodity: { sum: 0, count: 0 },
      fund: { sum: 0, count: 0 },
    };

    for (const m of markets) {
      const ch = Number.isFinite(m.change24h) ? m.change24h : 0;
      if (ch >= 0) advancers += 1;
      else decliners += 1;
      sumChange += ch;
      sumAbsChange += Math.abs(ch);
      if (Math.abs(ch) > Math.abs(hottest.change24h)) {
        hottest = m;
      }
      if (buckets[m.category]) {
        buckets[m.category].sum += ch;
        buckets[m.category].count += 1;
      }
    }

    const breadthRatio = advancers / markets.length; // 0..1
    const avgChange = sumChange / markets.length;
    const avgVolatility = sumAbsChange / markets.length;

    // Combine market breadth (55% weight) + average momentum (35%) + low-panic stability (10%)
    const breadthScore = breadthRatio * 100;
    const momentumScore = Math.max(0, Math.min(100, 50 + avgChange * 11));
    const stabilityBonus = avgChange >= 0 ? Math.min(8, avgVolatility * 1.4) : -Math.min(10, avgVolatility * 1.6);

    const rawIndex = Math.round(breadthScore * 0.55 + momentumScore * 0.45 + stabilityBonus);
    const index = Math.max(4, Math.min(96, rawIndex));

    const sectors: SectorStat[] = [
      { id: 'crypto', labelTr: 'Kripto', labelEn: 'Crypto', avgChange: buckets.crypto.count ? buckets.crypto.sum / buckets.crypto.count : 0, count: buckets.crypto.count },
      { id: 'bist', labelTr: 'BIST', labelEn: 'BIST', avgChange: buckets.bist.count ? buckets.bist.sum / buckets.bist.count : 0, count: buckets.bist.count },
      { id: 'global', labelTr: 'Küresel', labelEn: 'Global', avgChange: buckets.global.count ? buckets.global.sum / buckets.global.count : 0, count: buckets.global.count },
      { id: 'commodity', labelTr: 'Emtia', labelEn: 'Metals', avgChange: buckets.commodity.count ? buckets.commodity.sum / buckets.commodity.count : 0, count: buckets.commodity.count },
    ].filter((s) => s.count > 0);

    return {
      index,
      advancers,
      decliners,
      breadthPct: Math.round(breadthRatio * 100),
      avgVolatility,
      sectors,
      hottest,
    };
  }, [markets]);

  const regime = useMemo(() => {
    const v = metrics.index;
    if (v <= 24) {
      return {
        labelTr: 'Aşırı Korku',
        labelEn: 'Extreme Fear',
        hintTr: 'Panik satışları yüksek — kademeli fırsat & sıkı stop bölgesi.',
        hintEn: 'High panic selling — staggered entries & tight risk control.',
        color: '#F6465D',
      };
    }
    if (v <= 44) {
      return {
        labelTr: 'Temkinli / Korku',
        labelEn: 'Fear',
        hintTr: 'Satıcılar baskın — destek onayı beklemeden yüksek kaldıraç alma.',
        hintEn: 'Sellers lead — wait for support confirmation before leveraging.',
        color: '#FB923C',
      };
    }
    if (v <= 56) {
      return {
        labelTr: 'Dengeli / Nötr',
        labelEn: 'Neutral',
        hintTr: 'Alıcı ve satıcılar dengede — kırılım yönü takip edilmeli.',
        hintEn: 'Balanced order flow — monitor breakout direction.',
        color: '#FCD535',
      };
    }
    if (v <= 75) {
      return {
        labelTr: 'İyimser / Açgözlülük',
        labelEn: 'Greed',
        hintTr: 'Risk iştahı güçlü — kâr al (TP) seviyelerini kademeli kilitle.',
        hintEn: 'Strong risk appetite — trail take-profit targets steadily.',
        color: '#34D399',
      };
    }
    return {
      labelTr: 'Aşırı Coşku',
      labelEn: 'Extreme Greed',
      hintTr: 'FOMO zirvede — ani geri çekilmelere karşı teminatı koru.',
      hintEn: 'Peak FOMO — guard margin against sudden pullbacks.',
      color: '#0ECB81',
    };
  }, [metrics.index]);

  // Semicircle SVG needle angle (-90 deg = 0, +90 deg = 100)
  const angleDeg = -90 + (metrics.index / 100) * 180;
  const angleRad = (angleDeg * Math.PI) / 180;
  const cx = 110;
  const cy = 100;
  const r = 74;
  const nx = cx + r * Math.sin(angleRad);
  const ny = cy - r * Math.cos(angleRad);

  return (
    <div className="rounded-2xl bg-[#0F141E] border border-white/[0.08] p-5 flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-[#FCD535]" />
            <h3 className="font-display font-extrabold text-base text-white">
              {t('Canlı Korku & Açgözlülük Endeksi', 'Live Fear & Greed Index')}
            </h3>
          </div>
          <p className="text-xs text-[#9AA5B6] mt-0.5">
            {t(
              `${markets.length} enstrümanın anlık fiyat akışı ve piyasa genişliğinden hesaplanır`,
              `Computed live from ${markets.length} instruments & real-time market breadth`
            )}
          </p>
        </div>

        <span
          className="px-2.5 py-1 rounded-lg font-mono text-xs font-extrabold border shrink-0"
          style={{
            color: regime.color,
            borderColor: `${regime.color}55`,
            backgroundColor: `${regime.color}18`,
          }}
        >
          {t(regime.labelTr, regime.labelEn)}
        </span>
      </div>

      {/* Main Gauge + Breadth Telemetry */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        {/* Semicircular SVG Gauge */}
        <div className="sm:col-span-5 flex flex-col items-center justify-center">
          <svg viewBox="0 0 220 120" className="w-full max-w-[220px] overflow-visible">
            <defs>
              <linearGradient id="fgGaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#F6465D" />
                <stop offset="35%" stopColor="#FB923C" />
                <stop offset="55%" stopColor="#FCD535" />
                <stop offset="100%" stopColor="#0ECB81" />
              </linearGradient>
            </defs>
            {/* Background track */}
            <path
              d="M 24 100 A 86 86 0 0 1 196 100"
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="14"
              strokeLinecap="round"
            />
            {/* Colored arc */}
            <path
              d="M 24 100 A 86 86 0 0 1 196 100"
              fill="none"
              stroke="url(#fgGaugeGrad)"
              strokeWidth="14"
              strokeLinecap="round"
            />
            {/* Needle */}
            <line
              x1={cx}
              y1={cy}
              x2={nx}
              y2={ny}
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx={cx} cy={cy} r="6" fill={regime.color} stroke="#0B0F17" strokeWidth="2.5" />
            {/* Score readout */}
            <text
              x={cx}
              y="84"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="26"
              fontWeight="800"
              fontFamily="JetBrains Mono, monospace"
            >
              {metrics.index}
            </text>
            <text x="20" y="116" fill="#9AA5B6" fontSize="10" fontWeight="600">
              0
            </text>
            <text x="103" y="116" fill="#9AA5B6" fontSize="10" fontWeight="600">
              50
            </text>
            <text x="184" y="116" fill="#9AA5B6" fontSize="10" fontWeight="600">
              100
            </text>
          </svg>
        </div>

        {/* Right Telemetry Stack */}
        <div className="sm:col-span-7 space-y-3">
          {/* Advancing vs Declining Market Breadth Bar */}
          <div className="rounded-xl bg-[#0A0E16] border border-white/[0.06] p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#0ECB81] flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" />
                {t('Yükselen', 'Advancing')}: {metrics.advancers}
              </span>
              <span className="font-mono font-bold text-slate-300">%{metrics.breadthPct}</span>
              <span className="font-semibold text-[#F6465D] flex items-center gap-1">
                {t('Düşen', 'Declining')}: {metrics.decliners}
                <TrendingDown className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#F6465D]/40 overflow-hidden flex">
              <div
                className="h-full bg-[#0ECB81] transition-all duration-500"
                style={{ width: `${metrics.breadthPct}%` }}
              />
            </div>
          </div>

          {/* Sector Momentum Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {metrics.sectors.map((sec) => {
              const up = sec.avgChange >= 0;
              return (
                <div
                  key={sec.id}
                  className="rounded-xl bg-[#0A0E16] border border-white/[0.06] px-2.5 py-2 text-center"
                >
                  <div className="text-[11px] font-semibold text-[#9AA5B6]">
                    {t(sec.labelTr, sec.labelEn)}
                  </div>
                  <div
                    className={`font-mono font-bold text-xs tabular-nums mt-0.5 ${
                      up ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                    }`}
                  >
                    {formatPct(sec.avgChange)}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Tactile Regime Hint + Hottest Mover Shortcut */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 text-[#C8D0DC] min-w-0">
              {metrics.index <= 35 ? (
                <ShieldAlert className="w-3.5 h-3.5 text-[#F6465D] shrink-0" />
              ) : (
                <Activity className="w-3.5 h-3.5 text-[#FCD535] shrink-0" />
              )}
              <span className="truncate">{t(regime.hintTr, regime.hintEn)}</span>
            </div>
            {metrics.hottest && (
              <button
                type="button"
                onClick={() => onSelectSymbol?.(metrics.hottest!.symbol)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#161E2E] hover:bg-[#1E293D] border border-white/10 font-mono text-xs font-bold text-[#FCD535] cursor-pointer transition-colors shrink-0"
              >
                <Flame className="w-3.5 h-3.5 text-orange-400" />
                <span>{metrics.hottest.symbol}</span>
                <span
                  className={
                    metrics.hottest.change24h >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                  }
                >
                  {formatPct(metrics.hottest.change24h)}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
