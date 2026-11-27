import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  BellRing,
  Briefcase,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  Coins,
  Cpu,
  Edit3,
  FileSpreadsheet,
  Gavel,
  Landmark,
  Layers,
  PieChart,
  Rocket,
  Scale,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import {
  HOLDING_DEPARTMENTS,
  getDepartmentUpgradeCost,
  getHoldingGrade,
} from '../data/holdingBanking';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { OFFICE_TIERS } from '../data/tycoon';
import { GameEngine } from '../hooks/useGameEngine';
import { HoldingDeptId, HoldingSubTab } from '../types';
import { formatMoney } from '../utils/formatters';
import { BankingVaultView } from './BankingVaultView';
import { EmpireView } from './EmpireView';
import { HoldingBoardroomMissionsView } from './HoldingBoardroomMissionsView';
import { HoldingIpoView } from './HoldingIpoView';
import { HoldingOperationsView } from './HoldingOperationsView';
import { CreditScoreGauge, HoldingCrest } from './RankEmblem';
import { VisualBannerItem, VisualBannerNav } from './VisualBannerNav';

interface HoldingHubViewProps {
  engine: GameEngine;
  initialSubTab?: HoldingSubTab;
}

const DEPT_ICONS: Record<HoldingDeptId, React.ComponentType<{ className?: string }>> = {
  treasury: Landmark,
  rd: Cpu,
  energy: Zap,
  pr: Sparkles,
};

type BoardDirective = 'growth' | 'balanced' | 'defensive';

const BOARD_DIRECTIVES: {
  id: BoardDirective;
  title: string;
  tag: string;
  accent: string;
  desc: string;
  focus: string;
  targetDebtRatio: string;
}[] = [
  {
    id: 'growth',
    title: 'Agresif Büyüme',
    tag: 'Yüksek Kaldıraç & M&A',
    accent: '#FCD535',
    desc: 'Kurumsal banka kredisiyle yeni iştirak şirketleri, mining tesisleri ve hızlı genişleme odağı.',
    focus: 'Önerilen Adım: Banka kredisi ile yüksek getirili sanayi şirketi veya ASIC rig yatırımı yap.',
    targetDebtRatio: '< %45 Borç/Varlık',
  },
  {
    id: 'balanced',
    title: 'Dengeli Kurumsal',
    tag: 'Optimal Nakit & Departman',
    accent: '#0ECB81',
    desc: 'Pasif şirket gelirlerini departman yatırımları ve vadeli mevduat kasalarıyla dengeler.',
    focus: 'Önerilen Adım: Hazine ve Enerji departmanlarını yükselterek kalıcı gider indirimi sağla.',
    targetDebtRatio: '< %25 Borç/Varlık',
  },
  {
    id: 'defensive',
    title: 'Nakit Koruması',
    tag: 'Sıfır Borç & AAA Kredi',
    accent: '#38BDF8',
    desc: 'Kredi borçlarını erken kapatır, kredi notunu 999 puana taşır ve likit nakit rezervini korur.',
    focus: 'Önerilen Adım: Açık kredileri kapat ve likit fonu TL/Altın vadeli kasalarında değerlendir.',
    targetDebtRatio: '< %10 Borç/Varlık',
  },
];

interface HoldingBoardDilemma {
  id: string;
  tag: string;
  title: string;
  scenario: string;
  options: {
    label: string;
    cashDeltaTry: number;
    xpDelta: number;
    creditDelta: number;
    won: boolean;
    outcomeNote: string;
  }[];
}

const HOLDING_BOARD_DILEMMAS: HoldingBoardDilemma[] = [
  {
    id: 'hold_dilemma_ma_fintech',
    tag: 'SATIN ALMA (M&A)',
    title: 'Butik Ödeme Kuruluşu Satın Alma Teklifi',
    scenario:
      'Hızla büyüyen bir yerel ödeme finteki holding bünyesine katılmak istiyor. Sermaye enjeksiyonuyla yüksek sinerji geliri veya stratejik ortaklık seçebilirsin.',
    options: [
      {
        label: 'Tam Satın Alma & Entegrasyon (+420K ₺ Net Kâr)',
        cashDeltaTry: 420_000,
        xpDelta: 320,
        creditDelta: 14,
        won: true,
        outcomeNote: 'Fintek entegrasyonu tamamlandı, işlem hacmi gelirleri holdinge aktı.',
      },
      {
        label: 'Azınlık Stratejik Ortaklık (+180K ₺ Temettü)',
        cashDeltaTry: 180_000,
        xpDelta: 180,
        creditDelta: 8,
        won: true,
        outcomeNote: 'Düşük riskli stratejik ortaklık ile kredi notu ve nakit akışı güçlendi.',
      },
    ],
  },
  {
    id: 'hold_dilemma_green_tax',
    tag: 'VERGİ & TEŞVİK',
    title: 'Yeşil Enerji & Ar-Ge Vergi Muafiyeti',
    scenario:
      'Sanayi Bakanlığı yenilenebilir enerji yatırımı yapan holdinglere kurumlar vergisi indirimi ve nakit Ar-Ge hibesi sunuyor.',
    options: [
      {
        label: 'Tam Teşvik Başvurusu (+310K ₺ Hibe +16 Kredi)',
        cashDeltaTry: 310_000,
        xpDelta: 260,
        creditDelta: 16,
        won: true,
        outcomeNote: 'Yeşil Dönüşüm Teşviki onaylandı, holding bilançosu güçlendi.',
      },
      {
        label: 'Hızlı Nakit İade Seçeneği (+210K ₺ Nakit)',
        cashDeltaTry: 210_000,
        xpDelta: 150,
        creditDelta: 6,
        won: true,
        outcomeNote: 'Hızlı nakit iadesi kasaya aktarıldı.',
      },
    ],
  },
  {
    id: 'hold_dilemma_export_tender',
    tag: 'KÜRESEL İHALE',
    title: 'Avrupa Lojistik & Tedarik İhalesi',
    scenario:
      'Holding iştirakleri için yüksek marjlı bir Avrupa ihracat konsorsiyumuna liderlik teklifi geldi.',
    options: [
      {
        label: 'Konsorsiyum Liderliği (+580K ₺ İhale Primi)',
        cashDeltaTry: 580_000,
        xpDelta: 420,
        creditDelta: 18,
        won: true,
        outcomeNote: 'Avrupa ihracat ihalesi başarıyla kazanıldı ve kurumsal prestij sıçradı.',
      },
      {
        label: 'Alt Yüklenici Garantili Pay (+240K ₺ Sabit Gelir)',
        cashDeltaTry: 240_000,
        xpDelta: 200,
        creditDelta: 9,
        won: true,
        outcomeNote: 'Risksiz ihracat geliri kasaya işlendi.',
      },
    ],
  },
  {
    id: 'hold_dilemma_rating_audit',
    tag: 'DERECELENDİRME',
    title: 'Bağımsız Kurumsal Yönetim & AAA Denetimi',
    scenario:
      'Uluslararası kredi derecelendirme kuruluşu holding bilançonu şeffaflık testinden geçirerek kredi notunu yükseltme fırsatı sunuyor.',
    options: [
      {
        label: 'Tam Şeffaflık Denetimi (+28 Kredi Puanı +350 XP)',
        cashDeltaTry: 125_000,
        xpDelta: 350,
        creditDelta: 28,
        won: true,
        outcomeNote: 'Holding şeffaflık raporu tam not aldı; banka kredi limitleri yükseldi.',
      },
      {
        label: 'Yatırımcı İlişkileri Roadshow (+290K ₺ Fon Girişi)',
        cashDeltaTry: 290_000,
        xpDelta: 220,
        creditDelta: 12,
        won: true,
        outcomeNote: 'Kurumsal fon yöneticilerinden ek sermaye girişi sağlandı.',
      },
    ],
  },
];

