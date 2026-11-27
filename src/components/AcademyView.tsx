import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CandlestickChart,
  Check,
  CheckCircle2,
  Flame,
  GraduationCap,
  Heart,
  Lock,
  Play,
  RefreshCw,
  Search,
  ShieldCheck,
  Sliders,
  Sparkles,
  Star,
  Trophy,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import {
  ACADEMY_MODULES,
  ACADEMY_TRACKS,
  CHART_PATTERN_CHALLENGES,
} from '../data/academy';
import { GLOSSARY_TERMS } from '../data/glossary';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { AcademyModule, GlossaryTerm } from '../types';
import {
  calculateLiquidationMetrics,
  formatMoney,
  playFeedbackTone,
} from '../utils/formatters';
import { BrandLogo } from './BrandLogo';

interface AcademyViewProps {
  engine: GameEngine;
}

const UNIT_IMAGES = [
  APP_IMAGES.academyStudio,
  APP_IMAGES.splashFloor,
  APP_IMAGES.quantDesk,
  APP_IMAGES.optionsDesk,
  APP_IMAGES.macroCentralBank,
  APP_IMAGES.holdingBoardroom,
  APP_IMAGES.wealthBaskets,
  APP_IMAGES.miningDatacenter,
  APP_IMAGES.ipoGong,
  APP_IMAGES.backtestLab,
  APP_IMAGES.copyTradeDesk,
  APP_IMAGES.academyHero,
];

// Winding Duolingo S-curve horizontal offsets (in px from center)
const SCURVE_OFFSETS = [0, 56, 86, 52, -16, -68, -86, -48, 22, 64];

