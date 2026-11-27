import React, { useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  Brain,
  CheckCircle2,
  Flame,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import {
  CandleData,
  LeveragedPosition,
  MarketInstrument,
  RealWhaleTrade,
  TradeRecord,
} from '../types';

interface TraderPsychologyCardProps {
  instrument: MarketInstrument;
  candles: CandleData[];
  leverage: number;
  marketMode: 'usdm' | 'coinm' | 'spot' | 'scalp';
  enableTpSl: boolean;
  positions: LeveragedPosition[];
  trades: TradeRecord[];
  liveWhaleTrades: RealWhaleTrade[];
  onApplySafeLeverage?: () => void;
  onEnableProtection?: () => void;
}

export const TraderPsychologyCard: React.FC<TraderPsychologyCardProps> = ({
  instrument,
  candles,
  leverage,
  marketMode,
  enableTpSl,
  positions,
  trades,
  liveWhaleTrades,
  onApplySafeLeverage,
  onEnableProtection,
}) => {
  const { t } = useAppSettings();

  const analysis = useMemo(() => {
    const price = Math.max(1e-9, instrument.priceTry);
    const intradayRangePct =
      instrument.high24h > instrument.low24h
        ? ((instrument.high24h - instrument.low24h) / price) * 100
        : Math.abs(instrument.change24h) * 1.4;

    // Recent OHLCV candle ATR & body-to-wick turbulence
    const recentCandles = candles.slice(-14);
    let avgCandleRangePct = intradayRangePct / 4;
    let avgVolumeRatio = 1.0;
    if (recentCandles.length >= 4) {
      const ranges = recentCandles.map((c) => ((c.high - c.low) / Math.max(1e-9, c.close)) * 100);
      avgCandleRangePct = ranges.reduce((s, r) => s + r, 0) / ranges.length;
      const vols = recentCandles.map((c) => c.volume);
      const meanVol = vols.reduce((s, v) => s + v, 0) / vols.length;
      const lastVol = vols[vols.length - 1] ?? meanVol;
      avgVolumeRatio = meanVol > 0 ? lastVol / meanVol : 1.0;
    }

    // Whale flow intensity on this symbol
    const symbolWhales = liveWhaleTrades.filter((w) => w.symbol === instrument.symbol).slice(0, 8);
    const whaleSpike = Math.min(20, symbolWhales.length * 4);

    // Normalized Volatility Index (0..100)
    const rawVolScore =
      instrument.volatility * 1350 + intradayRangePct * 5.2 + avgCandleRangePct * 14;
    const volatilityScore = Math.max(12, Math.min(98, Math.round(rawVolScore)));

    // Normalized Volume & Momentum Pressure (0..100)
    const logVol = Math.log10(Math.max(10_000, instrument.volume24h));
    const volumeIntensity = Math.max(
      18,
      Math.min(98, Math.round((logVol - 4) * 14 + (avgVolumeRatio - 0.7) * 24 + whaleSpike))
    );

    // Recent trading streak context
    const recentClosed = trades
      .filter((tr) => tr.type.endsWith('_CLOSE') || tr.type === 'LIQUIDATION')
      .slice(0, 5);
    const recentLosses = recentClosed.filter((tr) => tr.realizedPnlTry < 0).length;
    const recentWins = recentClosed.filter((tr) => tr.realizedPnlTry > 0).length;

    const effectiveLev = marketMode === 'spot' ? 1 : leverage;
    const absChange = Math.abs(instrument.change24h);

    // 4 Psychological Sub-Indices (0..100)
    const fomoRisk = Math.max(
      8,
      Math.min(
        96,
        Math.round(
          (instrument.change24h > 0 ? instrument.change24h * 9.5 : absChange * 2.5) +
            volumeIntensity * 0.28 +
            (recentWins >= 3 ? 14 : 0) +
            (effectiveLev >= 25 ? 12 : 0)
        )
      )
    );

    const stressPressure = Math.max(
      10,
      Math.min(
        96,
        Math.round(
          volatilityScore * 0.52 +
            (instrument.change24h < 0 ? Math.abs(instrument.change24h) * 7.5 : 0) +
            recentLosses * 11 +
            Math.min(24, (effectiveLev / 100) * 28)
        )
      )
    );

    const decisionDiscipline = Math.max(
      15,
      Math.min(
        96,
        Math.round(
          84 -
            (effectiveLev > 20 ? (effectiveLev - 20) * 0.38 : 0) -
            (volatilityScore > 70 ? 14 : 0) -
            (recentLosses >= 2 ? 12 : 0) +
            (enableTpSl ? 14 : -10) -
            (positions.length > 4 ? 8 : 0)
        )
      )
    );

    const liquidityConfidence = Math.max(
      20,
      Math.min(98, Math.round(volumeIntensity * 0.72 + (100 - volatilityScore) * 0.28))
    );

    // Overall Psychological Balance Score (higher = calmer & more optimal decision state)
    const balanceScore = Math.max(
      12,
      Math.min(
        95,
        Math.round(decisionDiscipline * 0.45 + (100 - stressPressure) * 0.3 + (100 - fomoRisk) * 0.25)
      )
    );

    // Determine Dominant Emotional State & Actionable Insight
    let stateLabelTr = 'Sakin & Disiplinli';
    let stateLabelEn = 'Calm & Disciplined';
    let tone: 'calm' | 'caution' | 'danger' = 'calm';
    let summaryTr = '';
    let summaryEn = '';
    let adviceTr = '';
    let adviceEn = '';

    if (stressPressure >= 72 || (recentLosses >= 2 && effectiveLev >= 15)) {
      stateLabelTr = 'Yüksek Stres & Kayıp Baskısı';
      stateLabelEn = 'High Stress & Loss Pressure';
      tone = 'danger';
      summaryTr = `${instrument.symbol} tarafında %${intradayRangePct.toFixed(1)} günlük salınım ve yüksek hacim dalgaları karar kalitesini zorluyor. İntikam işlemi veya erken panik kapanışı riski belirgin.`;
      summaryEn = `${instrument.symbol} is showing a ${intradayRangePct.toFixed(1)}% intraday swing with elevated volume waves, increasing panic-exit or revenge-trade bias.`;
      adviceTr = 'Pozisyon boyutunu yarıya indir, 5x altında kal ve mutlaka Stop-Loss tanımla.';
      adviceEn = 'Cut position size in half, stay at or below 5x leverage, and lock in a Stop-Loss.';
    } else if (fomoRisk >= 68) {
      stateLabelTr = 'FOMO & Coşku Tuzağı';
      stateLabelEn = 'FOMO & Euphoria Bias';
      tone = 'caution';
      summaryTr = `Güçlü yükseliş ivmesi (${instrument.change24h >= 0 ? '+' : ''}${instrument.change24h.toFixed(2)}%) ve yoğun hacim, tepeden acele giriş (FOMO) eğilimini tetikliyor.`;
      summaryEn = `Sharp upside momentum (${instrument.change24h >= 0 ? '+' : ''}${instrument.change24h.toFixed(2)}%) and surging volume increase late-entry FOMO risk.`;
      adviceTr = 'Mum kapanışını veya geri çekilme (pullback) limit emrini bekle; piyasa emriyle kovalama.';
      adviceEn = 'Wait for candle close or a pullback limit order instead of chasing with market orders.';
    } else if (volatilityScore >= 65) {
      stateLabelTr = 'Volatilite Tetiklenmesi';
      stateLabelEn = 'Volatility Alertness';
      tone = 'caution';
      summaryTr = `Hacim ve volatilite artışı ani fitil (wick) hareketleri yaratabilir. Sabırsız girişler stop avına yakalanma olasılığını yükseltiyor.`;
      summaryEn = `Elevated volatility and volume can produce sharp wicks, raising premature stop-out risk.`;
      adviceTr = 'Girişleri kademeli böl ve Stop-Loss mesafesini mum genişliğine göre ayarla.';
      adviceEn = 'Scale entries gradually and widen Stop-Loss distance relative to candle ATR.';
    } else {
      stateLabelTr = 'Dengeli & Kontrollü';
      stateLabelEn = 'Balanced & Controlled';
      tone = 'calm';
      summaryTr = `${instrument.symbol} piyasasında volatilite (%${intradayRangePct.toFixed(1)} aralık) ve hacim akışı dengeli. Stratejik planınıza sadık kalarak soğukkanlı karar vermek için elverişli zemin.`;
      summaryEn = `${instrument.symbol} shows balanced volatility (${intradayRangePct.toFixed(1)}% range) and steady volume—favorable conditions for rule-based execution.`;
      adviceTr = 'Planlı TP/SL oranını koru (en az 1:2 R/R) ve işlem günlüğüne not ekle.';
      adviceEn = 'Maintain planned TP/SL ratios (at least 1:2 R/R) and stick to your setup rules.';
    }

    return {
      intradayRangePct,
      volatilityScore,
      volumeIntensity,
      fomoRisk,
      stressPressure,
      decisionDiscipline,
      liquidityConfidence,
      balanceScore,
      stateLabelTr,
      stateLabelEn,
      tone,
      summaryTr,
      summaryEn,
      adviceTr,
      adviceEn,
      effectiveLev,
    };
  }, [instrument, candles, leverage, marketMode, enableTpSl, positions.length, trades, liveWhaleTrades]);

  const toneColor =
    analysis.tone === 'calm'
      ? '#0ECB81'
      : analysis.tone === 'caution'
      ? '#F5D37A'
      : '#F6465D';

  // Semi-circle SVG arc math (radius 36, half circumference = PI * 36 = 113.1)
  const arcTotal = 113.1;
  const arcFill = (analysis.balanceScore / 100) * arcTotal;

  const subMetrics = [
    {
      id: 'fomo',
      label: t('FOMO Riski', 'FOMO Risk'),
      val: analysis.fomoRisk,
      color: analysis.fomoRisk >= 68 ? '#F6465D' : analysis.fomoRisk >= 45 ? '#F5D37A' : '#0ECB81',
    },
    {
      id: 'stress',
      label: t('Volatilite Stresi', 'Volatility Stress'),
      val: analysis.stressPressure,
      color:
        analysis.stressPressure >= 68
          ? '#F6465D'
          : analysis.stressPressure >= 45
          ? '#F5D37A'
          : '#0ECB81',
    },
    {
      id: 'discipline',
      label: t('Karar Disiplini', 'Decision Discipline'),
      val: analysis.decisionDiscipline,
      color:
        analysis.decisionDiscipline >= 65
          ? '#0ECB81'
          : analysis.decisionDiscipline >= 45
          ? '#F5D37A'
          : '#F6465D',
    },
    {
      id: 'volume',
      label: t('Hacim Akış Gücü', 'Volume Pressure'),
      val: analysis.volumeIntensity,
      color: '#38BDF8',
    },
  ];

  return (
    <div className="bg-[#181A20] border border-[#2B3139] rounded-xl p-3.5 space-y-3">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Brain className="w-4 h-4 text-[#FCD535] shrink-0" />
            <h4 className="font-display font-bold text-xs text-[#EAECEF] truncate">
              {t('Duygusal Durum Analizi', 'Emotional State Analysis')}
            </h4>
          </div>
          <div className="text-[10px] text-[#848E9C] mt-0.5 font-mono tabular-nums">
            {instrument.symbol} · {t('Volatilite', 'Vol')} %{analysis.intradayRangePct.toFixed(1)} ·{' '}
            {t('Hacim', 'VolIdx')} {analysis.volumeIntensity}/100
          </div>
        </div>

        <span
          className="inline-flex items-center gap-1 text-[10px] font-bold shrink-0"
          style={{ color: toneColor }}
        >
          {analysis.tone === 'calm' ? (
            <CheckCircle2 className="w-3.5 h-3.5" />
          ) : analysis.tone === 'caution' ? (
            <Flame className="w-3.5 h-3.5" />
          ) : (
            <AlertTriangle className="w-3.5 h-3.5" />
          )}
          <span>{t(analysis.stateLabelTr, analysis.stateLabelEn)}</span>
        </span>
      </div>

      {/* Semi-Circular Psychological Balance Gauge + Live Impact Text */}
      <div className="rounded-lg bg-[#0B0E11] border border-[#2B3139] p-3 flex items-center gap-3">
        <div className="relative w-[84px] h-[52px] shrink-0 flex items-end justify-center">
          <svg viewBox="0 0 88 50" className="w-full h-full overflow-visible">
            <path
              d="M 8 44 A 36 36 0 0 1 80 44"
              fill="none"
              stroke="rgba(255,255,255,0.09)"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d="M 8 44 A 36 36 0 0 1 80 44"
              fill="none"
              stroke={toneColor}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={`${arcFill.toFixed(1)} ${arcTotal}`}
            />
          </svg>
          <div className="absolute bottom-0 text-center leading-none">
            <div className="font-mono font-extrabold text-sm text-white tabular-nums">
              {analysis.balanceScore}
            </div>
            <div className="text-[8.5px] text-[#848E9C] mt-0.5">{t('DENGE', 'INDEX')}</div>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="text-[11px] text-[#EAECEF] leading-snug">
            {t(analysis.summaryTr, analysis.summaryEn)}
          </div>
          <div className="text-[10px] text-[#848E9C] flex items-center gap-1.5 font-mono tabular-nums">
            <Activity className="w-3 h-3 text-[#38BDF8] shrink-0" />
            <span>
              {t('24s Trend', '24h')}:{' '}
              <strong
                className={instrument.change24h >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'}
              >
                {instrument.change24h >= 0 ? (
                  <TrendingUp className="w-2.5 h-2.5 inline mr-0.5" />
                ) : (
                  <TrendingDown className="w-2.5 h-2.5 inline mr-0.5" />
                )}
                {instrument.change24h >= 0 ? '+' : ''}
                {instrument.change24h.toFixed(2)}%
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* 4 Sub-Index Bars */}
      <div className="grid grid-cols-2 gap-2">
        {subMetrics.map((m) => (
          <div
            key={m.id}
            className="rounded-lg bg-[#0B0E11] border border-[#2B3139]/80 px-2.5 py-2 space-y-1.5"
          >
            <div className="flex items-center justify-between gap-1 text-[10px]">
              <span className="text-[#848E9C] truncate">{m.label}</span>
              <span className="font-mono font-bold tabular-nums" style={{ color: m.color }}>
                {m.val}%
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${m.val}%`, backgroundColor: m.color }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Protective Coaching Advice + One-Click Safeguards */}
      <div className="pt-2 border-t border-[#2B3139] space-y-2">
        <div className="text-[10.5px] text-[#B7BDC6] leading-snug flex items-start gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#0ECB81] shrink-0 mt-0.5" />
          <span>{t(analysis.adviceTr, analysis.adviceEn)}</span>
        </div>

        {(analysis.effectiveLev > 5 || (!enableTpSl && marketMode !== 'spot')) && (
          <div className="flex flex-wrap items-center gap-1.5">
            {analysis.effectiveLev > 5 && onApplySafeLeverage && (
              <button
                type="button"
                onClick={onApplySafeLeverage}
                className="flex-1 py-1.5 px-2 rounded-lg bg-[#0B0E11] hover:bg-[#1E2329] border border-[#FCD535]/40 text-[10px] font-bold text-[#FCD535] cursor-pointer transition-colors whitespace-nowrap"
              >
                {t('Güvenli Kaldıraç (5x)', 'Safe Leverage (5x)')}
              </button>
            )}
            {!enableTpSl && marketMode !== 'spot' && onEnableProtection && (
              <button
                type="button"
                onClick={onEnableProtection}
                className="flex-1 py-1.5 px-2 rounded-lg bg-[#0ECB81]/12 hover:bg-[#0ECB81]/20 border border-[#0ECB81]/40 text-[10px] font-bold text-[#0ECB81] cursor-pointer transition-colors whitespace-nowrap"
              >
                {t('TP/SL Koruması Aç', 'Enable TP/SL')}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
