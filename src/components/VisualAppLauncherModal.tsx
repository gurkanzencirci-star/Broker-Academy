import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bot,
  Building2,
  CandlestickChart,
  Coins,
  Crown,
  Gamepad2,
  GraduationCap,
  Grid,
  Landmark,
  Layers,
  LayoutGrid,
  Radar,
  Rocket,
  ShieldAlert,
  Skull,
  Sparkles,
  Swords,
  Trophy,
  UserCheck,
  X,
  Zap,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { ACADEMY_MODULES } from '../data/academy';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { HoldingSubTab, NavSection, TradeSubTab } from '../types';
import { formatMoney } from '../utils/formatters';
import { AcademySubTab } from './AcademyHubView';
import { GameSubTab } from './GameArenaView';

interface VisualAppLauncherModalProps {
  open: boolean;
  onClose: () => void;
  engine: GameEngine;
  onNavigate: (
    section: NavSection,
    opts?: {
      symbol?: string;
      tradeTab?: TradeSubTab;
      holdingTab?: HoldingSubTab;
      academyTab?: AcademySubTab;
      gameTab?: GameSubTab;
    }
  ) => void;
}

type LauncherCategory = 'all' | 'trade' | 'game' | 'holding' | 'academy';

interface LauncherBannerCard {
  id: string;
  category: Exclude<LauncherCategory, 'all'>;
  titleTr: string;
  titleEn: string;
  subtitleTr: string;
  subtitleEn: string;
  kpi: string;
  accentColor: string;
  image: string;
  icon: React.ComponentType<{ className?: string }>;
  action: () => void;
}

