import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Crown,
  Flame,
  Gavel,
  Gift,
  Globe2,
  Hammer,
  MapPin,
  RefreshCw,
  Rocket,
  ShieldAlert,
  Sparkles,
  Swords,
  Target,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import {
  CEO_DECISION_EVENTS,
  CeoEventChoice,
  REAL_ESTATE_PROJECTS,
  SEASON_PASS_MILESTONES,
  WHEEL_SLICES,
} from '../data/gameArena';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { formatMoney } from '../utils/formatters';
import { AchievementsView } from './AchievementsView';
import { BankingVaultView } from './BankingVaultView';
import { BrokerDuelArena } from './BrokerDuelArena';
import { BrokerLeagueView } from './BrokerLeagueView';
import { EmpireView } from './EmpireView';
import { HoldingOperationsView } from './HoldingOperationsView';
import { LiveAuctionArena } from './LiveAuctionArena';
import { RankEmblem } from './RankEmblem';
import { TycoonGlobalExpansionView } from './TycoonGlobalExpansionView';
import { VisualBannerItem, VisualBannerNav } from './VisualBannerNav';

export type GameSubTab =
  | 'missions'
  | 'globalCities'
  | 'vc'
  | 'league'
  | 'auctions'
  | 'duels'
  | 'projects'
  | 'holding'
  | 'banking'
  | 'empire'
  | 'badges';

interface GameArenaViewProps {
  engine: GameEngine;
  initialSubTab?: GameSubTab;
}

