import React, { useMemo } from 'react';
import {
  Activity,
  ArrowUpRight,
  Award,
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  Coins,
  Crown,
  FileBarChart2,
  HeartHandshake,
  Layers,
  Send,
  ShieldCheck,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { ZNC_DESKS } from '../data/zncFinance';
import { GameEngine } from '../hooks/useGameEngine';
import { HoldingSubTab } from '../types';
import { formatMoney } from '../utils/formatters';
import { D3Sparkline } from './D3Sparkline';

interface CeoReportDashboardProps {
  engine: GameEngine;
  onNavigateHoldingTab?: (tab: HoldingSubTab) => void;
  onOpenZncManagement?: () => void;
}

export const CeoReportDashboard: React.FC<CeoReportDashboardProps> = ({
  engine,
  onNavigateHoldingTab,
  onOpenZncManagement,
}) => {
  const { t } = useAppSettings();
  const {
    state,
    markets,
    zncMetrics,
    earningsBreakdown,
    empireValueTry,
    netWorthTry,
    dailyPassiveIncomeTry,
    claimCeoDailyBriefing,
    boostAllEmployeesMorale,
    payEmployeeBonus,
    requestBalanceSheetEmail,
    establishZncFinance,
  } = engine;

  const znc = state.zncFinance;
  const fmt = (v: number, compact = true) =>
    formatMoney(v, state.currency, state.usdTryRate, compact);

  const briefingClaimedToday = (state.lastCeoBriefingDay ?? 0) >= state.day;
  const estimatedBriefingBonus = Math.max(
    45_000,
    Math.round((dailyPassiveIncomeTry + zncMetrics.estimatedDailyRevenueTry) * 0.35)
  );

  // 1. Consolidated Company Revenue Streams
  const revenueStreams = useMemo(() => {
    const items = [
      {
        id: 'znc',
        label: t('ZncFinance Borsa Komisyonları', 'ZncFinance Brokerage Fees'),
        value: Math.max(0, earningsBreakdown.zncFinanceDailyTry ?? 0),
        color: '#FCD535',
      },
      {
        id: 'companies',
        label: t('İştirak Şirketleri', 'Subsidiary Companies'),
        value: Math.max(0, earningsBreakdown.companiesDailyTry),
        color: '#0ECB81',
      },
      {
        id: 'employees',
        label: t('Broker & Analist Ekibi', 'Broker & Analyst Desk'),
        value: Math.max(0, earningsBreakdown.employeesLastDailyPnlTry),
        color: '#38BDF8',
      },
      {
        id: 'mining',
        label: t('Kripto Mining Çiftliği', 'Crypto Mining Farm'),
        value: Math.max(0, earningsBreakdown.miningDailyNetTry),
        color: '#A78BFA',
      },
      {
        id: 'consulting',
        label: t('Kurumsal Danışmanlık', 'Corporate Advisory'),
        value: Math.max(0, earningsBreakdown.consultingDailyTry),
        color: '#FB923C',
      },
      {
        id: 'vaults',
        label: t('Mevduat, Projeler & Lüks', 'Vaults, Projects & Luxury'),
        value: Math.max(
          0,
          earningsBreakdown.vaultDailyYieldTry +
            earningsBreakdown.projectsDailyTry +
            earningsBreakdown.luxuryAndClubsDailyTry
        ),
        color: '#F472B6',
      },
    ];
    const total = Math.max(1, items.reduce((sum, i) => sum + i.value, 0));
    return {
      totalRaw: items.reduce((sum, i) => sum + i.value, 0),
      items: items
        .map((i) => ({ ...i, sharePct: Math.round((i.value / total) * 100) }))
        .sort((a, b) => b.value - a.value),
    };
  }, [earningsBreakdown, t]);

  // 2. Profit Margin & Net Cashflow
  const profitMarginPct = useMemo(() => {
    const rev = earningsBreakdown.dailyTotalRevenueTry;
    if (rev <= 0) return 0;
    return Math.max(
      0,
      Math.min(100, Math.round((earningsBreakdown.dailyNetCashflowTry / rev) * 100))
    );
  }, [earningsBreakdown.dailyNetCashflowTry, earningsBreakdown.dailyTotalRevenueTry]);

  // 3. Employee Performance Analytics
  const employeeAnalytics = useMemo(() => {
    const emps = state.employees;
    if (emps.length === 0) {
      return {
        count: 0,
        avgWinRate: 0,
        avgMorale: 0,
        totalPnl: 0,
        totalDailySalary: 0,
        totalTrades: 0,
        mvp: null as (typeof emps)[number] | null,
        sorted: [] as typeof emps,
      };
    }
    const sorted = [...emps].sort((a, b) => b.totalPnlTry - a.totalPnlTry);
    const avgWinRate = emps.reduce((s, e) => s + e.winRate, 0) / emps.length;
    const avgMorale = emps.reduce((s, e) => s + e.morale, 0) / emps.length;
    const totalPnl = emps.reduce((s, e) => s + e.totalPnlTry, 0);
    const totalDailySalary = emps.reduce((s, e) => s + e.dailySalaryTry, 0);
    const totalTrades = emps.reduce((s, e) => s + e.tradesExecuted, 0);
    return {
      count: emps.length,
      avgWinRate: Math.round(avgWinRate),
      avgMorale: Math.round(avgMorale),
      totalPnl,
      totalDailySalary,
      totalTrades,
      mvp: sorted[0],
      sorted,
    };
  }, [state.employees]);

  // 4. Exchange & Market Growth Metrics
  const growthMetrics = useMemo(() => {
    const revSeries =
      znc.revenueHistory.length >= 2
        ? znc.revenueHistory
        : [
            Math.max(10_000, zncMetrics.estimatedDailyRevenueTry * 0.62),
            Math.max(12_000, zncMetrics.estimatedDailyRevenueTry * 0.74),
            Math.max(15_000, zncMetrics.estimatedDailyRevenueTry * 0.85),
            Math.max(18_000, zncMetrics.estimatedDailyRevenueTry),
          ];
    const firstRev = revSeries[0] || 1;
    const lastRev = revSeries[revSeries.length - 1] || 1;
    const revGrowthPct = ((lastRev - firstRev) / firstRev) * 100;

    const nwPts = state.netWorthHistory.slice(-18).map((p) => p.netWorthTry);
    const nwSeries = nwPts.length >= 2 ? [...nwPts, netWorthTry] : [netWorthTry * 0.92, netWorthTry];

    let advancers = 0;
    let decliners = 0;
    for (const m of markets) {
      if (m.change24h >= 0) advancers += 1;
      else decliners += 1;
    }
    const breadthPct = markets.length > 0 ? Math.round((advancers / markets.length) * 100) : 50;

    const traderCapPct = zncMetrics.licenseDef.traderCap
      ? Math.min(100, Math.round((znc.activeTraders / zncMetrics.licenseDef.traderCap) * 100))
      : 0;

    const creditPct = Math.min(100, Math.round((state.creditScore / 999) * 100));

    return {
      revSeries,
      revGrowthPct,
      nwSeries,
      advancers,
      decliners,
      breadthPct,
      traderCapPct,
      creditPct,
    };
  }, [znc.revenueHistory, znc.activeTraders, zncMetrics, state.netWorthHistory, state.creditScore, netWorthTry, markets]);

  const teamBoostCost = state.employees.length * 14_000;

  return (
    <div className="space-y-6">
      {/* =====================================================================
          1. EXECUTIVE CEO BRIEFING HEADER (Clean Metadata + Single Primary CTA)
          ===================================================================== */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#101520] p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="font-semibold text-[#FCD535]">
                {znc.established ? znc.companyName : state.holdingName}
              </span>
              <span aria-hidden="true">·</span>
              <span>{t(`Gün ${state.day} Yönetici Özeti`, `Day ${state.day} Executive Brief`)}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-[#0ECB81]">
                {t(`Kâr Marjı %${profitMarginPct}`, `Margin ${profitMarginPct}%`)}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
              <FileBarChart2 className="w-6 h-6 text-[#FCD535] shrink-0" />
              <span>{t('CEO Performans & Büyüme Raporu', 'CEO Performance & Growth Report')}</span>
            </h2>
            <p className="text-sm text-slate-300 max-w-2xl">
              {t(
                'Holding gelir akışları, ZncFinance borsa büyüme ivmesi ve kurumsal broker ekibinin canlı performans verileri tek yönetici ekranında.',
                'Consolidated holding revenue streams, ZncFinance exchange expansion velocity, and live broker team performance in one executive cockpit.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={requestBalanceSheetEmail}
              className="px-4 py-2.5 rounded-xl bg-[#182030] hover:bg-[#202B40] border border-white/10 text-xs font-semibold text-slate-200 inline-flex items-center gap-2 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <Send className="w-4 h-4 text-[#25D366]" />
              {t('WhatsApp Raporu Al', 'Send WhatsApp Brief')}
            </button>

            <button
              type="button"
              onClick={claimCeoDailyBriefing}
              disabled={briefingClaimedToday}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition whitespace-nowrap shrink-0 cursor-pointer ${
                briefingClaimedToday
                  ? 'bg-emerald-500/15 text-[#0ECB81] border border-emerald-500/30 cursor-default'
                  : 'gold-gradient text-[#0B0E11] shadow-md hover:brightness-105'
              }`}
            >
              {briefingClaimedToday ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  {t(`Gün ${state.day} Onaylandı`, `Day ${state.day} Approved`)}
                </>
              ) : (
                <>
                  <Crown className="w-4 h-4" />
                  {t('Raporu Onayla', 'Approve Report')} (+{fmt(estimatedBriefingBonus)})
                </>
              )}
            </button>
          </div>
        </div>

        {/* Unestablished ZncFinance Quick Activation Prompt */}
        {!znc.established && (
          <div className="mt-5 pt-4 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-slate-300">
              <strong className="text-[#FCD535]">ZncFinance Borsa A.Ş.</strong>{' '}
              {t(
                'henüz kurulmadı. Borsa şirketinizi kurarak günlük komisyon gelirini ve hacim büyüme grafiklerini aktifleştirin.',
                'is not yet established. Launch your exchange firm to unlock daily brokerage fees and live volume growth.'
              )}
            </div>
            <button
              type="button"
              onClick={establishZncFinance}
              className="px-4 py-2 rounded-xl gold-gradient text-[#0B0E11] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Building2 className="w-4 h-4" />
              {t("ZncFinance'ı Kur", 'Launch ZncFinance')}
            </button>
          </div>
        )}
      </div>

      {/* =====================================================================
          2. FOUR MODERN KPI CARDS WITH EMBEDDED D3 SPARKLINES & PROGRESS BARS
          ===================================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1: Company Daily Revenue + Mini D3 Chart */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#101520] p-4 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-medium text-slate-400">
                {t('Toplam Günlük Şirket Geliri', 'Total Daily Company Revenue')}
              </div>
              <div className="text-2xl font-extrabold font-mono tabular-nums text-[#0ECB81] mt-1">
                +{fmt(earningsBreakdown.dailyTotalRevenueTry)}
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/12 text-[#0ECB81] flex items-center justify-center shrink-0">
              <Coins className="w-5 h-5" />
            </div>
          </div>

          <div className="h-11 w-full">
            <D3Sparkline
              values={growthMetrics.revSeries}
              positive
              width={220}
              height={44}
              className="w-full h-full"
            />
          </div>

          <div className="space-y-1.5 pt-1 border-t border-white/[0.06]">
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
              <span className="text-slate-400 font-sans">{t('Net Kâr Marjı', 'Net Margin')}</span>
              <span className="text-white font-bold">%{profitMarginPct}</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#0ECB81] transition-all duration-500"
                style={{ width: `${profitMarginPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* KPI 2: Exchange Growth & Volume Velocity */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#101520] p-4 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-medium text-slate-400">
                {t('ZncFinance Borsa Hacmi', 'ZncFinance Exchange Volume')}
              </div>
              <div className="text-2xl font-extrabold font-mono tabular-nums text-white mt-1">
                {znc.established ? fmt(zncMetrics.estimatedDailyVolumeTry) : '0 ₺'}
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-amber-500/12 text-[#FCD535] flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5" />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs font-mono tabular-nums">
            <span className="text-slate-400 font-sans">
              {t('Aktif Yatırımcı', 'Active Traders')}
            </span>
            <span className="text-[#FCD535] font-bold">
              {znc.established
                ? `${znc.activeTraders.toLocaleString('tr-TR')} (+${zncMetrics.estimatedTraderGrowthPerDay}/g)`
                : t('Kurulum Bekliyor', 'Pending')}
            </span>
          </div>

          <div className="space-y-1.5 pt-1 border-t border-white/[0.06]">
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
              <span className="text-slate-400 font-sans">
                {t(`Lisans Sv.${znc.licenseTier} Doluluk`, `Tier ${znc.licenseTier} Capacity`)}
              </span>
              <span className="text-sky-400 font-bold">%{growthMetrics.traderCapPct}</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#FCD535] to-sky-400 transition-all duration-500"
                style={{ width: `${Math.max(4, growthMetrics.traderCapPct)}%` }}
              />
            </div>
          </div>
        </div>

        {/* KPI 3: Employee Performance Index */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#101520] p-4 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-medium text-slate-400">
                {t('Çalışan Performans Endeksi', 'Staff Performance Index')}
              </div>
              <div className="text-2xl font-extrabold font-mono tabular-nums text-white mt-1">
                {employeeAnalytics.count > 0 ? `%${employeeAnalytics.avgWinRate}` : '—'}
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-sky-500/12 text-sky-400 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs font-mono tabular-nums">
            <span className="text-slate-400 font-sans">{t('Ekip Kümülatif Kâr', 'Team Total P&L')}</span>
            <span
              className={`font-bold ${
                employeeAnalytics.totalPnl >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
              }`}
            >
              {employeeAnalytics.totalPnl >= 0 ? '+' : ''}
              {fmt(employeeAnalytics.totalPnl)}
            </span>
          </div>

          <div className="space-y-1.5 pt-1 border-t border-white/[0.06]">
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
              <span className="text-slate-400 font-sans">
                {t(`Ekip Morali (${employeeAnalytics.count} Kişi)`, `Team Morale (${employeeAnalytics.count} Staff)`)}
              </span>
              <span className="text-[#0ECB81] font-bold">%{employeeAnalytics.avgMorale}</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
              <div
                className="h-full rounded-full bg-sky-400 transition-all duration-500"
                style={{ width: `${employeeAnalytics.avgMorale}%` }}
              />
            </div>
          </div>
        </div>

        {/* KPI 4: Consolidated Valuation + Mini Net Worth Curve */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#101520] p-4 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-medium text-slate-400">
                {t('Holding & Borsa Değerlemesi', 'Holding & Exchange Value')}
              </div>
              <div className="text-2xl font-extrabold font-mono tabular-nums text-white mt-1">
                {fmt(empireValueTry)}
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-violet-500/12 text-violet-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>

          <div className="h-11 w-full">
            <D3Sparkline
              values={growthMetrics.nwSeries}
              positive
              width={220}
              height={44}
              className="w-full h-full"
            />
          </div>

          <div className="space-y-1.5 pt-1 border-t border-white/[0.06]">
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
              <span className="text-slate-400 font-sans">{t('Kurumsal Kredi Notu', 'Credit Rating')}</span>
              <span className="text-[#FCD535] font-bold">{state.creditScore} / 999</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#FCD535] transition-all duration-500"
                style={{ width: `${growthMetrics.creditPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          3. REVENUE BREAKDOWN & EXCHANGE GROWTH ANALYTICS (12-COL SPLIT)
          ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left 7 Cols: Company Revenue Breakdown + ZncFinance Desk Progress */}
        <div className="lg:col-span-7 rounded-2xl border border-white/[0.08] bg-[#101520] p-5 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <BarChart3 className="w-5 h-5 text-[#FCD535]" />
                <div>
                  <h3 className="text-base font-bold text-white">
                    {t('Şirket Gelir Kaynakları Dağılımı', 'Company Revenue Breakdown')}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {t('Günlük nakit girişinin operasyonel kırılımı', 'Operational share of daily cash inflow')}
                  </p>
                </div>
              </div>
              <div className="text-right font-mono tabular-nums">
                <div className="text-[11px] text-slate-400">{t('30G Projeksiyon', '30D Run Rate')}</div>
                <div className="text-sm font-extrabold text-[#0ECB81]">
                  +{fmt(revenueStreams.totalRaw * 30)}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {revenueStreams.items.map((stream) => (
                <div key={stream.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-medium text-slate-200 truncate">{stream.label}</span>
                    <div className="flex items-center gap-3 font-mono tabular-nums shrink-0">
                      <span className="text-slate-400">%{stream.sharePct}</span>
                      <span className="font-bold text-white min-w-[78px] text-right">
                        +{fmt(stream.value)}
                      </span>
                    </div>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(stream.value > 0 ? 4 : 0, stream.sharePct)}%`,
                        backgroundColor: stream.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Hairline Divider + ZncFinance 6-Desk Utilization Matrix */}
          <div className="pt-4 border-t border-white/[0.08] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                <Layers className="w-4 h-4 text-sky-400" />
                <span>{t('ZncFinance 6 İşlem Masası Kapasitesi', 'ZncFinance 6-Desk Scaling Progress')}</span>
              </div>
              {onOpenZncManagement && (
                <button
                  type="button"
                  onClick={onOpenZncManagement}
                  className="text-xs font-semibold text-[#FCD535] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  {t('Masaları Yönet', 'Manage Desks')}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3">
              {ZNC_DESKS.map((desk) => {
                const lvl = znc.desks?.[desk.id] ?? 0;
                const pct = Math.round((lvl / desk.maxLevel) * 100);
                return (
                  <div key={desk.id} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-300 truncate pr-1">
                        {t(desk.nameTr, desk.nameEn)}
                      </span>
                      <span className="font-mono font-bold text-white tabular-nums shrink-0">
                        {lvl}/{desk.maxLevel}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#FCD535] to-[#0ECB81] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Exchange Growth Curve & Global Market Pulse */}
        <div className="lg:col-span-5 rounded-2xl border border-white/[0.08] bg-[#101520] p-5 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <TrendingUp className="w-5 h-5 text-[#0ECB81]" />
                <div>
                  <h3 className="text-base font-bold text-white">
                    {t('Borsa Büyüme Eğrisi (D3.js)', 'Exchange Growth Curve (D3.js)')}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {t('Günlük ZncFinance gelir ivmesi ve piyasa genişliği', 'Daily ZncFinance revenue trend & market breadth')}
                  </p>
                </div>
              </div>
              <span className="font-mono text-xs font-extrabold text-[#0ECB81] tabular-nums">
                {growthMetrics.revGrowthPct >= 0 ? '+' : ''}
                {growthMetrics.revGrowthPct.toFixed(1)}%
              </span>
            </div>

            <div className="h-36 w-full pt-1">
              <D3Sparkline
                values={growthMetrics.revSeries}
                positive={growthMetrics.revGrowthPct >= 0}
                width={420}
                height={140}
                interactive
                showBaseline
                className="w-full h-full cursor-crosshair"
              />
            </div>
          </div>

          {/* Market Breadth & Exchange Metrics (Clean hairlines, zero card nesting) */}
          <div className="space-y-4 pt-4 border-t border-white/[0.08]">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-300">
                  {t(`Küresel Piyasa Genişliği (${markets.length} Enstrüman)`, `Global Market Breadth (${markets.length} Assets)`)}
                </span>
                <span className="font-mono tabular-nums text-xs">
                  <strong className="text-[#0ECB81]">{growthMetrics.advancers}↑</strong>
                  <span className="text-slate-600 mx-1">/</span>
                  <strong className="text-[#F6465D]">{growthMetrics.decliners}↓</strong>
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#F6465D]/40 overflow-hidden flex">
                <div
                  className="h-full bg-[#0ECB81] transition-all duration-500"
                  style={{ width: `${growthMetrics.breadthPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 tabular-nums">
                <span>{t(`Yükselen %${growthMetrics.breadthPct}`, `Advancing ${growthMetrics.breadthPct}%`)}</span>
                <span>{t(`Düşen %${100 - growthMetrics.breadthPct}`, `Declining ${100 - growthMetrics.breadthPct}%`)}</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/[0.06] font-mono tabular-nums">
              <div>
                <div className="font-sans text-[11px] text-slate-400">{t('Komisyon', 'Fee Rate')}</div>
                <div className="text-sm font-extrabold text-[#FCD535] mt-0.5">
                  %{(znc.commissionBps / 100).toFixed(2)}
                </div>
              </div>
              <div>
                <div className="font-sans text-[11px] text-slate-400">{t('İtibar', 'Reputation')}</div>
                <div className="text-sm font-extrabold text-white mt-0.5">
                  {znc.reputationScore}/100
                </div>
              </div>
              <div>
                <div className="font-sans text-[11px] text-slate-400">{t('Çarpan', 'Vol Mult')}</div>
                <div className="text-sm font-extrabold text-[#0ECB81] mt-0.5">
                  {zncMetrics.licenseDef.volumeMultiplier.toFixed(1)}x
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          4. EMPLOYEE PERFORMANCE SCORECARD (BROKER & ANALYST DESK)
          ===================================================================== */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#101520] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Briefcase className="w-5 h-5 text-sky-400" />
            <div>
              <h3 className="text-base font-bold text-white">
                {t('Çalışan & Broker Performans Karnesi', 'Employee & Broker Performance Scorecard')}
              </h3>
              <p className="text-xs text-slate-400">
                {employeeAnalytics.count > 0
                  ? t(
                      `${employeeAnalytics.count} aktif uzman · Toplam ${employeeAnalytics.totalTrades} işlem · Günlük maaş gideri ${fmt(employeeAnalytics.totalDailySalary)}`,
                      `${employeeAnalytics.count} active specialists · ${employeeAnalytics.totalTrades} trades executed · Daily payroll ${fmt(employeeAnalytics.totalDailySalary)}`
                    )
                  : t(
                      'Holding kadronuza uzman broker ve analistler ekleyerek otomatik işlem geliri oluşturun.',
                      'Hire specialist brokers and analysts to generate automated trading returns.'
                    )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {employeeAnalytics.count > 0 && (
              <button
                type="button"
                onClick={boostAllEmployeesMorale}
                disabled={state.cashTry < teamBoostCost}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                  state.cashTry >= teamBoostCost
                    ? 'bg-[#192338] hover:bg-[#22304C] border border-sky-500/35 text-white'
                    : 'bg-[#141A26] text-slate-500 border border-white/[0.06] cursor-not-allowed'
                }`}
              >
                <HeartHandshake className="w-4 h-4 text-[#0ECB81]" />
                {t('Ekibe Moral Primi (+15)', 'Team Morale Bonus (+15)')} · {fmt(teamBoostCost)}
              </button>
            )}
            {onNavigateHoldingTab && (
              <button
                type="button"
                onClick={() => onNavigateHoldingTab('operations')}
                className="px-3.5 py-2 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/10 text-xs font-semibold text-white inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
              >
                <UserPlus className="w-4 h-4 text-[#FCD535]" />
                {t('Kadro Yönetimi', 'Manage Staff')}
              </button>
            )}
          </div>
        </div>

        {/* Empty State */}
        {employeeAnalytics.count === 0 ? (
          <div className="py-8 px-4 border-t border-white/[0.07] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <div className="text-sm font-bold text-white">
                {t('Henüz Kurumsal Broker İstihdam Edilmedi', 'No Corporate Brokers Hired Yet')}
              </div>
              <p className="text-xs text-slate-400 max-w-xl">
                {t(
                  'İlk analist veya trader uzmanınızı işe aldığınızda, kazanma oranı, moral seviyesi ve günlük net kâr katkıları bu CEO karnesinde canlı takip edilir.',
                  'Once you hire your first analyst or trader, their win rate, morale bar, and daily net P&L will stream live in this CEO scorecard.'
                )}
              </p>
            </div>
            {onNavigateHoldingTab && (
              <button
                type="button"
                onClick={() => onNavigateHoldingTab('operations')}
                className="px-5 py-2.5 rounded-xl gold-gradient text-[#0B0E11] text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                <UserPlus className="w-4 h-4" />
                {t("İlk Broker'ı İşe Al", 'Hire First Broker')}
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[660px]">
              <thead>
                <tr className="border-y border-white/[0.08] text-[11px] font-semibold text-slate-400">
                  <th className="py-2.5 pr-3">{t('Çalışan & Rol', 'Employee & Role')}</th>
                  <th className="py-2.5 px-3">{t('Kazanma Oranı', 'Win Rate')}</th>
                  <th className="py-2.5 px-3">{t('Moral & Verim', 'Morale')}</th>
                  <th className="py-2.5 px-3 text-right">{t('İşlem', 'Trades')}</th>
                  <th className="py-2.5 px-3 text-right">{t('Toplam Net Kâr', 'Total Net P&L')}</th>
                  <th className="py-2.5 pl-3 text-right">{t('Aksiyon', 'Action')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-xs">
                {employeeAnalytics.sorted.map((emp, idx) => {
                  const isMvp = idx === 0 && emp.totalPnlTry > 0;
                  const initials = emp.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();
                  return (
                    <tr key={emp.id} className="hover:bg-white/[0.025] transition-colors">
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center font-extrabold text-xs text-[#0B0E11] shrink-0"
                            style={{ backgroundColor: emp.avatarColor || '#FCD535' }}
                          >
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-white flex items-center gap-1.5">
                              <span className="truncate">{emp.name}</span>
                              {isMvp && (
                                <Award className="w-3.5 h-3.5 text-[#FCD535] shrink-0" />
                              )}
                            </div>
                            <div className="text-[11px] text-slate-400 truncate">
                              {emp.role} · {fmt(emp.dailySalaryTry)}/{t('gün', 'd')}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-3 w-36">
                        <div className="flex items-center justify-between font-mono text-[11px] tabular-nums mb-1">
                          <span className="text-white font-bold">%{emp.winRate.toFixed(0)}</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#0ECB81]"
                            style={{ width: `${Math.min(100, emp.winRate)}%` }}
                          />
                        </div>
                      </td>

                      <td className="py-3 px-3 w-36">
                        <div className="flex items-center justify-between font-mono text-[11px] tabular-nums mb-1">
                          <span
                            className={`font-bold ${
                              emp.morale >= 70
                                ? 'text-sky-400'
                                : emp.morale >= 45
                                  ? 'text-[#FCD535]'
                                  : 'text-[#F6465D]'
                            }`}
                          >
                            %{Math.round(emp.morale)}
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${Math.min(100, emp.morale)}%`,
                              backgroundColor:
                                emp.morale >= 70
                                  ? '#38BDF8'
                                  : emp.morale >= 45
                                    ? '#FCD535'
                                    : '#F6465D',
                            }}
                          />
                        </div>
                      </td>

                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-300">
                        {emp.tradesExecuted}
                      </td>

                      <td
                        className={`py-3 px-3 text-right font-mono font-bold tabular-nums ${
                          emp.totalPnlTry >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                        }`}
                      >
                        {emp.totalPnlTry >= 0 ? '+' : ''}
                        {fmt(emp.totalPnlTry)}
                      </td>

                      <td className="py-3 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() => payEmployeeBonus(emp.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-[#FCD535] hover:text-[#0B0E11] text-[11px] font-bold text-slate-200 transition cursor-pointer whitespace-nowrap"
                        >
                          {t('Prim Ver', 'Pay Bonus')}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
