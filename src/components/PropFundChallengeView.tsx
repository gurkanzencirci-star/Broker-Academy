import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Award,
  Briefcase,
  CheckCircle2,
  Coins,
  Crown,
  Flame,
  LineChart,
  Play,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { formatMoney } from '../utils/formatters';
import { emitGameJuice, playArcadeChord } from '../utils/gameJuice';

interface PropFundChallengeViewProps {
  engine: GameEngine;
}

interface PropTierDef {
  id: string;
  nameTr: string;
  nameEn: string;
  fundedCapitalTry: number;
  examFeeTry: number;
  targetPct: number;
  maxDrawdownPct: number;
  rewardCashTry: number;
  rewardXp: number;
  profitSplitPct: number;
  accent: string;
  image: string;
}

const PROP_TIERS: PropTierDef[] = [
  {
    id: 'prop_100k',
    nameTr: 'Başlangıç Fonlu Hesap',
    nameEn: 'Starter Funded Account',
    fundedCapitalTry: 3_500_000,
    examFeeTry: 25_000,
    targetPct: 6,
    maxDrawdownPct: 5,
    rewardCashTry: 280_000,
    rewardXp: 240,
    profitSplitPct: 80,
    accent: '#0ECB81',
    image: APP_IMAGES.quantDesk,
  },
  {
    id: 'prop_500k',
    nameTr: 'Kurumsal Prop Masası',
    nameEn: 'Institutional Prop Desk',
    fundedCapitalTry: 15_000_000,
    examFeeTry: 95_000,
    targetPct: 8,
    maxDrawdownPct: 5,
    rewardCashTry: 1_150_000,
    rewardXp: 520,
    profitSplitPct: 85,
    accent: '#38BDF8',
    image: APP_IMAGES.propFundDesk,
  },
  {
    id: 'prop_2m',
    nameTr: 'Wall Street Balina Fonu',
    nameEn: 'Wall Street Whale Fund',
    fundedCapitalTry: 65_000_000,
    examFeeTry: 320_000,
    targetPct: 10,
    maxDrawdownPct: 4.5,
    rewardCashTry: 4_500_000,
    rewardXp: 1100,
    profitSplitPct: 90,
    accent: '#FCD535',
    image: APP_IMAGES.zncHqSkyline,
  },
  {
    id: 'prop_10m',
    nameTr: 'Efsanevi Sovereign Fon',
    nameEn: 'Legendary Sovereign Account',
    fundedCapitalTry: 250_000_000,
    examFeeTry: 1_100_000,
    targetPct: 12,
    maxDrawdownPct: 4,
    rewardCashTry: 16_000_000,
    rewardXp: 2600,
    profitSplitPct: 92,
    accent: '#C084FC',
    image: APP_IMAGES.vipCard,
  },
];

interface HedgeStrategyDef {
  id: 'arb' | 'crypto' | 'bist' | 'macro';
  nameTr: string;
  nameEn: string;
  descTr: string;
  descEn: string;
  expectedYield: number;
  volatility: number;
  accent: string;
}

const HEDGE_STRATEGIES: HedgeStrategyDef[] = [
  {
    id: 'arb',
    nameTr: 'Delta-Neutral Arbitraj',
    nameEn: 'Delta-Neutral Arbitrage',
    descTr: 'Düşük riskli istikrarlı spread getirisi',
    descEn: 'Low-risk steady spread alpha',
    expectedYield: 0.045,
    volatility: 0.018,
    accent: '#0ECB81',
  },
  {
    id: 'bist',
    nameTr: 'BIST 30 Long/Short Alpha',
    nameEn: 'BIST 30 Long/Short Alpha',
    descTr: 'Kurumsal hisse rotasyonu ve temettü kalkanı',
    descEn: 'Blue-chip rotation & dividend hedge',
    expectedYield: 0.075,
    volatility: 0.045,
    accent: '#38BDF8',
  },
  {
    id: 'crypto',
    nameTr: 'Kripto Momentum Quant',
    nameEn: 'Crypto Momentum Quant',
    descTr: 'Yüksek ivmeli kırılım algoritması',
    descEn: 'High-beta breakout algorithm',
    expectedYield: 0.14,
    volatility: 0.11,
    accent: '#FCD535',
  },
  {
    id: 'macro',
    nameTr: 'Küresel Makro Kaldıraç',
    nameEn: 'Global Macro Leverage',
    descTr: 'Faiz, altın ve döviz şoklarından maksimum kâr',
    descEn: 'Rates, gold & FX macro shocks',
    expectedYield: 0.11,
    volatility: 0.078,
    accent: '#C084FC',
  },
];