export const VisualAppLauncherModal: React.FC<VisualAppLauncherModalProps> = ({
  open,
  onClose,
  engine,
  onNavigate,
}) => {
  const { t } = useAppSettings();
  const [category, setCategory] = useState<LauncherCategory>('all');
  const { state, netWorthTry, levelInfo, claimableBadgesCount } = engine;

  const go = (
    section: NavSection,
    opts?: {
      symbol?: string;
      tradeTab?: TradeSubTab;
      holdingTab?: HoldingSubTab;
      academyTab?: AcademySubTab;
      gameTab?: GameSubTab;
    }
  ) => {
    onNavigate(section, opts);
    onClose();
  };

  const completedAcademyPct = Math.round(
    (state.completedModules.length / Math.max(1, ACADEMY_MODULES.length)) * 100
  );
  const defeatedBossCount = state.defeatedBossIds?.length ?? 0;
  const unlockedSkillsCount = Object.keys(state.skillLevels ?? {}).length;
  const activeBotsCount = state.gridBots.filter((b) => b.status === 'active').length;
  const ownedVenturesCount = Object.values(state.ownedVentures ?? {}).filter((v) => v.level > 0).length;
  const totalOwnedEmpireAssets =
    Object.values(state.ownedCompanies ?? {}).reduce((sum, n) => sum + n, 0) +
    Object.values(state.ownedLuxury ?? {}).reduce((sum, n) => sum + n, 0);

  const cards = useMemo<LauncherBannerCard[]>(
    () => [
      {
        id: 'dashboard',
        category: 'trade',
        titleTr: '3D Küresel Komuta',
        titleEn: '3D Global Command',
        subtitleTr: 'Canlı 3D Dünya, Servet Eğrisi & Makro Krizler',
        subtitleEn: '3D WebGL Globe, Equity Curve & Macro Crises',
        kpi: formatMoney(netWorthTry, state.currency, state.usdTryRate, true),
        accentColor: '#FCD535',
        image: APP_IMAGES.tycoonSkyline,
        icon: LayoutGrid,
        action: () => go('dashboard'),
      },
      {
        id: 'trade_terminal',
        category: 'trade',
        titleTr: '125x Borsa Terminali',
        titleEn: '125x Exchange Terminal',
        subtitleTr: 'BIST, Kripto, Forex & Emtia Canlı Emir Defteri',
        subtitleEn: 'BIST, Crypto, FX & Commodities Live Orderbook',
        kpi: `${state.positions.length} ${t('Açık Poz', 'Open Pos')}`,
        accentColor: '#0ECB81',
        image: APP_IMAGES.quantDesk,
        icon: CandlestickChart,
        action: () => go('trade', { tradeTab: 'terminal' }),
      },
      {
        id: 'trade_options_bots',
        category: 'trade',
        titleTr: 'Prop Fon Sınavı & 2/20 Hedge',
        titleEn: 'Prop Exam & 2/20 Hedge Fund',
        subtitleTr: '250M ₺ Fonlu Hesap Sınavı & Kurumsal LP Carry',
        subtitleEn: '250M ₺ Funded Exam & Institutional 2/20 Carry',
        kpi: '250M ₺ PROP',
        accentColor: '#0ECB81',
        image: APP_IMAGES.propFundDesk,
        icon: Bot,
        action: () => go('trade', { tradeTab: 'propfund' }),
      },
      {
        id: 'trade_signals_scanner',
        category: 'trade',
        titleTr: 'Sinyal & Piyasa Radarı',
        titleEn: 'Signals & Market Radar',
        subtitleTr: 'Anlık AL/SAT Sinyalleri, RSI Tarayıcı & Quant',
        subtitleEn: 'Live BUY/SELL Signals, RSI Scanner & Quant',
        kpi: t('CANLI RADAR', 'LIVE RADAR'),
        accentColor: '#38BDF8',
        image: APP_IMAGES.marketScannerWall,
        icon: Radar,
        action: () => go('trade', { tradeTab: 'signals' }),
      },
      {
        id: 'znc_finance',
        category: 'holding',
        titleTr: 'Aracı Kurum Genel Merkezi',
        titleEn: 'Brokerage Command HQ',
        subtitleTr: 'Genel Müdür, 5 Direktör, Listeleme & Delist Komitesi',
        subtitleEn: 'General Manager, 5 Directors, Listing & Delist Desk',
        kpi: state.zncFinance?.established
          ? `L${state.zncFinance.licenseTier} · ${(state.zncFinance.listedAssets ?? []).filter((a) => a.status !== 'delisted').length} ${t('TAHTA', 'PAIRS')}`
          : t('ŞİMDİ KUR', 'LAUNCH'),
        accentColor: '#FCD535',
        image: APP_IMAGES.zncHqSkyline,
        icon: Building2,
        action: () => go('brokerage'),
      },
      {
        id: 'holding_hq',
        category: 'holding',
        titleTr: 'Holding, İK & Kredi',
        titleEn: 'Holding, HR & Bank',
        subtitleTr: 'Departmanlar, Otomatik İK, BIST IPO & Banka',
        subtitleEn: 'Departments, Auto-HR, BIST IPO & Bank Vault',
        kpi: `${state.employees.length} ${t('Personel', 'Staff')}`,
        accentColor: '#0ECB81',
        image: APP_IMAGES.holdingBoardroom,
        icon: Landmark,
        action: () => go('holding', { holdingTab: 'overview' }),
      },
      {
        id: 'wealth_engines',
        category: 'holding',
        titleTr: 'Gelir Motorları & Arbitraj',
        titleEn: 'Wealth Engines & Arb',
        subtitleTr: '10 Girişim, Oto-Yöneticiler & 40sn Flaş Arbitraj',
        subtitleEn: '10 Ventures, Auto-Managers & 40s Flash Arbitrage',
        kpi: `${ownedVenturesCount}/10 ${t('Girişim', 'Ventures')}`,
        accentColor: '#F59E0B',
        image: APP_IMAGES.wealthBaskets,
        icon: Coins,
        action: () => go('wealth'),
      },
      {
        id: 'holding_empire',
        category: 'holding',
        titleTr: '3D İmparatorluk Finans Şehri',
        titleEn: '3D Financial Metropolis',
        subtitleTr: '8 İnteraktif 3D Kule, Yat Marinası & VIP Helikopter',
        subtitleEn: '8 Clickable 3D Towers, Marina & VIP Helicopter',
        kpi: '3D WEBGL',
        accentColor: '#FCD535',
        image: APP_IMAGES.empireCity3d,
        icon: Rocket,
        action: () => go('holding', { holdingTab: 'city3d' }),
      },
      {
        id: 'game_hft_rush',
        category: 'game',
        titleTr: '60FPS HFT Likidite Pilotu',
        titleEn: '60FPS HFT Liquidity Pilot',
        subtitleTr: 'Gerçek Zamanlı Arcade Uçuş, Kombo & Altın Küreler',
        subtitleEn: 'Real-Time Arcade Flight, Combos & Gold Orbs',
        kpi: '60FPS ARCADE',
        accentColor: '#38BDF8',
        image: APP_IMAGES.duelArena,
        icon: Gamepad2,
        action: () => go('game', { gameTab: 'rush' }),
      },
      {
        id: 'game_boss_raid',
        category: 'game',
        titleTr: 'Balina Boss Savaşları',
        titleEn: 'Whale Boss Raids',
        subtitleTr: '5 Efsanevi Piyasa Patronu, Kritik Darbe & Ödül',
        subtitleEn: '5 Legendary Market Bosses, Crits & Loot',
        kpi: `${defeatedBossCount}/5 BOSS`,
        accentColor: '#F6465D',
        image: APP_IMAGES.bossMoby,
        icon: Skull,
        action: () => go('game', { gameTab: 'boss' }),
      },
      {
        id: 'game_vault_mines',
        category: 'game',
        titleTr: '5×5 Kasa Avı (Mines)',
        titleEn: '5×5 Vault Mines',
        subtitleTr: 'Elmasları Topla, Çarpanı Katla & Anında Çek',
        subtitleEn: 'Collect Diamonds, Stack Multiplier & Cash Out',
        kpi: t('YÜKSEK ÇARPAN', 'HIGH MULTI'),
        accentColor: '#0ECB81',
        image: APP_IMAGES.bankVault,
        icon: Grid,
        action: () => go('game', { gameTab: 'mines' }),
      },
      {
        id: 'game_skill_tree',
        category: 'game',
        titleTr: 'Yetenek Ağacı & Prestij',
        titleEn: 'Skill Tree & Prestige',
        subtitleTr: '16 Kalıcı RPG Yeteneği & Süresiz Prestij Çarpanı',
        subtitleEn: '16 Permanent RPG Perks & Infinite Prestige',
        kpi: `${unlockedSkillsCount}/16 ${t('Yetenek', 'Skills')}`,
        accentColor: '#C084FC',
        image: APP_IMAGES.vipCard,
        icon: Sparkles,
        action: () => go('game', { gameTab: 'skills' }),
      },
      {
        id: 'game_duel_auction',
        category: 'game',
        titleTr: 'Sendika Savaşları & Lüks Galeri',
        titleEn: 'Syndicate Wars & Showroom',
        subtitleTr: '4 Finans Sendikası, Haftalık Turnuva & Koleksiyon',
        subtitleEn: '4 Syndicates, Weekly Tourney & Collector Vault',
        kpi: claimableBadgesCount > 0 ? `${claimableBadgesCount} ${t('Ödül', 'Loot')}` : '4 SENDİKA',
        accentColor: '#38BDF8',
        image: APP_IMAGES.syndicateWarRoom,
        icon: Swords,
        action: () => go('game', { gameTab: 'syndicate' }),
      },
      {
        id: 'academy_hub',
        category: 'academy',
        titleTr: 'Borsa Akademisi & Pratik',
        titleEn: 'Trading Academy & Drills',
        subtitleTr: 'Grafik Okuma, Teknik Analiz, Günlük & Takvim',
        subtitleEn: 'Chart Drills, Technical Analysis, Journal & Calendar',
        kpi: `%${completedAcademyPct} ${t('Tamam', 'Done')}`,
        accentColor: '#38BDF8',
        image: APP_IMAGES.academyStudio,
        icon: GraduationCap,
        action: () => go('academy', { academyTab: 'learn' }),
      },
      {
        id: 'profile_pro_store',
        category: 'academy',
        titleTr: 'PRO Mağaza & Kariyer',
        titleEn: 'PRO Store & Career',
        subtitleTr: 'VIP Üyelik, Reklamsız Deneyim & Seviye Rozetleri',
        subtitleEn: 'VIP Membership, Ad-Free Mode & Career Badges',
        kpi: `LVL ${levelInfo.level}`,
        accentColor: '#FCD535',
        image: APP_IMAGES.profileCover,
        icon: Crown,
        action: () => go('store'),
      },
      {
        id: 'admin_control',
        category: 'academy',
        titleTr: 'Profil & Admin Merkezi',
        titleEn: 'Profile & Admin Center',
        subtitleTr: 'Hesap Ayarları, Senkronizasyon & Sistem Kontrolü',
        subtitleEn: 'Account Settings, Sync & System Diagnostics',
        kpi: `${state.creditScore} ${t('Kredi', 'Score')}`,
        accentColor: '#94A3B8',
        image: APP_IMAGES.adminCenter,
        icon: ShieldAlert,
        action: () => go('profile'),
      },
    ],
    [
      activeBotsCount,
      claimableBadgesCount,
      completedAcademyPct,
      defeatedBossCount,
      levelInfo.level,
      netWorthTry,
      ownedVenturesCount,
      totalOwnedEmpireAssets,
      state.creditScore,
      state.currency,
      state.employees.length,
      state.positions.length,
      state.usdTryRate,
      state.zncFinance?.established,
      state.zncFinance?.licenseTier,
      state.zncFinance?.listedAssets,
      t,
      unlockedSkillsCount,
    ]
  );

  if (!open) return null;

  const filteredCards =
    category === 'all' ? cards : cards.filter((c) => c.category === category);

  const CATEGORIES: { id: LauncherCategory; labelTr: string; labelEn: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'all', labelTr: 'Tümü (16)', labelEn: 'All (16)', icon: Layers },
    { id: 'trade', labelTr: 'Borsa & Analiz', labelEn: 'Exchange & Quant', icon: CandlestickChart },
    { id: 'game', labelTr: 'Oyun & RPG', labelEn: 'Games & RPG', icon: Trophy },
    { id: 'holding', labelTr: 'Holding & Gelir', labelEn: 'Holding & Cash', icon: Building2 },
    { id: 'academy', labelTr: 'Akademi & Sistem', labelEn: 'Academy & Pro', icon: UserCheck },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#05070B]/88 backdrop-blur-xl flex items-center justify-center p-3 sm:p-5 animate-page-enter"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl max-h-[92vh] rounded-3xl bg-[#0B0F17] border border-[#FCD535]/30 shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header with Subtle Skyline Banner */}
        <div className="relative px-5 sm:px-6 py-4 sm:py-5 border-b border-white/10 overflow-hidden shrink-0">
          <img
            src={APP_IMAGES.splashFloor}
            alt="BrokerAcademy Command Hub"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070A12]/95 via-[#0B101C]/88 to-[#070A12]/80" />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-2xl gold-gradient text-[#07090D] flex items-center justify-center shadow-[0_0_24px_rgba(252,213,53,0.4)] shrink-0">
                <Zap className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display font-black text-lg sm:text-xl text-white tracking-tight truncate">
                  {t('Görsel Komuta Merkezi · Tüm Modüller', 'Visual Command Hub · All Modules')}
                </h2>
                <p className="text-xs text-slate-300 truncate">
                  {t(
                    'Tek tıkla Borsa, 3D Dünya, 60FPS HFT Oyunları, Balina Bossları ve ZncFinance Holdinge geç.',
                    'Jump straight to Exchange, 3D Globe, 60FPS HFT Games, Whale Bosses & ZncFinance Holding.'
                  )}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center cursor-pointer transition-colors shrink-0"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Category Filter Strip */}
          <div className="relative z-10 flex items-center gap-2 mt-4 overflow-x-auto no-scrollbar pb-0.5">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'gold-gradient text-[#07090D] shadow-[0_4px_16px_rgba(252,213,53,0.35)]'
                      : 'bg-[#101624]/90 border border-white/12 text-slate-300 hover:border-[#FCD535]/45 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t(cat.labelTr, cat.labelEn)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 16-Card Illustrated Visual Banner Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {filteredCards.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={card.action}
                  className="banner-card-fx group relative h-[132px] rounded-2xl overflow-hidden border border-white/12 hover:border-[#FCD535]/70 text-left p-3.5 flex flex-col justify-between cursor-pointer shadow-[0_10px_24px_-12px_rgba(0,0,0,0.75)]"
                >
                  {/* Full-bleed Studio Photo */}
                  <img
                    src={card.image}
                    alt={t(card.titleTr, card.titleEn)}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:opacity-75 group-hover:scale-108 transition-all duration-500 ease-out"
                  />

                  {/* Deep Obsidian Scrim */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#05080F]/96 via-[#0A101D]/76 to-[#080C15]/35 group-hover:via-[#0A101D]/65 transition-all"
                  />

                  {/* Top Row: Glowing Color-Coded Icon Emblem + Live KPI */}
                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span
                      className="w-9 h-9 rounded-xl bg-[#0B101B]/88 backdrop-blur-md border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105"
                      style={{
                        borderColor: `${card.accentColor}66`,
                        color: card.accentColor,
                        boxShadow: `0 0 18px ${card.accentColor}30`,
                      }}
                    >
                      <Icon className="w-4.5 h-4.5" />
                    </span>

                    <span
                      className="px-2 py-0.5 rounded-md bg-[#070B13]/85 backdrop-blur-md border text-[10px] font-mono font-extrabold tabular-nums truncate max-w-[125px]"
                      style={{
                        borderColor: `${card.accentColor}50`,
                        color: card.accentColor,
                      }}
                    >
                      {card.kpi}
                    </span>
                  </div>

                  {/* Bottom Row: Crisp Title, Subtitle & Jump Arrow */}
                  <div className="relative z-10 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-display font-extrabold text-sm text-white group-hover:text-[#FCD535] transition-colors truncate drop-shadow-sm">
                        {t(card.titleTr, card.titleEn)}
                      </div>
                      <div className="text-[11px] text-slate-300/90 leading-snug line-clamp-1 mt-0.5">
                        {t(card.subtitleTr, card.subtitleEn)}
                      </div>
                    </div>
                    <span className="w-7 h-7 rounded-lg bg-white/10 group-hover:bg-[#FCD535] text-white group-hover:text-[#07090D] flex items-center justify-center shrink-0 transition-colors">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
