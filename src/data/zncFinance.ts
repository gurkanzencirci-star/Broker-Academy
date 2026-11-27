import {
  BrokerageActivityLog,
  BrokerageDirectorRole,
  BrokerageListedAsset,
  BrokerageListingApplication,
  BrokerageManagerId,
  ZncDeskId,
  ZncFinanceState,
} from '../types';

export interface ZncLicenseTierDef {
  tier: number;
  nameTr: string;
  nameEn: string;
  subtitleTr: string;
  subtitleEn: string;
  upgradeCostTry: number;
  baseDailyVolumeTry: number;
  traderCap: number;
  volumeMultiplier: number;
  badgeTr: string;
  badgeEn: string;
}

export interface ZncDeskDef {
  id: ZncDeskId;
  nameTr: string;
  nameEn: string;
  descTr: string;
  descEn: string;
  baseCostTry: number;
  dailyVolumePerLvlTry: number;
  flatDailyIncomePerLvlTry: number;
  traderAttractPerLvl: number;
  maxLevel: number;
  accent: 'gold' | 'emerald' | 'sky' | 'violet' | 'amber' | 'rose';
}

export interface BrokerageManagerDef {
  id: BrokerageManagerId;
  name: string;
  titleTr: string;
  titleEn: string;
  bioTr: string;
  bioEn: string;
  specialtyTr: string;
  specialtyEn: string;
  hireCostTry: number;
  dailySalaryTry: number;
  avatarColor: string;
  volumeMult: number;
  traderGrowthMult: number;
  listingFeeMult: number;
  complianceBonusPerDay: number;
  salaryDiscountPct: number;
}

export interface BrokerageDirectorDef {
  role: BrokerageDirectorRole;
  nameTr: string;
  nameEn: string;
  titleTr: string;
  titleEn: string;
  descTr: string;
  descEn: string;
  baseHireCostTry: number;
  dailySalaryPerLvlTry: number;
  maxLevel: number;
  accent: string;
}

export const ZNC_ESTABLISH_COST_TRY = 180_000;

export const ZNC_LICENSE_TIERS: ZncLicenseTierDef[] = [
  {
    tier: 1,
    nameTr: 'SPK Tip-1 Aracı Kurum',
    nameEn: 'Tier-1 Licensed Brokerage',
    subtitleTr: 'BIST hisse, fon ve yerel spot emir iletim yetkisi',
    subtitleEn: 'Local equity, fund & spot order routing license',
    upgradeCostTry: 0,
    baseDailyVolumeTry: 8_500_000,
    traderCap: 2_500,
    volumeMultiplier: 1.0,
    badgeTr: 'Lisans 1',
    badgeEn: 'License 1',
  },
  {
    tier: 2,
    nameTr: 'BIST & VİOP Yetkili Borsa',
    nameEn: 'Equities & Derivatives Exchange',
    subtitleTr: 'Kaldıraçlı vadeli işlem, teminat takas ve halka arz konsorsiyumu',
    subtitleEn: 'Leveraged futures clearing & IPO consortium authority',
    upgradeCostTry: 850_000,
    baseDailyVolumeTry: 32_000_000,
    traderCap: 12_000,
    volumeMultiplier: 1.45,
    badgeTr: 'Lisans 2',
    badgeEn: 'License 2',
  },
  {
    tier: 3,
    nameTr: 'Küresel Kripto & Forex Borsası',
    nameEn: 'Global Crypto & Forex Exchange',
    subtitleTr: '7/24 küresel kripto eşleştirme motoru, Forex likidite köprüsü ve saklama kasası',
    subtitleEn: '24/7 global crypto matching engine, FX liquidity & custody vault',
    upgradeCostTry: 3_200_000,
    baseDailyVolumeTry: 115_000_000,
    traderCap: 65_000,
    volumeMultiplier: 2.15,
    badgeTr: 'Lisans 3',
    badgeEn: 'License 3',
  },
  {
    tier: 4,
    nameTr: 'ZncFinance Global Exchange Holding',
    nameEn: 'ZncFinance Global Exchange Holding',
    subtitleTr: 'Kurumsal piyasa yapıcılık, Wall Street & Londra API bağlantısı ve küresel takas ağı',
    subtitleEn: 'Institutional market-making, Wall Street & London prime API network',
    upgradeCostTry: 12_500_000,
    baseDailyVolumeTry: 420_000_000,
    traderCap: 250_000,
    volumeMultiplier: 3.2,
    badgeTr: 'Zirve Lisans',
    badgeEn: 'Apex License',
  },
];

