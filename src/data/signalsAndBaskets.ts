import { MarketCategory, MarketInstrument, PositionSide } from '../types';

export const APP_IMAGES = {
  icon: '/src/assets/images/brokeracademy_app_icon_1795741406375.jpg',
  splashFloor: '/src/assets/images/brokeracademy_launch_hero_1795741407277.jpg',
  academyHero: '/src/assets/images/academy_school_hero_1795563485383.jpg',
  tycoonHero: '/src/assets/images/tycoon_arena_hero_1795563484233.jpg',
  vipCard: '/src/assets/images/premium_vip_card_1795563484869.jpg',
  holdingTower: '/src/assets/images/hero_holding_tower_1795610888131.jpg',
  superyacht: '/src/assets/images/luxury_superyacht_1795610886575.jpg',
  privateJet: '/src/assets/images/luxury_private_jet_1795610886928.jpg',
  luxuryWatch: '/src/assets/images/luxury_swiss_watch_1795603434429.jpg',
  luxurySupercar: '/src/assets/images/luxury_supercar_1795603433710.jpg',
  companyAgri: '/src/assets/images/company_agri_farm_1795603435895.jpg',
  companyEnergy: '/src/assets/images/company_energy_solar_1795603437222.jpg',
  companyDefense: '/src/assets/images/company_tech_defense_1795603437592.jpg',
  companyMall: '/src/assets/images/company_commercial_mall_1795603438378.jpg',
  industryComplex: '/src/assets/images/empire_industry_complex_1795610888499.jpg',
  signalsBanner: '/src/assets/images/signals_analyst_banner_1795610886930.jpg',
  assistantAvatar: '/src/assets/images/assistant_selin_avatar_1795613231873.jpg',
  whaleRadar: '/src/assets/images/whale_radar_visual_1795613231645.jpg',
  profileCover: '/src/assets/images/profile_obsidian_penthouse_1795742451622.jpg',
  ipoGong: '/src/assets/images/ipo_bist_gong_ceremony_1795626980314.jpg',
  quantDesk: '/src/assets/images/quant_algo_trading_desk_1795626981319.jpg',
  bankVault: '/src/assets/images/banking_gold_vault_1795626981675.jpg',
  miningDatacenter: '/src/assets/images/crypto_mining_datacenter_1795626983154.jpg',
  leagueTrophy: '/src/assets/images/broker_league_trophy_hall_1795626983440.jpg',
  auctionHall: '/src/assets/images/luxury_auction_hall_1795628212251.jpg',
  duelArena: '/src/assets/images/broker_duel_arena_1795628213200.jpg',
  macroCentralBank: '/src/assets/images/macro_central_bank_1795628213977.jpg',
  copyTradeDesk: '/src/assets/images/copytrade_floor_hero_1795628214878.jpg',
  backtestLab: '/src/assets/images/backtest_strategy_lab_1795628216001.jpg',
  optionsDesk: '/src/assets/images/options_trading_desk_1795635652992.jpg',
  wealthBaskets: '/src/assets/images/wealth_baskets_vault_1795635652456.jpg',
  academyStudio: '/src/assets/images/academy_obsidian_hall_1795742451688.jpg',
  holdingBoardroom: '/src/assets/images/holding_boardroom_summit_1795726913800.jpg',
  tycoonSkyline: '/src/assets/images/tycoon_global_skyline_1795726914379.jpg',
  vcCampus: '/src/assets/images/vc_obsidian_hub_1795742455266.jpg',
  adminCenter: '/src/assets/images/admin_command_center_1795735005766.jpg',
  hrTeamOffice: '/src/assets/images/hr_executive_team_1795742455758.jpg',
  researchDesk: '/src/assets/images/research_desk_reports_1795742456677.jpg',
  marketScannerWall: '/src/assets/images/market_radar_matrix_1795742456192.jpg',
  bossViktor: '/src/assets/images/boss_viktor_bear_1795804451819.jpg',
  bossHft: '/src/assets/images/boss_hft_algo_1795804453537.jpg',
  bossMoby: '/src/assets/images/boss_moby_whale_1795804453998.jpg',
  bossHawk: '/src/assets/images/boss_hawk_central_1795804455441.jpg',
  bossBlackApex: '/src/assets/images/boss_blackapex_shadow_1795804455366.jpg',
  zncHqSkyline: '/src/assets/images/znc_hq_skyline_1795804457519.jpg',
  empireCity3d: '/src/assets/images/empire_city_3d_banner_1795807671194.jpg',
  propFundDesk: '/src/assets/images/prop_hedge_fund_desk_1795807673292.jpg',
  syndicateWarRoom: '/src/assets/images/syndicate_war_room_1795807673630.jpg',
  luxuryShowroom: '/src/assets/images/luxury_vault_showroom_1795807674310.jpg',
  cityIstanbul: '/src/assets/images/city_istanbul_skyline_1795810156394.jpg',
  cityDubai: '/src/assets/images/city_dubai_skyline_1795810156800.jpg',
  cityLondon: '/src/assets/images/city_london_skyline_1795810157645.jpg',
  cityNewYork: '/src/assets/images/city_newyork_skyline_1795810159008.jpg',
  cityTokyo: '/src/assets/images/city_tokyo_skyline_1795810159331.jpg',
  cityZurich: '/src/assets/images/city_zurich_skyline_1795810159924.jpg',
  arenaVaultMines: '/src/assets/images/arena_vault_mines_1795819514295.jpg',
  arenaCrashChart: '/src/assets/images/arena_crash_chart_1795819514893.jpg',
  arenaCareerMedals: '/src/assets/images/arena_career_medals_1795819515676.jpg',
  holdingKapDisclosure: '/src/assets/images/holding_kap_disclosure_1795819516452.jpg',
  academyExamAuditorium: '/src/assets/images/academy_exam_auditorium_1795819519051.jpg',
  guidePlatformDesk: '/src/assets/images/guide_platform_desk_1795819519531.jpg',
};

