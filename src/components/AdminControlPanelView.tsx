import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Ban,
  CheckCircle2,
  Code2,
  Coins,
  Cpu,
  Crown,
  Database,
  Download,
  FastForward,
  Flame,
  Megaphone,
  Plus,
  Radio,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Server,
  Settings2,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { useAuth } from '../contexts/AuthContext';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { db } from '../firebase';
import { GameEngine } from '../hooks/useGameEngine';
import { MarketCategory, SubscriptionTier } from '../types';
import { formatMoney, formatPrice } from '../utils/formatters';

interface AdminControlPanelViewProps {
  engine: GameEngine;
}

type AdminTab = 'noc' | 'members' | 'economy' | 'markets' | 'modules' | 'json';

interface DirectoryMember {
  id: string;
  displayName: string;
  username: string;
  holdingName: string;
  rankTitle: string;
  level: number;
  favoriteMarket: string;
  avatarColor: string;
  tier: string;
  isCurrentUser?: boolean;
}

export const AdminControlPanelView: React.FC<AdminControlPanelViewProps> = ({ engine }) => {
  const {
    state,
    markets,
    updateAdminConfig,
    adminPatchState,
    adminOverridePrice,
    adminAddCustomPair,
    adminTriggerInstantPayday,
    adminUnlockAllEmpire,
    syncFullBinanceUniverse,
    resetProgress,
  } = engine;
  const { lang, t } = useAppSettings();
  const { user, profile, isMasterAdmin, signInWithGoogle, authLoading } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>('noc');
  const [members, setMembers] = useState<DirectoryMember[]>([]);
  const [membersLoading, setMembersLoading] = useState(false);
  const [memberSearch, setMemberSearch] = useState('');
  const [restrictedIds, setRestrictedIds] = useState<Record<string, boolean>>({});
  const [nocEventLog, setNocEventLog] = useState<string[]>([
    'NOC Veri Merkezi aktif — Tüm piyasa motorları ve Firebase bağlantısı izleniyor.',
  ]);

  const appendLog = (msg: string) => {
    const ts = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setNocEventLog((prev) => [`[${ts}] ${msg}`, ...prev].slice(0, 14));
  };

  const loadDirectoryMembers = async () => {
    setMembersLoading(true);
    try {
      const q = query(
        collection(db, 'publicProfiles'),
        where('visibility', '==', 'public'),
        limit(50)
      );
      const snap = await getDocs(q);
      const fetched: DirectoryMember[] = snap.docs.map((docSnap) => {
        const d = docSnap.data() as Record<string, unknown>;
        return {
          id: docSnap.id,
          displayName: String(d.displayName || 'Üye'),
          username: String(d.username || docSnap.id.slice(0, 8)),
          holdingName: String(d.holdingName || 'Broker Holding'),
          rankTitle: String(d.rankTitle || 'Yatırımcı'),
          level: Number(d.level || 1),
          favoriteMarket: String(d.favoriteMarket || 'Kripto'),
          avatarColor: String(d.avatarColor || '#F5D37A'),
          tier: docSnap.id === user?.uid ? state.subscriptionTier.toUpperCase() : 'MEMBER',
          isCurrentUser: docSnap.id === user?.uid,
        };
      });

      const hasSelf = fetched.some((m) => m.isCurrentUser);
      if (!hasSelf) {
        fetched.unshift({
          id: user?.uid || 'local_ceo_session',
          displayName: profile?.displayName || state.playerName,
          username: profile?.username || 'ceo_master',
          holdingName: state.holdingName,
          rankTitle: engine.levelInfo.title,
          level: engine.levelInfo.level,
          favoriteMarket: profile?.favoriteMarket || 'Kripto',
          avatarColor: profile?.avatarColor || '#F5D37A',
          tier: state.subscriptionTier.toUpperCase(),
          isCurrentUser: true,
        });
      }
      setMembers(fetched);
      appendLog(`Firestore üye dizini yenilendi (${fetched.length} kayıtlı üye).`);
    } catch {
      setMembers([
        {
          id: user?.uid || 'local_ceo_session',
          displayName: profile?.displayName || state.playerName,
          username: profile?.username || 'ceo_master',
          holdingName: state.holdingName,
          rankTitle: engine.levelInfo.title,
          level: engine.levelInfo.level,
          favoriteMarket: profile?.favoriteMarket || 'Kripto',
          avatarColor: profile?.avatarColor || '#F5D37A',
          tier: state.subscriptionTier.toUpperCase(),
          isCurrentUser: true,
        },
      ]);
      appendLog('Yerel oturum üyesi yüklendi (bulut dizini çevrimdışı/salt okunur).');
    } finally {
      setMembersLoading(false);
    }
  };

  useEffect(() => {
    void loadDirectoryMembers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const triggerGlobalMarketShock = (label: string, multiplier: number, category?: MarketCategory) => {
    const targets = category
      ? markets.filter((m) => m.category === category).slice(0, 25)
      : markets.slice(0, 30);
    for (const m of targets) {
      adminOverridePrice(m.symbol, Number((m.priceTry * multiplier).toFixed(4)));
    }
    appendLog(`Global Piyasa Müdahalesi: ${label} (${targets.length} enstrüman güncellendi).`);
  };

  const resetAllPriceOverrides = () => {
    const keys = Object.keys(cfg.customPriceOverrides ?? {});
    for (const sym of keys) {
      adminOverridePrice(sym, null);
    }
    appendLog(`Tüm manuel fiyat kilitleri kaldırıldı (${keys.length} parite canlıya döndü).`);
  };

  // Economy Form Inputs
  const [cashInput, setCashInput] = useState<string>(String(Math.round(state.cashTry)));
  const [xpInput, setXpInput] = useState<string>(String(Math.round(state.xp)));
  const [creditInput, setCreditInput] = useState<string>(String(state.creditScore));
  const [dayInput, setDayInput] = useState<string>(String(state.day));
  const [playerNameInput, setPlayerNameInput] = useState<string>(state.playerName);

  // Market Engine Form Inputs
  const [marketSearch, setMarketSearch] = useState<string>('');
  const [customPrices, setCustomPrices] = useState<Record<string, string>>({});
  const [syncingBinance, setSyncingBinance] = useState<boolean>(false);
  const [newSym, setNewSym] = useState<string>('');
  const [newName, setNewName] = useState<string>('');
  const [newPrice, setNewPrice] = useState<string>('1000');
  const [newCat, setNewCat] = useState<MarketCategory>('crypto');
  const [newBinanceSym, setNewBinanceSym] = useState<string>('');
  const [usdTryInput, setUsdTryInput] = useState<string>(
    String(state.adminConfig?.usdTryOverride ?? state.usdTryRate.toFixed(2))
  );

  // Modules Form Inputs
  const [bannerInput, setBannerInput] = useState<string>(
    state.adminConfig?.announcementBanner ?? ''
  );

  // Live JSON State Editor
  const [jsonText, setJsonText] = useState<string>(() => JSON.stringify(state, null, 2));
  const [jsonError, setJsonError] = useState<string | null>(null);

  const cfg = state.adminConfig ?? {
    commissionRatePct: 0.06,
    maxLeverageOverride: 125,
    passiveIncomeMultiplier: 1,
    xpMultiplier: 1,
    announcementBanner: '',
    usdTryOverride: null,
    customPriceOverrides: {},
    modulesEnabled: {
      copyTrade: true,
      options: true,
      bots: true,
      whaleAlerts: true,
    },
  };

  const filteredMarkets = useMemo(() => {
    const q = marketSearch.trim().toLowerCase();
    const list = q
      ? markets.filter(
          (m) =>
            m.symbol.toLowerCase().includes(q) ||
            m.name.toLowerCase().includes(q) ||
            (m.binanceSymbol ?? '').toLowerCase().includes(q)
        )
      : markets;
    return list.slice(0, 28);
  }, [markets, marketSearch]);

  const handleSyncBinance = async () => {
    setSyncingBinance(true);
    await syncFullBinanceUniverse();
    setSyncingBinance(false);
  };

  const handleApplyJson = () => {
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed || typeof parsed !== 'object') {
        setJsonError('Geçerli bir JSON nesnesi girin.');
        return;
      }
      setJsonError(null);
      adminPatchState(parsed);
    } catch (err) {
      setJsonError(err instanceof Error ? err.message : 'JSON parse hatası');
    }
  };

  const cryptoPairsCount = markets.filter((m) => m.category === 'crypto').length;

  if (!isMasterAdmin) {
    return (
      <div className="max-w-xl mx-auto my-10 rounded-2xl bg-[#101520] border border-[#F6465D]/40 p-6 sm:p-8 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-[#F6465D]/15 border border-[#F6465D]/40 text-[#F6465D] flex items-center justify-center mx-auto">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h1 className="font-display font-extrabold text-2xl text-white">
            {t('Yetkili Yönetici Erişimi Gerekli', 'Authorized Administrator Access Only')}
          </h1>
          <p className="text-sm text-[#B4C0D3] leading-relaxed">
            {t(
              'Master Admin Veri Merkezi yalnızca yetkili sistem yöneticisi hesabı (zencirci1925@gmail.com) tarafından erişilebilir.',
              'The Master Admin Datacenter is restricted exclusively to the authorized administrator account (zencirci1925@gmail.com).'
            )}
          </p>
        </div>
        {user ? (
          <div className="rounded-xl bg-[#0A0E16] border border-white/10 p-3.5 text-xs text-[#9AA5B6]">
            {t('Mevcut Oturum:', 'Current Account:')}{' '}
            <span className="font-mono font-bold text-white">{user.email}</span>
          </div>
        ) : (
          <button
            type="button"
            disabled={authLoading}
            onClick={() => void signInWithGoogle()}
            className="px-6 py-3 rounded-xl gold-gradient text-[#0A0D12] font-extrabold text-sm cursor-pointer disabled:opacity-50"
          >
            {t('Yetkili Google Hesabı ile Giriş Yap', 'Sign In with Authorized Google Account')}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Ultra Command Center Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-[#FCD535]/35 min-h-[195px] p-5 sm:p-6 flex flex-col justify-between">
        <img
          src={APP_IMAGES.adminCenter}
          alt={t('Master Admin Kontrol Merkezi', 'Master Admin Command Center')}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0D12]/95 via-[#0A0D12]/85 to-[#0A0D12]/55" />

        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#FCD535]/15 border border-[#FCD535]/45 text-[#FCD535] text-xs font-extrabold">
              <ShieldAlert className="w-3.5 h-3.5" />
              {t('SÜPER ADMİN YETKİSİ · zencirci1925@gmail.com', 'SUPER ADMIN ACCESS · zencirci1925@gmail.com')}
            </div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight">
              {t('Master Admin Veri Merkezi', 'Master Admin Datacenter')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              {t(
                'Bakiye, komisyon, kaldıraç limiti, canlı piyasa fiyatları, tüm küresel USDT kripto parite evreni, Otomatik İK kadrosu, global duyuru bandı ve tüm oyun verilerini anlık düzenle.',
                'Control cash vault, trading commissions, leverage caps, live market prices, full global USDT crypto pair universe, Auto-HR staffing, global ticker banners, and raw JSON state in real time.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full lg:w-auto">
            <div className="rounded-xl bg-[#0A0D12]/90 border border-white/10 px-3 py-2">
              <div className="text-[11px] text-slate-400">{t('Aktif Parite', 'Live Pairs')}</div>
              <div className="font-mono text-base font-extrabold text-[#0ECB81] tabular-nums">
                {markets.length}
              </div>
            </div>
            <div className="rounded-xl bg-[#0A0D12]/90 border border-white/10 px-3 py-2">
              <div className="text-[11px] text-slate-400">{t('Kripto Parite', 'Crypto Pairs')}</div>
              <div className="font-mono text-base font-extrabold text-[#FCD535] tabular-nums">
                {cryptoPairsCount}
              </div>
            </div>
            <div className="rounded-xl bg-[#0A0D12]/90 border border-white/10 px-3 py-2">
              <div className="text-[10px] text-slate-400">{t('Pasif Çarpan', 'Passive Mult')}</div>
              <div className="font-mono text-base font-extrabold text-sky-400 tabular-nums">
                {cfg.passiveIncomeMultiplier.toFixed(1)}x
              </div>
            </div>
            <div className="rounded-xl bg-[#0A0D12]/90 border border-white/10 px-3 py-2">
              <div className="text-[10px] text-slate-400">{t('Oto-İK Kadro', 'Auto-HR Team')}</div>
              <div className="font-mono text-base font-extrabold text-emerald-400 tabular-nums">
                {state.employees.length}/{state.hrSettings?.targetTeamSize ?? 4}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6 Datacenter Mission Control Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {(
          [
            { id: 'noc' as AdminTab, icon: Server, tr: 'Veri Merkezi NOC', en: 'Datacenter NOC', accent: '#0ECB81' },
            { id: 'members' as AdminTab, icon: Users, tr: `Üye Kontrol (${members.length})`, en: `Members (${members.length})`, accent: '#38BDF8' },
            { id: 'economy' as AdminTab, icon: Coins, tr: 'Ekonomi & Kasa', en: 'Economy & Vault', accent: '#FCD535' },
            { id: 'markets' as AdminTab, icon: Activity, tr: 'Piyasa Motoru', en: 'Market Engine', accent: '#10B981' },
            { id: 'modules' as AdminTab, icon: Megaphone, tr: 'Duyuru & Yetki', en: 'Banners & Flags', accent: '#F97316' },
            { id: 'json' as AdminTab, icon: Code2, tr: 'Canlı JSON', en: 'Live JSON', accent: '#A78BFA' },
          ]
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id === 'json') setJsonText(JSON.stringify(state, null, 2));
              }}
              className={`p-3 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                active
                  ? 'bg-[#1A202B] border-[#FCD535]'
                  : 'bg-[#12161E] border-[#232A36] hover:border-slate-500'
              }`}
            >
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${tab.accent}22`, color: tab.accent }}
              >
                <Icon className="w-3.5 h-3.5" />
              </div>
              <span className="text-[11.5px] font-bold text-white truncate">
                {lang === 'en' ? tab.en : tab.tr}
              </span>
            </button>
          );
        })}
      </div>

      {/* =====================================================================
          TAB 0: DATACENTER NOC — SYSTEM TELEMETRY & GLOBAL MARKET SHOCK SIMULATOR
          ===================================================================== */}
      {activeTab === 'noc' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 space-y-4">
            {/* Live Infrastructure Health Matrix */}
            <div className="rounded-2xl bg-[#12161E] border border-[#232A36] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-sm sm:text-base text-white flex items-center gap-2">
                  <Server className="w-4 h-4 text-[#0ECB81]" />
                  {t('Gerçek Zamanlı Veri Merkezi Telemetrisi', 'Real-Time Datacenter Telemetry')}
                </h2>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#0ECB81]">
                  <Radio className="w-3.5 h-3.5 animate-pulse" />
                  SYSTEM NOMINAL
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono tabular-nums">
                <div className="rounded-xl bg-[#0A0E16] border border-white/[0.07] p-3">
                  <div className="font-sans text-[10px] text-slate-400">{t('Konsolide Servet', 'Net Worth')}</div>
                  <div className="text-sm font-extrabold text-[#F5D37A] mt-0.5 truncate">
                    {formatMoney(engine.netWorthTry, state.currency, state.usdTryRate, true)}
                  </div>
                </div>
                <div className="rounded-xl bg-[#0A0E16] border border-white/[0.07] p-3">
                  <div className="font-sans text-[10px] text-slate-400">{t('Açık Pozisyon', 'Open Pos')}</div>
                  <div className="text-sm font-extrabold text-white mt-0.5">
                    {state.positions.length} ({state.pendingOrders.length} {t('Emir', 'Ord')})
                  </div>
                </div>
                <div className="rounded-xl bg-[#0A0E16] border border-white/[0.07] p-3">
                  <div className="font-sans text-[10px] text-slate-400">{t('Kayıtlı Üye', 'Directory')}</div>
                  <div className="text-sm font-extrabold text-[#38BDF8] mt-0.5">
                    {members.length} {t('Üye', 'Users')}
                  </div>
                </div>
                <div className="rounded-xl bg-[#0A0E16] border border-white/[0.07] p-3">
                  <div className="font-sans text-[10px] text-slate-400">{t('Fiyat Kilidi', 'Overrides')}</div>
                  <div className="text-sm font-extrabold text-orange-400 mt-0.5">
                    {Object.keys(cfg.customPriceOverrides ?? {}).length} {t('Parite', 'Pairs')}
                  </div>
                </div>
              </div>

              {/* Global Market Shock & Macro Intervention Buttons */}
              <div className="pt-3 border-t border-white/[0.07] space-y-2.5">
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-[#F6465D]" />
                  {t('Global Piyasa Şok & Ralli Simülatörü (Tek Tık Müdahale)', 'Global Market Shock & Rally Simulator')}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => triggerGlobalMarketShock('Küresel Boğa Rallisi (+%15)', 1.15)}
                    className="px-3 py-2.5 rounded-xl bg-[#0ECB81]/15 hover:bg-[#0ECB81]/25 border border-[#0ECB81]/40 text-[#0ECB81] text-xs font-extrabold cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <TrendingUp className="w-3.5 h-3.5" />
                    {t('Boğa Rallisi +%15', 'Bull Rally +15%')}
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerGlobalMarketShock('Flaş Çöküş (-%15)', 0.85)}
                    className="px-3 py-2.5 rounded-xl bg-[#F6465D]/15 hover:bg-[#F6465D]/25 border border-[#F6465D]/40 text-[#F6465D] text-xs font-extrabold cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <TrendingDown className="w-3.5 h-3.5" />
                    {t('Flaş Çöküş -%15', 'Flash Crash -15%')}
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerGlobalMarketShock('Kripto Süper Pump (+%25)', 1.25, 'crypto')}
                    className="px-3 py-2.5 rounded-xl bg-[#FCD535]/15 hover:bg-[#FCD535]/25 border border-[#FCD535]/40 text-[#FCD535] text-xs font-extrabold cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    {t('Kripto +%25', 'Crypto +25%')}
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerGlobalMarketShock('BIST 100 Tavan (+%10)', 1.1, 'bist')}
                    className="px-3 py-2.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-sky-300 text-xs font-extrabold cursor-pointer"
                  >
                    {t('BIST Tavan +%10', 'BIST Limit Up +10%')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      adminTriggerInstantPayday();
                      appendLog('Acil +1 Gün & Tüm Holding gelirleri kasaya işlendi.');
                    }}
                    className="px-3 py-2.5 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 border border-violet-400/40 text-violet-300 text-xs font-extrabold cursor-pointer"
                  >
                    {t('+1 Gün Gelir Dağıt', '+1 Day Payday')}
                  </button>
                  <button
                    type="button"
                    onClick={resetAllPriceOverrides}
                    className="px-3 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] text-slate-200 text-xs font-bold cursor-pointer"
                  >
                    {t('Fiyatları Canlıya Döndür', 'Reset Live Prices')}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Live NOC Audit Console */}
          <div className="lg:col-span-5 rounded-2xl bg-[#12161E] border border-[#232A36] p-5 flex flex-col justify-between space-y-3">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-sm text-white flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-[#38BDF8]" />
                  {t('Canlı Veri Merkezi İşlem Günlüğü', 'Live NOC Audit Stream')}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `noc_snapshot_day_${state.day}.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                    appendLog('Tam sistem JSON yedeği indirildi.');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#0A0E16] border border-white/[0.1] text-[11px] font-bold text-[#F5D37A] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  Snapshot
                </button>
              </div>
              <div className="rounded-xl bg-[#080B10] border border-white/[0.07] p-3 h-56 overflow-y-auto font-mono text-[11px] space-y-1.5">
                {nocEventLog.map((line, i) => (
                  <div key={i} className="text-emerald-300/90 leading-snug">
                    {line}
                  </div>
                ))}
              </div>
            </div>
            <div className="text-[11px] text-slate-400 flex items-center justify-between pt-2 border-t border-white/[0.07]">
              <span>Firebase Firestore: {user ? 'AUTHENTICATED' : 'PUBLIC READ'}</span>
              <span className="font-mono text-[#0ECB81]">API v2.4 LIVE</span>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 0B: MEMBER CONTROL DIRECTORY (FIRESTORE PUBLIC PROFILES + MODERATION)
          ===================================================================== */}
      {activeTab === 'members' && (
        <div className="rounded-2xl bg-[#12161E] border border-[#232A36] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-[#38BDF8]" />
                {t('Kayıtlı Üye Veri Merkezi & Yetki Kontrolü', 'Registered Members Directory & Controls')}
              </h2>
              <p className="text-xs text-slate-400">
                {t(
                  'Firebase üzerinde kayıtlı üyeleri görüntüleyin, filtreleyin, yetki/paket atayın veya moderasyon bayrağı uygulayın.',
                  'Inspect registered platform members from Firestore, search accounts, and apply tier or moderation controls.'
                )}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative w-52">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  placeholder={t('Üye veya holding ara...', 'Search member...')}
                  className="w-full h-9 pl-8 pr-3 rounded-xl bg-[#0A0E16] border border-[#232A36] text-xs text-white"
                />
              </div>
              <button
                type="button"
                onClick={() => void loadDirectoryMembers()}
                disabled={membersLoading}
                className="h-9 px-3 rounded-xl bg-[#0A0E16] border border-white/[0.1] hover:border-[#F5D37A]/50 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${membersLoading ? 'animate-spin' : ''}`} />
                {t('Yenile', 'Refresh')}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] text-slate-400 text-[10px] uppercase">
                  <th className="py-2.5 pr-3">{t('Üye / Kullanıcı', 'Member')}</th>
                  <th className="py-2.5 pr-3">{t('Holding & Seviye', 'Holding & Rank')}</th>
                  <th className="py-2.5 pr-3">{t('Favori Piyasa', 'Market')}</th>
                  <th className="py-2.5 pr-3">{t('Durum', 'Status')}</th>
                  <th className="py-2.5 text-right">{t('Müdahale', 'Actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {members
                  .filter((m) => {
                    const q = memberSearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      m.displayName.toLowerCase().includes(q) ||
                      m.username.toLowerCase().includes(q) ||
                      m.holdingName.toLowerCase().includes(q)
                    );
                  })
                  .map((m) => {
                    const isRestricted = Boolean(restrictedIds[m.id]);
                    return (
                      <tr key={m.id} className="hover:bg-white/[0.02]">
                        <td className="py-3 pr-3">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs text-white shrink-0"
                              style={{ backgroundColor: m.avatarColor }}
                            >
                              {m.displayName.slice(0, 2).toUpperCase()}
                            </span>
                            <div className="min-w-0">
                              <div className="font-bold text-white flex items-center gap-1.5">
                                {m.displayName}
                                {m.isCurrentUser && (
                                  <span className="font-mono text-[9px] text-[#F5D37A] font-extrabold">
                                    (SİZ)
                                  </span>
                                )}
                              </div>
                              <div className="font-mono text-[10px] text-slate-400">@{m.username}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 pr-3">
                          <div className="font-semibold text-slate-200">{m.holdingName}</div>
                          <div className="text-[10px] font-mono text-[#F5D37A]">
                            Lv.{m.level} · {m.rankTitle}
                          </div>
                        </td>
                        <td className="py-3 pr-3 font-mono text-slate-300">{m.favoriteMarket}</td>
                        <td className="py-3 pr-3">
                          {isRestricted ? (
                            <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-[#F6465D]">
                              <AlertTriangle className="w-3 h-3" /> KISITLI
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-[#0ECB81]">
                              <CheckCircle2 className="w-3 h-3" /> {m.tier}
                            </span>
                          )}
                        </td>
                        <td className="py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {m.isCurrentUser && (
                              <button
                                type="button"
                                onClick={() => {
                                  adminPatchState({ subscriptionTier: 'vip', cashTry: state.cashTry + 10_000_000 });
                                  appendLog(`${m.displayName} hesabına VIP + 10M ₺ tanımlandı.`);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-[#FCD535]/15 hover:bg-[#FCD535]/25 border border-[#FCD535]/40 text-[#FCD535] text-[10px] font-extrabold cursor-pointer"
                              >
                                VIP +10M ₺
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setRestrictedIds((prev) => ({ ...prev, [m.id]: !prev[m.id] }));
                                appendLog(
                                  `${m.displayName} üyesi için moderasyon durumu: ${!isRestricted ? 'KISITLANDI' : 'AKTİF'}`
                                );
                              }}
                              className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold cursor-pointer inline-flex items-center gap-1 ${
                                isRestricted
                                  ? 'bg-[#0ECB81]/15 border-[#0ECB81]/40 text-[#0ECB81]'
                                  : 'bg-[#F6465D]/15 border-[#F6465D]/40 text-[#F6465D]'
                              }`}
                            >
                              {isRestricted ? (
                                <>
                                  <ShieldCheck className="w-3 h-3" /> {t('Kaldır', 'Unban')}
                                </>
                              ) : (
                                <>
                                  <Ban className="w-3 h-3" /> {t('Kısıtla', 'Restrict')}
                                </>
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 1: ECONOMY, VAULT, TIERS & QUICK INJECTIONS
          ===================================================================== */}
      {activeTab === 'economy' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 rounded-2xl bg-[#12161E] border border-[#232A36] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#FCD535]" />
                {t('Oyuncu & Kasa Değerlerini Anlık Düzenle', 'Live Player & Cash Vault Override')}
              </h2>
              <span className="font-mono text-xs font-bold text-[#0ECB81] tabular-nums">
                {formatMoney(state.cashTry, state.currency, state.usdTryRate, true)}
              </span>
            </div>

            {/* Instant Vault Injections */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-400">
                {t('Tek Tıkla Sanal Kasa Enjeksiyonu', 'One-Click Virtual Cash Injection')}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[1_000_000, 10_000_000, 100_000_000, 1_000_000_000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      const next = state.cashTry + amt;
                      setCashInput(String(Math.round(next)));
                      adminPatchState({ cashTry: next });
                    }}
                    className="h-10 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-[#0ECB81]/40 text-[#0ECB81] font-mono text-xs font-extrabold cursor-pointer"
                  >
                    +{amt >= 1_000_000_000 ? '1 Milyar' : `${amt / 1_000_000}M`} ₺
                  </button>
                ))}
              </div>
            </div>

            {/* Exact Input Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 block">
                <span className="text-[11px] font-semibold text-slate-400">
                  {t('Tam Nakit Bakiye (₺)', 'Exact Cash Balance (₺)')}
                </span>
                <input
                  type="number"
                  value={cashInput}
                  onChange={(e) => setCashInput(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#0E1219] border border-[#232A36] font-mono text-sm font-bold text-white"
                />
              </label>

              <label className="space-y-1 block">
                <span className="text-[11px] font-semibold text-slate-400">
                  {t('Toplam XP Puanı', 'Total XP Points')}
                </span>
                <input
                  type="number"
                  value={xpInput}
                  onChange={(e) => setXpInput(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#0E1219] border border-[#232A36] font-mono text-sm font-bold text-white"
                />
              </label>

              <label className="space-y-1 block">
                <span className="text-[11px] font-semibold text-slate-400">
                  {t('Kredi Skoru (300 - 1000)', 'Credit Score (300 - 1000)')}
                </span>
                <input
                  type="number"
                  min={300}
                  max={1000}
                  value={creditInput}
                  onChange={(e) => setCreditInput(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#0E1219] border border-[#232A36] font-mono text-sm font-bold text-white"
                />
              </label>

              <label className="space-y-1 block">
                <span className="text-[11px] font-semibold text-slate-400">
                  {t('Oyun Günü', 'Current Day')}
                </span>
                <input
                  type="number"
                  min={1}
                  value={dayInput}
                  onChange={(e) => setDayInput(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#0E1219] border border-[#232A36] font-mono text-sm font-bold text-white"
                />
              </label>

              <label className="space-y-1 block sm:col-span-2">
                <span className="text-[11px] font-semibold text-slate-400">
                  {t('Yatırımcı / CEO Adı', 'Executive / Player Name')}
                </span>
                <input
                  type="text"
                  value={playerNameInput}
                  onChange={(e) => setPlayerNameInput(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#0E1219] border border-[#232A36] text-sm font-bold text-white"
                />
              </label>
            </div>

            <button
              type="button"
              onClick={() =>
                adminPatchState({
                  cashTry: Math.max(0, Number(cashInput) || 0),
                  xp: Math.max(0, Number(xpInput) || 0),
                  creditScore: Math.max(300, Math.min(1000, Number(creditInput) || 780)),
                  day: Math.max(1, Number(dayInput) || 1),
                  playerName: playerNameInput.trim() || state.playerName,
                })
              }
              className="w-full h-11 rounded-xl gold-gradient text-[#0A0D12] font-display font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {t('Ekonomi Değerlerini Uygula', 'Apply Economy Changes')}
            </button>
          </div>

          {/* Right: Multipliers, Tier & Instant Actions */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl bg-[#12161E] border border-[#232A36] p-5 space-y-4">
              <h3 className="font-display font-bold text-sm text-white">
                {t('Üyelik, Ofis & Global Çarpanlar', 'Tier, HQ Level & Global Multipliers')}
              </h3>

              {/* Tier Selector */}
              <div className="space-y-1.5">
                <div className="text-[11px] text-slate-400 font-semibold">
                  {t('Abonelik Paketi', 'Subscription Tier')}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(['free', 'pro', 'vip'] as SubscriptionTier[]).map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => adminPatchState({ subscriptionTier: tier })}
                      className={`h-9 rounded-xl border font-mono text-xs font-extrabold uppercase cursor-pointer ${
                        state.subscriptionTier === tier
                          ? 'bg-[#FCD535] text-[#0A0D12] border-[#FCD535]'
                          : 'bg-[#0E1219] text-slate-300 border-[#232A36]'
                      }`}
                    >
                      {tier}
                    </button>
                  ))}
                </div>
              </div>

              {/* Passive Income Multiplier */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-semibold">
                    {t('Pasif Gelir Çarpanı', 'Passive Income Multiplier')}
                  </span>
                  <span className="font-mono font-extrabold text-[#0ECB81]">
                    {cfg.passiveIncomeMultiplier.toFixed(1)}x
                  </span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={10}
                  step={0.5}
                  value={cfg.passiveIncomeMultiplier}
                  onChange={(e) =>
                    updateAdminConfig({ passiveIncomeMultiplier: Number(e.target.value) })
                  }
                  className="w-full accent-[#0ECB81]"
                />
              </div>

              {/* XP Multiplier */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-semibold">
                    {t('XP Kazanım Çarpanı', 'XP Gain Multiplier')}
                  </span>
                  <span className="font-mono font-extrabold text-[#FCD535]">
                    {cfg.xpMultiplier.toFixed(0)}x
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={cfg.xpMultiplier}
                  onChange={(e) => updateAdminConfig({ xpMultiplier: Number(e.target.value) })}
                  className="w-full accent-[#FCD535]"
                />
              </div>

              {/* Quick Time & Debt Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[#232A36]">
                <button
                  type="button"
                  onClick={adminTriggerInstantPayday}
                  className="h-10 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-sky-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FastForward className="w-3.5 h-3.5" />
                  {t('+1 Gün & Gelir Öde', '+1 Day & Payday')}
                </button>
                <button
                  type="button"
                  onClick={() => adminPatchState({ activeLoans: [] })}
                  className="h-10 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-[#0ECB81]/40 text-[#0ECB81] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {t('Tüm Borçları Sil', 'Wipe All Loans')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 2: MARKETS, FULL BINANCE PAIR SYNC & LIVE PRICE CONTROLLER
          ===================================================================== */}
      {activeTab === 'markets' && (
        <div className="space-y-4">
          {/* Top Market Engine Config Strip */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-[#12161E] border border-[#232A36] p-4 space-y-3">
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#FCD535]" />
                {t('Tam Küresel Kripto Parite Evreni', 'Full Global Crypto Pair Universe')}
              </div>
              <p className="text-xs text-slate-400">
                {t(
                  'Açık 24 saatlik küresel kripto akışından tüm aktif USDT paritelerini 1:1 gerçek fiyatlarıyla terminale indir.',
                  'Import all active live USDT crypto pairs 1:1 with real 24h prices and volume into the terminal.'
                )}
              </p>
              <button
                type="button"
                disabled={syncingBinance}
                onClick={handleSyncBinance}
                className="w-full h-10 rounded-xl gold-gradient text-[#0A0D12] font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncingBinance ? 'animate-spin' : ''}`} />
                {syncingBinance
                  ? t('Kripto Pariteleri Senkronize Ediliyor...', 'Syncing Crypto Pairs...')
                  : t('Tüm Canlı USDT Paritelerini Çek', 'Sync All Live USDT Pairs')}
              </button>
            </div>

            <div className="rounded-2xl bg-[#12161E] border border-[#232A36] p-4 space-y-3">
              <div className="text-xs font-bold text-white">
                {t('Komisyon, Kaldıraç & USD/TRY Kuru', 'Fee, Max Leverage & USD/TRY')}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1 block">
                  <span className="text-[10px] text-slate-400">{t('Komisyon (%)', 'Fee (%)')}</span>
                  <input
                    type="number"
                    step={0.01}
                    min={0}
                    max={0.5}
                    value={cfg.commissionRatePct}
                    onChange={(e) =>
                      updateAdminConfig({ commissionRatePct: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="w-full h-9 px-2.5 rounded-lg bg-[#0E1219] border border-[#232A36] font-mono text-xs text-white"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[10px] text-slate-400">{t('Maks Kaldıraç', 'Max Lev')}</span>
                  <input
                    type="number"
                    min={10}
                    max={250}
                    value={cfg.maxLeverageOverride}
                    onChange={(e) =>
                      updateAdminConfig({
                        maxLeverageOverride: Math.max(10, Math.min(250, Number(e.target.value) || 125)),
                      })
                    }
                    className="w-full h-9 px-2.5 rounded-lg bg-[#0E1219] border border-[#232A36] font-mono text-xs text-white"
                  />
                </label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step={0.05}
                  value={usdTryInput}
                  onChange={(e) => setUsdTryInput(e.target.value)}
                  className="flex-1 h-9 px-2.5 rounded-lg bg-[#0E1219] border border-[#232A36] font-mono text-xs text-white"
                  placeholder="USD/TRY"
                />
                <button
                  type="button"
                  onClick={() => updateAdminConfig({ usdTryOverride: Number(usdTryInput) || null })}
                  className="h-9 px-3 rounded-lg bg-[#1E2532] border border-[#FCD535]/50 text-[#FCD535] text-xs font-bold cursor-pointer"
                >
                  {t('Kur Kilitle', 'Lock FX')}
                </button>
                <button
                  type="button"
                  onClick={() => updateAdminConfig({ usdTryOverride: null })}
                  className="h-9 px-2.5 rounded-lg bg-[#0E1219] border border-[#232A36] text-slate-400 text-[11px] font-bold cursor-pointer"
                >
                  Auto
                </button>
              </div>
            </div>

            {/* Add Custom Pair Form */}
            <div className="rounded-2xl bg-[#12161E] border border-[#232A36] p-4 space-y-2.5">
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-[#0ECB81]" />
                {t('Yeni Özel Parite / Coin Ekle', 'Add Custom Market Pair')}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Sembol (örn. MYCOIN)"
                  value={newSym}
                  onChange={(e) => setNewSym(e.target.value)}
                  className="h-8 px-2.5 rounded-lg bg-[#0E1219] border border-[#232A36] text-xs text-white"
                />
                <input
                  type="text"
                  placeholder="Adı"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="h-8 px-2.5 rounded-lg bg-[#0E1219] border border-[#232A36] text-xs text-white"
                />
                <input
                  type="number"
                  placeholder="Fiyat (₺)"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  className="h-8 px-2.5 rounded-lg bg-[#0E1219] border border-[#232A36] font-mono text-xs text-white"
                />
                <select
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value as MarketCategory)}
                  className="h-8 px-2 rounded-lg bg-[#0E1219] border border-[#232A36] text-xs text-white"
                >
                  <option value="crypto">Crypto</option>
                  <option value="bist">BIST</option>
                  <option value="global">Global</option>
                  <option value="commodity">Commodity</option>
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Opsiyonel USDT Sembol (örn. PEPEUSDT)"
                  value={newBinanceSym}
                  onChange={(e) => setNewBinanceSym(e.target.value)}
                  className="flex-1 h-8 px-2.5 rounded-lg bg-[#0E1219] border border-[#232A36] font-mono text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (
                      adminAddCustomPair({
                        symbol: newSym,
                        name: newName,
                        priceTry: Number(newPrice) || 100,
                        category: newCat,
                        sector: 'Admin Listing',
                        maxLeverage: cfg.maxLeverageOverride,
                        binanceSymbol: newBinanceSym || undefined,
                      })
                    ) {
                      setNewSym('');
                      setNewName('');
                      setNewBinanceSym('');
                    }
                  }}
                  className="h-8 px-3 rounded-lg bg-[#0ECB81] text-[#0A0D12] font-bold text-xs cursor-pointer"
                >
                  {t('Ekle', 'Add')}
                </button>
              </div>
            </div>
          </div>

          {/* Live Price Injector Table */}
          <div className="rounded-2xl bg-[#12161E] border border-[#232A36] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display font-bold text-sm text-white">
                {t('Canlı Enstrüman Fiyat Müdahale Masası', 'Live Instrument Price Controller')}
              </h3>
              <div className="relative w-full sm:w-72">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={marketSearch}
                  onChange={(e) => setMarketSearch(e.target.value)}
                  placeholder={t('BTC, THYAO, AAPL, SOL ara...', 'Search BTC, THYAO, AAPL...')}
                  className="w-full h-9 pl-8 pr-3 rounded-xl bg-[#0E1219] border border-[#232A36] text-xs text-white"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#232A36] text-slate-400 text-[10px] uppercase">
                    <th className="py-2 pr-3">{t('Parite', 'Pair')}</th>
                    <th className="py-2 pr-3">{t('Anlık Fiyat', 'Live Price')}</th>
                    <th className="py-2 pr-3">{t('Hızlı Pump / Dump', 'Quick Move')}</th>
                    <th className="py-2">{t('Özel Fiyat (₺)', 'Exact Price (₺)')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#232A36]/70">
                  {filteredMarkets.map((m) => {
                    const isOverridden = Boolean(cfg.customPriceOverrides?.[m.symbol]);
                    return (
                      <tr key={m.symbol} className="hover:bg-[#1A202B]/50">
                        <td className="py-2.5 pr-3">
                          <div className="font-mono font-bold text-white flex items-center gap-1.5">
                            {m.symbol}
                            {isOverridden && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-[#FCD535] text-[9px]">
                                LOCKED
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400">{m.name}</div>
                        </td>
                        <td className="py-2.5 pr-3 font-mono font-bold text-white tabular-nums">
                          {formatPrice(m.priceTry, 'TRY', state.usdTryRate)}
                        </td>
                        <td className="py-2.5 pr-3">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => adminOverridePrice(m.symbol, m.priceTry * 1.1)}
                              className="px-2 py-1 rounded-lg bg-emerald-500/15 text-[#0ECB81] font-mono text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <TrendingUp className="w-3 h-3" /> +10%
                            </button>
                            <button
                              type="button"
                              onClick={() => adminOverridePrice(m.symbol, m.priceTry * 0.9)}
                              className="px-2 py-1 rounded-lg bg-rose-500/15 text-[#F6465D] font-mono text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <TrendingDown className="w-3 h-3" /> -10%
                            </button>
                            {isOverridden && (
                              <button
                                type="button"
                                onClick={() => adminOverridePrice(m.symbol, null)}
                                className="px-2 py-1 rounded-lg bg-[#1E2532] text-slate-300 text-[10px] font-bold cursor-pointer"
                              >
                                {t('Canlıya Dön', 'Reset')}
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="py-2.5">
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              value={customPrices[m.symbol] ?? ''}
                              onChange={(e) =>
                                setCustomPrices((prev) => ({ ...prev, [m.symbol]: e.target.value }))
                              }
                              placeholder={m.priceTry.toFixed(2)}
                              className="w-28 h-8 px-2 rounded-lg bg-[#0E1219] border border-[#232A36] font-mono text-xs text-white"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const v = Number(customPrices[m.symbol]);
                                if (v > 0) adminOverridePrice(m.symbol, v);
                              }}
                              className="h-8 px-2.5 rounded-lg bg-[#FCD535] text-[#0A0D12] font-bold text-[11px] cursor-pointer"
                            >
                              OK
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 3: GLOBAL ANNOUNCEMENT BANNER, FEATURE FLAGS & FULL UNLOCK
          ===================================================================== */}
      {activeTab === 'modules' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-[#12161E] border border-[#232A36] p-5 space-y-4">
            <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-[#FCD535]" />
              {t('Global Canlı Duyuru Bandı', 'Global Breaking Announcement Banner')}
            </h3>
            <p className="text-xs text-slate-400">
              {t(
                'Buraya yazdığın mesaj uygulamanın en üstünde tüm sayfalarda anında canlı duyuru olarak görünür.',
                'Any text saved here renders live at the top of every workspace across the entire platform.'
              )}
            </p>
            <input
              type="text"
              value={bannerInput}
              onChange={(e) => setBannerInput(e.target.value)}
              placeholder={t(
                'Örn: Otomatik İK & Holding Temettü Haftası +%200 Aktif!',
                'e.g. Auto-HR & Holding Dividend Week +200% Live Now!'
              )}
              className="w-full h-10 px-3 rounded-xl bg-[#0E1219] border border-[#232A36] text-xs text-white"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => updateAdminConfig({ announcementBanner: bannerInput.trim() })}
                className="flex-1 h-10 rounded-xl gold-gradient text-[#0A0D12] font-extrabold text-xs cursor-pointer"
              >
                {t('Duyuruyu Yayınla', 'Publish Banner')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setBannerInput('');
                  updateAdminConfig({ announcementBanner: '' });
                }}
                className="h-10 px-4 rounded-xl bg-[#0E1219] border border-[#232A36] text-slate-300 text-xs font-bold cursor-pointer"
              >
                {t('Temizle', 'Clear')}
              </button>
            </div>

            <div className="pt-3 border-t border-[#232A36] space-y-2.5">
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <Crown className="w-4 h-4 text-[#FCD535]" />
                {t('Süper Admin Hızlı Kilit Açma', 'Super Admin Master Unlocks')}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={adminUnlockAllEmpire}
                  className="h-11 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-[#0A0D12] font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Trophy className="w-4 h-4" />
                  {t('VIP + Tüm Şirketleri Aç', 'Unlock VIP + All Firms')}
                </button>
                <button
                  type="button"
                  onClick={resetProgress}
                  className="h-11 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  {t('Fabrika Ayarlarına Sıfırla', 'Factory Reset Account')}
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#12161E] border border-[#232A36] p-5 space-y-3">
            <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
              <Settings2 className="w-4 h-4 text-sky-400" />
              {t('Platform Modül Anahtarları', 'Platform Feature Flags')}
            </h3>
            <div className="space-y-2">
              {(
                [
                  { key: 'copyTrade', tr: 'Copy Trading Fonları', en: 'Copy Trading Vaults' },
                  { key: 'options', tr: 'Opsiyonlar Masası (CALL / PUT)', en: 'Options Desk (CALL / PUT)' },
                  { key: 'bots', tr: 'Otomatik Grid & DCA Botları', en: 'Automated Grid & DCA Bots' },
                  { key: 'whaleAlerts', tr: 'Canlı Küresel Balina Radarı', en: 'Live Global Whale Radar' },
                ] as const
              ).map((item) => {
                const enabled = cfg.modulesEnabled[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() =>
                      updateAdminConfig({
                        modulesEnabled: {
                          ...cfg.modulesEnabled,
                          [item.key]: !enabled,
                        },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E1219] border border-[#232A36] hover:border-slate-500 flex items-center justify-between text-xs cursor-pointer"
                  >
                    <span className="font-semibold text-white">
                      {lang === 'en' ? item.en : item.tr}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-md font-mono text-[10px] font-extrabold ${
                        enabled
                          ? 'bg-[#0ECB81] text-[#0A0D12]'
                          : 'bg-rose-500/20 text-rose-400'
                      }`}
                    >
                      {enabled ? 'AKTİF' : 'KAPALI'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 5: LIVE JSON STATE INSPECTOR & PATCHER
          ===================================================================== */}
      {activeTab === 'json' && (
        <div className="rounded-2xl bg-[#12161E] border border-[#232A36] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
              <Database className="w-4 h-4 text-violet-400" />
              {t('Tam Uygulama State JSON Editörü', 'Full Application State JSON Editor')}
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setJsonText(JSON.stringify(state, null, 2));
                  setJsonError(null);
                }}
                className="px-3 py-1.5 rounded-lg bg-[#0E1219] border border-[#232A36] text-xs font-bold text-slate-300 cursor-pointer"
              >
                {t('Yenile', 'Reload')}
              </button>
              <button
                type="button"
                onClick={handleApplyJson}
                className="px-4 py-1.5 rounded-lg gold-gradient text-[#0A0D12] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                {t('JSON Uygula', 'Apply JSON Patch')}
              </button>
            </div>
          </div>

          {jsonError && (
            <div className="px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-300 font-mono">
              {jsonError}
            </div>
          )}

          <textarea
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            rows={18}
            spellCheck={false}
            className="w-full p-3.5 rounded-xl bg-[#090C11] border border-[#232A36] font-mono text-[11px] leading-relaxed text-emerald-300 focus:outline-none"
          />
        </div>
      )}
    </div>
  );
};