export const ZNC_DESKS: ZncDeskDef[] = [
  {
    id: 'spotDesk',
    nameTr: 'Spot & Hisse Emir Masası',
    nameEn: 'Spot & Equity Order Desk',
    descTr: 'BIST, ABD hisseleri ve kripto spot alım-satımlarından yüksek hacimli aracılık komisyonu üretir.',
    descEn: 'Generates high-volume brokerage fees from equities and crypto spot order flow.',
    baseCostTry: 110_000,
    dailyVolumePerLvlTry: 4_800_000,
    flatDailyIncomePerLvlTry: 6_500,
    traderAttractPerLvl: 320,
    maxLevel: 12,
    accent: 'emerald',
  },
  {
    id: 'futuresPool',
    nameTr: 'Vadeli İşlem & Kaldıraç Havuzu',
    nameEn: 'Futures & Leverage Pool',
    descTr: 'Kaldıraçlı Long/Short işlemlerden fonlama ücreti ve spread geliri toplar.',
    descEn: 'Captures funding fees and spreads from leveraged Long/Short traders.',
    baseCostTry: 195_000,
    dailyVolumePerLvlTry: 9_200_000,
    flatDailyIncomePerLvlTry: 12_800,
    traderAttractPerLvl: 480,
    maxLevel: 12,
    accent: 'gold',
  },
  {
    id: 'ipoUnderwriting',
    nameTr: 'Halka Arz & Kurumsal Finans',
    nameEn: 'IPO Underwriting & Advisory',
    descTr: 'Şirketlerin borsaya açılma süreçlerine liderlik ederek yüksek kurumsal komisyon kazanır.',
    descEn: 'Leads corporate IPO offerings for premium institutional underwriting fees.',
    baseCostTry: 320_000,
    dailyVolumePerLvlTry: 7_500_000,
    flatDailyIncomePerLvlTry: 24_000,
    traderAttractPerLvl: 260,
    maxLevel: 10,
    accent: 'sky',
  },
  {
    id: 'cryptoCustody',
    nameTr: 'Kripto Saklama & Staking Kasası',
    nameEn: 'Crypto Custody & Staking Vault',
    descTr: 'Kurumsal müşterilerin dijital varlıklarını soğuk cüzdanda saklayıp staking payı alır.',
    descEn: 'Secures institutional digital assets in cold vaults and earns staking yields.',
    baseCostTry: 260_000,
    dailyVolumePerLvlTry: 8_400_000,
    flatDailyIncomePerLvlTry: 18_500,
    traderAttractPerLvl: 420,
    maxLevel: 10,
    accent: 'violet',
  },
  {
    id: 'marketMaker',
    nameTr: 'Algoritmik Piyasa Yapıcı',
    nameEn: 'Algorithmic Market Maker',
    descTr: 'Emir defterine mikrosaniye hızında likidite sağlayarak her eşleşmeden spread kârı yazar.',
    descEn: 'Provides microsecond order-book liquidity and captures bid-ask spread profit.',
    baseCostTry: 440_000,
    dailyVolumePerLvlTry: 16_000_000,
    flatDailyIncomePerLvlTry: 32_000,
    traderAttractPerLvl: 540,
    maxLevel: 10,
    accent: 'amber',
  },
  {
    id: 'primeApi',
    nameTr: 'VIP Kurumsal API & Özel Bankacılık',
    nameEn: 'VIP Institutional API & Prime Desk',
    descTr: 'Hedge fonlara ve balina yatırımcılara düşük gecikmeli VIP hat kiralayarak düzenli gelir sağlar.',
    descEn: 'Rents ultra-low-latency prime feeds to hedge funds and whale desks.',
    baseCostTry: 680_000,
    dailyVolumePerLvlTry: 24_000_000,
    flatDailyIncomePerLvlTry: 48_000,
    traderAttractPerLvl: 720,
    maxLevel: 10,
    accent: 'rose',
  },
];