export interface CuratedBasket {
  id: string;
  name: string;
  subtitle: string;
  riskLevel: 'Düşük Risk' | 'Orta Risk' | 'Yüksek Getiri';
  expectedAnnualPct: string;
  themeColor: string;
  items: { symbol: string; weightPct: number }[];
}

export const CURATED_BASKETS: CuratedBasket[] = [
  {
    id: 'basket_crypto_giants',
    name: 'Kripto Devleri Sepeti',
    subtitle: 'Piyasanın en likit 3 ana blokzincir liderine tek tıkla dengeli yatırım.',
    riskLevel: 'Yüksek Getiri',
    expectedAnnualPct: '+%68 Potansiyel',
    themeColor: '#F8D57E',
    items: [
      { symbol: 'BTC', weightPct: 45 },
      { symbol: 'ETH', weightPct: 30 },
      { symbol: 'SOL', weightPct: 25 },
    ],
  },
  {
    id: 'basket_bist_bluechip',
    name: 'BIST 100 Mavi Çip Sepeti',
    subtitle: 'Türkiye’nin ihracat, havacılık, savunma ve perakende devleri.',
    riskLevel: 'Orta Risk',
    expectedAnnualPct: '+%44 Potansiyel',
    themeColor: '#2EE59D',
    items: [
      { symbol: 'THYAO', weightPct: 30 },
      { symbol: 'ASELS', weightPct: 25 },
      { symbol: 'KCHOL', weightPct: 25 },
      { symbol: 'BIMAS', weightPct: 20 },
    ],
  },
  {
    id: 'basket_safe_haven',
    name: 'Altın & Güvenli Liman Sepeti',
    subtitle: 'Enflasyon ve kur dalgalanmalarına karşı koruma kalkanı.',
    riskLevel: 'Düşük Risk',
    expectedAnnualPct: '+%29 Potansiyel',
    themeColor: '#FBBF24',
    items: [
      { symbol: 'GAUTRY', weightPct: 45 },
      { symbol: 'XAGTRY', weightPct: 25 },
      { symbol: 'USDTRY', weightPct: 30 },
    ],
  },
  {
    id: 'basket_ai_future',
    name: 'Yapay Zeka & GPU Sepeti',
    subtitle: 'Yeni nesil yapay zeka altyapısı, GPU ve teknoloji fonu birleşimi.',
    riskLevel: 'Yüksek Getiri',
    expectedAnnualPct: '+%92 Potansiyel',
    themeColor: '#A78BFA',
    items: [
      { symbol: 'RENDER', weightPct: 30 },
      { symbol: 'FET', weightPct: 30 },
      { symbol: 'TAO', weightPct: 20 },
      { symbol: 'TEK', weightPct: 20 },
    ],
  },
  {
    id: 'basket_energy_defense',
    name: 'Savunma & Enerji Büyüme',
    subtitle: 'Stratejik savunma sanayii, enerji santralleri ve petrol emtia karması.',
    riskLevel: 'Orta Risk',
    expectedAnnualPct: '+%51 Potansiyel',
    themeColor: '#38BDF8',
    items: [
      { symbol: 'ASELS', weightPct: 35 },
      { symbol: 'ASTOR', weightPct: 30 },
      { symbol: 'TUPRS', weightPct: 20 },
      { symbol: 'BRENT', weightPct: 15 },
    ],
  },
  {
    id: 'basket_balanced_funds',
    name: 'Dengeli Fon & Sabit Getiri',
    subtitle: 'Düşük dalgalanmalı para piyasası, eurobond ve altın fonu sepeti.',
    riskLevel: 'Düşük Risk',
    expectedAnnualPct: '+%34 Potansiyel',
    themeColor: '#34D399',
    items: [
      { symbol: 'PPF', weightPct: 40 },
      { symbol: 'EBF', weightPct: 30 },
      { symbol: 'ALF', weightPct: 30 },
    ],
  },
];

