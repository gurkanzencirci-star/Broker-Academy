export interface CashflowVentureDef {
  id: string;
  nameTr: string;
  nameEn: string;
  sectorTr: string;
  sectorEn: string;
  descTr: string;
  descEn: string;
  baseCostTry: number;
  baseIncomePerMinTry: number;
  managerCostTry: number;
  accent: string;
  iconKey:
    | 'ecom'
    | 'saas'
    | 'media'
    | 'logistics'
    | 'solar'
    | 'hotel'
    | 'fintech'
    | 'jet'
    | 'cloud'
    | 'biotech';
}

export interface FlashDealTemplate {
  id: string;
  titleTr: string;
  titleEn: string;
  categoryTr: string;
  categoryEn: string;
  investTry: number;
  minProfitPct: number;
  maxProfitPct: number;
  durationSec: number;
  accent: string;
}

export interface BillionaireRival {
  id: string;
  name: string;
  titleTr: string;
  titleEn: string;
  country: string;
  netWorthTry: number;
}

export const CASHFLOW_VENTURES: CashflowVentureDef[] = [
  {
    id: 'v_ecom',
    nameTr: 'Global E-Ticaret & Dropshipping Markası',
    nameEn: 'Global E-Commerce & Brand Store',
    sectorTr: 'Dijital Perakende',
    sectorEn: 'Digital Retail',
    descTr: 'Avrupa ve ABD’ye 7/24 otomatik sipariş akışıyla yüksek marjlı nakit üretir.',
    descEn: 'Generates high-margin automated 24/7 orders across EU & US markets.',
    baseCostTry: 120_000,
    baseIncomePerMinTry: 6_500,
    managerCostTry: 450_000,
    accent: '#0ECB81',
    iconKey: 'ecom',
  },
  {
    id: 'v_media',
    nameTr: 'YouTube & Finans Medya Ağı',
    nameEn: 'YouTube & Finance Media Network',
    sectorTr: 'İçerik & Sponsorluk',
    sectorEn: 'Creator & Sponsorships',
    descTr: 'Reklam geliri, global sponsorluk ve canlı yayın abonelikleriyle nakit akar.',
    descEn: 'Monetizes global CPM ad revenue, sponsorships and live memberships.',
    baseCostTry: 280_000,
    baseIncomePerMinTry: 14_000,
    managerCostTry: 900_000,
    accent: '#F6465D',
    iconKey: 'media',
  },
  {
    id: 'v_saas',
    nameTr: 'Yapay Zeka & SaaS Yazılım Stüdyosu',
    nameEn: 'AI & SaaS Product Studio',
    sectorTr: 'Teknoloji Aboneliği',
    sectorEn: 'Recurring Tech MRR',
    descTr: 'Kurumsal müşterilerden aylık düzenli SaaS abonelik geliri (MRR) toplar.',
    descEn: 'Collects sticky recurring enterprise SaaS subscription revenue.',
    baseCostTry: 650_000,
    baseIncomePerMinTry: 31_000,
    managerCostTry: 1_900_000,
    accent: '#38BDF8',
    iconKey: 'saas',
  },
  {
    id: 'v_logistics',
    nameTr: 'Ekspres Kargo & Lojistik Filosu',
    nameEn: 'Express Freight & Logistics Fleet',
    sectorTr: 'Tedarik Zinciri',
    sectorEn: 'Supply Chain',
    descTr: 'Liman-depo taşımacılığı ve uluslararası konteyner navlun gelirleri.',
    descEn: 'Port-to-warehouse delivery and international container freight income.',
    baseCostTry: 1_450_000,
    baseIncomePerMinTry: 68_000,
    managerCostTry: 4_200_000,
    accent: '#F59E0B',
    iconKey: 'logistics',
  },
  {
    id: 'v_solar',
    nameTr: 'Güneş & Rüzgar Enerji Santrali',
    nameEn: 'Solar & Wind Power Plant',
    sectorTr: 'Yenilenebilir Enerji',
    sectorEn: 'Clean Energy',
    descTr: 'Devlet alım garantili megavat elektrik satışı ile kesintisiz nakit.',
    descEn: 'Grid-guaranteed megawatt power sales with predictable yield.',
    baseCostTry: 3_200_000,
    baseIncomePerMinTry: 145_000,
    managerCostTry: 8_800_000,
    accent: '#FCD535',
    iconKey: 'solar',
  },
  {
    id: 'v_hotel',
    nameTr: 'Bodrum & Monaco Butik Otel Zinciri',
    nameEn: 'Mediterranean Luxury Hotel Chain',
    sectorTr: 'Turizm & Konaklama',
    sectorEn: 'Luxury Hospitality',
    descTr: 'Yüksek sezon VIP süit rezervasyonları ve özel beach club hasılatı.',
    descEn: 'High-season VIP suite bookings and private beach club cashflow.',
    baseCostTry: 6_800_000,
    baseIncomePerMinTry: 295_000,
    managerCostTry: 16_500_000,
    accent: '#EC4899',
    iconKey: 'hotel',
  },
  {
    id: 'v_fintech',
    nameTr: 'Fintech & Global Ödeme Kuruluşu',
    nameEn: 'Fintech & Global Payments Gateway',
    sectorTr: 'Finansal Altyapı',
    sectorEn: 'Financial Rails',
    descTr: 'Milyonlarca sanal POS ve kripto-fiat transferinden komisyon toplar.',
    descEn: 'Captures interchange fees across millions of global card & wallet transfers.',
    baseCostTry: 14_000_000,
    baseIncomePerMinTry: 590_000,
    managerCostTry: 32_000_000,
    accent: '#A78BFA',
    iconKey: 'fintech',
  },
  {
    id: 'v_jet',
    nameTr: 'Özel Jet & Süperyat Charter Filosu',
    nameEn: 'Private Jet & Superyacht Charter',
    sectorTr: 'Ultra Lüks Ulaşım',
    sectorEn: 'Ultra-Luxury Aviation',
    descTr: 'Milyarderlere saatlik özel jet ve Akdeniz yat kiralama hizmetleri.',
    descEn: 'Hourly private aviation and Mediterranean superyacht charters.',
    baseCostTry: 28_000_000,
    baseIncomePerMinTry: 1_180_000,
    managerCostTry: 64_000_000,
    accent: '#38BDF8',
    iconKey: 'jet',
  },
  {
    id: 'v_cloud',
    nameTr: 'H100 GPU Bulut & Veri Merkezi',
    nameEn: 'GPU Cloud & AI Data Center',
    sectorTr: 'Yapay Zeka Altyapısı',
    sectorEn: 'AI Infrastructure',
    descTr: 'Küresel teknoloji devlerine yüksek hızlı GPU hesaplama kapasitesi kiralar.',
    descEn: 'Leases ultra-dense AI compute clusters to global tech giants.',
    baseCostTry: 58_000_000,
    baseIncomePerMinTry: 2_450_000,
    managerCostTry: 120_000_000,
    accent: '#0ECB81',
    iconKey: 'cloud',
  },
  {
    id: 'v_biotech',
    nameTr: 'Küresel Biyoteknoloji & Patent Labı',
    nameEn: 'Global Biotech & Patent Labs',
    sectorTr: 'Sağlık & Patent',
    sectorEn: 'Biotech Royalties',
    descTr: 'Yeni nesil tıbbi patent lisanslarıyla devasa küresel telif geliri üretir.',
    descEn: 'Collects global pharmaceutical licensing and patent royalties.',
    baseCostTry: 115_000_000,
    baseIncomePerMinTry: 4_800_000,
    managerCostTry: 240_000_000,
    accent: '#FCD535',
    iconKey: 'biotech',
  },
];

