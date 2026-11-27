import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CandlestickChart,
  Flame,
  Play,
  RotateCcw,
  TrendingDown,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { GameEngine } from '../hooks/useGameEngine';
import { formatMoney } from '../utils/formatters';

export type ArenaDifficulty = 'rookie' | 'pro' | 'whale';

interface Candle {
  open: number;
  high: number;
  low: number;
  close: number;
}

interface CandleBlitzMiniGameProps {
  engine: GameEngine;
  accentColor: string;
  difficulty: ArenaDifficulty;
  arenaTitle: string;
}

const DIFFICULTY_SPEC: Record<
  ArenaDifficulty,
  {
    labelTr: string;
    labelEn: string;
    durationSec: number;
    rewardMult: number;
    baseCashPerCorrect: number;
    xpPerCorrect: number;
  }
> = {
  rookie: {
    labelTr: 'Çaylak (1.0x)',
    labelEn: 'Rookie (1.0x)',
    durationSec: 35,
    rewardMult: 1.0,
    baseCashPerCorrect: 18_000,
    xpPerCorrect: 18,
  },
  pro: {
    labelTr: 'Pro Trader (1.5x)',
    labelEn: 'Pro Trader (1.5x)',
    durationSec: 30,
    rewardMult: 1.5,
    baseCashPerCorrect: 28_000,
    xpPerCorrect: 28,
  },
  whale: {
    labelTr: 'Kurumsal Balina (2.5x)',
    labelEn: 'Whale Desk (2.5x)',
    durationSec: 25,
    rewardMult: 2.5,
    baseCashPerCorrect: 45_000,
    xpPerCorrect: 42,
  },
};

function generateInitialSeries(count = 16): Candle[] {
  const out: Candle[] = [];
  let price = 100;
  let trend = (Math.random() - 0.5) * 1.4;
  for (let i = 0; i < count; i++) {
    if (i % 4 === 0) trend = (Math.random() - 0.5) * 2.2;
    const open = price;
    const delta = trend + (Math.random() - 0.5) * 3.4;
    const close = Math.max(40, open + delta);
    const high = Math.max(open, close) + Math.random() * 1.6;
    const low = Math.max(30, Math.min(open, close) - Math.random() * 1.6);
    out.push({ open, high, low, close });
    price = close;
  }
  return out;
}

function generateNextCandle(prev: Candle, momentumBias: number): Candle {
  const open = prev.close;
  const delta = momentumBias * 0.45 + (Math.random() - 0.5) * 4.4;
  const close = Math.max(35, open + (Math.abs(delta) < 0.25 ? (delta >= 0 ? 0.6 : -0.6) : delta));
  const high = Math.max(open, close) + Math.random() * 1.8;
  const low = Math.max(25, Math.min(open, close) - Math.random() * 1.8);
  return { open, high, low, close };
}

const BEST_SCORE_KEY = 'broker_arena_candle_blitz_best_v1';