export type SignalStrength = 'GÜÇLÜ AL' | 'AL' | 'NÖTR' | 'SAT' | 'GÜÇLÜ SAT';

export interface LiveTradingSignal {
  symbol: string;
  name: string;
  category: MarketCategory;
  priceTry: number;
  change24h: number;
  strength: SignalStrength;
  recommendedSide: PositionSide;
  confidencePct: number;
  rsiEstimate: number;
  trendNote: string;
  entryPriceTry: number;
  tp1Try: number;
  tp2Try: number;
  slTry: number;
  suggestedLeverage: number;
  timeframe: string;
}

const SIGNAL_WATCHLIST = [
  'BTC',
  'ETH',
  'SOL',
  'XRP',
  'SUI',
  'RENDER',
  'THYAO',
  'ASELS',
  'GARAN',
  'KCHOL',
  'FROTO',
  'ASTOR',
  'GAUTRY',
  'BRENT',
  'EURTRY',
  'XAGTRY',
];

export function generateLiveSignals(markets: MarketInstrument[]): LiveTradingSignal[] {
  const map: Record<string, MarketInstrument> = {};
  for (const m of markets) map[m.symbol] = m;

  const signals: LiveTradingSignal[] = [];

  for (const sym of SIGNAL_WATCHLIST) {
    const m = map[sym];
    if (!m) continue;

    const sp = m.sparkline;
    const first = sp[0] || m.priceTry;
    const mid = sp[Math.floor(sp.length / 2)] || m.priceTry;
    const last = m.priceTry;

    const shortMom = ((last - mid) / Math.max(0.0001, mid)) * 100;
    const fullMom = ((last - first) / Math.max(0.0001, first)) * 100;
    const composite = shortMom * 0.55 + m.change24h * 0.35 + fullMom * 0.1;

    // Derive deterministic RSI(14)-like score in 22..78 range
    const rsiEstimate = Math.max(22, Math.min(79, Math.round(50 + composite * 3.8)));

    let strength: SignalStrength = 'NÖTR';
    let recommendedSide: PositionSide = 'LONG';
    let trendNote = 'Yatay bant içinde hacim birikimi izleniyor.';

    if (composite >= 2.2) {
      strength = 'GÜÇLÜ AL';
      recommendedSide = 'LONG';
      trendNote = 'EMA 9/21 yukarı kesişimi ve güçlü alıcı hacmi teyit edildi.';
    } else if (composite >= 0.65) {
      strength = 'AL';
      recommendedSide = 'LONG';
      trendNote = 'Yükselen dip yapısı korunuyor, direnç kırılımı yaklaşıyor.';
    } else if (composite <= -2.0) {
      strength = 'GÜÇLÜ SAT';
      recommendedSide = 'SHORT';
      trendNote = 'Destek kırılımı sonrası artan satış baskısı ve negatif momentum.';
    } else if (composite <= -0.65) {
      strength = 'SAT';
      recommendedSide = 'SHORT';
      trendNote = 'Kısa vadeli direnç bölgesinden ret geldi, geri çekilme olasılığı yüksek.';
    }

    const confidencePct = Math.min(
      94,
      Math.max(58, Math.round(64 + Math.abs(composite) * 5.2))
    );

    const tpMult1 = recommendedSide === 'LONG' ? 1 + m.volatility * 1.4 : 1 - m.volatility * 1.4;
    const tpMult2 = recommendedSide === 'LONG' ? 1 + m.volatility * 2.8 : 1 - m.volatility * 2.8;
    const slMult = recommendedSide === 'LONG' ? 1 - m.volatility * 0.95 : 1 + m.volatility * 0.95;

    signals.push({
      symbol: m.symbol,
      name: m.name,
      category: m.category,
      priceTry: m.priceTry,
      change24h: m.change24h,
      strength,
      recommendedSide,
      confidencePct,
      rsiEstimate,
      trendNote,
      entryPriceTry: m.priceTry,
      tp1Try: m.priceTry * tpMult1,
      tp2Try: m.priceTry * tpMult2,
      slTry: Math.max(0.0001, m.priceTry * slMult),
      suggestedLeverage: m.category === 'crypto' ? 10 : m.category === 'commodity' ? 10 : 5,
      timeframe: m.category === 'crypto' ? '15dk / 1S' : '1S / 4S',
    });
  }

  return signals.sort((a, b) => b.confidencePct - a.confidencePct);
}

