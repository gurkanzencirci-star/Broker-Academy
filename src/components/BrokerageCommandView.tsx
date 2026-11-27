import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Award,
  Ban,
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  Coins,
  Cpu,
  Crown,
  Edit3,
  Eye,
  Flame,
  Gavel,
  Globe2,
  Layers,
  Lock,
  Megaphone,
  PauseCircle,
  PlayCircle,
  Plus,
  RefreshCw,
  Scale,
  ScrollText,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  TrendingUp,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  Wallet,
  XCircle,
  Zap,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import {
  BROKERAGE_DIRECTORS,
  BROKERAGE_MANAGERS,
  ZNC_DESKS,
  ZNC_ESTABLISH_COST_TRY,
  ZNC_LICENSE_TIERS,
  getDirectorUpgradeCost,
  getZncDeskUpgradeCost,
  hydrateZncFinanceState,
} from '../data/zncFinance';
import { GameEngine } from '../hooks/useGameEngine';
import {
  BrokerageListedAsset,
  BrokeragePolicyStance,
  NavSection,
  ZncDeskId,
} from '../types';
import { formatMoney } from '../utils/formatters';
import { D3Sparkline } from './D3Sparkline';

interface BrokerageCommandViewProps {
  engine: GameEngine;
  onNavigate?: (section: NavSection) => void;
}

type BrokerageTab = 'overview' | 'leadership' | 'listings' | 'policies' | 'desks';

const DESK_ICON_MAP: Record<ZncDeskId, React.ComponentType<{ className?: string }>> = {
  spotDesk: BarChart3,
  futuresPool: Zap,
  ipoUnderwriting: Briefcase,
  cryptoCustody: ShieldCheck,
  marketMaker: Cpu,
  primeApi: Globe2,
};

const DESK_ACCENTS: Record<
  'gold' | 'emerald' | 'sky' | 'violet' | 'amber' | 'rose',
  { bg: string; bar: string; text: string }
> = {
  emerald: { bg: 'bg-emerald-500/15 text-[#0ECB81] border-emerald-500/35', bar: 'bg-[#0ECB81]', text: 'text-[#0ECB81]' },
  gold: { bg: 'bg-amber-500/15 text-[#FCD535] border-amber-500/35', bar: 'bg-[#FCD535]', text: 'text-[#FCD535]' },
  sky: { bg: 'bg-sky-500/15 text-sky-400 border-sky-500/35', bar: 'bg-sky-400', text: 'text-sky-400' },
  violet: { bg: 'bg-violet-500/15 text-violet-400 border-violet-500/35', bar: 'bg-violet-400', text: 'text-violet-400' },
  amber: { bg: 'bg-orange-500/15 text-orange-400 border-orange-500/35', bar: 'bg-orange-400', text: 'text-orange-400' },
  rose: { bg: 'bg-rose-500/15 text-rose-400 border-rose-500/35', bar: 'bg-rose-400', text: 'text-rose-400' },
};

const LEVERAGE_TIERS = [10, 25, 50, 100, 125];

