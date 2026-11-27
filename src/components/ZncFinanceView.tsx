import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Award,
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  Coins,
  Cpu,
  Crown,
  FileBarChart2,
  Globe2,
  Layers,
  Lock,
  Megaphone,
  ShieldCheck,
  Sliders,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import {
  ZNC_DESKS,
  ZNC_ESTABLISH_COST_TRY,
  ZNC_LICENSE_TIERS,
  getZncDeskUpgradeCost,
} from '../data/zncFinance';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { HoldingSubTab, ZncDeskId } from '../types';
import { formatMoney } from '../utils/formatters';
import { CeoReportDashboard } from './CeoReportDashboard';
import { D3Sparkline } from './D3Sparkline';

interface ZncFinanceViewProps {
  engine: GameEngine;
  initialView?: 'ceo' | 'desks';
  onNavigateHoldingTab?: (tab: HoldingSubTab) => void;
}

const DESK_ICON_MAP: Record<ZncDeskId, React.ComponentType<{ className?: string }>> = {
  spotDesk: BarChart3,
  futuresPool: Zap,
  ipoUnderwriting: Briefcase,
  cryptoCustody: ShieldCheck,
  marketMaker: Cpu,
  primeApi: Globe2,
};

const DESK_ACCENT_STYLES: Record<
  'gold' | 'emerald' | 'sky' | 'violet' | 'amber' | 'rose',
  { iconBg: string; bar: string; text: string }
> = {
  emerald: {
    iconBg: 'bg-emerald-500/15 text-[#0ECB81] border-emerald-500/30',
    bar: 'bg-[#0ECB81]',
    text: 'text-[#0ECB81]',
  },
  gold: {
    iconBg: 'bg-amber-500/15 text-[#FCD535] border-amber-500/30',
    bar: 'bg-[#FCD535]',
    text: 'text-[#FCD535]',
  },
  sky: {
    iconBg: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    bar: 'bg-sky-400',
    text: 'text-sky-400',
  },
  violet: {
    iconBg: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
    bar: 'bg-violet-400',
    text: 'text-violet-400',
  },
  amber: {
    iconBg: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
    bar: 'bg-orange-400',
    text: 'text-orange-400',
  },
  rose: {
    iconBg: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    bar: 'bg-rose-400',
    text: 'text-rose-400',
  },
};