export const BROKERAGE_MANAGERS: BrokerageManagerDef[] = [
  {
    id: 'gm_hakan',
    name: 'Hakan Erdem',
    titleTr: 'Genel Müdür · Eski BIST & SPK Direktörü',
    titleEn: 'Managing Director · Ex-Exchange & Regulator',
    bioTr: '20 yıllık sermaye piyasası ve denetim tecrübesi. Riskli tokenları otomatik izlemeye alır, kurumu SPK cezalarından korur ve halka arz komisyonlarını büyütür.',
    bioEn: '20 years in capital markets governance. Automatically flags risky tokens, shields against regulatory fines, and grows listing income.',
    specialtyTr: '+%15 Listeleme Geliri · +3 SPK Uyum/Gün · Otomatik Riskli Delist',
    specialtyEn: '+15% Listing Fees · +3 Compliance/Day · Auto Risky Delist',
    hireCostTry: 120_000,
    dailySalaryTry: 8_500,
    avatarColor: '#0284C7',
    volumeMult: 1.12,
    traderGrowthMult: 1.15,
    listingFeeMult: 1.15,
    complianceBonusPerDay: 3,
    salaryDiscountPct: 0,
  },
  {
    id: 'gm_selin',
    name: 'Selin Karahan',
    titleTr: 'Genel Müdür · Quant & HFT Borsa Mimarı',
    titleEn: 'Managing Director · Quant & HFT Architect',
    bioTr: 'Londra ve İstanbul kurumsal masalarını yönetti. Emir defteri derinliğini ve piyasa yapıcılık hacmini agresif biçimde ölçekler.',
    bioEn: 'Former institutional desk head. Aggressively scales order-book liquidity and algorithmic market-making throughput.',
    specialtyTr: '+%28 Borsa Hacmi · +18% Komisyon Verimi · Ultra Düşük Gecikme',
    specialtyEn: '+28% Exchange Volume · +18% Fee Efficiency · Ultra-Low Latency',
    hireCostTry: 210_000,
    dailySalaryTry: 13_500,
    avatarColor: '#7C3AED',
    volumeMult: 1.28,
    traderGrowthMult: 1.18,
    listingFeeMult: 1.1,
    complianceBonusPerDay: 1,
    salaryDiscountPct: 0,
  },
  {
    id: 'gm_kerim',
    name: 'Kerim Alptekin',
    titleTr: 'Genel Müdür · Global Kripto & Büyüme Lideri',
    titleEn: 'Managing Director · Global Crypto & Growth',
    bioTr: 'Hızlı listeleme ve viral yatırımcı kazanımı uzmanı. Yeni projelerden yüksek listeleme ücreti toplar ve günlük aktif yatırımcı sayısını patlatır.',
    bioEn: 'Specialist in rapid token listings and global user acquisition. Maximizes listing fee capture and daily trader signups.',
    specialtyTr: '+%38 Yatırımcı Büyümesi · +%30 Listeleme Ücreti · Hızlı Onay',
    specialtyEn: '+38% Trader Growth · +30% Listing Fees · Fast-Track Approvals',
    hireCostTry: 185_000,
    dailySalaryTry: 11_500,
    avatarColor: '#D97706',
    volumeMult: 1.2,
    traderGrowthMult: 1.38,
    listingFeeMult: 1.3,
    complianceBonusPerDay: 0,
    salaryDiscountPct: 0,
  },
  {
    id: 'gm_ayse',
    name: 'Ayşe Demirsoy',
    titleTr: 'Genel Müdür · Kurumsal Hazine & Risk CFO',
    titleEn: 'Managing Director · Corporate Treasury & Risk',
    bioTr: 'Bilanço ve operasyon disiplini odaklı yönetici. Tüm aracı kurum ekip maaşlarını %25 düşürür, sigorta fonu verimini ve temettü nakit akışını yükseltir.',
    bioEn: 'Focused on balance-sheet discipline. Cuts brokerage executive payroll by 25% while boosting treasury yield and risk stability.',
    specialtyTr: '-%25 Ekip Maaş Maliyeti · +%18 Hacim · +2 SPK Uyum/Gün',
    specialtyEn: '-25% Team Payroll · +18% Volume · +2 Compliance/Day',
    hireCostTry: 165_000,
    dailySalaryTry: 9_800,
    avatarColor: '#059669',
    volumeMult: 1.18,
    traderGrowthMult: 1.12,
    listingFeeMult: 1.12,
    complianceBonusPerDay: 2,
    salaryDiscountPct: 25,
  },
];

