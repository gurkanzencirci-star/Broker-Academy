import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CandlestickChart,
  CheckCircle2,
  Eye,
  Flame,
  HelpCircle,
  PauseCircle,
  Shuffle,
  TrendingDown,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import {
  CHART_DRILLS_CATALOG,
  DrillAction,
  DrillDifficulty,
  DrillPatternGroup,
} from '../data/chartDrillsCatalog';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { formatMoney } from '../utils/formatters';

interface ChartDrillTrainerProps {
  engine: GameEngine;
}

const GROUPS: ('Tümü' | DrillPatternGroup)[] = [
  'Tümü',
  'Dönüş Formasyonları',
  'Trend Devam',
  'Klasik Yapılar',
  'Fiyat Hareketi (PA)',
  'Yatay & Tuzak',
];

const DIFFICULTIES: ('Tümü' | DrillDifficulty)[] = ['Tümü', 'Başlangıç', 'Orta', 'İleri'];

export const ChartDrillTrainer: React.FC<ChartDrillTrainerProps> = ({ engine }) => {
  const { state, recordChartDrillResult } = engine;

  const [groupFilter, setGroupFilter] = useState<'Tümü' | DrillPatternGroup>('Tümü');
  const [diffFilter, setDiffFilter] = useState<'Tümü' | DrillDifficulty>('Tümü');
  const [idx, setIdx] = useState(0);
  const [guess, setGuess] = useState<DrillAction | null>(null);
  const [showEma, setShowEma] = useState(true);
  const [showSR, setShowSR] = useState(true);
  const [showHint, setShowHint] = useState(false);
  const [streak, setStreak] = useState(0);

  const filteredDrills = useMemo(() => {
    return CHART_DRILLS_CATALOG.filter((d) => {
      if (groupFilter !== 'Tümü' && d.group !== groupFilter) return false;
      if (diffFilter !== 'Tümü' && d.difficulty !== diffFilter) return false;
      return true;
    });
  }, [groupFilter, diffFilter]);

  const safeIdx = filteredDrills.length > 0 ? idx % filteredDrills.length : 0;
  const scenario = filteredDrills[safeIdx] ?? CHART_DRILLS_CATALOG[0];

  const visibleCandles = guess
    ? [...scenario.candles, ...scenario.outcomeCandles]
    : scenario.candles;

  const allLows = visibleCandles.map((c) => c.l);
  const allHighs = visibleCandles.map((c) => c.h);
  const minP = Math.min(...allLows, scenario.keyLevel) * 0.996;
  const maxP = Math.max(...allHighs, scenario.keyLevel) * 1.004;
  const range = Math.max(0.0001, maxP - minP);

  const width = 620;
  const height = 270;
  const padX = 28;
  const padY = 24;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const toY = (price: number) => padY + ((maxP - price) / range) * plotH;

  // EMA-4 smooth overlay over visible candles
  const emaPath = useMemo(() => {
    const k = 2 / (4 + 1);
    let ema = visibleCandles[0]?.c ?? 0;
    const pts = visibleCandles.map((c, i) => {
      ema = i === 0 ? c.c : c.c * k + ema * (1 - k);
      const x = padX + ((i + 0.5) / visibleCandles.length) * plotW;
      const y = toY(ema);
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    });
    return pts.join(' ');
  }, [visibleCandles, maxP, range]);

  const handleGuess = (action: DrillAction) => {
    if (guess) return;
    setGuess(action);
    const isCorrect = action === scenario.correctAction;
    setStreak((s) => (isCorrect ? s + 1 : 0));
    recordChartDrillResult(isCorrect);
  };

  const handleNext = () => {
    setGuess(null);
    setShowHint(false);
    setIdx((prev) => (prev + 1) % Math.max(1, filteredDrills.length));
  };

  const handleRandom = () => {
    setGuess(null);
    setShowHint(false);
    const next = Math.floor(Math.random() * Math.max(1, filteredDrills.length));
    setIdx(next);
  };

  const accuracy =
    state.chartDrillsCompleted > 0
      ? Math.round((state.chartDrillsCorrect / state.chartDrillsCompleted) * 100)
      : 0;

  const accuracyCircumference = 2 * Math.PI * 22;
  const accuracyDashOffset =
    accuracyCircumference - (Math.max(0, Math.min(100, accuracy)) / 100) * accuracyCircumference;

  return (
    <div className="space-y-5 animate-page-enter">
      {/* Top Progress & Catalog Filter Bar */}
      <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl overflow-hidden shadow-lg">
        <div className="media-hero-dark relative min-h-[164px] flex items-end">
          <img
            src={APP_IMAGES.marketScannerWall}
            alt="Grafik Antrenman Laboratuvarı"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/82 to-[#0B0E11]/45" />
          <div className="relative z-10 w-full p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="max-w-xl">
              <div className="text-[11px] font-bold tracking-wider uppercase text-[#FCD535] flex items-center gap-1.5">
                <CandlestickChart className="w-4 h-4" />
                208 Senaryoluk Profesyonel Grafik Antrenman Laboratuvarı
              </div>
              <h3 className="font-display font-extrabold text-lg sm:text-2xl text-white mt-1">
                Formasyonları Canlı Mumlar Üzerinde Öğren ve Ustalaş
              </h3>
              <p className="text-xs text-[#EAECEF]/85 mt-1">
                16 kurumsal teknik analiz formasyonu, 15 gerçek finansal sembol ve 5 zaman dilimi ile
                gözünü eğit. Her doğru analizde +25.000 ₺ ve +65 XP kazan!
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {/* Circular SVG Accuracy Gauge */}
              <div className="relative w-14 h-14 shrink-0 hidden sm:flex items-center justify-center rounded-full bg-[#0B0E11]/85 border border-white/15 backdrop-blur-md">
                <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
                  <circle
                    cx="28"
                    cy="28"
                    r="22"
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="4.5"
                  />
                  <circle
                    cx="28"
                    cy="28"
                    r="22"
                    fill="none"
                    stroke="#0ECB81"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeDasharray={accuracyCircumference}
                    strokeDashoffset={accuracyDashOffset}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center font-mono tabular-nums">
                  <span className="text-[11px] font-extrabold text-[#0ECB81]">%{accuracy}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 font-mono tabular-nums">
                <div className="px-3 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-md text-center">
                  <div className="font-sans text-[10px] text-[#B7BDC6]">Çözülen</div>
                  <div className="text-sm font-extrabold text-white">
                    {state.chartDrillsCompleted}/{CHART_DRILLS_CATALOG.length}
                  </div>
                </div>
                <div className="px-3 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-md text-center">
                  <div className="font-sans text-[10px] text-[#B7BDC6]">İsabet</div>
                  <div className="text-sm font-extrabold text-[#0ECB81]">%{accuracy}</div>
                </div>
                <div className="px-3 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-md text-center">
                  <div className="font-sans text-[10px] text-[#B7BDC6]">Seri</div>
                  <div className="text-sm font-extrabold text-[#F97316] flex items-center justify-center gap-1">
                    <Flame className="w-3.5 h-3.5" />
                    {streak}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pattern Group & Difficulty Filters */}
        <div className="p-4 sm:px-5 flex flex-col md:flex-row md:items-center justify-between gap-2.5 border-t border-[#2B3139]/70">
          <div className="flex flex-wrap items-center gap-1.5">
            {GROUPS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  setGroupFilter(g);
                  setIdx(0);
                  setGuess(null);
                  setShowHint(false);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                  groupFilter === g
                    ? 'gold-gradient text-[#0B0E11] border-[#FCD535]'
                    : 'bg-[#0B0E11] border-[#2B3139] text-[#B7BDC6] hover:text-white'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {DIFFICULTIES.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  setDiffFilter(d);
                  setIdx(0);
                  setGuess(null);
                  setShowHint(false);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                  diffFilter === d
                    ? 'bg-[#38BDF8]/15 border-[#38BDF8] text-[#38BDF8]'
                    : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C] hover:text-white'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Interactive Candlestick Drill Stage */}
      <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="font-mono font-bold px-2 py-0.5 rounded bg-[#FCD535]/15 text-[#FCD535]">
                {scenario.symbol} · {scenario.timeframe}
              </span>
              <span className="px-2 py-0.5 rounded bg-[#0B0E11] border border-[#2B3139] text-[#B7BDC6] font-semibold">
                {scenario.group}
              </span>
              <span
                className={`px-2 py-0.5 rounded font-semibold ${
                  scenario.difficulty === 'Başlangıç'
                    ? 'bg-[#0ECB81]/15 text-[#0ECB81]'
                    : scenario.difficulty === 'Orta'
                    ? 'bg-[#38BDF8]/15 text-[#38BDF8]'
                    : 'bg-[#A78BFA]/15 text-[#A78BFA]'
                }`}
              >
                {scenario.difficulty}
              </span>
              <span className="text-[#848E9C] font-mono">
                Grafik {safeIdx + 1} / {filteredDrills.length}
              </span>
            </div>
            <h4 className="font-display font-bold text-base sm:text-lg text-white mt-1.5">
              {guess ? scenario.title : `Senaryo #${scenario.index} · ${scenario.symbol} (${scenario.timeframe}) — Yönü Tahmin Et`}
            </h4>
            <p className="text-xs text-[#B7BDC6] mt-0.5">{scenario.setupNote}</p>
          </div>

          {/* Chart Study Tools */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowEma((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border flex items-center gap-1 cursor-pointer ${
                showEma
                  ? 'bg-[#38BDF8]/15 border-[#38BDF8] text-[#38BDF8]'
                  : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              EMA
            </button>
            <button
              type="button"
              onClick={() => setShowSR((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border flex items-center gap-1 cursor-pointer ${
                showSR
                  ? 'bg-[#FCD535]/15 border-[#FCD535] text-[#FCD535]'
                  : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C]'
              }`}
            >
              Destek/Direnç
            </button>
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold border bg-[#0B0E11] border-[#2B3139] hover:border-[#FCD535] text-[#FCD535] flex items-center gap-1 cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              İpucu
            </button>
            <button
              type="button"
              onClick={handleRandom}
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold border bg-[#0B0E11] border-[#2B3139] hover:border-white text-[#EAECEF] flex items-center gap-1 cursor-pointer"
              title="Rastgele Grafik Getir"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Rastgele
            </button>
          </div>
        </div>

        {showHint && !guess && (
          <div className="p-3 rounded-xl bg-[#FCD535]/10 border border-[#FCD535]/35 text-xs text-[#FCD535] flex items-center gap-2">
            <HelpCircle className="w-4 h-4 shrink-0" />
            <span>
              <strong>Eğitmen İpucu:</strong> {scenario.hint}
            </span>
          </div>
        )}

        {/* Interactive SVG Candlestick Viewport */}
        <div className="rounded-2xl bg-[#0B0E11] border border-[#2B3139] p-3 overflow-hidden">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-[250px] sm:h-[290px]"
            role="img"
            aria-label={scenario.title}
          >
            {/* Horizontal gridlines */}
            {[0.15, 0.38, 0.62, 0.85].map((ratio) => {
              const y = padY + ratio * plotH;
              const lbl = maxP - ratio * range;
              return (
                <g key={ratio}>
                  <line
                    x1={padX}
                    y1={y}
                    x2={width - padX}
                    y2={y}
                    stroke="#2B3139"
                    strokeDasharray="3 4"
                    strokeWidth={1}
                  />
                  <text
                    x={width - padX + 4}
                    y={y + 3}
                    fill="#848E9C"
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    {lbl.toLocaleString('tr-TR', { maximumFractionDigits: lbl < 10 ? 3 : 1 })}
                  </text>
                </g>
              );
            })}

            {/* Support / Resistance Key Level Line */}
            {showSR && (
              <g>
                <line
                  x1={padX}
                  y1={toY(scenario.keyLevel)}
                  x2={width - padX}
                  y2={toY(scenario.keyLevel)}
                  stroke="#FCD535"
                  strokeDasharray="6 4"
                  strokeWidth={1.4}
                  opacity={0.85}
                />
                <rect
                  x={padX}
                  y={toY(scenario.keyLevel) - 14}
                  width={136}
                  height={14}
                  rx={4}
                  fill="#FCD535"
                  opacity={0.92}
                />
                <text
                  x={padX + 6}
                  y={toY(scenario.keyLevel) - 4}
                  fill="#0B0E11"
                  fontSize="9"
                  fontWeight="bold"
                >
                  {scenario.keyLevelLabel}
                </text>
              </g>
            )}

            {/* Outcome Reveal Divider */}
            {guess && (
              <g>
                <line
                  x1={padX + (scenario.candles.length / visibleCandles.length) * plotW}
                  y1={padY}
                  x2={padX + (scenario.candles.length / visibleCandles.length) * plotW}
                  y2={height - padY}
                  stroke="#38BDF8"
                  strokeDasharray="4 4"
                  strokeWidth={1.4}
                />
                <text
                  x={padX + (scenario.candles.length / visibleCandles.length) * plotW + 6}
                  y={padY + 11}
                  fill="#38BDF8"
                  fontSize="10"
                  fontWeight="bold"
                >
                  SONUÇ MUMLARI
                </text>
              </g>
            )}

            {/* EMA Smooth Overlay */}
            {showEma && (
              <path
                d={emaPath}
                fill="none"
                stroke="#38BDF8"
                strokeWidth={1.8}
                opacity={0.85}
              />
            )}

            {/* Candles */}
            {visibleCandles.map((c, i) => {
              const step = plotW / visibleCandles.length;
              const cx = padX + i * step + step / 2;
              const bodyW = Math.max(10, Math.min(26, step * 0.56));
              const up = c.c >= c.o;
              const color = up ? '#0ECB81' : '#F6465D';
              const yHigh = toY(c.h);
              const yLow = toY(c.l);
              const yTop = toY(Math.max(c.o, c.c));
              const yBot = toY(Math.min(c.o, c.c));
              const bodyH = Math.max(3, yBot - yTop);
              const isOutcome = i >= scenario.candles.length;

              return (
                <g key={i} opacity={isOutcome ? 0.98 : 1}>
                  <line x1={cx} y1={yHigh} x2={cx} y2={yLow} stroke={color} strokeWidth={2} />
                  <rect
                    x={cx - bodyW / 2}
                    y={yTop}
                    width={bodyW}
                    height={bodyH}
                    rx={2.5}
                    fill={color}
                    stroke={isOutcome ? '#FFFFFF' : 'none'}
                    strokeWidth={isOutcome ? 0.8 : 0}
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Decision Buttons OR Detailed Feedback */}
        {!guess ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => handleGuess('LONG')}
              className="py-3.5 px-4 rounded-xl bg-[#0ECB81] hover:bg-[#10D88B] text-[#0B0E11] font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-lg"
            >
              <TrendingUp className="w-4 h-4" />
              LONG (Yükseliş)
            </button>
            <button
              type="button"
              onClick={() => handleGuess('SHORT')}
              className="py-3.5 px-4 rounded-xl bg-[#F6465D] hover:bg-[#FF576D] text-white font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-lg"
            >
              <TrendingDown className="w-4 h-4" />
              SHORT (Düşüş)
            </button>
            <button
              type="button"
              onClick={() => handleGuess('WAIT')}
              className="py-3.5 px-4 rounded-xl bg-[#1E2329] hover:bg-[#2B3139] border border-[#2B3139] text-[#EAECEF] font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <PauseCircle className="w-4 h-4 text-[#FCD535]" />
              BEKLE (İşlem Açma)
            </button>
          </div>
        ) : (
          <div
            className={`p-4 rounded-2xl border space-y-3 ${
              guess === scenario.correctAction
                ? 'bg-[#0ECB81]/10 border-[#0ECB81]/50'
                : 'bg-[#F6465D]/10 border-[#F6465D]/50'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-display font-bold text-sm text-white">
                {guess === scenario.correctAction ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-[#0ECB81]" />
                    <span>
                      Harika Analiz! Doğru Karar ({scenario.patternName}) · +
                      {formatMoney(25_000, state.currency, state.usdTryRate, true)} & +65 XP
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-[#F6465D]" />
                    <span>
                      Formasyon: {scenario.patternName} · Doğru Karar:{' '}
                      <strong className="text-[#FCD535]">
                        {scenario.correctAction === 'WAIT' ? 'BEKLE' : scenario.correctAction}
                      </strong>
                    </span>
                  </>
                )}
              </div>
              <span className="text-[11px] font-mono text-[#B7BDC6] flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-[#FCD535]" />
                {scenario.group}
              </span>
            </div>

            <p className="text-xs text-[#EAECEF] leading-relaxed">{scenario.explanation}</p>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2.5 rounded-xl gold-gradient text-[#0B0E11] font-bold text-xs flex items-center gap-2 cursor-pointer"
              >
                Sonraki Grafik Senaryosu
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleRandom}
                className="px-4 py-2.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] hover:border-[#FCD535] text-xs font-bold text-[#EAECEF] flex items-center gap-1.5 cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5 text-[#FCD535]" />
                Rastgele Yeni Grafik
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
