import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Bell,
  BellOff,
  Building2,
  CandlestickChart,
  CheckCheck,
  Coins,
  Crown,
  Gamepad2,
  GraduationCap,
  HelpCircle,
  LayoutGrid,
  LogIn,
  LogOut,
  MessageCircle,
  Megaphone,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  TrendingDown,
  TrendingUp,
  UserCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { useAuth } from '../contexts/AuthContext';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { HoldingSubTab, InboxEmail, NavSection, TradeSubTab } from '../types';
import { formatMoney } from '../utils/formatters';
import { AcademySubTab } from './AcademyHubView';
import { AssetIcon } from './AssetIcon';
import { BrandLogo } from './BrandLogo';
import { CommandPaletteModal } from './CommandPaletteModal';
import { TurkeyFlag, UkFlag } from './FlagIcons';
import { GameSubTab } from './GameArenaView';
import { InfoCenterModal, InfoModalTab } from './InfoCenterModal';
import { MemberProfileModal } from './MemberProfileModal';
import { OfflineIndicator, PWAInstallButton } from './PWAInstallControls';

interface LayoutProps {
  engine: GameEngine;
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  onQuickJumpSymbol: (symbol: string) => void;
  onNavigate?: (
    section: NavSection,
    opts?: {
      symbol?: string;
      tradeTab?: TradeSubTab;
      holdingTab?: HoldingSubTab;
      academyTab?: AcademySubTab;
      gameTab?: GameSubTab;
    }
  ) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: NavSection;
  labelTr: string;
  labelEn: string;
  mobileTr: string;
  mobileEn: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', labelTr: 'Genel Bakış', labelEn: 'Overview', mobileTr: 'Ana', mobileEn: 'Home', icon: LayoutGrid },
  { id: 'trade', labelTr: 'Borsa & Vadeli', labelEn: 'Trade', mobileTr: 'Borsa', mobileEn: 'Trade', icon: CandlestickChart },
  { id: 'holding', labelTr: 'Holding & İK', labelEn: 'Holding', mobileTr: 'Holding', mobileEn: 'Corp', icon: Building2 },
  { id: 'academy', labelTr: 'Akademi', labelEn: 'Academy', mobileTr: 'Akademi', mobileEn: 'Learn', icon: GraduationCap },
  { id: 'game', labelTr: 'Oyun Arenası', labelEn: 'Arena', mobileTr: 'Arena', mobileEn: 'Arena', icon: Gamepad2 },
  { id: 'profile', labelTr: 'Profil', labelEn: 'Profile', mobileTr: 'Profil', mobileEn: 'Profile', icon: UserCheck },
];

