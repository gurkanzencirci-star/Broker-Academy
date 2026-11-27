import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Award,
  BarChart3,
  Bell,
  BellOff,
  Building2,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Cpu,
  Crown,
  Database,
  Download,
  FileSpreadsheet,
  Flame,
  Globe,
  GraduationCap,
  KeyRound,
  Languages,
  LogIn,
  LogOut,
  MessageSquare,
  Moon,
  Radio,
  RotateCcw,
  Save,
  Share2,
  Shield,
  ShieldAlert,
  Sliders,
  Sparkles,
  Sun,
  Target,
  Trash2,
  TrendingDown,
  TrendingUp,
  Trophy,
  Upload,
  UserCheck,
  Volume2,
  VolumeX,
  Wallet,
  Wifi,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppSettings } from '../contexts/AppSettingsContext';
import {
  ExperienceLevelOption,
  FavoriteMarketOption,
  useAuth,
} from '../contexts/AuthContext';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { BADGE_DEFINITIONS } from '../data/tycoon';
import { GameEngine } from '../hooks/useGameEngine';
import { HoldingSubTab, NavSection, TradeSubTab } from '../types';
import { exportTradesToCSV, formatMoney } from '../utils/formatters';
import { AcademySubTab } from './AcademyHubView';
import { TurkeyFlag, UkFlag } from './FlagIcons';
import { GameSubTab } from './GameArenaView';
import { PortfolioReportCardModal } from './PortfolioReportCardModal';
import { HoldingCrest, RankEmblem } from './RankEmblem';