export const HoldingHubView: React.FC<HoldingHubViewProps> = ({
  engine,
  initialSubTab = 'overview',
}) => {
  const {
    state,
    netWorthTry,
    empireValueTry,
    totalLoanDebtTry,
    maxLoanLimitTry,
    unreadEmailsCount,
    earningsBreakdown,
    currentOffice,
    ipoMetrics,
    updateHoldingName,
    upgradeHoldingDepartment,
    requestBalanceSheetEmail,
    resolveCeoEvent,
  } = engine;

  const { t } = useAppSettings();
  const [subTab, setSubTab] = useState<HoldingSubTab>(initialSubTab);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(state.holdingName);
  const [directive, setDirective] = useState<BoardDirective>('balanced');
  const [reportSent, setReportSent] = useState(false);
  const [dividendClaimedDay, setDividendClaimedDay] = useState<number>(0);

  const readyCorporateMissions = (state.corporateMissions ?? []).filter(
    (m) => m.status === 'ready'
  ).length;

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    setNameDraft(state.holdingName);
  }, [state.holdingName]);

  const gradeInfo = getHoldingGrade(netWorthTry, empireValueTry, state.employees.length);
  const ownedCompaniesCount = Object.values(state.ownedCompanies).reduce((s, n) => s + n, 0);
  const totalRigsCount = Object.values(state.ownedMiningRigs).reduce((s, n) => s + n, 0);
  const availableCredit = Math.max(0, maxLoanLimitTry - totalLoanDebtTry);
  const totalDeptLevels = Object.values(state.holdingDepartments ?? {}).reduce((a, b) => a + b, 0);
  const nextOffice = OFFICE_TIERS.find((o) => o.level === state.officeLevel + 1);

  const debtToAssetPct =
    netWorthTry + totalLoanDebtTry > 0
      ? Math.round((totalLoanDebtTry / (netWorthTry + totalLoanDebtTry)) * 100)
      : 0;
  const liquidityRatio =
    earningsBreakdown.dailyTotalExpenseTry > 0
      ? Math.min(99, state.cashTry / earningsBreakdown.dailyTotalExpenseTry)
      : 99;
  const profitMarginPct =
    earningsBreakdown.dailyTotalRevenueTry > 0
      ? Math.round(
          (earningsBreakdown.dailyNetCashflowTry / earningsBreakdown.dailyTotalRevenueTry) * 100
        )
      : 0;

  // Revenue breakdown slices for SVG Donut Chart
  const revenueSlices = useMemo(() => {
    const raw = [
      { label: 'İştirak Şirketler', value: Math.max(0, earningsBreakdown.companiesDailyTry), color: '#FCD535' },
      { label: 'Mining Çiftliği', value: Math.max(0, earningsBreakdown.miningDailyNetTry), color: '#0ECB81' },
      { label: 'Broker Ekibi', value: Math.max(0, earningsBreakdown.employeesLastDailyPnlTry), color: '#38BDF8' },
      { label: 'Danışmanlık', value: Math.max(0, earningsBreakdown.consultingDailyTry), color: '#A78BFA' },
      { label: 'Mevduat & Staking', value: Math.max(0, earningsBreakdown.vaultDailyYieldTry), color: '#F97316' },
      { label: 'Projeler & Lüks', value: Math.max(0, earningsBreakdown.luxuryAndClubsDailyTry + earningsBreakdown.projectsDailyTry), color: '#EC4899' },
    ];
    const total = raw.reduce((s, r) => s + r.value, 0);
    let acc = 0;
    return {
      total,
      items: raw.map((r) => {
        const pct = total > 0 ? (r.value / total) * 100 : 0;
        const start = acc;
        acc += pct;
        return { ...r, pct, start };
      }),
    };
  }, [earningsBreakdown]);

  // Holding Corporate Milestones
  const milestones = useMemo(
    () => [
      {
        id: 'ms_company',
        title: 'İlk Sanayi / Teknoloji İştiraki',
        current: ownedCompaniesCount,
        target: 1,
        actionLabel: 'Şirket Al',
        go: () => setSubTab('companies'),
      },
      {
        id: 'ms_team',
        title: '3 Kişilik Kurumsal Broker Ekibi',
        current: state.employees.length,
        target: 3,
        actionLabel: 'İşe Al',
        go: () => setSubTab('operations'),
      },
      {
        id: 'ms_dept',
        title: '8 Seviye Departman Altyapısı',
        current: totalDeptLevels,
        target: 8,
        actionLabel: 'Departmanlar',
        go: () => setSubTab('overview'),
      },
      {
        id: 'ms_credit',
        title: 'AAA Kredi Notu (900+ Puan)',
        current: state.creditScore,
        target: 900,
        actionLabel: 'Banka',
        go: () => setSubTab('banking'),
      },
      {
        id: 'ms_office',
        title: 'Portföy Yönetim Merkezi (Sv.4+)',
        current: state.officeLevel,
        target: 4,
        actionLabel: 'Ofis Yükselt',
        go: () => setSubTab('companies'),
      },
      {
        id: 'ms_valuation',
        title: '50M ₺ Holding Varlık Değeri',
        current: Math.round(empireValueTry),
        target: 50_000_000,
        actionLabel: 'Büyüt',
        go: () => setSubTab('companies'),
      },
    ],
    [ownedCompaniesCount, state.employees.length, totalDeptLevels, state.creditScore, state.officeLevel, empireValueTry]
  );

  const activeDirectiveObj =
    BOARD_DIRECTIVES.find((d) => d.id === directive) ?? BOARD_DIRECTIVES[1];

  const saveName = () => {
    if (nameDraft.trim()) updateHoldingName(nameDraft);
    setEditingName(false);
  };

  const handleRequestReport = () => {
    requestBalanceSheetEmail();
    setReportSent(true);
    setTimeout(() => setReportSent(false), 2500);
  };

  return (
    <div className="space-y-5 animate-page-enter">
      {/* Executive Holding Boardroom Command Center */}
      <div className="media-hero-dark relative rounded-2xl overflow-hidden border border-slate-800/80 shadow-xl bg-[#0B0F17]">
        <img
          src={APP_IMAGES.holdingTower}
          alt={t('Holding Yönetim Paneli', 'Corporate Holding Command Center')}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-22"
        />
        <div className="hero-scrim absolute inset-0 bg-gradient-to-br from-[#090D16]/96 via-[#0D1320]/92 to-[#131C2E]/84" />

        <div className="relative z-10 p-5 sm:p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="hidden sm:block pt-0.5 shrink-0">
                <HoldingCrest officeLevel={state.officeLevel} />
              </div>
              <div className="space-y-1.5 min-w-0">
                <div className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#FCD535] flex flex-wrap items-center gap-2">
                  <span>{t('HOLDİNG YÖNETİM KURULU', 'CORPORATE HOLDING BOARDROOM')}</span>
                  <span className="text-slate-600">·</span>
                  <span style={{ color: gradeInfo.badgeColor }}>{gradeInfo.grade}</span>
                  <span className="text-slate-600">·</span>
                  <span className="text-slate-200">{currentOffice.name}</span>
                  <span className="text-slate-600">·</span>
                  <span className="text-[#0ECB81] font-mono tabular-nums">
                    {t('Kredi Notu', 'Credit')} {state.creditScore}
                  </span>
                </div>

                {editingName ? (
                  <div className="flex items-center gap-2 max-w-md">
                    <input
                      type="text"
                      value={nameDraft}
                      maxLength={42}
                      onChange={(e) => setNameDraft(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && saveName()}
                      className="flex-1 bg-[#0B0E11] border border-[#FCD535] rounded-xl px-3 py-1.5 font-display font-bold text-lg text-white focus:outline-none"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={saveName}
                      className="px-3 py-2 rounded-xl gold-gradient text-[#0B0E11] font-bold text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      {t('Kaydet', 'Save')}
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2.5">
                    <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight truncate">
                      {state.holdingName}
                    </h1>
                    <button
                      type="button"
                      onClick={() => setEditingName(true)}
                      className="p-1.5 rounded-lg bg-white/8 border border-white/15 hover:border-[#FCD535] text-slate-300 hover:text-[#FCD535] transition-colors cursor-pointer shrink-0"
                      title={t('Holding Unvanını Düzenle', 'Rename Holding')}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <p className="text-xs text-slate-300 max-w-2xl">
                  {t(
                    'İştirak şirketleri, kurumsal broker kadrosu, oto-İK prim & performans sistemi, yönetim kurulu toplantıları, departman Ar-Ge’si ve BIST halka arz operasyonları tek merkezde.',
                    'Manage subsidiaries, corporate broker teams, auto-HR payroll & bonuses, boardroom meetings, R&D departments, bank credit lines, and your BIST IPO from one executive cockpit.'
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleRequestReport}
                className="bg-white/8 border border-white/15 hover:border-[#38BDF8] text-white font-semibold text-xs px-3.5 py-2.5 rounded-xl flex items-center gap-2 cursor-pointer transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#38BDF8]" />
                {reportSent
                  ? t('Bilanço Gönderildi ✓', 'Report Sent ✓')
                  : t('Bilanço İste', 'Balance Sheet')}
              </button>
              <button
                type="button"
                onClick={() => setSubTab('ipo')}
                className="bg-white/8 border border-[#FCD535]/45 hover:border-[#FCD535] text-[#FCD535] font-bold text-xs px-3.5 py-2.5 rounded-xl flex items-center gap-2 cursor-pointer transition-colors"
              >
                <BellRing className="w-4 h-4" />
                {state.ipo.status === 'listed'
                  ? `BIST: ${state.ipo.ticker} · ${state.ipo.currentPriceTry.toFixed(2)} ₺`
                  : `${t('Halka Arz', 'IPO Readiness')} (%${ipoMetrics.readinessPct})`}
              </button>
              <button
                type="button"
                onClick={() => setSubTab('banking')}
                className="gold-gradient text-[#0B0E11] font-extrabold text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 cursor-pointer shadow-md hover:brightness-105"
              >
                <Landmark className="w-4 h-4" />
                {t('Kurumsal Banka', 'Corporate Bank')}
              </button>
            </div>
          </div>

          {/* Executive Financial Health & Cashflow Waterfall Bar */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 rounded-xl bg-black/35 border border-white/10 p-3.5">
            <div className="lg:col-span-6 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-300">
                  {t('Günlük Gelir / Gider Nakit Dengesi', 'Daily Revenue vs Expense Cashflow')}
                </span>
                <span className="font-mono font-bold text-[#0ECB81] tabular-nums">
                  {t('Kâr Marjı', 'Margin')}: %{profitMarginPct}
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden flex">
                <div
                  className="h-full bg-gradient-to-r from-[#0ECB81] to-emerald-400 transition-all duration-500"
                  style={{
                    width: `${
                      earningsBreakdown.dailyTotalRevenueTry + earningsBreakdown.dailyTotalExpenseTry > 0
                        ? Math.round(
                            (earningsBreakdown.dailyTotalRevenueTry /
                              (earningsBreakdown.dailyTotalRevenueTry +
                                earningsBreakdown.dailyTotalExpenseTry)) *
                              100
                          )
                        : 100
                    }%`,
                  }}
                />
                <div
                  className="h-full bg-[#F6465D]/85 transition-all duration-500"
                  style={{
                    width: `${
                      earningsBreakdown.dailyTotalRevenueTry + earningsBreakdown.dailyTotalExpenseTry > 0
                        ? Math.round(
                            (earningsBreakdown.dailyTotalExpenseTry /
                              (earningsBreakdown.dailyTotalRevenueTry +
                                earningsBreakdown.dailyTotalExpenseTry)) *
                              100
                          )
                        : 0
                    }%`,
                  }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                <span className="text-[#0ECB81]">
                  {t('Gelir', 'Rev')}: +
                  {formatMoney(earningsBreakdown.dailyTotalRevenueTry, state.currency, state.usdTryRate, true)}
                </span>
                <span className="text-[#F6465D]">
                  {t('Gider', 'Exp')}: -
                  {formatMoney(earningsBreakdown.dailyTotalExpenseTry, state.currency, state.usdTryRate, true)}
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-3 gap-2 font-mono tabular-nums">
              <div className="rounded-lg bg-white/[0.04] border border-white/10 px-3 py-2">
                <div className="font-sans text-[10px] text-slate-400">
                  {t('Borç / Varlık', 'Debt / Asset')}
                </div>
                <div
                  className={`text-sm font-extrabold mt-0.5 ${
                    debtToAssetPct > 45 ? 'text-[#F6465D]' : debtToAssetPct > 20 ? 'text-[#FCD535]' : 'text-[#0ECB81]'
                  }`}
                >
                  %{debtToAssetPct}
                </div>
              </div>
              <div className="rounded-lg bg-white/[0.04] border border-white/10 px-3 py-2">
                <div className="font-sans text-[10px] text-slate-400">
                  {t('Likidite Gücü', 'Cash Runway')}
                </div>
                <div className="text-sm font-extrabold text-[#38BDF8] mt-0.5">
                  {liquidityRatio >= 99 ? '99+' : liquidityRatio.toFixed(1)} {t('Gün', 'd')}
                </div>
              </div>
              <div className="rounded-lg bg-white/[0.04] border border-white/10 px-3 py-2">
                <div className="font-sans text-[10px] text-slate-400">
                  {t('Holding Notu', 'Rating')}
                </div>
                <div className="text-sm font-extrabold mt-0.5" style={{ color: gradeInfo.badgeColor }}>
                  {gradeInfo.grade}
                </div>
              </div>
            </div>
          </div>

          {/* Holding Executive Hairline KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 pt-3 border-t border-white/10 font-mono tabular-nums">
            <div>
              <div className="font-sans text-[11px] text-slate-400">
                {t('Holding Varlık Değeri', 'Holding Valuation')}
              </div>
              <div className="text-base sm:text-lg font-extrabold text-white mt-0.5">
                {formatMoney(empireValueTry, state.currency, state.usdTryRate, true)}
              </div>
            </div>
            <div>
              <div className="font-sans text-[11px] text-slate-400">
                {t('Günlük Net Nakit Akışı', 'Daily Net Cashflow')}
              </div>
              <div
                className={`text-base sm:text-lg font-extrabold mt-0.5 ${
                  earningsBreakdown.dailyNetCashflowTry >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                }`}
              >
                {earningsBreakdown.dailyNetCashflowTry >= 0 ? '+' : ''}
                {formatMoney(
                  earningsBreakdown.dailyNetCashflowTry,
                  state.currency,
                  state.usdTryRate,
                  true
                )}
                /{t('gün', 'd')}
              </div>
            </div>
            <div>
              <div className="font-sans text-[11px] text-slate-400">
                {t('İştirak & Tesis', 'Subsidiaries & Rigs')}
              </div>
              <div className="text-base sm:text-lg font-extrabold text-[#FCD535] mt-0.5">
                {ownedCompaniesCount} {t('Şirket', 'Firms')} · {totalRigsCount} Rig
              </div>
            </div>
            <div>
              <div className="font-sans text-[11px] text-slate-400">
                {t('Aktif Ekip & Departman', 'Team & Departments')}
              </div>
              <div className="text-base sm:text-lg font-extrabold text-[#38BDF8] mt-0.5">
                {state.employees.length} {t('Ekip', 'Staff')} · {t('Sv.', 'Lv.')}{totalDeptLevels}/20
              </div>
            </div>
            <div className="col-span-2 lg:col-span-1">
              <div className="font-sans text-[11px] text-slate-400">
                {t('Kredi Borcu / Boş Limit', 'Debt / Available Credit')}
              </div>
              <div className="text-base sm:text-lg font-extrabold text-white mt-0.5 flex items-baseline gap-1.5 flex-wrap">
                <span className={totalLoanDebtTry > 0 ? 'text-[#F6465D]' : 'text-[#0ECB81]'}>
                  {formatMoney(totalLoanDebtTry, state.currency, state.usdTryRate, true)}
                </span>
                <span className="text-[11px] text-slate-400 font-normal">
                  / {formatMoney(availableCredit, state.currency, state.usdTryRate, true)}
                </span>
              </div>
            </div>
          </div>

          {/* Visual Card-Banner-Button Holding Navigation Deck */}
          <div className="pt-1">
            <VisualBannerNav<HoldingSubTab>
              activeId={subTab}
              onSelect={setSubTab}
              columnsClass="grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"
              items={
                [
                  {
                    id: 'overview',
                    titleTr: 'Yönetim Kurulu',
                    titleEn: 'Boardroom',
                    subtitleTr: 'Bilanço & Departmanlar',
                    subtitleEn: 'Balance Sheet & Depts',
                    badge: `Sv.${totalDeptLevels}/20`,
                    image: APP_IMAGES.holdingTower,
                    icon: Layers,
                  },
                  {
                    id: 'meetings',
                    titleTr: 'Toplantı & 120 Görev',
                    titleEn: 'Meetings & Missions',
                    subtitleTr: 'Zirve & Ekip Görevleri',
                    subtitleEn: 'Summits & Team Ops',
                    badge:
                      readyCorporateMissions > 0
                        ? `${readyCorporateMissions} ${t('HAZIR', 'READY')}`
                        : '120+ Ops',
                    image: APP_IMAGES.holdingBoardroom,
                    icon: CalendarClock,
                  },
                  {
                    id: 'operations',
                    titleTr: 'Ekip & Oto-İK',
                    titleEn: 'Team & Auto-HR',
                    subtitleTr: 'Kadro, Prim & Mining',
                    subtitleEn: 'Staff, Auto-HR & Mining',
                    badge:
                      unreadEmailsCount > 0
                        ? `${unreadEmailsCount} Mail`
                        : `${state.employees.length} ${t('Ekip', 'Staff')}`,
                    image: APP_IMAGES.quantDesk,
                    icon: Briefcase,
                  },
                  {
                    id: 'ipo',
                    titleTr:
                      state.ipo.status === 'listed'
                        ? `BIST: ${state.ipo.ticker}`
                        : 'Halka Arz (IPO)',
                    titleEn:
                      state.ipo.status === 'listed'
                        ? `BIST: ${state.ipo.ticker}`
                        : 'IPO Launchpad',
                    subtitleTr:
                      state.ipo.status === 'listed'
                        ? `${state.ipo.currentPriceTry.toFixed(2)} ₺`
                        : 'BIST Gong Töreni',
                    subtitleEn:
                      state.ipo.status === 'listed'
                        ? `${state.ipo.currentPriceTry.toFixed(2)} ₺`
                        : 'Stock Exchange Listing',
                    badge:
                      state.ipo.status === 'listed'
                        ? `${ipoMetrics.performanceSinceIpoPct >= 0 ? '+' : ''}%${ipoMetrics.performanceSinceIpoPct.toFixed(1)}`
                        : `%${ipoMetrics.readinessPct}`,
                    image: APP_IMAGES.ipoGong,
                    icon: BellRing,
                  },
                  {
                    id: 'banking',
                    titleTr: 'Banka & Kredi',
                    titleEn: 'Banking & Credit',
                    subtitleTr: '4 Banka · Vadeli Kasa',
                    subtitleEn: 'Corporate Loans & Vaults',
                    badge:
                      state.activeLoans.length > 0
                        ? `${state.activeLoans.length} ${t('Kredi', 'Loans')}`
                        : `${state.creditScore} Pts`,
                    image: APP_IMAGES.bankVault,
                    icon: Landmark,
                  },
                  {
                    id: 'companies',
                    titleTr: 'Şirket & Merkez',
                    titleEn: 'Subsidiaries & HQ',
                    subtitleTr: 'İştirakler & Ofisler',
                    subtitleEn: 'Companies & HQ Tier',
                    badge: `${ownedCompaniesCount} ${t('Şirket', 'Firms')}`,
                    image: APP_IMAGES.industryComplex,
                    icon: Building2,
                  },
                ] satisfies VisualBannerItem<HoldingSubTab>[]
              }
            />
          </div>
        </div>
      </div>

      {/* TAB 1: HOLDING BOARDROOM — GAMIFIED IPO/SYNERGY, BOARDROOM DILEMMAS, DIRECTIVES, P&L & DEPARTMENTS */}
      {subTab === 'overview' && (
        <div className="space-y-5">
          {/* Gamified Holding Command Row: IPO Readiness + Synergy Dividend + Corporate Boardroom Dilemmas */}
          {(() => {
            const ipoTargetTry = 100_000_000;
            const ipoProgressPct = Math.min(100, Math.round((netWorthTry / ipoTargetTry) * 100));
            const synergyScore = Math.min(
              100,
              Math.round(
                ownedCompaniesCount * 6 +
                  totalDeptLevels * 2.5 +
                  state.officeLevel * 7 +
                  state.employees.length * 4
              )
            );
            const dailyDividendBonusTry = Math.max(
              75_000,
              Math.round(
                (empireValueTry * 0.008 + Math.max(0, earningsBreakdown.dailyNetCashflowTry) * 0.35) *
                  (1 + synergyScore / 100)
              )
            );
            const canClaimDividend = dividendClaimedDay < state.day;
            const openDilemmas = HOLDING_BOARD_DILEMMAS.filter(
              (d) => !state.resolvedEventIds.includes(d.id)
            );
            const activeDilemma = openDilemmas[0] ?? null;

            return (
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
                {/* Left 6 Cols: Holding IPO Readiness, Synergy Score & Active Dividend Harvest */}
                <div className="xl:col-span-6 bg-[#181A20] border border-[#FCD535]/35 rounded-2xl p-5 flex flex-col justify-between gap-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-bold text-[#FCD535] uppercase tracking-wider flex items-center gap-1.5">
                        <Rocket className="w-3.5 h-3.5" />
                        Halka Arz (IPO) & Holding Sinerji Motoru
                      </div>
                      <h2 className="font-display font-bold text-base sm:text-lg text-white mt-0.5">
                        BIST Yıldız Pazar Halka Arz Hazırlığı
                      </h2>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-[#0ECB81]/15 border border-[#0ECB81]/40 font-mono text-xs font-bold text-[#0ECB81] tabular-nums">
                      Sinerji: %{synergyScore}
                    </span>
                  </div>

                  {/* IPO Valuation Progress */}
                  <div className="p-3.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                      <span className="font-sans text-[#B7BDC6] font-semibold">
                        Halka Arz Değerleme Eşiği (100M ₺)
                      </span>
                      <span className="font-bold text-[#FCD535]">%{ipoProgressPct}</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#181A20] overflow-hidden border border-[#2B3139]">
                      <div
                        className="h-full gold-gradient rounded-full transition-all duration-300"
                        style={{ width: `${Math.max(4, ipoProgressPct)}%` }}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] font-mono tabular-nums text-[#848E9C]">
                      <span>İştirak: {ownedCompaniesCount}</span>
                      <span>Departman: {totalDeptLevels}/20</span>
                      <span>Kredi: {state.creditScore}</span>
                    </div>
                  </div>

                  {/* Active Daily Holding Dividend / Synergy Bonus Collector */}
                  <div className="p-3.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Coins className="w-4 h-4 text-[#FCD535]" />
                        Gün {state.day} Holding Temettü & Sinerji Primi
                      </div>
                      <div className="text-[11px] text-[#848E9C]">
                        Sinerji çarpanı (%{synergyScore}) ile hesaplanan günlük yönetim kurulu primi:
                        <strong className="ml-1 font-mono text-[#0ECB81] tabular-nums">
                          +{formatMoney(dailyDividendBonusTry, state.currency, state.usdTryRate, true)}
                        </strong>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!canClaimDividend}
                      onClick={() => {
                        setDividendClaimedDay(state.day);
                        resolveCeoEvent({
                          eventId: `hold_div_day_${state.day}`,
                          choiceLabel: 'Temettü Tahsilatı',
                          cashDeltaTry: dailyDividendBonusTry,
                          xpDelta: 120 + synergyScore,
                          creditDelta: 4,
                          won: true,
                          note: `Gün ${state.day} Holding temettü ve sinerji primi kasaya aktarıldı`,
                        });
                      }}
                      className={`px-4 py-2.5 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
                        canClaimDividend
                          ? 'gold-gradient text-[#0B0E11]'
                          : 'bg-[#1E2329] text-[#848E9C] cursor-not-allowed'
                      }`}
                    >
                      <Award className="w-4 h-4" />
                      {canClaimDividend ? 'Temettü Tahsil Et' : `Gün ${state.day} Tahsil Edildi ✓`}
                    </button>
                  </div>
                </div>

                {/* Right 6 Cols: Interactive Corporate Boardroom Decision & M&A Desk */}
                <div className="xl:col-span-6 bg-[#181A20] border border-[#38BDF8]/35 rounded-2xl p-5 flex flex-col justify-between gap-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-bold text-[#38BDF8] uppercase tracking-wider flex items-center gap-1.5">
                        <Gavel className="w-3.5 h-3.5" />
                        Yönetim Kurulu Karar Masası (M&A & Teşvik)
                      </div>
                      <h2 className="font-display font-bold text-base sm:text-lg text-white mt-0.5">
                        {activeDilemma
                          ? activeDilemma.title
                          : 'Tüm Stratejik Dosyalar Onaylandı ✓'}
                      </h2>
                    </div>
                    <span className="px-2 py-1 rounded-lg bg-[#0B0E11] border border-[#2B3139] font-mono text-[11px] font-bold text-[#FCD535] tabular-nums shrink-0">
                      {HOLDING_BOARD_DILEMMAS.length - openDilemmas.length}/
                      {HOLDING_BOARD_DILEMMAS.length} Dosya
                    </span>
                  </div>

                  {activeDilemma ? (
                    <>
                      <div className="p-3.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] space-y-1.5">
                        <span className="inline-block px-2 py-0.5 rounded bg-[#38BDF8]/15 text-[#38BDF8] text-[10px] font-bold">
                          {activeDilemma.tag}
                        </span>
                        <p className="text-xs text-[#EAECEF] leading-relaxed">
                          {activeDilemma.scenario}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {activeDilemma.options.map((opt) => (
                          <button
                            key={opt.label}
                            type="button"
                            onClick={() =>
                              resolveCeoEvent({
                                eventId: activeDilemma.id,
                                choiceLabel: opt.label,
                                cashDeltaTry: opt.cashDeltaTry,
                                xpDelta: opt.xpDelta,
                                creditDelta: opt.creditDelta,
                                won: opt.won,
                                note: opt.outcomeNote,
                              })
                            }
                            className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139] hover:border-[#FCD535] hover:bg-[#1E2329] text-left transition-all cursor-pointer space-y-1"
                          >
                            <div className="text-xs font-bold text-white leading-snug">
                              {opt.label}
                            </div>
                            <div className="text-[10px] font-mono text-[#0ECB81] tabular-nums">
                              +{opt.xpDelta} XP · +{opt.creditDelta} Kredi Notu
                            </div>
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="p-4 rounded-xl bg-[#0B0E11] border border-[#0ECB81]/40 space-y-2">
                      <div className="text-xs font-bold text-[#0ECB81] flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        Yönetim Kurulu Ajandası Tamamlandı
                      </div>
                      <p className="text-xs text-[#B7BDC6] leading-relaxed">
                        Holdingin tüm stratejik M&A, yeşil enerji teşviki, ihracat ihalesi ve AAA
                        denetim dosyaları onaylandı. Departmanları yükselterek ve yeni iştirakler
                        kurarak halka arz değerlemeni büyütmeye devam et.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* Row 1: Boardroom Directives + Financial Health Ratios */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
            {/* Left 7 Cols: Executive Boardroom Strategy Selector */}
            <div className="xl:col-span-7 bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
                    <Scale className="w-4 h-4 text-[#FCD535]" />
                    Yönetim Kurulu Strateji Direktifi
                  </h2>
                  <p className="text-xs text-[#848E9C]">
                    Holdinginin sermaye tahsis politikasını belirle ve bilanço sağlığını izle
                  </p>
                </div>
                <span className="text-[11px] font-mono text-[#0ECB81] bg-[#0ECB81]/10 border border-[#0ECB81]/30 px-2.5 py-1 rounded-lg">
                  Aktif Politika: {activeDirectiveObj.title}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {BOARD_DIRECTIVES.map((pol) => {
                  const selected = directive === pol.id;
                  return (
                    <button
                      key={pol.id}
                      type="button"
                      onClick={() => setDirective(pol.id)}
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer space-y-1.5 ${
                        selected
                          ? 'bg-[#0B0E11] border-[#FCD535] shadow-md'
                          : 'bg-[#0B0E11]/60 border-[#2B3139] hover:border-[#474D57]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-extrabold text-white">{pol.title}</span>
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: pol.accent }}
                        />
                      </div>
                      <div className="text-[10px] font-semibold" style={{ color: pol.accent }}>
                        {pol.tag}
                      </div>
                      <p className="text-[11px] text-[#848E9C] leading-snug">{pol.desc}</p>
                      <div className="text-[10px] font-mono text-[#B7BDC6] pt-1 border-t border-[#2B3139]/60">
                        Hedef: {pol.targetDebtRatio}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="p-3.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <span className="text-[#EAECEF] leading-relaxed">{activeDirectiveObj.focus}</span>
                {nextOffice && (
                  <button
                    type="button"
                    onClick={() => setSubTab('companies')}
                    className="shrink-0 px-3 py-1.5 rounded-lg bg-[#1E2329] border border-[#FCD535]/40 text-[#FCD535] font-bold text-[11px] hover:bg-[#2B3139] cursor-pointer"
                  >
                    Sonraki Merkez: {nextOffice.name}
                  </button>
                )}
              </div>
            </div>

            {/* Right 5 Cols: SVG Daily Revenue Donut Chart + Treasury Health */}
            <div className="xl:col-span-5 bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                    <PieChart className="w-4 h-4 text-[#0ECB81]" />
                    Günlük Gelir Dağılımı
                  </h3>
                  <p className="text-xs text-[#848E9C]">Holding pasif & operasyonel kaynak payları</p>
                </div>
                <CreditScoreGauge
                  score={state.creditScore}
                  color={
                    state.creditScore >= 850
                      ? '#0ECB81'
                      : state.creditScore >= 700
                      ? '#FCD535'
                      : '#F6465D'
                  }
                />
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                {/* SVG Donut */}
                <div className="relative w-32 h-32 shrink-0">
                  <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                    <circle
                      cx="60"
                      cy="60"
                      r="46"
                      fill="none"
                      stroke="#2B3139"
                      strokeWidth="14"
                    />
                    {revenueSlices.total > 0 &&
                      revenueSlices.items.map((sl) => {
                        const circ = 2 * Math.PI * 46;
                        const len = (sl.pct / 100) * circ;
                        const offset = -(sl.start / 100) * circ;
                        if (len <= 0.1) return null;
                        return (
                          <circle
                            key={sl.label}
                            cx="60"
                            cy="60"
                            r="46"
                            fill="none"
                            stroke={sl.color}
                            strokeWidth="14"
                            strokeDasharray={`${len.toFixed(2)} ${circ.toFixed(2)}`}
                            strokeDashoffset={offset.toFixed(2)}
                          />
                        );
                      })}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[9px] text-[#848E9C] uppercase font-bold">Brüt/Gün</span>
                    <span className="text-[11px] font-mono font-extrabold text-white tabular-nums">
                      {formatMoney(revenueSlices.total, state.currency, state.usdTryRate, true)}
                    </span>
                  </div>
                </div>

                {/* Legend Bars */}
                <div className="flex-1 w-full space-y-1.5 text-[11px]">
                  {revenueSlices.items.map((sl) => (
                    <div key={sl.label} className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-[#B7BDC6] truncate">
                        <span
                          className="w-2.5 h-2.5 rounded-sm shrink-0"
                          style={{ backgroundColor: sl.color }}
                        />
                        <span className="truncate">{sl.label}</span>
                      </span>
                      <span className="font-mono font-bold text-white tabular-nums shrink-0">
                        {Math.round(sl.pct)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3 Institutional Financial Health Metrics */}
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#2B3139]/70 text-center font-mono tabular-nums">
                <div className="p-2 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
                  <div className="font-sans text-[10px] text-[#848E9C]">Borç / Varlık</div>
                  <div
                    className={`text-xs font-extrabold mt-0.5 ${
                      debtToAssetPct > 40 ? 'text-[#F6465D]' : 'text-[#0ECB81]'
                    }`}
                  >
                    %{debtToAssetPct}
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
                  <div className="font-sans text-[10px] text-[#848E9C]">Kâr Marjı</div>
                  <div
                    className={`text-xs font-extrabold mt-0.5 ${
                      profitMarginPct >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                    }`}
                  >
                    %{profitMarginPct}
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
                  <div className="font-sans text-[10px] text-[#848E9C]">Nakit Tamponu</div>
                  <div className="text-xs font-extrabold text-[#FCD535] mt-0.5">
                    {liquidityRatio >= 99 ? '99+ gün' : `${liquidityRatio.toFixed(1)} gün`}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Itemized Holding Daily P&L Ledger + Bank Financing Card */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Left 7 Cols: Itemized Holding P&L Statement */}
            <div className="xl:col-span-7 bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-[#FCD535]" />
                    Holding Günlük Gelir & Gider Bilançosu
                  </h2>
                  <p className="text-xs text-[#848E9C]">
                    Her 1 dakikalık oyun gününde kasana işlenen tüm pasif gelir, çalışan kârı ve giderler
                  </p>
                </div>
                <span
                  className={`font-mono font-extrabold text-sm tabular-nums ${
                    earningsBreakdown.dailyNetCashflowTry >= 0
                      ? 'text-[#0ECB81]'
                      : 'text-[#F6465D]'
                  }`}
                >
                  Net: {earningsBreakdown.dailyNetCashflowTry >= 0 ? '+' : ''}
                  {formatMoney(
                    earningsBreakdown.dailyNetCashflowTry,
                    state.currency,
                    state.usdTryRate,
                    true
                  )}
                  /gün
                </span>
              </div>

              <div className="divide-y divide-[#2B3139]/70 text-xs">
                {[
                  {
                    label: 'Şirket & İştirak Pasif Geliri',
                    sub: `${ownedCompaniesCount} aktif şirket seviyesi`,
                    value: earningsBreakdown.companiesDailyTry,
                    actionLabel: 'Şirket Al',
                    onAction: () => setSubTab('companies'),
                  },
                  {
                    label: 'Mining Çiftliği Net Geliri',
                    sub: `Brüt ${formatMoney(
                      earningsBreakdown.miningDailyGrossTry,
                      state.currency,
                      state.usdTryRate,
                      true
                    )} · Elektrik -${formatMoney(
                      earningsBreakdown.miningDailyPowerTry,
                      state.currency,
                      state.usdTryRate,
                      true
                    )}`,
                    value: earningsBreakdown.miningDailyNetTry,
                    actionLabel: 'Mining',
                    onAction: () => setSubTab('operations'),
                  },
                  {
                    label: 'Çalışan Trader Son Gün Kâr/Zararı',
                    sub: `${state.employees.length} çalışan · Toplam kümülatif ${
                      earningsBreakdown.employeesTotalPnlTry >= 0 ? '+' : ''
                    }${formatMoney(
                      earningsBreakdown.employeesTotalPnlTry,
                      state.currency,
                      state.usdTryRate,
                      true
                    )}`,
                    value: earningsBreakdown.employeesLastDailyPnlTry,
                    actionLabel: 'Ekip Yönet',
                    onAction: () => setSubTab('operations'),
                  },
                  {
                    label: 'Danışmanlık Portföy Yönetim Geliri',
                    sub: `${
                      state.consultingContracts.filter((c) => c.status === 'active').length
                    } aktif müşteri sözleşmesi`,
                    value: earningsBreakdown.consultingDailyTry,
                    actionLabel: 'Teklifler',
                    onAction: () => setSubTab('operations'),
                  },
                  {
                    label: 'Vadeli Mevduat & Staking Getirisi',
                    sub: `${state.vaultDeposits.length} aktif getiri kasası`,
                    value: earningsBreakdown.vaultDailyYieldTry,
                    actionLabel: 'Kasalar',
                    onAction: () => setSubTab('banking'),
                  },
                  {
                    label: 'İhale, İnşaat & Lüks Varlık Geliri',
                    sub: `${state.ownedProjects.length} proje · ${Object.values(state.ownedLuxury).reduce((s, n) => s + n, 0)} lüks varlık · Ofis Sv.${state.officeLevel}`,
                    value:
                      earningsBreakdown.luxuryAndClubsDailyTry +
                      earningsBreakdown.projectsDailyTry,
                    actionLabel: 'Varlıklar',
                    onAction: () => setSubTab('companies'),
                  },
                  {
                    label: 'Günlük Çalışan Maaş Gideri',
                    sub: `${state.employees.length} maaşlı personel`,
                    value: -earningsBreakdown.employeesDailySalaryTry,
                    actionLabel: 'Kadro',
                    onAction: () => setSubTab('operations'),
                  },
                  {
                    label: 'Günlük Banka Kredi Taksitleri',
                    sub: `${state.activeLoans.length} açık banka kredisi`,
                    value: -earningsBreakdown.dailyLoanInstallmentTry,
                    actionLabel: 'Krediler',
                    onAction: () => setSubTab('banking'),
                  },
                ].map((row) => {
                  const positive = row.value > 0;
                  const negative = row.value < 0;
                  return (
                    <div
                      key={row.label}
                      className="py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-[#EAECEF] flex items-center gap-1.5">
                          {positive ? (
                            <TrendingUp className="w-3.5 h-3.5 text-[#0ECB81] shrink-0" />
                          ) : negative ? (
                            <TrendingDown className="w-3.5 h-3.5 text-[#F6465D] shrink-0" />
                          ) : (
                            <span className="w-3.5 h-3.5 inline-block shrink-0" />
                          )}
                          <span className="truncate">{row.label}</span>
                        </div>
                        <div className="text-[11px] text-[#848E9C] pl-5 truncate">{row.sub}</div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span
                          className={`font-mono font-bold tabular-nums ${
                            positive
                              ? 'text-[#0ECB81]'
                              : negative
                              ? 'text-[#F6465D]'
                              : 'text-[#848E9C]'
                          }`}
                        >
                          {positive ? '+' : ''}
                          {formatMoney(row.value, state.currency, state.usdTryRate, true)}
                        </span>
                        <button
                          type="button"
                          onClick={row.onAction}
                          className="px-2.5 py-1 rounded-lg bg-[#0B0E11] border border-[#2B3139] hover:border-[#FCD535] text-[11px] font-semibold text-[#B7BDC6] hover:text-[#FCD535] cursor-pointer transition-colors"
                        >
                          {row.actionLabel}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right 5 Cols: Quick Bank Financing & Strategic Corporate Roadmap */}
            <div className="xl:col-span-5 space-y-5">
              <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                      <Landmark className="w-4 h-4 text-[#FCD535]" />
                      Kurumsal Banka Finansmanı
                    </h3>
                    <p className="text-xs text-[#848E9C]">
                      4 anlaşmalı bankadan anında işletme veya büyüme kredisi kullan
                    </p>
                  </div>
                  <ShieldCheck className="w-5 h-5 text-[#0ECB81]" />
                </div>

                <div className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B3139] space-y-2.5 font-mono tabular-nums">
                  <div className="flex justify-between text-xs">
                    <span className="font-sans text-[#848E9C]">Toplam Kredi Limiti</span>
                    <span className="font-bold text-white">
                      {formatMoney(maxLoanLimitTry, state.currency, state.usdTryRate, true)}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="font-sans text-[#848E9C]">Kullanılabilir Kredi</span>
                    <span className="font-bold text-[#0ECB81]">
                      {formatMoney(availableCredit, state.currency, state.usdTryRate, true)}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="font-sans text-[#848E9C]">Mevcut Kredi Borcu</span>
                    <span className="font-bold text-[#F6465D]">
                      {formatMoney(totalLoanDebtTry, state.currency, state.usdTryRate, true)}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs pt-2 border-t border-[#2B3139]/70">
                    <span className="font-sans text-[#848E9C]">Kurumsal Kredi Notu</span>
                    <span className="font-bold text-[#FCD535]">{state.creditScore} / 999</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSubTab('banking')}
                  className="w-full py-3 rounded-xl gold-gradient text-[#0B0E11] font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Landmark className="w-4 h-4" />
                  Banka Kredisi Başvuru Masasını Aç
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Holding Strategic Milestones */}
              <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-sm text-white flex items-center gap-2">
                    <Target className="w-4 h-4 text-[#38BDF8]" />
                    Holding Büyüme Yol Haritası
                  </h3>
                  <span className="text-[11px] font-mono text-[#0ECB81]">
                    {milestones.filter((m) => m.current >= m.target).length}/{milestones.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {milestones.map((m) => {
                    const done = m.current >= m.target;
                    const pct = Math.min(100, Math.round((m.current / Math.max(1, m.target)) * 100));
                    return (
                      <div
                        key={m.id}
                        className="p-2.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#EAECEF] flex items-center gap-1.5 truncate">
                            {done ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#0ECB81] shrink-0" />
                            ) : (
                              <span className="w-2 h-2 rounded-full bg-[#FCD535] shrink-0" />
                            )}
                            <span className="truncate">{m.title}</span>
                          </span>
                          {!done && (
                            <button
                              type="button"
                              onClick={m.go}
                              className="text-[10px] font-bold text-[#FCD535] hover:underline shrink-0 cursor-pointer"
                            >
                              {m.actionLabel}
                            </button>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 rounded-full bg-[#1E2329] overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: done ? '#0ECB81' : '#FCD535',
                              }}
                            />
                          </div>
                          <span className="text-[10px] font-mono text-[#848E9C] tabular-nums w-9 text-right">
                            %{pct}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Row 3: 4 Upgradeable Holding Executive Departments */}
          <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display font-bold text-base text-white">
                  Holding Departmanları & Kurumsal Yatırımlar
                </h2>
                <p className="text-xs text-[#848E9C]">
                  Departman seviyelerini yükselterek banka faizlerini düşür, mining elektriğinden
                  tasarruf et ve şirket/ekip kârlılığını kalıcı olarak artır.
                </p>
              </div>
              <span className="text-xs font-mono text-[#FCD535]">
                Toplam Seviye: {totalDeptLevels} / 20
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {HOLDING_DEPARTMENTS.map((dept) => {
                const Icon = DEPT_ICONS[dept.id];
                const curLvl = state.holdingDepartments?.[dept.id] ?? 0;
                const isMax = curLvl >= dept.maxLevel;
                const upgradeCost = getDepartmentUpgradeCost(dept.baseCostTry, curLvl);
                const canAfford = state.cashTry >= upgradeCost;

                return (
                  <div
                    key={dept.id}
                    className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B3139] flex flex-col justify-between gap-3.5"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div
                          className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: `${dept.accent}1A`,
                            color: dept.accent,
                          }}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="font-mono text-xs font-bold text-white tabular-nums">
                          Sv. {curLvl} / {dept.maxLevel}
                        </span>
                      </div>

                      <div>
                        <div className="font-display font-bold text-sm text-white">{dept.name}</div>
                        <div className="text-[11px] text-[#848E9C]">{dept.subtitle}</div>
                      </div>

                      <p className="text-[11px] text-[#B7BDC6] leading-relaxed">
                        {dept.description}
                      </p>

                      <div className="text-[11px] font-semibold" style={{ color: dept.accent }}>
                        {dept.effectPerLevelLabel}
                      </div>

                      <div className="grid grid-cols-5 gap-1">
                        {[0, 1, 2, 3, 4].map((seg) => (
                          <div
                            key={seg}
                            className="h-1.5 rounded-full"
                            style={{
                              backgroundColor: seg < curLvl ? dept.accent : '#1E2329',
                            }}
                          />
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isMax || !canAfford}
                      onClick={() => upgradeHoldingDepartment(dept.id)}
                      className={`w-full py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer disabled:cursor-default ${
                        isMax
                          ? 'bg-[#0ECB81]/15 text-[#0ECB81] border border-[#0ECB81]/30'
                          : canAfford
                          ? 'gold-gradient text-[#0B0E11]'
                          : 'bg-[#181A20] border border-[#2B3139] text-[#5E6673]'
                      }`}
                    >
                      {isMax
                        ? 'Maksimum Seviye'
                        : `Yükselt · ${formatMoney(
                            upgradeCost,
                            state.currency,
                            state.usdTryRate,
                            true
                          )}`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {subTab === 'meetings' && (
        <HoldingBoardroomMissionsView engine={engine} onGoToTeam={() => setSubTab('operations')} />
      )}
      {subTab === 'ipo' && <HoldingIpoView engine={engine} />}
      {subTab === 'banking' && <BankingVaultView engine={engine} />}
      {subTab === 'operations' && <HoldingOperationsView engine={engine} />}
      {subTab === 'companies' && <EmpireView engine={engine} />}
    </div>
  );
};
