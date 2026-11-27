import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Award,
  Briefcase,
  Cpu,
  Gift,
  Handshake,
  Mail,
  MailOpen,
  Play,
  RefreshCw,
  Send,
  ShieldCheck,
  Sliders,
  Trash2,
  TrendingDown,
  TrendingUp,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  Zap,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { EMPLOYEE_CANDIDATES, MINING_RIGS } from '../data/holdingAndBots';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { HrHiringStrategy } from '../types';
import { formatMoney } from '../utils/formatters';
import { VisualBannerItem, VisualBannerNav } from './VisualBannerNav';

interface HoldingOperationsViewProps {
  engine: GameEngine;
}

const getInitials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

const SPECIALTY_LABELS: Record<string, string> = {
  crypto: 'Kripto Paralar',
  bist: 'BIST 100',
  global: 'ABD & Forex',
  commodity: 'Altın & Emtia',
  fund: 'Fonlar',
  all: 'Tüm Piyasalar',
};

export const HoldingOperationsView: React.FC<HoldingOperationsViewProps> = ({ engine }) => {
  const { t } = useAppSettings();
  const {
    state,
    unreadEmailsCount,
    miningDailyNetTry,
    miningTotalHashrateTh,
    hireEmployee,
    payEmployeeBonus,
    fireEmployee,
    adjustEmployeeCapital,
    updateHrSettings,
    runAutoHrCycleNow,
    buyMiningRig,
    acceptConsultingOffer,
    refreshConsultingOffers,
    requestBalanceSheetEmail,
    markEmailRead,
    deleteEmail,
  } = engine;

  const hrSettings = state.hrSettings ?? {
    autoHireEnabled: true,
    autoFireUnderperformers: true,
    autoBonusTopPerformers: true,
    autoReplaceFired: true,
    targetTeamSize: 4,
    minWinRateThreshold: 55,
    maxConsecutiveLosses: 2,
    reserveCashTry: 100_000,
    hiringStrategy: 'balanced_roi' as HrHiringStrategy,
  };
  const hrLogs = state.hrLogs ?? [];
  const isAnyAutoHrActive =
    hrSettings.autoHireEnabled ||
    hrSettings.autoFireUnderperformers ||
    hrSettings.autoBonusTopPerformers ||
    hrSettings.autoReplaceFired;

  const [tab, setTab] = useState<'employees' | 'mining' | 'consulting' | 'mail'>('employees');
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(
    state.inboxEmails[0]?.id ?? null
  );
  const [assignMap, setAssignMap] = useState<Record<string, string>>({});

  const totalSalariesTry = state.employees.reduce((a, e) => a + e.dailySalaryTry, 0);
  const totalEmpProfitTry = state.employees.reduce((a, e) => a + e.totalPnlTry, 0);
  const activeContracts = state.consultingContracts.filter((c) => c.status === 'active');
  const pendingContracts = state.consultingContracts.filter((c) => c.status === 'offer');
  const selectedEmail =
    state.inboxEmails.find((m) => m.id === selectedEmailId) ?? state.inboxEmails[0] ?? null;

  return (
    <div className="space-y-5 animate-page-enter">
      {/* Visual Operations & AI Mining Datacenter Hero Banner */}
      <div className="media-hero-dark relative rounded-2xl overflow-hidden border border-[#2B3139] min-h-[155px] flex flex-col justify-end p-5">
        <img
          src={
            tab === 'mining'
              ? APP_IMAGES.miningDatacenter
              : tab === 'mail'
              ? APP_IMAGES.researchDesk
              : tab === 'consulting'
              ? APP_IMAGES.holdingBoardroom
              : APP_IMAGES.hrTeamOffice
          }
          alt="Holding Operasyon ve Mining Merkezi"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/80 to-[#0B0E11]/45" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[11px] font-bold tracking-wider uppercase text-[#FCD535]">
              HOLDİNG OPERASYON · BROKER KADROSU · GPU MİNİNG TESİSİ
            </div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white">
              Otonom Trader Ekibi, Veri Merkezi &amp; Danışmanlık Masası
            </h2>
            <p className="text-xs text-slate-200/90 max-w-2xl">
              Maaşlı trader&apos;larına sermaye tahsis et, yüksek verimli ASIC &amp; AI GPU çiftliklerinden pasif gelir üret, asistanından günlük bilanço raporları al.
            </p>
          </div>
          <div className="flex items-center gap-2 font-mono tabular-nums shrink-0">
            <div className="px-3 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-sm">
              <div className="font-sans text-[10px] text-slate-300">Toplam Hashrate</div>
              <div className="text-sm font-extrabold text-[#0ECB81]">
                {miningTotalHashrateTh.toLocaleString('tr-TR')} TH/s
              </div>
            </div>
            <div className="px-3 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-sm">
              <div className="font-sans text-[10px] text-slate-300">Aktif Kadro</div>
              <div className="text-sm font-extrabold text-[#FCD535]">
                {state.employees.length} Trader · {activeContracts.length} Müşteri
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Holding KPI Ribbon */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-4">
          <div className="text-[11px] text-[#848E9C] flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-[#FCD535]" />
            Maaşlı Broker Ekibi
          </div>
          <div className="font-mono font-extrabold text-xl text-white mt-1 tabular-nums">
            {state.employees.length} Çalışan
          </div>
          <div className="text-[11px] font-mono mt-0.5 tabular-nums">
            <span className={totalEmpProfitTry >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'}>
              Net K/Z: {totalEmpProfitTry >= 0 ? '+' : ''}
              {formatMoney(totalEmpProfitTry, state.currency, state.usdTryRate, true)}
            </span>
          </div>
        </div>

        <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-4">
          <div className="text-[11px] text-[#848E9C] flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-[#0ECB81]" />
            Mining Pasif Geliri
          </div>
          <div className="font-mono font-extrabold text-xl text-[#0ECB81] mt-1 tabular-nums">
            +{formatMoney(miningDailyNetTry, state.currency, state.usdTryRate, true)}/gün
          </div>
          <div className="text-[11px] font-mono text-[#848E9C] mt-0.5 tabular-nums">
            Toplam Güç: {miningTotalHashrateTh.toLocaleString('tr-TR')} TH/s
          </div>
        </div>

        <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-4">
          <div className="text-[11px] text-[#848E9C] flex items-center gap-1.5">
            <Handshake className="w-3.5 h-3.5 text-[#38BDF8]" />
            Danışmanlık Portföyleri
          </div>
          <div className="font-mono font-extrabold text-xl text-white mt-1 tabular-nums">
            {activeContracts.length} Aktif · {pendingContracts.length} Teklif
          </div>
          <div className="text-[11px] text-[#38BDF8] mt-0.5">
            Çalışan ata & yönetim primi kazan
          </div>
        </div>

        <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-4">
          <div className="text-[11px] text-[#848E9C] flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-[#A78BFA]" />
            Asistan Bilanço Postası
          </div>
          <div className="font-mono font-extrabold text-xl text-white mt-1 tabular-nums">
            {state.inboxEmails.length} E-Posta
          </div>
          <div className="text-[11px] text-[#FCD535] mt-0.5">
            {unreadEmailsCount > 0
              ? `${unreadEmailsCount} okunmamış rapor`
              : 'Selin Kaya · Günlük rapor aktif'}
          </div>
        </div>
      </div>

      {/* Visual Card-Banner Sub-Navigation */}
      <VisualBannerNav<'employees' | 'mining' | 'consulting' | 'mail'>
        activeId={tab}
        onSelect={setTab}
        compact
        columnsClass="grid-cols-2 sm:grid-cols-4"
        items={
          [
            {
              id: 'employees',
              titleTr: 'Otomatik İK & Ekip',
              titleEn: 'Auto-HR & Team',
              subtitleTr: 'Oto İşe Alım & Kovma',
              subtitleEn: 'Auto-Hire & Auto-Fire',
              badge: `${state.employees.length}/${hrSettings.targetTeamSize} ${t('Kadro', 'Staff')}`,
              image: APP_IMAGES.quantDesk,
              icon: Users,
            },
            {
              id: 'mining',
              titleTr: 'Mining Çiftliği',
              titleEn: 'Mining Datacenter',
              subtitleTr: 'ASIC & AI GPU Tesisleri',
              subtitleEn: 'ASIC & GPU Hashrate',
              badge: `${miningTotalHashrateTh} TH/s`,
              image: APP_IMAGES.miningDatacenter,
              icon: Cpu,
            },
            {
              id: 'consulting',
              titleTr: 'Danışmanlık Masası',
              titleEn: 'Advisory Desk',
              subtitleTr: 'Kurumsal Portföy Yönetimi',
              subtitleEn: 'Institutional Mandates',
              badge: `${pendingContracts.length} ${t('Teklif', 'Offers')}`,
              image: APP_IMAGES.holdingBoardroom,
              icon: Briefcase,
            },
            {
              id: 'mail',
              titleTr: 'Asistan Posta',
              titleEn: 'Executive Inbox',
              subtitleTr: 'Günlük Bilanço & İK Raporu',
              subtitleEn: 'Daily P&L & HR Memos',
              badge: unreadEmailsCount > 0 ? `${unreadEmailsCount} ${t('Yeni', 'New')}` : `${state.inboxEmails.length}`,
              image: APP_IMAGES.signalsBanner,
              icon: Mail,
            },
          ] satisfies VisualBannerItem<'employees' | 'mining' | 'consulting' | 'mail'>[]
        }
      />

      {/* TAB 1: SALARIED AUTO-TRADING EMPLOYEES & AUTO-HR AUTOMATION */}
      {tab === 'employees' && (
        <div className="space-y-5">
          {/* Autonomous HR Control Center (Auto-Hire, Auto-Fire, Auto-Replace & Auto-Bonus) */}
          <div className="rounded-2xl bg-[#181A20] border border-[#FCD535]/35 p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl gold-gradient text-[#0B0E11] flex items-center justify-center shrink-0 shadow-md">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-base sm:text-lg text-white flex flex-wrap items-center gap-2">
                    <span>{t('Otomatik İK Kontrol Merkezi (Auto-HR)', 'Autonomous HR Control Center')}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-md text-[10px] font-mono font-extrabold ${
                        isAnyAutoHrActive
                          ? 'bg-[#0ECB81]/15 text-[#0ECB81] border border-[#0ECB81]/40'
                          : 'bg-[#0B0E11] text-[#848E9C] border border-[#2B3139]'
                      }`}
                    >
                      {isAnyAutoHrActive
                        ? `${t('OTO-İK AKTİF', 'AUTO-HR LIVE')} · ${state.employees.length}/${hrSettings.targetTeamSize}`
                        : t('MANUEL YÖNETİM', 'MANUAL HR')}
                    </span>
                  </h3>
                  <p className="text-xs text-[#848E9C] mt-0.5">
                    {t(
                      'İşe alım, performans denetimi, zarar edenleri kovma, kovulanı yenisiyle değiştirme ve kâr primi dağıtımı 7/24 tamamen otonom çalışır.',
                      'Automated hiring, underperformer dismissal, instant replacement, and profit bonuses run continuously 24/7.'
                    )}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={runAutoHrCycleNow}
                className="px-4 py-2.5 rounded-xl gold-gradient text-[#0B0E11] font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-md hover:brightness-105 transition-all cursor-pointer shrink-0"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{t('Oto-İK Şimdi Çalıştır', 'Run Auto-HR Now')}</span>
              </button>
            </div>

            {/* 4 Autonomous HR Toggle Switches */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
              {/* Toggle 1: Auto-Hire */}
              <button
                type="button"
                onClick={() =>
                  updateHrSettings({
                    autoHireEnabled: !hrSettings.autoHireEnabled,
                  })
                }
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                  hrSettings.autoHireEnabled
                    ? 'bg-[#0ECB81]/12 border-[#0ECB81]'
                    : 'bg-[#0B0E11] border-[#2B3139] hover:border-[#474D57]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-xs sm:text-sm text-white flex items-center gap-1.5">
                    <UserPlus className="w-4 h-4 text-[#0ECB81] shrink-0" />
                    {t('Otomatik İşe Alım', 'Auto-Hire Staff')}
                  </span>
                  <span
                    className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                      hrSettings.autoHireEnabled
                        ? 'bg-[#0ECB81] justify-end'
                        : 'bg-[#2B3139] justify-start'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-white shadow" />
                  </span>
                </div>
                <p className="text-[11px] text-[#B7BDC6] leading-relaxed">
                  {t(
                    `Kadro ${hrSettings.targetTeamSize} kişiye ulaşana kadar kasa rezervini koruyarak en uygun adayları otomatik işe alır.`,
                    `Automatically hires optimal candidates until reaching ${hrSettings.targetTeamSize} staff while protecting your cash reserve.`
                  )}
                </p>
              </button>

              {/* Toggle 2: Auto-Fire Underperformers */}
              <button
                type="button"
                onClick={() =>
                  updateHrSettings({
                    autoFireUnderperformers: !hrSettings.autoFireUnderperformers,
                  })
                }
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                  hrSettings.autoFireUnderperformers
                    ? 'bg-[#2A151B]/70 border-[#F6465D]'
                    : 'bg-[#0B0E11] border-[#2B3139] hover:border-[#474D57]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-xs sm:text-sm text-white flex items-center gap-1.5">
                    <UserMinus className="w-4 h-4 text-[#F6465D] shrink-0" />
                    {t('Otomatik Kovma', 'Auto-Fire Staff')}
                  </span>
                  <span
                    className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                      hrSettings.autoFireUnderperformers
                        ? 'bg-[#F6465D] justify-end'
                        : 'bg-[#2B3139] justify-start'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-white shadow" />
                  </span>
                </div>
                <p className="text-[11px] text-[#B7BDC6] leading-relaxed">
                  {t(
                    `Üst üste ${hrSettings.maxConsecutiveLosses}+ gün zarar eden veya başarısı %${hrSettings.minWinRateThreshold} altına düşeni otomatik kovar.`,
                    `Automatically dismisses staff with ${hrSettings.maxConsecutiveLosses}+ consecutive losses or win-rate below ${hrSettings.minWinRateThreshold}%.`
                  )}
                </p>
              </button>

              {/* Toggle 3: Auto-Replace Fired */}
              <button
                type="button"
                onClick={() =>
                  updateHrSettings({
                    autoReplaceFired: !hrSettings.autoReplaceFired,
                  })
                }
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                  hrSettings.autoReplaceFired
                    ? 'bg-sky-500/12 border-[#38BDF8]'
                    : 'bg-[#0B0E11] border-[#2B3139] hover:border-[#474D57]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-xs sm:text-sm text-white flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-[#38BDF8] shrink-0" />
                    {t('Kovulanı Değiştir', 'Auto-Replace')}
                  </span>
                  <span
                    className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                      hrSettings.autoReplaceFired
                        ? 'bg-[#38BDF8] justify-end'
                        : 'bg-[#2B3139] justify-start'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-white shadow" />
                  </span>
                </div>
                <p className="text-[11px] text-[#B7BDC6] leading-relaxed">
                  {t(
                    'Kovulan düşük performanslı personelin koltuğuna anında havuzdan daha güçlü yeni bir aday yerleştirir.',
                    'Instantly fills seats vacated by dismissed staff with a stronger candidate from the hiring pool.'
                  )}
                </p>
              </button>

              {/* Toggle 4: Auto-Bonus Top Performers */}
              <button
                type="button"
                onClick={() =>
                  updateHrSettings({
                    autoBonusTopPerformers: !hrSettings.autoBonusTopPerformers,
                  })
                }
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                  hrSettings.autoBonusTopPerformers
                    ? 'bg-[#FCD535]/10 border-[#FCD535]'
                    : 'bg-[#0B0E11] border-[#2B3139] hover:border-[#474D57]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-xs sm:text-sm text-white flex items-center gap-1.5">
                    <Gift className="w-4 h-4 text-[#FCD535] shrink-0" />
                    {t('Otomatik Prim', 'Auto-Bonus')}
                  </span>
                  <span
                    className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                      hrSettings.autoBonusTopPerformers
                        ? 'bg-[#FCD535] justify-end'
                        : 'bg-[#2B3139] justify-start'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-white shadow" />
                  </span>
                </div>
                <p className="text-[11px] text-[#B7BDC6] leading-relaxed">
                  {t(
                    'Gün sonunda net kâr üreten başarılı ekip üyelerine otomatik prim yatırarak moral ve başarı oranını yükseltir.',
                    'Automatically pays bonuses to profitable traders at day close to boost morale and win-rate.'
                  )}
                </p>
              </button>
            </div>

            {/* Policy Parameters Panel */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 pt-1">
              {/* Target Team Size + Win-Rate Threshold */}
              <div className="lg:col-span-5 p-4 rounded-xl bg-[#0B0E11] border border-[#2B3139] space-y-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#FCD535] flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5" />
                  {t('Kadro & Performans Eşikleri', 'Team & Performance Thresholds')}
                </div>

                {/* Target Team Size */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-semibold">
                      {t('Hedef Kadro Büyüklüğü', 'Target Team Size')}
                    </span>
                    <span className="font-mono font-extrabold text-[#0ECB81] tabular-nums">
                      {hrSettings.targetTeamSize} {t('Çalışan', 'Staff')}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={EMPLOYEE_CANDIDATES.length}
                    step={1}
                    value={hrSettings.targetTeamSize}
                    onChange={(e) =>
                      updateHrSettings({ targetTeamSize: Number(e.target.value) })
                    }
                    className="w-full accent-[#0ECB81] cursor-pointer"
                  />
                  <div className="flex items-center justify-between text-[10px] font-mono text-[#848E9C]">
                    <span>1 ({t('Butik', 'Lean')})</span>
                    <span>6 ({t('Holding', 'Holding')})</span>
                    <span>{EMPLOYEE_CANDIDATES.length} ({t('Tam Kadro', 'Full')})</span>
                  </div>
                </div>

                {/* Min Win-Rate Threshold */}
                <div className="space-y-1.5 pt-1 border-t border-[#2B3139]/70">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-semibold">
                      {t('Min. Başarı Eşiği (Kovma)', 'Min. Win-Rate Threshold')}
                    </span>
                    <span className="font-mono font-extrabold text-[#FCD535] tabular-nums">
                      %{hrSettings.minWinRateThreshold}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={75}
                    step={1}
                    value={hrSettings.minWinRateThreshold}
                    onChange={(e) =>
                      updateHrSettings({ minWinRateThreshold: Number(e.target.value) })
                    }
                    className="w-full accent-[#FCD535] cursor-pointer"
                  />
                  <div className="flex items-center justify-between text-[10px] font-mono text-[#848E9C]">
                    <span>%40 ({t('Esnek', 'Relaxed')})</span>
                    <span>%55 ({t('Standart', 'Balanced')})</span>
                    <span>%75 ({t('Elit', 'Strict')})</span>
                  </div>
                </div>
              </div>

              {/* Hiring Strategy, Loss Streak Cap & Cash Reserve */}
              <div className="lg:col-span-7 p-4 rounded-xl bg-[#0B0E11] border border-[#2B3139] space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Loss Streak Cap */}
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold text-slate-300">
                      {t('Zarar Serisi Kovma Limiti', 'Consecutive Loss Dismissal')}
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((streak) => (
                        <button
                          key={streak}
                          type="button"
                          onClick={() => updateHrSettings({ maxConsecutiveLosses: streak })}
                          className={`py-2 rounded-lg border font-mono text-xs font-bold cursor-pointer transition-colors ${
                            hrSettings.maxConsecutiveLosses === streak
                              ? 'bg-[#F6465D] border-[#F6465D] text-white'
                              : 'bg-[#181A20] border-[#2B3139] text-[#B7BDC6] hover:border-[#F6465D]/60'
                          }`}
                        >
                          {streak}{t('G', 'd')}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Cash Reserve Guard */}
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold text-slate-300">
                      {t('Kasa Rezerv Koruması (İşe Alım Alt Limiti)', 'Liquid Cash Reserve Guard')}
                    </div>
                    <div className="grid grid-cols-5 gap-1">
                      {[0, 100_000, 250_000, 500_000, 1_000_000].map((res) => (
                        <button
                          key={res}
                          type="button"
                          onClick={() => updateHrSettings({ reserveCashTry: res })}
                          className={`py-2 rounded-lg border font-mono text-[10px] font-bold cursor-pointer transition-colors ${
                            hrSettings.reserveCashTry === res
                              ? 'bg-[#FCD535] border-[#FCD535] text-[#0B0E11]'
                              : 'bg-[#181A20] border-[#2B3139] text-[#B7BDC6] hover:border-[#FCD535]/60'
                          }`}
                        >
                          {res === 0
                            ? '0'
                            : res >= 1_000_000
                            ? '1M'
                            : `${res / 1000}K`}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Hiring Strategy Selector */}
                <div className="space-y-1.5 pt-2 border-t border-[#2B3139]/70">
                  <div className="text-[11px] font-semibold text-slate-300">
                    {t('Otomatik İşe Alım Stratejisi', 'Auto-Hiring Strategy')}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {(
                      [
                        {
                          id: 'balanced_roi' as HrHiringStrategy,
                          tr: 'Dengeli ROI',
                          en: 'Balanced ROI',
                          subTr: 'En yüksek başarı/maliyet oranı',
                          subEn: 'Best win-rate to cost ratio',
                        },
                        {
                          id: 'best_winrate' as HrHiringStrategy,
                          tr: 'En Yüksek Başarı',
                          en: 'Top Win-Rate',
                          subTr: 'Önce en elit trader adayları',
                          subEn: 'Prioritize elite win-rate',
                        },
                        {
                          id: 'lowest_cost' as HrHiringStrategy,
                          tr: 'Ekonomik Büyüme',
                          en: 'Lowest Cost',
                          subTr: 'Önce en düşük işe alım ücreti',
                          subEn: 'Prioritize lowest hire fee',
                        },
                      ]
                    ).map((strat) => {
                      const active = hrSettings.hiringStrategy === strat.id;
                      return (
                        <button
                          key={strat.id}
                          type="button"
                          onClick={() => updateHrSettings({ hiringStrategy: strat.id })}
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            active
                              ? 'bg-[#1E2532] border-[#FCD535] text-white'
                              : 'bg-[#181A20] border-[#2B3139] text-[#848E9C] hover:border-[#474D57]'
                          }`}
                        >
                          <div className="text-xs font-bold text-white">
                            {t(strat.tr, strat.en)}
                          </div>
                          <div className="text-[10px] text-[#848E9C] mt-0.5">
                            {t(strat.subTr, strat.subEn)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Live Auto-HR Audit Log */}
            <div className="rounded-xl bg-[#0B0E11] border border-[#2B3139] p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-[#0ECB81]" />
                  {t('Canlı Otomatik İK İşlem Kaydı', 'Live Auto-HR Activity Log')}
                </div>
                <span className="text-[10px] font-mono text-[#848E9C] tabular-nums">
                  {hrLogs.length} {t('kayıt · 15 sn canlı tarama', 'entries · 15s live pulse')}
                </span>
              </div>

              {hrLogs.length === 0 ? (
                <div className="text-xs text-[#848E9C] py-3 text-center">
                  {t(
                    'Henüz otomatik İK işlemi gerçekleşmedi. "Oto-İK Şimdi Çalıştır" butonuna basabilir veya sonraki taramayı bekleyebilirsin.',
                    'No automated HR actions logged yet. Click "Run Auto-HR Now" or wait for the next live cycle.'
                  )}
                </div>
              ) : (
                <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                  {hrLogs.slice(0, 10).map((log) => {
                    const badgeStyle =
                      log.type === 'hire'
                        ? 'bg-[#0ECB81]/15 text-[#0ECB81] border-[#0ECB81]/35'
                        : log.type === 'replace'
                        ? 'bg-sky-500/15 text-[#38BDF8] border-[#38BDF8]/35'
                        : log.type === 'fire'
                        ? 'bg-[#F6465D]/15 text-[#F6465D] border-[#F6465D]/35'
                        : 'bg-[#FCD535]/15 text-[#FCD535] border-[#FCD535]/35';
                    const actionLabel =
                      log.type === 'hire'
                        ? t('OTO İŞE ALIM', 'AUTO-HIRE')
                        : log.type === 'replace'
                        ? t('OTO DEĞİŞİM', 'AUTO-REPLACE')
                        : log.type === 'fire'
                        ? t('OTO KOVMA', 'AUTO-FIRE')
                        : t('OTO PRİM', 'AUTO-BONUS');

                    return (
                      <div
                        key={log.id}
                        className="px-3 py-2 rounded-lg bg-[#181A20] border border-[#2B3139]/80 flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`px-2 py-0.5 rounded border font-mono text-[10px] font-extrabold shrink-0 ${badgeStyle}`}
                          >
                            {actionLabel}
                          </span>
                          <span className="font-bold text-white shrink-0">{log.employeeName}</span>
                          <span className="text-[11px] text-[#848E9C] truncate">
                            {t(log.reasonTr, log.reasonEn)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5 font-mono text-[11px] tabular-nums shrink-0">
                          <span
                            className={
                              log.cashDeltaTry >= 0 ? 'text-[#0ECB81] font-bold' : 'text-[#F6465D] font-bold'
                            }
                          >
                            {log.cashDeltaTry >= 0 ? '+' : ''}
                            {formatMoney(log.cashDeltaTry, state.currency, state.usdTryRate, true)}
                          </span>
                          <span className="text-[10px] text-[#848E9C]">G{log.day}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
          {/* Active Hired Team */}
          <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-base text-white">
                  Aktif Çalışan Kadron ({state.employees.length})
                </h3>
                <p className="text-xs text-[#848E9C]">
                  Çalışanlar senin yerine otomatik işlem açar. Sadece kâr ettirene prim ver —
                  zarar ettirene prim ödeme veya sözleşmesini feshet!
                </p>
              </div>
              <div className="text-xs font-mono text-[#848E9C] tabular-nums">
                Günlük Toplam Maaş Gideri:{' '}
                <strong className="text-[#F6465D]">
                  -{formatMoney(totalSalariesTry, state.currency, state.usdTryRate, true)}
                </strong>
              </div>
            </div>

            {state.employees.length === 0 ? (
              <div className="p-8 rounded-xl bg-[#0B0E11] border border-dashed border-[#2B3139] text-center space-y-2">
                <Users className="w-8 h-8 text-[#FCD535] mx-auto" />
                <div className="text-sm font-bold text-white">Henüz maaşlı çalışan almadın</div>
                <p className="text-xs text-[#848E9C] max-w-md mx-auto">
                  Aşağıdaki aday havuzundan ilk trader&apos;ını işe al; her oyun gününde senin
                  yerine otomatik işlem yapsın ve müşteri portföylerini yönetsin.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {state.employees.map((emp) => {
                  const lastUp = emp.lastTradePnlTry >= 0;
                  const canGiveBonus = emp.pendingBonusTry > 0;
                  return (
                    <div
                      key={emp.id}
                      className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B3139] space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center font-display font-extrabold text-sm text-[#0B0E11] shrink-0"
                            style={{ backgroundColor: emp.avatarColor }}
                          >
                            {getInitials(emp.name)}
                          </div>
                          <div>
                            <div className="font-display font-bold text-sm text-white flex flex-wrap items-center gap-1.5">
                              <span>{emp.name}</span>
                              {(emp.consecutiveLosses ?? 0) > 0 && (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#F6465D]/15 border border-[#F6465D]/40 text-[#FCA5A5] text-[10px] font-mono font-bold">
                                  <AlertTriangle className="w-2.5 h-2.5" />
                                  {emp.consecutiveLosses} {t('Zarar Serisi', 'Loss Streak')}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-[#848E9C]">
                              {emp.role} · {SPECIALTY_LABELS[emp.specialty] ?? emp.specialty}
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => fireEmployee(emp.id)}
                          className="p-1.5 rounded-lg bg-[#2A151B] border border-[#F6465D]/40 text-[#FCA5A5] hover:bg-[#F6465D] hover:text-white transition-colors cursor-pointer"
                          title={t('İşten Çıkar', 'Fire Employee')}
                        >
                          <UserMinus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-4 gap-2 text-xs font-mono tabular-nums p-2.5 rounded-lg bg-[#181A20] border border-[#2B3139]">
                        <div>
                          <div className="text-[10px] font-sans text-[#848E9C]">Günlük Maaş</div>
                          <div className="font-bold text-[#F6465D]">
                            -{formatMoney(emp.dailySalaryTry, state.currency, state.usdTryRate, true)}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] font-sans text-[#848E9C]">Kazanma</div>
                          <div className="font-bold text-white">%{Math.round(emp.winRate)}</div>
                        </div>
                        <div>
                          <div className="text-[10px] font-sans text-[#848E9C]">Moral</div>
                          <div className="font-bold text-[#FCD535]">%{emp.morale}</div>
                        </div>
                        <div>
                          <div className="text-[10px] font-sans text-[#848E9C]">Toplam K/Z</div>
                          <div
                            className={`font-bold ${
                              emp.totalPnlTry >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                            }`}
                          >
                            {emp.totalPnlTry >= 0 ? '+' : ''}
                            {formatMoney(emp.totalPnlTry, state.currency, state.usdTryRate, true)}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs px-2.5 py-2 rounded-lg bg-[#181A20]/60 border border-[#2B3139]/80">
                        <span className="text-[#848E9C] truncate pr-2">
                          Son İşlem:{' '}
                          <strong className="text-[#EAECEF]">{emp.lastTradeSummary}</strong>
                        </span>
                        <span
                          className={`font-mono font-bold shrink-0 flex items-center gap-0.5 ${
                            lastUp ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                          }`}
                        >
                          {lastUp ? (
                            <TrendingUp className="w-3.5 h-3.5" />
                          ) : (
                            <TrendingDown className="w-3.5 h-3.5" />
                          )}
                          {lastUp ? '+' : ''}
                          {formatMoney(emp.lastTradePnlTry, state.currency, state.usdTryRate, true)}
                        </span>
                      </div>

                      {/* Managed Capital & Conditional Bonus Action */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-1.5 text-[11px] font-mono">
                          <span className="font-sans text-[#848E9C]">Yetki Limiti:</span>
                          <span className="text-white font-bold">
                            {formatMoney(emp.allocatedCapitalTry, state.currency, state.usdTryRate, true)}
                          </span>
                          <button
                            onClick={() => adjustEmployeeCapital(emp.id, 50_000)}
                            className="px-1.5 py-0.5 rounded bg-[#1E2329] border border-[#2B3139] hover:border-[#FCD535] text-[#FCD535] font-bold cursor-pointer"
                            title="İşlem limitini +50.000 ₺ artır"
                          >
                            +50K
                          </button>
                        </div>

                        {canGiveBonus ? (
                          <button
                            onClick={() => payEmployeeBonus(emp.id)}
                            className="px-3.5 py-1.5 rounded-lg bg-[#0ECB81] hover:bg-[#12DF8F] text-[#0B0E11] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                          >
                            <Gift className="w-3.5 h-3.5" />
                            Kâr Primi Ver (
                            {formatMoney(emp.pendingBonusTry, state.currency, state.usdTryRate, true)})
                          </button>
                        ) : (
                          <span className="text-[11px] text-[#848E9C] px-2.5 py-1 rounded-lg bg-[#181A20] border border-[#2B3139]">
                            {emp.lastTradePnlTry < 0
                              ? 'Zarar etti — Prim Yok (0 ₺)'
                              : 'Prim Ödendi / Bekleniyor'}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Hiring Candidate Market */}
          <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-4">
            <div>
              <h3 className="font-display font-bold text-base text-white">
                İşe Alım Merkezi — Profesyonel Trader & Fon Adayları
              </h3>
              <p className="text-xs text-[#848E9C]">
                Uzmanlık alanına göre çalışan işe al; kâr ettikçe prim verip kazanma oranını yükselt.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {EMPLOYEE_CANDIDATES.map((cand) => {
                const alreadyHired = state.employees.some((e) => e.candidateId === cand.id);
                return (
                  <div
                    key={cand.id}
                    className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B3139] flex flex-col justify-between gap-3.5"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center font-display font-extrabold text-sm text-[#0B0E11] shrink-0"
                          style={{ backgroundColor: cand.avatarColor }}
                        >
                          {getInitials(cand.name)}
                        </div>
                        <div className="min-w-0">
                          <div className="font-display font-bold text-sm text-white truncate">
                            {cand.name}
                          </div>
                          <div className="text-[11px] text-[#FCD535] truncate">{cand.role}</div>
                        </div>
                      </div>

                      <p className="text-xs text-[#848E9C] leading-relaxed">{cand.bio}</p>

                      <div className="grid grid-cols-2 gap-2 text-[11px] font-mono tabular-nums p-2.5 rounded-lg bg-[#181A20] border border-[#2B3139]">
                        <div>
                          <div className="font-sans text-[#848E9C]">İşe Alım Ücreti</div>
                          <div className="font-bold text-white">
                            {formatMoney(cand.hireCostTry, state.currency, state.usdTryRate, true)}
                          </div>
                        </div>
                        <div>
                          <div className="font-sans text-[#848E9C]">Günlük Maaş</div>
                          <div className="font-bold text-[#F6465D]">
                            {formatMoney(cand.dailySalaryTry, state.currency, state.usdTryRate, true)}
                          </div>
                        </div>
                        <div>
                          <div className="font-sans text-[#848E9C]">Başarı Oranı</div>
                          <div className="font-bold text-[#0ECB81]">%{cand.baseWinRate}</div>
                        </div>
                        <div>
                          <div className="font-sans text-[#848E9C]">Uzmanlık</div>
                          <div className="font-sans font-bold text-[#EAECEF] truncate">
                            {SPECIALTY_LABELS[cand.specialty] ?? cand.specialty}
                          </div>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => hireEmployee(cand.id)}
                      disabled={alreadyHired || state.cashTry < cand.hireCostTry}
                      className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-default ${
                        alreadyHired
                          ? 'bg-[#0ECB81]/15 border border-[#0ECB81]/40 text-[#0ECB81]'
                          : 'gold-gradient text-[#0B0E11] disabled:opacity-40'
                      }`}
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      {alreadyHired ? 'Ekibinde Çalışıyor' : 'İşe Al'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CRYPTO MINING FARM */}
      {tab === 'mining' && (
        <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                <Cpu className="w-5 h-5 text-[#0ECB81]" />
                Kripto Mining Çiftliği — 7/24 Otomatik Pasif Gelir
              </h3>
              <p className="text-xs text-[#848E9C] mt-0.5">
                Kazandığın paralarla ekran kartı rigleri, ASIC sunucuları ve enerji konteynerleri
                satın al; elektrik gideri düşüldükten sonra net günlük gelir kasana aksın.
              </p>
            </div>
            <div className="px-4 py-2 rounded-xl bg-[#0B0E11] border border-[#0ECB81]/40 font-mono text-xs tabular-nums">
              <span className="text-[#848E9C]">Net Günlük Madencilik: </span>
              <strong className="text-[#0ECB81]">
                +{formatMoney(miningDailyNetTry, state.currency, state.usdTryRate, true)}
              </strong>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {MINING_RIGS.map((rig) => {
              const count = state.ownedMiningRigs[rig.id] ?? 0;
              const netDaily = Math.max(0, rig.dailyGrossTry - rig.dailyPowerCostTry);
              const roiDays = Math.ceil(rig.costTry / Math.max(1, netDaily));
              return (
                <div
                  key={rig.id}
                  className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B3139] hover:border-[#474D57] flex flex-col justify-between gap-4 transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold text-[#FCD535] tracking-wider">
                          {rig.tier.toUpperCase()} · {rig.hashrateTh.toLocaleString('tr-TR')} TH/s
                        </span>
                        <h4 className="font-display font-bold text-base text-white mt-0.5">
                          {rig.name}
                        </h4>
                      </div>
                      <span className="px-2 py-0.5 rounded-md bg-[#181A20] border border-[#2B3139] font-mono text-xs font-bold text-[#0ECB81] tabular-nums shrink-0">
                        x{count}
                      </span>
                    </div>

                    <p className="text-xs text-[#848E9C] leading-relaxed">{rig.description}</p>

                    <div className="grid grid-cols-2 gap-2 p-2.5 rounded-lg bg-[#181A20] border border-[#2B3139] text-[11px] font-mono tabular-nums">
                      <div>
                        <div className="font-sans text-[#848E9C]">Brüt Gelir/Gün</div>
                        <div className="font-bold text-[#0ECB81]">
                          +{formatMoney(rig.dailyGrossTry, state.currency, state.usdTryRate, true)}
                        </div>
                      </div>
                      <div>
                        <div className="font-sans text-[#848E9C]">Elektrik/Gün</div>
                        <div className="font-bold text-[#F6465D]">
                          -{formatMoney(rig.dailyPowerCostTry, state.currency, state.usdTryRate, true)}
                        </div>
                      </div>
                      <div>
                        <div className="font-sans text-[#848E9C]">Net Gelir/Gün</div>
                        <div className="font-bold text-white">
                          +{formatMoney(netDaily, state.currency, state.usdTryRate, true)}
                        </div>
                      </div>
                      <div>
                        <div className="font-sans text-[#848E9C]">Amortisman</div>
                        <div className="font-bold text-[#FCD535]">~{roiDays} Oyun Günü</div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => buyMiningRig(rig.id)}
                    disabled={state.cashTry < rig.costTry}
                    className="w-full py-2.5 rounded-xl gold-gradient text-[#0B0E11] font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    Satın Al ({formatMoney(rig.costTry, state.currency, state.usdTryRate, true)})
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: CLIENT CONSULTING PROPOSALS */}
      {tab === 'consulting' && (
        <div className="space-y-5">
          <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                  <Handshake className="w-5 h-5 text-[#38BDF8]" />
                  Gelen Kurumsal & Bireysel Danışmanlık Teklifleri
                </h3>
                <p className="text-xs text-[#848E9C]">
                  Müşterilerin portföylerini yönetmek için kadroundaki bir çalışanı ata; her gün
                  yönetim ücreti ve kâr performans primi kazan.
                </p>
              </div>
              <button
                onClick={refreshConsultingOffers}
                className="px-3.5 py-2 rounded-xl bg-[#0B0E11] border border-[#2B3139] hover:border-[#FCD535] text-xs font-bold text-[#FCD535] flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Yeni Teklifleri Tara
              </button>
            </div>

            {state.employees.length === 0 && (
              <div className="p-3.5 rounded-xl bg-[#262111] border border-[#FCD535]/40 text-xs text-[#FEF3C7] flex items-center justify-between gap-3">
                <span>
                  Danışmanlık teklifi kabul edebilmek için önce en az 1 maaşlı çalışan işe almalısın.
                </span>
                <button
                  onClick={() => setTab('employees')}
                  className="px-3 py-1.5 rounded-lg gold-gradient text-[#0B0E11] font-bold whitespace-nowrap cursor-pointer"
                >
                  Çalışan İşe Al
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingContracts.map((offer) => {
                const chosenEmpId = assignMap[offer.id] ?? state.employees[0]?.id ?? '';
                return (
                  <div
                    key={offer.id}
                    className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B3139] space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold text-[#38BDF8]">
                          {offer.clientType.toUpperCase()} ·{' '}
                          {SPECIALTY_LABELS[offer.focusCategory] ?? offer.focusCategory}
                        </span>
                        <h4 className="font-display font-bold text-base text-white mt-0.5">
                          {offer.clientName}
                        </h4>
                        <p className="text-[11px] text-[#848E9C] mt-0.5">{offer.brief}</p>
                      </div>
                      <span className="px-2 py-1 rounded-md bg-[#181A20] border border-[#2B3139] text-[11px] font-mono text-[#FCD535] shrink-0">
                        {offer.durationDays} Gün
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 p-2.5 rounded-lg bg-[#181A20] border border-[#2B3139] text-[11px] font-mono tabular-nums">
                      <div>
                        <div className="font-sans text-[#848E9C]">Müşteri Fonu</div>
                        <div className="font-bold text-white">
                          {formatMoney(offer.aumTry, state.currency, state.usdTryRate, true)}
                        </div>
                      </div>
                      <div>
                        <div className="font-sans text-[#848E9C]">Günlük Ücret</div>
                        <div className="font-bold text-[#0ECB81]">
                          +{formatMoney(offer.managementFeeDailyTry, state.currency, state.usdTryRate, true)}
                        </div>
                      </div>
                      <div>
                        <div className="font-sans text-[#848E9C]">Kâr Primi</div>
                        <div className="font-bold text-[#FCD535]">
                          %{offer.performanceSharePct}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <select
                        value={chosenEmpId}
                        onChange={(e) =>
                          setAssignMap((prev) => ({ ...prev, [offer.id]: e.target.value }))
                        }
                        disabled={state.employees.length === 0}
                        className="flex-1 bg-[#181A20] border border-[#2B3139] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#FCD535]"
                      >
                        {state.employees.length === 0 ? (
                          <option value="">Önce çalışan işe al</option>
                        ) : (
                          state.employees.map((e) => (
                            <option key={e.id} value={e.id}>
                              {e.name} (%{Math.round(e.winRate)} Başarı)
                            </option>
                          ))
                        )}
                      </select>
                      <button
                        disabled={!chosenEmpId}
                        onClick={() => acceptConsultingOffer(offer.id, chosenEmpId)}
                        className="px-4 py-2 rounded-xl gold-gradient text-[#0B0E11] font-extrabold text-xs cursor-pointer whitespace-nowrap disabled:opacity-40"
                      >
                        Anlaşmayı Onayla
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Managed Contracts */}
          {activeContracts.length > 0 && (
            <div className="bg-[#181A20] border border-[#0ECB81]/35 rounded-2xl p-5 space-y-3">
              <h3 className="font-display font-bold text-sm text-[#0ECB81] flex items-center gap-2">
                <Award className="w-4 h-4" />
                Aktif Yönetilen Müşteri Portföyleri ({activeContracts.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {activeContracts.map((c) => {
                  const pct = Math.round(((c.durationDays - c.daysRemaining) / c.durationDays) * 100);
                  const emp = state.employees.find((e) => e.id === c.assignedEmployeeId);
                  return (
                    <div
                      key={c.id}
                      className="p-3.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-sm font-bold text-white">{c.clientName}</div>
                          <div className="text-[11px] text-[#848E9C]">
                            Yönetici:{' '}
                            <strong className="text-[#FCD535]">
                              {emp?.name ?? 'Holding Masası'}
                            </strong>
                          </div>
                        </div>
                        <span className="text-xs font-mono text-[#0ECB81] font-bold tabular-nums">
                          {c.accumulatedPnlTry >= 0 ? '+' : ''}
                          {formatMoney(c.accumulatedPnlTry, state.currency, state.usdTryRate, true)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] font-mono text-[#848E9C]">
                        <div className="flex-1 h-1.5 bg-[#181A20] rounded-full overflow-hidden">
                          <div className="h-full bg-[#0ECB81]" style={{ width: `${pct}%` }} />
                        </div>
                        <span>{c.daysRemaining} gün kaldı</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: EXECUTIVE ASSISTANT EMAIL INBOX */}
      {tab === 'mail' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Email List */}
          <div className="lg:col-span-5 bg-[#181A20] border border-[#2B3139] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-sm text-white">
                  Kurumsal Gelen Kutusu
                </h3>
                <p className="text-[11px] text-[#848E9C]">
                  Asistanın Selin Kaya düzenli bilanço raporu gönderir
                </p>
              </div>
              <button
                onClick={requestBalanceSheetEmail}
                className="px-3 py-1.5 rounded-lg gold-gradient text-[#0B0E11] font-extrabold text-[11px] flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Send className="w-3 h-3" />
                Anlık Bilanço İste
              </button>
            </div>

            <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
              {state.inboxEmails.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#848E9C]">
                  Gelen kutun boş. Sağ üstten anlık bilanço raporu isteyebilirsin.
                </div>
              ) : (
                state.inboxEmails.map((mail) => {
                  const active = selectedEmail?.id === mail.id;
                  return (
                    <button
                      key={mail.id}
                      onClick={() => {
                        setSelectedEmailId(mail.id);
                        if (!mail.read) markEmailRead(mail.id);
                      }}
                      className={`w-full p-3 rounded-xl border text-left transition-colors cursor-pointer space-y-1 ${
                        active
                          ? 'bg-[#2B3139] border-[#FCD535]'
                          : 'bg-[#0B0E11] border-[#2B3139] hover:border-[#474D57]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[#FCD535] flex items-center gap-1.5 truncate">
                          {mail.read ? (
                            <MailOpen className="w-3.5 h-3.5 text-[#848E9C] shrink-0" />
                          ) : (
                            <Mail className="w-3.5 h-3.5 text-[#0ECB81] shrink-0" />
                          )}
                          {mail.senderName}
                        </span>
                        <span className="text-[10px] font-mono text-[#848E9C] shrink-0">
                          {new Date(mail.timestamp).toLocaleTimeString('tr-TR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <div
                        className={`text-xs truncate ${
                          mail.read ? 'text-[#EAECEF] font-medium' : 'text-white font-bold'
                        }`}
                      >
                        {mail.subject}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right: Email Reader */}
          <div className="lg:col-span-7 bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 min-h-[380px] flex flex-col justify-between">
            {selectedEmail ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3 border-b border-[#2B3139] pb-4">
                  <div>
                    <div className="text-xs font-bold text-[#FCD535]">
                      {selectedEmail.senderName} · {selectedEmail.senderRole}
                    </div>
                    <h3 className="font-display font-bold text-lg text-white mt-1">
                      {selectedEmail.subject}
                    </h3>
                    <div className="text-[11px] font-mono text-[#848E9C] mt-0.5">
                      {new Date(selectedEmail.timestamp).toLocaleString('tr-TR')}
                    </div>
                  </div>
                  <button
                    onClick={() => deleteEmail(selectedEmail.id)}
                    className="p-2 rounded-lg bg-[#0B0E11] border border-[#2B3139] hover:border-[#F6465D] text-[#848E9C] hover:text-[#F6465D] cursor-pointer"
                    title="E-postayı Sil"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {selectedEmail.metrics && selectedEmail.metrics.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {selectedEmail.metrics.map((met, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139] font-mono tabular-nums"
                      >
                        <div className="text-[10px] font-sans text-[#848E9C]">{met.label}</div>
                        <div
                          className={`text-xs font-bold mt-0.5 ${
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

                <pre className="whitespace-pre-wrap font-sans text-sm text-[#EAECEF] leading-relaxed bg-[#0B0E11] border border-[#2B3139] rounded-xl p-4">
                  {selectedEmail.body}
                </pre>
              </div>
            ) : (
              <div className="my-auto text-center text-xs text-[#848E9C]">
                Okumak için soldan bir e-posta seç.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