export const CandleBlitzMiniGame: React.FC<CandleBlitzMiniGameProps> = ({
  engine,
  accentColor,
  difficulty,
  arenaTitle,
}) => {
  const { state, settleArenaMiniGame } = engine;
  const { t } = useAppSettings();
  const spec = DIFFICULTY_SPEC[difficulty];

  const [phase, setPhase] = useState<'idle' | 'playing' | 'finished'>('idle');
  const [candles, setCandles] = useState<Candle[]>(() => generateInitialSeries(16));
  const [timeLeft, setTimeLeft] = useState<number>(spec.durationSec);
  const [score, setScore] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [wrongCount, setWrongCount] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [lastFeedback, setLastFeedback] = useState<'hit' | 'miss' | null>(null);
  const [lastPayout, setLastPayout] = useState<{ cash: number; xp: number } | null>(null);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(BEST_SCORE_KEY) || 0) || 0;
    } catch {
      return 0;
    }
  });

  const scoreRef = useRef(0);
  const correctRef = useRef(0);
  const bestStreakRef = useRef(0);
  const settledRef = useRef(false);

  const comboMult = streak >= 7 ? 4 : streak >= 4 ? 3 : streak >= 2 ? 2 : 1;

  const startRound = () => {
    setCandles(generateInitialSeries(16));
    setTimeLeft(spec.durationSec);
    setScore(0);
    setCorrectCount(0);
    setWrongCount(0);
    setStreak(0);
    setBestStreak(0);
    setLastFeedback(null);
    setLastPayout(null);
    scoreRef.current = 0;
    correctRef.current = 0;
    bestStreakRef.current = 0;
    settledRef.current = false;
    setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === 'playing' && timeLeft === 0 && !settledRef.current) {
      settledRef.current = true;
      setPhase('finished');

      const finalScore = scoreRef.current;
      const finalCorrect = correctRef.current;
      const cashReward = Math.round(
        finalCorrect * spec.baseCashPerCorrect * spec.rewardMult + finalScore * 120
      );
      const xpReward = Math.max(
        15,
        Math.round(finalCorrect * spec.xpPerCorrect + bestStreakRef.current * 12)
      );

      if (finalScore > bestScore) {
        setBestScore(finalScore);
        try {
          localStorage.setItem(BEST_SCORE_KEY, String(finalScore));
        } catch {
          // ignore storage quota
        }
      }

      setLastPayout({ cash: cashReward, xp: xpReward });
      settleArenaMiniGame(
        `Mum Düellosu (${spec.labelTr})`,
        0,
        cashReward,
        xpReward,
        finalCorrect >= 3
      );
    }
  }, [phase, timeLeft, bestScore, settleArenaMiniGame, spec]);

  const handlePredict = (dir: 'up' | 'down') => {
    if (phase !== 'playing') return;
    const recent = candles.slice(-3);
    const momentum =
      recent.length >= 2 ? (recent[recent.length - 1].close - recent[0].open) * 0.25 : 0;
    const next = generateNextCandle(candles[candles.length - 1], momentum);
    const isBull = next.close >= next.open;
    const won = (dir === 'up' && isBull) || (dir === 'down' && !isBull);

    setCandles((prev) => [...prev.slice(-17), next]);

    if (won) {
      const nextStreak = streak + 1;
      const nextCombo = nextStreak >= 7 ? 4 : nextStreak >= 4 ? 3 : nextStreak >= 2 ? 2 : 1;
      const pts = Math.round(100 * nextCombo * spec.rewardMult);
      setStreak(nextStreak);
      setBestStreak((b) => {
        const nb = Math.max(b, nextStreak);
        bestStreakRef.current = nb;
        return nb;
      });
      setCorrectCount((c) => {
        const nc = c + 1;
        correctRef.current = nc;
        return nc;
      });
      setScore((s) => {
        const ns = s + pts;
        scoreRef.current = ns;
        return ns;
      });
      setLastFeedback('hit');
    } else {
      setStreak(0);
      setWrongCount((w) => w + 1);
      setLastFeedback('miss');
    }
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') {
        e.preventDefault();
        handlePredict('up');
      } else if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') {
        e.preventDefault();
        handlePredict('down');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const chartBounds = useMemo(() => {
    const highs = candles.map((c) => c.high);
    const lows = candles.map((c) => c.low);
    const max = Math.max(...highs) + 1;
    const min = Math.min(...lows) - 1;
    return { min, max, span: Math.max(1, max - min) };
  }, [candles]);

  const toY = (val: number) => 170 - ((val - chartBounds.min) / chartBounds.span) * 146;
  const accuracy =
    correctCount + wrongCount > 0
      ? Math.round((correctCount / (correctCount + wrongCount)) * 100)
      : 0;

  return (
    <div
      className="rounded-2xl bg-[#101521] border p-5 sm:p-6 space-y-5"
      style={{ borderColor: `${accentColor}45` }}
    >
      {/* Clean Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border"
            style={{
              backgroundColor: `${accentColor}1E`,
              borderColor: `${accentColor}55`,
              color: accentColor,
            }}
          >
            <CandlestickChart className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-display font-extrabold text-xl text-white">
              {t('30 Saniye Mum Düellosu', '30-Second Candle Blitz')}
            </h3>
            <p className="text-xs sm:text-sm text-[#A5B1C4]">
              {arenaTitle} · {t(spec.labelTr, spec.labelEn)} ·{' '}
              {t('Sıradaki mumun yönünü tahmin et, kombo ile ödülü 4x katla', 'Call the next candle direction to stack up to 4x combo rewards')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 font-mono tabular-nums">
          <div className="rounded-xl bg-[#0A0E17] border border-white/10 px-3.5 py-2 text-center">
            <div className="text-[11px] font-sans text-[#93A0B4]">{t('Skor', 'Score')}</div>
            <div className="text-lg font-extrabold text-white">{score.toLocaleString('tr-TR')}</div>
          </div>
          <div className="rounded-xl bg-[#0A0E17] border border-white/10 px-3.5 py-2 text-center">
            <div className="text-[11px] font-sans text-[#93A0B4]">{t('Kombo', 'Combo')}</div>
            <div className="text-lg font-extrabold" style={{ color: accentColor }}>
              x{comboMult}
            </div>
          </div>
          <div className="rounded-xl bg-[#0A0E17] border border-white/10 px-3.5 py-2 text-center">
            <div className="text-[11px] font-sans text-[#93A0B4]">{t('Rekor', 'Best')}</div>
            <div className="text-lg font-extrabold text-[#0ECB81]">
              {bestScore.toLocaleString('tr-TR')}
            </div>
          </div>
        </div>
      </div>

      {/* Timer Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="font-bold text-white flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-orange-400" />
            {t('Seri:', 'Streak:')} {streak} · {t('İsabet:', 'Accuracy:')} %{accuracy}
          </span>
          <span
            className={`font-extrabold text-sm ${
              timeLeft <= 7 && phase === 'playing' ? 'text-[#F6465D]' : 'text-[#FCD535]'
            }`}
          >
            {timeLeft}s
          </span>
        </div>
        <div className="h-2.5 rounded-full bg-[#090D15] overflow-hidden border border-white/10">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${Math.max(0, Math.min(100, (timeLeft / spec.durationSec) * 100))}%`,
              backgroundColor: timeLeft <= 7 && phase === 'playing' ? '#F6465D' : accentColor,
            }}
          />
        </div>
      </div>

      {/* Live Candlestick Stage */}
      <div
        className={`rounded-2xl bg-[#080B12] border p-4 transition-colors ${
          lastFeedback === 'hit'
            ? 'border-[#0ECB81]/70'
            : lastFeedback === 'miss'
            ? 'border-[#F6465D]/70'
            : 'border-white/10'
        }`}
      >
        <svg viewBox="0 0 640 190" className="w-full h-48 sm:h-56 overflow-visible">
          {[35, 75, 115, 155].map((y) => (
            <line
              key={y}
              x1="0"
              y1={y}
              x2="640"
              y2={y}
              stroke="rgba(255,255,255,0.06)"
              strokeDasharray="4 4"
            />
          ))}
          {candles.map((c, idx) => {
            const x = 22 + idx * 33;
            const bull = c.close >= c.open;
            const color = bull ? '#0ECB81' : '#F6465D';
            const yHigh = toY(c.high);
            const yLow = toY(c.low);
            const yTop = toY(Math.max(c.open, c.close));
            const yBot = toY(Math.min(c.open, c.close));
            const bodyH = Math.max(4, yBot - yTop);
            return (
              <g key={idx}>
                <line x1={x} y1={yHigh} x2={x} y2={yLow} stroke={color} strokeWidth="2" />
                <rect
                  x={x - 9}
                  y={yTop}
                  width="18"
                  height={bodyH}
                  rx="2.5"
                  fill={color}
                  opacity={idx === candles.length - 1 ? 1 : 0.85}
                />
              </g>
            );
          })}
          {/* Next Candle Mystery Slot */}
          <rect
            x={22 + candles.length * 33 - 10}
            y={42}
            width="20"
            height="108"
            rx="4"
            fill={`${accentColor}15`}
            stroke={accentColor}
            strokeDasharray="4 3"
            strokeWidth="1.5"
          />
          <text
            x={22 + candles.length * 33}
            y={102}
            fill={accentColor}
            fontSize="14"
            fontWeight="800"
            textAnchor="middle"
          >
            ?
          </text>
        </svg>
      </div>

      {/* Controls / Result Panel */}
      {phase === 'idle' && (
        <button
          type="button"
          onClick={startRound}
          className="w-full py-4 rounded-2xl gold-gradient text-[#080B10] font-display font-extrabold text-base flex items-center justify-center gap-2.5 cursor-pointer shadow-lg"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>{t('Mum Düellosunu Başlat (Ücretsiz · Ödüllü)', 'Start Candle Blitz (Free · Rewards)')}</span>
        </button>
      )}

      {phase === 'playing' && (
        <div className="grid grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => handlePredict('up')}
            className="py-4 sm:py-5 rounded-2xl bg-[#0ECB81] hover:bg-[#14E090] text-[#070B10] font-display font-extrabold text-base sm:text-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-transform"
          >
            <TrendingUp className="w-6 h-6" />
            <span>{t('YÜKSELİR (LONG)', 'UP (LONG)')}</span>
          </button>
          <button
            type="button"
            onClick={() => handlePredict('down')}
            className="py-4 sm:py-5 rounded-2xl bg-[#F6465D] hover:bg-[#FF5A70] text-white font-display font-extrabold text-base sm:text-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-transform"
          >
            <TrendingDown className="w-6 h-6" />
            <span>{t('DÜŞER (SHORT)', 'DOWN (SHORT)')}</span>
          </button>
        </div>
      )}

      {phase === 'finished' && (
        <div className="rounded-2xl bg-[#0A0F1A] border border-white/15 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1.5 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2 text-lg font-display font-extrabold text-white">
              <Trophy className="w-5 h-5 text-[#FCD535]" />
              <span>
                {t('Tur Tamamlandı!', 'Round Complete!')} · {correctCount} {t('Doğru', 'Hits')} /{' '}
                {wrongCount} {t('Hata', 'Misses')}
              </span>
            </div>
            {lastPayout && (
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 font-mono text-sm font-bold">
                <span className="text-[#0ECB81]">
                  +{formatMoney(lastPayout.cash, state.currency, state.usdTryRate, true)}
                </span>
                <span className="text-[#FCD535] flex items-center gap-1">
                  <Zap className="w-4 h-4" /> +{lastPayout.xp} XP
                </span>
                <span className="text-sky-400">
                  {t('En İyi Seri:', 'Best Streak:')} {bestStreak}
                </span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={startRound}
            className="px-6 py-3.5 rounded-xl gold-gradient text-[#080B10] font-extrabold text-sm flex items-center gap-2 cursor-pointer shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t('Tekrar Oyna', 'Play Again')}</span>
          </button>
        </div>
      )}
    </div>
  );
};