export const AcademyView: React.FC<AcademyViewProps> = ({ engine }) => {
  const {
    state,
    completeAcademyModule,
    markGlossaryViewed,
    loseAcademyHeart,
    refillAcademyHearts,
    addAcademyComboXp,
  } = engine;
  const { t } = useAppSettings();

  const [subTab, setSubTab] = useState<'path' | 'patterns' | 'glossary' | 'flashcards'>('path');
  const [selectedTrackId, setSelectedTrackId] = useState<string>(ACADEMY_TRACKS[0].id);

  // Duolingo Interactive Lesson & Quiz Runner Modal State
  const [runnerModule, setRunnerModule] = useState<AcademyModule | null>(null);
  const [runnerStepIdx, setRunnerStepIdx] = useState<number>(0);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [stepChecked, setStepChecked] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [comboCount, setComboCount] = useState<number>(0);
  const [lessonFinished, setLessonFinished] = useState<boolean>(false);

  // Flashcards, Patterns & Glossary
  const [flashIdx, setFlashIdx] = useState(0);
  const [flashFlipped, setFlashFlipped] = useState(false);
  const [patternIdx, setPatternIdx] = useState(0);
  const [patternGuess, setPatternGuess] = useState<string | null>(null);
  const [glossarySearch, setGlossarySearch] = useState('');
  const [glossaryCategory, setGlossaryCategory] = useState<string>('Tümü');
  const [expandedTermId, setExpandedTermId] = useState<string | null>(GLOSSARY_TERMS[0].id);

  // Interactive Risk Lab & Certificate Modal
  const [labLeverage, setLabLeverage] = useState<number>(10);
  const [labStopPct, setLabStopPct] = useState<number>(3);
  const [certPreviewOpen, setCertPreviewOpen] = useState(false);

  const hearts = state.academyHearts ?? 5;

  const labResult = useMemo(() => {
    const entry = 100_000;
    const margin = 25_000;
    const metrics = calculateLiquidationMetrics({
      side: 'LONG',
      entryPrice: entry,
      leverage: labLeverage,
      margin,
      marginMode: 'isolated',
      walletBalance: 500_000,
      takeProfit: entry * (1 + (labStopPct * 2) / 100),
      stopLoss: entry * (1 - labStopPct / 100),
    });
    return { ...metrics, isStopSafe: metrics.distanceToLiqPct > labStopPct };
  }, [labLeverage, labStopPct]);

  const completedInTrackMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const m of ACADEMY_MODULES) {
      if (state.completedModules.includes(m.id)) {
        map[m.trackId] = (map[m.trackId] ?? 0) + 1;
      }
    }
    return map;
  }, [state.completedModules]);

  const earnedCertificates = useMemo(
    () => ACADEMY_TRACKS.filter((tr) => (completedInTrackMap[tr.id] ?? 0) >= 10),
    [completedInTrackMap]
  );

  const activeTrack =
    ACADEMY_TRACKS.find((tr) => tr.id === selectedTrackId) ?? ACADEMY_TRACKS[0];
  const trackModules = useMemo(
    () => ACADEMY_MODULES.filter((m) => m.trackId === activeTrack.id),
    [activeTrack.id]
  );

  // First uncompleted lesson inside the active unit is the highlighted "CURRENT" node
  const currentActiveNodeId = useMemo(() => {
    const firstTodo = trackModules.find((m) => !state.completedModules.includes(m.id));
    return firstTodo?.id ?? trackModules[trackModules.length - 1]?.id;
  }, [trackModules, state.completedModules]);

  const overallPct = Math.round(
    (state.completedModules.length / Math.max(1, ACADEMY_MODULES.length)) * 100
  );

  // Build sequential steps for the Duolingo Lesson Runner (Concept Cards -> Quiz Questions)
  const runnerSteps = useMemo(() => {
    if (!runnerModule) return [];
    const steps: Array<
      | { kind: 'concept'; heading: string; body: string; keyTakeaway: string }
      | { kind: 'quiz'; question: string; options: string[]; correctIndex: number; explanation: string }
    > = [];
    for (const sec of runnerModule.sections) {
      steps.push({
        kind: 'concept',
        heading: sec.heading,
        body: sec.body,
        keyTakeaway: sec.keyTakeaway,
      });
    }
    for (const q of runnerModule.quiz) {
      steps.push({
        kind: 'quiz',
        question: q.question,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
      });
    }
    return steps;
  }, [runnerModule]);

  const openLessonRunner = (mod: AcademyModule) => {
    if (hearts <= 0) {
      refillAcademyHearts();
    }
    setRunnerModule(mod);
    setRunnerStepIdx(0);
    setPickedOption(null);
    setStepChecked('idle');
    setComboCount(0);
    setLessonFinished(false);
  };

  const currentStep = runnerSteps[runnerStepIdx] ?? null;

  const handleCheckStep = () => {
    if (!currentStep) return;
    if (currentStep.kind === 'concept') {
      handleContinueStep();
      return;
    }
    if (pickedOption === null) return;
    if (pickedOption === currentStep.correctIndex) {
      setStepChecked('correct');
      setComboCount((c) => c + 1);
      addAcademyComboXp(15);
      playFeedbackTone('profit', state.soundEnabled);
    } else {
      setStepChecked('wrong');
      setComboCount(0);
      loseAcademyHeart();
      playFeedbackTone('loss', state.soundEnabled);
    }
  };

  const handleContinueStep = () => {
    if (!runnerModule) return;
    if (runnerStepIdx + 1 < runnerSteps.length) {
      setRunnerStepIdx((i) => i + 1);
      setPickedOption(null);
      setStepChecked('idle');
    } else {
      completeAcademyModule(
        runnerModule.id,
        runnerModule.rewardTry,
        runnerModule.rewardXp
      );
      setLessonFinished(true);
      playFeedbackTone('win', state.soundEnabled);
    }
  };

  const glossaryCategories: ('Tümü' | GlossaryTerm['category'])[] = [
    'Tümü',
    'Temel Kavramlar',
    'Kaldıraç & Vadeli',
    'Teknik Analiz',
    'Risk Yönetimi',
    'Kripto & DeFi',
    'BIST & Hisse',
    'Makroekonomi',
  ];

  const filteredGlossary = useMemo(() => {
    const q = glossarySearch.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((item) => {
      if (glossaryCategory !== 'Tümü' && item.category !== glossaryCategory) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        (item.english?.toLowerCase().includes(q) ?? false) ||
        item.definition.toLowerCase().includes(q)
      );
    });
  }, [glossarySearch, glossaryCategory]);

  const currentPattern = CHART_PATTERN_CHALLENGES[patternIdx];

  return (
    <div className="space-y-5">
      {/* Gamified Duolingo Top HUD Strip */}
      <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Hearts Indicator */}
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0B0E11] border border-rose-500/35">
            {Array.from({ length: 5 }).map((_, i) => (
              <Heart
                key={i}
                className={`w-4 h-4 transition-transform ${
                  i < hearts
                    ? 'text-rose-500 fill-rose-500 scale-100'
                    : 'text-slate-600 scale-90'
                }`}
              />
            ))}
            {hearts < 5 && (
              <button
                type="button"
                onClick={refillAcademyHearts}
                className="ml-2 px-2 py-0.5 rounded-md bg-rose-500 hover:bg-rose-400 text-white text-[10px] font-extrabold cursor-pointer"
              >
                {t('Yenile', 'Refill')}
              </button>
            )}
          </div>

          {/* Streak Pill */}
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0B0E11] border border-orange-500/35 text-xs font-mono font-extrabold text-orange-400 tabular-nums">
            <Flame className="w-4 h-4 fill-orange-400 text-orange-400" />
            <span>
              {state.dailyStreak} {t('Günlük Seri', 'Day Streak')}
            </span>
          </div>

          {/* Combo XP */}
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0B0E11] border border-[#FCD535]/35 text-xs font-mono font-extrabold text-[#FCD535] tabular-nums">
            <Zap className="w-4 h-4 fill-[#FCD535] text-[#FCD535]" />
            <span>{(state.academyComboXp ?? 0).toLocaleString()} {t('Akademi XP', 'Academy XP')}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-40 sm:w-52 h-3 bg-[#0B0E11] rounded-full overflow-hidden border border-[#2B3139]">
              <div
                className="h-full bg-gradient-to-r from-[#0ECB81] to-[#FCD535] transition-all duration-500"
                style={{ width: `${Math.max(4, overallPct)}%` }}
              />
            </div>
            <span className="text-xs font-mono font-extrabold text-[#0ECB81] tabular-nums">
              %{overallPct}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setCertPreviewOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-[#0B0E11] border border-[#FCD535]/40 hover:border-[#FCD535] flex items-center gap-2 text-xs font-bold cursor-pointer transition-colors"
          >
            <Award className="w-4 h-4 text-[#FCD535]" />
            <span className="text-white">
              {t('Sertifikalar', 'Diplomas')}: {earnedCertificates.length}/{ACADEMY_TRACKS.length}
            </span>
          </button>
        </div>
      </div>

      {/* Mode Selector Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {(
          [
            { id: 'path', labelTr: 'Duolingo Ders Yolu', labelEn: 'Duolingo Skill Tree', sub: `${state.completedModules.length}/120`, icon: GraduationCap },
            { id: 'patterns', labelTr: 'Mum Formasyonları', labelEn: 'Candlestick Quiz', sub: `${CHART_PATTERN_CHALLENGES.length}`, icon: CandlestickChart },
            { id: 'glossary', labelTr: 'Finans Sözlüğü', labelEn: 'Finance Glossary', sub: `${GLOSSARY_TERMS.length}`, icon: BookOpen },
            { id: 'flashcards', labelTr: 'Hafıza Kartları', labelEn: 'Flashcards', sub: t('Hızlı Tekrar', 'Quick Drill'), icon: Sparkles },
          ] as const
        ).map((tabItem) => {
          const Icon = tabItem.icon;
          const active = subTab === tabItem.id;
          return (
            <button
              key={tabItem.id}
              type="button"
              onClick={() => setSubTab(tabItem.id)}
              className={`p-3 rounded-2xl border flex items-center gap-3 text-left transition-all cursor-pointer ${
                active
                  ? 'gold-gradient text-[#0B0E11] border-[#FCD535] shadow-md'
                  : 'bg-[#181A20] border-[#2B3139] text-[#EAECEF] hover:border-[#FCD535]/60'
              }`}
            >
              <span
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  active ? 'bg-[#0B0E11]/15 text-[#0B0E11]' : 'bg-[#0B0E11] text-[#FCD535]'
                }`}
              >
                <Icon className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-display font-extrabold leading-tight truncate">
                  {t(tabItem.labelTr, tabItem.labelEn)}
                </div>
                <div
                  className={`text-[10px] font-mono mt-0.5 ${
                    active ? 'text-[#0B0E11]/80 font-bold' : 'text-[#848E9C]'
                  }`}
                >
                  {tabItem.sub}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* TAB 1: DUOLINGO-STYLE WINDING S-CURVE SKILL TREE */}
      {subTab === 'path' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: 12 Visual Unit Cards */}
          <div className="lg:col-span-4 space-y-2.5">
            <div className="text-xs font-display font-extrabold uppercase tracking-wider text-[#848E9C] px-1">
              {t('12 EĞİTİM ÜNİTESİ (0’DAN PRO’YA)', '12 MASTERY UNITS (ZERO TO PRO)')}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 max-h-[760px] overflow-y-auto pr-1">
              {ACADEMY_TRACKS.map((track, idx) => {
                const doneCnt = completedInTrackMap[track.id] ?? 0;
                const isSelected = selectedTrackId === track.id;
                const isMastered = doneCnt >= 10;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => setSelectedTrackId(track.id)}
                    className={`media-hero-dark relative overflow-hidden rounded-2xl border-2 p-3.5 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#FCD535] shadow-lg scale-[1.01]'
                        : 'border-[#2B3139] hover:border-[#FCD535]/60'
                    }`}
                  >
                    <img
                      src={UNIT_IMAGES[idx % UNIT_IMAGES.length]}
                      alt={track.title}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover opacity-40"
                    />
                    <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/85 to-[#0B0E11]/55" />
                    <div className="relative z-10 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-[10px] font-extrabold tracking-wider uppercase px-2 py-0.5 rounded-md bg-white/10"
                          style={{ color: track.accentColor }}
                        >
                          {t(`ÜNİTE ${track.stageNumber}`, `UNIT ${track.stageNumber}`)}
                        </span>
                        <span
                          className={`text-xs font-mono font-extrabold tabular-nums ${
                            isMastered ? 'text-[#0ECB81]' : 'text-white'
                          }`}
                        >
                          {isMastered ? '★ ' : ''}
                          {doneCnt}/10
                        </span>
                      </div>
                      <div className="font-display font-extrabold text-sm text-white leading-snug">
                        {track.title}
                      </div>
                      <div className="h-1.5 w-full bg-white/15 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${(doneCnt / 10) * 100}%`,
                            backgroundColor: isMastered ? '#0ECB81' : track.accentColor,
                          }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Winding Duolingo S-Curve Interactive Lesson Path */}
          <div className="lg:col-span-8 space-y-4">
            {/* Active Unit Hero Banner */}
            <div className="media-hero-dark relative rounded-2xl overflow-hidden border border-[#2B3139] p-5 sm:p-6">
              <img
                src={UNIT_IMAGES[(activeTrack.stageNumber - 1) % UNIT_IMAGES.length]}
                alt={activeTrack.title}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/82 to-[#0B0E11]/45" />
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div
                    className="text-xs font-extrabold uppercase tracking-wider"
                    style={{ color: activeTrack.accentColor }}
                  >
                    {t(`ÜNİTE ${activeTrack.stageNumber}`, `UNIT ${activeTrack.stageNumber}`)} · {activeTrack.tier}
                  </div>
                  <h3 className="font-display font-extrabold text-xl sm:text-2xl text-white mt-0.5">
                    {activeTrack.title}
                  </h3>
                  <p className="text-xs text-slate-200/90 mt-1 max-w-xl">{activeTrack.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const target =
                      trackModules.find((m) => m.id === currentActiveNodeId) ?? trackModules[0];
                    if (target) openLessonRunner(target);
                  }}
                  className="px-5 py-3 rounded-xl gold-gradient text-[#0B0E11] font-display font-extrabold text-xs sm:text-sm flex items-center gap-2 shadow-lg hover:brightness-105 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-[#0B0E11]" />
                  <span>{t('Sıradaki Derse Başla', 'Start Next Lesson')}</span>
                </button>
              </div>
            </div>

            {/* Winding S-Curve Skill Tree Nodes */}
            <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-6 sm:p-8 relative overflow-hidden">
              <div className="flex flex-col items-center gap-5 relative z-10">
                {trackModules.map((mod, idx) => {
                  const isDone = state.completedModules.includes(mod.id);
                  const isCurrent = mod.id === currentActiveNodeId;
                  const prevDone =
                    idx === 0 || state.completedModules.includes(trackModules[idx - 1].id);
                  const isUnlocked = isDone || isCurrent || prevDone;
                  const offset = SCURVE_OFFSETS[idx % SCURVE_OFFSETS.length];

                  return (
                    <div
                      key={mod.id}
                      className="flex flex-col items-center relative"
                      style={{ transform: `translateX(${offset}px)` }}
                    >
                      {/* Connector line to next node */}
                      {idx < trackModules.length - 1 && (
                        <div className="w-1 h-6 bg-[#2B3139] absolute -bottom-6 rounded-full" />
                      )}

                      {/* Floating START badge on active node */}
                      {isCurrent && !isDone && (
                        <div className="mb-2 px-3 py-1 rounded-xl bg-[#FCD535] text-[#0B0E11] font-display font-extrabold text-[11px] tracking-wide shadow-md">
                          {t('BAŞLA · DERS', 'START · LESSON')} {mod.lessonNumber}
                        </div>
                      )}

                      {/* Circular Tactile Duolingo Node */}
                      <button
                        type="button"
                        onClick={() => openLessonRunner(mod)}
                        className={`group relative w-20 h-20 rounded-full flex flex-col items-center justify-center transition-all cursor-pointer border-4 shadow-[0_6px_0_0_rgba(0,0,0,0.45)] active:translate-y-1 active:shadow-none ${
                          isDone
                            ? 'bg-emerald-500 border-emerald-300 text-[#0B0E11]'
                            : isCurrent
                            ? 'gold-gradient border-amber-200 text-[#0B0E11] ring-4 ring-[#FCD535]/30 scale-110'
                            : isUnlocked
                            ? 'bg-[#2B3139] border-[#474D57] text-white hover:border-[#FCD535]'
                            : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C] hover:border-amber-400/50'
                        }`}
                        title={mod.title}
                      >
                        {isDone ? (
                          <Check className="w-8 h-8 stroke-[3]" />
                        ) : isCurrent ? (
                          <Star className="w-8 h-8 fill-[#0B0E11] text-[#0B0E11]" />
                        ) : isUnlocked ? (
                          <BookOpen className="w-7 h-7" />
                        ) : (
                          <Lock className="w-6 h-6" />
                        )}
                        <span className="text-[10px] font-mono font-extrabold leading-none mt-0.5">
                          #{mod.lessonNumber}
                        </span>
                      </button>

                      {/* Node Label Card */}
                      <button
                        type="button"
                        onClick={() => openLessonRunner(mod)}
                        className="mt-2 px-3 py-1.5 rounded-xl bg-[#0B0E11]/90 border border-[#2B3139] hover:border-[#FCD535]/60 text-center max-w-[230px] cursor-pointer transition-colors"
                      >
                        <div className="text-xs font-display font-bold text-white leading-tight line-clamp-1">
                          {mod.title}
                        </div>
                        <div className="text-[10px] font-mono text-[#FCD535] mt-0.5 tabular-nums">
                          {isDone
                            ? t('Tamamlandı ✓ · Tekrar Et', 'Completed ✓ · Review')
                            : `+${formatMoney(mod.rewardTry, state.currency, state.usdTryRate, true)} · +${mod.rewardXp} XP`}
                        </div>
                      </button>
                    </div>
                  );
                })}

                {/* Unit Trophy Node at the end of the path */}
                <div className="pt-3 flex flex-col items-center">
                  <div
                    className={`w-24 h-24 rounded-3xl border-4 flex flex-col items-center justify-center gap-1 ${
                      (completedInTrackMap[activeTrack.id] ?? 0) >= 10
                        ? 'gold-gradient border-amber-200 text-[#0B0E11] shadow-xl'
                        : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C]'
                    }`}
                  >
                    <Trophy className="w-8 h-8" />
                    <span className="text-[10px] font-extrabold uppercase">
                      {t('ÜNİTE KUPASI', 'UNIT TROPHY')}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-white mt-2">
                    {activeTrack.certificateTitle}
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Risk & Liquidation Mini-Lab */}
            <div className="p-4 rounded-2xl bg-[#181A20] border border-[#38BDF8]/35 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#38BDF8]/15 border border-[#38BDF8]/40 text-[#38BDF8] flex items-center justify-center">
                    <Sliders className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#38BDF8]">
                      {t('İNTERAKTİF KALDIRAÇ & RİSK LABORATUVARI', 'INTERACTIVE LEVERAGE & RISK LAB')}
                    </div>
                    <div className="text-[11px] text-[#848E9C]">
                      {t('Kaldıraç ve Stop-Loss kaydırarak likidasyon güvenliğini test et', 'Slide leverage & stop-loss to test liquidation safety')}
                    </div>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                    labResult.isStopSafe
                      ? 'bg-[#0ECB81]/15 text-[#0ECB81]'
                      : 'bg-[#F6465D]/15 text-[#F6465D]'
                  }`}
                >
                  {labResult.isStopSafe
                    ? t('Güvenli: SL Önce Çalışır', 'Safe: Stop Triggers First')
                    : t('Risk: Likidasyon Önce Gelir!', 'Danger: Liquidation Before SL!')}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#848E9C]">{t('Kaldıraç', 'Leverage')}</span>
                    <span className="font-mono font-bold text-[#FCD535]">{labLeverage}x</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={125}
                    value={labLeverage}
                    onChange={(e) => setLabLeverage(Number(e.target.value))}
                    className="w-full accent-[#FCD535] cursor-pointer"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#848E9C]">Stop-Loss</span>
                    <span className="font-mono font-bold text-[#F6465D]">-%{labStopPct.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={10}
                    step={0.5}
                    value={labStopPct}
                    onChange={(e) => setLabStopPct(Number(e.target.value))}
                    className="w-full accent-[#F6465D] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CANDLESTICK PATTERN DRILLS */}
      {subTab === 'patterns' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 bg-[#181A20] border border-[#2B3139] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-xs text-[#FCD535] font-semibold">
                  {t('MUM FORMASYONU TESTİ', 'CANDLESTICK PATTERN QUIZ')} · {patternIdx + 1}/{CHART_PATTERN_CHALLENGES.length}
                </div>
                <h2 className="font-display font-bold text-xl text-white mt-0.5">
                  {t('Bu Mum Formasyonu Hangi Yönü İşaret Ediyor?', 'Which Direction Does This Pattern Signal?')}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPatternIdx((i) => (i + 1) % CHART_PATTERN_CHALLENGES.length);
                  setPatternGuess(null);
                }}
                className="px-3.5 py-2 rounded-xl bg-[#1E2329] border border-[#2B3139] hover:border-[#FCD535] text-xs font-semibold text-[#FCD535] cursor-pointer"
              >
                {t('Sonraki Formasyon →', 'Next Pattern →')}
              </button>
            </div>

            <div className="rounded-xl bg-[#0B0E11] border border-[#2B3139] p-6">
              <svg viewBox="0 0 360 180" className="w-full h-56">
                {[30, 70, 110, 150].map((y) => (
                  <line key={y} x1="10" y1={y} x2="350" y2={y} stroke="#2B3139" strokeDasharray="3 3" />
                ))}
                {currentPattern.candles.map((c, idx) => {
                  const x = 52 + idx * 64;
                  const yScale = (val: number) => 170 - (val / 100) * 155;
                  const yH = yScale(c.h);
                  const yL = yScale(c.l);
                  const yO = yScale(c.o);
                  const yC = yScale(c.c);
                  const up = c.c >= c.o;
                  const col = up ? '#0ECB81' : '#F6465D';
                  const top = Math.min(yO, yC);
                  const bh = Math.max(3, Math.abs(yC - yO));
                  return (
                    <g key={idx}>
                      <line x1={x} y1={yH} x2={x} y2={yL} stroke={col} strokeWidth="2.5" />
                      <rect x={x - 13} y={top} width="26" height={bh} rx="3" fill={col} />
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(['Yükseliş (Boğa)', 'Düşüş (Ayı)', 'Kararsızlık / Nötr'] as const).map((choice) => {
                const isPicked = patternGuess === choice;
                const isRight = choice === currentPattern.signal;
                return (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => {
                      setPatternGuess(choice);
                      playFeedbackTone(choice === currentPattern.signal ? 'profit' : 'loss', state.soundEnabled);
                    }}
                    className={`py-3 px-4 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                      patternGuess
                        ? isRight
                          ? 'bg-[#0ECB81]/15 border-[#0ECB81] text-[#0ECB81]'
                          : isPicked
                          ? 'bg-[#F6465D]/15 border-[#F6465D] text-[#F6465D]'
                          : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C]'
                        : 'bg-[#1E2329] border-[#2B3139] text-[#EAECEF] hover:border-[#FCD535]'
                    }`}
                  >
                    {choice}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#181A20] border border-[#2B3139] rounded-2xl p-6 space-y-4">
            <h3 className="font-display font-bold text-lg text-white">
              {t('Formasyon Çözümlemesi', 'Pattern Analysis')}
            </h3>
            {patternGuess ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold">
                  {patternGuess === currentPattern.signal ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-[#0ECB81]" />
                      <span className="text-[#0ECB81]">{t('Doğru Okudun!', 'Correct Read!')}</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-[#F6465D]" />
                      <span className="text-[#F6465D]">
                        {t('Doğru Yanıt:', 'Correct Answer:')} {currentPattern.signal}
                      </span>
                    </>
                  )}
                </div>
                <div className="text-base font-display font-bold text-[#FCD535]">{currentPattern.name}</div>
                <p className="text-sm text-[#EAECEF] leading-relaxed">{currentPattern.description}</p>
              </div>
            ) : (
              <p className="text-sm text-[#848E9C] leading-relaxed">
                {t(
                  'Soldaki mum dizilimini incele, fitil uzunluklarına ve son mumun gövdesine dikkat et. Bir yön seçtiğinde formasyonun profesyonel yorumu açılacak.',
                  'Inspect the candlesticks on the left and pick the market direction to unlock the full breakdown.'
                )}
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: GLOSSARY */}
      {subTab === 'glossary' && (
        <div className="space-y-4">
          <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-4 flex flex-col md:flex-row gap-3 md:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#848E9C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={glossarySearch}
                onChange={(e) => setGlossarySearch(e.target.value)}
                placeholder={t('Terim ara (Likidasyon, FAVÖK, Bollinger)...', 'Search terms (Liquidation, EBITDA, RSI)...')}
                className="w-full bg-[#0B0E11] border border-[#2B3139] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-[#848E9C] focus:outline-none focus:border-[#FCD535]"
              />
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {glossaryCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setGlossaryCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    glossaryCategory === cat
                      ? 'bg-[#2B3139] border-[#FCD535] text-[#FCD535]'
                      : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C] hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {filteredGlossary.map((item) => {
              const isOpen = expandedTermId === item.id;
              const viewed = state.viewedGlossaryIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setExpandedTermId(isOpen ? null : item.id);
                    markGlossaryViewed(item.id);
                  }}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    isOpen
                      ? 'bg-[#2B3139] border-[#FCD535]/60'
                      : 'bg-[#181A20] border-[#2B3139] hover:border-[#474D57]'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-[#848E9C]">
                    <span>{item.category}</span>
                    {viewed && <span className="text-[#0ECB81] font-semibold">{t('İncelendi', 'Viewed')}</span>}
                  </div>
                  <div className="font-display font-bold text-base text-white mt-1">{item.term}</div>
                  {item.english && <div className="text-[11px] font-mono text-[#FCD535]">{item.english}</div>}
                  <p className="text-xs text-[#EAECEF] mt-2 leading-relaxed">{item.definition}</p>
                  {isOpen && item.example && (
                    <div className="mt-3 pt-2.5 border-t border-[#474D57] text-xs text-[#0ECB81]">
                      {t('Örnek:', 'Example:')} {item.example}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: FLASHCARDS */}
      {subTab === 'flashcards' && (() => {
        const card = GLOSSARY_TERMS[flashIdx % GLOSSARY_TERMS.length];
        return (
          <div className="max-w-2xl mx-auto bg-[#181A20] border border-[#2B3139] rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#FCD535] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                {t('HIZLI FİNANS KAVRAM KARTLARI', 'RAPID FINANCE FLASHCARDS')}
              </span>
              <span className="font-mono text-[#848E9C]">
                {(flashIdx % GLOSSARY_TERMS.length) + 1} / {GLOSSARY_TERMS.length}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setFlashFlipped((f) => !f);
                markGlossaryViewed(card.id);
              }}
              className="w-full min-h-[220px] rounded-2xl bg-[#0B0E11] border-2 border-[#2B3139] hover:border-[#FCD535] p-6 flex flex-col items-center justify-center text-center gap-3 transition-all cursor-pointer"
            >
              <span className="px-2.5 py-0.5 rounded-md bg-[#FCD535]/15 text-[#FCD535] text-[10px] font-bold">
                {card.category}
              </span>
              {!flashFlipped ? (
                <>
                  <h3 className="font-display font-extrabold text-2xl text-white">{card.term}</h3>
                  {card.english && <div className="text-xs font-mono text-[#848E9C]">{card.english}</div>}
                  <div className="text-[11px] text-[#0ECB81] font-semibold mt-2">
                    {t('Tanımı görmek için karta tıkla', 'Click card to flip')}
                  </div>
                </>
              ) : (
                <>
                  <div className="text-xs font-bold text-[#FCD535]">{card.term}</div>
                  <p className="text-sm text-[#EAECEF] leading-relaxed max-w-lg">{card.definition}</p>
                  {card.example && <p className="text-xs text-[#848E9C] italic mt-1">{card.example}</p>}
                </>
              )}
            </button>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setFlashFlipped(false);
                  setFlashIdx((i) => (i - 1 + GLOSSARY_TERMS.length) % GLOSSARY_TERMS.length);
                }}
                className="px-4 py-2.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] text-xs font-bold text-white cursor-pointer"
              >
                {t('← Önceki', '← Previous')}
              </button>
              <button
                type="button"
                onClick={() => setFlashFlipped((f) => !f)}
                className="px-4 py-2.5 rounded-xl bg-[#1E2329] border border-[#2B3139] text-xs font-bold text-[#FCD535] cursor-pointer"
              >
                {flashFlipped ? t('Terimi Göster', 'Show Term') : t('Cevabı Çevir', 'Flip Card')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setFlashFlipped(false);
                  setFlashIdx((i) => (i + 1) % GLOSSARY_TERMS.length);
                }}
                className="px-5 py-2.5 rounded-xl gold-gradient text-[#0B0E11] font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                {t('Sonraki', 'Next')}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        );
      })()}

      {/* DUOLINGO INTERACTIVE LESSON & QUIZ RUNNER MODAL */}
      {runnerModule && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
          onClick={() => setRunnerModule(null)}
        >
          <div
            className="w-full max-w-2xl bg-[#181A20] border-2 border-[#2B3139] rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Duolingo Progress Bar + Hearts */}
            <div className="p-4 sm:p-5 border-b border-[#2B3139] flex items-center gap-3 bg-[#0B0E11]">
              <button
                type="button"
                onClick={() => setRunnerModule(null)}
                className="w-8 h-8 rounded-xl bg-[#181A20] border border-[#2B3139] text-[#848E9C] hover:text-white flex items-center justify-center cursor-pointer shrink-0"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex-1 h-3.5 bg-[#181A20] rounded-full overflow-hidden border border-[#2B3139]">
                <div
                  className="h-full bg-gradient-to-r from-[#0ECB81] to-[#FCD535] transition-all duration-300"
                  style={{
                    width: `${
                      lessonFinished
                        ? 100
                        : Math.round(((runnerStepIdx + 0.5) / Math.max(1, runnerSteps.length)) * 100)
                    }%`,
                  }}
                />
              </div>

              <div className="flex items-center gap-1 shrink-0 font-mono text-xs font-extrabold text-rose-400">
                <Heart className="w-4 h-4 fill-rose-500 text-rose-500" />
                <span>{hearts}</span>
              </div>
              {comboCount > 0 && (
                <div className="px-2 py-0.5 rounded-lg bg-[#FCD535]/20 text-[#FCD535] text-[10px] font-mono font-extrabold">
                  {comboCount}x COMBO
                </div>
              )}
            </div>

            {/* Body */}
            <div className="p-5 sm:p-7 overflow-y-auto flex-1 space-y-5">
              {lessonFinished ? (
                <div className="py-6 text-center space-y-4">
                  <div className="w-20 h-20 rounded-3xl gold-gradient text-[#0B0E11] flex items-center justify-center mx-auto shadow-xl">
                    <Trophy className="w-10 h-10" />
                  </div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#0ECB81]">
                    {t('DERS TAMAMLANDI!', 'LESSON MASTERED!')}
                  </div>
                  <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
                    {runnerModule.title}
                  </h3>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2 font-mono">
                    <div className="px-4 py-2.5 rounded-2xl bg-[#0B0E11] border border-[#0ECB81]/40 text-[#0ECB81] font-extrabold">
                      +{formatMoney(runnerModule.rewardTry, state.currency, state.usdTryRate, true)}
                    </div>
                    <div className="px-4 py-2.5 rounded-2xl bg-[#0B0E11] border border-[#FCD535]/40 text-[#FCD535] font-extrabold">
                      +{runnerModule.rewardXp} XP
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRunnerModule(null)}
                    className="mt-4 px-8 py-3.5 rounded-2xl gold-gradient text-[#0B0E11] font-display font-extrabold text-sm cursor-pointer shadow-lg"
                  >
                    {t('Yetenek Yoluna Dön', 'Continue Skill Path')}
                  </button>
                </div>
              ) : hearts <= 0 ? (
                <div className="py-8 text-center space-y-4">
                  <Heart className="w-14 h-14 text-rose-500 mx-auto" />
                  <h3 className="font-display font-extrabold text-2xl text-white">
                    {t('Canların Tükendi!', 'Out of Hearts!')}
                  </h3>
                  <p className="text-sm text-[#848E9C] max-w-md mx-auto">
                    {t(
                      'Tek tıkla ücretsiz 5 can yenile ve dersine kaldığın yerden devam et.',
                      'Refill all 5 hearts for free and resume your lesson right away.'
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={refillAcademyHearts}
                    className="px-6 py-3 rounded-2xl bg-rose-500 hover:bg-rose-400 text-white font-display font-extrabold text-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>{t('5 Canı Doldur ❤️', 'Refill 5 Hearts ❤️')}</span>
                  </button>
                </div>
              ) : currentStep?.kind === 'concept' ? (
                <div className="space-y-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#FCD535]">
                    {t('DERS KARTI', 'CONCEPT CARD')} · {runnerStepIdx + 1}/{runnerSteps.length}
                  </div>
                  <h3 className="font-display font-extrabold text-xl sm:text-2xl text-white">
                    {currentStep.heading}
                  </h3>
                  <p className="text-sm sm:text-base text-[#EAECEF] leading-relaxed">
                    {currentStep.body}
                  </p>
                  <div className="p-4 rounded-2xl bg-[#0B0E11] border border-[#0ECB81]/40 flex items-start gap-3">
                    <Sparkles className="w-5 h-5 text-[#0ECB81] shrink-0 mt-0.5" />
                    <div className="text-xs sm:text-sm text-[#EAECEF]">
                      <strong className="text-[#0ECB81]">
                        {t('Broker Altın Kuralı: ', 'Broker Golden Rule: ')}
                      </strong>
                      {currentStep.keyTakeaway}
                    </div>
                  </div>
                </div>
              ) : currentStep?.kind === 'quiz' ? (
                <div className="space-y-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#38BDF8]">
                    {t('HIZLI SINAV', 'INTERACTIVE CHECK')} · {runnerStepIdx + 1}/{runnerSteps.length}
                  </div>
                  <h3 className="font-display font-extrabold text-lg sm:text-xl text-white leading-snug">
                    {currentStep.question}
                  </h3>
                  <div className="space-y-2.5">
                    {currentStep.options.map((opt, idx) => {
                      const isPicked = pickedOption === idx;
                      const isRight = idx === currentStep.correctIndex;
                      let cls =
                        'bg-[#0B0E11] border-[#2B3139] text-[#EAECEF] hover:border-[#FCD535]/70';
                      if (stepChecked !== 'idle') {
                        if (isRight) cls = 'bg-[#0ECB81]/20 border-[#0ECB81] text-[#0ECB81] font-bold';
                        else if (isPicked) cls = 'bg-[#F6465D]/20 border-[#F6465D] text-[#FCA5A5]';
                      } else if (isPicked) {
                        cls = 'bg-[#2B3139] border-[#FCD535] text-[#FCD535] font-bold';
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={stepChecked !== 'idle'}
                          onClick={() => setPickedOption(idx)}
                          className={`w-full p-4 rounded-2xl border-2 text-left text-xs sm:text-sm flex items-center gap-3 transition-all cursor-pointer disabled:cursor-default ${cls}`}
                        >
                          <span className="w-7 h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center font-mono font-bold text-xs shrink-0">
                            {idx + 1}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Bottom Duolingo Feedback & Action Footer */}
            {!lessonFinished && hearts > 0 && currentStep && (
              <div
                className={`p-4 sm:p-5 border-t transition-colors ${
                  stepChecked === 'correct'
                    ? 'bg-[#0ECB81]/15 border-[#0ECB81]/40'
                    : stepChecked === 'wrong'
                    ? 'bg-[#F6465D]/15 border-[#F6465D]/40'
                    : 'bg-[#0B0E11] border-[#2B3139]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs sm:text-sm">
                    {stepChecked === 'correct' && currentStep.kind === 'quiz' ? (
                      <div className="text-[#0ECB81] font-bold flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 shrink-0" />
                        <span>{t('Harika! +15 Combo XP · ', 'Awesome! +15 Combo XP · ')}{currentStep.explanation}</span>
                      </div>
                    ) : stepChecked === 'wrong' && currentStep.kind === 'quiz' ? (
                      <div className="text-[#FCA5A5] font-bold flex items-center gap-2">
                        <XCircle className="w-5 h-5 shrink-0 text-[#F6465D]" />
                        <span>{t('1 Can Kaybettin · ', 'Lost 1 Heart · ')}{currentStep.explanation}</span>
                      </div>
                    ) : (
                      <span className="text-[#848E9C]">
                        {currentStep.kind === 'concept'
                          ? t('Kavramı okuduysan devam et', 'Ready for the next step?')
                          : t('Doğru seçeneği işaretle ve kontrol et', 'Pick an answer and check')}
                      </span>
                    )}
                  </div>

                  {currentStep.kind === 'concept' || stepChecked !== 'idle' ? (
                    <button
                      type="button"
                      onClick={handleContinueStep}
                      className="px-6 py-3 rounded-2xl gold-gradient text-[#0B0E11] font-display font-extrabold text-xs sm:text-sm cursor-pointer shrink-0 whitespace-nowrap shadow-md"
                    >
                      {runnerStepIdx + 1 < runnerSteps.length
                        ? t('Devam Et →', 'Continue →')
                        : t('Ödülü Topla 🏆', 'Claim Reward 🏆')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={pickedOption === null}
                      onClick={handleCheckStep}
                      className="px-6 py-3 rounded-2xl bg-[#0ECB81] hover:bg-emerald-400 text-[#0B0E11] font-display font-extrabold text-xs sm:text-sm disabled:opacity-40 cursor-pointer shrink-0 whitespace-nowrap shadow-md"
                    >
                      {t('Kontrol Et', 'Check Answer')}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Official Certificate Modal */}
      {certPreviewOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setCertPreviewOpen(false)}
        >
          <div
            className="w-full max-w-2xl bg-[#0B0E11] border-2 border-[#FCD535]/70 rounded-2xl p-6 sm:p-8 space-y-5 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setCertPreviewOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-[#181A20] border border-[#2B3139] text-[#848E9C] hover:text-white flex items-center justify-center cursor-pointer"
              aria-label="Kapat"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center space-y-3 border-b border-[#2B3139] pb-5">
              <BrandLogo size="md" showSubtitle />
              <div className="text-[11px] font-bold tracking-[0.22em] text-[#FCD535]">
                {t('PROFESYONEL FİNANS & BROKER YETERLİLİK SERTİFİKASI', 'PROFESSIONAL FINANCE & BROKER CERTIFICATION')}
              </div>
              <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
                {state.playerName}
              </h3>
              <p className="text-xs sm:text-sm text-[#B7BDC6] max-w-lg leading-relaxed">
                {t(
                  `Broker Academy 12 Ünitelik Müfredat kapsamında ${state.completedModules.length} / ${ACADEMY_MODULES.length} dersi başarıyla tamamlamıştır.`,
                  `Has completed ${state.completedModules.length} / ${ACADEMY_MODULES.length} modules in the Broker Academy 12-Unit Mastery Path.`
                )}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
              {ACADEMY_TRACKS.map((tr) => {
                const doneCnt = completedInTrackMap[tr.id] ?? 0;
                const earned = doneCnt >= 10;
                return (
                  <div
                    key={tr.id}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-2 text-xs ${
                      earned
                        ? 'bg-[#12261F] border-[#0ECB81]/50 text-white'
                        : 'bg-[#181A20] border-[#2B3139] text-[#848E9C]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-bold truncate">{tr.certificateTitle}</div>
                      <div className="text-[10px]">
                        {t('Ünite', 'Unit')} {tr.stageNumber} · {doneCnt}/10
                      </div>
                    </div>
                    {earned ? (
                      <ShieldCheck className="w-4 h-4 text-[#0ECB81] shrink-0" />
                    ) : (
                      <span className="font-mono text-[10px]">{Math.round((doneCnt / 10) * 100)}%</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
