import {
  CorporateMission,
  CorporateMissionDivision,
  GlobalCityAssetDef,
  VcStartupDef,
} from '../types';

export interface MeetingTemplate {
  id: string;
  titleTr: string;
  titleEn: string;
  subtitleTr: string;
  subtitleEn: string;
  costTry: number;
  creditDelta: number;
  moraleDelta: number;
  winRateBoostPct: number;
  dealBonusPct: number;
  cashBonusTry: number;
  xpReward: number;
  agendas: { id: string; labelTr: string; labelEn: string }[];
}

export const HOLDING_MEETING_TEMPLATES: MeetingTemplate[] = [
  {
    id: 'mtg_strategy',
    titleTr: 'Yönetim Kurulu Strateji Zirvesi',
    titleEn: 'Boardroom Strategy Summit',
    subtitleTr: 'Tüm birimlerin çeyreklik hedeflerini hizalar, trader isabetini artırır.',
    subtitleEn: 'Aligns quarterly targets across divisions and boosts desk win-rate.',
    costTry: 35_000,
    creditDelta: 8,
    moraleDelta: 10,
    winRateBoostPct: 4,
    dealBonusPct: 12,
    cashBonusTry: 0,
    xpReward: 180,
    agendas: [
      { id: 'ag_alpha', labelTr: 'Agresif Alfa Büyümesi', labelEn: 'Aggressive Alpha Growth' },
      { id: 'ag_hedge', labelTr: 'Dengeli Risk & Hedge', labelEn: 'Balanced Risk & Hedge' },
    ],
  },
  {
    id: 'mtg_morale',
    titleTr: 'Tüm Ekip Motivasyon & Prim Toplantısı',
    titleEn: 'All-Hands Morale & Bonus Townhall',
    subtitleTr: 'Ekip moralini zirveye taşır, yetenekli personelin verimliliğini patlatır.',
    subtitleEn: 'Maximizes staff morale and unlocks peak performance from top talent.',
    costTry: 55_000,
    creditDelta: 5,
    moraleDelta: 22,
    winRateBoostPct: 5,
    dealBonusPct: 10,
    cashBonusTry: 0,
    xpReward: 210,
    agendas: [
      { id: 'ag_bonus', labelTr: 'Kâr Paylaşımı & Ödül', labelEn: 'Profit-Sharing & Awards' },
      { id: 'ag_culture', labelTr: 'Liderlik & Mentorluk', labelEn: 'Leadership & Mentorship' },
    ],
  },
  {
    id: 'mtg_risk',
    titleTr: 'Risk Komitesi & Stres Testi Oturumu',
    titleEn: 'Risk Committee & Stress Audit',
    subtitleTr: 'Bilanço risklerini temizler, kredi notunu hızla yükseltir.',
    subtitleEn: 'De-risks corporate balance sheet and rapidly upgrades credit rating.',
    costTry: 28_000,
    creditDelta: 18,
    moraleDelta: 6,
    winRateBoostPct: 3,
    dealBonusPct: 8,
    cashBonusTry: 45_000,
    xpReward: 195,
    agendas: [
      { id: 'ag_var', labelTr: 'VaR & Likidite Denetimi', labelEn: 'VaR & Liquidity Audit' },
      { id: 'ag_audit', labelTr: 'SPK / IFRS Şeffaflık', labelEn: 'IFRS Compliance Audit' },
    ],
  },
  {
    id: 'mtg_ma',
    titleTr: 'M&A Satın Alma & Birleşme Komitesi',
    titleEn: 'M&A Deal Committee',
    subtitleTr: 'Yeni şirket satın almaları ve stratejik ortaklıklardan anlık sinerji geliri üretir.',
    subtitleEn: 'Unlocks immediate synergy deal cash from acquisitions and partnerships.',
    costTry: 75_000,
    creditDelta: 10,
    moraleDelta: 8,
    winRateBoostPct: 2,
    dealBonusPct: 22,
    cashBonusTry: 195_000,
    xpReward: 260,
    agendas: [
      { id: 'ag_buyout', labelTr: 'Rakip Şirket Devralma', labelEn: 'Competitor Buyout' },
      { id: 'ag_jv', labelTr: 'Küresel Ortak Girişim', labelEn: 'Global Joint Venture' },
    ],
  },
  {
    id: 'mtg_ipo',
    titleTr: 'Yatırımcı İlişkileri & Halka Arz Roadshow',
    titleEn: 'Investor Relations & IPO Roadshow',
    subtitleTr: 'Kurumsal fonlarla buluşarak holding değerlemesini ve kredi itibarını güçlendirir.',
    subtitleEn: 'Pitches institutional funds to expand valuation multiple and credit power.',
    costTry: 65_000,
    creditDelta: 15,
    moraleDelta: 9,
    winRateBoostPct: 3,
    dealBonusPct: 18,
    cashBonusTry: 145_000,
    xpReward: 240,
    agendas: [
      { id: 'ag_londra', labelTr: 'Londra & Zürih Fon Turu', labelEn: 'London & Zurich Fund Tour' },
      { id: 'ag_bist', labelTr: 'BIST Kurumsal Yatırımcı Günü', labelEn: 'BIST Institutional Day' },
    ],
  },
  {
    id: 'mtg_quant',
    titleTr: 'Quant Ar-Ge & Yapay Zeka Sprinti',
    titleEn: 'Quant R&D & AI Sprint',
    subtitleTr: 'Algoritmik trade modellerini günceller, yüksek kâr marjı sağlar.',
    subtitleEn: 'Upgrades algorithmic execution models for superior trading alpha.',
    costTry: 85_000,
    creditDelta: 7,
    moraleDelta: 12,
    winRateBoostPct: 8,
    dealBonusPct: 15,
    cashBonusTry: 90_000,
    xpReward: 290,
    agendas: [
      { id: 'ag_hft', labelTr: 'Düşük Gecikmeli HFT Motoru', labelEn: 'Low-Latency HFT Engine' },
      { id: 'ag_ai', labelTr: 'AI Sinyal & Duygu Modeli', labelEn: 'AI Sentiment & Signal Model' },
    ],
  },
];