export const ZncFinanceView: React.FC<ZncFinanceViewProps> = ({
  engine,
  initialView = 'ceo',
  onNavigateHoldingTab,
}) => {
  const { t } = useAppSettings();
  const {
    state,
    zncMetrics,
    establishZncFinance,
    upgradeZncLicense,
    upgradeZncDesk,
    setZncCommissionBps,
    runZncMarketingCampaign,
    collectZncFinanceDividends,
  } = engine;

  const [activeView, setActiveView] = useState<'ceo' | 'desks'>(initialView);

  useEffect(() => {
    setActiveView(initialView);
  }, [initialView]);

  const znc = state.zncFinance;
  const fmt = (v: number, compact = true) =>
    formatMoney(v, state.currency, state.usdTryRate, compact);

  const traderCapPct = useMemo(() => {
    if (!zncMetrics.licenseDef.traderCap) return 0;
    return Math.min(100, Math.round((znc.activeTraders / zncMetrics.licenseDef.traderCap) * 100));
  }, [znc.activeTraders, zncMetrics.licenseDef.traderCap]);

  const campaignCost = Math.round(95_000 * znc.licenseTier);

  const viewSwitcherBar = (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#0E131D] px-4 py-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <Building2 className="w-5 h-5 text-[#FCD535] shrink-0" />
        <div className="text-sm font-bold text-white truncate">
          ZncFinance Borsa A.Ş.
          <span className="text-slate-500 font-normal mx-2">·</span>
          <span className="text-xs font-medium text-slate-400">
            {activeView === 'ceo'
              ? t('CEO Raporu & Yönetici Analizi', 'CEO Report & Executive Analytics')
              : t('Lisanslar, Komisyon & 6 Masa', 'Licenses, Fees & 6 Desks')}
          </span>
        </div>
      </div>

      <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#090D14] border border-white/[0.08] shrink-0">
        <button
          type="button"
          onClick={() => setActiveView('ceo')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
            activeView === 'ceo'
              ? 'gold-gradient text-[#0B0E11] shadow-sm'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <FileBarChart2 className="w-4 h-4 shrink-0" />
          <span>{t('CEO Raporu', 'CEO Report')}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveView('desks')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
            activeView === 'desks'
              ? 'gold-gradient text-[#0B0E11] shadow-sm'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <Layers className="w-4 h-4 shrink-0" />
          <span>{t('Borsa Yönetimi & Masalar', 'Exchange & Desks')}</span>
        </button>
      </div>
    </div>
  );

  if (activeView === 'ceo') {
    return (
      <div className="space-y-5">
        {viewSwitcherBar}
        <CeoReportDashboard
          engine={engine}
          onNavigateHoldingTab={onNavigateHoldingTab}
          onOpenZncManagement={() => setActiveView('desks')}
        />
      </div>
    );
  }

  // Pre-Establishment Launch Experience
  if (!znc.established) {
    const canAffordLaunch = state.cashTry >= ZNC_ESTABLISH_COST_TRY;
    return (
      <div className="space-y-5">
        {viewSwitcherBar}
        <div className="relative overflow-hidden rounded-2xl border border-amber-500/30 bg-[#0D1320] p-6 sm:p-8 shadow-xl">
          <img
            src={APP_IMAGES.zncHqSkyline}
            alt="ZncFinance Bosphorus Headquarters"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#090D16]/95 via-[#0E1422]/85 to-[#090D16]/75 pointer-events-none" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#FCD535] to-[#D99B00] text-[#0B0E11] flex items-center justify-center shadow-lg shadow-amber-500/20 shrink-0">
                  <Building2 className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    ZncFinance Borsa A.Ş.
                  </h2>
                  <p className="text-sm font-medium text-[#FCD535]">
                    {t(
                      'Holding Bünyesinde Kendi Lisanslı Borsa & Aracı Kurum Şirketinizi Kurun',
                      'Launch Your Own Licensed Exchange & Brokerage Firm Inside Your Holding'
                    )}
                  </p>
                </div>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                {t(
                  'Kendi yatırımcı tabanınızı yönetin, komisyon oranlarını (bps) belirleyin, 6 farklı kurumsal işlem masasını geliştirin ve BIST, Kripto, Forex hacimlerinden her gün düzenli temettü ve komisyon kazanın.',
                  'Manage your own trader base, tune brokerage fees in bps, scale 6 institutional trading desks, and earn daily commission revenue from equities, crypto, and forex volume.'
                )}
              </p>
            </div>

            <div className="shrink-0 w-full lg:w-72 rounded-2xl border border-[#263042] bg-[#0B0F17] p-5 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{t('Kuruluş Sermayesi', 'Establishment Capital')}</span>
                <span className="font-semibold text-white">SPK Tip-1</span>
              </div>
              <div className="text-2xl font-extrabold font-mono tabular-nums text-[#FCD535]">
                {fmt(ZNC_ESTABLISH_COST_TRY, false)}
              </div>
              <div className="flex items-center justify-between text-xs text-slate-400 pt-1 border-t border-[#1D2534]">
                <span>{t('Mevcut Nakit', 'Available Cash')}</span>
                <span className={`font-mono font-bold ${canAffordLaunch ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>
                  {fmt(state.cashTry)}
                </span>
              </div>
              <button
                onClick={establishZncFinance}
                disabled={!canAffordLaunch}
                className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer ${
                  canAffordLaunch
                    ? 'gold-gradient text-[#0B0E11] shadow-lg shadow-amber-500/20 hover:brightness-105'
                    : 'bg-[#1A2130] text-slate-500 cursor-not-allowed'
                }`}
              >
                <Crown className="w-5 h-5" />
                {t("ZncFinance'ı Resmen Kur", 'Establish ZncFinance')}
              </button>
            </div>
          </div>

          {/* 4 Visual Preview Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10">
            {[
              {
                icon: Coins,
                title: t('Günlük Komisyon Geliri', 'Daily Fee Revenue'),
                val: t('Her Gün Nakit + Temettü', 'Daily Cash + Dividends'),
                color: 'text-[#0ECB81] bg-emerald-500/15',
              },
              {
                icon: Layers,
                title: t('6 Kurumsal İşlem Masası', '6 Trading Desks'),
                val: t('Spot, Vadeli, IPO, API', 'Spot, Futures, IPO, API'),
                color: 'text-[#FCD535] bg-amber-500/15',
              },
              {
                icon: Sliders,
                title: t('Dinamik Komisyon (bps)', 'Dynamic Fee Control'),
                val: t('%0.05 – %0.50 Ayarı', '0.05% – 0.50% Tuning'),
                color: 'text-sky-400 bg-sky-500/15',
              },
              {
                icon: Award,
                title: t('4 Küresel Borsa Lisansı', '4 Global Licenses'),
                val: t('250.000 Yatırımcı Kapasitesi', '250,000 Trader Capacity'),
                color: 'text-violet-400 bg-violet-500/15',
              },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div
                  key={i}
                  className="rounded-xl border border-[#232C3C] bg-[#0C111A]/90 p-4 flex items-center gap-3.5"
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${item.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs text-slate-400 font-medium">{item.title}</div>
                    <div className="text-sm font-bold text-white truncate mt-0.5">{item.val}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Active ZncFinance Command Center
  return (
    <div className="space-y-5">
      {viewSwitcherBar}
      {/* Executive Header Banner + Dividend Vault with Bosphorus HQ Tower */}
      <div className="relative overflow-hidden rounded-2xl border border-amber-500/30 bg-[#0D1320] p-5 sm:p-6">
        <img
          src={APP_IMAGES.zncHqSkyline}
          alt="ZncFinance Bosphorus Headquarters"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-28 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#090D16]/95 via-[#0F1522]/85 to-[#0B0F17]/75 pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#FCD535] to-[#D49700] text-[#0B0E11] flex items-center justify-center shadow-lg shadow-amber-500/20 shrink-0">
              <Building2 className="w-8 h-8" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                  {znc.companyName}
                </h2>
                <span className="text-xs font-bold text-[#FCD535]">
                  · {t(zncMetrics.licenseDef.nameTr, zncMetrics.licenseDef.nameEn)}
                </span>
              </div>
              <p className="text-sm text-slate-300 mt-1">
                {t(zncMetrics.licenseDef.subtitleTr, zncMetrics.licenseDef.subtitleEn)}
              </p>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5 text-slate-200 font-semibold">
                  <ShieldCheck className="w-4 h-4 text-[#0ECB81]" />
                  {t('İtibar Puanı:', 'Reputation:')} <strong className="font-mono text-white">{znc.reputationScore}/100</strong>
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-200 font-semibold">
                  <TrendingUp className="w-4 h-4 text-[#FCD535]" />
                  {t('Toplam Kazanç:', 'Lifetime Revenue:')} <strong className="font-mono text-[#0ECB81]">{fmt(znc.totalEarnedTry)}</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Instant Dividend Collection Box */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <div className="rounded-xl border border-[#263042] bg-[#0B0F17] px-4 py-3 min-w-[190px]">
              <div className="text-xs text-slate-400 flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-[#FCD535]" />
                {t('Biriken Komisyon Havuzu', 'Dividend Fee Pool')}
              </div>
              <div className="text-xl font-extrabold font-mono tabular-nums text-[#0ECB81] mt-0.5">
                {fmt(znc.accumulatedFeesTry)}
              </div>
            </div>
            <button
              onClick={collectZncFinanceDividends}
              disabled={znc.accumulatedFeesTry <= 0}
              className={`px-5 py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition whitespace-nowrap shrink-0 cursor-pointer ${
                znc.accumulatedFeesTry > 0
                  ? 'gold-gradient text-[#0B0E11] shadow-lg shadow-amber-500/20 hover:brightness-105'
                  : 'bg-[#19202D] text-slate-500 cursor-not-allowed'
              }`}
            >
              <Coins className="w-5 h-5" />
              {t('Temettüyü Tahsil Et', 'Collect Dividends')}
            </button>
          </div>
        </div>
      </div>

      {/* 4 Bold Visual KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-[#232B3B] bg-[#101520] p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">
              {t('Tahmini Günlük Gelir', 'Est. Daily Revenue')}
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-[#0ECB81] flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-[#0ECB81]">
              +{fmt(zncMetrics.estimatedDailyRevenueTry)}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {t('%65 kasaya · %35 temettü havuzuna', '65% to cash · 35% to dividend vault')}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#232B3B] bg-[#101520] p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">
              {t('Günlük Borsa Hacmi', 'Daily Exchange Volume')}
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-[#FCD535] flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-white">
              {fmt(zncMetrics.estimatedDailyVolumeTry)}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {t('Komisyon:', 'Commission:')} <strong className="text-[#FCD535] font-mono">%{zncMetrics.feeRatePct.toFixed(2)}</strong>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#232B3B] bg-[#101520] p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">
              {t('Aktif Yatırımcı Sayısı', 'Active Traders')}
            </span>
            <div className="w-9 h-9 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-extrabold font-mono tabular-nums text-white">
                {znc.activeTraders.toLocaleString('tr-TR')}
              </span>
              <span className="text-xs font-mono text-[#0ECB81]">
                +{zncMetrics.estimatedTraderGrowthPerDay}/{t('gün', 'day')}
              </span>
            </div>
            <div className="mt-2 h-2 w-full rounded-full bg-[#1C2434] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-300 transition-all duration-500"
                style={{ width: `${traderCapPct}%` }}
              />
            </div>
            <div className="text-[11px] text-slate-400 mt-1 flex justify-between font-mono">
              <span>{t('Kapasite', 'Capacity')}</span>
              <span>{znc.activeTraders.toLocaleString('tr-TR')} / {zncMetrics.licenseDef.traderCap.toLocaleString('tr-TR')}</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#232B3B] bg-[#101520] p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">
              {t('ZncFinance Değerlemesi', 'Company Valuation')}
            </span>
            <div className="w-9 h-9 rounded-xl bg-violet-500/15 text-violet-400 flex items-center justify-center">
              <Crown className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-white">
              {fmt(zncMetrics.companyValuationTry)}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {t('Aktif Masa Seviyesi:', 'Total Desk Levels:')} <strong className="text-white font-mono">{zncMetrics.totalDeskLevels}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive D3 Revenue Trend + Commission & Marketing Control Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* D3.js Revenue Chart Card */}
        <div className="lg:col-span-7 rounded-2xl border border-[#232B3B] bg-[#101520] p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-[#0ECB81] flex items-center justify-center">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">
                  {t('Günlük Komisyon Gelir Grafiği (D3.js)', 'Daily Commission Revenue Curve')}
                </h3>
                <p className="text-xs text-slate-400">
                  {t('Son günlerin canlı borsa gelir performansı', 'Recent daily exchange revenue trajectory')}
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400">{t('Mevcut Tempo', 'Run Rate')}</div>
              <div className="text-sm font-extrabold font-mono text-[#0ECB81]">
                +{fmt(zncMetrics.estimatedDailyRevenueTry * 30)} / {t('30 gün', '30d')}
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-[#0B0F17] border border-[#1E2635] p-3">
            <D3Sparkline
              values={
                znc.revenueHistory.length >= 2
                  ? znc.revenueHistory
                  : [zncMetrics.estimatedDailyRevenueTry * 0.7, zncMetrics.estimatedDailyRevenueTry]
              }
              positive
              width={600}
              height={150}
              interactive
              className="w-full h-36"
            />
          </div>
        </div>

        {/* Commission bps Slider + Global Marketing Campaign Card */}
        <div className="lg:col-span-5 rounded-2xl border border-[#232B3B] bg-[#101520] p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-[#FCD535] flex items-center justify-center">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">
                    {t('Komisyon Oranı Stratejisi', 'Commission Rate Policy')}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {t('Düşük oran hızlı üye, yüksek oran anlık kâr getirir', 'Low fee grows users faster; high fee maximizes margin')}
                  </p>
                </div>
              </div>
              <span className="text-lg font-extrabold font-mono text-[#FCD535] tabular-nums">
                %{(znc.commissionBps / 100).toFixed(2)}
              </span>
            </div>

            <input
              type="range"
              min={5}
              max={50}
              step={1}
              value={znc.commissionBps}
              onChange={(e) => setZncCommissionBps(Number(e.target.value))}
              className="w-full accent-[#FCD535] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1">
              <span>%0.05 ({t('Hızlı Büyüme', 'Fast Growth')})</span>
              <span>%0.18 ({t('Dengeli', 'Balanced')})</span>
              <span>%0.50 ({t('Yüksek Marj', 'Max Fee')})</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl bg-[#0B0F17] border border-[#1E2635] p-3">
              <div className="text-[11px] text-slate-400">{t('Üye Büyüme Hızı', 'User Growth')}</div>
              <div className="text-sm font-bold font-mono text-sky-400 mt-0.5">
                +{zncMetrics.estimatedTraderGrowthPerDay} / {t('gün', 'day')}
              </div>
            </div>
            <div className="rounded-xl bg-[#0B0F17] border border-[#1E2635] p-3">
              <div className="text-[11px] text-slate-400">{t('Hacim Çarpanı', 'License Mult')}</div>
              <div className="text-sm font-bold font-mono text-[#FCD535] mt-0.5">
                {zncMetrics.licenseDef.volumeMultiplier.toFixed(2)}x
              </div>
            </div>
          </div>

          <button
            onClick={runZncMarketingCampaign}
            disabled={state.cashTry < campaignCost}
            className={`w-full py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-between transition cursor-pointer ${
              state.cashTry >= campaignCost
                ? 'bg-[#1A2438] hover:bg-[#22304A] text-white border border-sky-500/40'
                : 'bg-[#151B26] text-slate-500 border border-[#232B3B] cursor-not-allowed'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-sky-400" />
              {t('Global Yatırımcı Kampanyası Başlat', 'Launch Global Trader Campaign')}
            </span>
            <span className="font-mono text-xs text-[#FCD535]">{fmt(campaignCost)}</span>
          </button>
        </div>
      </div>

      {/* License Tier Progression Cards */}
      <div className="rounded-2xl border border-[#232B3B] bg-[#101520] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-[#FCD535] flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {t('Borsa & Aracı Kurum Lisans Kademeleri', 'Exchange & Brokerage License Tiers')}
              </h3>
              <p className="text-xs text-slate-400">
                {t('Lisans yükselterek hacim çarpanını ve yatırımcı tavanını katlayın', 'Upgrade licenses to multiply volume and trader capacity')}
              </p>
            </div>
          </div>

          {zncMetrics.nextLicenseDef && (
            <button
              onClick={upgradeZncLicense}
              disabled={state.cashTry < zncMetrics.nextLicenseDef.upgradeCostTry}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition whitespace-nowrap shrink-0 cursor-pointer ${
                state.cashTry >= zncMetrics.nextLicenseDef.upgradeCostTry
                  ? 'gold-gradient text-[#0B0E11] shadow-md shadow-amber-500/20'
                  : 'bg-[#1A2130] text-slate-500 cursor-not-allowed'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              {t(`Lisans ${zncMetrics.nextLicenseDef.tier}'e Geç`, `Upgrade to Tier ${zncMetrics.nextLicenseDef.tier}`)} · {fmt(zncMetrics.nextLicenseDef.upgradeCostTry)}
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
                className={`rounded-xl border p-4 transition ${
                  isCurrent
                    ? 'border-[#FCD535]/60 bg-amber-500/10'
                    : unlocked
                      ? 'border-emerald-500/35 bg-emerald-500/5'
                      : 'border-[#232B3B] bg-[#0C111A]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-300">
                    {t(tier.badgeTr, tier.badgeEn)}
                  </span>
                  {unlocked ? (
                    <CheckCircle2 className="w-4 h-4 text-[#0ECB81]" />
                  ) : (
                    <Lock className="w-4 h-4 text-slate-500" />
                  )}
                </div>
                <div className="text-sm font-bold text-white leading-snug">
                  {t(tier.nameTr, tier.nameEn)}
                </div>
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

      {/* 6 Visual Revenue Desk Upgrade Cards */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              {t('ZncFinance Kurumsal İşlem Masaları (6 Gelir Motoru)', 'ZncFinance Institutional Desks (6 Revenue Engines)')}
            </h3>
            <p className="text-xs text-slate-400">
              {t('Her masa günlük borsa hacmini, yatırımcı akışını ve net komisyon gelirini artırır', 'Each desk boosts daily volume, client inflow, and net commission revenue')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {ZNC_DESKS.map((desk) => {
            const Icon = DESK_ICON_MAP[desk.id];
            const style = DESK_ACCENT_STYLES[desk.accent];
            const level = znc.desks?.[desk.id] ?? 0;
            const isMax = level >= desk.maxLevel;
            const cost = getZncDeskUpgradeCost(desk.baseCostTry, level);
            const canAfford = state.cashTry >= cost;
            const pct = Math.round((level / desk.maxLevel) * 100);

            return (
              <div
                key={desk.id}
                className="rounded-2xl border border-[#232B3B] bg-[#101520] p-4 flex flex-col justify-between gap-4 hover:border-[#34415A] transition"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${style.iconBg}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white leading-tight">
                          {t(desk.nameTr, desk.nameEn)}
                        </h4>
                        <span className={`text-xs font-mono font-bold ${style.text}`}>
                          {t('Seviye', 'Level')} {level} / {desk.maxLevel}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed">
                    {t(desk.descTr, desk.descEn)}
                  </p>

                  {/* Visual Level Progress Bar */}
                  <div className="h-2 w-full rounded-full bg-[#1B2231] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${style.bar}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="rounded-xl bg-[#0B0F17] border border-[#1E2635] px-3 py-2">
                      <div className="text-[11px] text-slate-400">{t('Hacim Katkısı', 'Volume Boost')}</div>
                      <div className="text-xs font-bold font-mono text-white mt-0.5">
                        +{fmt(desk.dailyVolumePerLvlTry)}/{t('sv', 'lvl')}
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#0B0F17] border border-[#1E2635] px-3 py-2">
                      <div className="text-[11px] text-slate-400">{t('Sabit Gelir', 'Base Yield')}</div>
                      <div className="text-xs font-bold font-mono text-[#0ECB81] mt-0.5">
                        +{fmt(desk.flatDailyIncomePerLvlTry)}/{t('gün', 'day')}
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => upgradeZncDesk(desk.id)}
                  disabled={isMax || !canAfford}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                    isMax
                      ? 'bg-emerald-500/15 text-[#0ECB81] border border-emerald-500/30 cursor-default'
                      : canAfford
                        ? 'bg-[#1D273A] hover:bg-[#26344D] text-white border border-[#344663]'
                        : 'bg-[#141923] text-slate-500 border border-[#212938] cursor-not-allowed'
                  }`}
                >
                  <span>
                    {isMax
                      ? t('Maksimum Seviye', 'Max Level')
                      : level === 0
                        ? t('Masayı Aç', 'Open Desk')
                        : t(`Sv.${level + 1} Yükselt`, `Upgrade Lv.${level + 1}`)}
                  </span>
                  {!isMax && <span className="font-mono text-[#FCD535]">{fmt(cost)}</span>}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