export const BROKERAGE_DIRECTORS: BrokerageDirectorDef[] = [
  {
    role: 'listing',
    nameTr: 'Emre Yılmazer',
    nameEn: 'Emre Yilmazer',
    titleTr: 'Listeleme & Delist Komitesi Başkanı',
    titleEn: 'Head of Listing & Delisting Committee',
    descTr: 'Yeni hisse/coin başvurularını denetler, sahte projeleri işaretler, listeleme ücreti gelirini seviye başına +%12 artırır ve aktif varlık kapasitesini genişletir.',
    descEn: 'Audits token/equity applications, flags rug-pulls, boosts listing fees by +12%/lvl and expands active listing slots.',
    baseHireCostTry: 75_000,
    dailySalaryPerLvlTry: 3_200,
    maxLevel: 5,
    accent: '#FCD535',
  },
  {
    role: 'risk',
    nameTr: 'Deniz Aksoy',
    nameEn: 'Deniz Aksoy',
    titleTr: 'Baş Risk & Likidite Direktörü (CRO)',
    titleEn: 'Chief Risk & Liquidity Officer (CRO)',
    descTr: 'Yüksek kaldıraçlı müşteri pozisyonlarını dengeler, likidite derinliğini artırır ve 50x–125x kaldıraç yetkisini güvenli biçimde açar.',
    descEn: 'Balances leveraged client exposure, deepens order books, and safely unlocks 50x–125x client leverage tiers.',
    baseHireCostTry: 85_000,
    dailySalaryPerLvlTry: 3_600,
    maxLevel: 5,
    accent: '#F6465D',
  },
  {
    role: 'compliance',
    nameTr: 'Av. Melis Arıkan',
    nameEn: 'Melis Arikan, LL.M.',
    titleTr: 'SPK Uyum, KYC & Hukuk Direktörü',
    titleEn: 'Chief Compliance & Regulatory Officer',
    descTr: 'Günlük SPK Uyum Puanını yükseltir, düzenleyici denetim cezalarını önler ve kurumsal fonların kurumunuza güvenmesini sağlar.',
    descEn: 'Elevates daily regulatory compliance score, prevents audit penalties, and builds institutional fund trust.',
    baseHireCostTry: 70_000,
    dailySalaryPerLvlTry: 2_900,
    maxLevel: 5,
    accent: '#0ECB81',
  },
  {
    role: 'cto',
    nameTr: 'Kaan Öztürk',
    nameEn: 'Kaan Ozturk',
    titleTr: 'Eşleştirme Motoru & Teknoloji CTO',
    titleEn: 'Matching Engine & Infrastructure CTO',
    descTr: 'Emir iletim gecikmesini düşürür (0.4 ms), algoritmik trader hacmini seviye başına +%10 büyütür ve %99.99 sistem kesintisizliği sağlar.',
    descEn: 'Cuts matching latency to 0.4ms, scales algorithmic order flow +10%/lvl, and maintains 99.99% uptime.',
    baseHireCostTry: 95_000,
    dailySalaryPerLvlTry: 4_100,
    maxLevel: 5,
    accent: '#38BDF8',
  },
  {
    role: 'vip',
    nameTr: 'Ceren Aydın',
    nameEn: 'Ceren Aydin',
    titleTr: 'VIP Kurumsal Müşteri & Büyüme Direktörü',
    titleEn: 'VP of Institutional VIP & Growth',
    descTr: 'Balina yatırımcıları ve aile ofislerini kuruma bağlar; günlük yeni yatırımcı girişini ve VIP komisyon hacmini hızlandırır.',
    descEn: 'Onboards whale accounts and family offices; accelerates daily trader signups and institutional fee flow.',
    baseHireCostTry: 80_000,
    dailySalaryPerLvlTry: 3_400,
    maxLevel: 5,
    accent: '#A855F7',
  },
];

export const INITIAL_LISTED_ASSETS: BrokerageListedAsset[] = [
  {
    id: 'la_btc',
    symbol: 'BTC',
    name: 'Bitcoin / TRY & USDT',
    category: 'Kripto',
    dailyVolumeTry: 4_200_000,
    liquidityScore: 99,
    riskScore: 14,
    status: 'active',
    listedDay: 1,
  },
  {
    id: 'la_eth',
    symbol: 'ETH',
    name: 'Ethereum / TRY & USDT',
    category: 'Kripto',
    dailyVolumeTry: 2_850_000,
    liquidityScore: 97,
    riskScore: 18,
    status: 'active',
    listedDay: 1,
  },
  {
    id: 'la_thyao',
    symbol: 'THYAO',
    name: 'Türk Hava Yolları A.O.',
    category: 'BIST',
    dailyVolumeTry: 3_100_000,
    liquidityScore: 95,
    riskScore: 12,
    status: 'active',
    listedDay: 1,
  },
  {
    id: 'la_garan',
    symbol: 'GARAN',
    name: 'Garanti BBVA',
    category: 'BIST',
    dailyVolumeTry: 2_300_000,
    liquidityScore: 94,
    riskScore: 15,
    status: 'active',
    listedDay: 1,
  },
  {
    id: 'la_gautry',
    symbol: 'GAUTRY',
    name: 'Gram Altın Spot / TRY',
    category: 'Emtia',
    dailyVolumeTry: 2_650_000,
    liquidityScore: 96,
    riskScore: 8,
    status: 'active',
    listedDay: 1,
  },
  {
    id: 'la_nvda',
    symbol: 'NVDA',
    name: 'NVIDIA Corp. (ABD)',
    category: 'Küresel',
    dailyVolumeTry: 2_900_000,
    liquidityScore: 95,
    riskScore: 22,
    status: 'active',
    listedDay: 1,
  },
  {
    id: 'la_zrug',
    symbol: 'MOONX',
    name: 'MoonX Hyper Meme Token',
    category: 'Meme / Yüksek Risk',
    dailyVolumeTry: 420_000,
    liquidityScore: 24,
    riskScore: 84,
    status: 'monitoring',
    listedDay: 1,
  },
];

