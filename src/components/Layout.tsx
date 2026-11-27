import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Bell,
  Building2,
  CandlestickChart,
  CheckCheck,
  Coins,
  Compass,
  Crown,
  Eye,
  EyeOff,
  Gamepad2,
  GraduationCap,
  HelpCircle,
  LayoutGrid,
  LogIn,
  LogOut,
  MessageSquare,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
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
import { GameJuiceOverlay } from './GameJuiceOverlay';
import { GlobalEmpireQuickDock } from './GlobalEmpireQuickDock';
import { InfoCenterModal, InfoModalTab } from './InfoCenterModal';
import { MemberProfileModal } from './MemberProfileModal';
import {
  InAppInterstitialAd,
  LiteProModeSwitch,
  PaywallCheckoutModal,
  PaywallIntent,
} from './MonetizationAndAds';
import { OfflineIndicator, PWAInstallButton } from './PWAInstallControls';
import { OnboardingTourModal } from './OnboardingTourModal';
import { VisualAppLauncherModal } from './VisualAppLauncherModal';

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
  accent: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', labelTr: 'Genel Bakış', labelEn: 'Overview', mobileTr: 'Ana', mobileEn: 'Home', accent: '#FCD535', icon: LayoutGrid },
  { id: 'trade', labelTr: 'Borsa & Vadeli', labelEn: 'Exchange', mobileTr: 'Borsa', mobileEn: 'Trade', accent: '#0ECB81', icon: CandlestickChart },
  { id: 'brokerage', labelTr: 'Aracı Kurum HQ', labelEn: 'Brokerage HQ', mobileTr: 'Kurum', mobileEn: 'HQ', accent: '#F5D37A', icon: ShieldCheck },
  { id: 'holding', labelTr: 'Holding & 3D Şehir', labelEn: 'Holding & 3D', mobileTr: 'Holding', mobileEn: 'Corp', accent: '#38BDF8', icon: Building2 },
  { id: 'game', labelTr: 'Oyun Arenası', labelEn: 'Game Arena', mobileTr: 'Arena', mobileEn: 'Arena', accent: '#F6465D', icon: Gamepad2 },
  { id: 'academy', labelTr: 'Akademi', labelEn: 'Academy', mobileTr: 'Akademi', mobileEn: 'Learn', accent: '#A855F7', icon: GraduationCap },
  { id: 'profile', labelTr: 'Profil & Kariyer', labelEn: 'Profile', mobileTr: 'Profil', mobileEn: 'Profile', accent: '#F472B6', icon: UserCheck },
];

