import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Bell,
  BellOff,
  Building2,
  Check,
  CheckCircle2,
  Cpu,
  Crown,
  Database,
  Download,
  FileSpreadsheet,
  Globe,
  KeyRound,
  Languages,
  LogIn,
  LogOut,
  MessageSquare,
  Moon,
  Radio,
  RotateCcw,
  Save,
  Shield,
  ShieldAlert,
  Sliders,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  UserCheck,
  Volume2,
  VolumeX,
  Wallet,
  Wifi,
} from 'lucide-react';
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

type ProfileTab = 'identity' | 'preferences' | 'backup' | 'security';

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
  const [activeTab, setActiveTab] = useState<ProfileTab>('identity');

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
    const closed = state.trades.filter((t) => t.realizedPnlTry !== 0);
    const wins = closed.filter((t) => t.realizedPnlTry > 0).length;
    const winRate = closed.length > 0 ? Math.round((wins / closed.length) * 100) : 0;
    const realized = closed.reduce((sum, t) => sum + t.realizedPnlTry, 0);
    return { total: state.trades.length, closedCount: closed.length, winRate, realized };
  }, [state.trades]);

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
    tint: string;
  }[] = [
    {
      id: 'identity',
      label: t('Kimlik & Oturum', 'Identity & Session'),
      sub: t('Hesap, kariyer & ünvan', 'Account, career & rank'),
      icon: UserCheck,
      tint: 'text-amber-600 bg-amber-50 border-amber-200',
    },
    {
      id: 'preferences',
      label: t('Dil, Tema & Veri', 'Language, Theme & Feed'),
      sub: t('TR/EN, kur ve canlı akış', 'TR/EN, currency & live feed'),
      icon: Sliders,
      tint: 'text-sky-600 bg-sky-50 border-sky-200',
    },
    {
      id: 'backup',
      label: t('Yedek & Raporlar', 'Backup & Reports'),
      sub: t('JSON, CSV ve bilanço', 'JSON, CSV & statements'),
      icon: Database,
      tint: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    },
    {
      id: 'security',
      label: t('Güvenlik & Sıfırla', 'Security & Reset'),
      sub: t('Oturum ve hesap kontrolü', 'Session & account controls'),
      icon: ShieldAlert,
      tint: 'text-rose-600 bg-rose-50 border-rose-200',
    },
  ];

  const teamTotalPnlTry = state.employees.reduce((sum, emp) => sum + emp.totalPnlTry, 0);

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      {/* Visual Sunlit Financial Skyline Profile Hero */}
      <section className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-900">
        <img
          src={APP_IMAGES.profileCover}
          alt="Holding Profil Kapağı"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="media-hero-dark relative z-10 bg-gradient-to-r from-slate-950/90 via-slate-900/80 to-slate-900/55 p-5 sm:p-6">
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

              {!user ? (
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  disabled={authLoading}
                  className="px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-amber-50 font-extrabold text-xs flex items-center gap-2 shadow-md transition-colors cursor-pointer disabled:opacity-50"
                >
                  <LogIn className="w-4 h-4 text-amber-600" />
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

      {/* 4 Tactile Card Navigation Buttons */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {PROFILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`p-3.5 rounded-2xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                active
                  ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-amber-400 hover:shadow-xs'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                  active ? 'bg-amber-400 text-slate-950 border-amber-400' : tab.tint
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div
                  className={`font-display font-bold text-xs sm:text-sm truncate ${
                    active ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  {tab.label}
                </div>
                <div
                  className={`text-[11px] truncate ${
                    active ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  {tab.sub}
                </div>
              </div>
            </button>
          );
        })}
      </div>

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
                {whaleAlertsEnabled ? 'Canlı Binance' : 'Kapalı'}
              </span>
            </div>
            <div>
              <div className="font-display font-bold text-sm text-slate-900">
                Gerçek Balina Radarı
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                Binance yüksek hacimli blok emirlerini anlık bildir.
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
                  <div className="font-bold text-xs">Canlı Binance Verisi</div>
                  <div className="text-[11px] opacity-80">Gerçek piyasa fiyatları & aggTrades</div>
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
    </div>
  );
};