export const BrokerageCommandView: React.FC<BrokerageCommandViewProps> = ({ engine }) => {
  const { t, maskMoney } = useAppSettings();
  const {
    state,
    markets,
    zncMetrics,
    establishZncFinance,
    upgradeZncLicense,
    upgradeZncDesk,
    runZncMarketingCampaign,
    collectZncFinanceDividends,
    appointBrokerageManager,
    toggleBrokerageAutoManage,
    setBrokeragePolicyStance,
    hireOrUpgradeBrokerageDirector,
    dismissBrokerageDirector,
    approveListingApplication,
    rejectListingApplication,
    listCustomBrokerageAsset,
    setListedAssetStatus,
    toggleListedAssetPromo,
    setBrokerageFeeStructure,
    setBrokerageMaxLeverage,
    injectBrokerageInsuranceFund,
    toggleBrokerageWithdrawalsPaused,
    runBrokerageSpkAudit,
    renameBrokerageCompany,
  } = engine;

  const znc = useMemo(() => hydrateZncFinanceState(state.zncFinance), [state.zncFinance]);
  const [activeTab, setActiveTab] = useState<BrokerageTab>('overview');
  const [assetFilter, setAssetFilter] = useState<'all' | 'active' | 'monitoring' | 'delisted'>('all');
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(znc.companyName);

  // Custom Listing Studio state
  const [customSym, setCustomSym] = useState('');
  const [customName, setCustomName] = useState('');
  const [customCat, setCustomCat] = useState<BrokerageListedAsset['category']>('Kripto');

  const fmt = (v: number, compact = true) =>
    maskMoney(formatMoney(v, state.currency, state.usdTryRate, compact));
  const fmtRaw = (v: number, compact = true) =>
    formatMoney(v, state.currency, state.usdTryRate, compact);

  const listedAssets = znc.listedAssets ?? [];
  const listingQueue = znc.listingQueue ?? [];
  const activityLog = znc.activityLog ?? [];

  const filteredAssets = useMemo(() => {
    if (assetFilter === 'all') return listedAssets;
    return listedAssets.filter((a) => a.status === assetFilter);
  }, [listedAssets, assetFilter]);

  const traderCapPct = useMemo(() => {
    if (!zncMetrics.licenseDef.traderCap) return 0;
    return Math.min(100, Math.round((znc.activeTraders / zncMetrics.licenseDef.traderCap) * 100));
  }, [znc.activeTraders, zncMetrics.licenseDef.traderCap]);

  const campaignCost = Math.round(95_000 * znc.licenseTier);
  const complianceScore = znc.complianceScore ?? 82;
  const makerBps = znc.makerFeeBps ?? 10;
  const takerBps = znc.takerFeeBps ?? 20;
  const maxLev = znc.maxClientLeverage ?? 25;

  // Pre-Establishment Full-Screen Launch Experience
  if (!znc.established) {
    const canAfford = state.cashTry >= ZNC_ESTABLISH_COST_TRY;
    return (
      <div className="space-y-5 animate-page-enter">
        <div className="relative overflow-hidden rounded-2xl border border-[#FCD535]/35 bg-[#0D1320] p-6 sm:p-8 shadow-2xl">
          <img
            src={APP_IMAGES.zncHqSkyline}
            alt="Aracı Kurum Genel Merkezi"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-32 pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070B13]/96 via-[#0D1424]/88 to-[#090E18]/75 pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#FCD535]/15 border border-[#FCD535]/40 text-xs font-extrabold text-[#FCD535]">
                <Building2 className="w-4 h-4" />
                {t('BAĞIMSIZ ARACI KURUM & BORSA YÖNETİM MERKEZİ', 'STANDALONE BROKERAGE & EXCHANGE HQ')}
              </div>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight">
                {t('Kendi Lisanslı Aracı Kurumunu Kur ve En İnce Ayrıntısına Kadar Yönet', 'Establish & Govern Your Own Institutional Brokerage')}
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                {t(
                  'Genel Müdür ve 5 departman direktörü ata, otonom yönetim politikası belirle, yeni coin ve hisse listeleme başvurularını onayla veya riskli varlıkları borsandan delist et. Maker/Taker komisyonlarından SPK denetimine kadar tam yetki sende.',
                  'Appoint a Managing Director & 5 department heads, activate autonomous governance, approve token/equity listings or delist risky assets, tune Maker/Taker fees, and pass regulatory audits.'
                )}
              </p>
            </div>

            <div className="shrink-0 w-full lg:w-80 rounded-2xl border border-white/12 bg-[#0A0F1A]/95 p-5 space-y-3.5 shadow-xl">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>{t('SPK Tip-1 Kuruluş Sermayesi', 'Tier-1 Establishment Capital')}</span>
                <span className="font-mono font-bold text-[#FCD535]">SPK-L1</span>
              </div>
              <div className="font-mono font-extrabold text-2xl text-[#FCD535] tabular-nums">
                {fmtRaw(ZNC_ESTABLISH_COST_TRY, false)}
              </div>
              <div className="flex items-center justify-between text-xs pt-2 border-t border-white/10">
                <span className="text-slate-400">{t('Mevcut Kasa', 'Available Cash')}</span>
                <span className={`font-mono font-bold ${canAfford ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>
                  {fmt(state.cashTry)}
                </span>
              </div>
              <button
                type="button"
                onClick={establishZncFinance}
                disabled={!canAfford}
                className={`w-full py-3.5 px-4 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  canAfford
                    ? 'gold-gradient text-[#07090D] hover:brightness-105 shadow-lg'
                    : 'bg-[#182030] text-slate-500 cursor-not-allowed'
                }`}
              >
                <Crown className="w-5 h-5" />
                <span>{t('Aracı Kurumu Resmen Kur', 'Establish Brokerage Now')}</span>
              </button>
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10">
            {[
              {
                icon: UserCheck,
                title: t('Genel Müdür & 5 Direktör', 'GM & 5 Directors'),
                desc: t('Otonom yönetim, risk & uyum ekibi', 'Auto-pilot, risk & compliance board'),
                color: 'text-[#FCD535] bg-amber-500/15',
              },
              {
                icon: Gavel,
                title: t('Listeleme & Delist Komitesi', 'Listing & Delisting Board'),
                desc: t('Başvuruları onayla, riskli coinleri delist et', 'Approve listings & delist toxic assets'),
                color: 'text-[#0ECB81] bg-emerald-500/15',
              },
              {
                icon: Sliders,
                title: t('Maker/Taker & Kaldıraç', 'Maker/Taker & Leverage'),
                desc: t('Bps komisyon, 125x limit & sigorta fonu', 'Bps fees, 125x cap & insurance fund'),
                color: 'text-sky-400 bg-sky-500/15',
              },
              {
                icon: ShieldCheck,
                title: t('SPK Denetimi & PoR', 'Compliance & PoR Audit'),
                desc: t('1:1 Rezerv Kanıtı & canlı operasyon günlüğü', '1:1 Proof of Reserves & live audit log'),
                color: 'text-violet-400 bg-violet-500/15',
              },
            ].map((pillar, i) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={i}
                  className="rounded-xl bg-[#0A0F1A]/90 border border-white/10 p-4 flex items-center gap-3"
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${pillar.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display font-bold text-sm text-white truncate">{pillar.title}</div>
                    <div className="text-xs text-slate-400 truncate mt-0.5">{pillar.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const TABS: {
    id: BrokerageTab;
    labelTr: string;
    labelEn: string;
    subTr: string;
    subEn: string;
    badge?: string | number;
    icon: React.ComponentType<{ className?: string }>;
    accent: string;
  }[] = [
    {
      id: 'overview',
      labelTr: 'Genel Merkez',
      labelEn: 'HQ Overview',
      subTr: 'Bilanço & Canlı Günlük',
      subEn: 'P&L & Live Ops Log',
      icon: Building2,
      accent: '#FCD535',
    },
    {
      id: 'leadership',
      labelTr: 'Müdür & Ekip',
      labelEn: 'GM & Directors',
      subTr: zncMetrics.managerDef ? zncMetrics.managerDef.name : t('Müdür Boş!', 'No GM!'),
      subEn: zncMetrics.managerDef ? zncMetrics.managerDef.name : 'Vacant GM',
      badge: `${zncMetrics.totalDirectorLevels}`,
      icon: Users,
      accent: '#38BDF8',
    },
    {
      id: 'listings',
      labelTr: 'Listeleme & Delist',
      labelEn: 'Listing & Delist',
      subTr: `${zncMetrics.activeListedCount}/${zncMetrics.maxAssetSlots} ${t('Aktif Tahta', 'Active')}`,
      subEn: `${zncMetrics.activeListedCount}/${zncMetrics.maxAssetSlots} Active`,
      badge: listingQueue.length > 0 ? `+${listingQueue.length}` : undefined,
      icon: Gavel,
      accent: '#0ECB81',
    },
    {
      id: 'policies',
      labelTr: 'Komisyon & SPK',
      labelEn: 'Fees & Compliance',
      subTr: `%${(makerBps / 100).toFixed(2)}/%${(takerBps / 100).toFixed(2)} · SPK ${complianceScore}`,
      subEn: `${(makerBps / 100).toFixed(2)}%/${(takerBps / 100).toFixed(2)}% · SPK ${complianceScore}`,
      icon: Scale,
      accent: '#A855F7',
    },
    {
      id: 'desks',
      labelTr: 'Lisans & 6 Masa',
      labelEn: 'Licenses & Desks',
      subTr: `L${znc.licenseTier} · ${zncMetrics.totalDeskLevels} ${t('Seviye', 'Lvls')}`,
      subEn: `L${znc.licenseTier} · ${zncMetrics.totalDeskLevels} Lvls`,
      icon: Layers,
      accent: '#F59E0B',
    },
  ];

  return (
    <div className="space-y-5 animate-page-enter">
      {/* =====================================================================
          EXECUTIVE BROKERAGE HEADQUARTERS BANNER
          ===================================================================== */}
      <section className="relative overflow-hidden rounded-2xl border border-[#FCD535]/35 bg-[#0D1320] p-5 sm:p-6 shadow-xl">
        <img
          src={APP_IMAGES.zncHqSkyline}
          alt="Aracı Kurum Genel Merkezi"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-26 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070B13]/96 via-[#0E1525]/88 to-[#0B0F17]/75 pointer-events-none" />

        <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-5">
          <div className="space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="w-12 h-12 rounded-2xl gold-gradient text-[#07090D] flex items-center justify-center shrink-0 shadow-lg">
                <Building2 className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                {editingName ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      maxLength={42}
                      className="px-3 py-1 rounded-lg bg-[#090D16] border border-[#FCD535]/60 text-white font-display font-extrabold text-lg focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        renameBrokerageCompany(draftName);
                        setEditingName(false);
                      }}
                      className="px-3 py-1.5 rounded-lg gold-gradient text-[#07090D] font-bold text-xs cursor-pointer"
                    >
                      {t('Kaydet', 'Save')}
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="font-display font-extrabold text-xl sm:text-2xl text-white tracking-tight truncate">
                      {znc.companyName}
                    </h1>
                    <button
                      type="button"
                      onClick={() => {
                        setDraftName(znc.companyName);
                        setEditingName(true);
                      }}
                      className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] text-slate-300 hover:text-[#FCD535] cursor-pointer"
                      title={t('Kurum Adını Değiştir', 'Rename Brokerage')}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#FCD535]/15 border border-[#FCD535]/40 text-xs font-extrabold text-[#FCD535]">
                      {t(zncMetrics.licenseDef.nameTr, zncMetrics.licenseDef.nameEn)}
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300 mt-1">
                  <span className="inline-flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-sky-400" />
                    {t('Genel Müdür:', 'GM:')}{' '}
                    <strong className="text-white">
                      {zncMetrics.managerDef ? zncMetrics.managerDef.name : t('Atanmadı', 'Vacant')}
                    </strong>
                    {zncMetrics.managerDef && znc.autoManageEnabled !== false && (
                      <span className="text-[#0ECB81] font-bold">· {t('Otonom Aktif', 'Auto-Pilot')}</span>
                    )}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#0ECB81]" />
                    SPK: <strong className={complianceScore >= 75 ? 'text-[#0ECB81]' : 'text-[#F6465D]'}>{complianceScore}/100</strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-[#FCD535]" />
                    {t('İtibar:', 'Rep:')} <strong className="text-white">{znc.reputationScore}/100</strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Zap className="w-3.5 h-3.5 text-cyan-400" />
                    {zncMetrics.matchingLatencyMs} ms
                  </span>
                </div>
              </div>
            </div>

            {znc.withdrawalsPaused && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F6465D]/20 border border-[#F6465D]/50 text-xs font-bold text-rose-200">
                <AlertTriangle className="w-4 h-4 text-[#F6465D]" />
                {t('Müşteri çekimleri bakım modunda duraklatıldı — günlük hacim geçici olarak düşük.', 'Client withdrawals paused — daily volume reduced.')}
              </div>
            )}
          </div>

          {/* Right Action Box: Dividend Vault Collection */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <div className="rounded-xl bg-[#0A0F19]/95 border border-white/12 px-4 py-3 min-w-[185px]">
              <div className="text-xs text-slate-400 flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-[#FCD535]" />
                {t('Biriken Temettü Havuzu', 'Dividend Fee Vault')}
              </div>
              <div className="font-mono font-extrabold text-xl text-[#0ECB81] tabular-nums mt-0.5">
                {fmt(znc.accumulatedFeesTry)}
              </div>
            </div>
            <button
              type="button"
              onClick={collectZncFinanceDividends}
              disabled={znc.accumulatedFeesTry <= 0}
              className={`px-5 py-3.5 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                znc.accumulatedFeesTry > 0
                  ? 'gold-gradient text-[#07090D] hover:brightness-105 shadow-lg'
                  : 'bg-[#171E2E] text-slate-500 cursor-not-allowed'
              }`}
            >
              <Coins className="w-5 h-5" />
              <span>{t('Temettüyü Tahsil Et', 'Collect Dividends')}</span>
            </button>
          </div>
        </div>
      </section>

      {/* =====================================================================
          5-CARD VISUAL WORKSPACE SWITCHER
          ===================================================================== */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative rounded-2xl p-3.5 text-left border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                active
                  ? 'bg-[#131B2B] border-[#FCD535]/75 shadow-[0_6px_18px_-8px_rgba(252,213,53,0.35)]'
                  : 'bg-[#0E131D] border-white/[0.08] hover:border-white/25 hover:bg-[#121926]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border"
                  style={{
                    color: active ? '#07090D' : tab.accent,
                    backgroundColor: active ? tab.accent : `${tab.accent}18`,
                    borderColor: `${tab.accent}55`,
                  }}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className={`font-display font-extrabold text-sm truncate ${active ? 'text-[#FCD535]' : 'text-white'}`}>
                    {t(tab.labelTr, tab.labelEn)}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate mt-0.5">
                    {t(tab.subTr, tab.subEn)}
                  </div>
                </div>
              </div>
              {tab.badge && (
                <span className="px-2 py-0.5 rounded-lg bg-[#0ECB81]/20 border border-[#0ECB81]/45 font-mono text-[11px] font-extrabold text-[#0ECB81] shrink-0">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </section>

      {/* =====================================================================
          TAB 1: GENEL MERKEZ (KPIs + D3 Chart + Live Activity Log)
          ===================================================================== */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          {/* 4 Institutional KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
            <div className="rounded-2xl bg-[#0F1522] border border-white/[0.08] p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{t('Tahmini Net Günlük Kâr', 'Est. Net Daily Profit')}</span>
                <TrendingUp className="w-4 h-4 text-[#0ECB81]" />
              </div>
              <div className="font-mono font-extrabold text-2xl text-[#0ECB81] tabular-nums">
                +{fmt(zncMetrics.estimatedNetDailyProfitTry)}
              </div>
              <div className="text-xs text-slate-400 flex items-center justify-between">
                <span>{t('Brüt:', 'Gross:')} {fmt(zncMetrics.estimatedDailyRevenueTry)}</span>
                <span className="text-rose-400 font-mono">-{fmt(zncMetrics.dailyTeamPayrollTry)} {t('maaş', 'pay')}</span>
              </div>
            </div>

            <div className="rounded-2xl bg-[#0F1522] border border-white/[0.08] p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{t('Günlük Emir Hacmi', 'Daily Order Volume')}</span>
                <Activity className="w-4 h-4 text-[#FCD535]" />
              </div>
              <div className="font-mono font-extrabold text-2xl text-white tabular-nums">
                {fmt(zncMetrics.estimatedDailyVolumeTry)}
              </div>
              <div className="text-xs text-slate-400">
                {t('Karma Komisyon:', 'Blended Fee:')}{' '}
                <strong className="text-[#FCD535] font-mono">%{zncMetrics.feeRatePct.toFixed(2)}</strong> ·{' '}
                {t('Maks.', 'Max')} <strong className="text-white font-mono">{maxLev}x</strong>
              </div>
            </div>

            <div className="rounded-2xl bg-[#0F1522] border border-white/[0.08] p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{t('Aktif Yatırımcı Tabanı', 'Active Client Base')}</span>
                <Users className="w-4 h-4 text-sky-400" />
              </div>
              <div className="flex items-baseline justify-between">
                <span className="font-mono font-extrabold text-2xl text-white tabular-nums">
                  {znc.activeTraders.toLocaleString('tr-TR')}
                </span>
                <span className="font-mono text-xs font-bold text-[#0ECB81]">
                  +{zncMetrics.estimatedTraderGrowthPerDay}/{t('gün', 'd')}
                </span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 to-[#0ECB81]"
                  style={{ width: `${traderCapPct}%` }}
                />
              </div>
            </div>

            <div className="rounded-2xl bg-[#0F1522] border border-white/[0.08] p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{t('Kurum Değerlemesi & Sigorta', 'Valuation & Insurance')}</span>
                <Crown className="w-4 h-4 text-violet-400" />
              </div>
              <div className="font-mono font-extrabold text-2xl text-white tabular-nums">
                {fmt(zncMetrics.companyValuationTry)}
              </div>
              <div className="text-xs text-slate-400">
                {t('Sigorta Fonu:', 'Insurance:')}{' '}
                <strong className="text-[#0ECB81] font-mono">{fmt(znc.insuranceFundTry ?? 0)}</strong>
              </div>
            </div>
          </div>

          {/* Alerts / Quick Executive Action Prompts */}
          {(zncMetrics.riskyListedCount > 0 || !zncMetrics.managerDef) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {!zncMetrics.managerDef && (
                <button
                  type="button"
                  onClick={() => setActiveTab('leadership')}
                  className="rounded-2xl bg-[#161D2E] hover:bg-[#1D273D] border border-sky-400/40 p-4 text-left flex items-center justify-between gap-3 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center shrink-0">
                      <UserPlus className="w-5 h-5" />
                    </span>
                    <div>
                      <div className="font-display font-bold text-sm text-white">
                        {t('Genel Müdür Koltuğu Boş!', 'Managing Director Seat Vacant!')}
                      </div>
                      <div className="text-xs text-slate-300 mt-0.5">
                        {t('Müdür atayarak otonom listeleme/delist kontrolünü ve hacim çarpanını başlat.', 'Appoint a GM to activate autonomous governance & volume multipliers.')}
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-5 h-5 text-sky-400 shrink-0" />
                </button>
              )}

              {zncMetrics.riskyListedCount > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab('listings')}
                  className="rounded-2xl bg-[#1E1218] hover:bg-[#27161E] border border-[#F6465D]/45 p-4 text-left flex items-center justify-between gap-3 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-[#F6465D]/20 text-[#F6465D] flex items-center justify-center shrink-0">
                      <ShieldAlert className="w-5 h-5" />
                    </span>
                    <div>
                      <div className="font-display font-bold text-sm text-white">
                        {t(`${zncMetrics.riskyListedCount} Yüksek Riskli Varlık İşlemde!`, `${zncMetrics.riskyListedCount} High-Risk Asset Active!`)}
                      </div>
                      <div className="text-xs text-rose-200/90 mt-0.5">
                        {t('SPK uyum puanını korumak için Listeleme & Delist Komitesinden inceleyip delist et.', 'Inspect or delist from the Listing Committee to protect compliance.')}
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-5 h-5 text-[#F6465D] shrink-0" />
                </button>
              )}
            </div>
          )}

          {/* Revenue Curve + Live Operations Log Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-6 rounded-2xl bg-[#0F1522] border border-white/[0.08] p-5 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display font-bold text-base text-white">
                    {t('Günlük Net Komisyon Geliri', 'Daily Net Commission Revenue')}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {t('Maaş giderleri sonrası net aracı kurum kârlılık trendi', 'Net brokerage earnings trend after payroll')}
                  </p>
                </div>
                <div className="text-right font-mono">
                  <div className="text-[11px] text-slate-400">{t('30 Gün Projeksiyon', '30d Run Rate')}</div>
                  <div className="text-sm font-extrabold text-[#0ECB81]">
                    +{fmt(zncMetrics.estimatedNetDailyProfitTry * 30)}
                  </div>
                </div>
              </div>
              <div className="rounded-xl bg-[#0A0E16] border border-white/[0.06] p-3">
                <D3Sparkline
                  values={
                    znc.revenueHistory.length >= 2
                      ? znc.revenueHistory
                      : [Math.max(10_000, zncMetrics.estimatedNetDailyProfitTry * 0.7), Math.max(12_000, zncMetrics.estimatedNetDailyProfitTry)]
                  }
                  positive
                  width={560}
                  height={165}
                  interactive
                  className="w-full h-40"
                />
              </div>
            </div>

            {/* Live Operations & Governance Log */}
            <div className="lg:col-span-6 rounded-2xl bg-[#0F1522] border border-white/[0.08] p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ScrollText className="w-4 h-4 text-[#FCD535]" />
                  <h3 className="font-display font-bold text-base text-white">
                    {t('Canlı Kurum Operasyon Günlüğü', 'Live Brokerage Operations Log')}
                  </h3>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  {activityLog.length} {t('kayıt', 'events')}
                </span>
              </div>

              <div className="space-y-2 max-h-[240px] overflow-y-auto pr-1">
                {activityLog.map((log) => (
                  <div
                    key={log.id}
                    className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                      log.tone === 'success'
                        ? 'bg-emerald-500/8 border-emerald-500/25'
                        : log.tone === 'danger'
                          ? 'bg-rose-500/10 border-rose-500/30'
                          : log.tone === 'warning'
                            ? 'bg-amber-500/10 border-amber-500/30'
                            : 'bg-[#0A0E16] border-white/[0.07]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-bold text-white">
                        {log.actor}{' '}
                        <span className="font-normal text-slate-400">· {log.role}</span>
                      </span>
                      <span className="font-mono text-[11px] text-[#FCD535] shrink-0">
                        {t(`Gün ${log.day}`, `Day ${log.day}`)}
                      </span>
                    </div>
                    <p className="text-slate-200 leading-snug">
                      {t(log.actionTr, log.actionEn)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 2: GENEL MÜDÜR & YÖNETİM EKİBİ (CEO/GM + Auto-Pilot + 5 Directors)
          ===================================================================== */}
      {activeTab === 'leadership' && (
        <div className="space-y-5">
          {/* Autonomous GM Control Strip */}
          <div className="rounded-2xl bg-[#0F1522] border border-white/[0.08] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#FCD535]" />
                <h2 className="font-display font-extrabold text-base text-white">
                  {t('Genel Müdür Otonom Yönetim & Politika Duruşu', 'Managing Director Auto-Pilot & Governance Stance')}
                </h2>
              </div>
              <p className="text-xs text-slate-300">
                {zncMetrics.managerDef
                  ? t(
                      `${zncMetrics.managerDef.name} otonom mod açıkken her gün yüksek riskli varlıkları izlemeye alır/delist eder, güvenli başvuruları onaylar ve SPK puanını korur.`,
                      `${zncMetrics.managerDef.name} automatically monitors/delists risky tokens and approves verified listings every day while Auto-Pilot is active.`
                    )
                  : t(
                      'Otonom yönetimi devreye almak için aşağıdan bir Genel Müdür atayın.',
                      'Appoint a Managing Director below to enable autonomous brokerage operations.'
                    )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => toggleBrokerageAutoManage(!(znc.autoManageEnabled !== false))}
                className={`px-4 py-2.5 rounded-xl font-extrabold text-xs flex items-center gap-2 border cursor-pointer transition-all ${
                  znc.autoManageEnabled !== false
                    ? 'bg-[#0ECB81]/20 border-[#0ECB81]/50 text-[#0ECB81]'
                    : 'bg-[#161D2C] border-white/10 text-slate-300'
                }`}
              >
                {znc.autoManageEnabled !== false ? (
                  <PlayCircle className="w-4 h-4" />
                ) : (
                  <PauseCircle className="w-4 h-4" />
                )}
                <span>
                  {znc.autoManageEnabled !== false
                    ? t('Otonom Yönetim: AÇIK', 'Auto-Pilot: ON')
                    : t('Otonom Yönetim: KAPALI', 'Auto-Pilot: OFF')}
                </span>
              </button>

              <div className="inline-flex p-1 rounded-xl bg-[#090D16] border border-white/10">
                {(
                  [
                    { id: 'conservative', tr: 'SPK / Güvenli', en: 'Conservative' },
                    { id: 'balanced', tr: 'Dengeli', en: 'Balanced' },
                    { id: 'aggressive', tr: 'Agresif', en: 'Aggressive' },
                  ] as { id: BrokeragePolicyStance; tr: string; en: string }[]
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setBrokeragePolicyStance(st.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                      (znc.policyStance ?? 'balanced') === st.id
                        ? 'gold-gradient text-[#07090D]'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {t(st.tr, st.en)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 4 General Manager Executive Cards */}
          <div className="space-y-3">
            <h3 className="font-display font-extrabold text-base text-white flex items-center gap-2">
              <Crown className="w-4 h-4 text-[#FCD535]" />
              {t('Genel Müdür Adayları (1 Aktif Yönetici Atayabilirsiniz)', 'Managing Director Candidates (Appoint 1 Active CEO)')}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {BROKERAGE_MANAGERS.map((gm) => {
                const isActive = znc.generalManagerId === gm.id;
                const canAfford = state.cashTry >= gm.hireCostTry;
                return (
                  <div
                    key={gm.id}
                    className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-all ${
                      isActive
                        ? 'bg-[#131C2D] border-[#FCD535]/70 shadow-lg'
                        : 'bg-[#0F1522] border-white/[0.08] hover:border-white/20'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-12 h-12 rounded-2xl flex items-center justify-center font-display font-extrabold text-lg text-white shrink-0 border border-white/20"
                            style={{ backgroundColor: gm.avatarColor }}
                          >
                            {gm.name
                              .split(' ')
                              .map((w) => w[0])
                              .join('')}
                          </div>
                          <div>
                            <div className="font-display font-extrabold text-base text-white flex items-center gap-2">
                              <span>{gm.name}</span>
                              {isActive && (
                                <span className="px-2 py-0.5 rounded-md bg-[#0ECB81]/20 text-[#0ECB81] text-[11px] font-bold">
                                  {t('Görevde', 'Active')}
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-[#FCD535] font-semibold">
                              {t(gm.titleTr, gm.titleEn)}
                            </div>
                          </div>
                        </div>

                        <div className="text-right font-mono text-xs shrink-0">
                          <div className="text-slate-400">{t('Günlük Maaş', 'Daily Salary')}</div>
                          <div className="font-bold text-rose-300">-{fmtRaw(gm.dailySalaryTry)}</div>
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed">
                        {t(gm.bioTr, gm.bioEn)}
                      </p>

                      <div className="rounded-xl bg-[#0A0E17] border border-white/[0.07] px-3 py-2 text-xs font-semibold text-[#0ECB81]">
                        {t(gm.specialtyTr, gm.specialtyEn)}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {isActive ? (
                        <button
                          type="button"
                          onClick={() => appointBrokerageManager(null)}
                          className="w-full py-2.5 px-4 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <UserMinus className="w-4 h-4" />
                          <span>{t('Görevden Al', 'Dismiss GM')}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => appointBrokerageManager(gm.id)}
                          disabled={!canAfford}
                          className={`w-full py-2.5 px-4 rounded-xl font-extrabold text-xs flex items-center justify-between cursor-pointer transition-all ${
                            canAfford
                              ? 'gold-gradient text-[#07090D] hover:brightness-105'
                              : 'bg-[#171E2E] text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <UserPlus className="w-4 h-4" />
                            {t('Genel Müdür Olarak Ata', 'Appoint Managing Director')}
                          </span>
                          <span className="font-mono">{fmtRaw(gm.hireCostTry)}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 5 Department Directors Grid */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display font-extrabold text-base text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-sky-400" />
                {t('Aracı Kurum Departman Direktörleri (5 Uzman Kadro)', 'Brokerage Department Directors (5 Executive Seats)')}
              </h3>
              <span className="text-xs font-mono text-slate-400">
                {t('Toplam Günlük Bordro:', 'Total Daily Payroll:')}{' '}
                <strong className="text-rose-300">-{fmt(zncMetrics.dailyTeamPayrollTry)}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
              {BROKERAGE_DIRECTORS.map((dir) => {
                const lvl = znc.directors?.[dir.role] ?? 0;
                const isMax = lvl >= dir.maxLevel;
                const cost = getDirectorUpgradeCost(dir.baseHireCostTry, lvl);
                const canAfford = state.cashTry >= cost;
                const pct = Math.round((lvl / dir.maxLevel) * 100);

                return (
                  <div
                    key={dir.role}
                    className="rounded-2xl bg-[#0F1522] border border-white/[0.08] p-4 flex flex-col justify-between gap-3.5"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-display font-extrabold text-sm text-white">
                            {t(dir.titleTr, dir.titleEn)}
                          </div>
                          <div className="text-xs font-semibold mt-0.5" style={{ color: dir.accent }}>
                            {lvl > 0 ? `${t(dir.nameTr, dir.nameEn)} · Sv.${lvl}/${dir.maxLevel}` : t('Kadro Boş', 'Seat Vacant')}
                          </div>
                        </div>
                        {lvl > 0 && (
                          <button
                            type="button"
                            onClick={() => dismissBrokerageDirector(dir.role)}
                            className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 cursor-pointer"
                            title={t('Kadroyu Boşalt', 'Vacate Seat')}
                          >
                            <UserMinus className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed">
                        {t(dir.descTr, dir.descEn)}
                      </p>

                      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${pct}%`, backgroundColor: dir.accent }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                        <span>{t('Maaş/Sv:', 'Pay/Lvl:')} -{fmtRaw(dir.dailySalaryPerLvlTry)}</span>
                        <span>{t('Aktif Maliyet:', 'Current:')} -{fmtRaw(lvl * dir.dailySalaryPerLvlTry)}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => hireOrUpgradeBrokerageDirector(dir.role)}
                      disabled={isMax || !canAfford}
                      className={`w-full py-2.5 px-3.5 rounded-xl text-xs font-extrabold flex items-center justify-between cursor-pointer transition-colors ${
                        isMax
                          ? 'bg-emerald-500/15 border border-emerald-500/35 text-[#0ECB81] cursor-default'
                          : canAfford
                            ? 'bg-[#192338] hover:bg-[#23314D] border border-white/15 text-white'
                            : 'bg-[#141923] border border-white/5 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <span>
                        {isMax
                          ? t('Maksimum Kıdem', 'Max Level')
                          : lvl === 0
                            ? t('Direktörü İşe Al', 'Hire Director')
                            : t(`Sv.${lvl + 1} Terfi Ettir`, `Promote to Lv.${lvl + 1}`)}
                      </span>
                      {!isMax && <span className="font-mono text-[#FCD535]">{fmtRaw(cost)}</span>}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 3: VARLIK LİSTELEME & DELİST KOMİTESİ (THE STAR FEATURE)
          ===================================================================== */}
      {activeTab === 'listings' && (
        <div className="space-y-5">
          {/* Pending Listing Applications Queue */}
          <div className="rounded-2xl bg-[#0F1522] border border-white/[0.08] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-extrabold text-base text-white flex items-center gap-2">
                  <Gavel className="w-4 h-4 text-[#0ECB81]" />
                  {t('Bekleyen Listeleme Başvuruları (Komite Onayı)', 'Pending Listing Applications (Committee Review)')}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {t(
                    'Projeler borsanızda listelenmek için listeleme ücreti öder. Riskli projeleri reddetmek SPK uyum puanınızı korur!',
                    'Projects pay listing fees to join your exchange. Rejecting high-risk projects protects your compliance score!'
                  )}
                </p>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-[#0A0E17] border border-white/10 font-mono text-xs text-white">
                {t('Tahta Kapasitesi:', 'Board Slots:')}{' '}
                <strong className={zncMetrics.activeListedCount >= zncMetrics.maxAssetSlots ? 'text-[#F6465D]' : 'text-[#0ECB81]'}>
                  {zncMetrics.activeListedCount} / {zncMetrics.maxAssetSlots}
                </strong>
              </div>
            </div>

            {listingQueue.length === 0 ? (
              <div className="rounded-xl bg-[#0A0E17] border border-white/[0.06] p-6 text-center text-xs text-slate-400">
                {t('Tüm bekleyen başvurular incelendi. Yeni günde taze projeler başvuracaktır.', 'All pending applications reviewed. New applicants arrive each day.')}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                {listingQueue.map((app) => {
                  const isRisky = app.riskScore >= 65;
                  const listingDirLvl = znc.directors?.listing ?? 0;
                  const finalFee = Math.round(
                    app.listingFeeTry *
                      (zncMetrics.managerDef?.listingFeeMult ?? 1) *
                      (1 + listingDirLvl * 0.12)
                  );
                  return (
                    <div
                      key={app.id}
                      className={`rounded-2xl border p-4 flex flex-col justify-between gap-3.5 ${
                        isRisky
                          ? 'bg-[#191118] border-[#F6465D]/40'
                          : 'bg-[#0B101B] border-white/10'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-extrabold text-base text-white">
                                {app.symbol}
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-white/10 text-[11px] font-semibold text-slate-200">
                                {app.category}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold ${
                                  app.recommended === 'approve'
                                    ? 'bg-[#0ECB81]/20 text-[#0ECB81]'
                                    : 'bg-[#F6465D]/20 text-[#F6465D]'
                                }`}
                              >
                                {app.recommended === 'approve'
                                  ? t('Komite: ONAYLA', 'Committee: APPROVE')
                                  : t('Komite: RİSKLİ', 'Committee: RISKY')}
                              </span>
                            </div>
                            <div className="text-xs text-slate-300 mt-0.5">{app.name}</div>
                          </div>

                          <div className="text-right font-mono shrink-0">
                            <div className="text-[11px] text-slate-400">{t('Listeleme Ücreti', 'Listing Fee')}</div>
                            <div className="text-sm font-extrabold text-[#FCD535]">
                              +{fmtRaw(finalFee)}
                            </div>
                          </div>
                        </div>

                        <p className="text-xs text-slate-300 leading-relaxed">
                          {t(app.riskNoteTr, app.riskNoteEn)}
                        </p>

                        <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
                          <div className="rounded-lg bg-[#090D16] border border-white/[0.06] py-1.5">
                            <div className="text-[10px] text-slate-400">{t('Tahmini Hacim', 'Est. Vol')}</div>
                            <div className="font-bold text-white">{fmtRaw(app.estDailyVolumeTry)}</div>
                          </div>
                          <div className="rounded-lg bg-[#090D16] border border-white/[0.06] py-1.5">
                            <div className="text-[10px] text-slate-400">{t('Denetim', 'Audit')}</div>
                            <div className={`font-bold ${app.auditScore >= 75 ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>
                              {app.auditScore}/100
                            </div>
                          </div>
                          <div className="rounded-lg bg-[#090D16] border border-white/[0.06] py-1.5">
                            <div className="text-[10px] text-slate-400">{t('SPK Risk', 'SPK Risk')}</div>
                            <div className={`font-bold ${app.riskScore >= 65 ? 'text-[#F6465D]' : 'text-[#0ECB81]'}`}>
                              {app.riskScore}/100
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => approveListingApplication(app.id)}
                          className="py-2.5 px-3 rounded-xl bg-[#0ECB81] hover:brightness-105 text-[#07140E] font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{t('Onayla & Listele', 'Approve & List')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => rejectListingApplication(app.id)}
                          className="py-2.5 px-3 rounded-xl bg-[#182030] hover:bg-rose-500/20 border border-white/10 hover:border-rose-500/40 text-slate-200 hover:text-rose-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <XCircle className="w-4 h-4" />
                          <span>{t('Reddet', 'Reject')}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Active & Delisted Order Boards Table */}
          <div className="rounded-2xl bg-[#0F1522] border border-white/[0.08] overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display font-extrabold text-base text-white">
                  {t('Borsanızda İşlem Gören Varlıklar & Delist Kontrolü', 'Listed Exchange Boards & Delisting Control')}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {t('Riskli varlıkları İzlemeye (ST) alabilir, borsandan DELİST edebilir veya öne çıkan kampanya açabilirsin.', 'Place risky assets on Monitoring (ST), DELIST them, or activate zero-fee spotlight campaigns.')}
                </p>
              </div>

              <div className="inline-flex p-1 rounded-xl bg-[#090D16] border border-white/10">
                {(
                  [
                    { id: 'all', tr: 'Tümü', en: 'All' },
                    { id: 'active', tr: 'Aktif', en: 'Active' },
                    { id: 'monitoring', tr: 'İzleme (ST)', en: 'Monitoring' },
                    { id: 'delisted', tr: 'Delist', en: 'Delisted' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setAssetFilter(f.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                      assetFilter === f.id ? 'bg-[#1D273B] text-[#FCD535]' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {t(f.tr, f.en)}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0A0E17] text-slate-400 border-b border-white/[0.08]">
                  <tr>
                    <th className="py-3 px-4 font-bold">{t('Varlık & Kategori', 'Asset & Category')}</th>
                    <th className="py-3 px-4 font-bold text-right">{t('Günlük Hacim', 'Daily Vol')}</th>
                    <th className="py-3 px-4 font-bold text-center">{t('Likidite', 'Liquidity')}</th>
                    <th className="py-3 px-4 font-bold text-center">{t('SPK Risk', 'Risk')}</th>
                    <th className="py-3 px-4 font-bold text-center">{t('Durum', 'Status')}</th>
                    <th className="py-3 px-4 font-bold text-right">{t('Komite İşlemleri', 'Committee Actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filteredAssets.map((asset) => {
                    const isDelisted = asset.status === 'delisted';
                    const isMonitoring = asset.status === 'monitoring';
                    const highRisk = asset.riskScore >= 60;
                    return (
                      <tr key={asset.id} className={isDelisted ? 'opacity-60 bg-[#0A0D14]' : 'hover:bg-white/[0.02]'}>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-extrabold text-sm text-white">
                              {asset.symbol}
                            </span>
                            {asset.promoActive && !isDelisted && (
                              <span className="px-1.5 py-0.5 rounded bg-[#FCD535]/20 text-[#FCD535] text-[10px] font-extrabold">
                                +32% HACİM
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {asset.name} · {asset.category}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-white tabular-nums">
                          {isDelisted ? '0 ₺' : fmtRaw(asset.dailyVolumeTry * (asset.promoActive ? 1.32 : 1))}
                        </td>
                        <td className="py-3 px-4 text-center font-mono">
                          <span className={asset.liquidityScore >= 70 ? 'text-[#0ECB81] font-bold' : 'text-amber-400 font-bold'}>
                            %{asset.liquidityScore}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center font-mono">
                          <span
                            className={`px-2 py-0.5 rounded-md font-bold ${
                              highRisk
                                ? 'bg-[#F6465D]/20 text-[#F6465D]'
                                : asset.riskScore >= 35
                                  ? 'bg-amber-500/20 text-amber-300'
                                  : 'bg-[#0ECB81]/15 text-[#0ECB81]'
                            }`}
                          >
                            {asset.riskScore}/100
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`px-2.5 py-1 rounded-lg font-bold text-[11px] ${
                              isDelisted
                                ? 'bg-rose-500/20 text-rose-300'
                                : isMonitoring
                                  ? 'bg-amber-500/20 text-[#FCD535]'
                                  : 'bg-[#0ECB81]/15 text-[#0ECB81]'
                            }`}
                          >
                            {isDelisted
                              ? t('DELİST', 'DELISTED')
                              : isMonitoring
                                ? t('İZLEME (ST)', 'MONITORING')
                                : t('AKTİF', 'ACTIVE')}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                            {!isDelisted && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => toggleListedAssetPromo(asset.id)}
                                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                                    asset.promoActive
                                      ? 'bg-[#FCD535]/20 border-[#FCD535]/50 text-[#FCD535]'
                                      : 'bg-[#141B2A] border-white/10 text-slate-300 hover:text-white'
                                  }`}
                                  title={t('Öne Çıkan Hacim Kampanyası', 'Spotlight Volume Promo')}
                                >
                                  <Flame className="w-3.5 h-3.5 inline mr-1" />
                                  {t('Tanıt', 'Promo')}
                                </button>

                                {isMonitoring ? (
                                  <button
                                    type="button"
                                    onClick={() => setListedAssetStatus(asset.id, 'active')}
                                    className="px-2.5 py-1.5 rounded-lg bg-[#0ECB81]/15 hover:bg-[#0ECB81]/25 border border-[#0ECB81]/40 text-[#0ECB81] text-[11px] font-bold cursor-pointer"
                                  >
                                    {t('Aktifleştir', 'Restore')}
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setListedAssetStatus(asset.id, 'monitoring')}
                                    className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-[#FCD535] text-[11px] font-bold cursor-pointer"
                                  >
                                    <Eye className="w-3.5 h-3.5 inline mr-1" />
                                    {t('İzleme', 'ST')}
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => setListedAssetStatus(asset.id, 'delisted')}
                                  className="px-2.5 py-1.5 rounded-lg bg-[#F6465D]/20 hover:bg-[#F6465D]/35 border border-[#F6465D]/50 text-rose-200 text-[11px] font-extrabold cursor-pointer"
                                >
                                  <Ban className="w-3.5 h-3.5 inline mr-1" />
                                  {t('DELİST ET', 'DELIST')}
                                </button>
                              </>
                            )}

                            {isDelisted && (
                              <button
                                type="button"
                                onClick={() => setListedAssetStatus(asset.id, 'active')}
                                className="px-3 py-1.5 rounded-lg bg-[#162033] hover:bg-[#202E4A] border border-white/15 text-white text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                                {t('Yeniden Listele', 'Re-List')}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Custom Pair Listing Studio */}
          <div className="rounded-2xl bg-[#0F1522] border border-white/[0.08] p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#FCD535]" />
                  {t('Özel Tahta & Parite Listeleme Stüdyosu', 'Custom Pair Listing Studio')}
                </h3>
                <p className="text-xs text-slate-400">
                  {t('Canlı piyasadaki herhangi bir hisse/coini veya kendi seçtiğin sembolü 35.000 ₺ likidite kurulum maliyetiyle borsana ekle.', 'List any live market symbol or custom pair on your exchange for 35,000 ₺ liquidity setup cost.')}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {markets.slice(0, 6).map((m) => (
                  <button
                    key={m.symbol}
                    type="button"
                    onClick={() => {
                      setCustomSym(m.symbol);
                      setCustomName(m.name);
                      setCustomCat(
                        m.category === 'bist'
                          ? 'BIST'
                          : m.category === 'commodity'
                            ? 'Emtia'
                            : m.category === 'global'
                              ? 'Küresel'
                              : 'Kripto'
                      );
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#0A0E17] hover:bg-[#192235] border border-white/10 font-mono text-[11px] font-bold text-slate-200 cursor-pointer"
                  >
                    +{m.symbol}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <input
                type="text"
                value={customSym}
                onChange={(e) => setCustomSym(e.target.value.toUpperCase())}
                placeholder={t('Sembol (örn. XRP, EREGL)', 'Symbol (e.g. XRP)')}
                maxLength={10}
                className="px-3.5 py-2.5 rounded-xl bg-[#090D16] border border-white/10 text-white font-mono font-bold text-xs focus:border-[#FCD535]/60 focus:outline-none"
              />
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder={t('Varlık Adı', 'Asset Name')}
                maxLength={40}
                className="px-3.5 py-2.5 rounded-xl bg-[#090D16] border border-white/10 text-white text-xs focus:border-[#FCD535]/60 focus:outline-none"
              />
              <select
                value={customCat}
                onChange={(e) => setCustomCat(e.target.value as BrokerageListedAsset['category'])}
                className="px-3.5 py-2.5 rounded-xl bg-[#090D16] border border-white/10 text-white text-xs font-bold focus:outline-none cursor-pointer"
              >
                <option value="Kripto">Kripto</option>
                <option value="BIST">BIST</option>
                <option value="Küresel">Küresel</option>
                <option value="Emtia">Emtia</option>
                <option value="Yapay Zeka">Yapay Zeka</option>
                <option value="Meme / Yüksek Risk">Meme / Yüksek Risk</option>
              </select>
              <button
                type="button"
                disabled={!customSym.trim()}
                onClick={() => {
                  listCustomBrokerageAsset(customSym, customName || customSym, customCat);
                  setCustomSym('');
                  setCustomName('');
                }}
                className="py-2.5 px-4 rounded-xl gold-gradient disabled:opacity-40 text-[#07090D] font-extrabold text-xs cursor-pointer hover:brightness-105"
              >
                {t('Tahtayı İşleme Aç (35 Bin ₺)', 'Open Board (35K ₺)')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 4: KOMİSYON, KALDIRAÇ, SİGORTA FONU & SPK UYUM
          ===================================================================== */}
      {activeTab === 'policies' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left 6: Maker/Taker Fees & Max Leverage */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-2xl bg-[#0F1522] border border-white/[0.08] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[#FCD535]" />
                  <h3 className="font-display font-bold text-base text-white">
                    {t('Maker / Taker Komisyon Tarifesi', 'Maker / Taker Fee Schedule')}
                  </h3>
                </div>
                <span className="font-mono text-xs font-bold text-[#FCD535]">
                  {t('Karma:', 'Blended:')} %{zncMetrics.feeRatePct.toFixed(2)}
                </span>
              </div>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300 font-semibold">{t('Maker (Piyasa Yapıcı) Komisyonu', 'Maker Fee')}</span>
                    <span className="font-mono font-extrabold text-[#0ECB81]">%{(makerBps / 100).toFixed(2)} ({makerBps} bps)</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={30}
                    value={makerBps}
                    onChange={(e) => setBrokerageFeeStructure(Number(e.target.value), takerBps)}
                    className="w-full accent-[#0ECB81] cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300 font-semibold">{t('Taker (Piyasa Alıcı) Komisyonu', 'Taker Fee')}</span>
                    <span className="font-mono font-extrabold text-[#FCD535]">%{(takerBps / 100).toFixed(2)} ({takerBps} bps)</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={50}
                    value={takerBps}
                    onChange={(e) => setBrokerageFeeStructure(makerBps, Number(e.target.value))}
                    className="w-full accent-[#FCD535] cursor-pointer"
                  />
                </div>
              </div>

              <p className="text-xs text-slate-400">
                {t(
                  'Düşük Maker ücreti kurumsal botları ve likiditeyi çeker; dengeli Taker ücreti günlük net komisyon kârını maksimize eder.',
                  'Low Maker fees attract algorithmic liquidity; balanced Taker fees maximize daily net revenue.'
                )}
              </p>
            </div>

            {/* Client Max Leverage Policy */}
            <div className="rounded-2xl bg-[#0F1522] border border-white/[0.08] p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-400" />
                  {t('Müşteri Maksimum Kaldıraç Limiti', 'Client Maximum Leverage Cap')}
                </h3>
                <span className="font-mono font-extrabold text-sm text-[#FCD535]">{maxLev}x</span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {LEVERAGE_TIERS.map((lv) => {
                  const locked = lv >= 100 && (znc.directors?.risk ?? 0) < 2;
                  const active = maxLev === lv;
                  return (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => setBrokerageMaxLeverage(lv)}
                      className={`py-2.5 rounded-xl font-mono text-xs font-extrabold border cursor-pointer transition-all flex items-center justify-center gap-1 ${
                        active
                          ? 'gold-gradient text-[#07090D] border-[#FCD535]'
                          : locked
                            ? 'bg-[#0A0E16] border-white/5 text-slate-500'
                            : 'bg-[#131B2B] border-white/10 text-white hover:border-white/30'
                      }`}
                    >
                      {locked && <Lock className="w-3 h-3" />}
                      <span>{lv}x</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-slate-400">
                {t(
                  '50x ve 100x+ kaldıraç vadeli işlem hacmini %14–%24 artırır. 100x+ için Baş Risk Direktörü (CRO) Sv.2 gerekir.',
                  '50x–125x leverage boosts futures volume by +14% to +24%. Requires CRO Lv.2 for 100x+.'
                )}
              </p>
            </div>
          </div>

          {/* Right 6: Insurance Fund, Proof of Reserves Audit, Emergency Controls */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-2xl bg-[#0F1522] border border-white/[0.08] p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#0ECB81]" />
                  {t('Müşteri Sigorta Fonu & Rezerv Kanıtı (PoR)', 'Client Insurance Fund & Proof of Reserves')}
                </h3>
                <span className="font-mono font-extrabold text-sm text-[#0ECB81]">
                  {fmt(znc.insuranceFundTry ?? 0)}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[50_000, 250_000, 1_000_000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => injectBrokerageInsuranceFund(amt)}
                    disabled={state.cashTry < amt}
                    className="py-2.5 px-2 rounded-xl bg-[#141D2E] hover:bg-[#1C2840] disabled:opacity-40 border border-[#0ECB81]/30 font-mono text-xs font-extrabold text-[#0ECB81] cursor-pointer"
                  >
                    +{fmtRaw(amt)}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={runBrokerageSpkAudit}
                disabled={state.cashTry < 65_000}
                className="w-full py-3 px-4 rounded-xl gold-gradient disabled:opacity-40 text-[#07090D] font-extrabold text-xs flex items-center justify-between cursor-pointer hover:brightness-105"
              >
                <span className="inline-flex items-center gap-2">
                  <Scale className="w-4 h-4" />
                  {t('1:1 Rezerv Kanıtı (PoR) & SPK Bağımsız Denetim Yayınla', 'Publish 1:1 Proof of Reserves & Independent Audit')}
                </span>
                <span className="font-mono">65 Bin ₺</span>
              </button>
            </div>

            <div className="rounded-2xl bg-[#0F1522] border border-white/[0.08] p-5 space-y-3">
              <h3 className="font-display font-bold text-base text-white">
                {t('Büyüme & Acil Durum Operasyonları', 'Growth & Emergency Controls')}
              </h3>

              <button
                type="button"
                onClick={runZncMarketingCampaign}
                disabled={state.cashTry < campaignCost}
                className="w-full py-3 px-4 rounded-xl bg-[#162238] hover:bg-[#1E2E4D] disabled:opacity-40 border border-sky-500/40 text-white font-bold text-xs flex items-center justify-between cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-sky-400" />
                  {t('Global Yatırımcı Kazanım Kampanyası Başlat', 'Launch Global Trader Acquisition Campaign')}
                </span>
                <span className="font-mono text-[#FCD535]">{fmtRaw(campaignCost)}</span>
              </button>

              <button
                type="button"
                onClick={toggleBrokerageWithdrawalsPaused}
                className={`w-full py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-between border cursor-pointer transition-colors ${
                  znc.withdrawalsPaused
                    ? 'bg-[#0ECB81]/15 border-[#0ECB81]/50 text-[#0ECB81]'
                    : 'bg-[#F6465D]/12 hover:bg-[#F6465D]/20 border-[#F6465D]/40 text-rose-200'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  {znc.withdrawalsPaused ? <PlayCircle className="w-4 h-4" /> : <PauseCircle className="w-4 h-4" />}
                  {znc.withdrawalsPaused
                    ? t('Bakım Modunu Kapat (Çekimleri Aç)', 'Resume Client Withdrawals')
                    : t('Acil Bakım Modu: Çekimleri Geçici Duraklat', 'Emergency Pause Client Withdrawals')}
                </span>
                <span className="font-mono">{znc.withdrawalsPaused ? 'DURAKLATILDI' : 'AÇIK'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 5: LİSANSLAR & 6 KURUMSAL İŞLEM MASASI
          ===================================================================== */}
      {activeTab === 'desks' && (
        <div className="space-y-5">
          {/* 4 License Tiers */}
          <div className="rounded-2xl bg-[#0F1522] border border-white/[0.08] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display font-extrabold text-base text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#FCD535]" />
                  {t('SPK & Küresel Borsa Lisans Kademeleri', 'Regulatory & Global Exchange License Tiers')}
                </h3>
                <p className="text-xs text-slate-400">
                  {t('Her lisans kademesi yatırımcı tavanını, listeleme slotunu ve hacim çarpanını büyütür.', 'Each license tier expands trader capacity, listing slots, and volume multipliers.')}
                </p>
              </div>
              {zncMetrics.nextLicenseDef && (
                <button
                  type="button"
                  onClick={upgradeZncLicense}
                  disabled={state.cashTry < zncMetrics.nextLicenseDef.upgradeCostTry}
                  className="px-4 py-2.5 rounded-xl gold-gradient disabled:opacity-40 text-[#07090D] font-extrabold text-xs inline-flex items-center gap-2 cursor-pointer"
                >
                  <ArrowUpRight className="w-4 h-4" />
                  <span>
                    {t(`Lisans ${zncMetrics.nextLicenseDef.tier}'e Yükselt`, `Upgrade to Tier ${zncMetrics.nextLicenseDef.tier}`)} · {fmtRaw(zncMetrics.nextLicenseDef.upgradeCostTry)}
                  </span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {ZNC_LICENSE_TIERS.map((tier) => {
                const unlocked = znc.licenseTier >= tier.tier;
                const isCurrent = znc.licenseTier === tier.tier;
                return (
                  <div
                    key={tier.tier}
                    className={`rounded-xl border p-4 ${
                      isCurrent
                        ? 'border-[#FCD535]/65 bg-amber-500/10'
                        : unlocked
                          ? 'border-[#0ECB81]/35 bg-emerald-500/5'
                          : 'border-white/[0.08] bg-[#0A0E17]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-slate-300">{t(tier.badgeTr, tier.badgeEn)}</span>
                      {unlocked ? <CheckCircle2 className="w-4 h-4 text-[#0ECB81]" /> : <Lock className="w-4 h-4 text-slate-500" />}
                    </div>
                    <div className="font-display font-bold text-sm text-white">{t(tier.nameTr, tier.nameEn)}</div>
                    <div className="mt-3 space-y-1 text-xs font-mono text-slate-400">
                      <div className="flex justify-between">
                        <span>{t('Çarpan', 'Mult')}</span>
                        <span className="text-[#FCD535] font-bold">{tier.volumeMultiplier}x</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{t('Tavan', 'Cap')}</span>
                        <span className="text-white">{tier.traderCap.toLocaleString('tr-TR')}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 6 Institutional Desks */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {ZNC_DESKS.map((desk) => {
              const Icon = DESK_ICON_MAP[desk.id];
              const style = DESK_ACCENTS[desk.accent];
              const level = znc.desks?.[desk.id] ?? 0;
              const isMax = level >= desk.maxLevel;
              const cost = getZncDeskUpgradeCost(desk.baseCostTry, level);
              const canAfford = state.cashTry >= cost;
              const pct = Math.round((level / desk.maxLevel) * 100);

              return (
                <div
                  key={desk.id}
                  className="rounded-2xl bg-[#0F1522] border border-white/[0.08] p-4 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${style.bg}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-display font-bold text-sm text-white">{t(desk.nameTr, desk.nameEn)}</h4>
                        <span className={`font-mono text-xs font-bold ${style.text}`}>
                          {t('Seviye', 'Level')} {level} / {desk.maxLevel}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{t(desk.descTr, desk.descEn)}</p>
                    <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                      <div className={`h-full rounded-full ${style.bar}`} style={{ width: `${pct}%` }} />
                    </div>
                    <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                      <div className="rounded-lg bg-[#0A0E17] border border-white/[0.06] px-2.5 py-2">
                        <div className="text-[10px] text-slate-400">{t('Hacim/Sv', 'Vol/Lvl')}</div>
                        <div className="font-bold text-white">+{fmtRaw(desk.dailyVolumePerLvlTry)}</div>
                      </div>
                      <div className="rounded-lg bg-[#0A0E17] border border-white/[0.06] px-2.5 py-2">
                        <div className="text-[10px] text-slate-400">{t('Sabit Gelir', 'Base Yield')}</div>
                        <div className="font-bold text-[#0ECB81]">+{fmtRaw(desk.flatDailyIncomePerLvlTry)}</div>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => upgradeZncDesk(desk.id)}
                    disabled={isMax || !canAfford}
                    className={`w-full py-2.5 px-3.5 rounded-xl text-xs font-extrabold flex items-center justify-between cursor-pointer ${
                      isMax
                        ? 'bg-emerald-500/15 border border-emerald-500/35 text-[#0ECB81] cursor-default'
                        : canAfford
                          ? 'bg-[#192338] hover:bg-[#23314D] border border-white/15 text-white'
                          : 'bg-[#141923] border border-white/5 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <span>
                      {isMax
                        ? t('Maksimum Seviye', 'Max Level')
                        : level === 0
                          ? t('Masayı Aç', 'Open Desk')
                          : t(`Sv.${level + 1} Yükselt`, `Upgrade Lv.${level + 1}`)}
                    </span>
                    {!isMax && <span className="font-mono text-[#FCD535]">{fmtRaw(cost)}</span>}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