export const LISTING_CANDIDATE_POOL: BrokerageListingApplication[] = [
  {
    id: 'app_sol',
    symbol: 'SOL',
    name: 'Solana Network',
    category: 'Kripto',
    listingFeeTry: 145_000,
    estDailyVolumeTry: 3_600_000,
    auditScore: 92,
    riskScore: 24,
    riskNoteTr: 'Yüksek kurumsal talep, güçlü likidite ve temiz akıllı sözleşme denetimi.',
    riskNoteEn: 'High institutional demand, deep liquidity, and clean security audit.',
    recommended: 'approve',
  },
  {
    id: 'app_asels',
    symbol: 'ASELS',
    name: 'ASELSAN Elektronik',
    category: 'BIST',
    listingFeeTry: 165_000,
    estDailyVolumeTry: 3_400_000,
    auditScore: 98,
    riskScore: 10,
    riskNoteTr: 'BIST 30 lokomotif hissesi — SPK tam uyumlu ve düşük volatilite riski.',
    riskNoteEn: 'Flagship BIST 30 equity — full regulatory compliance and steady volume.',
    recommended: 'approve',
  },
  {
    id: 'app_pepe2',
    symbol: 'TURBO99',
    name: 'Turbo99 Inu Finance',
    category: 'Meme / Yüksek Risk',
    listingFeeTry: 260_000,
    estDailyVolumeTry: 1_950_000,
    auditScore: 28,
    riskScore: 86,
    riskNoteTr: 'Yüksek listeleme ücreti teklif ediyor ancak cüzdanların %62’si kurucu ekipte! SPK uyarısı riski yüksek.',
    riskNoteEn: 'High listing fee offer, but 62% of supply is held by insiders — high regulatory risk.',
    recommended: 'reject',
  },
  {
    id: 'app_avax',
    symbol: 'AVAX',
    name: 'Avalanche Subnet',
    category: 'Kripto',
    listingFeeTry: 125_000,
    estDailyVolumeTry: 2_500_000,
    auditScore: 90,
    riskScore: 27,
    riskNoteTr: 'Kurumsal RWA ortaklıkları güçlü, düzenli hacim akışı bekleniyor.',
    riskNoteEn: 'Strong institutional RWA partnerships with consistent spot & futures volume.',
    recommended: 'approve',
  },
  {
    id: 'app_aiai',
    symbol: 'NEURAI',
    name: 'Neural Compute AI',
    category: 'Yapay Zeka',
    listingFeeTry: 190_000,
    estDailyVolumeTry: 3_150_000,
    auditScore: 82,
    riskScore: 36,
    riskNoteTr: 'Yapay zeka GPU ağı tokenı. Orta volatilite, güçlü bireysel yatırımcı ilgisi.',
    riskNoteEn: 'AI GPU compute network token. Moderate volatility, strong retail interest.',
    recommended: 'approve',
  },
  {
    id: 'app_scamx',
    symbol: 'X1000G',
    name: 'X1000 Gold Pump',
    category: 'Meme / Yüksek Risk',
    listingFeeTry: 310_000,
    estDailyVolumeTry: 1_100_000,
    auditScore: 16,
    riskScore: 92,
    riskNoteTr: 'Denetim raporu eksik ve likidite kilidi yok! Listelenirse SPK uyum puanını hızla düşürür.',
    riskNoteEn: 'Missing audit and unlocked liquidity! Listing causes sharp compliance penalties.',
    recommended: 'reject',
  },
  {
    id: 'app_aapl',
    symbol: 'AAPL',
    name: 'Apple Inc. (NASDAQ)',
    category: 'Küresel',
    listingFeeTry: 220_000,
    estDailyVolumeTry: 4_500_000,
    auditScore: 99,
    riskScore: 9,
    riskNoteTr: 'Küresel teknoloji devi. VIP müşteriler için yüksek hacimli kurumsal çekim gücü.',
    riskNoteEn: 'Global mega-cap equity. Strong institutional pull for VIP accounts.',
    recommended: 'approve',
  },
  {
    id: 'app_kchol',
    symbol: 'KCHOL',
    name: 'Koç Holding A.Ş.',
    category: 'BIST',
    listingFeeTry: 155_000,
    estDailyVolumeTry: 2_950_000,
    auditScore: 97,
    riskScore: 11,
    riskNoteTr: 'Kurumsal yabancı yatırımcıların favorisi, yüksek itibar katkısı.',
    riskNoteEn: 'Institutional favorite with strong reputation and steady fee flow.',
    recommended: 'approve',
  },
  {
    id: 'app_xag',
    symbol: 'XAGTRY',
    name: 'Gümüş Ons & Gram ETF',
    category: 'Emtia',
    listingFeeTry: 115_000,
    estDailyVolumeTry: 2_100_000,
    auditScore: 95,
    riskScore: 14,
    riskNoteTr: 'Fiziki teminatlı gümüş ürünü — volatil günlerde korunma hacmi yaratır.',
    riskNoteEn: 'Physically backed silver product — drives hedging volume on volatile days.',
    recommended: 'approve',
  },
  {
    id: 'app_link',
    symbol: 'LINK',
    name: 'Chainlink Oracle',
    category: 'Kripto',
    listingFeeTry: 135_000,
    estDailyVolumeTry: 2_600_000,
    auditScore: 94,
    riskScore: 22,
    riskNoteTr: 'Bankalararası veri altyapısı — sağlam güvenlik puanı.',
    riskNoteEn: 'Cross-bank oracle infrastructure with top-tier security profile.',
    recommended: 'approve',
  },
  {
    id: 'app_dogepump',
    symbol: 'DOGEVIP',
    name: 'DogeVIP Moon Club',
    category: 'Meme / Yüksek Risk',
    listingFeeTry: 240_000,
    estDailyVolumeTry: 1_650_000,
    auditScore: 31,
    riskScore: 79,
    riskNoteTr: 'Kısa vadeli spekülatif hacim getirir ancak yüksek şikayet ve delist riski taşır.',
    riskNoteEn: 'Short-term speculative volume spike but high complaint and delist risk.',
    recommended: 'reject',
  },
  {
    id: 'app_tsla',
    symbol: 'TSLA',
    name: 'Tesla Inc. (NASDAQ)',
    category: 'Küresel',
    listingFeeTry: 210_000,
    estDailyVolumeTry: 4_100_000,
    auditScore: 95,
    riskScore: 26,
    riskNoteTr: 'Yüksek işlem devir hızı — kaldıraçlı vadeli işlemlerde rekor komisyon üretir.',
    riskNoteEn: 'High turnover stock — produces top-tier futures & leverage commissions.',
    recommended: 'approve',
  },
];