// 120+ Structured Corporate Missions Catalog (20 rich mission blueprints x 6 divisions = 120 unique missions!)
interface MissionBlueprint {
  division: CorporateMissionDivision;
  titleTr: string;
  titleEn: string;
  descTr: string;
  descEn: string;
  baseRewardTry: number;
  baseXp: number;
  creditDelta: number;
  days: number;
  difficulty: CorporateMission['difficulty'];
}

const DIVISION_BLUEPRINTS: Record<
  CorporateMissionDivision,
  {
    prefix: string;
    labelTr: string;
    labelEn: string;
    verbsTr: string[];
    verbsEn: string[];
    targetsTr: string[];
    targetsEn: string[];
    baseReward: number;
  }
> = {
  trading: {
    prefix: 'TRD',
    labelTr: 'Trading Masası',
    labelEn: 'Trading Desk',
    verbsTr: ['Likidite Arbitrajı', 'Blok Emir İcrası', 'Volatilite Koruması', 'Trend Kırılım Operasyonu', 'Piyasa Yapıcılık'],
    verbsEn: ['Liquidity Arbitrage', 'Block Order Execution', 'Volatility Hedge', 'Breakout Execution', 'Market Making'],
    targetsTr: ['BIST 30 Mavi Çip', 'Kripto Majör Sepet', 'VİOP Endeks Kontrat', 'Nasdaq Teknoloji'],
    targetsEn: ['BIST 30 Blue Chips', 'Crypto Majors Basket', 'VIOP Index Futures', 'Nasdaq Tech Leaders'],
    baseReward: 95_000,
  },
  treasury: {
    prefix: 'TRS',
    labelTr: 'Hazine & Nakit',
    labelEn: 'Treasury & FX',
    verbsTr: ['Eurobond Yeniden Finansman', 'Döviz Swap Optimizasyonu', 'Altın Rezerv Yönetimi', 'Repo & Nakit Getirisi', 'Kur Kalkanı'],
    verbsEn: ['Eurobond Refinancing', 'FX Swap Optimization', 'Gold Reserve Desk', 'Repo Cash Yield', 'Currency Shield'],
    targetsTr: ['TCMB Piyasası', 'Londra Swap Masası', 'İsviçre Altın Kasası', 'Kurumsal Hazine'],
    targetsEn: ['Central Bank Window', 'London Swap Desk', 'Swiss Gold Vault', 'Corporate Treasury'],
    baseReward: 115_000,
  },
  ma: {
    prefix: 'MNA',
    labelTr: 'M&A & Satın Alma',
    labelEn: 'M&A Advisory',
    verbsTr: ['Due Diligence İncelemesi', 'Hisse Devralma Müzakeresi', 'Sinerji Birleşmesi', 'Özel Sermaye Çıkışı', 'Stratejik Ortaklık'],
    verbsEn: ['Due Diligence Audit', 'Equity Buyout Deal', 'Synergy Merger', 'Private Equity Exit', 'Strategic Joint Venture'],
    targetsTr: ['Fintek Ödeme Ağı', 'Anadolu Lojistik Filosu', 'Savunma Yazılım Şirketi', 'Bulut Veri Merkezi'],
    targetsEn: ['Fintech Payment Rail', 'Regional Logistics Fleet', 'Defense Software Firm', 'Cloud Data Center'],
    baseReward: 165_000,
  },
  energy: {
    prefix: 'ENR',
    labelTr: 'Enerji & Mining',
    labelEn: 'Energy & Mining',
    verbsTr: ['Güneş Tarlası Devreye Alma', 'ASIC Verimlilik Artışı', 'Karbon Kredisi Satışı', 'Jeotermal Türbin İhalesi', 'Yeşil Hidrojen Pilotu'],
    verbsEn: ['Solar Park Commissioning', 'ASIC Efficiency Overclock', 'Carbon Credit Trading', 'Geothermal Turbine Tender', 'Green Hydrogen Pilot'],
    targetsTr: ['Ege GES Koridoru', 'Soğutmalı GPU Çiftliği', 'Avrupa Enerji Borsası', 'Akdeniz Rüzgar Hattı'],
    targetsEn: ['Aegean Solar Corridor', 'Hydro GPU Farm', 'EU Power Exchange', 'Mediterranean Wind Grid'],
    baseReward: 135_000,
  },
  legal: {
    prefix: 'LGL',
    labelTr: 'Hukuk & Halka Arz',
    labelEn: 'Legal & IPO',
    verbsTr: ['SPK Uyum Denetimi', 'IFRS Bilanço Onayı', 'Patent & Marka Koruması', 'Yatırımcı İzahname Sunumu', 'Vergi Teşvik Başvurusu'],
    verbsEn: ['Regulatory Compliance', 'IFRS Balance Audit', 'IP & Patent Shield', 'IPO Prospectus Filing', 'R&D Tax Grant Filing'],
    targetsTr: ['BIST Yıldız Pazar', 'AB Regülasyon Kurulu', 'Teknopark Ar-Ge Ofisi', 'Uluslararası Tahkim'],
    targetsEn: ['BIST Star Market', 'EU Regulatory Board', 'Technopark R&D Office', 'Global Arbitration'],
    baseReward: 120_000,
  },
  global: {
    prefix: 'GLB',
    labelTr: 'Küresel Genişleme',
    labelEn: 'Global Expansion',
    verbsTr: ['Yeni Şube Açılışı', 'İhracat Konsorsiyumu', 'Liman & Gümrük Anlaşması', 'Uluslararası Fon Tanıtımı', 'Dijital Bankacılık Lisansı'],
    verbsEn: ['Regional HQ Launch', 'Export Consortium', 'Port & Trade Pact', 'Global Fund Roadshow', 'Digital Banking License'],
    targetsTr: ['Dubai DIFC Bölgesi', 'Londra Canary Wharf', 'New York Wall Street', 'Tokyo & Singapur Koridoru'],
    targetsEn: ['Dubai DIFC Hub', 'London Canary Wharf', 'New York Wall Street', 'Tokyo & Singapore Corridor'],
    baseReward: 185_000,
  },
};

