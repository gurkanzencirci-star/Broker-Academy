import { HoldingDeptId } from '../types';

export interface HoldingDepartmentDef {
  id: HoldingDeptId;
  name: string;
  subtitle: string;
  description: string;
  effectPerLevelLabel: string;
  baseCostTry: number;
  maxLevel: number;
  accent: string;
}

export const HOLDING_DEPARTMENTS: HoldingDepartmentDef[] = [
  {
    id: 'treasury',
    name: 'Hazine & Finans Departmanı',
    subtitle: 'Banka İlişkileri & Kredi Optimizasyonu',
    description:
      'Kurumsal bankalarla protokol imzalayarak kredi limitini genişletir ve çekilen kredilerde faiz & dosya masrafı indirimi sağlar.',
    effectPerLevelLabel: '+%15 Kredi Limiti · -%8 Faiz İndirimi / Sv.',
    baseCostTry: 120_000,
    maxLevel: 5,
    accent: '#FCD535',
  },
  {
    id: 'rd',
    name: 'Ar-Ge & Algoritma Merkezi',
    subtitle: 'Yapay Zekâ Sinyal & Ekip Verimliliği',
    description:
      'Maaşlı trader ekibine kantitatif analiz altyapısı sunarak günlük otomatik işlem performansını yükseltir.',
    effectPerLevelLabel: '+%6 Çalışan Kâr Performansı / Sv.',
    baseCostTry: 160_000,
    maxLevel: 5,
    accent: '#38BDF8',
  },
  {
    id: 'energy',
    name: 'Güneş & Enerji Santrali',
    subtitle: 'Sıfır Karbon Mining Güç Altyapısı',
    description:
      'Mining çiftliğinin yüksek elektrik tüketimini yenilenebilir enerjiyle karşılayarak günlük enerji giderlerini kalıcı olarak düşürür.',
    effectPerLevelLabel: '-%15 Mining Elektrik Gideri / Sv.',
    baseCostTry: 140_000,
    maxLevel: 5,
    accent: '#0ECB81',
  },
  {
    id: 'pr',
    name: 'Kurumsal İtibar & PR Ofisi',
    subtitle: 'Marka Değeri & İştirak Geliri',
    description:
      'Holding iştiraklerinin ciro verimliliğini ve kurumsal danışmanlık yönetim gelirlerini kalıcı olarak artırır.',
    effectPerLevelLabel: '+%10 Şirket & Danışmanlık Geliri / Sv.',
    baseCostTry: 180_000,
    maxLevel: 5,
    accent: '#A78BFA',
  },
];

export function getDepartmentUpgradeCost(baseCostTry: number, currentLevel: number): number {
  return Math.round(baseCostTry * Math.pow(1.75, currentLevel));
}

export interface BankLoanOffer {
  id: string;
  bankName: string;
  bankCode: string;
  loanType: string;
  tagline: string;
  dailyInterestRatePct: number;
  originationFeePct: number;
  minCreditScore: number;
  defaultTermDays: number;
  availableTerms: number[];
  maxShareOfLimit: number; // e.g., 1.0 = up to 100% of available limit
  accent: string;
  highlights: string[];
}

export const BANK_LOAN_OFFERS: BankLoanOffer[] = [
  {
    id: 'anadolu_ticaret',
    bankName: 'Anadolu Ticaret Bankası',
    bankCode: 'ATB',
    loanType: 'Kurumsal İşletme Sermayesi Kredisi',
    tagline: 'Dengeli faiz, esnek vade ve erken kapama avantajı',
    dailyInterestRatePct: 0.13,
    originationFeePct: 0.5,
    minCreditScore: 650,
    defaultTermDays: 30,
    availableTerms: [15, 30, 60],
    maxShareOfLimit: 0.85,
    accent: '#0ECB81',
    highlights: ['Erken kapamada ceza yok', 'Zamanında taksitte +Kredi Notu'],
  },
  {
    id: 'bogazici_yatirim',
    bankName: 'Boğaziçi Yatırım Bankası',
    bankCode: 'BYB',
    loanType: 'Holding Büyüme & İştirak Kredisi',
    tagline: 'Yüksek limitli şirket satın alma ve departman genişleme finansmanı',
    dailyInterestRatePct: 0.15,
    originationFeePct: 0.65,
    minCreditScore: 720,
    defaultTermDays: 60,
    availableTerms: [30, 60, 90],
    maxShareOfLimit: 1.0,
    accent: '#FCD535',
    highlights: ['Kullanılabilir limitin %100\'ü', '90 güne kadar uzun vade'],
  },
  {
    id: 'global_hazine',
    bankName: 'Global Finans & Hazine',
    bankCode: 'GFH',
    loanType: 'Anında Likidite & Trading Kredisi',
    tagline: 'Düşük kredi notu şartıyla hızlı piyasa fırsatı finansmanı',
    dailyInterestRatePct: 0.22,
    originationFeePct: 0.8,
    minCreditScore: 550,
    defaultTermDays: 15,
    availableTerms: [10, 15, 30],
    maxShareOfLimit: 0.65,
    accent: '#38BDF8',
    highlights: ['Anında kefilsiz onay', 'Kısa vadeli fırsat finansmanı'],
  },
  {
    id: 'merkez_kalkinma',
    bankName: 'Merkez Kalkınma Fonu',
    bankCode: 'MKF',
    loanType: 'Sübvansiyonlu Mining & Teknoloji Kredisi',
    tagline: 'Yüksek kredi notlu elit holdinglere özel en düşük faiz oranı',
    dailyInterestRatePct: 0.09,
    originationFeePct: 0.25,
    minCreditScore: 800,
    defaultTermDays: 90,
    availableTerms: [30, 60, 90],
    maxShareOfLimit: 1.0,
    accent: '#A78BFA',
    highlights: ['En düşük faiz (%0,09/gün)', 'Minimum dosya masrafı'],
  },
];

export interface HoldingGradeInfo {
  grade: string;
  tierIndex: number;
  nextThresholdTry: number;
  badgeColor: string;
}

export function getHoldingGrade(
  netWorthTry: number,
  empireValueTry: number,
  employeeCount: number
): HoldingGradeInfo {
  const score = netWorthTry * 0.6 + empireValueTry * 0.4 + employeeCount * 75_000;
  if (score >= 25_000_000) {
    return {
      grade: 'Global Finans Konglomerası',
      tierIndex: 5,
      nextThresholdTry: 50_000_000,
      badgeColor: '#FCD535',
    };
  }
  if (score >= 8_000_000) {
    return {
      grade: 'Uluslararası Holding A.Ş.',
      tierIndex: 4,
      nextThresholdTry: 25_000_000,
      badgeColor: '#A78BFA',
    };
  }
  if (score >= 2_500_000) {
    return {
      grade: 'Büyük Ölçekli Holding A.Ş.',
      tierIndex: 3,
      nextThresholdTry: 8_000_000,
      badgeColor: '#0ECB81',
    };
  }
  if (score >= 950_000) {
    return {
      grade: 'Yatırım & Portföy A.Ş.',
      tierIndex: 2,
      nextThresholdTry: 2_500_000,
      badgeColor: '#38BDF8',
    };
  }
  return {
    grade: 'Butik Broker & Girişim',
    tierIndex: 1,
    nextThresholdTry: 950_000,
    badgeColor: '#B7BDC6',
  };
}