interface ProfileViewProps {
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

type ProfileTab = 'analytics' | 'identity' | 'preferences' | 'backup' | 'security';

const FAVORITE_MARKETS: FavoriteMarketOption[] = [
  'Kripto',
  'BIST 100',
  'ABD Hisse',
  'Emtia & Altın',
  'Forex',
];

const EXPERIENCE_LEVELS: ExperienceLevelOption[] = [
  'Başlangıç',
  'Orta Düzey',
  'İleri Düzey',
  'Kurumsal',
];

const AVATAR_SWATCHES = [
  '#D97706',
  '#059669',
  '#0284C7',
  '#7C3AED',
  '#DC2626',
  '#0F172A',
];

export const ProfileView: React.FC<ProfileViewProps> = ({ engine, onNavigate }) => {
  const {
    state,
    netWorthTry,
    levelInfo,
    currentOffice,
    whaleAlertsEnabled,
    toggleCurrency,
    toggleSound,
    toggleNotifications,
    toggleWhaleAlerts,
    setDataFeedMode,
    updatePlayerName,
    updateHoldingName,
    exportBackupJson,
    importBackupJson,
    requestBalanceSheetEmail,
    resetProgress,
  } = engine;

  const {
    user,
    profile,
    authLoading,
    authError,
    signInWithGoogle,
    saveMemberProfile,
    deleteMemberAccount,
    signOutUser,
    clearAuthError,
  } = useAuth();

  const { isDark, toggleTheme, lang, setLang, t } = useAppSettings();
  const [activeTab, setActiveTab] = useState<ProfileTab>('analytics');
  const [copiedRef, setCopiedRef] = useState(false);
  const [reportCardOpen, setReportCardOpen] = useState(false);

  // Form states
  const [displayName, setDisplayName] = useState(
    profile?.displayName || user?.displayName || state.playerName
  );
  const [username, setUsername] = useState(
    profile?.username ||
      (user?.email ? user.email.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '') : 'broker_patron')
  );
  const [holdingName, setHoldingName] = useState(profile?.holdingName || state.holdingName);
  const [bio, setBio] = useState(profile?.bio || '');
  const [favoriteMarket, setFavoriteMarket] = useState<FavoriteMarketOption>(
    profile?.favoriteMarket || 'Kripto'
  );
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevelOption>(
    profile?.experienceLevel || 'Orta Düzey'
  );
  const [avatarColor, setAvatarColor] = useState(profile?.avatarColor || '#D97706');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Security states
  const [confirmReset, setConfirmReset] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteStepOpen, setDeleteStepOpen] = useState(false);
  const [deleteSuccessMsg, setDeleteSuccessMsg] = useState<string | null>(null);
  const backupFileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDisplayName(profile?.displayName || user?.displayName || state.playerName);
    setHoldingName(profile?.holdingName || state.holdingName);
    if (profile?.username) setUsername(profile.username);
    if (profile?.bio !== undefined) setBio(profile.bio);
    if (profile?.favoriteMarket) setFavoriteMarket(profile.favoriteMarket);
    if (profile?.experienceLevel) setExperienceLevel(profile.experienceLevel);
    if (profile?.avatarColor) setAvatarColor(profile.avatarColor);
  }, [profile, user, state.playerName, state.holdingName]);

  const tradeStats = useMemo(() => {
    const closed = state.trades.filter((tr) => tr.realizedPnlTry !== 0);
    const wins = closed.filter((tr) => tr.realizedPnlTry > 0);
    const losses = closed.filter((tr) => tr.realizedPnlTry < 0);
    const winRate = closed.length > 0 ? Math.round((wins.length / closed.length) * 100) : 0;
    const realized = closed.reduce((sum, tr) => sum + tr.realizedPnlTry, 0);
    const grossProfit = wins.reduce((s, tr) => s + tr.realizedPnlTry, 0);
    const grossLoss = Math.abs(losses.reduce((s, tr) => s + tr.realizedPnlTry, 0));
    const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : grossProfit > 0 ? 3.5 : 0;
    const bestTrade = closed.reduce((mx, tr) => Math.max(mx, tr.realizedPnlTry), 0);
    const worstTrade = closed.reduce((mn, tr) => Math.min(mn, tr.realizedPnlTry), 0);
    const avgLev =
      state.positions.length > 0
        ? state.positions.reduce((s, p) => s + p.leverage, 0) / state.positions.length
        : 1;
    const disciplineScore = Math.max(
      28,
      Math.min(
        99,
        Math.round(
          55 +
            (winRate - 45) * 0.45 +
            Math.min(18, state.completedModules.length * 1.5) -
            Math.max(0, avgLev - 20) * 0.4
        )
      )
    );
    const dnaTitle =
      avgLev >= 35
        ? 'Agresif Kaldıraç Avcısı'
        : winRate >= 60 && disciplineScore >= 75
        ? 'Kurumsal Quant Stratejist'
        : state.employees.length >= 2
        ? 'Holding & Sermaye Mimarı'
        : 'Disiplinli Büyüme Traderı';

    // Category activity breakdown for Recharts
    const symCounts: Record<string, number> = {};
    for (const tr of state.trades) {
      symCounts[tr.symbol] = (symCounts[tr.symbol] ?? 0) + 1;
    }
    const topSymbols = Object.entries(symCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([symbol, count]) => ({ symbol, count }));

    return {
      total: state.trades.length,
      closedCount: closed.length,
      winRate,
      realized,
      profitFactor,
      bestTrade,
      worstTrade,
      avgLev,
      disciplineScore,
      dnaTitle,
      topSymbols,
    };
  }, [state.trades, state.positions, state.completedModules.length, state.employees.length]);

  const referralCode = useMemo(() => {
    const clean = (username || 'BROKER').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6) || 'BROKER';
    const num = ((state.xp + state.day * 37) % 8999) + 1000;
    return `BA-${clean}-${num}`;
  }, [username, state.xp, state.day]);

  const copyReferral = () => {
    try {
      void navigator.clipboard?.writeText(referralCode);
    } catch {
      // ignore clipboard errors in restricted iframes
    }
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAuthError();
    const trimmedName = displayName.trim();
    const trimmedHolding = holdingName.trim();
    if (trimmedName.length >= 2) updatePlayerName(trimmedName);
    if (trimmedHolding.length >= 2) updateHoldingName(trimmedHolding);

    if (user) {
      const ok = await saveMemberProfile({
        displayName: trimmedName || state.playerName,
        username,
        bio,
        holdingName: trimmedHolding || state.holdingName,
        favoriteMarket,
        experienceLevel,
        avatarColor,
        rankTitle: levelInfo.title,
        level: levelInfo.level,
      });
      if (!ok) return;
    }

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2600);
  };

  const handleBackupUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        importBackupJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handlePermanentDelete = async () => {
    if (deleteConfirmText.trim().toUpperCase() !== 'SİL') return;
    if (user) {
      const ok = await deleteMemberAccount();
      if (!ok) return;
    }
    resetProgress();
    setDeleteStepOpen(false);
    setDeleteConfirmText('');
    setDeleteSuccessMsg('Hesabınız ve tüm yerel simülasyon verileriniz kalıcı olarak silindi.');
  };

  const initials = (displayName || 'BP')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const PROFILE_TABS: {
    id: ProfileTab;
    label: string;
    sub: string;
    icon: React.ComponentType<{ className?: string }>;
    accent: string;
  }[] = [
    {
      id: 'analytics',
      label: t('Kariyer & Risk DNA', 'Career & Risk DNA'),
      sub: t('Analitik, kupa & davet', 'Analytics, trophies & invite'),
      icon: BarChart3,
      accent: '#F5D37A',
    },
    {
      id: 'identity',
      label: t('Kimlik & Oturum', 'Identity & Session'),
      sub: t('Hesap, bio & ünvan', 'Account, bio & rank'),
      icon: UserCheck,
      accent: '#0ECB81',
    },
    {
      id: 'preferences',
      label: t('Dil, Tema & Veri', 'Language & Feed'),
      sub: t('TR/EN, kur & canlı akış', 'TR/EN, FX & live feed'),
      icon: Sliders,
      accent: '#38BDF8',
    },
    {
      id: 'backup',
      label: t('Yedek & Raporlar', 'Backup & Reports'),
      sub: t('JSON, CSV & bilanço', 'JSON, CSV & statements'),
      icon: Database,
      accent: '#A855F7',
    },
    {
      id: 'security',
      label: t('Güvenlik', 'Security'),
      sub: t('Oturum & hesap kontrolü', 'Session & account'),
      icon: ShieldAlert,
      accent: '#F6465D',
    },
  ];

  const teamTotalPnlTry = state.employees.reduce((sum, emp) => sum + emp.totalPnlTry, 0);

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      {/* Twilight Bosphorus Obsidian Penthouse Profile Hero */}
      <section className="relative rounded-2xl overflow-hidden border border-[#232A36] shadow-xl bg-[#0B0F17]">
        <img
          src={APP_IMAGES.profileCover}
          alt="BrokerAcademy Profil Kapağı"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div className="media-hero-dark relative z-10 bg-gradient-to-r from-[#07090D]/92 via-[#0B0F17]/82 to-[#0B0F17]/55 p-5 sm:p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-center gap-4 min-w-0">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-amber-400 shadow-lg shrink-0"
                />
              ) : (
                <div
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center font-display font-extrabold text-2xl text-white border-2 border-white/30 shadow-lg shrink-0"
                  style={{ backgroundColor: avatarColor }}
                >
                  {initials}
                </div>
              )}

              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display font-extrabold text-xl sm:text-2xl text-white truncate">
                    {displayName}
                  </h1>
                  <span className="px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[10px] font-extrabold uppercase tracking-wide">
                    {state.subscriptionTier === 'vip'
                      ? 'VIP Üye'
                      : state.subscriptionTier === 'pro'
                      ? 'PRO Üye'
                      : 'Standart'}
                  </span>
                  {user && (
                    <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[10px] font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Google Doğrulandı
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-200">
                  <span className="font-mono text-amber-300">@{username}</span>
                  <span>·</span>
                  <span className="flex items-center gap-1 font-semibold">
                    <Building2 className="w-3.5 h-3.5 text-amber-300" />
                    {state.holdingName}
                  </span>
                  <span>·</span>
                  <span className="text-slate-300">
                    Seviye {levelInfo.level} · {levelInfo.title}
                  </span>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <div className="w-36 sm:w-48 h-2 rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 rounded-full"
                      style={{ width: `${Math.min(100, Math.round(levelInfo.progressPct))}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-mono text-slate-200 tabular-nums">
                    {state.xp.toLocaleString('tr-TR')} XP
                  </span>
                </div>
              </div>
            </div>

            {/* Right Visual Emblems & Prominent Sign In / Sign Out Controls */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <div className="hidden sm:flex items-center gap-2.5 bg-white/10 backdrop-blur-md border border-white/15 rounded-xl px-3 py-2">
                <RankEmblem
                  level={levelInfo.level}
                  accent={levelInfo.accent}
                  secondaryAccent={levelInfo.secondaryAccent}
                  size="sm"
                />
                <HoldingCrest officeLevel={state.officeLevel} />
              </div>

              <button
                type="button"
                onClick={() => setReportCardOpen(true)}
                className="px-3.5 py-2.5 rounded-xl bg-[#0ECB81]/20 hover:bg-[#0ECB81]/30 border border-[#0ECB81]/45 text-emerald-100 font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
              >
                <Share2 className="w-4 h-4 text-[#0ECB81]" />
                {t('Portföy Karnesi', 'Report Card')}
              </button>

              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('broker-open-tour'))}
                className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/18 border border-white/20 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
              >
                <Compass className="w-4 h-4 text-[#FCD535]" />
                {t('Hızlı Tur', 'Quick Tour')}
              </button>

              {!user ? (
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  disabled={authLoading}
                  className="px-4 py-2.5 rounded-xl gold-gradient text-[#0B0E11] hover:brightness-105 font-extrabold text-xs flex items-center gap-2 shadow-md transition-all cursor-pointer disabled:opacity-50"
                >
                  <LogIn className="w-4 h-4" />
                  {authLoading
                    ? t('Bağlanıyor...', 'Connecting...')
                    : t('Google ile Oturum Aç', 'Sign In with Google')}
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('store')}
                    className="px-3.5 py-2.5 rounded-xl gold-gradient text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow-md cursor-pointer hover:brightness-105"
                  >
                    <Crown className="w-4 h-4" />
                    {state.subscriptionTier === 'free'
                      ? t("PRO'ya Geç", 'Upgrade PRO')
                      : t('VIP Ayrıcalıklar', 'VIP Perks')}
                  </button>
                  <button
                    type="button"
                    onClick={signOutUser}
                    disabled={authLoading}
                    className="px-3.5 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/45 text-rose-100 font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <LogOut className="w-4 h-4" />
                    {t('Oturumu Kapat', 'Sign Out')}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 6 Detailed Career Telemetry Tiles inside Hero Footer */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mt-5 pt-4 border-t border-white/15">
            <div className="rounded-xl bg-white/10 backdrop-blur-sm px-3.5 py-2.5">
              <div className="text-[10px] font-semibold text-slate-300 uppercase">
                {t('Toplam Servet', 'Net Worth')}
              </div>
              <div className="font-mono font-bold text-sm sm:text-base text-white tabular-nums mt-0.5">
                {formatMoney(netWorthTry, state.currency, state.usdTryRate, true)}
              </div>
            </div>
            <div className="rounded-xl bg-white/10 backdrop-blur-sm px-3.5 py-2.5">
              <div className="text-[10px] font-semibold text-slate-300 uppercase">
                {t('Likit Kasa', 'Cash Balance')}
              </div>
              <div className="font-mono font-bold text-sm sm:text-base text-amber-300 tabular-nums mt-0.5">
                {formatMoney(state.cashTry, state.currency, state.usdTryRate, true)}
              </div>
            </div>
            <div className="rounded-xl bg-white/10 backdrop-blur-sm px-3.5 py-2.5">
              <div className="text-[10px] font-semibold text-slate-300 uppercase">
                {t('İşlem Başarısı', 'Trade Win Rate')}
              </div>
              <div className="font-mono font-bold text-sm sm:text-base text-emerald-300 tabular-nums mt-0.5">
                %{tradeStats.winRate}{' '}
                <span className="text-[10px] font-normal text-slate-300">
                  ({tradeStats.total})
                </span>
              </div>
            </div>
            <div className="rounded-xl bg-white/10 backdrop-blur-sm px-3.5 py-2.5">
              <div className="text-[10px] font-semibold text-slate-300 uppercase">
                {t('Otomatik İK & Ekip', 'Auto-HR & Team')}
              </div>
              <div
                className={`font-mono font-bold text-sm sm:text-base tabular-nums mt-0.5 ${
                  teamTotalPnlTry >= 0 ? 'text-emerald-300' : 'text-rose-300'
                }`}
              >
                {state.employees.length} {t('Kişi', 'Staff')}{' '}
                <span className="text-[10px] font-normal text-slate-300">
                  ({teamTotalPnlTry >= 0 ? '+' : ''}
                  {formatMoney(teamTotalPnlTry, state.currency, state.usdTryRate, true)})
                </span>
              </div>
            </div>
            <div className="rounded-xl bg-white/10 backdrop-blur-sm px-3.5 py-2.5">
              <div className="text-[10px] font-semibold text-slate-300 uppercase">
                {t('Akademi & Pratik', 'Academy & Drills')}
              </div>
              <div className="font-mono font-bold text-sm sm:text-base text-sky-300 tabular-nums mt-0.5">
                {state.completedModules.length} {t('Ders', 'Les')} · {state.chartDrillsCompleted}{' '}
                {t('Pratik', 'Dr')}
              </div>
            </div>
            <div className="rounded-xl bg-white/10 backdrop-blur-sm px-3.5 py-2.5">
              <div className="text-[10px] font-semibold text-slate-300 uppercase">
                {t('Rozet & Ofis', 'Badges & HQ')}
              </div>
              <div className="font-mono font-bold text-sm sm:text-base text-white tabular-nums mt-0.5">
                {state.claimedBadges.length}/{BADGE_DEFINITIONS.length}{' '}
                <span className="text-[10px] font-sans font-semibold text-amber-300">
                  · {t('Sv.', 'Lv.')}{state.officeLevel}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {deleteSuccessMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-800 flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            {deleteSuccessMsg}
          </span>
          <button
            type="button"
            onClick={() => setDeleteSuccessMsg(null)}
            className="text-emerald-700 font-bold cursor-pointer"
          >
            Tamam
          </button>
        </div>
      )}

      {/* 5 Executive Obsidian Navigation Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {PROFILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`p-3 rounded-xl border text-left transition-all flex items-center gap-2.5 cursor-pointer ${
                active
                  ? 'bg-[#182132] text-white border-[#F5D37A]/60 shadow-md'
                  : 'bg-[#0F141E] text-[#CBD5E1] border-white/[0.08] hover:border-white/[0.2]'
              }`}
            >
              <div
                className="w-9 h-9 rounded-lg border flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: active ? tab.accent : `${tab.accent}18`,
                  borderColor: `${tab.accent}45`,
                  color: active ? '#07090D' : tab.accent,
                }}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="font-display font-bold text-xs text-white truncate">
                  {tab.label}
                </div>
                <div className="text-[10px] text-[#848E9C] truncate">{tab.sub}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* TAB 0: EXECUTIVE CAREER ANALYTICS, RISK DNA, TROPHY ROOM & VIP REFERRAL */}
      {activeTab === 'analytics' && (
        <div className="space-y-5 animate-page-enter">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Trader Risk DNA & Performance Scorecard */}
            <div className="lg:col-span-7 rounded-2xl bg-[#0F141E] border border-white/[0.08] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/[0.07]">
                <div>
                  <div className="text-[10.5px] font-mono font-bold uppercase text-[#F5D37A]">
                    {t('YATIRIMCI RİSK DNA PROFİLİ', 'TRADER RISK DNA PROFILE')}
                  </div>
                  <h2 className="font-display font-extrabold text-lg text-white mt-0.5">
                    {tradeStats.dnaTitle}
                  </h2>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-[#0A0E16] border border-[#0ECB81]/35 font-mono text-xs font-extrabold text-[#0ECB81] tabular-nums">
                  {t('Disiplin', 'Discipline')}: {tradeStats.disciplineScore}/100
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono tabular-nums">
                <div className="rounded-xl bg-[#0A0E16] border border-white/[0.07] p-3">
                  <div className="font-sans text-[10px] text-[#7D8899]">{t('Kâr Faktörü', 'Profit Factor')}</div>
                  <div className="text-base font-extrabold text-[#F5D37A] mt-0.5">
                    {tradeStats.profitFactor > 0 ? tradeStats.profitFactor.toFixed(2) : '—'}
                  </div>
                </div>
                <div className="rounded-xl bg-[#0A0E16] border border-white/[0.07] p-3">
                  <div className="font-sans text-[10px] text-[#7D8899]">{t('En İyi İşlem', 'Best Trade')}</div>
                  <div className="text-base font-extrabold text-[#0ECB81] mt-0.5 truncate">
                    +{formatMoney(tradeStats.bestTrade, state.currency, state.usdTryRate, true)}
                  </div>
                </div>
                <div className="rounded-xl bg-[#0A0E16] border border-white/[0.07] p-3">
                  <div className="font-sans text-[10px] text-[#7D8899]">{t('En Büyük Kayıp', 'Max Loss')}</div>
                  <div className="text-base font-extrabold text-[#F6465D] mt-0.5 truncate">
                    {formatMoney(tradeStats.worstTrade, state.currency, state.usdTryRate, true)}
                  </div>
                </div>
                <div className="rounded-xl bg-[#0A0E16] border border-white/[0.07] p-3">
                  <div className="font-sans text-[10px] text-[#7D8899]">{t('Ort. Kaldıraç', 'Avg Leverage')}</div>
                  <div className="text-base font-extrabold text-[#38BDF8] mt-0.5">
                    {tradeStats.avgLev.toFixed(1)}x
                  </div>
                </div>
              </div>

              {/* Most Traded Instruments Bar Chart (Recharts) */}
              <div className="rounded-xl bg-[#0A0E16] border border-white/[0.07] p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-[#38BDF8]" />
                    {t('En Çok İşlem Yapılan Enstrümanlar', 'Most Traded Instruments')}
                  </span>
                  <span className="font-mono text-[11px] text-[#7D8899]">
                    {tradeStats.total} {t('Toplam Emir', 'Total Orders')}
                  </span>
                </div>
                {tradeStats.topSymbols.length > 0 ? (
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={tradeStats.topSymbols} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                        <XAxis dataKey="symbol" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis stroke="#64748B" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                        <RechartsTooltip
                          contentStyle={{
                            backgroundColor: '#0F141E',
                            border: '1px solid rgba(255,255,255,0.12)',
                            borderRadius: '10px',
                            fontSize: '12px',
                          }}
                        />
                        <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                          {tradeStats.topSymbols.map((_, idx) => (
                            <Cell
                              key={idx}
                              fill={['#F5D37A', '#0ECB81', '#38BDF8', '#A855F7', '#F97316', '#EC4899'][idx % 6]}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-32 flex flex-col items-center justify-center text-center gap-2">
                    <p className="text-xs text-[#848E9C]">
                      {t('Henüz tamamlanmış işlem geçmişiniz yok. İlk emrinizle analitik grafiğiniz oluşur.', 'No trade history yet. Execute your first order to populate analytics.')}
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('trade', { tradeTab: 'terminal' })}
                      className="px-3.5 py-1.5 rounded-lg gold-gradient text-[#07090D] text-xs font-extrabold cursor-pointer"
                    >
                      {t('Borsaya Git', 'Go to Exchange')}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right 5 Cols: VIP Referral Hub & Academy Quick Passport */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-2xl bg-[#0F141E] border border-[#F5D37A]/30 p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Crown className="w-4 h-4 text-[#F5D37A]" />
                    <h3 className="font-display font-bold text-sm text-white">
                      {t('VIP Referans & Davet Kodu', 'VIP Referral & Invite Code')}
                    </h3>
                  </div>
                  <span className="font-mono text-[10px] font-bold text-[#0ECB81]">+%10 BONUS</span>
                </div>
                <p className="text-xs text-[#9AA5B6]">
                  {t(
                    'Arkadaşlarını davet et; aynı piyasa verileriyle liderlik tablosunda yarışın ve ekstra başlangıç sermayesi kazanın.',
                    'Invite friends to compete on live 1:1 market feeds and earn bonus starting capital.'
                  )}
                </p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-10 px-3.5 rounded-xl bg-[#0A0E16] border border-white/[0.1] font-mono font-bold text-sm text-[#F5D37A] flex items-center justify-between">
                    <span>{referralCode}</span>
                  </div>
                  <button
                    type="button"
                    onClick={copyReferral}
                    className="h-10 px-4 rounded-xl gold-gradient text-[#07090D] font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    {copiedRef ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedRef ? t('Kopyalandı', 'Copied') : t('Kopyala', 'Copy')}</span>
                  </button>
                </div>
              </div>

              <div className="rounded-2xl bg-[#0F141E] border border-white/[0.08] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-sm text-white flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-[#A855F7]" />
                    {t('Akademik & Kurumsal Yetkinlik', 'Academic & Executive Credentials')}
                  </h3>
                  <button
                    type="button"
                    onClick={() => onNavigate('academy', { academyTab: 'exam' })}
                    className="text-[11px] font-bold text-[#F5D37A] hover:underline cursor-pointer"
                  >
                    {t('Sertifikaya Git →', 'Diploma →')}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl bg-[#0A0E16] border border-white/[0.06] p-3">
                    <div className="text-[10px] text-[#7D8899]">{t('Tamamlanan Ders', 'Completed Lessons')}</div>
                    <div className="font-mono font-extrabold text-base text-white mt-0.5">
                      {state.completedModules.length}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#0A0E16] border border-white/[0.06] p-3">
                    <div className="text-[10px] text-[#7D8899]">{t('Grafik Çizim Pratiği', 'Chart Drills')}</div>
                    <div className="font-mono font-extrabold text-base text-[#0ECB81] mt-0.5">
                      {state.chartDrillsCompleted}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#0A0E16] border border-white/[0.06] p-3">
                    <div className="text-[10px] text-[#7D8899]">{t('Kredi Derecesi', 'Credit Rating')}</div>
                    <div className="font-mono font-extrabold text-base text-[#38BDF8] mt-0.5">
                      {state.creditScore} / 999
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#0A0E16] border border-white/[0.06] p-3">
                    <div className="text-[10px] text-[#7D8899]">{t('Günlük Seri', 'Active Streak')}</div>
                    <div className="font-mono font-extrabold text-base text-orange-400 mt-0.5 flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5" />
                      {state.dailyStreak ?? 1} {t('Gün', 'd')}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Executive Trophy & Badge Showcase */}
          <div className="rounded-2xl bg-[#0F141E] border border-white/[0.08] p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[#F5D37A]" />
                <h3 className="font-display font-bold text-sm sm:text-base text-white">
                  {t('Kurumsal Başarı & Kupa Vitrini', 'Executive Trophy & Badge Showcase')}
                </h3>
              </div>
              <span className="font-mono text-xs font-bold text-[#F5D37A] tabular-nums">
                {state.claimedBadges.length} / {BADGE_DEFINITIONS.length} {t('Kazanıldı', 'Claimed')}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {BADGE_DEFINITIONS.slice(0, 8).map((badge) => {
                const claimed = state.claimedBadges.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`rounded-xl p-3.5 border flex flex-col justify-between gap-2 ${
                      claimed
                        ? 'bg-[#151E2E] border-[#F5D37A]/45'
                        : 'bg-[#0A0E16] border-white/[0.06] opacity-80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-bold text-xs text-white leading-snug">{badge.title}</div>
                      {claimed ? (
                        <CheckCircle2 className="w-4 h-4 text-[#0ECB81] shrink-0" />
                      ) : (
                        <Award className="w-4 h-4 text-[#64748B] shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#8D98A9] line-clamp-2">{badge.description}</p>
                    <div className="flex items-center justify-between pt-1 text-[10px] font-mono">
                      <span className="text-[#F5D37A] font-bold">
                        +{formatMoney(badge.rewardTry, state.currency, state.usdTryRate, true)}
                      </span>
                      <span className={claimed ? 'text-[#0ECB81] font-bold' : 'text-[#64748B]'}>
                        {claimed ? t('KAZANILDI', 'UNLOCKED') : `+${badge.rewardXp} XP`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 1: IDENTITY & PROFILE EDITOR */}
      {activeTab === 'identity' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={handleSaveProfile}
            className="lg:col-span-8 rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h2 className="font-display font-bold text-base text-slate-900">
                  Profil & Holding Kimliği
                </h2>
                <p className="text-xs text-slate-500">
                  {user
                    ? `Google Hesabı: ${user.email}`
                    : 'Değişiklikler anında kaydedilir; bulut senkronizasyonu için Google ile bağlan.'}
                </p>
              </div>
              {saveSuccess && (
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  Kaydedildi
                </span>
              )}
            </div>

            {authError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {authError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Ad Soyad / Trader Adı
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  maxLength={40}
                  required
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 focus:border-amber-500 focus:bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Kullanıcı Adı (@handle)
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  maxLength={24}
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 focus:border-amber-500 focus:bg-white px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Holding / Şirket Unvanı
              </label>
              <input
                type="text"
                value={holdingName}
                onChange={(e) => setHoldingName(e.target.value)}
                maxLength={42}
                required
                className="w-full rounded-xl bg-slate-50 border border-slate-200 focus:border-amber-500 focus:bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Favori Piyasa
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {FAVORITE_MARKETS.map((mkt) => (
                    <button
                      key={mkt}
                      type="button"
                      onClick={() => setFavoriteMarket(mkt)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        favoriteMarket === mkt
                          ? 'bg-slate-900 text-amber-300 border-slate-900'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-amber-400'
                      }`}
                    >
                      {mkt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Deneyim Seviyesi
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {EXPERIENCE_LEVELS.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setExperienceLevel(lvl)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        experienceLevel === lvl
                          ? 'bg-slate-900 text-amber-300 border-slate-900'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-amber-400'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Profil Rengi
              </label>
              <div className="flex items-center gap-2">
                {AVATAR_SWATCHES.map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setAvatarColor(col)}
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center cursor-pointer transition-transform ${
                      avatarColor === col ? 'border-slate-900 scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: col }}
                    aria-label={`Renk ${col}`}
                  >
                    {avatarColor === col && <Check className="w-4 h-4 text-white" />}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Kısa Biyografi / Yatırım Stratejisi
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={2}
                maxLength={220}
                placeholder="Örn: Momentum kırılımları ve BIST temettü portföyü odaklı aktif yatırımcı."
                className="w-full rounded-xl bg-slate-50 border border-slate-200 focus:border-amber-500 focus:bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="submit"
                disabled={authLoading}
                className="px-5 py-2.5 rounded-xl gold-gradient text-slate-950 font-extrabold text-xs flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <Save className="w-4 h-4" />
                {authLoading ? 'Kaydediliyor...' : 'Profili Kaydet'}
              </button>
            </div>
          </form>

          {/* Right Column: Google Cloud Sync & Membership Card */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3.5 shadow-xs">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-sm text-slate-900">
                    Google Bulut Üyeliği
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {user ? 'Aktif oturum bağlı' : 'Misafir modu aktif'}
                  </p>
                </div>
              </div>

              {user ? (
                <div className="space-y-3">
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs space-y-1">
                    <div className="text-slate-500">Kayıtlı E-Posta</div>
                    <div className="font-mono font-semibold text-slate-900 truncate">
                      {user.email}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={signOutUser}
                    disabled={authLoading}
                    className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Oturumu Kapat
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  disabled={authLoading}
                  className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogIn className="w-4 h-4 text-amber-400" />
                  Google ile Giriş Yap / Kayıt Ol
                </button>
              )}
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white p-5 space-y-3 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                  <Crown className="w-4 h-4" />
                  PRO & VIP Ayrıcalıkları
                </span>
                <Sparkles className="w-4 h-4 text-amber-300" />
              </div>
              <div className="text-xs text-slate-200">
                Pasif holding gelirini +%50 artır, sınırsız kurumsal analiz ve özel VIP rozetleri aç.
              </div>
              <button
                type="button"
                onClick={() => onNavigate('store')}
                className="w-full py-2.5 rounded-xl gold-gradient text-slate-950 font-extrabold text-xs cursor-pointer"
              >
                Mağaza & Planları İncele
              </button>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Award className="w-5 h-5 text-amber-600" />
                <div>
                  <div className="text-xs font-bold text-slate-900">Davet Kodun</div>
                  <div className="text-[11px] text-slate-500">Arkadaşlarınla paylaş</div>
                </div>
              </div>
              <span className="font-mono font-extrabold text-sm px-3 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-700">
                {state.inviteCode}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PREFERENCES & LIVE DATA FEED */}
      {activeTab === 'preferences' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Permanent Dark Obsidian Display Card */}
          <div className="p-5 rounded-2xl bg-[#12161E] border border-[#232A36] text-left space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-[#FCD535]/35 flex items-center justify-center text-[#FCD535]">
                <Moon className="w-5 h-5" />
              </div>
              <span className="font-mono font-extrabold text-xs px-2.5 py-1 rounded-lg bg-[#1E2532] text-[#FCD535]">
                {t('KALICI KARANLIK MOD', 'DARK OBSIDIAN LOCKED')}
              </span>
            </div>
            <div>
              <div className="font-display font-bold text-sm text-white">
                {t('Profesyonel Karanlık Terminal', 'Pro Dark Obsidian Terminal')}
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                {t(
                  'Aydınlık mod devre dışı bırakıldı. Tüm ekranlar göz yormayan profesyonel karanlık modda çalışır.',
                  'Light mode is disabled. All workspaces run permanently in high-contrast Dark Obsidian mode.'
                )}
              </div>
            </div>
          </div>

          {/* Language Switch (TR / EN) */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200 text-left space-y-3 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600 shrink-0">
                <Languages className="w-5 h-5" />
              </div>
              <div
                data-no-i18n="true"
                className="inline-flex p-0.5 rounded-lg bg-slate-100 border border-slate-200"
              >
                <button
                  type="button"
                  onClick={() => setLang('tr')}
                  className={`px-2.5 py-1 rounded-md font-mono font-extrabold text-xs cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                    lang === 'tr'
                      ? 'bg-slate-900 text-amber-300 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <TurkeyFlag className="w-4 h-2.5" />
                  <span>TR</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`px-2.5 py-1 rounded-md font-mono font-extrabold text-xs cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                    lang === 'en'
                      ? 'bg-slate-900 text-amber-300 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <UkFlag className="w-4 h-2.5" />
                  <span>EN</span>
                </button>
              </div>
            </div>
            <div>
              <div className="font-display font-bold text-sm text-slate-900">
                {t('Uygulama Dili', 'App Language')}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                {t(
                  'Arayüzü, grafik indikatörlerini ve canlı sohbeti Türkçe / İngilizce değiştir.',
                  'Switch interface, chart overlays, and live commentary between Turkish and English.'
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleCurrency}
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-amber-400 text-left space-y-3 transition-all cursor-pointer shadow-xs"
          >
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
                <Wallet className="w-5 h-5" />
              </div>
              <span className="font-mono font-extrabold text-xs px-2.5 py-1 rounded-lg bg-slate-900 text-amber-300">
                {state.currency === 'TRY' ? '₺ TRY' : '$ USD'}
              </span>
            </div>
            <div>
              <div className="font-display font-bold text-sm text-slate-900">
                {t('Gösterim Para Birimi', 'Display Currency')}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                {t(
                  'Tüm kasa ve gerçek piyasa fiyatlarını TL veya Dolar olarak çevir.',
                  'Convert all balances and 1:1 live market prices between TRY and USD.'
                )}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={toggleSound}
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-amber-400 text-left space-y-3 transition-all cursor-pointer shadow-xs"
          >
            <div className="flex items-center justify-between">
              <div
                className={`w-10 h-10 rounded-xl border flex items-center justify-center ${
                  state.soundEnabled
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                    : 'bg-slate-100 border-slate-200 text-slate-500'
                }`}
              >
                {state.soundEnabled ? (
                  <Volume2 className="w-5 h-5" />
                ) : (
                  <VolumeX className="w-5 h-5" />
                )}
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                  state.soundEnabled
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {state.soundEnabled ? 'Açık' : 'Kapalı'}
              </span>
            </div>
            <div>
              <div className="font-display font-bold text-sm text-slate-900">İşlem Ses Efektleri</div>
              <div className="text-xs text-slate-500 mt-0.5">
                Emir gerçekleşme, kâr, balina ve asistan mesaj sesleri.
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={toggleNotifications}
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-amber-400 text-left space-y-3 transition-all cursor-pointer shadow-xs"
          >
            <div className="flex items-center justify-between">
              <div
                className={`w-10 h-10 rounded-xl border flex items-center justify-center ${
                  state.notificationsEnabled
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                    : 'bg-rose-50 border-rose-200 text-rose-600'
                }`}
              >
                {state.notificationsEnabled ? (
                  <Bell className="w-5 h-5" />
                ) : (
                  <BellOff className="w-5 h-5" />
                )}
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                  state.notificationsEnabled
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-rose-50 text-rose-700'
                }`}
              >
                {state.notificationsEnabled ? 'Aktif' : 'Sessiz'}
              </span>
            </div>
            <div>
              <div className="font-display font-bold text-sm text-slate-900">Anlık Bildirimler</div>
              <div className="text-xs text-slate-500 mt-0.5">
                WhatsApp tarzı asistan mesajları ve fiyat alarmları.
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={toggleWhaleAlerts}
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-amber-400 text-left space-y-3 transition-all cursor-pointer shadow-xs"
          >
            <div className="flex items-center justify-between">
              <div
                className={`w-10 h-10 rounded-xl border flex items-center justify-center ${
                  whaleAlertsEnabled
                    ? 'bg-sky-50 border-sky-200 text-sky-600'
                    : 'bg-slate-100 border-slate-200 text-slate-500'
                }`}
              >
                <Radio className="w-5 h-5" />
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                  whaleAlertsEnabled
                    ? 'bg-sky-50 text-sky-700'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {whaleAlertsEnabled ? 'Canlı Akış' : 'Kapalı'}
              </span>
            </div>
            <div>
              <div className="font-display font-bold text-sm text-slate-900">
                Gerçek Balina Radarı
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                Yüksek hacimli kurumsal blok emirlerini anlık bildir.
              </div>
            </div>
          </button>

          <div className="md:col-span-2 p-5 rounded-2xl bg-white border border-slate-200 space-y-3 shadow-xs">
            <div className="flex items-center gap-2.5">
              <Globe className="w-5 h-5 text-amber-600" />
              <div className="font-display font-bold text-sm text-slate-900">
                Piyasa Veri Kaynağı Modu
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setDataFeedMode('binance')}
                className={`p-3.5 rounded-xl border text-left flex items-center gap-3 cursor-pointer ${
                  state.dataFeedMode === 'binance'
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                <Wifi className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <div className="font-bold text-xs">Canlı Küresel Piyasa Verisi</div>
                  <div className="text-[11px] opacity-80">1:1 gerçek piyasa fiyatları & blok emirler</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setDataFeedMode('simulation')}
                className={`p-3.5 rounded-xl border text-left flex items-center gap-3 cursor-pointer ${
                  state.dataFeedMode === 'simulation'
                    ? 'bg-amber-50 border-amber-500 text-amber-900'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                <Cpu className="w-5 h-5 text-amber-600 shrink-0" />
                <div>
                  <div className="font-bold text-xs">Çevrimdışı Simülasyon</div>
                  <div className="text-[11px] opacity-80">Yerel piyasa motoru antrenmanı</div>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: BACKUP, EXPORT & REPORTS */}
      {activeTab === 'backup' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-sm text-slate-900">
                  Tam Hesap Yedeği (JSON)
                </h3>
                <p className="text-xs text-slate-500">
                  Holding, portföy, çalışanlar ve tüm ilerlemeni cihazına indir veya geri yükle.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={exportBackupJson}
                className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Yedek İndir
              </button>
              <button
                type="button"
                onClick={() => backupFileRef.current?.click()}
                className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-4 h-4 text-sky-600" />
                Yedek Yükle
              </button>
              <input
                ref={backupFileRef}
                type="file"
                accept="application/json,.json"
                onChange={handleBackupUpload}
                className="hidden"
              />
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-sm text-slate-900">
                  Excel / CSV İşlem Dökümü & Bilanço
                </h3>
                <p className="text-xs text-slate-500">
                  {state.trades.length} kayıtlı işlem ve anlık asistan bilanço raporu.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => exportTradesToCSV(state.trades)}
                className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4 text-amber-400" />
                CSV İndir
              </button>
              <button
                type="button"
                onClick={requestBalanceSheetEmail}
                className="py-2.5 px-3 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                Bilanço Gönder
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SECURITY, DEMO RESET & PERMANENT ACCOUNT DELETION */}
      {activeTab === 'security' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Demo Reset Card */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-sm text-slate-900">
                  Demo Simülasyonu Sıfırla
                </h3>
                <p className="text-xs text-slate-500">
                  Üyeliğini koruyarak bakiyeni 500.000 ₺ başlangıç seviyesine döndür.
                </p>
              </div>
            </div>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full py-2.5 px-4 rounded-xl bg-amber-50 border border-amber-300 hover:bg-amber-100 text-amber-900 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Simülasyonu Sıfırla (500.000 ₺)
              </button>
            ) : (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 space-y-2.5">
                <div className="text-xs font-semibold text-amber-900">
                  Tüm açık pozisyonlar, holding varlıkları ve işlemler sıfırlanacak. Emin misin?
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      resetProgress();
                      setConfirmReset(false);
                    }}
                    className="flex-1 py-2 rounded-lg bg-amber-600 text-white font-bold text-xs cursor-pointer"
                  >
                    Evet, Sıfırla
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="flex-1 py-2 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold text-xs cursor-pointer"
                  >
                    Vazgeç
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Permanent Account Deletion Card */}
          <div className="p-5 rounded-2xl bg-white border-2 border-rose-200 space-y-4 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-sm text-rose-700 flex items-center gap-1.5">
                  Hesabı Kalıcı Olarak Sil
                </h3>
                <p className="text-xs text-slate-500">
                  {user
                    ? 'Firebase profil kaydın, genel liderlik kartın ve oturumun tamamen silinir.'
                    : 'Yerel tarayıcıdaki tüm profil ve simülasyon kayıtları kalıcı olarak temizlenir.'}
                </p>
              </div>
            </div>

            {authError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700 font-semibold">
                {authError}
              </div>
            )}

            {!deleteStepOpen ? (
              <button
                type="button"
                onClick={() => {
                  clearAuthError();
                  setDeleteStepOpen(true);
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <AlertTriangle className="w-4 h-4" />
                Hesabımı Silmek İstiyorum
              </button>
            ) : (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-300 space-y-3">
                <div className="text-xs text-rose-900 font-semibold flex items-start gap-2">
                  <Shield className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>
                    Bu işlem geri alınamaz. Onaylamak için kutuya büyük harfle{' '}
                    <strong className="font-mono">SİL</strong> yazın.
                  </span>
                </div>
                <input
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder="SİL yazın"
                  className="w-full rounded-lg bg-white border border-rose-300 px-3 py-2 text-xs font-mono font-bold text-rose-900 focus:outline-none focus:border-rose-500"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={deleteConfirmText.trim().toUpperCase() !== 'SİL' || authLoading}
                    onClick={handlePermanentDelete}
                    className="flex-1 py-2 rounded-lg bg-rose-600 disabled:opacity-45 text-white font-bold text-xs cursor-pointer"
                  >
                    {authLoading ? 'Siliniyor...' : 'Kalıcı Olarak Sil'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteStepOpen(false);
                      setDeleteConfirmText('');
                    }}
                    className="flex-1 py-2 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold text-xs cursor-pointer"
                  >
                    İptal
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      <PortfolioReportCardModal
        open={reportCardOpen}
        engine={engine}
        onClose={() => setReportCardOpen(false)}
      />
    </div>
  );
};