export interface ExpertAnalysisItem {
  id: string;
  symbol: string;
  analystName: string;
  analystRole: string;
  rating: 'GÜÇLÜ AL' | 'AL' | 'TUT' | 'SAT';
  horizon: string;
  targetMultiplier: number; // Applied to live price to always stay realistic
  supportMult: number;
  resistanceMult: number;
  headline: string;
  summary: string;
  catalysts: string[];
}

export const EXPERT_ANALYSES: ExpertAnalysisItem[] = [
  {
    id: 'an_btc',
    symbol: 'BTC',
    analystName: 'Dr. Hakan Erdem',
    analystRole: 'Baş Kripto Stratejisti',
    rating: 'GÜÇLÜ AL',
    horizon: 'Orta Vade (30 Gün)',
    targetMultiplier: 1.16,
    supportMult: 0.94,
    resistanceMult: 1.07,
    headline: 'Kurumsal ETF girişleri ve daralan borsa arzı yukarı trendi destekliyor',
    summary:
      'Zincir üstü veriler uzun vadeli tutucuların satış iştahının tarihi diplerde olduğunu gösteriyor. Günlük grafikte 21 günlük üstel ortalama üzerinde kalıcılık sağlandıkça geri çekilmeler kademeli alım fırsatı sunuyor.',
    catalysts: ['Spot kurumsal talep artışı', 'Borsalardaki BTC rezervinin düşmesi', 'Güçlü haftalık kapanış'],
  },
  {
    id: 'an_thyao',
    symbol: 'THYAO',
    analystName: 'Merve Aydın, CFA',
    analystRole: 'BIST Havacılık & Ulaştırma Analisti',
    rating: 'GÜÇLÜ AL',
    horizon: '3–6 Ay',
    targetMultiplier: 1.24,
    supportMult: 0.95,
    resistanceMult: 1.09,
    headline: 'Kargo geliri büyümesi ve yüksek doluluk oranlarıyla güçlü FAVÖK marjı',
    summary:
      'Uluslararası yolcu kapasitesindeki artış ve kargo birim gelirlerindeki direnç şirketin döviz bazlı nakit üretimini zirvede tutuyor. Çarpan bazında küresel rakiplerine göre hâlâ iskontolu işlem görüyor.',
    catalysts: ['Yüksek dış hat doluluk oranı', 'Döviz bazlı gelir yapısı', 'Cazip F/K çarpanı'],
  },
  {
    id: 'an_asels',
    symbol: 'ASELS',
    analystName: 'Kerem Soylu',
    analystRole: 'Savunma & Teknoloji Araştırma Müdürü',
    rating: 'GÜÇLÜ AL',
    horizon: '6 Ay',
    targetMultiplier: 1.28,
    supportMult: 0.94,
    resistanceMult: 1.1,
    headline: 'Rekor ihracat bakiye siparişleri yeni büyüme döngüsünü tetikliyor',
    summary:
      'Yüksek katma değerli radar, aviyonik ve hava savunma sözleşmeleri nakit akışı görünürlüğünü önümüzdeki yıllara taşıyor. Teknik görünümde yükselen kanal üst bandına doğru ivmelenme görülüyor.',
    catalysts: ['Yeni ihracat sözleşmeleri', 'Ar-Ge yatırımlarının ciroya dönüşü', 'Güçlü kurumsal fon ilgisi'],
  },
  {
    id: 'an_sol',
    symbol: 'SOL',
    analystName: 'Caner Yılmaz',
    analystRole: 'DeFi & Layer-1 Analisti',
    rating: 'AL',
    horizon: 'Kısa–Orta Vade',
    targetMultiplier: 1.21,
    supportMult: 0.91,
    resistanceMult: 1.08,
    headline: 'DEX işlem hacmi liderliği ve düşük işlem ücreti ekosistemi büyütüyor',
    summary:
      'Ağ üzerindeki aktif cüzdan sayısı ve merkeziyetsiz borsa hacmi tüm rakip ağların üzerinde seyrediyor. 4 saatlik Bollinger sıkışması yukarı kırılırsa 10x izole pozisyonlar için net R:R oluşabilir.',
    catalysts: ['Rekor DEX hacmi', 'Artan geliştirici aktivitesi', 'Pozitif RSI momentumu'],
  },
  {
    id: 'an_gautry',
    symbol: 'GAUTRY',
    analystName: 'Prof. Dr. Selim Karaca',
    analystRole: 'Makroekonomi & Emtia Uzmanı',
    rating: 'AL',
    horizon: 'Uzun Vade',
    targetMultiplier: 1.15,
    supportMult: 0.97,
    resistanceMult: 1.05,
    headline: 'Merkez bankalarının fiziki altın alımları taban fiyatı yukarı çekiyor',
    summary:
      'Küresel belirsizlikler ve merkez bankalarının rezerv çeşitlendirme politikası ons altını desteklemeye devam ediyor. Portföy volatilitesini dengelemek için %20–%30 ağırlıkla altın taşımak risk profilini güçlendirir.',
    catalysts: ['Merkez bankası rezerv alımları', 'Jeopolitik koruma talebi', 'Düşük korelasyon avantajı'],
  },
  {
    id: 'an_garan',
    symbol: 'GARAN',
    analystName: 'Deniz Akın',
    analystRole: 'Bankacılık Sektör Analisti',
    rating: 'AL',
    horizon: '3 Ay',
    targetMultiplier: 1.19,
    supportMult: 0.95,
    resistanceMult: 1.07,
    headline: 'Güçlü özkaynak kârlılığı ve net faiz marjında toparlanma beklentisi',
    summary:
      'Sektör ortalamasının üzerindeki sermaye yeterlilik rasyosu ve komisyon gelirlerindeki sürdürülebilir artış bankayı yabancı yatırımcı akımlarında ilk sıraya taşıyor.',
    catalysts: ['Yüksek özkaynak kârlılığı', 'Yabancı kurumsal giriş potansiyeli', 'Güçlü aktif kalitesi'],
  },
];