export const FLASH_DEAL_TEMPLATES: FlashDealTemplate[] = [
  {
    id: 'fd_btc_arb',
    titleTr: 'BTC/USDT Borsa Makas Arbitrajı',
    titleEn: 'BTC/USDT Cross-Exchange Arbitrage',
    categoryTr: 'Anlık Arbitraj',
    categoryEn: 'Live Arbitrage',
    investTry: 150_000,
    minProfitPct: 4.5,
    maxProfitPct: 9.5,
    durationSec: 45,
    accent: '#FCD535',
  },
  {
    id: 'fd_gold_spread',
    titleTr: 'Kapalıçarşı — Ons Altın Spread Fırsatı',
    titleEn: 'Bullion Physical vs Spot Gold Spread',
    categoryTr: 'Emtia Arbitrajı',
    categoryEn: 'Commodity Arb',
    investTry: 250_000,
    minProfitPct: 3.8,
    maxProfitPct: 8.2,
    durationSec: 45,
    accent: '#F59E0B',
  },
  {
    id: 'fd_bist_block',
    titleTr: 'BIST 30 Kurumsal Blok Hisse İskontosu',
    titleEn: 'BIST 30 Institutional Block Discount',
    categoryTr: 'Borsa Fırsatı',
    categoryEn: 'Block Deal',
    investTry: 400_000,
    minProfitPct: 5.0,
    maxProfitPct: 11.0,
    durationSec: 40,
    accent: '#0ECB81',
  },
  {
    id: 'fd_pre_ipo',
    titleTr: 'Pre-IPO Yapay Zeka Hissesi Özel Tahsis',
    titleEn: 'Pre-IPO AI Unicorn Allocation',
    categoryTr: 'Özel Sermaye',
    categoryEn: 'Private Equity',
    investTry: 800_000,
    minProfitPct: 7.5,
    maxProfitPct: 15.0,
    durationSec: 50,
    accent: '#38BDF8',
  },
  {
    id: 'fd_container',
    titleTr: 'Rotterdam–İstanbul Konteyner Navlun İhalesi',
    titleEn: 'Rotterdam–Istanbul Container Charter',
    categoryTr: 'Lojistik İhale',
    categoryEn: 'Freight Tender',
    investTry: 320_000,
    minProfitPct: 5.5,
    maxProfitPct: 10.5,
    durationSec: 45,
    accent: '#A78BFA',
  },
  {
    id: 'fd_yali_auction',
    titleTr: 'Boğaz Hattı Ticari Gayrimenkul Flaş Devir',
    titleEn: 'Bosphorus Commercial Property Flash Flip',
    categoryTr: 'Emlak Flaş',
    categoryEn: 'Real Estate Flip',
    investTry: 1_200_000,
    minProfitPct: 6.5,
    maxProfitPct: 13.5,
    durationSec: 55,
    accent: '#EC4899',
  },
];

