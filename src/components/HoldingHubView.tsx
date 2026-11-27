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
import { EmpireCity3DView } from './EmpireCity3DView';
import { EmpireView } from './EmpireView';
import { HoldingBoardroomMissionsView } from './HoldingBoardroomMissionsView';
import { HoldingIpoView } from './HoldingIpoView';
import { HoldingOperationsView } from './HoldingOperationsView';
import { CreditScoreGauge, HoldingCrest } from './RankEmblem';
import { ZncFinanceView } from './ZncFinanceView';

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
    dayProgressPct,
    zncMetrics,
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
  const [zncView, setZncView] = useState<'ceo' | 'desks'>('ceo');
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

  // Revenue breakdown slices for Visual Chart
  const revenueSlices = useMemo(() => {
    const raw = [
      { label: 'ZncFinance Borsa', value: Math.max(0, earningsBreakdown.zncFinanceDailyTry ?? 0), color: '#F59E0B' },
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

  const handleClaimDividend = () => {
    if (!canClaimDividend) return;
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
  };

  const holdingBannerTabs: {
    id: HoldingSubTab;
    labelTr: string;
    labelEn: string;
    subTr: string;
    subEn: string;
    badge?: string;
    accent: string;
    image: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'overview',
      labelTr: 'Yönetim Kurulu',
      labelEn: 'Boardroom',
      subTr: 'Bilanço & Kararlar',
      subEn: 'P&L & M&A Desk',
      badge: `Sv.${totalDeptLevels}`,
      accent: '#FCD535',
      image: APP_IMAGES.holdingBoardroom,
      icon: Layers,
    },
    {
      id: 'city3d',
      labelTr: '3D Finans Şehri',
      labelEn: '3D Metropolis',
      subTr: 'Canlı Kule & İnşaat',
      subEn: 'Interactive 3D HQ',
      badge: '3D',
      accent: '#38BDF8',
      image: APP_IMAGES.empireCity3d,
      icon: Sparkles,
    },
    {
      id: 'meetings',
      labelTr: 'Toplantı & Görevler',
      labelEn: 'Meetings & Ops',
      subTr: 'Stratejik Dosyalar',
      subEn: 'Executive Missions',
      badge: readyCorporateMissions > 0 ? `${readyCorporateMissions} HAZIR` : 'AKTİF',
      accent: '#A78BFA',
      image: APP_IMAGES.researchDesk,
      icon: CalendarClock,
    },
    {
      id: 'operations',
      labelTr: 'Ekip & Oto-İK',
      labelEn: 'Team & Auto-HR',
      subTr: 'Broker & Mining',
      subEn: 'Staff & Mining Rigs',
      badge: `${state.employees.length} EKİP`,
      accent: '#0ECB81',
      image: APP_IMAGES.hrTeamOffice,
      icon: Briefcase,
    },
    {
      id: 'ipo',
      labelTr: state.ipo.status === 'listed' ? `BIST: ${state.ipo.ticker}` : 'Halka Arz (IPO)',
      labelEn: state.ipo.status === 'listed' ? `BIST: ${state.ipo.ticker}` : 'IPO Launchpad',
      subTr: 'Gong & Sermaye',
      subEn: 'BIST Listing Desk',
      badge: `%${ipoMetrics.readinessPct}`,
      accent: '#F59E0B',
      image: APP_IMAGES.ipoGong,
      icon: BellRing,
    },
    {
      id: 'banking',
      labelTr: 'Banka & Kredi',
      labelEn: 'Banking & Vaults',
      subTr: 'Kredi & Mevduat',
      subEn: 'Credit & Yield',
      badge: state.activeLoans.length > 0 ? `${state.activeLoans.length} KREDİ` : `${state.creditScore}`,
      accent: '#10B981',
      image: APP_IMAGES.bankVault,
      icon: Landmark,
    },
    {
      id: 'companies',
      labelTr: 'İştirak & Merkez',
      labelEn: 'Subsidiaries',
      subTr: 'Sanayi & Ofisler',
      subEn: 'Firms & HQ Tiers',
      badge: `${ownedCompaniesCount} ŞİRKET`,
      accent: '#EC4899',
      image: APP_IMAGES.industryComplex,
      icon: Building2,
    },
    {
      id: 'zncfinance',
      labelTr: 'ZncFinance CEO',
      labelEn: 'ZncFinance CEO',
      subTr: 'Aracı Kurum Raporu',
      subEn: 'Brokerage Report',
      badge: state.zncFinance?.established ? 'LİSANSLI' : 'KUR',
      accent: '#FCD535',
      image: APP_IMAGES.zncHqSkyline,
      icon: BarChart3,
    },
  ];

  return (
    <div className="space-y-5 animate-page-enter">
      {/* 1. Cinematic Holding HQ Hero Banner */}
      <section className="relative rounded-2xl bg-[#0C111B] border border-white/[0.08] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
        <img
          src={APP_IMAGES.holdingTower}
          alt={state.holdingName}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none select-none"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(100deg, rgba(6,9,15,0.96) 0%, rgba(9,13,22,0.85) 55%, rgba(9,13,22,0.52) 100%)',
          }}
        />

        <div className="relative z-10 p-5 sm:p-6 space-y-5">
          {/* Top Row: Crest + Identity + Instant Executive Action Buttons */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="hidden sm:block shrink-0">
                <HoldingCrest officeLevel={state.officeLevel} />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className="px-2 py-0.5 rounded-md font-extrabold text-[10.5px] uppercase tracking-wider border"
                    style={{
                      backgroundColor: `${gradeInfo.badgeColor}1C`,
                      borderColor: `${gradeInfo.badgeColor}45`,
                      color: gradeInfo.badgeColor,
                    }}
                  >
                    {gradeInfo.grade}
                  </span>
                  <span className="text-[#CBD5E1] font-semibold truncate">{currentOffice.name}</span>
                  <span className="text-white/20">·</span>
                  <span className="font-mono font-bold text-[#0ECB81] tabular-nums">
                    {t('FAVÖK', 'EBITDA')} %{profitMarginPct}
                  </span>
                </div>

                {editingName ? (
                  <div className="flex items-center gap-2 max-w-md pt-0.5">
                    <input
                      type="text"
                      value={nameDraft}
                      maxLength={42}
                      onChange={(e) => setNameDraft(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && saveName()}
                      className="flex-1 bg-[#070B13] border border-[#FCD535] rounded-xl px-3 py-1.5 font-display font-bold text-base text-white focus:outline-none"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={saveName}
                      className="px-3 py-1.5 rounded-xl gold-gradient text-[#0B0E11] font-bold text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      {t('Kaydet', 'Save')}
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight truncate">
                      {state.holdingName}
                    </h1>
                    <button
                      type="button"
                      onClick={() => setEditingName(true)}
                      className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] text-[#9AA6B8] hover:text-[#FCD535] transition-colors cursor-pointer shrink-0"
                      title={t('Holding Unvanını Düzenle', 'Rename Holding')}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Instant Executive Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={!canClaimDividend}
                onClick={handleClaimDividend}
                className={`h-10 px-3.5 rounded-xl font-extrabold text-xs flex items-center gap-1.5 whitespace-nowrap transition-all ${
                  canClaimDividend
                    ? 'bg-[#0ECB81] hover:bg-[#10B981] text-[#05130C] cursor-pointer shadow-lg shadow-[#0ECB81]/20'
                    : 'bg-[#0D1422]/80 border border-white/[0.08] text-[#7D8899] cursor-not-allowed'
                }`}
              >
                <Coins className="w-3.5 h-3.5" />
                <span>
                  {canClaimDividend
                    ? `${t('Temettü Al', 'Claim Dividend')} (+${formatMoney(dailyDividendBonusTry, state.currency, state.usdTryRate, true)})`
                    : t(`Gün ${state.day} Alındı ✓`, `Day ${state.day} Claimed ✓`)}
                </span>
              </button>
              <button
                type="button"
                onClick={handleRequestReport}
                className="h-10 px-3.5 rounded-xl bg-[#0D1422]/90 hover:bg-[#152035] border border-white/[0.12] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span>
                  {reportSent
                    ? t('Bilanço Gönderildi ✓', 'Report Sent ✓')
                    : t('Bilanço İste', 'Balance Sheet')}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSubTab('city3d')}
                className="h-10 px-4 rounded-xl gold-gradient text-[#07090D] font-extrabold text-xs flex items-center gap-1.5 cursor-pointer hover:brightness-105 shadow-lg shadow-[#FCD535]/15 whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t('3D Finans Şehri', '3D Metropolis')}</span>
              </button>
            </div>
          </div>

          {/* 4 Interactive Clickable Executive KPI Action Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 font-mono tabular-nums">
            <button
              type="button"
              onClick={() => setSubTab('companies')}
              className="group rounded-xl bg-[#090D16]/85 hover:bg-[#0F1727] border border-white/[0.08] hover:border-[#FCD535]/45 p-3.5 text-left transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-sans text-[11px] font-semibold text-[#8D98A9]">
                  {t('Holding Değeri', 'Holding Valuation')}
                </span>
                <Building2 className="w-3.5 h-3.5 text-[#FCD535] group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-base sm:text-lg font-extrabold text-white mt-1 truncate">
                {formatMoney(empireValueTry, state.currency, state.usdTryRate, true)}
              </div>
              <div className="font-sans text-[10px] text-[#FCD535] font-semibold mt-0.5 flex items-center gap-1">
                <span>{ownedCompaniesCount} {t('İştirak', 'Subsidiaries')}</span>
                <ArrowRight className="w-2.5 h-2.5 opacity-70 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setZncView('ceo');
                setSubTab('zncfinance');
              }}
              className="group rounded-xl bg-[#090D16]/85 hover:bg-[#0F1727] border border-white/[0.08] hover:border-[#0ECB81]/45 p-3.5 text-left transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-sans text-[11px] font-semibold text-[#8D98A9]">
                  {t('Günlük Net Akış', 'Daily Net Cashflow')}
                </span>
                {earningsBreakdown.dailyNetCashflowTry >= 0 ? (
                  <TrendingUp className="w-3.5 h-3.5 text-[#0ECB81]" />
                ) : (
                  <TrendingDown className="w-3.5 h-3.5 text-[#F6465D]" />
                )}
              </div>
              <div
                className={`text-base sm:text-lg font-extrabold mt-1 truncate ${
                  earningsBreakdown.dailyNetCashflowTry >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                }`}
              >
                {earningsBreakdown.dailyNetCashflowTry >= 0 ? '+' : ''}
                {formatMoney(earningsBreakdown.dailyNetCashflowTry, state.currency, state.usdTryRate, true)}
              </div>
              <div className="font-sans text-[10px] text-[#0ECB81] font-semibold mt-0.5 flex items-center gap-1">
                <span>{t('Sinerji', 'Synergy')} %{synergyScore}</span>
                <ArrowRight className="w-2.5 h-2.5 opacity-70 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSubTab('operations')}
              className="group rounded-xl bg-[#090D16]/85 hover:bg-[#0F1727] border border-white/[0.08] hover:border-[#38BDF8]/45 p-3.5 text-left transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-sans text-[11px] font-semibold text-[#8D98A9]">
                  {t('Ekip & Altyapı', 'Team & Depts')}
                </span>
                <Briefcase className="w-3.5 h-3.5 text-[#38BDF8]" />
              </div>
              <div className="text-base sm:text-lg font-extrabold text-[#38BDF8] mt-1 truncate">
                {state.employees.length} {t('Ekip', 'Staff')} · Sv.{totalDeptLevels}
              </div>
              <div className="font-sans text-[10px] text-[#38BDF8] font-semibold mt-0.5 flex items-center gap-1">
                <span>{totalRigsCount} {t('Mining Rig', 'Mining Rigs')}</span>
                <ArrowRight className="w-2.5 h-2.5 opacity-70 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSubTab('banking')}
              className="group rounded-xl bg-[#090D16]/85 hover:bg-[#0F1727] border border-white/[0.08] hover:border-[#FCD535]/45 p-3.5 text-left transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-sans text-[11px] font-semibold text-[#8D98A9]">
                  {t('Kredi & Hazine', 'Credit & Treasury')}
                </span>
                <Landmark className="w-3.5 h-3.5 text-[#FCD535]" />
              </div>
              <div className="text-base sm:text-lg font-extrabold text-[#FCD535] mt-1 truncate">
                {state.creditScore} / 999
              </div>
              <div className="font-sans text-[10px] text-[#B4C0D3] font-semibold mt-0.5 flex items-center gap-1">
                <span>{t('Borç Oranı', 'Debt Ratio')} %{debtToAssetPct}</span>
                <ArrowRight className="w-2.5 h-2.5 opacity-70 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* 2. 8-Card Illustrated Visual Department Banner Grid */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {holdingBannerTabs.map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                if (tab.id === 'zncfinance') setZncView('ceo');
                setSubTab(tab.id);
              }}
              className={`banner-card-fx group relative h-[86px] sm:h-[94px] rounded-2xl overflow-hidden border text-left transition-all cursor-pointer ${
                active
                  ? 'border-[#FCD535] ring-1 ring-[#FCD535]/50 shadow-[0_10px_28px_rgba(252,213,53,0.16)]'
                  : 'border-white/[0.08] hover:border-white/25'
              }`}
            >
              <img
                src={tab.image}
                alt={t(tab.labelTr, tab.labelEn)}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#06090F]/95 via-[#070B13]/72 to-[#070B13]/28" />

              <div className="relative z-10 h-full p-3 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    className="w-7 h-7 rounded-lg flex items-center justify-center backdrop-blur-sm border border-white/15"
                    style={{
                      backgroundColor: active ? tab.accent : 'rgba(9,13,22,0.78)',
                      color: active ? '#07090D' : tab.accent,
                    }}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  {tab.badge && (
                    <span
                      className={`px-1.5 py-0.5 rounded-md font-mono text-[10px] font-extrabold tabular-nums ${
                        active
                          ? 'bg-[#FCD535] text-[#07090D]'
                          : 'bg-[#070B13]/85 text-white border border-white/12'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </div>

                <div className="min-w-0">
                  <div className="font-display font-extrabold text-xs sm:text-[13px] text-white truncate leading-tight">
                    {t(tab.labelTr, tab.labelEn)}
                  </div>
                  <div className="text-[10px] text-[#B4C0D3] truncate mt-0.5">
                    {t(tab.subTr, tab.subEn)}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* TAB 0: 3D WEBGL FINANCIAL METROPOLIS & INTERACTIVE EMPIRE HQ BUILDER */}
      {subTab === 'city3d' && (
        <EmpireCity3DView engine={engine} onSelectHoldingTab={setSubTab} />
      )}

      {/* TAB 1: HOLDING BOARDROOM — INSTITUTIONAL CONSOLIDATED P&L, CASHFLOW ANALYTICS, IPO, DILEMMAS & DEPARTMENTS */}
      {subTab === 'overview' && (
        <div className="space-y-5">
          {/* Institutional Consolidated P&L Statement & Recharts Cashflow Bar Analytics */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
            {/* Left 7 Cols: Recharts Divisional Revenue vs Expense Cashflow Chart */}
            <div className="xl:col-span-7 rounded-2xl bg-[#0F141E] border border-white/[0.08] p-5 flex flex-col justify-between gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/[0.07]">
                <div>
                  <div className="text-[10.5px] font-mono font-bold uppercase text-[#F5D37A]">
                    {t('KONSOLİDE FİNANSAL PERFORMANS', 'CONSOLIDATED DIVISIONAL CASHFLOW')}
                  </div>
                  <h2 className="font-display font-extrabold text-base sm:text-lg text-white mt-0.5">
                    {t('İştirak & Birim Bazlı Günlük Gelir Dağılımı', 'Daily Revenue Breakdown by Holding Division')}
                  </h2>
                </div>
                <div className="font-mono text-xs font-extrabold text-[#0ECB81] tabular-nums">
                  {t('Yıllık Run-Rate', 'Annualized')}:{' '}
                  {formatMoney(Math.max(0, earningsBreakdown.dailyTotalRevenueTry) * 365, state.currency, state.usdTryRate, true)}
                </div>
              </div>

              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={revenueSlices.items.map((sl) => ({
                      name: sl.label.split(' ')[0],
                      fullName: sl.label,
                      value: Math.round(sl.value),
                      color: sl.color,
                    }))}
                    margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                  >
                    <XAxis dataKey="name" stroke="#7D8899" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis
                      stroke="#7D8899"
                      fontSize={10}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v: number) =>
                        v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : v >= 1000 ? `${Math.round(v / 1000)}K` : String(v)
                      }
                    />
                    <RechartsTooltip
                      cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                      contentStyle={{
                        backgroundColor: '#0A0E16',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '10px',
                        fontSize: '12px',
                      }}
                      formatter={(val: unknown) => [
                        formatMoney(Number(val) || 0, state.currency, state.usdTryRate, true),
                        t('Günlük Gelir', 'Daily Revenue'),
                      ]}
                    />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                      {revenueSlices.items.map((sl, idx) => (
                        <Cell key={idx} fill={sl.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Right 5 Cols: Authentic Corporate Income Statement (Gelir Tablosu / EBITDA) */}
            <div className="xl:col-span-5 rounded-2xl bg-[#0F141E] border border-white/[0.08] p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.07]">
                <h3 className="font-display font-bold text-sm sm:text-base text-white flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-[#F5D37A]" />
                  {t('Konsolide Gelir Tablosu (Günlük P&L)', 'Consolidated Daily P&L Statement')}
                </h3>
                <span className="font-mono text-[10px] font-bold text-[#0ECB81]">IFRS</span>
              </div>

              <div className="space-y-2 text-xs font-mono tabular-nums">
                <div className="flex items-center justify-between py-1.5 border-b border-white/[0.05]">
                  <span className="font-sans text-[#CBD5E1]">{t('ZncFinance Borsa Komisyonları', 'ZncFinance Brokerage Fees')}</span>
                  <span className="font-bold text-[#F5D37A]">
                    +{formatMoney(earningsBreakdown.zncFinanceDailyTry ?? 0, state.currency, state.usdTryRate, true)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-white/[0.05]">
                  <span className="font-sans text-[#CBD5E1]">{t('İştirak Şirket & Sanayi Geliri', 'Subsidiaries & Industry')}</span>
                  <span className="font-bold text-[#0ECB81]">
                    +{formatMoney(earningsBreakdown.companiesDailyTry, state.currency, state.usdTryRate, true)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-white/[0.05]">
                  <span className="font-sans text-[#CBD5E1]">{t('Mining, Mevduat & Danışmanlık', 'Mining, Vaults & Advisory')}</span>
                  <span className="font-bold text-[#38BDF8]">
                    +{formatMoney(
                      earningsBreakdown.miningDailyNetTry +
                        earningsBreakdown.vaultDailyYieldTry +
                        earningsBreakdown.consultingDailyTry,
                      state.currency,
                      state.usdTryRate,
                      true
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-white/[0.05]">
                  <span className="font-sans text-[#CBD5E1]">{t('Faaliyet Giderleri & Kredi Taksiti', 'OpEx, Payroll & Debt Service')}</span>
                  <span className="font-bold text-[#F6465D]">
                    -{formatMoney(earningsBreakdown.dailyTotalExpenseTry, state.currency, state.usdTryRate, true)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="font-sans font-extrabold text-white text-sm">
                    {t('NET GÜNLÜK FAVÖK (EBITDA)', 'NET DAILY EBITDA')}
                  </span>
                  <span
                    className={`font-extrabold text-base ${
                      earningsBreakdown.dailyNetCashflowTry >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                    }`}
                  >
                    {earningsBreakdown.dailyNetCashflowTry >= 0 ? '+' : ''}
                    {formatMoney(earningsBreakdown.dailyNetCashflowTry, state.currency, state.usdTryRate, true)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/[0.07] font-mono text-[11px] tabular-nums">
                <div className="rounded-lg bg-[#0A0E16] border border-white/[0.06] px-2.5 py-2">
                  <div className="font-sans text-[9.5px] text-[#7D8899]">{t('FAVÖK Marjı', 'EBITDA %')}</div>
                  <div className="font-extrabold text-[#0ECB81]">%{profitMarginPct}</div>
                </div>
                <div className="rounded-lg bg-[#0A0E16] border border-white/[0.06] px-2.5 py-2">
                  <div className="font-sans text-[9.5px] text-[#7D8899]">{t('Borç / Aktif', 'Debt/Asset')}</div>
                  <div className="font-extrabold text-[#F5D37A]">%{debtToAssetPct}</div>
                </div>
                <div className="rounded-lg bg-[#0A0E16] border border-white/[0.06] px-2.5 py-2">
                  <div className="font-sans text-[9.5px] text-[#7D8899]">{t('Toplam Rig', 'Mining Rigs')}</div>
                  <div className="font-extrabold text-[#38BDF8]">{totalRigsCount}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Gamified Holding Command Row: Illustrated IPO Banner Card + Illustrated M&A Boardroom Card */}
          {(() => {
            const openDilemmas = HOLDING_BOARD_DILEMMAS.filter(
              (d) => !state.resolvedEventIds.includes(d.id)
            );
            const activeDilemma = openDilemmas[0] ?? null;

            return (
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
                {/* Left 6 Cols: Illustrated IPO Readiness & Synergy Engine */}
                <div className="xl:col-span-6 rounded-2xl bg-[#0C111B] border border-[#FCD535]/30 overflow-hidden flex flex-col justify-between shadow-[0_14px_36px_rgba(0,0,0,0.38)]">
                  <div className="relative h-28 overflow-hidden border-b border-white/[0.07]">
                    <img
                      src={APP_IMAGES.ipoGong}
                      alt="BIST Halka Arz Gong Töreni"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover opacity-55"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0C111B] via-[#0C111B]/60 to-transparent" />
                    <div className="relative z-10 h-full p-4 flex items-end justify-between gap-3">
                      <div>
                        <div className="text-[10.5px] font-bold text-[#FCD535] uppercase tracking-wider flex items-center gap-1.5">
                          <Rocket className="w-3.5 h-3.5" />
                          Halka Arz (IPO) & Sinerji Motoru
                        </div>
                        <h2 className="font-display font-extrabold text-base sm:text-lg text-white mt-0.5">
                          BIST Yıldız Pazar Hazırlığı
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSubTab('ipo')}
                        className="px-2.5 py-1.5 rounded-lg bg-[#FCD535]/15 hover:bg-[#FCD535]/25 border border-[#FCD535]/40 font-mono text-xs font-extrabold text-[#FCD535] tabular-nums cursor-pointer transition-colors shrink-0"
                      >
                        Sinerji %{synergyScore} →
                      </button>
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                    {/* Visual Valuation Gauge */}
                    <div className="p-3.5 rounded-xl bg-[#080C14] border border-white/[0.07] space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                        <span className="font-sans text-[#CBD5E1] font-semibold">
                          Halka Arz Eşiği (100M ₺)
                        </span>
                        <span className="font-extrabold text-[#FCD535]">%{ipoProgressPct}</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-white/[0.06] overflow-hidden">
                        <div
                          className="h-full gold-gradient rounded-full transition-all duration-500"
                          style={{ width: `${Math.max(4, ipoProgressPct)}%` }}
                        />
                      </div>
                      <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-[11px] tabular-nums">
                        <div className="rounded-lg bg-[#0C111B] border border-white/[0.06] px-2.5 py-1.5 text-center">
                          <div className="font-sans text-[9.5px] text-[#7D8899]">İştirak</div>
                          <div className="font-extrabold text-white">{ownedCompaniesCount}</div>
                        </div>
                        <div className="rounded-lg bg-[#0C111B] border border-white/[0.06] px-2.5 py-1.5 text-center">
                          <div className="font-sans text-[9.5px] text-[#7D8899]">Departman</div>
                          <div className="font-extrabold text-[#38BDF8]">{totalDeptLevels}/20</div>
                        </div>
                        <div className="rounded-lg bg-[#0C111B] border border-white/[0.06] px-2.5 py-1.5 text-center">
                          <div className="font-sans text-[9.5px] text-[#7D8899]">Kredi Notu</div>
                          <div className="font-extrabold text-[#0ECB81]">{state.creditScore}</div>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Daily Synergy Dividend Bar */}
                    <div className="p-3.5 rounded-xl bg-[#080C14] border border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-9 h-9 rounded-xl bg-[#FCD535]/15 text-[#FCD535] flex items-center justify-center shrink-0">
                          <Coins className="w-4 h-4" />
                        </span>
                        <div>
                          <div className="text-xs font-extrabold text-white">
                            Gün {state.day} Sinerji Temettüsü
                          </div>
                          <div className="font-mono text-xs font-extrabold text-[#0ECB81] tabular-nums">
                            +{formatMoney(dailyDividendBonusTry, state.currency, state.usdTryRate, true)}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={!canClaimDividend}
                        onClick={handleClaimDividend}
                        className={`px-4 py-2.5 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
                          canClaimDividend
                            ? 'gold-gradient text-[#07090D] shadow-md shadow-[#FCD535]/15'
                            : 'bg-white/[0.05] text-[#7D8899] cursor-not-allowed'
                        }`}
                      >
                        <Award className="w-4 h-4" />
                        {canClaimDividend ? 'Temettü Tahsil Et' : `Gün ${state.day} Alındı ✓`}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right 6 Cols: Illustrated M&A & Corporate Boardroom Decision Desk */}
                <div className="xl:col-span-6 rounded-2xl bg-[#0C111B] border border-[#38BDF8]/30 overflow-hidden flex flex-col justify-between shadow-[0_14px_36px_rgba(0,0,0,0.38)]">
                  <div className="relative h-28 overflow-hidden border-b border-white/[0.07]">
                    <img
                      src={APP_IMAGES.holdingBoardroom}
                      alt="Yönetim Kurulu Karar Masası"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover opacity-55"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0C111B] via-[#0C111B]/60 to-transparent" />
                    <div className="relative z-10 h-full p-4 flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[10.5px] font-bold text-[#38BDF8] uppercase tracking-wider flex items-center gap-1.5">
                          <Gavel className="w-3.5 h-3.5" />
                          Yönetim Kurulu M&A Karar Masası
                        </div>
                        <h2 className="font-display font-extrabold text-base sm:text-lg text-white mt-0.5 truncate">
                          {activeDilemma
                            ? activeDilemma.title
                            : 'Tüm Stratejik Dosyalar Onaylandı ✓'}
                        </h2>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-[#080C14]/90 border border-white/15 font-mono text-[11px] font-extrabold text-[#FCD535] tabular-nums shrink-0">
                        {HOLDING_BOARD_DILEMMAS.length - openDilemmas.length}/
                        {HOLDING_BOARD_DILEMMAS.length}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3.5">
                    {activeDilemma ? (
                      <>
                        <div className="p-3 rounded-xl bg-[#080C14] border border-white/[0.07] space-y-1.5">
                          <span className="inline-block px-2 py-0.5 rounded bg-[#38BDF8]/15 text-[#38BDF8] text-[10px] font-extrabold uppercase">
                            {activeDilemma.tag}
                          </span>
                          <p className="text-xs text-[#CBD5E1] leading-relaxed">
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
                              className="group p-3.5 rounded-xl bg-[#080C14] border border-white/[0.09] hover:border-[#FCD535] hover:bg-[#11192B] text-left transition-all cursor-pointer flex flex-col justify-between gap-2"
                            >
                              <div className="text-xs font-extrabold text-white group-hover:text-[#FCD535] transition-colors leading-snug">
                                {opt.label}
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] font-bold tabular-nums">
                                <span className="px-1.5 py-0.5 rounded bg-[#0ECB81]/15 text-[#0ECB81]">
                                  +{opt.xpDelta} XP
                                </span>
                                <span className="px-1.5 py-0.5 rounded bg-[#38BDF8]/15 text-[#38BDF8]">
                                  +{opt.creditDelta} Kredi
                                </span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </>
                    ) : (
                      <div className="p-4 rounded-xl bg-[#080C14] border border-[#0ECB81]/35 flex flex-col justify-between gap-3 h-full">
                        <div className="flex items-center gap-2 text-xs font-extrabold text-[#0ECB81]">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>Yönetim Kurulu Ajandası Tamamlandı</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSubTab('meetings')}
                          className="w-full py-2.5 rounded-xl bg-[#121B2E] hover:bg-[#192640] border border-white/10 text-xs font-bold text-[#FCD535] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <span>Toplantı & Görev Masasına Geç</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Row 1: Interactive Boardroom Policy Selector + Revenue Donut */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
            {/* Left 7 Cols: Tactile Executive Strategy Policy Cards */}
            <div className="xl:col-span-7 bg-[#0C111B] border border-white/[0.08] rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display font-extrabold text-base text-white flex items-center gap-2">
                  <Scale className="w-4 h-4 text-[#FCD535]" />
                  Yönetim Kurulu Sermaye Politikası
                </h2>
                <span className="text-[11px] font-mono font-bold text-[#0ECB81] bg-[#0ECB81]/10 border border-[#0ECB81]/30 px-2.5 py-1 rounded-lg">
                  {activeDirectiveObj.title}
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
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                        selected
                          ? 'bg-[#11192B] border-[#FCD535] shadow-[0_8px_24px_rgba(252,213,53,0.12)]'
                          : 'bg-[#080C14] border-white/[0.07] hover:border-white/25'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-extrabold text-white">{pol.title}</span>
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: pol.accent }}
                          />
                        </div>
                        <div className="text-[10.5px] font-bold" style={{ color: pol.accent }}>
                          {pol.tag}
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <div className="h-1 w-full rounded-full bg-white/[0.07] overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: pol.id === 'growth' ? '85%' : pol.id === 'balanced' ? '55%' : '25%',
                              backgroundColor: pol.accent,
                            }}
                          />
                        </div>
                        <div className="text-[10px] font-mono text-[#9AA6B8]">
                          Hedef: {pol.targetDebtRatio}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="p-3 rounded-xl bg-[#080C14] border border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <span className="text-[#CBD5E1]">{activeDirectiveObj.focus}</span>
                {nextOffice && (
                  <button
                    type="button"
                    onClick={() => setSubTab('companies')}
                    className="shrink-0 px-3 py-1.5 rounded-lg gold-gradient text-[#07090D] font-extrabold text-[11px] cursor-pointer hover:brightness-105"
                  >
                    Sonraki Merkez: {nextOffice.name}
                  </button>
                )}
              </div>
            </div>

            {/* Right 5 Cols: SVG Daily Revenue Donut Chart + Treasury Health */}
            <div className="xl:col-span-5 bg-[#0C111B] border border-white/[0.08] rounded-2xl p-5 flex flex-col justify-between gap-4">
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
            <div className="xl:col-span-7 bg-[#0C111B] border border-white/[0.08] rounded-2xl p-5 space-y-4">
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {[
                  {
                    label: 'ZncFinance Borsa A.Ş.',
                    sub: state.zncFinance?.established
                      ? `${state.zncFinance.activeTraders.toLocaleString('tr-TR')} yatırımcı · Lisans ${state.zncFinance.licenseTier}`
                      : 'Henüz kurulmadı — tıkla ve kur',
                    value: earningsBreakdown.zncFinanceDailyTry ?? 0,
                    actionLabel: 'Yönet',
                    onAction: () => setSubTab('zncfinance'),
                    icon: Coins,
                  },
                  {
                    label: 'Şirket & İştirak Geliri',
                    sub: `${ownedCompaniesCount} aktif şirket seviyesi`,
                    value: earningsBreakdown.companiesDailyTry,
                    actionLabel: 'Şirket Al',
                    onAction: () => setSubTab('companies'),
                    icon: Building2,
                  },
                  {
                    label: 'Mining Çiftliği Net Geliri',
                    sub: `Brüt ${formatMoney(
                      earningsBreakdown.miningDailyGrossTry,
                      state.currency,
                      state.usdTryRate,
                      true
                    )} · Güç -${formatMoney(
                      earningsBreakdown.miningDailyPowerTry,
                      state.currency,
                      state.usdTryRate,
                      true
                    )}`,
                    value: earningsBreakdown.miningDailyNetTry,
                    actionLabel: 'Mining',
                    onAction: () => setSubTab('operations'),
                    icon: Cpu,
                  },
                  {
                    label: 'Çalışan Trader K/Z',
                    sub: `${state.employees.length} çalışan · Kümülatif ${
                      earningsBreakdown.employeesTotalPnlTry >= 0 ? '+' : ''
                    }${formatMoney(
                      earningsBreakdown.employeesTotalPnlTry,
                      state.currency,
                      state.usdTryRate,
                      true
                    )}`,
                    value: earningsBreakdown.employeesLastDailyPnlTry,
                    actionLabel: 'Ekip',
                    onAction: () => setSubTab('operations'),
                    icon: Briefcase,
                  },
                  {
                    label: 'Danışmanlık Geliri',
                    sub: `${
                      state.consultingContracts.filter((c) => c.status === 'active').length
                    } aktif sözleşme`,
                    value: earningsBreakdown.consultingDailyTry,
                    actionLabel: 'Teklifler',
                    onAction: () => setSubTab('operations'),
                    icon: Award,
                  },
                  {
                    label: 'Vadeli Mevduat & Staking',
                    sub: `${state.vaultDeposits.length} aktif getiri kasası`,
                    value: earningsBreakdown.vaultDailyYieldTry,
                    actionLabel: 'Kasalar',
                    onAction: () => setSubTab('banking'),
                    icon: Landmark,
                  },
                  {
                    label: 'Projeler & Lüks Varlık',
                    sub: `${state.ownedProjects.length} proje · Ofis Sv.${state.officeLevel}`,
                    value:
                      earningsBreakdown.luxuryAndClubsDailyTry +
                      earningsBreakdown.projectsDailyTry,
                    actionLabel: 'Varlıklar',
                    onAction: () => setSubTab('companies'),
                    icon: Sparkles,
                  },
                  {
                    label: 'Maaş & Banka Taksitleri',
                    sub: `${state.employees.length} personel · ${state.activeLoans.length} kredi`,
                    value: -(
                      earningsBreakdown.employeesDailySalaryTry +
                      earningsBreakdown.dailyLoanInstallmentTry
                    ),
                    actionLabel: 'Finans',
                    onAction: () => setSubTab('banking'),
                    icon: Scale,
                  },
                ].map((row) => {
                  const positive = row.value > 0;
                  const negative = row.value < 0;
                  const RowIcon = row.icon;
                  return (
                    <div
                      key={row.label}
                      className="rounded-xl bg-[#0D121C] border border-[#242D3E] hover:border-[#36445C] p-3.5 flex flex-col justify-between gap-2.5 transition"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                              positive
                                ? 'bg-emerald-500/15 text-[#0ECB81]'
                                : negative
                                  ? 'bg-rose-500/15 text-[#F6465D]'
                                  : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            <RowIcon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">{row.label}</div>
                            <div className="text-[11px] text-slate-400 truncate">{row.sub}</div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-1.5 border-t border-white/[0.06]">
                        <span
                          className={`font-mono text-sm font-extrabold tabular-nums ${
                            positive
                              ? 'text-[#0ECB81]'
                              : negative
                                ? 'text-[#F6465D]'
                                : 'text-slate-400'
                          }`}
                        >
                          {positive ? '+' : ''}
                          {formatMoney(row.value, state.currency, state.usdTryRate, true)}
                        </span>
                        <button
                          type="button"
                          onClick={row.onAction}
                          className="px-2.5 py-1 rounded-lg bg-[#182030] hover:bg-[#222E45] border border-white/[0.08] text-[11px] font-bold text-[#FCD535] cursor-pointer transition"
                        >
                          {row.actionLabel}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right 5 Cols: Illustrated Bank Financing & Strategic Corporate Roadmap */}
            <div className="xl:col-span-5 space-y-5">
              <div className="bg-[#0C111B] border border-white/[0.08] rounded-2xl overflow-hidden">
                <div className="relative h-24 overflow-hidden border-b border-white/[0.07]">
                  <img
                    src={APP_IMAGES.bankVault}
                    alt="Kurumsal Banka Hazinesi"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-50"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0C111B] via-[#0C111B]/55 to-transparent" />
                  <div className="relative z-10 h-full p-4 flex items-end justify-between">
                    <div>
                      <div className="text-[10px] font-bold uppercase text-[#FCD535] tracking-wider">
                        Kurumsal Hazine & Finansman
                      </div>
                      <h3 className="font-display font-extrabold text-base text-white flex items-center gap-1.5">
                        <Landmark className="w-4 h-4 text-[#FCD535]" />
                        Banka Kredi Hattı
                      </h3>
                    </div>
                    <ShieldCheck className="w-5 h-5 text-[#0ECB81]" />
                  </div>
                </div>

                <div className="p-4 space-y-3.5">
                  <div className="grid grid-cols-2 gap-2 font-mono tabular-nums">
                    <div className="p-2.5 rounded-xl bg-[#080C14] border border-white/[0.07]">
                      <div className="font-sans text-[10px] text-[#7D8899]">Kullanılabilir Limit</div>
                      <div className="text-xs sm:text-sm font-extrabold text-[#0ECB81] mt-0.5">
                        {formatMoney(availableCredit, state.currency, state.usdTryRate, true)}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#080C14] border border-white/[0.07]">
                      <div className="font-sans text-[10px] text-[#7D8899]">Mevcut Borç</div>
                      <div className="text-xs sm:text-sm font-extrabold text-[#F6465D] mt-0.5">
                        {formatMoney(totalLoanDebtTry, state.currency, state.usdTryRate, true)}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSubTab('banking')}
                    className="w-full py-2.5 rounded-xl gold-gradient text-[#07090D] font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer hover:brightness-105"
                  >
                    <Landmark className="w-4 h-4" />
                    Banka & Kredi Masasını Aç
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Holding Strategic Milestones */}
              <div className="bg-[#0C111B] border border-white/[0.08] rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-extrabold text-sm text-white flex items-center gap-2">
                    <Target className="w-4 h-4 text-[#38BDF8]" />
                    Holding Büyüme Yol Haritası
                  </h3>
                  <span className="text-[11px] font-mono font-bold text-[#0ECB81]">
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

          {/* Row 3: 4 Illustrated Interactive Holding Executive Department Cards */}
          <div className="bg-[#0C111B] border border-white/[0.08] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display font-extrabold text-base text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#FCD535]" />
                Holding Departmanları & Kurumsal Yükseltmeler
              </h2>
              <span className="px-2.5 py-1 rounded-lg bg-[#080C14] border border-white/[0.08] text-xs font-mono font-bold text-[#FCD535] tabular-nums">
                Toplam Seviye: {totalDeptLevels} / 20
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
              {HOLDING_DEPARTMENTS.map((dept) => {
                const Icon = DEPT_ICONS[dept.id];
                const curLvl = state.holdingDepartments?.[dept.id] ?? 0;
                const isMax = curLvl >= dept.maxLevel;
                const upgradeCost = getDepartmentUpgradeCost(dept.baseCostTry, curLvl);
                const canAfford = state.cashTry >= upgradeCost;
                const deptArt =
                  dept.id === 'treasury'
                    ? APP_IMAGES.bankVault
                    : dept.id === 'rd'
                      ? APP_IMAGES.quantDesk
                      : dept.id === 'energy'
                        ? APP_IMAGES.companyEnergy
                        : APP_IMAGES.hrTeamOffice;

                return (
                  <div
                    key={dept.id}
                    className="group rounded-2xl bg-[#080C14] border border-white/[0.08] hover:border-white/20 overflow-hidden flex flex-col justify-between transition-all"
                  >
                    <div>
                      <div className="relative h-24 overflow-hidden border-b border-white/[0.07]">
                        <img
                          src={deptArt}
                          alt={dept.name}
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#080C14] via-[#080C14]/55 to-transparent" />
                        <div className="relative z-10 h-full p-3 flex items-end justify-between">
                          <span
                            className="w-8 h-8 rounded-lg flex items-center justify-center backdrop-blur-sm border border-white/15"
                            style={{ backgroundColor: `${dept.accent}24`, color: dept.accent }}
                          >
                            <Icon className="w-4 h-4" />
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-[#070B13]/85 border border-white/12 font-mono text-[11px] font-extrabold text-white tabular-nums">
                            Sv. {curLvl}/{dept.maxLevel}
                          </span>
                        </div>
                      </div>

                      <div className="p-3.5 space-y-2.5">
                        <div>
                          <div className="font-display font-extrabold text-sm text-white">{dept.name}</div>
                          <div className="text-[11px] font-semibold mt-0.5" style={{ color: dept.accent }}>
                            {dept.effectPerLevelLabel}
                          </div>
                        </div>

                        <div className="grid grid-cols-5 gap-1">
                          {[0, 1, 2, 3, 4].map((seg) => (
                            <div
                              key={seg}
                              className="h-1.5 rounded-full transition-colors"
                              style={{
                                backgroundColor: seg < curLvl ? dept.accent : 'rgba(255,255,255,0.08)',
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="px-3.5 pb-3.5">
                      <button
                        type="button"
                        disabled={isMax || !canAfford}
                        onClick={() => upgradeHoldingDepartment(dept.id)}
                        className={`w-full py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer disabled:cursor-default ${
                          isMax
                            ? 'bg-[#0ECB81]/15 text-[#0ECB81] border border-[#0ECB81]/30'
                            : canAfford
                              ? 'gold-gradient text-[#07090D] hover:brightness-105'
                              : 'bg-white/[0.04] border border-white/[0.08] text-[#6E7A8D]'
                        }`}
                      >
                        {isMax
                          ? 'Maksimum Seviye ✓'
                          : `Yükselt · ${formatMoney(
                              upgradeCost,
                              state.currency,
                              state.usdTryRate,
                              true
                            )}`}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {subTab === 'zncfinance' && (
        <ZncFinanceView
          engine={engine}
          initialView={zncView}
          onNavigateHoldingTab={setSubTab}
        />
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
