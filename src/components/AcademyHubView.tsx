import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookMarked,
  CalendarClock,
  CandlestickChart,
  CheckCircle2,
  Flame,
  GraduationCap,
  Heart,
  LineChart,
  PenTool,
  Play,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { ACADEMY_MODULES, ACADEMY_TRACKS } from '../data/academy';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { AcademyCertificateModal } from './AcademyCertificateModal';
import { AcademyView } from './AcademyView';
import { ChartDrillTrainer } from './ChartDrillTrainer';
import { CommunityView } from './CommunityView';
import { EconomicCalendarView } from './EconomicCalendarView';
import { InteractiveChartLab } from './InteractiveChartLab';
import { TradingJournalPanel } from './TradingJournalPanel';

export type AcademySubTab = 'learn' | 'studio' | 'drills' | 'exam' | 'journal' | 'calendar' | 'community';

interface AcademyHubViewProps {
  engine: GameEngine;
  initialSubTab?: AcademySubTab;
  onJumpToSymbol: (symbol: string) => void;
}

export const AcademyHubView: React.FC<AcademyHubViewProps> = ({
  engine,
  initialSubTab = 'learn',
  onJumpToSymbol,
}) => {
  const { t } = useAppSettings();
  const { state } = engine;
  const [activeTab, setActiveTab] = useState<AcademySubTab>(initialSubTab);
  const [certModalOpen, setCertModalOpen] = useState(false);
  const [examScorePct, setExamScorePct] = useState<number | null>(null);

  useEffect(() => {
    setActiveTab(initialSubTab);
  }, [initialSubTab]);

  const totalLessons = ACADEMY_MODULES.length;
  const completedLessons = state.completedModules.length;
  const progressPct =
    totalLessons > 0 ? Math.min(100, Math.round((completedLessons / totalLessons) * 100)) : 0;

  const domainTracks = useMemo(() => {
    const completedSet = new Set(state.completedModules);
    const groups = [
      {
        id: 'foundations',
        titleTr: 'Piyasa Temelleri',
        titleEn: 'Market Foundations',
        subTr: 'Emir Tipleri & Borsa Mekaniği',
        subEn: 'Orders & Market Mechanics',
        tracks: ACADEMY_TRACKS.slice(0, 3),
        color: '#0ECB81',
        icon: GraduationCap,
      },
      {
        id: 'technical',
        titleTr: 'Teknik Analiz',
        titleEn: 'Technical Analysis',
        subTr: 'Mumlar, Trend & Formasyonlar',
        subEn: 'Candles, Trends & Patterns',
        tracks: ACADEMY_TRACKS.slice(3, 6),
        color: '#38BDF8',
        icon: CandlestickChart,
      },
      {
        id: 'risk',
        titleTr: 'Risk & Psikoloji',
        titleEn: 'Risk & Psychology',
        subTr: 'Kaldıraç, Stop-Loss & Disiplin',
        subEn: 'Leverage, Stops & Discipline',
        tracks: ACADEMY_TRACKS.slice(6, 9),
        color: '#FCD535',
        icon: Target,
      },
      {
        id: 'pro',
        titleTr: 'Kurumsal & Makro',
        titleEn: 'Institutional & Macro',
        subTr: 'BIST, Merkez Bankası & Akış',
        subEn: 'BIST, Central Banks & Flow',
        tracks: ACADEMY_TRACKS.slice(9),
        color: '#A78BFA',
        icon: Sparkles,
      },
    ];
    return groups.map((g) => {
      const trackIds = new Set(g.tracks.map((tr) => tr.id));
      const ids = ACADEMY_MODULES.filter((m) => trackIds.has(m.trackId)).map((m) => m.id);
      const done = ids.filter((id) => completedSet.has(id)).length;
      const pct = ids.length > 0 ? Math.round((done / ids.length) * 100) : 0;
      return { ...g, done, total: ids.length, pct };
    });
  }, [state.completedModules]);

  const hearts = state.academyHearts ?? 5;
  const streak = state.dailyStreak ?? 1;
  const certReady = progressPct >= 80;

  // SVG Circular Diploma Gauge Geometry
  const ringRadius = 38;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - Math.max(0.03, progressPct / 100));

  const campusCards: {
    id: AcademySubTab;
    labelTr: string;
    labelEn: string;
    subTr: string;
    subEn: string;
    badge: string;
    accent: string;
    image: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'learn',
      labelTr: 'Ders Yolu',
      labelEn: 'Skill Roadmap',
      subTr: 'İnteraktif Müfredat',
      subEn: 'Interactive Curriculum',
      badge: `${completedLessons}/${totalLessons}`,
      accent: '#FCD535',
      image: APP_IMAGES.academyHero,
      icon: GraduationCap,
    },
    {
      id: 'studio',
      labelTr: 'Grafik Stüdyosu',
      labelEn: 'Chart Studio',
      subTr: 'Çizim & 16 Formasyon',
      subEn: 'Drawing & 16 Patterns',
      badge: 'LAB',
      accent: '#0ECB81',
      image: APP_IMAGES.academyStudio,
      icon: PenTool,
    },
    {
      id: 'exam',
      labelTr: 'Sertifika Sınavı',
      labelEn: 'Diploma Exam',
      subTr: 'Resmi Uzmanlık Testi',
      subEn: 'Official Mastery Test',
      badge: examScorePct !== null ? `%${examScorePct}` : 'CMS',
      accent: '#38BDF8',
      image: APP_IMAGES.researchDesk,
      icon: Award,
    },
    {
      id: 'drills',
      labelTr: 'Mum Pratiği',
      labelEn: 'Candle Drills',
      subTr: 'Hızlı Formasyon Avı',
      subEn: 'Rapid Pattern Drills',
      badge: `${state.chartDrillsCompleted}`,
      accent: '#F59E0B',
      image: APP_IMAGES.quantDesk,
      icon: LineChart,
    },
    {
      id: 'journal',
      labelTr: 'İşlem Günlüğü',
      labelEn: 'Trade Journal',
      subTr: 'Psikoloji & Notlar',
      subEn: 'Review & Edge Notes',
      badge: `${state.journalEntries.length}`,
      accent: '#A78BFA',
      image: APP_IMAGES.marketScannerWall,
      icon: BookMarked,
    },
    {
      id: 'calendar',
      labelTr: 'Makro & Topluluk',
      labelEn: 'Macro & Forum',
      subTr: 'Ekonomik Takvim & Akış',
      subEn: 'Calendar & Analysts',
      badge: 'LIVE',
      accent: '#FB7185',
      image: APP_IMAGES.macroCentralBank,
      icon: CalendarClock,
    },
  ];

  return (
    <div className="space-y-5 animate-page-enter">
      {/* 1. Cinematic Institutional Academy Campus Hero Banner */}
      <section className="relative rounded-2xl bg-[#0C111B] border border-white/[0.08] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
        <img
          src={APP_IMAGES.academyStudio}
          alt="BrokerAcademy Kampüsü"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none select-none"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(105deg, rgba(6,9,15,0.96) 0%, rgba(10,15,25,0.86) 55%, rgba(10,15,25,0.58) 100%)',
          }}
        />

        <div className="relative z-10 p-5 sm:p-6 space-y-5">
          {/* Top Hero Row: Circular Diploma Gauge + Identity + Primary CTAs */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-center gap-4 min-w-0">
              {/* SVG Circular Diploma Mastery Ring */}
              <button
                type="button"
                onClick={() => setCertModalOpen(true)}
                title={t('Diploma durumunu görüntüle', 'Inspect diploma progress')}
                className="relative w-20 h-20 sm:w-22 sm:h-22 shrink-0 cursor-pointer group"
              >
                <svg viewBox="0 0 96 96" className="w-full h-full -rotate-90 drop-shadow-lg">
                  <circle
                    cx="48"
                    cy="48"
                    r={ringRadius}
                    fill="rgba(7,10,17,0.75)"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="6.5"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r={ringRadius}
                    fill="none"
                    stroke="url(#academyGaugeGrad)"
                    strokeWidth="6.5"
                    strokeLinecap="round"
                    strokeDasharray={ringCirc}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-700"
                  />
                  <defs>
                    <linearGradient id="academyGaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#FCD535" />
                      <stop offset="55%" stopColor="#0ECB81" />
                      <stop offset="100%" stopColor="#38BDF8" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-mono font-extrabold text-base text-white tabular-nums leading-none group-hover:text-[#FCD535] transition-colors">
                    %{progressPct}
                  </span>
                  <span className="text-[9px] font-bold uppercase text-[#9AA6B8] mt-0.5">
                    {certReady ? 'MEZUN' : 'DİPLOMA'}
                  </span>
                </div>
              </button>

              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-2 py-0.5 rounded-md bg-[#FCD535]/15 border border-[#FCD535]/35 text-[#FCD535] font-bold text-[10.5px] uppercase tracking-wider">
                    BrokerAcademy · Kampüs
                  </span>
                  <span className="font-mono text-[#0ECB81] font-bold tabular-nums">
                    {completedLessons}/{totalLessons} {t('Ders Tamamlandı', 'Lessons Completed')}
                  </span>
                </div>
                <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight leading-tight">
                  {t('Finans Üniversitesi & Teknik Analiz Kampüsü', 'Financial University & Chart Mastery Campus')}
                </h1>
                <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#9AA6B8]">
                  <span className="inline-flex items-center gap-1 font-mono font-bold text-orange-400 tabular-nums">
                    <Flame className="w-3.5 h-3.5" />
                    {streak} {t('Gün Seri', 'd Streak')}
                  </span>
                  <span className="text-white/20">·</span>
                  <span className="inline-flex items-center gap-1 font-mono font-bold text-rose-400 tabular-nums">
                    <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                    {hearts}/5 {t('Can', 'Hearts')}
                  </span>
                  <span className="text-white/20">·</span>
                  <span className="font-mono font-bold text-[#38BDF8] tabular-nums">
                    {state.xp.toLocaleString('tr-TR')} XP
                  </span>
                </div>
              </div>
            </div>

            {/* Primary Campus Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('learn')}
                className="h-10 px-4 rounded-xl gold-gradient text-[#07090D] font-extrabold text-xs flex items-center gap-1.5 cursor-pointer hover:brightness-105 shadow-lg shadow-[#FCD535]/15 whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{t('Derslere Devam Et', 'Continue Learning')}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('studio')}
                className="h-10 px-3.5 rounded-xl bg-[#0D1422]/90 hover:bg-[#152035] border border-white/[0.12] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
              >
                <PenTool className="w-3.5 h-3.5 text-[#0ECB81]" />
                <span>{t('Grafik Stüdyosu', 'Chart Studio')}</span>
              </button>
              <button
                type="button"
                onClick={() => setCertModalOpen(true)}
                className="h-10 px-3.5 rounded-xl bg-[#0D1422]/90 hover:bg-[#152035] border border-[#FCD535]/35 text-[#FCD535] font-extrabold text-xs flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
              >
                <Award className="w-3.5 h-3.5" />
                <span>{t('Sertifikam', 'Certificate')}</span>
              </button>
            </div>
          </div>

          {/* 4 Interactive Domain Mastery Progress Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {domainTracks.map((tr) => {
              const TrackIcon = tr.icon;
              return (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => setActiveTab('learn')}
                  className="group rounded-xl bg-[#090D16]/85 hover:bg-[#0E1524] border border-white/[0.08] hover:border-white/20 p-3 text-left transition-all cursor-pointer space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                        style={{ backgroundColor: `${tr.color}1C`, color: tr.color }}
                      >
                        <TrackIcon className="w-3.5 h-3.5" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-display font-bold text-xs text-white truncate group-hover:text-[#FCD535] transition-colors">
                          {t(tr.titleTr, tr.titleEn)}
                        </div>
                        <div className="text-[10px] text-[#7D8899] truncate">
                          {t(tr.subTr, tr.subEn)}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-extrabold tabular-nums shrink-0" style={{ color: tr.color }}>
                      {tr.done}/{tr.total}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(4, tr.pct)}%`, backgroundColor: tr.color }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. 6 Illustrated Campus Studio Banner Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {campusCards.map((card) => {
          const Icon = card.icon;
          const active = activeTab === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setActiveTab(card.id)}
              className={`banner-card-fx group relative h-[96px] sm:h-[104px] rounded-2xl overflow-hidden border text-left transition-all cursor-pointer ${
                active
                  ? 'border-[#FCD535] ring-1 ring-[#FCD535]/50 shadow-[0_10px_28px_rgba(252,213,53,0.16)]'
                  : 'border-white/[0.08] hover:border-white/25'
              }`}
            >
              <img
                src={card.image}
                alt={t(card.labelTr, card.labelEn)}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#06090F]/95 via-[#070B13]/72 to-[#070B13]/30" />

              <div className="relative z-10 h-full p-3 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    className="w-7 h-7 rounded-lg flex items-center justify-center backdrop-blur-sm border border-white/15"
                    style={{
                      backgroundColor: active ? card.accent : 'rgba(9,13,22,0.75)',
                      color: active ? '#07090D' : card.accent,
                    }}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md font-mono text-[10px] font-extrabold tabular-nums ${
                      active
                        ? 'bg-[#FCD535] text-[#07090D]'
                        : 'bg-[#070B13]/80 text-white border border-white/12'
                    }`}
                  >
                    {card.badge}
                  </span>
                </div>

                <div className="min-w-0">
                  <div className="font-display font-extrabold text-xs sm:text-[13px] text-white truncate leading-tight">
                    {t(card.labelTr, card.labelEn)}
                  </div>
                  <div className="text-[10px] text-[#B4C0D3] truncate mt-0.5">
                    {t(card.subTr, card.subEn)}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* 3. Active Academy Floor */}
      {activeTab === 'learn' && <AcademyView engine={engine} />}
      {activeTab === 'studio' && (
        <InteractiveChartLab
          engine={engine}
          initialMode="studio"
          onExamPassed={(pct) => setExamScorePct(pct)}
          onOpenCertificate={() => setCertModalOpen(true)}
        />
      )}
      {activeTab === 'exam' && (
        <InteractiveChartLab
          engine={engine}
          initialMode="exam"
          onExamPassed={(pct) => setExamScorePct(pct)}
          onOpenCertificate={() => setCertModalOpen(true)}
        />
      )}
      {activeTab === 'drills' && <ChartDrillTrainer engine={engine} />}
      {activeTab === 'journal' && <TradingJournalPanel engine={engine} />}
      {activeTab === 'calendar' && (
        <div className="space-y-5">
          <EconomicCalendarView onJumpToSymbol={onJumpToSymbol} />
          <CommunityView engine={engine} />
        </div>
      )}
      {activeTab === 'community' && <CommunityView engine={engine} />}

      {/* Official Downloadable Diploma Modal */}
      <AcademyCertificateModal
        open={certModalOpen}
        onClose={() => setCertModalOpen(false)}
        engine={engine}
        examScorePct={examScorePct}
        lessonsCompletedPct={progressPct}
      />

      {/* Institutional Academic Integrity Bar */}
      <div className="rounded-2xl bg-[#0C111B] border border-white/[0.08] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#8D98A9]">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#0ECB81] shrink-0" />
          <span>
            {t(
              'Tüm dersler, sınavlar ve grafik pratikleri XP, sanal sermaye ödülü ve kurumsal sertifika kazandırır.',
              'All lessons, exams, and chart drills award XP, virtual capital rewards, and official certification.'
            )}
          </span>
        </div>
        <div className="flex items-center gap-2 font-mono font-bold text-white tabular-nums">
          <ShieldCheck className="w-3.5 h-3.5 text-[#FCD535]" />
          <span>
            {t('Seviye', 'Level')} {engine.levelInfo.level} · {state.xp.toLocaleString('tr-TR')} XP
          </span>
        </div>
      </div>
    </div>
  );
};
