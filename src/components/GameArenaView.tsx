import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Briefcase,
  Building2,
  CandlestickChart,
  CheckCircle2,
  Clock,
  Crown,
  Flame,
  Gamepad2,
  Gavel,
  Gift,
  Globe2,
  Grid,
  Hammer,
  MapPin,
  Palette,
  Play,
  RefreshCw,
  Rocket,
  ShieldAlert,
  Skull,
  SlidersHorizontal,
  Sparkles,
  Star,
  Swords,
  Target,
  TrendingUp,
  Trophy,
  Zap,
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
import { MarketCrashGame, PriceBlitzGame } from './ArenaMiniGames';
import { BankingVaultView } from './BankingVaultView';
import { BrokerDuelArena } from './BrokerDuelArena';
import { BrokerLeagueView } from './BrokerLeagueView';
import { ArenaDifficulty, CandleBlitzMiniGame } from './CandleBlitzMiniGame';
import { EmpireView } from './EmpireView';
import { HoldingOperationsView } from './HoldingOperationsView';
import { LiquidityRushCanvasGame } from './LiquidityRushCanvasGame';
import { LiveAuctionArena } from './LiveAuctionArena';
import { RankEmblem } from './RankEmblem';
import { SkillTreePrestigeView } from './SkillTreePrestigeView';
import { SyndicateWarsView } from './SyndicateWarsView';
import { TycoonGlobalExpansionView } from './TycoonGlobalExpansionView';
import { VaultMinesGame } from './VaultMinesGame';
import { WhaleBossRaidGame } from './WhaleBossRaidGame';

export type GameSubTab =
  | 'candleBlitz'
  | 'rush'
  | 'syndicate'
  | 'boss'
  | 'mines'
  | 'skills'
  | 'blitz'
  | 'crash'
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

type ArenaThemeId = 'gold' | 'emerald' | 'sapphire' | 'crimson';

interface ArenaCustomization {
  theme: ArenaThemeId;
  difficulty: ArenaDifficulty;
  title: string;
  compactCards: boolean;
  favorites: GameSubTab[];
}

const ARENA_THEMES: Record<
  ArenaThemeId,
  { nameTr: string; nameEn: string; accent: string; softBg: string }
> = {
  gold: { nameTr: 'Altın Obsidyen', nameEn: 'Obsidian Gold', accent: '#FCD535', softBg: 'rgba(252,213,53,0.14)' },
  emerald: { nameTr: 'Zümrüt Terminal', nameEn: 'Emerald Desk', accent: '#0ECB81', softBg: 'rgba(14,203,129,0.14)' },
  sapphire: { nameTr: 'Kraliyet Safir', nameEn: 'Royal Sapphire', accent: '#38BDF8', softBg: 'rgba(56,189,248,0.14)' },
  crimson: { nameTr: 'Kızıl Boğa', nameEn: 'Crimson Bull', accent: '#F6465D', softBg: 'rgba(246,70,93,0.14)' },
};

const ARENA_TITLES = [
  'Piyasa Gladyatörü',
  'Balina Avcısı',
  'Kaldıraç Ustası',
  'Algoritma Kralı',
  'Borsa Efsanesi',
];