export const CORPORATE_MISSION_CATALOG: MissionBlueprint[] = (() => {
  const list: MissionBlueprint[] = [];
  const diffs: CorporateMission['difficulty'][] = ['Standart', 'Stratejik', 'Kritik', 'Küresel'];
  (Object.keys(DIVISION_BLUEPRINTS) as CorporateMissionDivision[]).forEach((div) => {
    const cfg = DIVISION_BLUEPRINTS[div];
    cfg.verbsTr.forEach((vTr, vi) => {
      cfg.targetsTr.forEach((tTr, ti) => {
        const idx = vi * cfg.targetsTr.length + ti;
        const diff = diffs[idx % diffs.length];
        const diffMult = diff === 'Küresel' ? 2.1 : diff === 'Kritik' ? 1.65 : diff === 'Stratejik' ? 1.3 : 1.0;
        list.push({
          division: div,
          titleTr: `${tTr} — ${vTr}`,
          titleEn: `${cfg.targetsEn[ti]} — ${cfg.verbsEn[vi]}`,
          descTr: `${cfg.labelTr} ekibinden bir uzman atayarak bu kurumsal operasyonu başarıyla tamamla ve holding kasasına kâr aktar.`,
          descEn: `Assign a specialist from your team to execute this ${cfg.labelEn} operation and capture corporate returns.`,
          baseRewardTry: Math.round(cfg.baseReward * diffMult),
          baseXp: Math.round(95 * diffMult),
          creditDelta: diff === 'Küresel' ? 10 : diff === 'Kritik' ? 7 : 4,
          days: diff === 'Küresel' ? 4 : diff === 'Kritik' ? 3 : 2,
          difficulty: diff,
        });
      });
    });
  });
  return list;
})(); // Exactly 6 * 5 * 4 = 120 unique corporate missions!