export function createInitialZncFinanceState(): ZncFinanceState {
  return {
    established: false,
    companyName: 'ZncFinance Borsa A.Ş.',
    licenseTier: 1,
    commissionBps: 18, // 0.18% default balanced commission
    activeTraders: 640,
    dailyVolumeTry: 8_500_000,
    accumulatedFeesTry: 0,
    totalEarnedTry: 0,
    reputationScore: 72,
    desks: {
      spotDesk: 1,
      futuresPool: 0,
      ipoUnderwriting: 0,
      cryptoCustody: 0,
      marketMaker: 0,
      primeApi: 0,
    },
    revenueHistory: [12_400, 14_100, 15_800, 17_200, 19_500, 21_400, 23_800],
    lastCampaignDay: 0,
    generalManagerId: null,
    autoManageEnabled: true,
    policyStance: 'balanced',
    directors: {
      listing: 0,
      risk: 0,
      compliance: 0,
      cto: 0,
      vip: 0,
    },
    makerFeeBps: 10, // 0.10%
    takerFeeBps: 20, // 0.20%
    maxClientLeverage: 25,
    complianceScore: 82,
    insuranceFundTry: 125_000,
    withdrawalsPaused: false,
    listedAssets: INITIAL_LISTED_ASSETS,
    listingQueue: LISTING_CANDIDATE_POOL.slice(0, 5),
    activityLog: [
      {
        id: 'log_init_1',
        day: 1,
        actor: 'SPK Lisans Kurulu',
        role: 'Düzenleyici Otorite',
        actionTr: 'Aracı Kurum altyapısı oluşturuldu. Genel Müdür ve Departman Direktörleri atamaya hazır.',
        actionEn: 'Brokerage infrastructure initialized. Ready to appoint Managing Director and Department Heads.',
        tone: 'info',
        timestamp: Date.now(),
      },
    ],
    lastAuditDay: 0,
  };
}