export const Layout: React.FC<LayoutProps> = ({
  engine,
  activeSection,
  onSelectSection,
  onQuickJumpSymbol,
  onNavigate,
  children,
}) => {
  const {
    state,
    marketMap,
    binanceConnected,
    levelInfo,
    currentOffice,
    claimableBadgesCount,
    unreadEmailsCount,
    latestExecutiveBanner,
    dismissExecutiveBanner,
    toggleCurrency,
    toggleSound,
    toggleNotifications,
    toasts,
    notifications,
    unreadNotificationsCount,
    whaleAlertsEnabled,
    markAllNotificationsRead,
    clearNotifications,
    toggleWhaleAlerts,
    requestBalanceSheetEmail,
    markEmailRead,
    markAllEmailsRead,
    sendExecutiveQuickReply,
    deleteEmail,
  } = engine;

  const { lang, setLang, t } = useAppSettings();
  const { user, profile, authLoading, signInWithGoogle, signOutUser } = useAuth();
  const [cmdOpen, setCmdOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mailOpen, setMailOpen] = useState(false);
  const [mailCategory, setMailCategory] = useState<'all' | InboxEmail['category']>('all');
  const [activeMailId, setActiveMailId] = useState<string | null>(null);
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [infoModalTab, setInfoModalTab] = useState<InfoModalTab>('about');
  const [notifFilter, setNotifFilter] = useState<'all' | 'signal' | 'whale' | 'mine'>('all');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
        setNotifOpen(false);
        setMailOpen(false);
        setInfoModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const openInfo = (tab: InfoModalTab) => {
    setInfoModalTab(tab);
    setInfoModalOpen(true);
  };

  const openMailDrawer = (targetMailId?: string) => {
    setNotifOpen(false);
    setMailOpen(true);
    dismissExecutiveBanner();
    const chosen = targetMailId
      ? state.inboxEmails.find((m) => m.id === targetMailId)
      : state.inboxEmails[0];
    if (chosen) {
      setActiveMailId(chosen.id);
      if (!chosen.read) markEmailRead(chosen.id);
    }
  };

  const filteredEmails = state.inboxEmails.filter(
    (m) => mailCategory === 'all' || m.category === mailCategory
  );

  const selectedMail =
    filteredEmails.find((m) => m.id === activeMailId) ??
    state.inboxEmails.find((m) => m.id === activeMailId) ??
    filteredEmails[0] ??
    state.inboxEmails[0] ??
    null;

  const openOrdersCount = state.positions.length + state.pendingOrders.length;

  const filteredNotifs = notifications.filter((n) => {
    if (notifFilter === 'signal') return n.type === 'alert';
    if (notifFilter === 'whale') return n.type === 'whale' || n.type === 'liquidation';
    if (notifFilter === 'mine')
      return n.type === 'trade' || n.type === 'profit' || n.type === 'loss' || n.type === 'alert';
    return true;
  });

  const activeNavMeta = NAV_ITEMS.find((n) => n.id === activeSection);
  const currentTitle =
    activeSection === 'store'
      ? t('VIP & PRO Mağaza', 'VIP & PRO Store')
      : activeSection === 'wealth'
      ? t('Para Kazanma Motorları', 'Wealth Engines & Cashflow')
      : activeSection === 'admin'
      ? t('Master Admin Paneli', 'Master Admin Panel')
      : activeNavMeta
      ? lang === 'en'
        ? activeNavMeta.labelEn
        : activeNavMeta.labelTr
      : t('Genel Bakış', 'Overview');

  const displayName = user
    ? profile?.displayName || user.displayName || state.playerName
    : state.playerName;

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#F7F8FA] dark:bg-[#0A0D12] text-[#0F172A] dark:text-[#EDF0F5] flex">
      {/* =====================================================================
          DESKTOP FIXED LEFT SIDEBAR (Calm, Uncluttered Institutional Rail)
          ===================================================================== */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-30 w-[252px] flex-col bg-white dark:bg-[#12161E] border-r border-slate-200/80 dark:border-[#232A36]">
        {/* Brand Header */}
        <div className="h-14 px-5 flex items-center border-b border-slate-100 dark:border-[#232A36] shrink-0">
          <button
            type="button"
            onClick={() => onSelectSection('dashboard')}
            className="cursor-pointer text-left"
          >
            <BrandLogo size="sm" showSubtitle={false} />
          </button>
        </div>

        {/* Navigation Groups */}
        <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
          {/* Primary Workspace Group */}
          <div className="space-y-1">
            <div className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {t('Çalışma Alanı', 'Workspace')}
            </div>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              const badgeCount =
                item.id === 'trade'
                  ? openOrdersCount
                  : item.id === 'holding'
                  ? state.activeLoans.length
                  : item.id === 'game'
                  ? claimableBadgesCount
                  : 0;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={`w-full px-3 py-2.5 rounded-xl text-[13px] font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white dark:bg-[#1E2532] dark:text-[#FCD535] shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#1A202B] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-[18px] h-[18px] shrink-0 ${
                        active ? 'text-[#FCD535]' : 'text-slate-400 dark:text-slate-500'
                      }`}
                    />
                    <span className="truncate">{lang === 'en' ? item.labelEn : item.labelTr}</span>
                  </span>
                  {badgeCount > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold tabular-nums leading-none ${
                        active
                          ? 'bg-[#FCD535] text-[#0B0E11]'
                          : 'bg-slate-100 dark:bg-[#232A36] text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Discover / Shortcuts Group */}
          <div className="space-y-1">
            <div className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {t('Keşfet', 'Discover')}
            </div>

            <button
              type="button"
              onClick={() => onSelectSection('wealth')}
              className={`w-full px-3 py-2.5 rounded-xl text-[13px] font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                activeSection === 'wealth'
                  ? 'bg-[#1E2532] text-[#FCD535]'
                  : 'text-slate-400 hover:bg-[#1A202B] hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Coins className="w-[18px] h-[18px] shrink-0 text-[#FCD535]" />
                <span className="truncate">{t('Gelir Motorları', 'Wealth Engines')}</span>
              </span>
              <span className="text-[10px] font-mono font-bold text-[#0ECB81]">
                +NAKİT
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                onNavigate
                  ? onNavigate('holding', { holdingTab: 'operations' })
                  : onSelectSection('holding')
              }
              className="w-full px-3 py-2.5 rounded-xl text-[13px] font-semibold flex items-center justify-between gap-2 text-slate-400 hover:bg-[#1A202B] hover:text-white transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-3 min-w-0">
                <ShieldCheck className="w-[18px] h-[18px] shrink-0 text-[#0ECB81]" />
                <span className="truncate">{t('Otomatik İK', 'Auto-HR Desk')}</span>
              </span>
              <span className="text-[10px] font-mono font-bold text-[#0ECB81]">
                {state.employees.length}/{state.hrSettings?.targetTeamSize ?? 4}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onSelectSection('admin')}
              className={`w-full px-3 py-2.5 rounded-xl text-[13px] font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                activeSection === 'admin'
                  ? 'bg-[#1E2532] text-[#FCD535]'
                  : 'text-slate-400 hover:bg-[#1A202B] hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <ShieldAlert className="w-[18px] h-[18px] shrink-0 text-rose-400" />
                <span className="truncate">{t('Admin Paneli', 'Admin Control')}</span>
              </span>
              <span className="text-[10px] font-mono font-bold text-rose-400">
                ROOT
              </span>
            </button>

            <button
              type="button"
              onClick={() => onSelectSection('store')}
              className={`w-full px-3 py-2.5 rounded-xl text-[13px] font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                activeSection === 'store'
                  ? 'bg-[#1E2532] text-[#FCD535]'
                  : 'text-slate-400 hover:bg-[#1A202B] hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Crown className="w-[18px] h-[18px] shrink-0 text-amber-500" />
                <span className="truncate">{t('VIP & Mağaza', 'VIP & Store')}</span>
              </span>
              {state.subscriptionTier !== 'free' && (
                <span className="text-[10px] font-mono font-bold uppercase text-[#FCD535]">
                  {state.subscriptionTier}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => openInfo('about')}
              className="w-full px-3 py-2.5 rounded-xl text-[13px] font-semibold flex items-center gap-3 text-slate-400 hover:bg-[#1A202B] hover:text-white transition-colors cursor-pointer"
            >
              <HelpCircle className="w-[18px] h-[18px] shrink-0 text-slate-500" />
              <span className="truncate">{t('Rehber & Yasal', 'Guide & Legal')}</span>
            </button>
          </div>
        </div>

        {/* Sidebar Footer: Account Card + Sign In/Out + Flagged Language Switcher + Utility Strip */}
        <div className="p-3 border-t border-slate-100 dark:border-[#232A36] space-y-2.5 shrink-0">
          <div className="rounded-xl bg-slate-50 dark:bg-[#0E1219] border border-slate-200/70 dark:border-[#232A36] overflow-hidden">
            <button
              type="button"
              onClick={() => onSelectSection('profile')}
              className="w-full p-2.5 hover:bg-slate-100 dark:hover:bg-[#1A202B] transition-colors flex items-center gap-2.5 text-left cursor-pointer"
            >
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full object-cover shrink-0 border border-emerald-400/60"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-slate-900 dark:bg-[#1E2532] text-[#FCD535] font-display font-extrabold text-xs flex items-center justify-center shrink-0">
                  {displayName.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {displayName}
                </div>
                <div className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums truncate">
                  {formatMoney(state.cashTry, state.currency, state.usdTryRate, true)}
                </div>
              </div>
            </button>

            <div className="px-2 pb-2 pt-0.5 flex items-center gap-1.5">
              {user ? (
                <button
                  type="button"
                  onClick={signOutUser}
                  disabled={authLoading}
                  className="w-full h-7 px-2.5 rounded-lg bg-white dark:bg-[#161B26] hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-slate-200/80 dark:border-[#2B3139] hover:border-rose-300 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <LogOut className="w-3 h-3 shrink-0" />
                  <span className="truncate">{t('Oturumu Kapat', 'Sign Out')}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  disabled={authLoading}
                  className="w-full h-7 px-2.5 rounded-lg bg-slate-900 dark:bg-[#1E2532] hover:bg-slate-800 dark:hover:bg-[#273041] text-[#FCD535] text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <LogIn className="w-3 h-3 shrink-0" />
                  <span className="truncate">
                    {authLoading
                      ? t('Bağlanıyor...', 'Signing in...')
                      : t('Google ile Oturum Aç', 'Sign In with Google')}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Clear Flagged Segmented Language Switcher (TR | EN) + Compact Utility Controls */}
          <div className="space-y-1.5">
            <div
              data-no-i18n="true"
              role="group"
              aria-label="Language"
              className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-[#0E1219] border border-slate-200/80 dark:border-[#232A36]"
            >
              <button
                type="button"
                onClick={() => setLang('tr')}
                className={`h-7 rounded-md text-[11px] font-mono font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                  lang === 'tr'
                    ? 'bg-slate-900 text-[#FCD535] dark:bg-[#1E2532] shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <TurkeyFlag className="w-4 h-2.5" />
                <span>TR</span>
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`h-7 rounded-md text-[11px] font-mono font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                  lang === 'en'
                    ? 'bg-slate-900 text-[#FCD535] dark:bg-[#1E2532] shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <UkFlag className="w-4 h-2.5" />
                <span>EN</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5" data-no-i18n="true">
              <button
                type="button"
                onClick={toggleCurrency}
                className="h-8 rounded-lg bg-[#0E1219] hover:bg-[#1A202B] border border-[#232A36] text-[11px] font-mono font-bold text-[#FCD535] flex items-center justify-center cursor-pointer transition-colors"
                title={t('Para Birimi (₺ TRY / $ USD)', 'Currency (₺ TRY / $ USD)')}
              >
                {state.currency === 'TRY' ? '₺ TRY' : '$ USD'}
              </button>
              <button
                type="button"
                onClick={toggleSound}
                className={`h-8 rounded-lg border flex items-center justify-center gap-1.5 text-[11px] font-semibold cursor-pointer transition-colors ${
                  state.soundEnabled
                    ? 'bg-[#0E1219] border-[#232A36] text-[#0ECB81]'
                    : 'bg-[#0E1219] border-[#232A36] text-slate-500'
                }`}
                title={state.soundEnabled ? t('Ses Açık', 'Sound On') : t('Ses Kapalı', 'Sound Off')}
                aria-label="Sound"
              >
                {state.soundEnabled ? (
                  <Volume2 className="w-3.5 h-3.5" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
            <PWAInstallButton variant="sidebar" />
          </div>
        </div>
      </aside>

      {/* =====================================================================
          MAIN WORKSPACE COLUMN (Single-Row Clean Top Header + Spacious Canvas)
          ===================================================================== */}
      <div className="flex-1 min-w-0 lg:pl-[252px] flex flex-col min-h-screen">
        {/* Global Admin Breaking Announcement Bar (when configured in Admin Panel) */}
        {state.adminConfig?.announcementBanner && (
          <div className="bg-gradient-to-r from-[#FCD535] via-amber-400 to-[#F0B90B] text-[#0A0D12] px-4 py-1.5 text-xs font-extrabold flex items-center justify-center gap-2 text-center">
            <Megaphone className="w-3.5 h-3.5 shrink-0" />
            <span>{state.adminConfig.announcementBanner}</span>
          </div>
        )}

        {/* Single-Row Minimal Sticky Top Bar (56px height) */}
        <header className="sticky top-0 z-20 h-14 bg-[#0A0D12]/90 backdrop-blur-md border-b border-[#232A36]">
          <div className="max-w-[1440px] mx-auto h-full px-3.5 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
            {/* Left: Mobile Logo OR Desktop Quiet Page Title + Metadata */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => onSelectSection('dashboard')}
                className="lg:hidden shrink-0 cursor-pointer"
              >
                <BrandLogo size="sm" showSubtitle={false} />
              </button>

              <div className="hidden lg:flex items-baseline gap-3 min-w-0">
                <h2 className="font-display font-bold text-base text-slate-900 dark:text-white truncate">
                  {currentTitle}
                </h2>
                <span className="text-xs text-slate-400 dark:text-slate-500 truncate">
                  {t(`Gün ${state.day}`, `Day ${state.day}`)} · {currentOffice.name} ·{' '}
                  <span
                    className={
                      binanceConnected
                        ? 'text-emerald-600 dark:text-[#0ECB81] font-medium'
                        : 'text-amber-600 dark:text-[#FCD535] font-medium'
                    }
                  >
                    {binanceConnected ? t('Canlı Veri', 'Live Feed') : t('Simülasyon', 'Simulated')}
                  </span>
                </span>
              </div>
            </div>

            {/* Right: Quiet Search + Conditional Open PnL + Messages + Bell + Primary CTA */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Quiet Search Bar Trigger (⌘K) */}
              <button
                type="button"
                onClick={() => setCmdOpen(true)}
                className="h-8 w-8 sm:w-44 lg:w-56 px-0 sm:px-3 rounded-lg bg-white dark:bg-[#12161E] hover:bg-slate-50 dark:hover:bg-[#1A202B] border border-slate-200/90 dark:border-[#232A36] text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center sm:justify-between gap-2 transition-colors cursor-pointer"
                title={t('Hızlı Arama (Ctrl+K)', 'Quick Search (Ctrl+K)')}
                aria-label={t('Hızlı Arama', 'Quick Search')}
              >
                <span className="flex items-center gap-2 truncate">
                  <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="hidden sm:inline truncate">
                    {t('Hisse, coin veya sayfa ara...', 'Search assets or views...')}
                  </span>
                </span>
                <kbd className="hidden sm:inline-block font-mono text-[10px] text-slate-400 bg-slate-100 dark:bg-[#1A202B] px-1.5 py-0.5 rounded">
                  ⌘K
                </kbd>
              </button>

              {/* In-App PWA Install Button (Auto-hides in standalone mode) */}
              <PWAInstallButton variant="header" />

              {/* Live Open Positions PnL Pill (Only visible when positions exist) */}
              {state.positions.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onNavigate
                      ? onNavigate('trade', { tradeTab: 'terminal' })
                      : onSelectSection('trade')
                  }
                  className={`hidden md:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border text-[11px] font-mono font-bold tabular-nums cursor-pointer whitespace-nowrap transition-colors ${
                    engine.leveragedMetrics.totalUnrealizedPnl >= 0
                      ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/35 text-emerald-700 dark:text-[#0ECB81]'
                      : 'bg-rose-50 dark:bg-rose-500/15 border-rose-200 dark:border-rose-500/35 text-rose-700 dark:text-[#F6465D]'
                  }`}
                >
                  <span className="font-sans font-semibold text-[10px] opacity-75">
                    {state.positions.length} {t('Poz', 'Pos')}
                  </span>
                  <span>
                    {engine.leveragedMetrics.totalUnrealizedPnl >= 0 ? '+' : ''}
                    {formatMoney(
                      engine.leveragedMetrics.totalUnrealizedPnl,
                      state.currency,
                      state.usdTryRate,
                      true
                    )}
                  </span>
                </button>
              )}

              {/* Mobile-Only Compact Utility Toggles (Since Sidebar is hidden on <lg) */}
              <button
                type="button"
                data-no-i18n="true"
                onClick={toggleCurrency}
                className="lg:hidden h-8 px-2 rounded-lg bg-white dark:bg-[#12161E] border border-slate-200/90 dark:border-[#232A36] text-[11px] font-mono font-bold text-amber-700 dark:text-[#FCD535] flex items-center justify-center cursor-pointer"
                aria-label="Currency"
              >
                {state.currency === 'TRY' ? '₺' : '$'}
              </button>
              <div
                data-no-i18n="true"
                role="group"
                aria-label="Language"
                className="lg:hidden inline-flex items-center p-0.5 rounded-lg bg-white dark:bg-[#12161E] border border-slate-200/90 dark:border-[#232A36]"
              >
                <button
                  type="button"
                  onClick={() => setLang('tr')}
                  className={`h-7 px-1.5 rounded-md text-[10px] font-mono font-bold cursor-pointer transition-colors inline-flex items-center gap-1 ${
                    lang === 'tr'
                      ? 'bg-slate-900 text-[#FCD535] dark:bg-[#1E2532]'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <TurkeyFlag className="w-3.5 h-2.5" />
                  <span>TR</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`h-7 px-1.5 rounded-md text-[10px] font-mono font-bold cursor-pointer transition-colors inline-flex items-center gap-1 ${
                    lang === 'en'
                      ? 'bg-slate-900 text-[#FCD535] dark:bg-[#1E2532]'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <UkFlag className="w-3.5 h-2.5" />
                  <span>EN</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => onSelectSection('admin')}
                className="lg:hidden h-8 w-8 rounded-lg bg-[#12161E] border border-[#232A36] text-rose-400 flex items-center justify-center cursor-pointer"
                title={t('Admin Paneli', 'Admin Control')}
                aria-label="Admin"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
              </button>

              {/* Executive Messenger Button */}
              <button
                type="button"
                onClick={() => {
                  if (mailOpen) setMailOpen(false);
                  else openMailDrawer();
                }}
                className={`relative h-8 w-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                  mailOpen
                    ? 'bg-[#25D366] border-[#25D366] text-white'
                    : 'bg-white dark:bg-[#12161E] border-slate-200/90 dark:border-[#232A36] hover:border-slate-300 dark:hover:border-slate-600 text-slate-600 dark:text-slate-300'
                }`}
                title={t('Yönetici Mesajları & Bilanço', 'Executive Messages & Reports')}
                aria-label={t('Şirket Mesajları', 'Executive Messages')}
              >
                <MessageCircle className="w-4 h-4" />
                {unreadEmailsCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#25D366] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                    {unreadEmailsCount > 9 ? '9+' : unreadEmailsCount}
                  </span>
                )}
              </button>

              {/* Notification Bell */}
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setMailOpen(false);
                  markAllNotificationsRead();
                }}
                className={`relative h-8 w-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                  notifOpen
                    ? 'bg-slate-900 border-slate-900 text-[#FCD535]'
                    : 'bg-white dark:bg-[#12161E] border-slate-200/90 dark:border-[#232A36] hover:border-slate-300 dark:hover:border-slate-600 text-slate-600 dark:text-slate-300'
                }`}
                title={t('Canlı Sinyal & Balina Bildirimleri', 'Live Signals & Whale Alerts')}
                aria-label={t('Bildirimler', 'Notifications')}
              >
                {state.notificationsEnabled ? (
                  <Bell className="w-4 h-4" />
                ) : (
                  <BellOff className="w-4 h-4 text-slate-400" />
                )}
                {state.notificationsEnabled && unreadNotificationsCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                    {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                  </span>
                )}
              </button>

              {/* Single Clear Primary CTA (Desktop) */}
              {activeSection !== 'trade' && (
                <button
                  type="button"
                  onClick={() =>
                    onNavigate
                      ? onNavigate('trade', { tradeTab: 'terminal' })
                      : onSelectSection('trade')
                  }
                  className="hidden sm:inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg gold-gradient text-[#0B0E11] font-bold text-xs shadow-xs cursor-pointer transition-all"
                >
                  <CandlestickChart className="w-3.5 h-3.5" />
                  <span>{t('İşlem Aç', 'Trade')}</span>
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Main Content Canvas */}
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-7 pb-24 lg:pb-10">
          {children}
        </main>

        {/* Calm Minimal Single-Row Footer (Zero Marketing Bloat) */}
        <footer className="border-t border-slate-200/70 dark:border-[#232A36] mt-auto pb-20 lg:pb-0">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <div className="text-center sm:text-left">
              © {new Date().getFullYear()} <strong className="text-slate-700 dark:text-slate-300 font-semibold">Broker Academy</strong> ·{' '}
              {t(
                'Eğitim amaçlı sanal işlem simülatörüdür, yatırım tavsiyesi değildir.',
                'Virtual trading simulator for educational purposes, not investment advice.'
              )}
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => openInfo('about')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                {t('Hakkımızda', 'About')}
              </button>
              <button
                type="button"
                onClick={() => openInfo('faq')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                {t('SSS', 'FAQ')}
              </button>
              <button
                type="button"
                onClick={() => openInfo('legal')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                {t('Yasal & KVKK', 'Legal')}
              </button>
              <button
                type="button"
                onClick={() => openInfo('contact')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                {t('İletişim', 'Contact')}
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* =====================================================================
          MOBILE BOTTOM NAVIGATION BAR (<lg)
          ===================================================================== */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-[#12161E]/95 backdrop-blur-md border-t border-slate-200/90 dark:border-[#232A36] px-1 pt-1.5 pb-[max(0.45rem,env(safe-area-inset-bottom))] grid grid-cols-6 gap-0.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          const badgeCount =
            item.id === 'trade'
              ? openOrdersCount
              : item.id === 'holding'
              ? state.activeLoans.length
              : item.id === 'game'
              ? claimableBadgesCount
              : 0;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              className={`relative py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                active
                  ? 'text-slate-950 dark:text-[#FCD535]'
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <span className="relative">
                <Icon className="w-[18px] h-[18px]" />
                {badgeCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[14px] h-[14px] px-0.5 rounded-full bg-emerald-500 text-white text-[8px] font-mono font-bold flex items-center justify-center tabular-nums">
                    {badgeCount > 9 ? '9+' : badgeCount}
                  </span>
                )}
              </span>
              <span className="truncate max-w-full px-0.5 leading-tight">
                {lang === 'en' ? item.mobileEn : item.mobileTr}
              </span>
              {active && (
                <span className="w-4 h-0.5 rounded-full bg-[#F0B90B] mt-0.5" />
              )}
            </button>
          );
        })}
      </nav>

      {/* =====================================================================
          FLOATING EXECUTIVE PUSH NOTIFICATION BANNER
          ===================================================================== */}
      {latestExecutiveBanner && !mailOpen && (
        <div className="fixed top-16 right-3 sm:right-5 z-50 w-[calc(100vw-1.5rem)] max-w-sm animate-page-enter">
          <div className="rounded-2xl bg-white dark:bg-[#12161E] border border-slate-200 dark:border-[#232A36] shadow-2xl overflow-hidden flex">
            <div className="w-1 bg-[#25D366] shrink-0" />
            <div className="p-3.5 flex-1 min-w-0 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={APP_IMAGES.assistantAvatar}
                    alt={latestExecutiveBanner.senderName}
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-full object-cover shrink-0 border border-emerald-400"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {latestExecutiveBanner.senderName} ·{' '}
                      <span className="text-emerald-600 dark:text-[#0ECB81] font-semibold">
                        {t('Şirket Hattı', 'Executive Desk')}
                      </span>
                    </div>
                    <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 truncate">
                      {latestExecutiveBanner.subject}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={dismissExecutiveBanner}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer shrink-0"
                  aria-label="Close"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2 leading-snug">
                {latestExecutiveBanner.body}
              </p>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                  <CheckCheck className="w-3.5 h-3.5 text-[#34B7F1]" />
                  {t('Şimdi', 'Now')} · {latestExecutiveBanner.metrics?.length ?? 0}{' '}
                  {t('gösterge', 'metrics')}
                </span>
                <button
                  type="button"
                  onClick={() => openMailDrawer(latestExecutiveBanner.id)}
                  className="px-3 py-1 rounded-lg bg-[#25D366] hover:bg-[#1ebe5d] text-white text-[11px] font-bold cursor-pointer"
                >
                  {t('Mesajı Aç', 'Open')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          NOTIFICATION CENTER DRAWER
          ===================================================================== */}
      {notifOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-xs flex justify-end"
          onClick={() => setNotifOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-[#12161E] border-l border-slate-200 dark:border-[#232A36] h-full flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-slate-200 dark:border-[#232A36] flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <Bell className="w-4 h-4 text-amber-500" />
                  {t('Canlı Sinyal, Balina & İşlem Akışı', 'Live Signals, Whales & Trades')}
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {t(
                    'Anlık pozisyon sinyalleri ve doğrulanmış blok işlemler',
                    'Real-time position signals & institutional block trades'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNotifOpen(false)}
                className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-[#1A202B] text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-4 py-2.5 border-b border-slate-200 dark:border-[#232A36] flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1">
                {(
                  [
                    { id: 'all', label: t('Tümü', 'All') },
                    { id: 'signal', label: t('Sinyaller', 'Signals') },
                    { id: 'whale', label: t('Balina', 'Whales') },
                    { id: 'mine', label: t('İşlemlerim', 'Trades') },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setNotifFilter(f.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                      notifFilter === f.id
                        ? 'bg-slate-900 text-white dark:bg-[#1E2532] dark:text-[#FCD535]'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#1A202B]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleNotifications}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                    state.notificationsEnabled
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-rose-50 border-rose-200 text-rose-700'
                  }`}
                >
                  {state.notificationsEnabled ? t('Açık', 'On') : t('Kapalı', 'Off')}
                </button>
                <button
                  type="button"
                  onClick={toggleWhaleAlerts}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                    whaleAlertsEnabled
                      ? 'bg-amber-50 border-amber-300 text-amber-800'
                      : 'bg-slate-100 border-slate-200 text-slate-500'
                  }`}
                >
                  {whaleAlertsEnabled ? t('Balina Açık', 'Whales On') : t('Balina Kapalı', 'Whales Off')}
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-[#232A36]">
              {filteredNotifs.length === 0 ? (
                <div className="py-16 text-center text-xs text-slate-500">
                  {t('Binance blok emir akışı izleniyor...', 'Monitoring live market signals...')}
                </div>
              ) : (
                filteredNotifs.map((n) => {
                  const m = n.symbol ? marketMap[n.symbol] : undefined;
                  return (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        if (n.symbol) {
                          onQuickJumpSymbol(n.symbol);
                          setNotifOpen(false);
                        }
                      }}
                      className="w-full p-3.5 text-left hover:bg-slate-50 dark:hover:bg-[#1A202B] transition-colors flex items-start gap-3 cursor-pointer"
                    >
                      <div className="shrink-0 mt-0.5">
                        {n.symbol ? (
                          <AssetIcon symbol={n.symbol} category={m?.category} size="sm" />
                        ) : n.type === 'liquidation' ? (
                          <AlertTriangle className="w-5 h-5 text-rose-600" />
                        ) : n.type === 'profit' ? (
                          <TrendingUp className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <TrendingDown className="w-5 h-5 text-rose-600" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-xs font-bold truncate ${
                              n.type === 'profit'
                                ? 'text-emerald-700'
                                : n.type === 'liquidation' || n.type === 'loss'
                                ? 'text-rose-700'
                                : n.type === 'whale'
                                ? 'text-amber-700'
                                : 'text-slate-900 dark:text-white'
                            }`}
                          >
                            {n.title}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400 shrink-0 tabular-nums">
                            {new Date(n.timestamp).toLocaleTimeString('tr-TR', {
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit',
                            })}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-snug font-mono">
                          {n.detail}
                        </p>
                        {n.symbol && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 dark:text-[#FCD535] mt-1">
                            {n.symbol} {t('Grafiğine Git', 'Open Chart')} <ArrowUpRight className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {notifications.length > 0 && (
              <div className="p-3 border-t border-slate-200 dark:border-[#232A36]">
                <button
                  type="button"
                  onClick={clearNotifications}
                  className="w-full py-2 rounded-xl bg-slate-50 dark:bg-[#1A202B] border border-slate-200 dark:border-[#232A36] hover:border-rose-300 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-rose-600 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {t('Akışı Temizle', 'Clear Feed')}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          EXECUTIVE MESSENGER DRAWER (Selin Kaya — CFO Assistant)
          ===================================================================== */}
      {mailOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-xs flex justify-end"
          onClick={() => setMailOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-[#EFEAE2] dark:bg-[#0B141A] border-l border-slate-200 dark:border-[#232A36] h-full flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 bg-[#075E54] text-white flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={APP_IMAGES.assistantAvatar}
                  alt="Selin Kaya"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover border-2 border-[#25D366] shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-sm text-white truncate">
                    Selin Kaya · {t('Şirket Hattı', 'Executive Desk')}
                  </h3>
                  <p className="text-[11px] text-emerald-100 truncate">
                    {t('Kıdemli CFO Asistanı · Çevrimiçi', 'Senior CFO Assistant · Online')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={requestBalanceSheetEmail}
                  className="px-2.5 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1ebe5d] text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Send className="w-3 h-3" />
                  {t('Bilanço', 'Report')}
                </button>
                <button
                  type="button"
                  onClick={() => setMailOpen(false)}
                  className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="px-3.5 py-2 bg-white dark:bg-[#12161E] border-b border-slate-200 dark:border-[#232A36] flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 overflow-x-auto">
                {(
                  [
                    { id: 'all', label: t('Tümü', 'All') },
                    { id: 'balance', label: t('Bilanço', 'Balance') },
                    { id: 'hr', label: t('İK', 'HR') },
                    { id: 'consulting', label: t('Danışmanlık', 'Advisory') },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setMailCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                      mailCategory === cat.id
                        ? 'bg-[#075E54] text-white'
                        : 'bg-slate-100 dark:bg-[#1A202B] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
              {unreadEmailsCount > 0 && (
                <button
                  type="button"
                  onClick={markAllEmailsRead}
                  className="text-[11px] font-semibold text-[#075E54] hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  {t('Tümünü Oku', 'Mark Read')}
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
              {selectedMail && (
                <div className="rounded-2xl rounded-tl-sm bg-white dark:bg-[#12161E] border border-slate-200 dark:border-[#232A36] shadow-xs p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2 border-b border-slate-100 dark:border-[#232A36] pb-2.5">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#075E54]">
                        {selectedMail.subject}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-1.5">
                        <span>{selectedMail.senderName}</span>
                        <span>·</span>
                        <span className="font-mono tabular-nums">
                          {new Date(selectedMail.timestamp).toLocaleTimeString('tr-TR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        <CheckCheck className="w-3.5 h-3.5 text-[#34B7F1]" />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteEmail(selectedMail.id)}
                      className="p-1.5 rounded-lg bg-slate-100 dark:bg-[#1A202B] text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                      title={t('Sil', 'Delete')}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {selectedMail.body}
                  </p>

                  {selectedMail.metrics && selectedMail.metrics.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      {selectedMail.metrics.map((met, idx) => (
                        <div
                          key={`${selectedMail.id}_m_${idx}`}
                          className="rounded-xl bg-slate-50 dark:bg-[#0E1219] border border-slate-200/80 dark:border-[#232A36] px-3 py-2"
                        >
                          <div className="text-[10px] font-medium text-slate-500 truncate">
                            {met.label}
                          </div>
                          <div
                            className={`font-mono font-bold text-xs sm:text-sm tabular-nums mt-0.5 ${
                              met.positive === true
                                ? 'text-emerald-700'
                                : met.positive === false
                                ? 'text-rose-600'
                                : 'text-slate-900 dark:text-white'
                            }`}
                          >
                            {met.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-1.5">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 px-1">
                  {t('Gelen Raporlar', 'Incoming Reports')} ({filteredEmails.length})
                </div>
                {filteredEmails.map((m) => {
                  const isSel = selectedMail?.id === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setActiveMailId(m.id);
                        if (!m.read) markEmailRead(m.id);
                      }}
                      className={`w-full p-3 rounded-xl border text-left transition-colors cursor-pointer flex items-center gap-3 ${
                        isSel
                          ? 'bg-[#DCF8C6] border-[#25D366]'
                          : 'bg-white dark:bg-[#12161E] border-slate-200 dark:border-[#232A36]'
                      }`}
                    >
                      <img
                        src={APP_IMAGES.assistantAvatar}
                        alt={m.senderName}
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 rounded-full object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {m.subject}
                          </span>
                          <span className="font-mono text-[10px] text-slate-500 shrink-0 tabular-nums">
                            {new Date(m.timestamp).toLocaleTimeString('tr-TR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 mt-0.5">
                          <span className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                            {m.body}
                          </span>
                          {!m.read ? (
                            <span className="w-2 h-2 rounded-full bg-[#25D366] shrink-0" />
                          ) : (
                            <CheckCheck className="w-3.5 h-3.5 text-[#34B7F1] shrink-0" />
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-3 bg-white dark:bg-[#12161E] border-t border-slate-200 dark:border-[#232A36] space-y-2">
              <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                {t('Hızlı Asistan Talimatları', 'Quick Assistant Commands')}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => sendExecutiveQuickReply('cashflow')}
                  className="px-2.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-[11px] font-semibold cursor-pointer text-left truncate"
                >
                  {t('Nakit Akışı Dökümü', 'Cashflow Summary')}
                </button>
                <button
                  type="button"
                  onClick={() => sendExecutiveQuickReply('credit')}
                  className="px-2.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-[11px] font-semibold cursor-pointer text-left truncate"
                >
                  {t('Kredi Limitimi Sor', 'Check Credit Line')}
                </button>
                <button
                  type="button"
                  onClick={() => sendExecutiveQuickReply('staff')}
                  className="px-2.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-[11px] font-semibold cursor-pointer text-left truncate"
                >
                  {t('Ekip Performansı', 'Team Performance')}
                </button>
                <button
                  type="button"
                  onClick={() => sendExecutiveQuickReply('approve')}
                  className="px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-[11px] font-semibold cursor-pointer text-left truncate"
                >
                  {t('Rapor Onaylandı ✓', 'Report Approved ✓')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Global Command Palette (Ctrl + K) */}
      <CommandPaletteModal
        open={cmdOpen}
        engine={engine}
        onClose={() => setCmdOpen(false)}
        onNavigate={(sec, opts) => {
          if (onNavigate) {
            onNavigate(sec, opts);
          } else {
            onSelectSection(sec);
            if (opts?.symbol) onQuickJumpSymbol(opts.symbol);
          }
        }}
      />

      {/* About, FAQ & Legal Modal */}
      <InfoCenterModal
        open={infoModalOpen}
        initialTab={infoModalTab}
        onClose={() => setInfoModalOpen(false)}
      />

      {/* Firebase Google Sign-In & Profile Modal */}
      <MemberProfileModal engine={engine} />

      {/* Real-Time Toast Notifications */}
      <div className="fixed bottom-16 lg:bottom-5 right-3 sm:right-5 z-40 flex flex-col gap-2 max-w-sm w-[calc(100vw-1.5rem)] pointer-events-none">
        {toasts.map((toastItem) => (
          <button
            key={toastItem.id}
            type="button"
            onClick={() => {
              if (toastItem.symbol) onQuickJumpSymbol(toastItem.symbol);
            }}
            className={`pointer-events-auto text-left rounded-xl px-4 py-3 border shadow-lg backdrop-blur-md transition-transform hover:scale-[1.01] ${
              toastItem.symbol ? 'cursor-pointer' : 'cursor-default'
            } ${
              toastItem.tone === 'success'
                ? 'bg-emerald-50/95 border-emerald-300 text-emerald-950'
                : toastItem.tone === 'error'
                ? 'bg-rose-50/95 border-rose-300 text-rose-950'
                : toastItem.tone === 'gold'
                ? 'bg-amber-50/95 border-amber-300 text-amber-950'
                : 'bg-white/95 border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold">{toastItem.title}</div>
              {toastItem.symbol && (
                <span className="text-[10px] font-mono font-bold text-amber-700 shrink-0 flex items-center gap-0.5">
                  {t('Grafik', 'Chart')} <ArrowUpRight className="w-3 h-3" />
                </span>
              )}
            </div>
            {toastItem.detail && (
              <div className="text-[11px] opacity-85 mt-0.5">{toastItem.detail}</div>
            )}
          </button>
        ))}
      </div>
      {/* Offline Mode Connectivity Indicator */}
      <OfflineIndicator />
    </div>
  );
};