const ARENA_CUSTOM_KEY = 'broker_arena_custom_v1';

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
    availableSkillPoints,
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
  const [customizerOpen, setCustomizerOpen] = useState<boolean>(false);
  const [arenaCustom, setArenaCustom] = useState<ArenaCustomization>(() => {
    try {
      const raw = localStorage.getItem(ARENA_CUSTOM_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ArenaCustomization>;
        return {
          theme: parsed.theme && parsed.theme in ARENA_THEMES ? parsed.theme : 'gold',
          difficulty:
            parsed.difficulty === 'rookie' || parsed.difficulty === 'pro' || parsed.difficulty === 'whale'
              ? parsed.difficulty
              : 'pro',
          title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title : ARENA_TITLES[0],
          compactCards: Boolean(parsed.compactCards),
          favorites: Array.isArray(parsed.favorites) ? parsed.favorites : ['candleBlitz', 'rush', 'boss'],
        };
      }
    } catch {
      // ignore storage failure
    }
    return {
      theme: 'gold',
      difficulty: 'pro',
      title: ARENA_TITLES[0],
      compactCards: false,
      favorites: ['candleBlitz', 'rush', 'boss'],
    };
  });

  const updateArenaCustom = (patch: Partial<ArenaCustomization>) => {
    setArenaCustom((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(ARENA_CUSTOM_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota
      }
      return next;
    });
  };

  const toggleFavoriteGame = (id: GameSubTab) => {
    const exists = arenaCustom.favorites.includes(id);
    const nextFavs = exists
      ? arenaCustom.favorites.filter((f) => f !== id)
      : [id, ...arenaCustom.favorites];
    updateArenaCustom({ favorites: nextFavs });
  };

  const themeCfg = ARENA_THEMES[arenaCustom.theme];

  const totalCityLevels = Object.values(state.globalCityAssets ?? {}).reduce((a, b) => a + b, 0);
  const vcDealsCount = (state.vcInvestments ?? []).length;
  const defeatedBossCount = (state.defeatedBossIds ?? []).length;
  const prestigeLevel = state.prestigeLevel ?? 0;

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
      titleTr: 'Boss Savaşı, Kasa Avı & Arena',
      titleEn: 'Boss Raid, Vault Mines & Arena',
      subtitleTr: 'Kart Boss, 5×5 Kasa, Blitz 1.90x, Crash 12x',
      subtitleEn: 'Card Boss, 5×5 Mines, Blitz 1.90x, Crash 12x',
      badge:
        defeatedBossCount > 0
          ? `${defeatedBossCount}/5 Boss`
          : claimablePassCount > 0
          ? `${claimablePassCount} ${t('Ödül', 'Ready')}`
          : `${state.arenaWins}W/${state.arenaLosses}L`,
      image: APP_IMAGES.duelArena,
      icon: Gamepad2,
      tabs: [
        { id: 'candleBlitz', labelTr: '30sn Mum Düellosu', labelEn: '30s Candle Blitz', icon: CandlestickChart },
        { id: 'rush', labelTr: 'Likidite Akını (60FPS)', labelEn: 'Liquidity Rush (60FPS)', icon: Gamepad2 },
        { id: 'boss', labelTr: `Balina Boss (${defeatedBossCount}/5)`, labelEn: `Whale Boss (${defeatedBossCount}/5)`, icon: Skull },
        { id: 'mines', labelTr: '5×5 Kasa Avı', labelEn: '5×5 Vault Mines', icon: Grid },
        { id: 'blitz', labelTr: 'Fiyat Blitz (1.90x)', labelEn: 'Price Blitz (1.90x)', icon: Zap },
        { id: 'crash', labelTr: 'Borsa Crash (12x)', labelEn: 'Market Crash (12x)', icon: Rocket },
        { id: 'duels', labelTr: '1v1 Canlı Düello', labelEn: '1v1 Live Duel', icon: Swords },
        { id: 'missions', labelTr: 'Şans Çarkı & CEO', labelEn: 'Prize Wheel & CEO', icon: Target },
        { id: 'auctions', labelTr: 'Lüks İhale', labelEn: 'Live Auction', icon: Gavel },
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
      titleTr: 'Sendika Savaşları & Lig',
      titleEn: 'Syndicate Wars & League',
      subtitleTr: '4 Finans Sendikası, Şampiyona & Galeri',
      subtitleEn: '4 Syndicates, Championship & Vault',
      badge: '4 SENDİKA',
      image: APP_IMAGES.syndicateWarRoom,
      icon: Trophy,
      tabs: [
        { id: 'syndicate', labelTr: 'Sendika Savaşları & Lüks Galeri', labelEn: 'Syndicate Wars & Showroom', icon: Swords },
        { id: 'league', labelTr: 'Sezon Sıralaması (Top 50)', labelEn: 'Season Leaderboard', icon: Trophy },
      ],
    },
    {
      id: 'empire',
      titleTr: 'Yetenek Ağacı, Prestij & İmparatorluk',
      titleEn: 'Skill Tree, Prestige & Empire',
      subtitleTr: '16 Kalıcı Yetenek, Prestij & 21 Rozet',
      subtitleEn: '16 Permanent Skills, Prestige & Badges',
      badge:
        availableSkillPoints > 0
          ? `${availableSkillPoints} SP ${t('Hazır', 'Ready')}`
          : claimableBadgesCount > 0
          ? `${claimableBadgesCount} ${t('Yeni', 'New')}`
          : `${t('Prestij', 'Prestige')} ${prestigeLevel}`,
      image: APP_IMAGES.superyacht,
      icon: Crown,
      tabs: [
        { id: 'skills', labelTr: `Yetenek Ağacı & Prestij (${availableSkillPoints} SP)`, labelEn: `Skill Tree & Prestige (${availableSkillPoints} SP)`, icon: Crown },
        { id: 'empire', labelTr: 'Lüks Koleksiyon & Şirketler', labelEn: 'Luxury Collection & Firms', icon: Building2 },
        { id: 'badges', labelTr: `Rozet & Başarımlar (${state.claimedBadges.length})`, labelEn: `Career Badges (${state.claimedBadges.length})`, icon: Award },
      ],
    },
  ];

  const activePillarObj =
    ARENA_PILLARS.find((p) => p.tabs.some((tab) => tab.id === subTab)) ?? ARENA_PILLARS[0];

  const ALL_QUICK_GAME_CARDS: {
    id: GameSubTab;
    pillar: ArenaPillar;
    title: string;
    tag: string;
    desc: string;
    image: string;
    icon: React.ComponentType<{ className?: string }>;
    accent: string;
  }[] = [
    {
      id: 'candleBlitz',
      pillar: 'arena',
      title: t('30sn Mum Düellosu', '30s Candle Blitz'),
      tag: '4x KOMBO',
      desc: t('Hızlı mum tahmini & rekor yarışı', 'Rapid candle streak challenge'),
      image: APP_IMAGES.quantDesk,
      icon: CandlestickChart,
      accent: themeCfg.accent,
    },
    {
      id: 'rush',
      pillar: 'arena',
      title: t('Likidite Akını', 'Liquidity Rush'),
      tag: '60FPS',
      desc: t('Canlı jet aksiyon oyunu', 'Playable 60fps jet run'),
      image: APP_IMAGES.whaleRadar,
      icon: Gamepad2,
      accent: '#FCD535',
    },
    {
      id: 'boss',
      pillar: 'arena',
      title: t('Balina Boss Savaşı', 'Whale Boss Raid'),
      tag: `${defeatedBossCount}/5 BOSS`,
      desc: t('Taktiksel kart düellosu', 'Tactical card combat'),
      image: APP_IMAGES.bossMoby,
      icon: Skull,
      accent: '#F472B6',
    },
    {
      id: 'mines',
      pillar: 'arena',
      title: t('5×5 Kasa Avı', '5×5 Vault Mines'),
      tag: t('ÇARPAN', 'MULT'),
      desc: t('Tuzaktan kaç, kârı katla', 'Dodge traps, cash out'),
      image: APP_IMAGES.bankVault,
      icon: Grid,
      accent: '#10B981',
    },
    {
      id: 'blitz',
      pillar: 'arena',
      title: t('Fiyat Blitz', 'Price Blitz'),
      tag: '1.90x',
      desc: t('Canlı yön tahmini', 'Live direction call'),
      image: APP_IMAGES.marketScannerWall,
      icon: Zap,
      accent: '#F59E0B',
    },
    {
      id: 'crash',
      pillar: 'arena',
      title: t('Borsa Crash', 'Market Crash'),
      tag: '12x MAX',
      desc: t('Çökmeden kâr al', 'Cash out in time'),
      image: APP_IMAGES.bossHft,
      icon: Rocket,
      accent: '#0ECB81',
    },
    {
      id: 'duels',
      pillar: 'arena',
      title: t('1v1 Düello', '1v1 Duel'),
      tag: `${state.arenaWins}W/${state.arenaLosses}L`,
      desc: t('Rakiplerle kapış', 'Battle rivals'),
      image: APP_IMAGES.duelArena,
      icon: Swords,
      accent: '#38BDF8',
    },
    {
      id: 'missions',
      pillar: 'arena',
      title: t('Çark & CEO', 'Wheel & CEO'),
      tag: canSpinWheel ? t('HAZIR', 'READY') : `${claimablePassCount} ${t('ÖDÜL', 'WAIT')}`,
      desc: t('500K ₺ ödül çarkı', '500K prize wheel'),
      image: APP_IMAGES.vipCard,
      icon: Sparkles,
      accent: '#FB7185',
    },
    {
      id: 'auctions',
      pillar: 'arena',
      title: t('Lüks İhale', 'Live Auctions'),
      tag: t('CANLI', 'LIVE'),
      desc: t('Nadir varlık açık artırması', 'Rare asset bidding'),
      image: APP_IMAGES.auctionHall,
      icon: Gavel,
      accent: '#E879F9',
    },
    {
      id: 'globalCities',
      pillar: 'tycoon',
      title: t('Küresel Şehirler', 'Global Cities'),
      tag: `6 ${t('ŞEHİR', 'CITIES')}`,
      desc: t('İstanbul, Dubai, Londra, NY, Tokyo, Zürih', '6 world financial capitals'),
      image: APP_IMAGES.tycoonSkyline,
      icon: Globe2,
      accent: '#38BDF8',
    },
    {
      id: 'vc',
      pillar: 'tycoon',
      title: t('VC & Startuplar', 'VC & Startups'),
      tag: `${vcDealsCount} ${t('FON', 'DEALS')}`,
      desc: t('Erken aşama unicorn yatırımı', 'Early-stage unicorn equity'),
      image: APP_IMAGES.vcCampus,
      icon: Rocket,
      accent: '#A855F7',
    },
    {
      id: 'projects',
      pillar: 'tycoon',
      title: t('İnşaat Projeleri', 'Mega Builds'),
      tag: `${activeProjectsCount + buildingProjectsCount}`,
      desc: t('Gökdelen & finans merkezi kur', 'Build towers & financial hubs'),
      image: APP_IMAGES.industryComplex,
      icon: Hammer,
      accent: '#F59E0B',
    },
    {
      id: 'syndicate',
      pillar: 'league',
      title: t('Sendika Savaşları', 'Syndicate Wars'),
      tag: '4 SENDİKA',
      desc: t('Lüks galeri & sendika hakimiyeti', 'Syndicate supremacy & vault'),
      image: APP_IMAGES.syndicateWarRoom,
      icon: Swords,
      accent: '#F6465D',
    },
    {
      id: 'league',
      pillar: 'league',
      title: t('Sezon Ligi', 'Season League'),
      tag: 'TOP 50',
      desc: t('Küresel liderlik tablosu', 'Global leaderboard'),
      image: APP_IMAGES.leagueTrophy,
      icon: Trophy,
      accent: '#FCD535',
    },
    {
      id: 'skills',
      pillar: 'empire',
      title: t('Yetenek & Prestij', 'Skills & Prestige'),
      tag: availableSkillPoints > 0 ? `${availableSkillPoints} SP` : `P${prestigeLevel}`,
      desc: t('16 kalıcı RPG gücü', '16 permanent upgrades'),
      image: APP_IMAGES.profileCover,
      icon: Crown,
      accent: '#A855F7',
    },
    {
      id: 'empire',
      pillar: 'empire',
      title: t('Lüks Koleksiyon', 'Luxury Empire'),
      tag: `${state.ownedLuxury.length}`,
      desc: t('Süperyat, jet & şirketler', 'Yachts, jets & companies'),
      image: APP_IMAGES.luxuryShowroom,
      icon: Building2,
      accent: '#FCD535',
    },
    {
      id: 'badges',
      pillar: 'empire',
      title: t('Rozetler', 'Badges'),
      tag: `${state.claimedBadges.length}/21`,
      desc: t('Kariyer başarımları', 'Career achievements'),
      image: APP_IMAGES.leagueTrophy,
      icon: Award,
      accent: '#0ECB81',
    },
  ];

  const visiblePillarCards = ALL_QUICK_GAME_CARDS.filter((c) => c.pillar === activePillarObj.id).sort(
    (a, b) =>
      Number(arenaCustom.favorites.includes(b.id)) - Number(arenaCustom.favorites.includes(a.id))
  );

  const arenaTotalMatches = state.arenaWins + state.arenaLosses;
  const arenaWinRate =
    arenaTotalMatches > 0 ? Math.round((state.arenaWins / arenaTotalMatches) * 100) : 0;
  const difficultyBadge =
    arenaCustom.difficulty === 'whale'
      ? '2.5x BALİNA'
      : arenaCustom.difficulty === 'pro'
        ? '1.5x PRO'
        : '1.0x ÇAYLAK';

  const handleQuickPlay = () => {
    const fastModes: GameSubTab[] = ['candleBlitz', 'rush', 'boss', 'mines', 'crash', 'blitz'];
    const nextMode = fastModes[(fastModes.indexOf(subTab) + 1) % fastModes.length];
    setSubTab(nextMode);
  };

  return (
    <div className="space-y-5 animate-page-enter">
      {/* 1. Cinematic Esports & Tycoon Hero Banner */}
      <section
        className="relative rounded-2xl bg-[#0C111B] border overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.48)]"
        style={{ borderColor: `${themeCfg.accent}45` }}
      >
        <img
          src={activePillarObj.image || APP_IMAGES.duelArena}
          alt={t('Oyun Arenası & Tycoon', 'Game Arena & Tycoon')}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none select-none transition-all duration-500"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `linear-gradient(105deg, rgba(6,9,15,0.96) 0%, rgba(10,15,25,0.86) 58%, rgba(10,15,25,0.55) 100%)`,
          }}
        />
        <div
          className="absolute -right-24 -top-24 w-72 h-72 rounded-full blur-3xl opacity-20 pointer-events-none"
          style={{ backgroundColor: themeCfg.accent }}
        />

        <div className="relative z-10 p-5 sm:p-6 space-y-5">
          {/* Top Hero Header */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="hidden sm:block shrink-0">
                <RankEmblem
                  level={levelInfo.level}
                  accent={themeCfg.accent}
                  secondaryAccent={levelInfo.secondaryAccent}
                  size="md"
                />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className="px-2 py-0.5 rounded-md font-extrabold text-[10.5px] uppercase tracking-wider border"
                    style={{
                      backgroundColor: `${themeCfg.accent}20`,
                      borderColor: `${themeCfg.accent}55`,
                      color: themeCfg.accent,
                    }}
                  >
                    {arenaCustom.title}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-white/[0.06] border border-white/10 font-mono text-[10.5px] font-bold text-white tabular-nums">
                    {difficultyBadge}
                  </span>
                  <span className="font-mono text-[#CBD5E1] font-bold tabular-nums">
                    Lv.{levelInfo.level}
                  </span>
                </div>
                <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight leading-tight truncate">
                  {t('Oyun Arenası & Küresel Tycoon', 'Esports Arena & Global Tycoon')}
                </h1>
              </div>
            </div>

            {/* Hero Action Controls */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleQuickPlay}
                className="h-10 px-4 rounded-xl font-extrabold text-xs text-[#07090D] flex items-center gap-1.5 cursor-pointer hover:brightness-105 shadow-lg whitespace-nowrap transition-all"
                style={{ backgroundColor: themeCfg.accent }}
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{t('Hızlı Oyun Değiştir', 'Quick Switch Game')}</span>
              </button>

              <button
                type="button"
                onClick={() => setCustomizerOpen((o) => !o)}
                className="h-10 px-3.5 rounded-xl border font-extrabold text-xs flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: customizerOpen ? themeCfg.accent : 'rgba(13,20,34,0.9)',
                  borderColor: `${themeCfg.accent}66`,
                  color: customizerOpen ? '#07090D' : themeCfg.accent,
                }}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{t('Arenayı Özelleştir', 'Customize Arena')}</span>
              </button>
            </div>
          </div>

          {/* 4-Card Arena Gladiator Stat Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 font-mono tabular-nums">
            <div className="rounded-xl bg-[#090D16]/85 border border-white/[0.08] px-3.5 py-2.5 flex items-center justify-between">
              <div>
                <div className="font-sans text-[10.5px] text-[#8D98A9]">{t('Düello Karnesi', 'Duel Record')}</div>
                <div className="text-sm sm:text-base font-extrabold text-white mt-0.5">
                  {state.arenaWins}W · {state.arenaLosses}L
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-[#0ECB81]/15 text-[#0ECB81] text-[11px] font-extrabold">
                %{arenaWinRate}
              </span>
            </div>

            <div className="rounded-xl bg-[#090D16]/85 border border-white/[0.08] px-3.5 py-2.5 flex items-center justify-between">
              <div>
                <div className="font-sans text-[10.5px] text-[#8D98A9]">{t('Toplam Tecrübe', 'Total Experience')}</div>
                <div className="text-sm sm:text-base font-extrabold mt-0.5" style={{ color: themeCfg.accent }}>
                  {state.xp.toLocaleString('tr-TR')} XP
                </div>
              </div>
              <Trophy className="w-4 h-4 text-[#FCD535] shrink-0" />
            </div>

            <div className="rounded-xl bg-[#090D16]/85 border border-white/[0.08] px-3.5 py-2.5 flex items-center justify-between">
              <div>
                <div className="font-sans text-[10.5px] text-[#8D98A9]">{t('Balina Bosslar', 'Boss Raids')}</div>
                <div className="text-sm sm:text-base font-extrabold text-[#F472B6] mt-0.5">
                  {defeatedBossCount} / 5 {t('Yenildi', 'Cleared')}
                </div>
              </div>
              <Skull className="w-4 h-4 text-[#F472B6] shrink-0" />
            </div>

            <div className="rounded-xl bg-[#090D16]/85 border border-white/[0.08] px-3.5 py-2.5 flex items-center justify-between">
              <div>
                <div className="font-sans text-[10.5px] text-[#8D98A9]">{t('Aktif Seri & Ödül', 'Streak & Pass')}</div>
                <div className="text-sm sm:text-base font-extrabold text-orange-400 mt-0.5">
                  {state.dailyStreak} {t('Gün', 'd')} · {claimablePassCount > 0 ? `${claimablePassCount} ${t('Hazır', 'Ready')}` : `P${prestigeLevel}`}
                </div>
              </div>
              <Flame className="w-4 h-4 text-orange-400 shrink-0" />
            </div>
          </div>
        </div>

        {/* Expandable Arena Customization Studio */}
        {customizerOpen && (
          <div className="relative z-10 p-4 sm:p-5 bg-[#080C14]/95 border-t border-white/[0.08] grid grid-cols-1 md:grid-cols-3 gap-4 animate-page-enter">
            <div className="space-y-2">
              <div className="text-xs font-extrabold text-white flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5" style={{ color: themeCfg.accent }} />
                {t('Arena Renk Teması', 'Arena Color Theme')}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(Object.keys(ARENA_THEMES) as ArenaThemeId[]).map((tid) => {
                  const cfg = ARENA_THEMES[tid];
                  const active = arenaCustom.theme === tid;
                  return (
                    <button
                      key={tid}
                      type="button"
                      onClick={() => updateArenaCustom({ theme: tid })}
                      className={`px-2.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer transition-all ${
                        active ? 'bg-white/12 text-white' : 'bg-[#0F1522] text-slate-300 hover:bg-white/8'
                      }`}
                      style={{ borderColor: active ? cfg.accent : 'rgba(255,255,255,0.08)' }}
                    >
                      <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: cfg.accent }} />
                      <span className="truncate">{t(cfg.nameTr, cfg.nameEn)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-extrabold text-white flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-orange-400" />
                {t('Zorluk & Ödül Çarpanı', 'Difficulty & Multiplier')}
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {(
                  [
                    { id: 'rookie', tr: 'Çaylak · 1.0x Ödül', en: 'Rookie · 1.0x Reward' },
                    { id: 'pro', tr: 'Pro Trader · 1.5x Ödül', en: 'Pro Trader · 1.5x Reward' },
                    { id: 'whale', tr: 'Kurumsal Balina · 2.5x Ödül', en: 'Whale Desk · 2.5x Reward' },
                  ] as const
                ).map((d) => {
                  const active = arenaCustom.difficulty === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => updateArenaCustom({ difficulty: d.id })}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold text-left cursor-pointer transition-all ${
                        active ? 'text-[#080B10]' : 'bg-[#0F1522] border-white/10 text-slate-200 hover:border-white/25'
                      }`}
                      style={
                        active
                          ? { backgroundColor: themeCfg.accent, borderColor: themeCfg.accent }
                          : undefined
                      }
                    >
                      {t(d.tr, d.en)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-extrabold text-white flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5 text-[#FCD535]" />
                {t('Gladyatör Unvanı', 'Arena Title')}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ARENA_TITLES.map((titleOpt) => {
                  const active = arenaCustom.title === titleOpt;
                  return (
                    <button
                      key={titleOpt}
                      type="button"
                      onClick={() => updateArenaCustom({ title: titleOpt })}
                      className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                        active
                          ? 'bg-white/15 text-white'
                          : 'bg-[#0F1522] border-white/10 text-slate-300 hover:text-white'
                      }`}
                      style={{ borderColor: active ? themeCfg.accent : undefined }}
                    >
                      {titleOpt}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 2. 4 Visual Pillar Banner Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {ARENA_PILLARS.map((p) => {
          const Icon = p.icon;
          const active = activePillarObj.id === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                if (!p.tabs.some((tab) => tab.id === subTab)) {
                  setSubTab(p.tabs[0].id);
                }
              }}
              className={`banner-card-fx group relative h-[98px] sm:h-[108px] rounded-2xl overflow-hidden border text-left transition-all cursor-pointer ${
                active
                  ? 'shadow-[0_12px_30px_rgba(0,0,0,0.45)]'
                  : 'border-white/[0.08] hover:border-white/25'
              }`}
              style={
                active
                  ? {
                      borderColor: themeCfg.accent,
                      boxShadow: `0 0 0 1px ${themeCfg.accent}55, 0 12px 30px rgba(0,0,0,0.45)`,
                    }
                  : undefined
              }
            >
              <img
                src={p.image}
                alt={t(p.titleTr, p.titleEn)}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#06090F]/95 via-[#070B13]/72 to-[#070B13]/28" />

              <div className="relative z-10 h-full p-3.5 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="w-8 h-8 rounded-xl flex items-center justify-center backdrop-blur-sm border border-white/15"
                    style={{
                      backgroundColor: active ? themeCfg.accent : 'rgba(9,13,22,0.78)',
                      color: active ? '#07090D' : themeCfg.accent,
                    }}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-extrabold tabular-nums ${
                      active
                        ? 'text-[#07090D]'
                        : 'bg-[#070B13]/85 text-white border border-white/12'
                    }`}
                    style={active ? { backgroundColor: themeCfg.accent } : undefined}
                  >
                    {p.badge}
                  </span>
                </div>

                <div className="min-w-0">
                  <div className="font-display font-extrabold text-xs sm:text-sm text-white truncate leading-tight">
                    {t(p.titleTr, p.titleEn)}
                  </div>
                  <div className="text-[10.5px] text-[#B4C0D3] truncate mt-0.5">
                    {t(p.subtitleTr, p.subtitleEn)}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* 3. Visual Game Cartridge Card Grid */}
      <section className="rounded-2xl bg-[#0C111B] border border-white/[0.08] p-3 sm:p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-white">
            <Gamepad2 className="w-4 h-4" style={{ color: themeCfg.accent }} />
            <span>{t(activePillarObj.titleTr, activePillarObj.titleEn)}</span>
            <span className="font-mono text-[10.5px] text-[#7D8899] tabular-nums">
              ({visiblePillarCards.length} {t('Mod', 'Modes')})
            </span>
          </div>
          <span className="text-[10.5px] text-[#7D8899] hidden sm:inline">
            {t('Yıldıza tıklayarak favori oyunlarını başa sabitle', 'Star cards to pin your favorite modes first')}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {visiblePillarCards.map((card) => {
            const Icon = card.icon;
            const active = subTab === card.id;
            const isFav = arenaCustom.favorites.includes(card.id);
            return (
              <div
                key={card.id}
                className={`banner-card-fx group relative rounded-2xl overflow-hidden border transition-all ${
                  active
                    ? 'shadow-[0_10px_28px_rgba(0,0,0,0.45)]'
                    : 'border-white/[0.08] hover:border-white/25'
                }`}
                style={
                  active
                    ? {
                        borderColor: themeCfg.accent,
                        boxShadow: `0 0 0 1px ${themeCfg.accent}55`,
                      }
                    : undefined
                }
              >
                <img
                  src={card.image}
                  alt={card.title}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-500 pointer-events-none"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06090F]/96 via-[#070B13]/75 to-[#070B13]/30 pointer-events-none" />

                <div className="relative z-10 p-3 h-[112px] flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-1.5">
                    <span
                      className="w-7 h-7 rounded-lg flex items-center justify-center backdrop-blur-sm border border-white/15 shrink-0"
                      style={{
                        backgroundColor: active ? card.accent : 'rgba(9,13,22,0.78)',
                        color: active ? '#07090D' : card.accent,
                      }}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </span>

                    <div className="flex items-center gap-1">
                      <span
                        className="px-1.5 py-0.5 rounded-md font-mono text-[9.5px] font-extrabold tabular-nums backdrop-blur-sm border border-white/10"
                        style={{ backgroundColor: `${card.accent}24`, color: card.accent }}
                      >
                        {card.tag}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavoriteGame(card.id);
                        }}
                        title={t('Favoriye Sabitle', 'Pin Favorite')}
                        className="p-1 rounded-md bg-[#070B13]/70 hover:bg-[#070B13] cursor-pointer"
                      >
                        <Star
                          className={`w-3 h-3 ${
                            isFav ? 'fill-[#FCD535] text-[#FCD535]' : 'text-slate-400 hover:text-white'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSubTab(card.id)}
                    className="w-full text-left cursor-pointer space-y-0.5"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-display font-extrabold text-xs sm:text-[13px] text-white truncate">
                        {card.title}
                      </span>
                      <span
                        className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded shrink-0"
                        style={
                          active
                            ? { backgroundColor: themeCfg.accent, color: '#07090D' }
                            : { backgroundColor: 'rgba(255,255,255,0.08)', color: '#CBD5E1' }
                        }
                      >
                        {active ? t('AKTİF', 'LIVE') : t('OYNA', 'PLAY')}
                      </span>
                    </div>
                    <div className="text-[10px] text-[#B4C0D3] truncate">{card.desc}</div>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* NEW CUSTOMIZABLE 30s CANDLE BLITZ + FLAGSHIP 60FPS CANVAS & INTERACTIVE RPG MODES */}
      {subTab === 'candleBlitz' && (
        <CandleBlitzMiniGame
          engine={engine}
          accentColor={themeCfg.accent}
          difficulty={arenaCustom.difficulty}
          arenaTitle={arenaCustom.title}
        />
      )}
      {subTab === 'rush' && <LiquidityRushCanvasGame engine={engine} />}
      {subTab === 'syndicate' && <SyndicateWarsView engine={engine} />}
      {subTab === 'boss' && <WhaleBossRaidGame engine={engine} />}
      {subTab === 'mines' && <VaultMinesGame engine={engine} />}
      {subTab === 'skills' && <SkillTreePrestigeView engine={engine} />}

      {/* LIVE ARCADE GAMES: Price Prediction Blitz (1.90x) & Market Crash (12x) */}
      {subTab === 'blitz' && <PriceBlitzGame engine={engine} />}
      {subTab === 'crash' && <MarketCrashGame engine={engine} />}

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