export function getZncDeskUpgradeCost(baseCostTry: number, currentLevel: number): number {
  return Math.round(baseCostTry * Math.pow(1.48, currentLevel));
}

export function getDirectorUpgradeCost(baseCostTry: number, currentLevel: number): number {
  return Math.round(baseCostTry * Math.pow(1.58, currentLevel));
}

export function hydrateZncFinanceState(raw?: Partial<ZncFinanceState> | null): ZncFinanceState {
  const base = createInitialZncFinanceState();
  if (!raw || typeof raw !== 'object') return base;
  return {
    ...base,
    ...raw,
    desks: {
      ...base.desks,
      ...(raw.desks ?? {}),
    },
    directors: {
      ...base.directors!,
      ...(raw.directors ?? {}),
    },
    revenueHistory:
      Array.isArray(raw.revenueHistory) && raw.revenueHistory.length > 0
        ? raw.revenueHistory
        : base.revenueHistory,
    listedAssets:
      Array.isArray(raw.listedAssets) && raw.listedAssets.length > 0
        ? raw.listedAssets
        : base.listedAssets,
    listingQueue:
      Array.isArray(raw.listingQueue)
        ? raw.listingQueue
        : base.listingQueue,
    activityLog:
      Array.isArray(raw.activityLog) && raw.activityLog.length > 0
        ? raw.activityLog
        : base.activityLog,
  };
}