export function generateCorporateMissionBatch(count = 12, seedOffset = 0): CorporateMission[] {
  const picked: CorporateMission[] = [];
  const used = new Set<number>();
  const total = CORPORATE_MISSION_CATALOG.length;
  for (let i = 0; i < count; i++) {
    let idx = (Math.floor(Math.random() * total) + seedOffset + i * 7) % total;
    while (used.has(idx)) {
      idx = (idx + 1) % total;
    }
    used.add(idx);
    const bp = CORPORATE_MISSION_CATALOG[idx];
    const divPrefix = DIVISION_BLUEPRINTS[bp.division].prefix;
    picked.push({
      id: `cm_${Date.now()}_${i}_${idx}`,
      code: `${divPrefix}-${String(idx + 101)}`,
      division: bp.division,
      difficulty: bp.difficulty,
      titleTr: bp.titleTr,
      titleEn: bp.titleEn,
      descTr: bp.descTr,
      descEn: bp.descEn,
      requiredDays: bp.days,
      daysLeft: bp.days,
      rewardCashTry: bp.baseRewardTry,
      rewardXp: bp.baseXp,
      creditDelta: bp.creditDelta,
      assignedEmployeeId: null,
      status: 'open',
    });
  }
  return picked;
}

// 18 Global Cities Megaprojects across 6 World Financial Capitals
export const GLOBAL_CITY_ASSETS: GlobalCityAssetDef[] = [
  // İstanbul
  {
    id: 'city_ist_tower',
    city: 'İstanbul',
    nameTr: 'Boğaz Finans Kulesi',
    nameEn: 'Bosphorus Financial Tower',
    sectorTr: 'Finans & Ofis',
    sectorEn: 'Finance & Office',
    baseCostTry: 480_000,
    dailyYieldTry: 24_000,
    prestige: 65,
    maxLevel: 10,
    imageKey: 'holdingTower',
  },
  {
    id: 'city_ist_marina',
    city: 'İstanbul',
    nameTr: 'Kalamış Mega Yat Limanı',
    nameEn: 'Bosphorus Superyacht Marina',
    sectorTr: 'Denizcilik & Lüks',
    sectorEn: 'Marine & Luxury',
    baseCostTry: 920_000,
    dailyYieldTry: 48_000,
    prestige: 110,
    maxLevel: 10,
    imageKey: 'tycoonSkyline',
  },
  {
    id: 'city_ist_datacenter',
    city: 'İstanbul',
    nameTr: 'Avrasya AI Veri Kampüsü',
    nameEn: 'Eurasia AI Data Campus',
    sectorTr: 'Bulut & Yapay Zeka',
    sectorEn: 'Cloud & AI',
    baseCostTry: 1_650_000,
    dailyYieldTry: 88_000,
    prestige: 170,
    maxLevel: 10,
    imageKey: 'miningDatacenter',
  },
  // Dubai
  {
    id: 'city_dxb_palm',
    city: 'Dubai',
    nameTr: 'Palm Marina Rezidans & Otel',
    nameEn: 'Palm Marina Sky Resort',
    sectorTr: 'Lüks Turizm',
    sectorEn: 'Luxury Hospitality',
    baseCostTry: 1_250_000,
    dailyYieldTry: 68_000,
    prestige: 150,
    maxLevel: 10,
    imageKey: 'tycoonSkyline',
  },
  {
    id: 'city_dxb_solar',
    city: 'Dubai',
    nameTr: 'Çöl Mega Güneş Parkı (500 MW)',
    nameEn: 'Desert Mega Solar Park (500 MW)',
    sectorTr: 'Yenilenebilir Enerji',
    sectorEn: 'Clean Energy',
    baseCostTry: 2_100_000,
    dailyYieldTry: 118_000,
    prestige: 210,
    maxLevel: 10,
    imageKey: 'companyEnergy',
  },
  {
    id: 'city_dxb_difc',
    city: 'Dubai',
    nameTr: 'DIFC Kripto & Hazine Merkezi',
    nameEn: 'DIFC Digital Asset Exchange',
    sectorTr: 'Fintek & Borsa',
    sectorEn: 'Fintech & Exchange',
    baseCostTry: 3_400_000,
    dailyYieldTry: 195_000,
    prestige: 320,
    maxLevel: 10,
    imageKey: 'companyMall',
  },
  // Londra
  {
    id: 'city_lon_canary',
    city: 'Londra',
    nameTr: 'Canary Wharf Yatırım Bankası',
    nameEn: 'Canary Wharf Investment Bank',
    sectorTr: 'Küresel Bankacılık',
    sectorEn: 'Global Banking',
    baseCostTry: 2_850_000,
    dailyYieldTry: 160_000,
    prestige: 280,
    maxLevel: 10,
    imageKey: 'holdingTower',
  },
  {
    id: 'city_lon_fintech',
    city: 'Londra',
    nameTr: 'Thames Quant & Fintek Kampüsü',
    nameEn: 'Thames Quant & Fintech Campus',
    sectorTr: 'Algoritmik Finans',
    sectorEn: 'Algorithmic Finance',
    baseCostTry: 4_200_000,
    dailyYieldTry: 245_000,
    prestige: 390,
    maxLevel: 10,
    imageKey: 'vcCampus',
  },
  {
    id: 'city_lon_airport',
    city: 'Londra',
    nameTr: 'Özel Jet Terminal & Hangarı',
    nameEn: 'Private Aviation Terminal',
    sectorTr: 'Havacılık Altyapısı',
    sectorEn: 'Aviation Infrastructure',
    baseCostTry: 5_900_000,
    dailyYieldTry: 350_000,
    prestige: 490,
    maxLevel: 10,
    imageKey: 'industryComplex',
  },
  // New York
  {
    id: 'city_nyc_wallst',
    city: 'New York',
    nameTr: 'Wall Street Hedge Fon Kulesi',
    nameEn: 'Wall Street Hedge Fund Tower',
    sectorTr: 'Sermaye Piyasaları',
    sectorEn: 'Capital Markets',
    baseCostTry: 5_400_000,
    dailyYieldTry: 325_000,
    prestige: 460,
    maxLevel: 10,
    imageKey: 'tycoonSkyline',
  },
  {
    id: 'city_nyc_ai',
    city: 'New York',
    nameTr: 'Manhattan Süper Bilgisayar Merkezi',
    nameEn: 'Manhattan AI Supercluster',
    sectorTr: 'Yapay Zeka & GPU',
    sectorEn: 'AI & GPU Compute',
    baseCostTry: 8_200_000,
    dailyYieldTry: 510_000,
    prestige: 640,
    maxLevel: 10,
    imageKey: 'miningDatacenter',
  },
  {
    id: 'city_nyc_media',
    city: 'New York',
    nameTr: 'Küresel Finans Medya Ağı',
    nameEn: 'Global Financial Media HQ',
    sectorTr: 'Medya & Veri',
    sectorEn: 'Media & Data',
    baseCostTry: 11_500_000,
    dailyYieldTry: 740_000,
    prestige: 820,
    maxLevel: 10,
    imageKey: 'companyMall',
  },
  // Tokyo
  {
    id: 'city_tok_robotics',
    city: 'Tokyo',
    nameTr: 'Shibuya Robotik & Çip Fabrikası',
    nameEn: 'Tokyo Robotics & Fab Plant',
    sectorTr: 'Yarı İletken & Robotik',
    sectorEn: 'Semiconductors & Robotics',
    baseCostTry: 6_800_000,
    dailyYieldTry: 420_000,
    prestige: 540,
    maxLevel: 10,
    imageKey: 'companyDefense',
  },
  {
    id: 'city_tok_port',
    city: 'Tokyo',
    nameTr: 'Pasifik Otonom Konteyner Limanı',
    nameEn: 'Pacific Autonomous Mega Port',
    sectorTr: 'Küresel Lojistik',
    sectorEn: 'Global Logistics',
    baseCostTry: 9_600_000,
    dailyYieldTry: 615_000,
    prestige: 710,
    maxLevel: 10,
    imageKey: 'industryComplex',
  },
  {
    id: 'city_tok_quantum',
    city: 'Tokyo',
    nameTr: 'Kuantum İşlem Araştırma Üssü',
    nameEn: 'Quantum Compute Research Lab',
    sectorTr: 'Derin Teknoloji',
    sectorEn: 'Deep Tech',
    baseCostTry: 14_500_000,
    dailyYieldTry: 950_000,
    prestige: 980,
    maxLevel: 10,
    imageKey: 'vcCampus',
  },
  // Zürih
  {
    id: 'city_zrh_vault',
    city: 'Zürih',
    nameTr: 'Alp Dağları Altın & Külçe Kasası',
    nameEn: 'Alpine Sovereign Bullion Vault',
    sectorTr: 'Özel Bankacılık',
    sectorEn: 'Private Banking',
    baseCostTry: 7_500_000,
    dailyYieldTry: 465_000,
    prestige: 620,
    maxLevel: 10,
    imageKey: 'holdingTower',
  },
  {
    id: 'city_zrh_pharma',
    city: 'Zürih',
    nameTr: 'İsviçre Biyoteknoloji Enstitüsü',
    nameEn: 'Swiss Biotech Innovation Hub',
    sectorTr: 'Sağlık & Biyotek',
    sectorEn: 'Healthcare & Biotech',
    baseCostTry: 12_800_000,
    dailyYieldTry: 830_000,
    prestige: 890,
    maxLevel: 10,
    imageKey: 'vcCampus',
  },
  {
    id: 'city_zrh_reinsure',
    city: 'Zürih',
    nameTr: 'Küresel Reasürans & Varlık Fonu',
    nameEn: 'Global Reinsurance & Sovereign Fund',
    sectorTr: 'Varlık Yönetimi',
    sectorEn: 'Asset Management',
    baseCostTry: 22_000_000,
    dailyYieldTry: 1_550_000,
    prestige: 1_450,
    maxLevel: 10,
    imageKey: 'tycoonSkyline',
  },
];