export const PropFundChallengeView: React.FC<PropFundChallengeViewProps> = ({ engine }) => {
  const { state, settleArenaMiniGame } = engine;
  const { t } = useAppSettings();

  const [mode, setMode] = useState<'prop' | 'hedge'>('prop');

  // --- PROP FIRM LIVE EXAM STATE ---
  const [selectedTierId, setSelectedTierId] = useState<string>('prop_100k');
  const [passedTiers, setPassedTiers] = useState<string[]>([]);
  const [examActive, setExamActive] = useState<boolean>(false);
  const [examStatus, setExamStatus] = useState<'idle' | 'running' | 'passed' | 'failed'>('idle');
  const [priceSeries, setPriceSeries] = useState<number[]>(() => [100, 100.2, 100.5, 100.1, 100.7, 101.1, 100.9, 101.4]);
  const [position, setPosition] = useState<{ side: 'LONG' | 'SHORT'; entryPrice: number; leverage: number } | null>(null);
  const [realizedPct, setRealizedPct] = useState<number>(0);
  const [examLeverage, setExamLeverage] = useState<number>(20);
  const [ticksLeft, setTicksLeft] = useState<number>(75);

  // --- HEDGE FUND LP CAPITAL MANAGER STATE ---
  const [aumTry, setAumTry] = useState<number>(25_000_000);
  const [weights, setWeights] = useState<Record<HedgeStrategyDef['id'], number>>({
    arb: 30,
    bist: 30,
    crypto: 25,
    macro: 15,
  });
  const [navHistory, setNavHistory] = useState<number[]>([100, 103.4, 107.1, 105.8, 111.6, 116.9]);
  const [lastQuarterReport, setLastQuarterReport] = useState<{
    returnPct: number;
    mgmtFeeTry: number;
    carryFeeTry: number;
    newAumTry: number;
  } | null>(null);
  const [quarterCooldown, setQuarterCooldown] = useState<boolean>(false);

  const selectedTier =
    PROP_TIERS.find((p) => p.id === selectedTierId) ?? PROP_TIERS[0];

  const currentPrice = priceSeries[priceSeries.length - 1] ?? 100;
  const unrealizedPct = useMemo(() => {
    if (!position) return 0;
    const rawMove = (currentPrice - position.entryPrice) / position.entryPrice;
    const signed = position.side === 'LONG' ? rawMove : -rawMove;
    return signed * position.leverage * 100;
  }, [currentPrice, position]);

  const totalExamPct = realizedPct + unrealizedPct;

  // Live streaming tick engine for active Prop Firm Exam
  useEffect(() => {
    if (!examActive) return;
    const timer = window.setInterval(() => {
      setPriceSeries((prev) => {
        const last = prev[prev.length - 1] ?? 100;
        // Mean-reverting trend bursts for engaging real-time trading feel
        const drift = (Math.random() - 0.492) * 0.68;
        const next = Math.max(85, Math.min(125, Number((last + drift).toFixed(3))));
        return [...prev.slice(-34), next];
      });
      setTicksLeft((tLeft) => Math.max(0, tLeft - 1));
    }, 520);
    return () => window.clearInterval(timer);
  }, [examActive]);

  // Evaluate Pass / Fail live conditions
  useEffect(() => {
    if (!examActive) return;
    if (totalExamPct >= selectedTier.targetPct) {
      setExamActive(false);
      setPosition(null);
      setExamStatus('passed');
      setPassedTiers((prev) => (prev.includes(selectedTier.id) ? prev : [...prev, selectedTier.id]));
      settleArenaMiniGame(
        `Prop Fon Sınavı · ${selectedTier.nameTr}`,
        0,
        selectedTier.rewardCashTry,
        selectedTier.rewardXp,
        true
      );
      playArcadeChord('victory');
      emitGameJuice(
        `+${formatMoney(selectedTier.rewardCashTry, state.currency, state.usdTryRate, true)}`,
        'levelup',
        {
          sublabel: `${t('FONLU TRADER ONAYLANDI!', 'FUNDED TRADER PASSED!')} (+${selectedTier.rewardXp} XP)`,
          confetti: true,
          playSynth: false,
        }
      );
    } else if (totalExamPct <= -selectedTier.maxDrawdownPct || ticksLeft === 0) {
      setExamActive(false);
      setPosition(null);
      setExamStatus('failed');
      playArcadeChord('loss');
      emitGameJuice(
        t('Drawdown / Süre Doldu', 'Drawdown / Time Expired'),
        'loss',
        {
          sublabel: t('Tekrar deneyerek fonlu hesabı kazan!', 'Retry to claim the funded account!'),
          playSynth: false,
        }
      );
    }
  }, [
    examActive,
    selectedTier,
    settleArenaMiniGame,
    state.currency,
    state.usdTryRate,
    t,
    ticksLeft,
    totalExamPct,
  ]);

  const startPropExam = () => {
    if (state.cashTry < selectedTier.examFeeTry) return;
    settleArenaMiniGame(
      `Prop Sınav Giriş · ${selectedTier.nameTr}`,
      selectedTier.examFeeTry,
      0,
      20,
      false
    );
    setPriceSeries([100, 100.15, 100.05, 100.3, 100.2, 100.45, 100.38, 100.5]);
    setRealizedPct(0);
    setPosition(null);
    setTicksLeft(75);
    setExamStatus('running');
    setExamActive(true);
    playArcadeChord('upgrade');
  };

  const openExamPos = (side: 'LONG' | 'SHORT') => {
    if (!examActive) return;
    if (position) {
      setRealizedPct((r) => r + unrealizedPct);
    }
    setPosition({ side, entryPrice: currentPrice, leverage: examLeverage });
    playArcadeChord('click');
  };

  const closeExamPos = () => {
    if (!position) return;
    setRealizedPct((r) => r + unrealizedPct);
    setPosition(null);
    playArcadeChord(unrealizedPct >= 0 ? 'cash' : 'loss');
  };

  // --- HEDGE FUND QUARTER EXECUTION ---
  const totalWeight = weights.arb + weights.bist + weights.crypto + weights.macro;
  const runHedgeQuarter = () => {
    if (quarterCooldown) return;
    setQuarterCooldown(true);
    const norm = Math.max(1, totalWeight);
    let weightedReturn = 0;
    HEDGE_STRATEGIES.forEach((s) => {
      const w = weights[s.id] / norm;
      const shock = (Math.random() - 0.36) * 2 * s.volatility;
      weightedReturn += w * (s.expectedYield + shock);
    });
    const returnPct = Number((weightedReturn * 100).toFixed(2));
    const grossProfitTry = aumTry * weightedReturn;
    const mgmtFeeTry = Math.round(aumTry * 0.005); // 2% annualized / 4 quarters
    const carryFeeTry = grossProfitTry > 0 ? Math.round(grossProfitTry * 0.2) : 0;
    const totalFeeTry = mgmtFeeTry + carryFeeTry;

    // LP investors add capital after strong quarters or redeem slightly after weak quarters
    const lpInflowMultiplier = weightedReturn > 0.04 ? 1.14 : weightedReturn >= 0 ? 1.04 : 0.94;
    const nextAum = Math.min(800_000_000, Math.max(10_000_000, Math.round(aumTry * lpInflowMultiplier)));
    setAumTry(nextAum);

    setNavHistory((prev) => {
      const lastNav = prev[prev.length - 1] ?? 100;
      const nextNav = Number((lastNav * (1 + weightedReturn)).toFixed(2));
      return [...prev.slice(-11), nextNav];
    });

    setLastQuarterReport({
      returnPct,
      mgmtFeeTry,
      carryFeeTry,
      newAumTry: nextAum,
    });

    settleArenaMiniGame(
      'ZncQuant Hedge Fonu Çeyrek Ücreti',
      0,
      totalFeeTry,
      returnPct >= 0 ? 180 : 60,
      returnPct >= 0
    );
    playArcadeChord(returnPct >= 5 ? 'victory' : 'cash');
    emitGameJuice(
      `+${formatMoney(totalFeeTry, state.currency, state.usdTryRate, true)}`,
      returnPct >= 5 ? 'levelup' : 'cash',
      {
        sublabel: `${t('2/20 Hedge Fon Ücreti', '2/20 Hedge Fund Fees')} · ${
          returnPct >= 0 ? '+' : ''
        }%${returnPct}`,
        confetti: returnPct >= 5,
        playSynth: false,
      }
    );

    window.setTimeout(() => setQuarterCooldown(false), 3200);
  };

  // Build SVG Polyline helper
  const buildSvgPoints = (values: number[], width: number, height: number, pad = 12) => {
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = Math.max(0.001, max - min);
    return values
      .map((v, idx) => {
        const x = pad + (idx / Math.max(1, values.length - 1)) * (width - pad * 2);
        const y = height - pad - ((v - min) / span) * (height - pad * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  };

  return (
    <div className="space-y-5 animate-page-enter">
      {/* Cinematic Illustrated Header Banner */}
      <section className="relative rounded-3xl overflow-hidden border border-[#FCD535]/35 p-5 sm:p-6 shadow-[0_18px_48px_-14px_rgba(0,0,0,0.8)]">
        <img
          src={APP_IMAGES.propFundDesk}
          alt="ZncQuant Hedge Fund & Prop Desk"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-42"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#060A13]/96 via-[#0B1220]/86 to-[#080D18]/72" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#FCD535]/15 border border-[#FCD535]/40 text-[#FCD535] text-[10.5px] font-mono font-extrabold uppercase tracking-wider">
              <Crown className="w-3.5 h-3.5" />
              {t('KURUMSAL FON YÖNETİMİ · PROP TRADER SINAVI', 'INSTITUTIONAL HEDGE FUND · PROP TRADER EXAMS')}
            </div>
            <h1 className="font-display font-black text-2xl sm:text-3xl text-white tracking-tight">
              {t('ZncQuant Hedge Fonu & Fonlu Trader Masası', 'ZncQuant Hedge Fund & Prop Firm Desk')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-200/90 max-w-2xl">
              {t(
                'Canlı prop firması sınavlarını geçip 250M ₺’ye kadar fonlu hesap ödüllerini kazan veya milyarlık kurumsal LP sermayesini 4 quant stratejisiyle yönetip %2 yönetim + %20 performans kâr payı (Carry) topla!',
                'Pass live timed prop firm challenges for funded accounts up to 250M ₺, or manage institutional LP AUM across 4 quant algorithms and harvest 2% Management + 20% Performance Carry fees!'
              )}
            </p>
          </div>

          {/* 2 Big Visual Mode Switcher Cards */}
          <div className="grid grid-cols-2 gap-2.5 shrink-0 sm:w-[360px]">
            <button
              type="button"
              onClick={() => setMode('prop')}
              className={`p-3 rounded-2xl text-left border transition-all cursor-pointer ${
                mode === 'prop'
                  ? 'gold-gradient text-[#07090D] border-[#FCD535] shadow-[0_0_24px_rgba(252,213,53,0.4)]'
                  : 'bg-[#090E18]/85 border-white/15 text-white hover:border-[#FCD535]/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <Trophy className="w-4 h-4" />
                <span className="text-[10px] font-mono font-extrabold">
                  {passedTiers.length}/4
                </span>
              </div>
              <div className="font-display font-extrabold text-xs sm:text-sm mt-1.5">
                {t('Prop Fon Sınavı', 'Prop Firm Exam')}
              </div>
              <div className={`text-[10px] ${mode === 'prop' ? 'text-[#07090D]/80 font-bold' : 'text-slate-400'}`}>
                {t('Canlı Kâr Hedefi', 'Live Profit Target')}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setMode('hedge')}
              className={`p-3 rounded-2xl text-left border transition-all cursor-pointer ${
                mode === 'hedge'
                  ? 'gold-gradient text-[#07090D] border-[#FCD535] shadow-[0_0_24px_rgba(252,213,53,0.4)]'
                  : 'bg-[#090E18]/85 border-white/15 text-white hover:border-[#FCD535]/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <Briefcase className="w-4 h-4" />
                <span className="text-[10px] font-mono font-extrabold">2/20</span>
              </div>
              <div className="font-display font-extrabold text-xs sm:text-sm mt-1.5">
                {t('Hedge Fon (AUM)', 'Hedge Fund AUM')}
              </div>
              <div className={`text-[10px] ${mode === 'hedge' ? 'text-[#07090D]/80 font-bold' : 'text-slate-400'}`}>
                {formatMoney(aumTry, state.currency, state.usdTryRate, true)}
              </div>
            </button>
          </div>
        </div>
      </section>

      {mode === 'prop' ? (
        <div className="space-y-4">
          {/* 4 Illustrated Prop Firm Tier Banner Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PROP_TIERS.map((tier) => {
              const selected = tier.id === selectedTierId;
              const passed = passedTiers.includes(tier.id);
              return (
                <button
                  key={tier.id}
                  type="button"
                  disabled={examActive}
                  onClick={() => setSelectedTierId(tier.id)}
                  className={`banner-card-fx group relative h-[132px] rounded-2xl overflow-hidden text-left p-3.5 flex flex-col justify-between cursor-pointer border ${
                    selected
                      ? 'border-[#FCD535]/85 shadow-[0_12px_28px_-10px_rgba(252,213,53,0.45)]'
                      : 'border-white/12 hover:border-[#FCD535]/50'
                  } ${examActive ? 'opacity-70 cursor-not-allowed' : ''}`}
                >
                  <img
                    src={tier.image}
                    alt={t(tier.nameTr, tier.nameEn)}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-45 group-hover:scale-108 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#05080F]/96 via-[#0A101D]/78 to-[#080C15]/45" />

                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span
                      className="px-2 py-0.5 rounded-md bg-[#070B13]/85 border font-mono text-[10px] font-extrabold"
                      style={{ borderColor: `${tier.accent}55`, color: tier.accent }}
                    >
                      %{tier.profitSplitPct} {t('KÂR PAYI', 'SPLIT')}
                    </span>
                    {passed && (
                      <span className="px-2 py-0.5 rounded-md bg-[#0ECB81]/20 border border-[#0ECB81]/50 text-[#0ECB81] text-[10px] font-extrabold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> {t('GEÇİLDİ', 'PASSED')}
                      </span>
                    )}
                  </div>

                  <div className="relative z-10">
                    <div className="font-mono font-black text-base text-white tabular-nums">
                      {formatMoney(tier.fundedCapitalTry, state.currency, state.usdTryRate, true)}
                    </div>
                    <div className="font-display font-bold text-xs text-slate-200 truncate">
                      {t(tier.nameTr, tier.nameEn)}
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-mono mt-1">
                      <span className="text-[#0ECB81]">+{tier.targetPct}% {t('Hedef', 'Goal')}</span>
                      <span className="text-[#F6465D]">-{tier.maxDrawdownPct}% DD</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Live Execution & Evaluation Cockpit */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
            {/* Left 8 Cols: Live Streaming Chart + Progress Bars */}
            <div className="xl:col-span-8 rounded-2xl bg-[#0D121D] border border-white/10 p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-mono text-slate-400">
                    {t('CANLI PROP DEĞERLENDİRME PARİTESİ', 'LIVE PROP EVALUATION FEED')} · ZNC-INDEX
                  </div>
                  <div className="flex items-baseline gap-3 mt-0.5">
                    <span className="font-mono font-black text-2xl sm:text-3xl text-white tabular-nums">
                      ${currentPrice.toFixed(2)}
                    </span>
                    <span
                      className={`font-mono font-extrabold text-sm tabular-nums ${
                        totalExamPct >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                      }`}
                    >
                      {totalExamPct >= 0 ? '+' : ''}
                      {totalExamPct.toFixed(2)}%
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="px-3 py-1.5 rounded-xl bg-[#131B2B] border border-white/10 text-slate-200">
                    {t('Kalan Tick', 'Ticks Left')}: <strong className="text-[#FCD535]">{ticksLeft}</strong>
                  </span>
                  {position && (
                    <span
                      className={`px-3 py-1.5 rounded-xl font-extrabold border ${
                        position.side === 'LONG'
                          ? 'bg-[#0ECB81]/15 border-[#0ECB81]/45 text-[#0ECB81]'
                          : 'bg-[#F6465D]/15 border-[#F6465D]/45 text-[#F6465D]'
                      }`}
                    >
                      {position.side} {position.leverage}x
                    </span>
                  )}
                </div>
              </div>

              {/* Crisp Interactive SVG Price Tape */}
              <div className="rounded-2xl bg-[#070A12] border border-white/[0.07] p-3">
                <svg viewBox="0 0 600 180" className="w-full h-[180px] overflow-visible">
                  <defs>
                    <linearGradient id="propLineGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={totalExamPct >= 0 ? '#0ECB81' : '#F6465D'} stopOpacity="0.35" />
                      <stop offset="100%" stopColor={totalExamPct >= 0 ? '#0ECB81' : '#F6465D'} stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <polyline
                    fill="none"
                    stroke={totalExamPct >= 0 ? '#0ECB81' : '#F6465D'}
                    strokeWidth="3"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    points={buildSvgPoints(priceSeries, 600, 180, 14)}
                  />
                </svg>
              </div>

              {/* Dual Gauges: Profit Target vs Max Drawdown Shield */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#080C15] border border-white/10 p-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-[#0ECB81] flex items-center gap-1">
                      <Target className="w-3.5 h-3.5" /> {t('Kâr Hedefi', 'Profit Target')}
                    </span>
                    <span className="font-mono text-white tabular-nums">
                      {Math.max(0, totalExamPct).toFixed(2)}% / +{selectedTier.targetPct}%
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#0ECB81] to-[#FCD535] transition-all duration-300"
                      style={{
                        width: `${Math.min(100, Math.max(0, (totalExamPct / selectedTier.targetPct) * 100))}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-[#080C15] border border-white/10 p-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-[#F6465D] flex items-center gap-1">
                      <ShieldAlert className="w-3.5 h-3.5" /> {t('Maksimum Kayıp Limiti', 'Max Drawdown Shield')}
                    </span>
                    <span className="font-mono text-white tabular-nums">
                      {Math.min(0, totalExamPct).toFixed(2)}% / -{selectedTier.maxDrawdownPct}%
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#F6465D] transition-all duration-300"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(0, (Math.abs(Math.min(0, totalExamPct)) / selectedTier.maxDrawdownPct) * 100)
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right 4 Cols: Rapid Execution Order Pad */}
            <div className="xl:col-span-4 rounded-2xl bg-[#0D121D] border border-white/10 p-4 sm:p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-display font-extrabold text-sm text-white">
                    {t('Hızlı Sınav Emir Konsolu', 'Rapid Exam Execution')}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#FCD535]/15 text-[#FCD535] font-mono text-[10px] font-bold">
                    {examStatus.toUpperCase()}
                  </span>
                </div>

                <div className="rounded-xl bg-[#080C15] border border-white/10 p-3 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">{t('Sınav Giriş Ücreti', 'Exam Fee')}</span>
                    <span className="font-mono font-bold text-white">
                      {formatMoney(selectedTier.examFeeTry, state.currency, state.usdTryRate, true)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">{t('Başarı Nakit Ödülü', 'Pass Payout')}</span>
                    <span className="font-mono font-extrabold text-[#0ECB81]">
                      +{formatMoney(selectedTier.rewardCashTry, state.currency, state.usdTryRate, true)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">{t('XP & Sertifika', 'XP & Badge')}</span>
                    <span className="font-mono font-bold text-[#FCD535]">+{selectedTier.rewardXp} XP</span>
                  </div>
                </div>

                {/* Leverage Picker */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-400">
                    {t('Sınav Kaldıracı', 'Exam Leverage')}: <strong className="text-white">{examLeverage}x</strong>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[10, 20, 35, 50].map((lv) => (
                      <button
                        key={lv}
                        type="button"
                        onClick={() => setExamLeverage(lv)}
                        className={`py-1.5 rounded-lg font-mono text-xs font-extrabold cursor-pointer transition-colors ${
                          examLeverage === lv
                            ? 'gold-gradient text-[#07090D]'
                            : 'bg-[#141B2A] text-slate-300 hover:text-white'
                        }`}
                      >
                        {lv}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {!examActive ? (
                <button
                  type="button"
                  onClick={startPropExam}
                  disabled={state.cashTry < selectedTier.examFeeTry}
                  className={`w-full py-3.5 rounded-xl font-display font-black text-sm flex items-center justify-center gap-2 cursor-pointer transition-all ${
                    state.cashTry >= selectedTier.examFeeTry
                      ? 'gold-gradient text-[#07090D] shadow-[0_8px_24px_-6px_rgba(252,213,53,0.5)] hover:brightness-105'
                      : 'bg-white/10 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {examStatus === 'passed'
                      ? t('Sınavı Tekrar Oyna', 'Run Challenge Again')
                      : t('Prop Sınavını Başlat', 'Launch Funded Exam')}
                  </span>
                </button>
              ) : (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => openExamPos('LONG')}
                      className="py-3 rounded-xl bg-[#0ECB81] hover:brightness-110 text-[#07090D] font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <TrendingUp className="w-4 h-4" /> LONG
                    </button>
                    <button
                      type="button"
                      onClick={() => openExamPos('SHORT')}
                      className="py-3 rounded-xl bg-[#F6465D] hover:brightness-110 text-white font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <TrendingDown className="w-4 h-4" /> SHORT
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={closeExamPos}
                    disabled={!position}
                    className={`w-full py-2.5 rounded-xl text-xs font-extrabold border cursor-pointer transition-all ${
                      position
                        ? 'bg-[#FCD535]/15 border-[#FCD535]/55 text-[#FCD535] hover:bg-[#FCD535]/25'
                        : 'bg-white/5 border-white/10 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {position
                      ? `${t('Pozisyonu Kapat & Kârı Kilitle', 'Close & Lock P&L')} (${
                          unrealizedPct >= 0 ? '+' : ''
                        }${unrealizedPct.toFixed(2)}%)`
                      : t('Açık Pozisyon Yok', 'No Open Position')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* HEDGE FUND LP CAPITAL MANAGER (2/20 FEE ENGINE) */
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <div className="xl:col-span-7 rounded-2xl bg-[#0D121D] border border-white/10 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-mono text-[#FCD535] font-bold">
                  {t('YÖNETİLEN KURUMSAL LP SERMAYESİ (AUM)', 'INSTITUTIONAL LP CAPITAL (AUM)')}
                </div>
                <div className="font-mono font-black text-2xl sm:text-3xl text-white tabular-nums mt-0.5">
                  {formatMoney(aumTry, state.currency, state.usdTryRate, true)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] text-slate-400">{t('Fon NAV Endeksi', 'Fund NAV Index')}</div>
                <div className="font-mono font-extrabold text-lg text-[#0ECB81] tabular-nums">
                  {(navHistory[navHistory.length - 1] ?? 100).toFixed(2)}
                </div>
              </div>
            </div>

            {/* Live NAV Performance Curve */}
            <div className="rounded-2xl bg-[#070A12] border border-white/[0.07] p-3">
              <svg viewBox="0 0 600 165" className="w-full h-[165px] overflow-visible">
                <polyline
                  fill="none"
                  stroke="#FCD535"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={buildSvgPoints(navHistory, 600, 165, 14)}
                />
              </svg>
            </div>

            {lastQuarterReport && (
              <div className="grid grid-cols-3 gap-2.5 font-mono tabular-nums">
                <div className="rounded-xl bg-[#080C15] border border-white/10 p-3">
                  <div className="font-sans text-[10px] text-slate-400">{t('Son Çeyrek Getiri', 'Last Quarter')}</div>
                  <div
                    className={`text-base font-black ${
                      lastQuarterReport.returnPct >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                    }`}
                  >
                    {lastQuarterReport.returnPct >= 0 ? '+' : ''}
                    {lastQuarterReport.returnPct}%
                  </div>
                </div>
                <div className="rounded-xl bg-[#080C15] border border-white/10 p-3">
                  <div className="font-sans text-[10px] text-slate-400">{t('%2 Yönetim Ücreti', '2% Mgmt Fee')}</div>
                  <div className="text-base font-black text-white">
                    +{formatMoney(lastQuarterReport.mgmtFeeTry, state.currency, state.usdTryRate, true)}
                  </div>
                </div>
                <div className="rounded-xl bg-[#080C15] border border-[#FCD535]/40 p-3">
                  <div className="font-sans text-[10px] text-[#FCD535]">{t('%20 Performans Carry', '20% Carry Fee')}</div>
                  <div className="text-base font-black text-[#FCD535]">
                    +{formatMoney(lastQuarterReport.carryFeeTry, state.currency, state.usdTryRate, true)}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="xl:col-span-5 rounded-2xl bg-[#0D121D] border border-white/10 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-display font-extrabold text-sm text-white">
                  <Sliders className="w-4 h-4 text-[#FCD535]" />
                  <span>{t('Quant Strateji Ağırlıkları', 'Quant Strategy Allocation')}</span>
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  {t('Toplam', 'Sum')}: {totalWeight}%
                </span>
              </div>

              <div className="space-y-3">
                {HEDGE_STRATEGIES.map((strat) => {
                  const pct = Math.round((weights[strat.id] / Math.max(1, totalWeight)) * 100);
                  return (
                    <div
                      key={strat.id}
                      className="rounded-xl bg-[#080C15] border border-white/[0.08] p-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-white">{t(strat.nameTr, strat.nameEn)}</span>
                        <span className="font-mono font-extrabold" style={{ color: strat.accent }}>
                          %{pct}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={weights[strat.id]}
                        onChange={(e) =>
                          setWeights((prev) => ({
                            ...prev,
                            [strat.id]: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-[#FCD535] cursor-pointer"
                      />
                      <div className="text-[10.5px] text-slate-400">{t(strat.descTr, strat.descEn)}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={runHedgeQuarter}
              disabled={quarterCooldown}
              className={`w-full py-3.5 rounded-xl font-display font-black text-sm flex items-center justify-center gap-2 cursor-pointer transition-all ${
                !quarterCooldown
                  ? 'gold-gradient text-[#07090D] shadow-[0_8px_24px_-6px_rgba(252,213,53,0.45)] hover:brightness-105'
                  : 'bg-white/10 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Coins className="w-4 h-4" />
              <span>
                {!quarterCooldown
                  ? t('Çeyrek Fon Döngüsünü Çalıştır & 2/20 Ücret Topla', 'Execute Fund Quarter & Collect 2/20 Fees')
                  : t('Denetim & LP Raporu Hazırlanıyor...', 'Auditing Quarter...')}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