export const BILLIONAIRE_RIVALS: BillionaireRival[] = [
  { id: 'r1', name: 'Kerem Demir', titleTr: 'BIST Aktif Trader', titleEn: 'BIST Active Trader', country: 'TR', netWorthTry: 1_200_000 },
  { id: 'r2', name: 'Sofia Rossi', titleTr: 'Milano Moda Yatırımcısı', titleEn: 'Milan Fashion Investor', country: 'IT', netWorthTry: 3_500_000 },
  { id: 'r3', name: 'Emre Karahan', titleTr: 'Kripto Fon Yöneticisi', titleEn: 'Crypto Fund Manager', country: 'TR', netWorthTry: 8_500_000 },
  { id: 'r4', name: 'Marcus Vance', titleTr: 'Londra Hedge Fund Ortağı', titleEn: 'London Hedge Fund Partner', country: 'UK', netWorthTry: 22_000_000 },
  { id: 'r5', name: 'Leyla Alkan', titleTr: 'Enerji & Liman Holding CEO', titleEn: 'Energy & Port Holding CEO', country: 'TR', netWorthTry: 55_000_000 },
  { id: 'r6', name: 'Henrik Weber', titleTr: 'Frankfurt Sanayi Baronu', titleEn: 'Frankfurt Industrialist', country: 'DE', netWorthTry: 140_000_000 },
  { id: 'r7', name: 'Elena Morales', titleTr: 'La Liga Kulüp Hissedarı', titleEn: 'La Liga Club Shareholder', country: 'ES', netWorthTry: 340_000_000 },
  { id: 'r8', name: 'Hakan Soylu', titleTr: 'Anadolu Telekom & Banka', titleEn: 'Telecom & Banking Tycoon', country: 'TR', netWorthTry: 850_000_000 },
  { id: 'r9', name: 'Arthur Sterling', titleTr: 'Mayfair Özel Sermaye Lideri', titleEn: 'Mayfair Private Equity Titan', country: 'UK', netWorthTry: 2_400_000_000 },
  { id: 'r10', name: 'Kenji Takahashi', titleTr: 'Tokyo AI & Robotik İmparatoru', titleEn: 'Tokyo AI & Robotics Emperor', country: 'JP', netWorthTry: 7_500_000_000 },
  { id: 'r11', name: 'Alexander Kronos', titleTr: 'Küresel Zirve #1 Milyarder', titleEn: 'Global #1 Apex Billionaire', country: 'US', netWorthTry: 25_000_000_000 },
];

export function getVentureUpgradeCost(baseCost: number, currentLevel: number): number {
  return Math.round(baseCost * Math.pow(1.42, currentLevel));
}

export function getVentureIncomePerMin(basePerMin: number, level: number): number {
  if (level <= 0) return 0;
  return Math.round(basePerMin * level * (1 + Math.floor(level / 5) * 0.25));
}