export function calculateZncFinanceMetrics(znc: ZncFinanceState | undefined): {
  licenseDef: ZncLicenseTierDef;
  nextLicenseDef: ZncLicenseTierDef | null;
  managerDef: BrokerageManagerDef | null;
  estimatedDailyVolumeTry: number;
  estimatedDailyRevenueTry: number;
  dailyTeamPayrollTry: number;
  estimatedNetDailyProfitTry: number;
  estimatedTraderGrowthPerDay: number;
  companyValuationTry: number;
  totalDeskLevels: number;
  totalDirectorLevels: number;
  activeListedCount: number;
  riskyListedCount: number;
  maxAssetSlots: number;
  feeRatePct: number;
  matchingLatencyMs: number;
} {
  const safe = hydrateZncFinanceState(znc);
  const licenseDef =
    ZNC_LICENSE_TIERS.find((t) => t.tier === safe.licenseTier) ?? ZNC_LICENSE_TIERS[0];
  const nextLicenseDef =
    ZNC_LICENSE_TIERS.find((t) => t.tier === safe.licenseTier + 1) ?? null;
  const managerDef = safe.generalManagerId
    ? BROKERAGE_MANAGERS.find((m) => m.id === safe.generalManagerId) ?? null
    : null;

  const directors = safe.directors ?? { listing: 0, risk: 0, compliance: 0, cto: 0, vip: 0 };

  let deskVolume = 0;
  let deskFlatIncome = 0;
  let totalDeskLevels = 0;
  let deskInvested = 0;
  let traderAttract = 0;

  for (const d of ZNC_DESKS) {
    const lvl = safe.desks?.[d.id] ?? 0;
    totalDeskLevels += lvl;
    if (lvl > 0) {
      deskVolume += d.dailyVolumePerLvlTry * lvl;
      deskFlatIncome += d.flatDailyIncomePerLvlTry * lvl;
      traderAttract += d.traderAttractPerLvl * lvl;
      for (let i = 0; i < lvl; i++) {
        deskInvested += getZncDeskUpgradeCost(d.baseCostTry, i);
      }
    }
  }

  let totalDirectorLevels = 0;
  let rawDirectorSalary = 0;
  for (const dir of BROKERAGE_DIRECTORS) {
    const lvl = directors[dir.role] ?? 0;
    totalDirectorLevels += lvl;
    rawDirectorSalary += lvl * dir.dailySalaryPerLvlTry;
  }

  const salaryDiscount = managerDef ? 1 - managerDef.salaryDiscountPct / 100 : 1;
  const dailyTeamPayrollTry = safe.established
    ? Math.round(((managerDef?.dailySalaryTry ?? 0) + rawDirectorSalary) * salaryDiscount)
    : 0;

  // Listed assets contribution
  const listed = safe.listedAssets ?? [];
  const activeAssets = listed.filter((a) => a.status !== 'delisted');
  const riskyListedCount = activeAssets.filter((a) => a.riskScore >= 65).length;
  const assetsVolumeTry = activeAssets.reduce((sum, a) => {
    const promoMult = a.promoActive ? 1.32 : 1.0;
    const statusMult = a.status === 'monitoring' ? 0.55 : 1.0;
    return sum + a.dailyVolumeTry * promoMult * statusMult;
  }, 0);

  const maxAssetSlots = 8 + safe.licenseTier * 3 + (directors.listing ?? 0) * 2;

  // Effective blended Maker/Taker fee in bps
  const makerBps = Math.max(2, Math.min(30, safe.makerFeeBps ?? Math.round((safe.commissionBps || 18) * 0.6)));
  const takerBps = Math.max(5, Math.min(50, safe.takerFeeBps ?? Math.round((safe.commissionBps || 18) * 1.15)));
  const blendedBps = Math.round(makerBps * 0.4 + takerBps * 0.6);
  const feeRatePct = blendedBps / 100;

  // Commission elasticity + Leverage boost + CTO/VIP/GM multipliers
  const feeElasticity = Math.max(0.45, 1.32 - (blendedBps - 10) * 0.017);
  const reputationMult = 0.72 + (Math.min(100, safe.reputationScore || 70) / 100) * 0.68;
  const complianceMult = 0.78 + (Math.min(100, safe.complianceScore ?? 80) / 100) * 0.32;
  const traderBoost = 1 + Math.min(2.6, (safe.activeTraders || 500) / Math.max(1000, licenseDef.traderCap * 0.52));
  const ctoMult = 1 + (directors.cto ?? 0) * 0.1;
  const riskLevBoost =
    safe.maxClientLeverage && safe.maxClientLeverage >= 100
      ? 1.24
      : safe.maxClientLeverage && safe.maxClientLeverage >= 50
        ? 1.14
        : 1.0;
  const gmVolMult = managerDef?.volumeMult ?? 1.0;
  const pausePenalty = safe.withdrawalsPaused ? 0.35 : 1.0;

  const estimatedDailyVolumeTry = safe.established
    ? Math.round(
        (licenseDef.baseDailyVolumeTry + deskVolume + assetsVolumeTry) *
          licenseDef.volumeMultiplier *
          feeElasticity *
          reputationMult *
          complianceMult *
          traderBoost *
          ctoMult *
          riskLevBoost *
          gmVolMult *
          pausePenalty
      )
    : 0;

  const feeCommissionTry = Math.round(estimatedDailyVolumeTry * (blendedBps / 10_000));
  const estimatedDailyRevenueTry = safe.established
    ? Math.round(feeCommissionTry + deskFlatIncome * licenseDef.volumeMultiplier * reputationMult)
    : 0;
  const estimatedNetDailyProfitTry = safe.established
    ? Math.max(0, estimatedDailyRevenueTry - dailyTeamPayrollTry)
    : 0;

  const feeGrowthFactor = blendedBps <= 14 ? 1.38 : blendedBps <= 24 ? 1.0 : blendedBps <= 34 ? 0.68 : 0.32;
  const vipMult = 1 + (directors.vip ?? 0) * 0.16;
  const gmGrowthMult = managerDef?.traderGrowthMult ?? 1.0;
  const estimatedTraderGrowthPerDay = safe.established
    ? Math.max(
        15,
        Math.round(
          (85 + traderAttract * 0.18 + activeAssets.length * 14) *
            feeGrowthFactor *
            vipMult *
            gmGrowthMult *
            (0.8 + (safe.reputationScore / 100) * 0.5) *
            pausePenalty
        )
      )
    : 0;

  const matchingLatencyMs = Number(
    Math.max(0.35, 3.8 - (directors.cto ?? 0) * 0.58 - (safe.licenseTier - 1) * 0.25).toFixed(2)
  );

  const licenseValue = ZNC_LICENSE_TIERS.filter((t) => t.tier <= safe.licenseTier).reduce(
    (s, t) => s + t.upgradeCostTry,
    0
  );
  const companyValuationTry = safe.established
    ? Math.round(
        ZNC_ESTABLISH_COST_TRY +
          licenseValue +
          deskInvested +
          (safe.insuranceFundTry ?? 0) +
          estimatedNetDailyProfitTry * 15
      )
    : 0;

  return {
    licenseDef,
    nextLicenseDef,
    managerDef,
    estimatedDailyVolumeTry,
    estimatedDailyRevenueTry,
    dailyTeamPayrollTry,
    estimatedNetDailyProfitTry,
    estimatedTraderGrowthPerDay,
    companyValuationTry,
    totalDeskLevels,
    totalDirectorLevels,
    activeListedCount: activeAssets.length,
    riskyListedCount,
    maxAssetSlots,
    feeRatePct,
    matchingLatencyMs,
  };
}
