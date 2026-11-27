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
  Play,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { ACADEMY_MODULES, ACADEMY_TRACKS } from '../data/academy';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { AcademyView } from './AcademyView';
import { ChartDrillTrainer } from './ChartDrillTrainer';
import { CommunityView } from './CommunityView';
import { EconomicCalendarView } from './EconomicCalendarView';
import { TradingJournalPanel } from './TradingJournalPanel';
import { VisualBannerItem, VisualBannerNav } from './VisualBannerNav';

export type AcademySubTab = 'learn' | 'drills' | 'journal' | 'calendar' | 'community';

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

  useEffect(() => {
    setActiveTab(initialSubTab);
  }, [initialSubTab]);

  const totalLessons = ACADEMY_MODULES.length;
  const completedLessons = state.completedModules.length;
  const progressPct =
    totalLessons > 0 ? Math.min(100, Math.round((completedLessons / totalLessons) * 100)) : 0;

  // Compute real domain mastery progress across curriculum chapters
  const domainTracks = useMemo(() => {
    const completedSet = new Set(state.completedModules);
    const groups = [
      {
        id: 'foundations',
        titleTr: 'Piyasa Temelleri & Emirler',
        titleEn: 'Market Foundations & Orders',
        tracks: ACADEMY_TRACKS.slice(0, 3),
        color: '#0ECB81',
      },
      {
        id: 'technical',
        titleTr: 'Teknik Analiz & Formasyon',
        titleEn: 'Technical Analysis & Patterns',
        tracks: ACADEMY_TRACKS.slice(3, 6),
        color: '#38BDF8',
      },
      {
        id: 'risk',
        titleTr: 'Risk, Kaldıraç & Psikoloji',
        titleEn: 'Risk, Leverage & Psychology',
        tracks: ACADEMY_TRACKS.slice(6, 9),
        color: '#FCD535',
      },
      {
        id: 'pro',
        titleTr: 'Kurumsal, BIST & Makro',
        titleEn: 'Institutional, BIST & Macro',
        tracks: ACADEMY_TRACKS.slice(9),
        color: '#A78BFA',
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

  return (
    <div className="space-y-5 animate-page-enter">
      {/* Institutional Finance Academy Campus Hero */}
      <div className="media-hero-dark relative rounded-2xl overflow-hidden border border-slate-800/80 shadow-xl bg-[#0B0F17]">
        <img
          src={APP_IMAGES.academyStudio}
          alt={t('Broker Akademi Müfredatı', 'Broker Academy Campus')}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-26"
        />
        <div className="hero-scrim absolute inset-0 bg-gradient-to-br from-[#090D16]/96 via-[#0D1320]/90 to-[#0B0E11]/65" />

        <div className="relative z-10 p-5 sm:p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold tracking-[0.16em] uppercase text-[#FCD535] flex flex-wrap items-center gap-2">
                <span>
                  {t('KURUMSAL BROKER AKADEMİ KAMPÜSÜ', 'INSTITUTIONAL BROKER ACADEMY CAMPUS')}
                </span>
                <span className="text-slate-600">·</span>
                <span className="text-[#0ECB81]">
                  {ACADEMY_TRACKS.length} {t('SEVİYE', 'LEVELS')} · {totalLessons}{' '}
                  {t('DERS', 'LESSONS')}
                </span>
              </div>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight">
                {t(
                  'Sıfırdan Kurumsal Trader’lığa Yapılandırılmış Müfredat',
                  'Structured Curriculum from Beginner to Institutional Trader'
                )}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                {t(
                  'Adım adım etkileşimli dersler, canlı mum grafik pratikleri, işlem günlüğü psikoloji analizi, TCMB/FED makro takvimi ve analist topluluğu tek çatı altında.',
                  'Step-by-step interactive lessons, real candlestick chart drills, trading journal psychology audits, central bank macro calendar, and live analyst community.'
                )}
              </p>
            </div>

            {/* Study Streak, Hearts & Quick-Launch Controls */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <div className="px-3 py-2 rounded-xl bg-black/45 border border-white/15 flex items-center gap-2 font-mono text-xs tabular-nums">
                <Flame className="w-4 h-4 text-orange-400" />
                <div>
                  <div className="font-sans text-[10px] text-slate-400">
                    {t('Seri', 'Streak')}
                  </div>
                  <div className="font-bold text-white">
                    {streak} {t('Gün', 'd')}
                  </div>
                </div>
              </div>
              <div className="px-3 py-2 rounded-xl bg-black/45 border border-white/15 flex items-center gap-2 font-mono text-xs tabular-nums">
                <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                <div>
                  <div className="font-sans text-[10px] text-slate-400">
                    {t('Can', 'Hearts')}
                  </div>
                  <div className="font-bold text-white">{hearts}/5</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('drills')}
                className="h-11 px-4 rounded-xl bg-white/10 hover:bg-white/18 border border-white/20 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <CandlestickChart className="w-4 h-4 text-[#0ECB81]" />
                <span>{t('Grafik Pratiği', 'Chart Drills')}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('learn')}
                className="h-11 px-4 rounded-xl gold-gradient text-[#0B0E11] font-extrabold text-xs flex items-center gap-1.5 shadow-md cursor-pointer transition-all hover:brightness-105"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{t('Müfredata Devam Et', 'Continue Learning')}</span>
              </button>
            </div>
          </div>

          {/* Certificate Mastery Progress + 4 Domain Track Breakdown */}
          <div className="rounded-xl bg-black/35 border border-white/10 p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                {certReady ? (
                  <CheckCircle2 className="w-4 h-4 text-[#0ECB81]" />
                ) : (
                  <Award className="w-4 h-4 text-[#FCD535]" />
                )}
                <span className="text-xs font-bold text-white">
                  {t('Kurumsal Broker Sertifika İlerlemesi', 'Institutional Broker Diploma Progress')}
                </span>
                <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                  ({completedLessons}/{totalLessons} {t('Ders', 'Lessons')} ·{' '}
                  {state.chartDrillsCompleted} {t('Grafik Pratiği', 'Drills')})
                </span>
              </div>
              <span className="font-mono font-extrabold text-sm text-[#FCD535] tabular-nums">
                %{progressPct}
              </span>
            </div>

            <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#FCD535] via-[#0ECB81] to-[#38BDF8] rounded-full transition-all duration-500"
                style={{ width: `${Math.max(2, progressPct)}%` }}
              />
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
              {domainTracks.map((tr) => (
                <div
                  key={tr.id}
                  className="rounded-lg bg-white/[0.04] border border-white/10 px-3 py-2 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-slate-200 truncate">
                      {t(tr.titleTr, tr.titleEn)}
                    </span>
                    <span
                      className="font-mono font-bold tabular-nums shrink-0"
                      style={{ color: tr.color }}
                    >
                      {tr.done}/{tr.total}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(tr.done > 0 ? 6 : 0, tr.pct)}%`,
                        backgroundColor: tr.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 5 Visual Campus Module Cards */}
          <VisualBannerNav<AcademySubTab>
            activeId={activeTab}
            onSelect={setActiveTab}
            compact
            columnsClass="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
            items={
              [
                {
                  id: 'learn',
                  titleTr: 'Eğitim Yol Haritası',
                  titleEn: 'Skill Roadmap',
                  subtitleTr: '12 Seviye · Ders, Sınav & Sözlük',
                  subtitleEn: '12 Levels · Exams & Glossary',
                  badge: `${completedLessons}/${totalLessons}`,
                  image: APP_IMAGES.academyStudio,
                  icon: GraduationCap,
                },
                {
                  id: 'drills',
                  titleTr: 'Grafik Antrenmanı',
                  titleEn: 'Chart Drills',
                  subtitleTr: 'Canlı Formasyon & Mum Okuma',
                  subtitleEn: 'Live Pattern & Candle Drills',
                  badge: `${state.chartDrillsCompleted} ${t('Bitti', 'Done')}`,
                  image: APP_IMAGES.backtestLab,
                  icon: LineChart,
                },
                {
                  id: 'journal',
                  titleTr: 'İşlem Günlüğü',
                  titleEn: 'Trading Journal',
                  subtitleTr: 'Psikoloji & Disiplin Analizi',
                  subtitleEn: 'Psychology & Discipline Log',
                  badge: `${state.journalEntries.length} ${t('Not', 'Logs')}`,
                  image: APP_IMAGES.academyHero,
                  icon: BookMarked,
                },
                {
                  id: 'calendar',
                  titleTr: 'Makro Takvim',
                  titleEn: 'Macro Calendar',
                  subtitleTr: 'FED · TCMB · Enflasyon',
                  subtitleEn: 'FED · CBRT · CPI Events',
                  badge: t('Canlı', 'Live'),
                  image: APP_IMAGES.macroCentralBank,
                  icon: CalendarClock,
                },
                {
                  id: 'community',
                  titleTr: 'Analist Topluluğu',
                  titleEn: 'Analyst Forum',
                  subtitleTr: 'Canlı Sohbet & Lider Tablosu',
                  subtitleEn: 'Live Desk & Leaderboard',
                  badge: t('Aktif', 'Active'),
                  image: APP_IMAGES.signalsBanner,
                  icon: Users,
                },
              ] satisfies VisualBannerItem<AcademySubTab>[]
            }
          />
        </div>
      </div>

      {/* Active Academy Floor */}
      {activeTab === 'learn' && <AcademyView engine={engine} />}
      {activeTab === 'drills' && <ChartDrillTrainer engine={engine} />}
      {activeTab === 'journal' && <TradingJournalPanel engine={engine} />}
      {activeTab === 'calendar' && (
        <EconomicCalendarView onJumpToSymbol={onJumpToSymbol} />
      )}
      {activeTab === 'community' && <CommunityView engine={engine} />}

      {/* Institutional Academic Integrity Footer */}
      <div className="rounded-xl bg-white dark:bg-[#12161E] border border-slate-200/80 dark:border-[#232A36] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-[#848E9C]">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-[#0ECB81] shrink-0" />
          <span>
            {t(
              'Tüm dersler, sınavlar ve grafik pratikleri XP, sanal sermaye ödülü ve kurumsal rütbe kazandırır.',
              'All lessons, exams, and chart drills award XP, virtual capital rewards, and executive rank progression.'
            )}
          </span>
        </div>
        <span className="font-mono font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
          {t('Seviye', 'Level')} {engine.levelInfo.level} · {state.xp.toLocaleString('tr-TR')} XP
        </span>
      </div>
    </div>
  );
};