export const GameArenaView: React.FC<GameArenaViewProps> = ({
  engine,
  initialSubTab = 'missions',
}) => {
  const {
    state,
    netWorthTry,
    dailyPassiveIncomeTry,
    earningsBreakdown,
    levelInfo,
    badgeMetrics,
    claimableBadgesCount,
    claimDailyCheckIn,
    claimDailyMission,
    spinDailyWheel,
    claimFreeGrant,
    startRealEstateProject,
    resolveCeoEvent,
    claimSeasonPassReward,
  } = engine;

  const { t } = useAppSettings();
  const [subTab, setSubTab] = useState<GameSubTab>(initialSubTab);

  const totalCityLevels = Object.values(state.globalCityAssets ?? {}).reduce((a, b) => a + b, 0);
  const vcDealsCount = (state.vcInvestments ?? []).length;

  // Interactive SVG Prize Wheel State
  const [wheelAngle, setWheelAngle] = useState<number>(0);
  const [spinning, setSpinning] = useState<boolean>(false);
  const [lastWheelWin, setLastWheelWin] = useState<string | null>(null);

  // CEO Decision Event Desk State
  const [eventIdx, setEventIdx] = useState<number>(0);
  const [eventResult, setEventResult] = useState<{
    won: boolean;
    choiceLabel: string;
    note: string;
    cashDeltaTry: number;
    xpDelta: number;
    creditDelta: number;
  } | null>(null);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const canCheckIn = Date.now() - state.lastDailyCheckIn >= 60_000 * 60 * 12;
  const wheelCooldownMs =
    state.subscriptionTier === 'vip'
      ? 60_000 * 2
      : state.subscriptionTier === 'pro'
      ? 60_000 * 4
      : 60_000 * 10;
  const canSpinWheel = Date.now() - state.lastWheelSpinAt >= wheelCooldownMs;

  const claimablePassCount = useMemo(
    () =>
      SEASON_PASS_MILESTONES.filter(
        (m) => state.xp >= m.xpRequired && !state.claimedPassLevels.includes(m.level)
      ).length,
    [state.xp, state.claimedPassLevels]
  );

  const missions = useMemo(
    () => [
      {
        id: 'm_trade_3',
        title: 'Aktif Broker Antrenmanı',
        desc: 'Toplamda en az 3 spot veya vadeli işlem gerçekleştir.',
        current: badgeMetrics.totalTrades,
        target: 3,
        rewardTry: 75_000,
        rewardXp: 120,
      },
      {
        id: 'm_duel_2',
        title: 'Düello Arenası Savaşçısı',
        desc: '1v1 Canlı Broker Düellosunda en az 2 galibiyet kazan.',
        current: state.arenaWins,
        target: 2,
        rewardTry: 110_000,
        rewardXp: 170,
      },
      {
        id: 'm_project_1',
        title: 'İhale & Proje Yatırımcısı',
        desc: 'Canlı İhale veya İnşaat sekmesinden ilk dev projeni portföyüne ekle.',
        current: state.ownedProjects.length,
        target: 1,
        rewardTry: 135_000,
        rewardXp: 210,
      },
      {
        id: 'm_drill_2',
        title: 'Grafik Okuma Ustası',
        desc: 'Broker Akademi grafik antrenmanında 2 senaryoyu tamamla.',
        current: state.chartDrillsCompleted,
        target: 2,
        rewardTry: 90_000,
        rewardXp: 150,
      },
      {
        id: 'm_networth_1m',
        title: 'Milyonerler Kulübü',
        desc: 'Toplam net servetini 1.000.000 ₺ üzerine çıkar.',
        current: Math.round(netWorthTry),
        target: 1_000_000,
        rewardTry: 220_000,
        rewardXp: 320,
      },
    ],
    [
      badgeMetrics.totalTrades,
      state.arenaWins,
      state.ownedProjects.length,
      state.chartDrillsCompleted,
      netWorthTry,
    ]
  );

  const handleSpinWheel = () => {
    if (!canSpinWheel || spinning) return;
    const sliceCount = WHEEL_SLICES.length;
    const sliceAngle = 360 / sliceCount;
    const winIndex = Math.floor(Math.random() * sliceCount);
    // Align winning slice center under the top pointer (0 deg / 12 o'clock)
    const sliceCenterDeg = winIndex * sliceAngle + sliceAngle / 2;
    const currentMod = ((wheelAngle % 360) + 360) % 360;
    const neededMod = (360 - sliceCenterDeg) % 360;
    const deltaMod = (neededMod - currentMod + 360) % 360;
    const nextAngle = wheelAngle + 5 * 360 + deltaMod;

    setSpinning(true);
    setLastWheelWin(null);
    setWheelAngle(nextAngle);

    setTimeout(() => {
      const picked = WHEEL_SLICES[winIndex];
      spinDailyWheel(picked.cash, picked.xp, picked.fullLabel);
      setLastWheelWin(picked.fullLabel);
      setSpinning(false);
    }, 4200);
  };

  const activeEvent = CEO_DECISION_EVENTS[eventIdx % CEO_DECISION_EVENTS.length];

  const handleChooseCeoEvent = (choice: CeoEventChoice) => {
    if (eventResult) return;
    const won = Math.random() * 100 < choice.winChancePct;
    const spread = choice.cashMaxTry - choice.cashMinTry;
    const rawWin = choice.cashMinTry + Math.round(Math.random() * spread);
    const cashDeltaTry = won ? rawWin : -Math.round(choice.cashMinTry * 0.65);
    const xpDelta = won ? choice.xpDelta : Math.round(choice.xpDelta * 0.45);
    const creditDelta = won ? choice.creditDelta : -Math.max(2, Math.round(choice.creditDelta * 0.35));
    const note = won ? choice.successNote : choice.failNote;

    resolveCeoEvent({
      eventId: activeEvent.id,
      choiceLabel: choice.label,
      cashDeltaTry,
      xpDelta,
      creditDelta,
      won,
      note,
    });
    setEventResult({
      won,
      choiceLabel: choice.label,
      note,
      cashDeltaTry,
      xpDelta,
      creditDelta,
    });
  };

  const nextCeoEvent = () => {
    setEventResult(null);
    setEventIdx((i) => i + 1);
  };

  // Precompute SVG wedge paths for 8-slice wheel
  const wheelWedges = useMemo(() => {
    const count = WHEEL_SLICES.length;
    const step = 360 / count;
    const r = 92;
    const cx = 100;
    const cy = 100;
    return WHEEL_SLICES.map((slice, idx) => {
      const startDeg = idx * step - 90;
      const endDeg = (idx + 1) * step - 90;
      const startRad = (startDeg * Math.PI) / 180;
      const endRad = (endDeg * Math.PI) / 180;
      const x1 = cx + r * Math.cos(startRad);
      const y1 = cy + r * Math.sin(startRad);
      const x2 = cx + r * Math.cos(endRad);
      const y2 = cy + r * Math.sin(endRad);
      const midDeg = idx * step + step / 2 - 90;
      const midRad = (midDeg * Math.PI) / 180;
      const tx = cx + 61 * Math.cos(midRad);
      const ty = cy + 61 * Math.sin(midRad);
      const d = `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 0 1 ${x2.toFixed(
        2
      )} ${y2.toFixed(2)} Z`;
      return { ...slice, d, tx, ty, rotateText: idx * step + step / 2 };
    });
  }, []);

  const activeProjectsCount = state.ownedProjects.filter((p) => p.status === 'active').length;
  const buildingProjectsCount = state.ownedProjects.filter((p) => p.status === 'building').length;

  type ArenaPillar = 'arena' | 'tycoon' | 'league' | 'empire';

  const ARENA_PILLARS: {
    id: ArenaPillar;
    titleTr: string;
    titleEn: string;
    subtitleTr: string;
    subtitleEn: string;
    badge: string;
    image: string;
    icon: React.ComponentType<{ className?: string }>;
    tabs: {
      id: GameSubTab;
      labelTr: string;
      labelEn: string;
      icon: React.ComponentType<{ className?: string }>;
    }[];
  }[] = [
    {
      id: 'arena',
      titleTr: 'Arena, Düello & İhale',
      titleEn: 'Arena, Duels & Auctions',
      subtitleTr: 'Çark, 1v1 Düello & Açık Artırma',
      subtitleEn: 'Wheel, 1v1 Duels & Live Bids',
      badge:
        claimablePassCount > 0
          ? `${claimablePassCount} ${t('Ödül', 'Ready')}`
          : `${state.arenaWins}W/${state.arenaLosses}L`,
      image: APP_IMAGES.duelArena,
      icon: Swords,
      tabs: [
        { id: 'missions', labelTr: 'Şans Çarkı, CEO & Görevler', labelEn: 'Prize Wheel, CEO & Pass', icon: Target },
        { id: 'duels', labelTr: '1v1 Canlı Düello', labelEn: '1v1 Live Duel', icon: Swords },
        { id: 'auctions', labelTr: 'Canlı Lüks İhale', labelEn: 'Live Auction Hall', icon: Gavel },
      ],
    },
    {
      id: 'tycoon',
      titleTr: 'Küresel Tycoon & VC',
      titleEn: 'Global Tycoon & VC',
      subtitleTr: '6 Başkent, Startup & İnşaat',
      subtitleEn: '6 Capitals, Startups & Builds',
      badge: totalCityLevels > 0 ? `${t('Sv.', 'Lv.')}${totalCityLevels}` : '18 ' + t('Varlık', 'Assets'),
      image: APP_IMAGES.tycoonSkyline,
      icon: Globe2,
      tabs: [
        { id: 'globalCities', labelTr: 'Küresel Şehirler (6 Başkent)', labelEn: 'Global Cities (6 Capitals)', icon: Globe2 },
        { id: 'vc', labelTr: `VC & Startuplar (${vcDealsCount})`, labelEn: `VC & Startups (${vcDealsCount})`, icon: Rocket },
        {
          id: 'projects',
          labelTr: `Dev İnşaat Projeleri (${activeProjectsCount + buildingProjectsCount})`,
          labelEn: `Mega Construction (${activeProjectsCount + buildingProjectsCount})`,
          icon: Hammer,
        },
      ],
    },
    {
      id: 'league',
      titleTr: 'Broker Ligi',
      titleEn: 'Broker League',
      subtitleTr: 'Küresel Sıralama & Kupa',
      subtitleEn: 'Global Rankings & Cups',
      badge: 'Top 50',
      image: APP_IMAGES.leagueTrophy,
      icon: Trophy,
      tabs: [{ id: 'league', labelTr: 'Sezon Sıralaması', labelEn: 'Season Leaderboard', icon: Trophy }],
    },
    {
      id: 'empire',
      titleTr: 'İmparatorluk & Rozet',
      titleEn: 'Empire & Badges',
      subtitleTr: 'Yat, Jet, Şirketler & 21 Rozet',
      subtitleEn: 'Yachts, Jets & 21 Trophies',
      badge:
        claimableBadgesCount > 0
          ? `${claimableBadgesCount} ${t('Yeni', 'New')}`
          : `${t('Sv.', 'Lv.')}${state.officeLevel}`,
      image: APP_IMAGES.superyacht,
      icon: Crown,
      tabs: [
        { id: 'empire', labelTr: 'Lüks Koleksiyon & Şirketler', labelEn: 'Luxury Collection & Firms', icon: Building2 },
        { id: 'badges', labelTr: `Rozet & Başarımlar (${state.claimedBadges.length})`, labelEn: `Career Badges (${state.claimedBadges.length})`, icon: Award },
      ],
    },
  ];

  const activePillarObj =
    ARENA_PILLARS.find((p) => p.tabs.some((tab) => tab.id === subTab)) ?? ARENA_PILLARS[0];

  return (
    <div className="space-y-5 animate-page-enter">
      {/* Unified Executive Arena & Empire Hero */}
      <div className="media-hero-dark relative rounded-2xl overflow-hidden border border-slate-800/80 shadow-xl bg-[#0B0F17]">
        <img
          src={activePillarObj.image || APP_IMAGES.tycoonHero}
          alt={t('Broker Academy Arena & Tycoon', 'Broker Academy Arena & Tycoon')}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-26 transition-all duration-500"
        />
        <div className="hero-scrim absolute inset-0 bg-gradient-to-br from-[#090D16]/96 via-[#0D1320]/90 to-[#0B0E11]/72" />

        <div className="relative z-10 p-5 sm:p-6 w-full flex flex-col gap-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="hidden sm:block pt-0.5 shrink-0">
                <RankEmblem
                  level={levelInfo.level}
                  accent={levelInfo.accent}
                  secondaryAccent={levelInfo.secondaryAccent}
                  size="md"
                />
              </div>
              <div className="space-y-1">
                <div className="text-[11px] font-bold tracking-[0.16em] uppercase text-[#FCD535] flex flex-wrap items-center gap-2">
                  <span>{t('OYUN ARENASI & KÜRESEL TYCOON', 'GAME ARENA & GLOBAL TYCOON')}</span>
                  <span className="text-slate-600">·</span>
                  <span style={{ color: levelInfo.accent }}>
                    {t('SV.', 'LV.')}{levelInfo.level} {levelInfo.title.toUpperCase()}
                  </span>
                  <span className="text-slate-600">·</span>
                  <span className="text-slate-300 font-mono tabular-nums">
                    {t('DÜELLO', 'DUELS')} {state.arenaWins}W/{state.arenaLosses}L
                  </span>
                </div>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight">
                  {t(activePillarObj.titleTr, activePillarObj.titleEn)}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                  {t(
                    '1v1 canlı fiyat düelloları, lüks açık artırmalar, CEO karar masası, 6 dünya başkentinde gayrimenkul & VC yatırımları ve sezon ligi tek çatı altında.',
                    '1v1 live price duels, luxury auctions, CEO decisions, global city & VC investments across 6 world capitals, and seasonal broker leagues.'
                  )}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 shrink-0 font-mono tabular-nums">
              <div className="rounded-xl bg-black/45 border border-white/15 px-3 py-2 backdrop-blur-sm">
                <div className="font-sans text-[10px] text-slate-400 uppercase font-semibold">
                  {t('Toplam XP', 'Total XP')}
                </div>
                <div className="font-extrabold text-sm text-[#FCD535]">
                  {state.xp.toLocaleString('tr-TR')}
                </div>
              </div>
              <div className="rounded-xl bg-black/45 border border-white/15 px-3 py-2 backdrop-blur-sm">
                <div className="font-sans text-[10px] text-slate-400 uppercase font-semibold">
                  {t('Proje Geliri', 'Project Yield')}
                </div>
                <div className="font-extrabold text-sm text-[#0ECB81]">
                  +{formatMoney(earningsBreakdown.projectsDailyTry, state.currency, state.usdTryRate, true)}
                </div>
              </div>
              <div className="rounded-xl bg-black/45 border border-white/15 px-3 py-2 backdrop-blur-sm">
                <div className="font-sans text-[10px] text-slate-400 uppercase font-semibold">
                  {t('Seri', 'Streak')}
                </div>
                <div className="font-extrabold text-sm text-orange-400">
                  {state.dailyStreak} {t('Gün', 'Days')}
                </div>
              </div>
            </div>
          </div>

          {/* 4 Visually Cohesive Arena Pillar Cards */}
          <VisualBannerNav<ArenaPillar>
            activeId={activePillarObj.id}
            onSelect={(pillarId) => {
              const target = ARENA_PILLARS.find((p) => p.id === pillarId);
              if (target && !target.tabs.some((tab) => tab.id === subTab)) {
                setSubTab(target.tabs[0].id);
              }
            }}
            compact
            columnsClass="grid-cols-2 lg:grid-cols-4"
            items={
              ARENA_PILLARS.map((p) => ({
                id: p.id,
                titleTr: p.titleTr,
                titleEn: p.titleEn,
                subtitleTr: p.subtitleTr,
                subtitleEn: p.subtitleEn,
                badge: p.badge,
                image: p.image,
                icon: p.icon,
              })) satisfies VisualBannerItem<ArenaPillar>[]
            }
          />

          {/* Contextual Sub-Tab Strip (Only shown when active pillar has 2+ sub-modes) */}
          {activePillarObj.tabs.length > 1 && (
            <div className="flex items-center gap-2 pt-1 border-t border-white/10 overflow-x-auto no-scrollbar">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0 mr-1">
                {t('Bölümler', 'Modes')}:
              </span>
              {activePillarObj.tabs.map((tab) => {
                const TabIcon = tab.icon;
                const active = subTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSubTab(tab.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'gold-gradient text-[#0B0E11] shadow-sm'
                        : 'bg-white/8 hover:bg-white/15 border border-white/10 text-slate-200'
                    }`}
                  >
                    <TabIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>{t(tab.labelTr, tab.labelEn)}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* TAB 1: ARENA KOMUTA (Animated SVG Prize Wheel + CEO Decision Events + 10-Tier Season Pass + Missions) */}
      {subTab === 'missions' && (
        <div className="space-y-5">
          {/* Row 1: Interactive 8-Slice SVG Şans Çarkı (5 Cols) + CEO Karar Masası (7 Cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Animated SVG Prize Wheel */}
            <div className="lg:col-span-5 bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-[#FCD535] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    BROKER ŞANS ÇARKI
                  </div>
                  <div className="font-display font-bold text-lg text-white mt-0.5">
                    500.000 ₺&apos;ye Kadar Anında Ödül
                  </div>
                </div>
                <span className="text-[11px] font-mono text-[#848E9C]">8 Dilim</span>
              </div>

              {/* Rotating Wheel Stage */}
              <div className="relative flex items-center justify-center py-2">
                {/* Top Pointer Pin */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20">
                  <div className="w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[18px] border-t-[#FCD535] drop-shadow-md" />
                </div>

                <div className="w-56 h-56 sm:w-60 sm:h-60 relative">
                  <svg
                    viewBox="0 0 200 200"
                    className="w-full h-full drop-shadow-xl"
                    style={{
                      transform: `rotate(${wheelAngle}deg)`,
                      transition: spinning
                        ? 'transform 4.2s cubic-bezier(0.14, 0.85, 0.22, 1)'
                        : 'none',
                    }}
                  >
                    <circle cx="100" cy="100" r="97" fill="#0B0E11" stroke="#FCD535" strokeWidth="3" />
                    {wheelWedges.map((w, i) => (
                      <g key={i}>
                        <path d={w.d} fill={w.color} stroke="#0B0E11" strokeWidth="1.5" />
                        <text
                          x={w.tx}
                          y={w.ty}
                          fill={w.textColor}
                          fontSize="9.5"
                          fontWeight="800"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          transform={`rotate(${w.rotateText}, ${w.tx}, ${w.ty})`}
                        >
                          {w.label}
                        </text>
                      </g>
                    ))}
                    <circle cx="100" cy="100" r="20" fill="#0B0E11" stroke="#FCD535" strokeWidth="3" />
                    <text
                      x="100"
                      y="101"
                      fill="#FCD535"
                      fontSize="9"
                      fontWeight="900"
                      textAnchor="middle"
                      dominantBaseline="middle"
                    >
                      BA
                    </text>
                  </svg>
                </div>
              </div>

              {lastWheelWin && (
                <div className="p-2.5 rounded-xl bg-[#0ECB81]/15 border border-[#0ECB81]/40 text-center text-xs font-bold text-[#0ECB81]">
                  Kazanılan Ödül: {lastWheelWin}
                </div>
              )}

              <button
                type="button"
                onClick={handleSpinWheel}
                disabled={!canSpinWheel || spinning}
                className={`w-full py-3 rounded-xl font-extrabold text-xs sm:text-sm transition-all cursor-pointer disabled:cursor-default ${
                  canSpinWheel && !spinning
                    ? 'gold-gradient text-[#0B0E11] hover:brightness-105'
                    : 'bg-[#1E2329] border border-[#2B3139] text-[#848E9C]'
                }`}
              >
                {spinning
                  ? 'Çark Dönüyor...'
                  : canSpinWheel
                  ? 'Şans Çarkını Çevir (Ücretsiz)'
                  : 'Çark Dinlenmede (Kısa Süre Sonra Hazır)'}
              </button>
            </div>

            {/* CEO Strategic Decision Events Desk */}
            <div className="lg:col-span-7 bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-[#38BDF8]/15 border border-[#38BDF8]/40 text-[#38BDF8] text-[11px] font-bold">
                      {activeEvent.category}
                    </span>
                    <span className="text-xs font-bold text-[#FCD535] inline-flex items-center gap-1">
                      <Briefcase className="w-3.5 h-3.5" />
                      CEO KARAR MASASI
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={nextCeoEvent}
                    className="text-xs font-semibold text-[#848E9C] hover:text-white inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Başka Olay Çek
                  </button>
                </div>

                <div>
                  <h3 className="font-display font-extrabold text-lg sm:text-xl text-white">
                    {activeEvent.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#B7BDC6] mt-1 leading-relaxed">
                    {activeEvent.summary}
                  </p>
                </div>

                {/* 3 Executive Decision Choices */}
                <div className="space-y-2.5 pt-1">
                  {activeEvent.choices.map((ch) => {
                    const riskStyle =
                      ch.riskTag === 'Düşük Risk'
                        ? 'text-[#0ECB81] bg-[#0ECB81]/12 border-[#0ECB81]/35'
                        : ch.riskTag === 'Orta Risk'
                        ? 'text-[#FCD535] bg-[#FCD535]/12 border-[#FCD535]/35'
                        : 'text-[#F6465D] bg-[#F6465D]/12 border-[#F6465D]/35';

                    return (
                      <button
                        key={ch.id}
                        type="button"
                        disabled={Boolean(eventResult)}
                        onClick={() => handleChooseCeoEvent(ch)}
                        className="w-full p-3.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] hover:border-[#FCD535]/60 text-left transition-all cursor-pointer disabled:opacity-60 disabled:cursor-default flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-xs sm:text-sm text-white">
                              {ch.label}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded border text-[10px] font-bold ${riskStyle}`}
                            >
                              {ch.riskTag} · %{ch.winChancePct} Başarı
                            </span>
                          </div>
                          <div className="text-[11px] font-mono text-[#848E9C] mt-1 tabular-nums">
                            Potansiyel: +
                            {formatMoney(ch.cashMinTry, state.currency, state.usdTryRate, true)} –{' '}
                            {formatMoney(ch.cashMaxTry, state.currency, state.usdTryRate, true)} · +
                            {ch.xpDelta} XP · +{ch.creditDelta} Kredi Notu
                          </div>
                        </div>
                        <span className="text-xs font-bold text-[#FCD535] shrink-0">
                          Kararı Onayla →
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Outcome Feedback */}
              {eventResult ? (
                <div
                  className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    eventResult.won
                      ? 'bg-[#0ECB81]/12 border-[#0ECB81]/45'
                      : 'bg-[#F6465D]/12 border-[#F6465D]/40'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-white flex items-center gap-1.5">
                      {eventResult.won ? (
                        <CheckCircle2 className="w-4 h-4 text-[#0ECB81]" />
                      ) : (
                        <ShieldAlert className="w-4 h-4 text-[#F6465D]" />
                      )}
                      {eventResult.choiceLabel}
                    </div>
                    <p className="text-xs text-[#EAECEF]">{eventResult.note}</p>
                    <div className="text-[11px] font-mono font-bold tabular-nums flex flex-wrap gap-3 pt-0.5">
                      <span
                        className={
                          eventResult.cashDeltaTry >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                        }
                      >
                        {eventResult.cashDeltaTry >= 0 ? '+' : ''}
                        {formatMoney(
                          eventResult.cashDeltaTry,
                          state.currency,
                          state.usdTryRate,
                          true
                        )}
                      </span>
                      <span className="text-[#FCD535]">+{eventResult.xpDelta} XP</span>
                      <span className="text-[#38BDF8]">
                        Kredi Notu {eventResult.creditDelta >= 0 ? '+' : ''}
                        {eventResult.creditDelta}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={nextCeoEvent}
                    className="px-4 py-2 rounded-xl gold-gradient text-[#0B0E11] font-bold text-xs whitespace-nowrap cursor-pointer shrink-0"
                  >
                    Yeni Olay Getir
                  </button>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-[#0B0E11]/70 border border-[#2B3139] text-[11px] text-[#848E9C] flex items-center justify-between">
                  <span>Her CEO kararı kasanı, XP puanını ve banka kredi notunu anlık etkiler.</span>
                  <span className="font-mono text-[#FCD535] shrink-0">
                    Kredi Notu: {state.creditScore}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Row 2: 10-Tier Broker Sezon Pass Track */}
          <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                  <Crown className="w-4 h-4 text-[#FCD535]" />
                  Broker Sezon Pass (10 Seviye Ödül Yolu)
                </h3>
                <p className="text-xs text-[#848E9C]">
                  İşlem, ihale, düello ve akademiden XP topla; her kademede dev hazine ödülünü aç.
                </p>
              </div>
              <div className="text-xs font-mono tabular-nums text-[#FCD535] font-bold">
                Mevcut XP: {state.xp.toLocaleString('tr-TR')} · {state.claimedPassLevels.length}/10
                Alındı
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              {SEASON_PASS_MILESTONES.map((ms) => {
                const unlocked = state.xp >= ms.xpRequired;
                const claimed = state.claimedPassLevels.includes(ms.level);
                return (
                  <div
                    key={ms.level}
                    className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2.5 ${
                      claimed
                        ? 'bg-[#0ECB81]/8 border-[#0ECB81]/35'
                        : unlocked
                        ? 'bg-[#FCD535]/10 border-[#FCD535]/60'
                        : 'bg-[#0B0E11] border-[#2B3139]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-extrabold ${
                            unlocked
                              ? 'gold-gradient text-[#0B0E11]'
                              : 'bg-[#1E2329] text-[#848E9C]'
                          }`}
                        >
                          {ms.badgeText}
                        </span>
                        <span className="text-[10px] font-mono text-[#848E9C] tabular-nums">
                          {ms.xpRequired.toLocaleString('tr-TR')} XP
                        </span>
                      </div>
                      <div className="text-xs font-bold text-white mt-2 line-clamp-1">
                        {ms.title}
                      </div>
                      <div className="text-xs font-mono font-bold text-[#0ECB81] tabular-nums mt-1">
                        +{formatMoney(ms.cashRewardTry, state.currency, state.usdTryRate, true)}
                      </div>
                      <div className="text-[10px] font-mono text-[#FCD535]">+{ms.xpBonus} XP</div>
                    </div>

                    <button
                      type="button"
                      disabled={!unlocked || claimed}
                      onClick={() =>
                        claimSeasonPassReward(ms.level, ms.cashRewardTry, ms.xpBonus, ms.title)
                      }
                      className={`w-full py-2 rounded-lg text-[11px] font-bold transition-all cursor-pointer disabled:cursor-default ${
                        claimed
                          ? 'bg-[#0ECB81]/15 text-[#0ECB81]'
                          : unlocked
                          ? 'gold-gradient text-[#0B0E11]'
                          : 'bg-[#1E2329] text-[#5E6673]'
                      }`}
                    >
                      {claimed ? 'Alındı ✓' : unlocked ? 'Ödülü Al' : 'Kilitli'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Row 3: Quick Streak + Grant Cards & Active Missions */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-3">
                <div className="text-xs font-bold text-[#F97316] flex items-center gap-1.5">
                  <Flame className="w-4 h-4" />
                  Günlük Giriş Serisi
                </div>
                <div className="font-mono font-extrabold text-2xl text-white tabular-nums">
                  {state.dailyStreak}. Gün
                </div>
                <p className="text-xs text-[#848E9C]">
                  Her gün seri ödülünü topla, artan nakit ve XP bonusu kazan.
                </p>
                <button
                  type="button"
                  onClick={claimDailyCheckIn}
                  disabled={!canCheckIn}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer disabled:cursor-default ${
                    canCheckIn
                      ? 'gold-gradient text-[#0B0E11]'
                      : 'bg-[#1E2329] border border-[#2B3139] text-[#848E9C]'
                  }`}
                >
                  {canCheckIn ? 'Günlük Seri Ödülünü Al' : 'Seri Ödülü Alındı (12s Bekleme)'}
                </button>
              </div>

              <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-3">
                <div className="text-xs font-bold text-[#38BDF8] flex items-center gap-1.5">
                  <Gift className="w-4 h-4" />
                  Günlük Pasif Gelir & Sermaye Hibesi
                </div>
                <div className="font-mono font-extrabold text-2xl text-[#0ECB81] tabular-nums">
                  +{formatMoney(dailyPassiveIncomeTry, state.currency, state.usdTryRate, true)}/gün
                </div>
                <p className="text-xs text-[#848E9C]">
                  Kasan düşük kaldığında ücretsiz demo sermaye takviyesi talep edebilirsin.
                </p>
                <button
                  type="button"
                  onClick={claimFreeGrant}
                  className="w-full py-2.5 rounded-xl bg-[#1E2329] border border-[#FCD535]/40 hover:border-[#FCD535] text-[#FCD535] font-bold text-xs transition-colors cursor-pointer"
                >
                  Ücretsiz Sermaye Takviyesi Al
                </button>
              </div>
            </div>

            <div className="lg:col-span-8 bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-[#FCD535]" />
                    Aktif Arena Görevleri
                  </h3>
                  <p className="text-xs text-[#848E9C]">
                    Hedefleri tamamla, nakit ve XP ödüllerini hemen topla
                  </p>
                </div>
                <span className="text-xs font-mono text-[#FCD535] tabular-nums">
                  {state.claimedMissionIds.length}/{missions.length} Tamamlandı
                </span>
              </div>

              <div className="space-y-2.5">
                {missions.map((m) => {
                  const claimed = state.claimedMissionIds.includes(m.id);
                  const pct = Math.min(100, Math.round((m.current / m.target) * 100));
                  const done = m.current >= m.target;

                  return (
                    <div
                      key={m.id}
                      className="p-3.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-white">{m.title}</span>
                          <span className="text-[11px] font-mono text-[#0ECB81] tabular-nums">
                            +{formatMoney(m.rewardTry, state.currency, state.usdTryRate, true)} · +
                            {m.rewardXp} XP
                          </span>
                        </div>
                        <p className="text-xs text-[#848E9C] mt-0.5">{m.desc}</p>
                        <div className="mt-2 flex items-center gap-2.5">
                          <div className="flex-1 h-1.5 bg-[#1E2329] rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: done ? '#0ECB81' : '#FCD535',
                              }}
                            />
                          </div>
                          <span className="text-[11px] font-mono text-[#848E9C] tabular-nums">
                            %{pct}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={!done || claimed}
                        onClick={() => claimDailyMission(m.id, m.title, m.rewardTry, m.rewardXp)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-default ${
                          claimed
                            ? 'bg-[#0ECB81]/15 text-[#0ECB81] border border-[#0ECB81]/30'
                            : done
                            ? 'gold-gradient text-[#0B0E11]'
                            : 'bg-[#1E2329] border border-[#2B3139] text-[#5E6673]'
                        }`}
                      >
                        {claimed ? (
                          <span className="inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Alındı
                          </span>
                        ) : done ? (
                          'Ödülü Al'
                        ) : (
                          'Devam Ediyor'
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LIVE ONLINE AUCTION HALL */}
      {subTab === 'auctions' && <LiveAuctionArena engine={engine} />}

      {/* TAB 3: 1v1 LIVE BROKER DUEL & CHAMPIONS LEAGUE */}
      {subTab === 'duels' && <BrokerDuelArena engine={engine} />}

      {/* TAB 4: REAL-ESTATE CONSTRUCTION & ACQUIRED PROJECTS */}
      {subTab === 'projects' && (
        <div className="space-y-5">
          {/* Owned Projects Portfolio (Auction Wins + Under-Construction Developments) */}
          <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#0ECB81]" />
                  Holding Proje & İhale Portföyün
                </h3>
                <p className="text-xs text-[#848E9C]">
                  {activeProjectsCount} aktif gelir üreten varlık · {buildingProjectsCount} inşaat
                  aşamasında proje
                </p>
              </div>
              <div className="text-right font-mono tabular-nums">
                <div className="text-[10px] uppercase text-[#848E9C]">Toplam Proje Geliri</div>
                <div className="text-sm font-extrabold text-[#0ECB81]">
                  +{formatMoney(earningsBreakdown.projectsDailyTry, state.currency, state.usdTryRate, true)}
                  /gün
                </div>
              </div>
            </div>

            {state.ownedProjects.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#0B0E11] border border-dashed border-[#2B3139] text-center text-xs text-[#848E9C]">
                Henüz ihale veya inşaat projen yok. Aşağıdan yeni bir gayrimenkul/enerji projesi
                başlatabilir veya Canlı İhale salonundan hazır varlık kazanabilirsin.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {state.ownedProjects.map((proj) => {
                  const progressPct =
                    proj.status === 'active' || proj.buildDaysTotal <= 0
                      ? 100
                      : Math.round(
                          ((proj.buildDaysTotal - proj.daysRemaining) / proj.buildDaysTotal) * 100
                        );
                  return (
                    <div
                      key={proj.id}
                      className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B3139] space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{proj.name}</div>
                          <div className="text-[11px] text-[#848E9C] flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-[#38BDF8]" />
                            {proj.location} · {proj.category}
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                            proj.status === 'active'
                              ? 'bg-[#0ECB81]/15 text-[#0ECB81]'
                              : 'bg-[#FCD535]/15 text-[#FCD535]'
                          }`}
                        >
                          {proj.status === 'active' ? 'Aktif' : `İnşaat (${proj.daysRemaining}G)`}
                        </span>
                      </div>

                      <div className="h-1.5 rounded-full bg-[#1E2329] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${Math.max(8, progressPct)}%`,
                            backgroundColor: proj.status === 'active' ? '#0ECB81' : '#FCD535',
                          }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-xs font-mono tabular-nums pt-0.5">
                        <span className="text-[#848E9C]">
                          {proj.source === 'auction' ? 'İhale Varlığı' : 'İnşaat Projesi'}
                        </span>
                        <span className="font-bold text-[#0ECB81]">
                          +{formatMoney(proj.dailyYieldTry, state.currency, state.usdTryRate, true)}
                          /gün
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 6 New Real-Estate & Infrastructure Projects Catalog */}
          <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                  <Hammer className="w-4 h-4 text-[#FCD535]" />
                  Yeni İnşaat & Altyapı Yatırım Projeleri
                </h3>
                <p className="text-xs text-[#848E9C]">
                  Projeler belirtilen oyun günü sonunda otomatik tamamlanır ve ömür boyu pasif gelir
                  üretir.
                </p>
              </div>
              <span className="text-xs font-mono text-[#EAECEF] tabular-nums">
                Kasa: {formatMoney(state.cashTry, state.currency, state.usdTryRate, true)}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {REAL_ESTATE_PROJECTS.map((tpl) => {
                const canAfford = state.cashTry >= tpl.costTry;
                const roiDays = Math.ceil(tpl.costTry / tpl.dailyYieldTry);
                const projectPhotoMap: Record<string, string> = {
                  proj_rezidans: APP_IMAGES.companyMall,
                  proj_lojistik: APP_IMAGES.industryComplex,
                  proj_ges: APP_IMAGES.companyEnergy,
                  proj_datacenter: APP_IMAGES.miningDatacenter,
                  proj_marina: APP_IMAGES.superyacht,
                  proj_plaza: APP_IMAGES.holdingTower,
                };
                const coverImg = projectPhotoMap[tpl.id] ?? APP_IMAGES.holdingTower;
                return (
                  <div
                    key={tpl.id}
                    className="rounded-2xl bg-[#0B0E11] border border-[#2B3139] hover:border-[#FCD535]/50 transition-all overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      {/* Architectural Project Cover Photo */}
                      <div className="media-hero-dark relative h-32 w-full overflow-hidden">
                        <img
                          src={coverImg}
                          alt={tpl.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <div className="hero-scrim absolute inset-0 bg-gradient-to-t from-[#0B0E11] via-[#0B0E11]/45 to-transparent" />
                        <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2 text-[10px]">
                          <span
                            className="font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#0B0E11]/80 backdrop-blur-sm"
                            style={{ color: tpl.accent }}
                          >
                            {tpl.category}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono font-bold text-[#FCD535] px-2 py-0.5 rounded bg-[#0B0E11]/80 backdrop-blur-sm">
                            <Clock className="w-3 h-3" />
                            {tpl.buildDays}G İnşaat
                          </span>
                        </div>
                        <div className="absolute bottom-2 left-3 right-3">
                          <h4 className="font-display font-bold text-sm sm:text-base text-white leading-tight truncate">
                            {tpl.name}
                          </h4>
                          <div className="text-[11px] text-[#EAECEF]/85 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-[#38BDF8] shrink-0" />
                            <span className="truncate">{tpl.location}</span>
                          </div>
                        </div>
                      </div>

                      <p className="px-4 pt-3 text-xs text-[#B7BDC6] leading-relaxed">
                        {tpl.description}
                      </p>
                    </div>

                    <div className="p-4 space-y-3 mt-2 border-t border-[#2B3139]">
                      <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums">
                        <div>
                          <div className="text-[10px] text-[#848E9C]">Yatırım Maliyeti</div>
                          <div className="font-bold text-white">
                            {formatMoney(tpl.costTry, state.currency, state.usdTryRate, true)}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] text-[#848E9C]">Günlük Getiri</div>
                          <div className="font-bold text-[#0ECB81]">
                            +{formatMoney(tpl.dailyYieldTry, state.currency, state.usdTryRate, true)}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[10px] font-mono text-[#848E9C]">
                        <span>Amortisman: ~{roiDays} gün</span>
                        <span className="text-[#FCD535]">+{tpl.xpReward} XP · +10 Kredi</span>
                      </div>

                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => startRealEstateProject(tpl.id)}
                        className={`w-full py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                          canAfford
                            ? 'gold-gradient text-[#0B0E11] hover:brightness-105'
                            : 'bg-[#1E2329] border border-[#2B3139] text-[#848E9C]'
                        }`}
                      >
                        {canAfford ? 'Proje Temelini At' : 'Yetersiz Kasa'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* New Tycoon Diversifications: Global Cities Megaprojects & VC Startup Incubator */}
      {subTab === 'globalCities' && (
        <TycoonGlobalExpansionView engine={engine} mode="globalCities" />
      )}
      {subTab === 'vc' && <TycoonGlobalExpansionView engine={engine} mode="vc" />}

      {/* Competitive Broker League */}
      {subTab === 'league' && <BrokerLeagueView engine={engine} />}

      {/* Legacy & Companion Sub-Views */}
      {subTab === 'holding' && <HoldingOperationsView engine={engine} />}
      {subTab === 'banking' && <BankingVaultView engine={engine} />}
      {subTab === 'empire' && <EmpireView engine={engine} />}
      {subTab === 'badges' && <AchievementsView engine={engine} />}
    </div>
  );
};