// 6 essential mobile bottom navigation destinations including Arena
const MOBILE_BOTTOM_NAV_IDS: NavSection[] = ['dashboard', 'trade', 'holding', 'game', 'academy', 'profile'];
const MOBILE_BOTTOM_NAV_ITEMS = NAV_ITEMS.filter((item) => MOBILE_BOTTOM_NAV_IDS.includes(item.id));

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
    dayProgressPct,
    netWorthTry,
    leveragedMetrics,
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
    updateNotificationPrefs,
    sendTestWhatsAppNotification,
  } = engine;

  const { lang, setLang, privacyMode, togglePrivacyMode, maskMoney, t } = useAppSettings();
  const { user, profile, isMasterAdmin, authLoading, signInWithGoogle, signOutUser } = useAuth();
  const [cmdOpen, setCmdOpen] = useState(false);
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mailOpen, setMailOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mailCategory, setMailCategory] = useState<'all' | InboxEmail['category']>('all');
  const [activeMailId, setActiveMailId] = useState<string | null>(null);
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [infoModalTab, setInfoModalTab] = useState<InfoModalTab>('about');
  const [notifFilter, setNotifFilter] = useState<'all' | 'signal' | 'whale' | 'mine'>('all');
  const [notifTab, setNotifTab] = useState<'feed' | 'settings'>('feed');
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [paywallIntent, setPaywallIntent] = useState<PaywallIntent>('pro_mode');
  const [interstitialOpen, setInterstitialOpen] = useState(false);
  const [interstitialRewarded, setInterstitialRewarded] = useState(false);

  const openPaywall = (intent: PaywallIntent = 'pro_mode') => {
    setPaywallIntent(intent);
    setPaywallOpen(true);
  };

  // Allow reopening onboarding tour on explicit user demand (never auto-pop on arrival)
  useEffect(() => {
    const openTourHandler = () => setTourOpen(true);
    window.addEventListener('broker-open-tour', openTourHandler);
    return () => window.removeEventListener('broker-open-tour', openTourHandler);
  }, []);

  // Global listener so any nested view (Terminal, TradeHub, Store, Dashboard) can open the checkout paywall
  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<PaywallIntent>;
      openPaywall(custom.detail ?? 'pro_mode');
    };
    window.addEventListener('broker-open-paywall', handler);
    return () => window.removeEventListener('broker-open-paywall', handler);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
        setNotifOpen(false);
        setMailOpen(false);
        setMobileMenuOpen(false);
        setInfoModalOpen(false);
        setPaywallOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const openInfo = (tab: InfoModalTab) => {
    setMobileMenuOpen(false);
    setInfoModalTab(tab);
    setInfoModalOpen(true);
  };

  const openMailDrawer = (targetMailId?: string) => {
    setNotifOpen(false);
    setMobileMenuOpen(false);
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
    activeSection === 'brokerage'
      ? t('Aracı Kurum Genel Merkezi', 'Brokerage Command HQ')
      : activeSection === 'store'
      ? t('VIP & PRO Mağaza', 'VIP & PRO Store')
      : activeSection === 'wealth'
      ? t('Gelir Motorları', 'Wealth Engines')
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

  const isProModeActive = engine.hasPaidMembership && state.appMode === 'pro';

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#07090D] text-[#EDF0F5] flex">
      {/* =====================================================================
          DESKTOP FIXED LEFT SIDEBAR (Institutional Obsidian Rail)
          ===================================================================== */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-30 w-[256px] flex-col bg-[#0B0E14] border-r border-white/[0.07]">
        {/* Brand Header */}
        <div className="h-16 px-5 flex items-center border-b border-white/[0.07] shrink-0">
          <button
            type="button"
            onClick={() => onSelectSection('dashboard')}
            className="cursor-pointer text-left"
          >
            <BrandLogo size="sm" showSubtitle={false} />
          </button>
        </div>

        {/* Compact Live Balance Strip */}
        <div className="px-3 pt-3.5 pb-1 shrink-0">
          <button
            type="button"
            onClick={() => onSelectSection('profile')}
            className="w-full rounded-xl bg-[#10141D] hover:bg-[#141A26] border border-white/[0.07] px-3.5 py-2.5 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-[#848E9C]">
                {t('Net Servet', 'Net Worth')}
              </span>
              <span className="text-[10px] font-mono font-semibold text-[#F5D37A]">
                {isProModeActive ? 'PRO' : 'Lite'}
              </span>
            </div>
            <div className="font-mono font-extrabold text-[15px] text-white tabular-nums mt-0.5 truncate">
              {maskMoney(formatMoney(netWorthTry, state.currency, state.usdTryRate, true))}
            </div>
            <div className="flex items-center justify-between text-[11px] mt-1 pt-1 border-t border-white/[0.05]">
              <span className="text-[#848E9C]">{t('Kasa', 'Cash')}</span>
              <span className="font-mono font-bold text-[#F5D37A] tabular-nums">
                {maskMoney(formatMoney(state.cashTry, state.currency, state.usdTryRate, true))}
              </span>
            </div>
          </button>
        </div>

        {/* Clean Institutional Navigation Rail */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-5 no-scrollbar">
          {/* Primary Workspace Navigation */}
          <nav className="space-y-1" aria-label={t('Ana Menü', 'Main Navigation')}>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              const pendingListingReqs = state.zncFinance?.established
                ? (state.zncFinance.listingQueue?.length ?? 0)
                : 0;
              const badgeText =
                item.id === 'trade' && openOrdersCount > 0
                  ? String(openOrdersCount)
                  : item.id === 'brokerage'
                  ? !state.zncFinance?.established
                    ? t('KUR', 'NEW')
                    : pendingListingReqs > 0
                    ? String(pendingListingReqs)
                    : null
                  : item.id === 'holding' && state.activeLoans.length > 0
                  ? String(state.activeLoans.length)
                  : item.id === 'game' && claimableBadgesCount > 0
                  ? String(claimableBadgesCount)
                  : null;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={`group w-full h-11 px-3 rounded-xl flex items-center justify-between gap-2.5 text-left transition-all cursor-pointer border ${
                    active
                      ? 'bg-[#151C2B] border-[#FCD535]/45 text-white shadow-[0_4px_14px_-6px_rgba(252,213,53,0.3)]'
                      : 'bg-transparent border-transparent text-[#9AA6B8] hover:bg-white/[0.04] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                        active
                          ? 'gold-gradient text-[#07090D]'
                          : 'bg-white/[0.04] group-hover:bg-white/[0.08]'
                      }`}
                      style={!active ? { color: item.accent } : undefined}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                    </span>
                    <span
                      className={`font-display text-[13.5px] leading-none truncate ${
                        active ? 'font-extrabold text-[#FCD535]' : 'font-semibold'
                      }`}
                    >
                      {lang === 'en' ? item.labelEn : item.labelTr}
                    </span>
                  </span>

                  {badgeText && (
                    <span
                      className={`px-1.5 py-0.5 rounded-md font-mono text-[10px] font-bold tabular-nums leading-none shrink-0 ${
                        active
                          ? 'bg-[#FCD535]/20 text-[#FCD535]'
                          : 'bg-white/[0.07] text-[#C8D0DC]'
                      }`}
                    >
                      {badgeText}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Secondary Ecosystem Shortcuts */}
          <div className="pt-3 border-t border-white/[0.06] space-y-1">
            <button
              type="button"
              onClick={() => onSelectSection('wealth')}
              className={`w-full h-10 px-3 rounded-xl flex items-center justify-between gap-2 text-left text-[13px] font-semibold transition-colors cursor-pointer ${
                activeSection === 'wealth'
                  ? 'bg-[#151C2B] text-[#0ECB81]'
                  : 'text-[#8D98A9] hover:bg-white/[0.04] hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Coins className="w-4 h-4 text-[#0ECB81] shrink-0" />
                <span className="truncate">{t('Gelir Motorları', 'Wealth Engines')}</span>
              </span>
              <span className="text-[10px] font-mono font-bold text-[#0ECB81]">+NAKİT</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectSection('store')}
              className={`w-full h-10 px-3 rounded-xl flex items-center justify-between gap-2 text-left text-[13px] font-semibold transition-colors cursor-pointer ${
                activeSection === 'store'
                  ? 'bg-[#151C2B] text-[#FCD535]'
                  : 'text-[#8D98A9] hover:bg-white/[0.04] hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Crown className="w-4 h-4 text-[#FCD535] shrink-0" />
                <span className="truncate">{t('PRO & VIP Mağaza', 'PRO Store')}</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => setLauncherOpen(true)}
              className="w-full h-10 px-3 rounded-xl flex items-center justify-between gap-2 text-left text-[13px] font-semibold text-[#8D98A9] hover:bg-white/[0.04] hover:text-white transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5 truncate">
                <Sparkles className="w-4 h-4 text-sky-400 shrink-0" />
                <span className="truncate">{t('Tüm Modüller (16)', 'All Modules')}</span>
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
            </button>

            {isMasterAdmin && (
              <button
                type="button"
                onClick={() => onSelectSection('admin')}
                className={`w-full h-10 px-3 rounded-xl flex items-center gap-2.5 text-left text-[13px] font-semibold transition-colors cursor-pointer ${
                  activeSection === 'admin'
                    ? 'bg-[#F6465D]/15 text-[#F6465D]'
                    : 'text-[#F6465D]/85 hover:bg-[#F6465D]/10 hover:text-[#F6465D]'
                }`}
              >
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span className="truncate">{t('Admin Veri Merkezi', 'Admin Console')}</span>
              </button>
            )}

            <div className="grid grid-cols-2 gap-1.5 pt-2">
              <button
                type="button"
                onClick={() => setTourOpen(true)}
                className="h-8 rounded-lg bg-[#101521] hover:bg-[#161D2C] border border-white/[0.06] text-[11px] font-semibold text-[#9AA6B8] hover:text-white flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Compass className="w-3.5 h-3.5 text-[#FCD535]" />
                <span>{t('Hızlı Tur', 'Tour')}</span>
              </button>
              <button
                type="button"
                onClick={() => openInfo('about')}
                className="h-8 rounded-lg bg-[#101521] hover:bg-[#161D2C] border border-white/[0.06] text-[11px] font-semibold text-[#9AA6B8] hover:text-white flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <HelpCircle className="w-3.5 h-3.5 text-sky-400" />
                <span>{t('Rehber', 'Guide')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar Footer: Mode Switch + Compact Controls + Account */}
        <div className="p-3 border-t border-white/[0.07] space-y-2.5 shrink-0 bg-[#090C11]">
          <LiteProModeSwitch engine={engine} onRequestUpgrade={openPaywall} />

          {/* Single-row Preferences: Currency + Language + Sound */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleCurrency}
              className="h-8 px-2.5 rounded-lg bg-[#121722] hover:bg-[#192030] border border-white/[0.07] text-[11px] font-mono font-bold text-[#EDF0F5] cursor-pointer transition-colors"
              title={t('Para birimini değiştir', 'Switch currency')}
            >
              {state.currency === 'TRY' ? '₺ TRY' : '$ USD'}
            </button>

            <div
              data-no-i18n="true"
              role="group"
              aria-label="Language"
              className="flex-1 grid grid-cols-2 gap-0.5 p-0.5 rounded-lg bg-[#121722] border border-white/[0.07]"
            >
              <button
                type="button"
                onClick={() => setLang('tr')}
                className={`h-7 rounded-md text-[10px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                  lang === 'tr' ? 'bg-[#1F2737] text-[#F5D37A]' : 'text-[#848E9C] hover:text-white'
                }`}
              >
                <TurkeyFlag className="w-3.5 h-2.5 rounded-[2px]" />
                <span>TR</span>
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`h-7 rounded-md text-[10px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                  lang === 'en' ? 'bg-[#1F2737] text-[#F5D37A]' : 'text-[#848E9C] hover:text-white'
                }`}
              >
                <UkFlag className="w-3.5 h-2.5 rounded-[2px]" />
                <span>EN</span>
              </button>
            </div>

            <button
              type="button"
              onClick={toggleSound}
              className="w-8 h-8 rounded-lg bg-[#121722] hover:bg-[#192030] border border-white/[0.07] text-[#8D98A9] hover:text-white flex items-center justify-center cursor-pointer transition-colors shrink-0"
              title={state.soundEnabled ? t('Sesi kapat', 'Mute') : t('Sesi aç', 'Unmute')}
            >
              {state.soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
          </div>

          <PWAInstallButton variant="sidebar" />

          {/* Minimal Account Row */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => onSelectSection('profile')}
              className="flex items-center gap-2 min-w-0 flex-1 text-left hover:opacity-90 cursor-pointer"
            >
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-full object-cover shrink-0 border border-white/15"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-[#192030] border border-white/10 text-[#F5D37A] font-display font-bold text-[11px] flex items-center justify-center shrink-0">
                  {displayName.slice(0, 2).toUpperCase()}
                </div>
              )}
              <span className="text-xs font-semibold text-[#D6DCE6] truncate">{displayName}</span>
            </button>

            {user ? (
              <button
                type="button"
                onClick={signOutUser}
                disabled={authLoading}
                className="w-7 h-7 rounded-lg bg-[#121722] hover:bg-rose-500/15 border border-white/[0.07] text-[#8D98A9] hover:text-rose-400 flex items-center justify-center cursor-pointer shrink-0 transition-colors"
                title={t('Oturumu Kapat', 'Sign Out')}
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={signInWithGoogle}
                disabled={authLoading}
                className="h-7 px-2.5 rounded-lg bg-[#161D2B] hover:bg-[#1F293D] border border-white/10 text-[#F5D37A] text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
              >
                <LogIn className="w-3 h-3" />
                <span>{t('Giriş', 'Sign In')}</span>
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* =====================================================================
          MAIN WORKSPACE COLUMN
          ===================================================================== */}
      <div className="flex-1 min-w-0 lg:pl-[256px] flex flex-col min-h-screen">
        {/* ===================================================================
            ULTRA-CLEAN ZERO-OVERLAP EXECUTIVE TOP BAR
            =================================================================== */}
        <header className="app-top-header sticky top-0 z-20 h-14 lg:h-16 bg-[#0B0E14]/95 backdrop-blur-xl border-b border-white/[0.07]">
          <div className="h-full max-w-[1440px] mx-auto safe-area-x sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-3">
            {/* LEFT ZONE: Mobile BrandLogo | Desktop Page Title + Slim Day Counter */}
            <div className="flex items-center gap-2.5 min-w-0 shrink-0">
              <button
                type="button"
                onClick={() => onSelectSection('dashboard')}
                className="lg:hidden cursor-pointer shrink-0"
              >
                <BrandLogo size="sm" showSubtitle={false} />
              </button>

              <div className="hidden lg:flex items-center gap-3 min-w-0">
                <h1 className="font-display font-extrabold text-lg xl:text-xl text-white tracking-tight truncate max-w-[190px] xl:max-w-[260px]">
                  {currentTitle}
                </h1>
                <span className="h-4 w-px bg-white/[0.1] shrink-0" />
                <div className="flex items-center gap-2 px-2.5 h-8 rounded-lg bg-[#111722] border border-white/[0.08] shrink-0">
                  <span className="text-xs font-extrabold font-mono text-[#FCD535] whitespace-nowrap">
                    {t(`GÜN ${state.day}`, `DAY ${state.day}`)}
                  </span>
                  <div className="w-14 xl:w-20 h-1.5 rounded-full bg-[#1D2536] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#FCD535] to-[#0ECB81] transition-all duration-300"
                      style={{ width: `${Math.max(4, Math.min(100, dayProgressPct))}%` }}
                    />
                  </div>
                </div>
                <span
                  className="hidden 2xl:inline-flex items-center gap-1.5 text-xs font-mono text-[#9CA7B8] whitespace-nowrap shrink-0"
                  title={binanceConnected ? t('Canlı piyasa verisi aktif', 'Live market feed active') : t('Simülasyon modu', 'Simulation mode')}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      binanceConnected ? 'bg-[#0ECB81]' : 'bg-[#F5D37A]'
                    }`}
                  />
                  <span>{binanceConnected ? t('Canlı', 'Live') : t('Sim', 'Sim')}</span>
                </span>
              </div>
            </div>

            {/* CENTER ZONE (Desktop): Flexible Command Search (Never Collides) */}
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="hidden lg:flex flex-1 max-w-[340px] min-w-[140px] items-center justify-between gap-2 h-9 px-3 rounded-xl bg-[#111620] hover:bg-[#151C29] border border-white/[0.08] hover:border-white/[0.15] text-xs text-[#9CA7B8] transition-all cursor-pointer"
            >
              <span className="flex items-center gap-2 min-w-0">
                <Search className="w-4 h-4 text-[#8D98A9] shrink-0" />
                <span className="truncate">
                  {t('Hisse, coin veya parite ara...', 'Search stocks, crypto or FX...')}
                </span>
              </span>
              <kbd className="px-1.5 py-0.5 rounded bg-[#090C11] border border-white/[0.08] font-mono text-[10px] text-[#848E9C] shrink-0">
                ⌘K
              </kbd>
            </button>

            {/* RIGHT ZONE: Aligned, Uncluttered Controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              {/* Interactive Platform Guide Button */}
              <button
                type="button"
                onClick={() => {
                  setInfoModalTab('guide');
                  setInfoModalOpen(true);
                }}
                className="h-9 px-2.5 rounded-xl bg-[#121722] hover:bg-[#192030] border border-white/[0.08] text-[#C8D0DC] hover:text-[#F5D37A] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0"
                title={t('Nasıl Kullanılır Rehberi', 'How to Use Guide')}
              >
                <Compass className="w-4 h-4 text-[#F5D37A] shrink-0" />
                <span className="hidden xl:inline">{t('Rehber', 'Guide')}</span>
              </button>

              {/* Visual Hub 16-Card Launcher Trigger */}
              <button
                type="button"
                onClick={() => setLauncherOpen(true)}
                className="h-9 px-2.5 sm:px-3 rounded-xl bg-[#FCD535]/15 hover:bg-[#FCD535]/25 border border-[#FCD535]/40 text-[#FCD535] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap shrink-0"
                title={t('Hızlı Modül Menüsü', 'Quick Module Launcher')}
              >
                <LayoutGrid className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">{t('Modüller', 'Hub')}</span>
              </button>

              {/* Mobile-only Search Icon */}
              <button
                type="button"
                onClick={() => setCmdOpen(true)}
                className="lg:hidden w-9 h-9 rounded-xl bg-[#121722] hover:bg-[#192030] border border-white/[0.08] text-[#C8D0DC] flex items-center justify-center cursor-pointer transition-colors shrink-0"
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
              </button>

              {/* Desktop Balance Privacy Mode Toggle */}
              <button
                type="button"
                onClick={togglePrivacyMode}
                className={`hidden md:flex w-9 h-9 rounded-xl border items-center justify-center cursor-pointer transition-colors shrink-0 ${
                  privacyMode
                    ? 'bg-[#FCD535]/20 border-[#FCD535]/55 text-[#FCD535]'
                    : 'bg-[#121722] hover:bg-[#192030] border-white/[0.08] text-[#C8D0DC] hover:text-white'
                }`}
                title={
                  privacyMode
                    ? t('Gizlilik Modu Açık', 'Privacy Mode On')
                    : t('Bakiyeleri Gizle', 'Hide Balances')
                }
                aria-label={t('Bakiye Gizlilik Modu', 'Balance Privacy Mode')}
              >
                {privacyMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>

              {/* Desktop Executive Messages Button */}
              <button
                type="button"
                onClick={() => openMailDrawer()}
                className="hidden lg:flex relative w-9 h-9 rounded-xl bg-[#111620] hover:bg-[#171E2C] border border-white/[0.08] text-[#C8D0DC] hover:text-white items-center justify-center cursor-pointer transition-colors shrink-0"
                title={t('Şirket Mesajları', 'Executive Desk')}
              >
                <MessageSquare className="w-4 h-4" />
                {unreadEmailsCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#0ECB81] text-[#07090D] text-[10px] font-mono font-extrabold flex items-center justify-center tabular-nums">
                    {unreadEmailsCount}
                  </span>
                )}
              </button>

              {/* Notifications Bell */}
              <button
                type="button"
                onClick={() => {
                  setMailOpen(false);
                  setMobileMenuOpen(false);
                  setNotifOpen((v) => !v);
                  markAllNotificationsRead();
                }}
                className="relative w-9 h-9 rounded-xl bg-[#121722] hover:bg-[#192030] border border-white/[0.08] text-[#C8D0DC] hover:text-white flex items-center justify-center cursor-pointer transition-colors shrink-0"
                title={t('Bildirimler & Sinyaller', 'Signals & Alerts')}
              >
                <Bell className="w-4 h-4" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#F6465D] text-white text-[10px] font-mono font-extrabold flex items-center justify-center tabular-nums">
                    {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                  </span>
                )}
              </button>

              {/* Mobile-only Quick Utility & Settings Trigger */}
              <button
                type="button"
                onClick={() => {
                  setNotifOpen(false);
                  setMailOpen(false);
                  setMobileMenuOpen(true);
                }}
                className="lg:hidden relative w-9 h-9 rounded-xl bg-[#121722] hover:bg-[#192030] border border-white/[0.08] text-[#C8D0DC] hover:text-white flex items-center justify-center cursor-pointer transition-colors shrink-0"
                aria-label={t('Menü ve Ayarlar', 'Menu & Settings')}
              >
                <SlidersHorizontal className="w-4 h-4" />
                {unreadEmailsCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#0ECB81]" />
                )}
              </button>

              {/* Desktop Primary Action CTA */}
              {activeSection !== 'trade' && (
                <button
                  type="button"
                  onClick={() =>
                    onNavigate
                      ? onNavigate('trade', { tradeTab: 'terminal' })
                      : onSelectSection('trade')
                  }
                  className="hidden lg:inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl gold-gradient text-[#07090D] font-bold text-xs shadow-sm hover:brightness-105 cursor-pointer transition-all whitespace-nowrap shrink-0"
                >
                  <CandlestickChart className="w-4 h-4 shrink-0" />
                  <span>{t('İşlem Aç', 'Trade')}</span>
                </button>
              )}
            </div>
          </div>

          {/* Ultra-Slim 2.5px Mobile Day Progress Hairline */}
          <div
            className="lg:hidden absolute bottom-0 inset-x-0 h-[2.5px] bg-white/[0.06] overflow-hidden"
            title={`${t('Gün', 'Day')} ${state.day} · %${Math.round(dayProgressPct)}`}
          >
            <div
              className="h-full bg-gradient-to-r from-[#FCD535] to-[#0ECB81] transition-all duration-300"
              style={{ width: `${Math.max(4, Math.min(100, dayProgressPct))}%` }}
            />
          </div>
        </header>

        {/* Main Content Canvas (Portrait & Landscape Safe-Area Aware) */}
        <main className="app-main-canvas flex-1 w-full max-w-[1440px] mx-auto safe-area-x sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 lg:pb-10">
          {children}
        </main>

        {/* ===================================================================
            INSTITUTIONAL MULTI-COLUMN FINANCIAL FOOTER
            =================================================================== */}
        <footer className="border-t border-white/[0.08] mt-auto pb-20 lg:pb-0 bg-[#080B11]">
          <div className="max-w-[1440px] mx-auto safe-area-x sm:px-6 lg:px-8 py-8 sm:py-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-8 border-b border-white/[0.07]">
              {/* Col 1: Brand Identity & Quick Preferences (4 Cols) */}
              <div className="lg:col-span-4 space-y-3.5">
                <button
                  type="button"
                  onClick={() => onSelectSection('dashboard')}
                  className="cursor-pointer text-left"
                >
                  <BrandLogo size="sm" showSubtitle={false} />
                </button>
                <p className="text-xs text-[#8D98A9] leading-relaxed max-w-sm">
                  {t(
                    'BIST 100, küresel kripto, emtia ve vadeli piyasaları kurumsal aracı kurum yönetimi, 3D holding simülasyonu ve sertifikalı finans akademisiyle birleştiren yeni nesil işlem platformu.',
                    'Next-generation financial simulation combining BIST 100, global crypto, commodities, brokerage management, 3D holding strategy, and certified market education.'
                  )}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={toggleCurrency}
                    className="h-8 px-3 rounded-lg bg-[#111622] hover:bg-[#192132] border border-white/[0.08] text-xs font-mono font-bold text-[#F5D37A] cursor-pointer transition-colors"
                  >
                    {state.currency === 'TRY' ? '₺ TRY (TL)' : '$ USD'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLang(lang === 'tr' ? 'en' : 'tr')}
                    className="h-8 px-3 rounded-lg bg-[#111622] hover:bg-[#192132] border border-white/[0.08] text-xs font-bold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    {lang === 'tr' ? (
                      <>
                        <TurkeyFlag className="w-3.5 h-2.5 rounded-[2px]" />
                        <span>Türkçe</span>
                      </>
                    ) : (
                      <>
                        <UkFlag className="w-3.5 h-2.5 rounded-[2px]" />
                        <span>English</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={togglePrivacyMode}
                    className="h-8 px-3 rounded-lg bg-[#111622] hover:bg-[#192132] border border-white/[0.08] text-xs font-semibold text-[#9AA6B8] hover:text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    {privacyMode ? <EyeOff className="w-3.5 h-3.5 text-[#FCD535]" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{privacyMode ? t('Bakiye Gizli', 'Hidden') : t('Gizlilik', 'Privacy')}</span>
                  </button>
                </div>
              </div>

              {/* Col 2: Exchange & Trading Desks (3 Cols) */}
              <div className="lg:col-span-3 space-y-3">
                <div className="font-display font-bold text-xs text-white tracking-tight">
                  {t('Piyasalar & İşlem Masaları', 'Markets & Trading Desks')}
                </div>
                <ul className="space-y-2 text-xs text-[#8D98A9]">
                  <li>
                    <button
                      type="button"
                      onClick={() => onNavigate ? onNavigate('trade', { tradeTab: 'terminal' }) : onSelectSection('trade')}
                      className="hover:text-[#F5D37A] transition-colors cursor-pointer"
                    >
                      {t('Borsa & 125x Vadeli Terminal', 'Exchange & 125x Futures')}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onSelectSection('brokerage')}
                      className="hover:text-[#F5D37A] transition-colors cursor-pointer"
                    >
                      {t('Aracı Kurum Genel Merkezi', 'Brokerage Command HQ')}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onNavigate ? onNavigate('trade', { tradeTab: 'scanner' }) : onSelectSection('trade')}
                      className="hover:text-[#F5D37A] transition-colors cursor-pointer"
                    >
                      {t('Canlı Piyasa Tarayıcı & Sinyaller', 'Live Scanner & Signals')}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onNavigate ? onNavigate('trade', { tradeTab: 'portfolio' }) : onSelectSection('trade')}
                      className="hover:text-[#F5D37A] transition-colors cursor-pointer"
                    >
                      {t('Portföy & Sharpe Analizi', 'Portfolio & Sharpe Report')}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onNavigate ? onNavigate('trade', { tradeTab: 'baskets' }) : onSelectSection('trade')}
                      className="hover:text-[#F5D37A] transition-colors cursor-pointer"
                    >
                      {t('Tematik Yatırım Sepetleri', 'Thematic Asset Baskets')}
                    </button>
                  </li>
                </ul>
              </div>

              {/* Col 3: Holding, Arena & Academy (3 Cols) */}
              <div className="lg:col-span-3 space-y-3">
                <div className="font-display font-bold text-xs text-white tracking-tight">
                  {t('Holding, Arena & Akademi', 'Holding, Arena & Academy')}
                </div>
                <ul className="space-y-2 text-xs text-[#8D98A9]">
                  <li>
                    <button
                      type="button"
                      onClick={() => onNavigate ? onNavigate('holding', { holdingTab: 'city3d' }) : onSelectSection('holding')}
                      className="hover:text-[#F5D37A] transition-colors cursor-pointer"
                    >
                      {t('Holding HQ & 3D Finans Şehri', 'Holding HQ & 3D Metropolis')}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onNavigate ? onNavigate('game', { gameTab: 'rush' }) : onSelectSection('game')}
                      className="hover:text-[#F5D37A] transition-colors cursor-pointer"
                    >
                      {t('Oyun Arenası & 60FPS Modlar', 'Game Arena & 60FPS Modes')}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onNavigate ? onNavigate('academy', { academyTab: 'learn' }) : onSelectSection('academy')}
                      className="hover:text-[#F5D37A] transition-colors cursor-pointer"
                    >
                      {t('Ders Yolu & Sertifika Kampüsü', 'Skill Roadmap & Certification')}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onSelectSection('wealth')}
                      className="hover:text-[#F5D37A] transition-colors cursor-pointer"
                    >
                      {t('Küresel Gelir Motorları', 'Global Wealth Engines')}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onSelectSection('store')}
                      className="hover:text-[#F5D37A] transition-colors cursor-pointer"
                    >
                      {t('PRO & VIP Üyelik Mağazası', 'PRO & VIP Membership Store')}
                    </button>
                  </li>
                </ul>
              </div>

              {/* Col 4: Institutional & Support (2 Cols) */}
              <div className="lg:col-span-2 space-y-3">
                <div className="font-display font-bold text-xs text-white tracking-tight">
                  {t('Kurumsal & Destek', 'Corporate & Support')}
                </div>
                <ul className="space-y-2 text-xs text-[#8D98A9]">
                  <li>
                    <button
                      type="button"
                      onClick={() => openInfo('about')}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      {t('Hakkımızda', 'About Platform')}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => openInfo('faq')}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      {t('Sıkça Sorulan Sorular', 'FAQ & Help')}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => openInfo('legal')}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      {t('Yasal Uyarı & KVKK', 'Legal & Privacy')}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => openInfo('contact')}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      {t('İletişim Merkezi', 'Contact Support')}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setTourOpen(true)}
                      className="hover:text-[#F5D37A] transition-colors cursor-pointer"
                    >
                      {t('Platform Hızlı Turu', 'Interactive Tour')}
                    </button>
                  </li>
                </ul>
              </div>
            </div>

            {/* Bottom Legal & Compliance Strip */}
            <div className="pt-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-[11px] text-[#6E7A8C]">
              <div className="space-y-0.5">
                <div>
                  © {new Date().getFullYear()}{' '}
                  <strong className="text-[#CBD5E1] font-semibold">BrokerAcademy Financial Systems</strong> ·{' '}
                  {t('Tüm hakları saklıdır.', 'All rights reserved.')}
                </div>
                <div className="text-[10.5px] text-[#5B6678]">
                  {t(
                    'Uyarı: Bu platform tamamen eğitim ve simülasyon amaçlı sanal işlem ortamıdır; burada yer alan veriler yatırım danışmanlığı kapsamında değildir.',
                    'Disclaimer: This platform is an educational virtual trading simulator; no data or signal herein constitutes financial or investment advice.'
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0 font-mono text-[10.5px] text-[#7D8899]">
                <button
                  type="button"
                  onClick={() => setCmdOpen(true)}
                  className="px-2.5 py-1 rounded-lg bg-[#101520] hover:bg-[#171F30] border border-white/[0.08] text-[#B4C0D3] hover:text-[#F5D37A] cursor-pointer transition-colors"
                >
                  {t('Hızlı Arama', 'Quick Search')} · ⌘K
                </button>
                <button
                  type="button"
                  onClick={() => setLauncherOpen(true)}
                  className="px-2.5 py-1 rounded-lg bg-[#101520] hover:bg-[#171F30] border border-white/[0.08] text-[#B4C0D3] hover:text-white cursor-pointer transition-colors"
                >
                  {t('16 Modül', '16 Modules')}
                </button>
              </div>
            </div>
          </div>
        </footer>
      </div>

      {/* =====================================================================
          MOBILE BOTTOM NAVIGATION BAR (<lg) — PORTRAIT & LANDSCAPE OPTIMIZED
          ===================================================================== */}
      <nav className="app-mobile-nav lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#0B0E14]/96 backdrop-blur-xl border-t border-white/[0.08] px-1.5 pt-1 safe-area-bottom grid grid-cols-6 gap-0.5 shadow-[0_-8px_28px_rgba(0,0,0,0.55)]">
        {MOBILE_BOTTOM_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          const badgeCount =
            item.id === 'trade'
              ? openOrdersCount
              : item.id === 'holding'
              ? state.activeLoans.length
              : 0;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              className={`relative min-h-[46px] py-1 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-all cursor-pointer active:scale-95 ${
                active
                  ? 'text-[#F5D37A] bg-white/[0.06]'
                  : 'text-[#848E9C] hover:text-[#EAECEF]'
              }`}
            >
              <span className="relative flex items-center justify-center">
                <Icon className="w-5 h-5" />
                {badgeCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[14px] h-[14px] px-1 rounded-full bg-[#0ECB81] text-[#07090D] text-[9px] font-mono font-extrabold flex items-center justify-center tabular-nums">
                    {badgeCount > 9 ? '9+' : badgeCount}
                  </span>
                )}
              </span>
              <span className="truncate max-w-full px-0.5 leading-none tracking-tight">
                {lang === 'en' ? item.mobileEn : item.mobileTr}
              </span>
              {active && <span className="w-4 h-[2px] rounded-full bg-[#F5D37A]" />}
            </button>
          );
        })}
      </nav>

      {/* =====================================================================
          MOBILE QUICK UTILITY & SETTINGS DRAWER (Keeps Mobile Top Bar Clean!)
          ===================================================================== */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex justify-end"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-full max-w-xs bg-[#0B0E14] border-l border-white/[0.08] h-full flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 h-14 border-b border-white/[0.08] flex items-center justify-between">
              <span className="font-display font-bold text-sm text-white">
                {t('Hızlı Menü & Ayarlar', 'Quick Menu & Settings')}
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="w-8 h-8 rounded-lg bg-[#141A26] text-[#8D98A9] hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {/* Account & Net Worth Summary */}
              <div className="rounded-xl bg-[#111620] border border-white/[0.08] p-3.5 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  {user?.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={displayName}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full object-cover border border-white/15"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-[#1B2333] text-[#F5D37A] font-bold text-xs flex items-center justify-center">
                      {displayName.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-white truncate">{displayName}</div>
                    <div className="font-mono text-[11px] font-bold text-[#F5D37A] tabular-nums">
                      {formatMoney(netWorthTry, state.currency, state.usdTryRate, true)}
                    </div>
                  </div>
                </div>
                {user ? (
                  <button
                    type="button"
                    onClick={signOutUser}
                    disabled={authLoading}
                    className="w-full h-8 rounded-lg bg-[#181F2E] hover:bg-rose-500/15 border border-white/[0.08] text-xs font-semibold text-[#C8D0DC] hover:text-rose-400 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{t('Oturumu Kapat', 'Sign Out')}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={signInWithGoogle}
                    disabled={authLoading}
                    className="w-full h-8 rounded-lg gold-gradient text-[#07090D] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>{t('Google ile Oturum Aç', 'Sign In with Google')}</span>
                  </button>
                )}
              </div>

              {/* Preferences */}
              <div className="space-y-2">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#647082]">
                  {t('Tercihler', 'Preferences')}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={toggleCurrency}
                    className="h-9 rounded-xl bg-[#111620] border border-white/[0.08] text-xs font-mono font-bold text-white cursor-pointer"
                  >
                    {state.currency === 'TRY' ? '₺ TRY' : '$ USD'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLang(lang === 'tr' ? 'en' : 'tr')}
                    className="h-9 rounded-xl bg-[#111620] border border-white/[0.08] text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {lang === 'tr' ? (
                      <>
                        <TurkeyFlag className="w-4 h-3 rounded-[2px]" /> TR
                      </>
                    ) : (
                      <>
                        <UkFlag className="w-4 h-3 rounded-[2px]" /> EN
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={toggleSound}
                    className="h-9 rounded-xl bg-[#111620] border border-white/[0.08] text-xs font-semibold text-[#C8D0DC] flex items-center justify-center gap-1 cursor-pointer"
                  >
                    {state.soundEnabled ? (
                      <Volume2 className="w-4 h-4 text-[#0ECB81]" />
                    ) : (
                      <VolumeX className="w-4 h-4 text-[#848E9C]" />
                    )}
                  </button>
                </div>
                <PWAInstallButton variant="sidebar" />
              </div>

              {/* Illustrated 2-Column Visual Banner Card Grid for Mobile Drawer */}
              <div className="space-y-2">
                <div className="flex items-center justify-between pb-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E7A8C]">
                    {t('Görsel Modül Kartları', 'Visual Module Cards')}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setLauncherOpen(true);
                    }}
                    className="text-[11px] font-extrabold text-[#FCD535] flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    {t('Tümü (16)', 'All (16)')}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {[
                    {
                      id: 'znc',
                      label: t('Aracı Kurum HQ', 'Brokerage HQ'),
                      sub: state.zncFinance?.established
                        ? t('Müdür & Listeleme', 'GM & Listings')
                        : t('Kurum Kur', 'Launch HQ'),
                      img: APP_IMAGES.zncHqSkyline,
                      accent: '#FCD535',
                      icon: Building2,
                      onClick: () => {
                        setMobileMenuOpen(false);
                        onSelectSection('brokerage');
                      },
                    },
                    {
                      id: 'game',
                      label: t('Oyun Arenası', 'Game Arena'),
                      sub: '60FPS · Boss',
                      img: APP_IMAGES.duelArena,
                      accent: '#38BDF8',
                      icon: Gamepad2,
                      onClick: () => {
                        setMobileMenuOpen(false);
                        onSelectSection('game');
                      },
                    },
                    {
                      id: 'wealth',
                      label: t('Gelir Motorları', 'Wealth'),
                      sub: '+NAKİT',
                      img: APP_IMAGES.wealthBaskets,
                      accent: '#0ECB81',
                      icon: Coins,
                      onClick: () => {
                        setMobileMenuOpen(false);
                        onSelectSection('wealth');
                      },
                    },
                    {
                      id: 'mail',
                      label: t('Şirket Mesajları', 'Exec Desk'),
                      sub: unreadEmailsCount > 0 ? `${unreadEmailsCount} ${t('Yeni', 'New')}` : 'WhatsApp',
                      img: APP_IMAGES.holdingBoardroom,
                      accent: '#25D366',
                      icon: MessageSquare,
                      onClick: () => openMailDrawer(),
                    },
                    {
                      id: 'store',
                      label: t('PRO Mağaza', 'PRO Store'),
                      sub: t('VIP & Reklamsız', 'VIP Ad-Free'),
                      img: APP_IMAGES.vipCard,
                      accent: '#FCD535',
                      icon: Crown,
                      onClick: () => {
                        setMobileMenuOpen(false);
                        onSelectSection('store');
                      },
                    },
                    ...(isMasterAdmin
                      ? [
                          {
                            id: 'admin',
                            label: t('Admin Paneli', 'Admin'),
                            sub: t('Sistem', 'Control'),
                            img: APP_IMAGES.adminCenter,
                            accent: '#F6465D',
                            icon: ShieldAlert,
                            onClick: () => {
                              setMobileMenuOpen(false);
                              onSelectSection('admin');
                            },
                          },
                        ]
                      : []),
                  ].map((card) => {
                    const Icon = card.icon;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={card.onClick}
                        className="banner-card-fx group relative h-[76px] rounded-xl overflow-hidden border border-white/12 hover:border-[#FCD535]/60 p-2.5 flex flex-col justify-between text-left cursor-pointer"
                      >
                        <img
                          src={card.img}
                          alt={card.label}
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover opacity-42"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#060910]/96 via-[#0A101D]/78 to-[#090D16]/45" />
                        <div className="relative z-10 flex items-center justify-between gap-1">
                          <span
                            className="w-6 h-6 rounded-lg bg-[#0A0F1A]/85 border flex items-center justify-center"
                            style={{ borderColor: `${card.accent}55`, color: card.accent }}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </span>
                          <span
                            className="text-[9px] font-mono font-extrabold px-1.5 py-0.5 rounded bg-[#070B13]/85"
                            style={{ color: card.accent }}
                          >
                            {card.sub}
                          </span>
                        </div>
                        <span className="relative z-10 font-display font-extrabold text-[11.5px] text-white truncate">
                          {card.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => openInfo('about')}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#111620] hover:bg-[#171E2C] border border-white/[0.08] text-xs font-bold text-[#C8D0DC] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4 text-sky-400" />
                  <span>{t('Rehber, Kurallar & Yasal Bilgi', 'Guide, Rules & Legal Info')}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          COMPACT NON-BLOCKING EXECUTIVE MESSAGE BAR
          ===================================================================== */}
      {latestExecutiveBanner && !mailOpen && (
        <div className="fixed top-[68px] right-3 sm:right-5 z-40 w-[min(310px,calc(100vw-1.5rem))] animate-page-enter">
          <div
            className={`rounded-xl shadow-[0_10px_28px_rgba(0,0,0,0.55)] backdrop-blur-xl px-3 py-2 border flex items-center gap-2.5 ${
              state.notificationPrefs?.whatsappStyle !== false
                ? 'bg-[#111B21]/95 border-[#25D366]/45'
                : 'bg-[#111620]/95 border-white/[0.14]'
            }`}
          >
            <button
              type="button"
              onClick={() => openMailDrawer(latestExecutiveBanner.id)}
              className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
            >
              <span className="w-7 h-7 rounded-full bg-[#25D366] text-[#07150E] flex items-center justify-center shrink-0">
                <MessageSquare className="w-3.5 h-3.5 fill-current" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-extrabold text-[#25D366] truncate">
                    {latestExecutiveBanner.senderName}
                  </span>
                  <span className="text-[9px] font-mono text-[#8696A0] shrink-0">
                    {new Date(latestExecutiveBanner.timestamp).toLocaleTimeString('tr-TR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <div className="text-[11px] text-[#E9EDEF] font-medium truncate">
                  {latestExecutiveBanner.subject}
                </div>
              </div>
            </button>
            <button
              type="button"
              onClick={dismissExecutiveBanner}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08] cursor-pointer shrink-0"
              aria-label="Close"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          NOTIFICATION CENTER DRAWER (Native Obsidian)
          ===================================================================== */}
      {notifOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end"
          onClick={() => setNotifOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#0D1118] border-l border-white/[0.08] h-full flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-white/[0.08] space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display font-bold text-sm text-white flex items-center gap-2">
                    <Bell className="w-4 h-4 text-[#25D366]" />
                    {t('Bildirim Merkezi & WhatsApp Ayarları', 'Notifications & WhatsApp Style')}
                  </h3>
                  <p className="text-[11px] text-[#9CA7B8] mt-0.5">
                    {t(
                      'Şirket mailleri, ZncFinance ve işlem bildirimlerini özelleştirin',
                      'Customize executive mails, ZncFinance reports & trade alerts'
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  className="w-8 h-8 rounded-lg bg-[#161C28] text-[#8D98A9] hover:text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Drawer Mode Switcher: Live Feed vs Customize WhatsApp */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#131924] border border-white/[0.07]">
                <button
                  type="button"
                  onClick={() => setNotifTab('feed')}
                  className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                    notifTab === 'feed'
                      ? 'bg-[#1F293B] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {t('Canlı Bildirim Akışı', 'Live Feed')}
                </button>
                <button
                  type="button"
                  onClick={() => setNotifTab('settings')}
                  className={`py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    notifTab === 'settings'
                      ? 'bg-[#25D366] text-[#07150E]'
                      : 'text-[#25D366] hover:bg-[#25D366]/10'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  {t('WhatsApp & Özelleştir', 'WhatsApp & Rules')}
                </button>
              </div>
            </div>

            {notifTab === 'settings' ? (
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {/* Master Enable + WhatsApp Style Toggles */}
                <div className="space-y-2.5">
                  {(
                    [
                      {
                        label: t('Tüm Bildirimleri Aç / Kapat', 'Master Notifications'),
                        sub: t('Ekrandaki tüm anlık bildirimleri kontrol eder', 'Master switch for all popups'),
                        checked: state.notificationsEnabled,
                        onToggle: toggleNotifications,
                      },
                      {
                        label: t('WhatsApp Mesaj Bildirimi Görünümü', 'WhatsApp Message Notification Style'),
                        sub: t('Gelen tüm şirket mailleri ve uyarılar WhatsApp kartı gibi görünür', 'Render all mails and alerts as WhatsApp bubbles'),
                        checked: state.notificationPrefs?.whatsappStyle !== false,
                        onToggle: () =>
                          updateNotificationPrefs({
                            whatsappStyle: !(state.notificationPrefs?.whatsappStyle !== false),
                          }),
                      },
                      {
                        label: t('Şirket & Yönetici Mailleri (Selin Kaya)', 'Executive & Company Emails'),
                        sub: t('Günlük bilanço, İK ve yönetim kurulu mailleri', 'Daily balance sheets & HR reports'),
                        checked: state.notificationPrefs?.allowExecutiveMail !== false,
                        onToggle: () =>
                          updateNotificationPrefs({
                            allowExecutiveMail: !(state.notificationPrefs?.allowExecutiveMail !== false),
                          }),
                      },
                      {
                        label: t('ZncFinance Borsa A.Ş. Raporları', 'ZncFinance Exchange Reports'),
                        sub: t('Komisyon geliri, hacim ve yeni yatırımcı mesajları', 'Commission & volume summaries'),
                        checked: state.notificationPrefs?.allowZncFinanceReports !== false,
                        onToggle: () =>
                          updateNotificationPrefs({
                            allowZncFinanceReports: !(state.notificationPrefs?.allowZncFinanceReports !== false),
                          }),
                      },
                      {
                        label: t('İşlem, Emir & Kâr/Zarar Uyarıları', 'Trade & Order Alerts'),
                        sub: t('Alım-satım, TP/SL ve kaldıraç bildirimleri', 'Spot, futures and TP/SL executions'),
                        checked: state.notificationPrefs?.allowTradeAlerts !== false,
                        onToggle: () =>
                          updateNotificationPrefs({
                            allowTradeAlerts: !(state.notificationPrefs?.allowTradeAlerts !== false),
                          }),
                      },
                      {
                        label: t('Balina & Piyasa Sinyalleri', 'Whale & Market Signals'),
                        sub: t('Büyük blok alım-satım ve volatilite bildirimleri', 'Large block trades and volatility alerts'),
                        checked: state.notificationPrefs?.allowWhaleAlerts !== false,
                        onToggle: () => {
                          toggleWhaleAlerts();
                          updateNotificationPrefs({
                            allowWhaleAlerts: !(state.notificationPrefs?.allowWhaleAlerts !== false),
                          });
                        },
                      },
                      {
                        label: t('Mesaj İçeriği Önizlemesini Göster', 'Show Message Body Preview'),
                        sub: t('Kapatılırsa gizlilik için yalnızca başlık görünür', 'Hide body preview for privacy'),
                        checked: state.notificationPrefs?.showPreviewText !== false,
                        onToggle: () =>
                          updateNotificationPrefs({
                            showPreviewText: !(state.notificationPrefs?.showPreviewText !== false),
                          }),
                      },
                    ] as const
                  ).map((row) => (
                    <button
                      key={row.label}
                      type="button"
                      onClick={row.onToggle}
                      className="w-full p-3 rounded-xl bg-[#121824] border border-white/[0.08] hover:border-white/[0.15] flex items-center justify-between gap-3 text-left cursor-pointer transition"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white">{row.label}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{row.sub}</div>
                      </div>
                      <div
                        className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                          row.checked ? 'bg-[#25D366]' : 'bg-[#263042]'
                        }`}
                      >
                        <div
                          className={`w-5 h-5 rounded-full bg-white transition-transform ${
                            row.checked ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </div>
                    </button>
                  ))}
                </div>

                {/* Duration Selector */}
                <div className="rounded-xl bg-[#121824] border border-white/[0.08] p-3.5 space-y-2.5">
                  <div className="text-xs font-bold text-white">
                    {t('Ekranda Kalma Süresi', 'Popup Display Duration')}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {([4, 7, 12] as const).map((sec) => {
                      const active = (state.notificationPrefs?.popupDurationSec ?? 7) === sec;
                      return (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => updateNotificationPrefs({ popupDurationSec: sec })}
                          className={`py-2 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                            active
                              ? 'bg-[#25D366] text-[#07150E]'
                              : 'bg-[#0B0F17] border border-white/[0.08] text-slate-300 hover:text-white'
                          }`}
                        >
                          {sec} {t('sn', 'sec')}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Sender Name */}
                <div className="rounded-xl bg-[#121824] border border-white/[0.08] p-3.5 space-y-2">
                  <label className="text-xs font-bold text-white block">
                    {t('Özel Bildirim Gönderici Başlığı', 'Custom Sender Display Title')}
                  </label>
                  <input
                    type="text"
                    maxLength={36}
                    value={state.notificationPrefs?.customSenderTitle ?? 'ZncFinance & Holding'}
                    onChange={(e) => updateNotificationPrefs({ customSenderTitle: e.target.value })}
                    className="w-full rounded-lg bg-[#0B0F17] border border-white/[0.12] px-3 py-2 text-xs text-white focus:border-[#25D366] focus:outline-none"
                  />
                </div>

                {/* Live WhatsApp Preview Trigger Button */}
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    sendTestWhatsAppNotification();
                  }}
                  className="w-full py-3 rounded-xl bg-[#25D366] hover:brightness-105 text-[#07150E] font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 fill-current" />
                  {t('WhatsApp Test Bildirimi Gönder', 'Send Live WhatsApp Preview')}
                </button>
              </div>
            ) : (
              <>
                <div className="px-4 py-2.5 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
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
                            ? 'bg-[#1D2433] text-[#F5D37A]'
                            : 'text-[#848E9C] hover:bg-white/[0.04] hover:text-white'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-white/[0.06]">
                  {filteredNotifs.length === 0 ? (
                    <div className="py-16 text-center text-xs text-[#848E9C]">
                      {t('Canlı piyasa emir akışı izleniyor...', 'Monitoring live market signals...')}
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
                          className="w-full p-3.5 text-left hover:bg-white/[0.03] transition-colors flex items-start gap-3 cursor-pointer"
                        >
                          <div className="shrink-0 mt-0.5">
                            {n.symbol ? (
                              <AssetIcon symbol={n.symbol} category={m?.category} size="sm" />
                            ) : n.type === 'liquidation' ? (
                              <AlertTriangle className="w-5 h-5 text-[#F6465D]" />
                            ) : n.type === 'profit' ? (
                              <TrendingUp className="w-5 h-5 text-[#0ECB81]" />
                            ) : (
                              <TrendingDown className="w-5 h-5 text-[#F6465D]" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`text-xs font-bold truncate ${
                                  n.type === 'profit'
                                    ? 'text-[#0ECB81]'
                                    : n.type === 'liquidation' || n.type === 'loss'
                                    ? 'text-[#F6465D]'
                                    : n.type === 'whale'
                                    ? 'text-[#F5D37A]'
                                    : 'text-white'
                                }`}
                              >
                                {n.title}
                              </span>
                              <span className="text-[10px] font-mono text-[#6E7A8C] shrink-0 tabular-nums">
                                {new Date(n.timestamp).toLocaleTimeString('tr-TR', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#9AA5B6] mt-0.5 leading-snug font-mono">
                              {n.detail}
                            </p>
                            {n.symbol && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#F5D37A] mt-1">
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
                  <div className="p-3 border-t border-white/[0.08]">
                    <button
                      type="button"
                      onClick={clearNotifications}
                      className="w-full py-2 rounded-xl bg-[#131823] border border-white/[0.08] hover:border-[#F6465D]/40 text-xs font-semibold text-[#C8D0DC] hover:text-[#F6465D] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {t('Akışı Temizle', 'Clear Feed')}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          EXECUTIVE MESSENGER DRAWER (Selin Kaya — Native Obsidian)
          ===================================================================== */}
      {mailOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end"
          onClick={() => setMailOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-[#0B0E14] border-l border-white/[0.08] h-full flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3.5 bg-[#111620] border-b border-white/[0.08] text-white flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={APP_IMAGES.assistantAvatar}
                  alt="Selin Kaya"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover border-2 border-[#0ECB81] shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-sm text-white truncate">
                    Selin Kaya · {t('Şirket Hattı', 'Executive Desk')}
                  </h3>
                  <p className="text-[11px] text-[#0ECB81] truncate">
                    {t('Kıdemli CFO Asistanı · Çevrimiçi', 'Senior CFO Assistant · Online')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={requestBalanceSheetEmail}
                  className="px-2.5 py-1.5 rounded-lg bg-[#0ECB81] hover:brightness-105 text-[#07090D] text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Send className="w-3 h-3" />
                  {t('Bilanço', 'Report')}
                </button>
                <button
                  type="button"
                  onClick={() => setMailOpen(false)}
                  className="w-8 h-8 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-white flex items-center justify-center cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="px-3.5 py-2 bg-[#0E121B] border-b border-white/[0.07] flex items-center justify-between gap-2">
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
                        ? 'bg-[#1D2536] text-[#F5D37A]'
                        : 'text-[#848E9C] hover:text-white'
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
                  className="text-[11px] font-semibold text-[#0ECB81] hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  {t('Tümünü Oku', 'Mark Read')}
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
              {selectedMail && (
                <div className="rounded-2xl bg-[#111620] border border-white/[0.08] p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2 border-b border-white/[0.07] pb-2.5">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#F5D37A]">{selectedMail.subject}</div>
                      <div className="text-[10px] text-[#848E9C] mt-0.5 flex items-center gap-1.5">
                        <span>{selectedMail.senderName}</span>
                        <span>·</span>
                        <span className="font-mono tabular-nums">
                          {new Date(selectedMail.timestamp).toLocaleTimeString('tr-TR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        <CheckCheck className="w-3.5 h-3.5 text-sky-400" />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteEmail(selectedMail.id)}
                      className="p-1.5 rounded-lg bg-white/[0.05] text-[#848E9C] hover:text-[#F6465D] cursor-pointer shrink-0"
                      title={t('Sil', 'Delete')}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-xs text-[#D6DCE6] leading-relaxed whitespace-pre-wrap">
                    {selectedMail.body}
                  </p>

                  {selectedMail.metrics && selectedMail.metrics.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      {selectedMail.metrics.map((met, idx) => (
                        <div
                          key={`${selectedMail.id}_m_${idx}`}
                          className="rounded-xl bg-[#0A0D13] border border-white/[0.07] px-3 py-2"
                        >
                          <div className="text-[10px] font-medium text-[#848E9C] truncate">
                            {met.label}
                          </div>
                          <div
                            className={`font-mono font-bold text-xs sm:text-sm tabular-nums mt-0.5 ${
                              met.positive === true
                                ? 'text-[#0ECB81]'
                                : met.positive === false
                                ? 'text-[#F6465D]'
                                : 'text-white'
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
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6E7A8C] px-1">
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
                          ? 'bg-[#16212C] border-[#0ECB81]/45'
                          : 'bg-[#10141D] border-white/[0.07] hover:bg-[#141A26]'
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
                          <span className="text-xs font-bold text-white truncate">{m.subject}</span>
                          <span className="font-mono text-[10px] text-[#848E9C] shrink-0 tabular-nums">
                            {new Date(m.timestamp).toLocaleTimeString('tr-TR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 mt-0.5">
                          <span className="text-[11px] text-[#9AA5B6] truncate">{m.body}</span>
                          {!m.read ? (
                            <span className="w-2 h-2 rounded-full bg-[#0ECB81] shrink-0" />
                          ) : (
                            <CheckCheck className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-3 bg-[#111620] border-t border-white/[0.08] space-y-2">
              <div className="text-[10px] font-semibold text-[#848E9C] uppercase tracking-wider">
                {t('Hızlı Asistan Talimatları', 'Quick Assistant Commands')}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => sendExecutiveQuickReply('cashflow')}
                  className="px-2.5 py-2 rounded-xl bg-[#0ECB81]/10 hover:bg-[#0ECB81]/18 border border-[#0ECB81]/25 text-[#0ECB81] text-[11px] font-semibold cursor-pointer text-left truncate transition-colors"
                >
                  {t('Nakit Akışı Dökümü', 'Cashflow Summary')}
                </button>
                <button
                  type="button"
                  onClick={() => sendExecutiveQuickReply('credit')}
                  className="px-2.5 py-2 rounded-xl bg-sky-500/10 hover:bg-sky-500/18 border border-sky-400/25 text-sky-300 text-[11px] font-semibold cursor-pointer text-left truncate transition-colors"
                >
                  {t('Kredi Limitimi Sor', 'Check Credit Line')}
                </button>
                <button
                  type="button"
                  onClick={() => sendExecutiveQuickReply('staff')}
                  className="px-2.5 py-2 rounded-xl bg-[#F5D37A]/10 hover:bg-[#F5D37A]/18 border border-[#F5D37A]/25 text-[#F5D37A] text-[11px] font-semibold cursor-pointer text-left truncate transition-colors"
                >
                  {t('Ekip Performansı', 'Team Performance')}
                </button>
                <button
                  type="button"
                  onClick={() => sendExecutiveQuickReply('approve')}
                  className="px-2.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] text-[#D6DCE6] text-[11px] font-semibold cursor-pointer text-left truncate transition-colors"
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

      {/* Interactive User Guide, About, FAQ & Legal Modal */}
      <InfoCenterModal
        open={infoModalOpen}
        initialTab={infoModalTab}
        onClose={() => setInfoModalOpen(false)}
        onNavigate={(sec) => onSelectSection(sec)}
      />

      {/* Firebase Google Sign-In & Profile Modal */}
      <MemberProfileModal engine={engine} />

      {/* Non-Intrusive Bottom-Center Toast Notifications (Slim Centered Bar — Never Disrupts UX) */}
      <div className="fixed bottom-[74px] lg:bottom-5 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-1.5 w-[min(360px,calc(100vw-1.5rem))] pointer-events-none">
        {toasts.slice(-2).map((toastItem) => {
          const isWhatsApp = state.notificationPrefs?.whatsappStyle !== false;
          const timeStr = new Date(toastItem.timestamp ?? Date.now()).toLocaleTimeString('tr-TR', {
            hour: '2-digit',
            minute: '2-digit',
          });
          return (
            <button
              key={toastItem.id}
              type="button"
              onClick={() => {
                if (toastItem.symbol) onQuickJumpSymbol(toastItem.symbol);
              }}
              className={`w-full pointer-events-auto text-left rounded-xl border shadow-2xl backdrop-blur-xl px-3 py-2 transition-all hover:brightness-110 overflow-hidden ${
                toastItem.symbol ? 'cursor-pointer' : 'cursor-default'
              } ${
                isWhatsApp
                  ? toastItem.tone === 'error'
                    ? 'bg-[#1D1216]/95 border-[#F6465D]/45 text-white'
                    : 'bg-[#101822]/95 border-[#0ECB81]/40 text-[#E9EDEF]'
                  : toastItem.tone === 'success'
                    ? 'bg-[#0E1815]/95 border-[#0ECB81]/35 text-[#E8FFF5]'
                    : toastItem.tone === 'error'
                      ? 'bg-[#1D1014]/95 border-[#F6465D]/40 text-[#FFE8EC]'
                      : toastItem.tone === 'gold'
                        ? 'bg-[#1A160D]/95 border-[#F5D37A]/40 text-[#FFF8E6]'
                        : 'bg-[#121722]/95 border-white/[0.12] text-[#EDF0F5]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                    toastItem.tone === 'error'
                      ? 'bg-[#F6465D] text-white'
                      : toastItem.tone === 'gold'
                        ? 'bg-[#FCD535] text-[#0B0E11]'
                        : isWhatsApp
                          ? 'bg-[#0ECB81] text-[#07150E]'
                          : 'bg-[#0ECB81] text-[#07150E]'
                  }`}
                >
                  <MessageSquare className="w-3 h-3 fill-current" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white truncate">
                      {toastItem.title}
                    </span>
                    <span className="text-[10px] font-mono text-[#8696A0] shrink-0 flex items-center gap-0.5">
                      {timeStr}
                      {isWhatsApp && <CheckCheck className="w-3 h-3 text-[#53BDEB]" />}
                    </span>
                  </div>
                  {toastItem.detail && state.notificationPrefs?.showPreviewText !== false && (
                    <div className="text-[11px] text-[#B6C0CE] truncate mt-0.5">
                      {toastItem.detail}
                    </div>
                  )}
                </div>
                {toastItem.symbol && (
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#FCD535] shrink-0" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Interstitial / Rewarded In-App Ad Modal */}
      <InAppInterstitialAd
        open={interstitialOpen && !engine.isAdFree}
        rewarded={interstitialRewarded}
        onClose={(completedRewarded) => {
          setInterstitialOpen(false);
          if (completedRewarded) {
            engine.claimRewardedAdBonus();
          }
        }}
        onRemoveAds={() => openPaywall('remove_ads')}
      />

      {/* Unified PRO Membership & Paid Ad-Removal Checkout Modal */}
      <PaywallCheckoutModal
        open={paywallOpen}
        initialIntent={paywallIntent}
        engine={engine}
        onClose={() => setPaywallOpen(false)}
      />

      {/* 16-Card Illustrated Visual Command Launcher Modal */}
      <VisualAppLauncherModal
        open={launcherOpen}
        onClose={() => setLauncherOpen(false)}
        engine={engine}
        onNavigate={(section, opts) => {
          if (onNavigate) {
            onNavigate(section, opts);
          } else {
            onSelectSection(section);
          }
        }}
      />

      {/* Persistent Global Quick-Action & 1-Click Cash Harvest Dock */}
      <GlobalEmpireQuickDock
        engine={engine}
        onOpenLauncher={() => setLauncherOpen(true)}
        onNavigate={(section, opts) => {
          if (onNavigate) {
            onNavigate(section, opts);
          } else {
            onSelectSection(section);
          }
        }}
      />

      {/* Global Game Juice Overlay (Floating +Cash/+XP Popups & Gold Confetti) */}
      <GameJuiceOverlay />

      {/* Interactive 5-Step Onboarding Quick Tour */}
      <OnboardingTourModal
        open={tourOpen}
        onClose={() => setTourOpen(false)}
        onNavigate={(sec) => onSelectSection(sec)}
      />

      {/* Offline Mode Connectivity Indicator */}
      <OfflineIndicator />
    </div>
  );
};