// 12 High-Growth Venture Capital Startups (Seed -> Series A -> Series B -> Unicorn IPO!)
export const VC_STARTUP_CATALOG: VcStartupDef[] = [
  {
    id: 'vc_neuralgrid',
    name: 'NeuralGrid AI',
    sector: 'AI',
    taglineTr: 'Otonom kurumsal GPU bulut orkestrasyonu ve finansal LLM motoru.',
    taglineEn: 'Autonomous enterprise GPU cloud orchestration & financial LLM engine.',
    seedTicketTry: 180_000,
    successChancePct: 76,
    potentialMultiple: 8.5,
    accent: '#A78BFA',
  },
  {
    id: 'vc_payflux',
    name: 'PayFlux Instant',
    sector: 'Fintech',
    taglineTr: 'Sınır ötesi 0.2 saniyede anlık stablecoin & IBAN ödeme altyapısı.',
    taglineEn: 'Sub-second cross-border instant settlement and treasury rails.',
    seedTicketTry: 140_000,
    successChancePct: 80,
    potentialMultiple: 6.2,
    accent: '#0ECB81',
  },
  {
    id: 'vc_helios',
    name: 'Helios Fusion Core',
    sector: 'CleanTech',
    taglineTr: 'Yeni nesil katı hal batarya ve şebeke ölçekli enerji depolama.',
    taglineEn: 'Next-gen solid-state batteries & grid-scale clean storage.',
    seedTicketTry: 320_000,
    successChancePct: 72,
    potentialMultiple: 10.4,
    accent: '#F59E0B',
  },
  {
    id: 'vc_orbitx',
    name: 'OrbitX MicroSat',
    sector: 'SpaceTech',
    taglineTr: 'Düşük yörünge finansal veri iletim uyduları ve uydu telemetri ağı.',
    taglineEn: 'Low-earth-orbit ultra-low-latency market telemetry satellite constellation.',
    seedTicketTry: 550_000,
    successChancePct: 66,
    potentialMultiple: 14.5,
    accent: '#38BDF8',
  },
  {
    id: 'vc_genomex',
    name: 'GenomeX Therapeutics',
    sector: 'Biotech',
    taglineTr: 'Yapay zeka destekli kişiselleştirilmiş kanser ve uzun ömür tedavileri.',
    taglineEn: 'AI-accelerated precision longevity and cellular therapeutics.',
    seedTicketTry: 420_000,
    successChancePct: 68,
    potentialMultiple: 12.0,
    accent: '#EC4899',
  },
  {
    id: 'vc_qubitlab',
    name: 'QubitForge Systems',
    sector: 'Quantum',
    taglineTr: 'Portföy optimizasyonu ve kriptografi için oda sıcaklığı kuantum çipleri.',
    taglineEn: 'Room-temperature quantum processors for portfolio optimization.',
    seedTicketTry: 780_000,
    successChancePct: 62,
    potentialMultiple: 19.0,
    accent: '#22D3EE',
  },
  {
    id: 'vc_quantpilot',
    name: 'QuantPilot Desk',
    sector: 'Fintech',
    taglineTr: 'Bireysel ve kurumsal fonlar için sıfır kodlu algoritmik strateji pazarı.',
    taglineEn: 'No-code institutional algorithmic execution marketplace.',
    seedTicketTry: 240_000,
    successChancePct: 78,
    potentialMultiple: 7.4,
    accent: '#FCD535',
  },
  {
    id: 'vc_aerofleet',
    name: 'AeroFleet eVTOL',
    sector: 'CleanTech',
    taglineTr: 'Şehir içi otonom elektrikli hava taksi ve dikey kalkış filosu.',
    taglineEn: 'Autonomous electric vertical-takeoff urban air taxi fleet.',
    seedTicketTry: 640_000,
    successChancePct: 65,
    potentialMultiple: 15.2,
    accent: '#34D399',
  },
];

export function getGlobalCityAssetCost(baseCost: number, currentLevel: number): number {
  return Math.round(baseCost * Math.pow(1.48, currentLevel));
}
