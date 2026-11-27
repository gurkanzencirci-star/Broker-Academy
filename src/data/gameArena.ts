export type AuctionHallId = 'small' | 'medium' | 'mega' | 'giant';

export interface AuctionLotTemplate {
  id: string;
  hallId: AuctionHallId;
  name: string;
  category: string;
  location: string;
  startingBidTry: number;
  marketValueTry: number;
  buyNowTry: number;
  dailyYieldTry: number;
  xpReward: number;
  description: string;
}

export const AUCTION_HALLS: {
  id: AuctionHallId;
  name: string;
  subtitle: string;
  minRangeLabel: string;
  accent: string;
}[] = [
  {
    id: 'small',
    name: 'Küçük Salon',
    subtitle: 'Başlangıç İhaleleri',
    minRangeLabel: '80B – 300B ₺',
    accent: '#0ECB81',
  },
  {
    id: 'medium',
    name: 'Orta Salon',
    subtitle: 'Ticari Portföyler',
    minRangeLabel: '350B – 1.2M ₺',
    accent: '#38BDF8',
  },
  {
    id: 'mega',
    name: 'Mega Salon',
    subtitle: 'Holding İştirakleri',
    minRangeLabel: '1.5M – 5M ₺',
    accent: '#FCD535',
  },
  {
    id: 'giant',
    name: 'Dev Salon',
    subtitle: 'Küresel Dev Varlıklar',
    minRangeLabel: '6M+ ₺',
    accent: '#A78BFA',
  },
];

export const AUCTION_LOTS: AuctionLotTemplate[] = [
  // Küçük Salon
  {
    id: 'auc_butik_ofis',
    hallId: 'small',
    name: 'Finans Merkezi Butik Ofis Katı',
    category: 'Ticari Gayrimenkul',
    location: 'İstanbul · Finans Merkezi',
    startingBidTry: 95_000,
    marketValueTry: 165_000,
    buyNowTry: 195_000,
    dailyYieldTry: 7_200,
    xpReward: 140,
    description: 'Finans bölgesinde kiracısı hazır, yüksek doluluklu prestij ofis katı.',
  },
  {
    id: 'auc_mini_mining',
    hallId: 'small',
    name: 'İcradan 24’lü ASIC Mining Konteyneri',
    category: 'Teknoloji Varlığı',
    location: 'Ankara · Ostim',
    startingBidTry: 140_000,
    marketValueTry: 240_000,
    buyNowTry: 280_000,
    dailyYieldTry: 11_500,
    xpReward: 180,
    description: 'Kurulu soğutma sistemli, anında üretime hazır mobil madencilik konteyneri.',
  },
  {
    id: 'auc_e_ticaret_depo',
    hallId: 'small',
    name: 'Akıllı E-Ticaret Dağıtım Deposu',
    category: 'Lojistik',
    location: 'Kocaeli · Gebze',
    startingBidTry: 185_000,
    marketValueTry: 310_000,
    buyNowTry: 360_000,
    dailyYieldTry: 15_200,
    xpReward: 210,
    description: 'Otomatik barkod hatlı ve uzun vadeli kargo sözleşmeli lojistik üs.',
  },
  // Orta Salon
  {
    id: 'auc_fintech_hisse',
    hallId: 'medium',
    name: 'Ödeme Sistemleri Fintech %18 Hissesi',
    category: 'Kurumsal İştirak',
    location: 'İstanbul · Maslak',
    startingBidTry: 420_000,
    marketValueTry: 690_000,
    buyNowTry: 820_000,
    dailyYieldTry: 34_000,
    xpReward: 340,
    description: 'Hızlı büyüyen dijital cüzdan ve POS altyapı girişiminde kâr payı ortaklığı.',
  },
  {
    id: 'auc_gunes_tarlasi',
    hallId: 'medium',
    name: '4 MW Lisanslı Güneş Enerji Santrali',
    category: 'Enerji Altyapısı',
    location: 'Konya · Karapınar',
    startingBidTry: 640_000,
    marketValueTry: 980_000,
    buyNowTry: 1_150_000,
    dailyYieldTry: 49_500,
    xpReward: 420,
    description: 'Devlet alım garantili, döviz bazlı istikrarlı elektrik üretim geliri.',
  },
  {
    id: 'auc_marina_otel',
    hallId: 'medium',
    name: 'Bodrum Marina Butik Otel İşletmesi',
    category: 'Turizm & Gayrimenkul',
    location: 'Muğla · Bodrum',
    startingBidTry: 850_000,
    marketValueTry: 1_320_000,
    buyNowTry: 1_550_000,
    dailyYieldTry: 68_000,
    xpReward: 520,
    description: '12 ay yüksek doluluk oranına sahip lüks yat limanı konaklama tesisi.',
  },
  // Mega Salon
  {
    id: 'auc_veri_merkezi',
    hallId: 'mega',
    name: 'Tier-4 Yapay Zekâ Veri Merkezi',
    category: 'Bulut & Altyapı',
    location: 'İstanbul · Tuzla',
    startingBidTry: 1_850_000,
    marketValueTry: 2_850_000,
    buyNowTry: 3_350_000,
    dailyYieldTry: 148_000,
    xpReward: 780,
    description: 'Bankalar ve AI şirketlerine GPU kiralayan yüksek marjlı veri tesisi.',
  },
  {
    id: 'auc_borsa_kulesi',
    hallId: 'mega',
    name: 'Finans Merkezi 14 Katlı İş Kulesi',
    category: 'Plaza & Ofis',
    location: 'İstanbul · Ataşehir',
    startingBidTry: 2_900_000,
    marketValueTry: 4_400_000,
    buyNowTry: 5_100_000,
    dailyYieldTry: 235_000,
    xpReward: 1_050,
    description: 'Kurumsal aracı kurumlara kiralanmış A+ sınıfı finans merkezi kulesi.',
  },
  {
    id: 'auc_liman_terminali',
    hallId: 'mega',
    name: 'Ege Konteyner Liman Terminali Payı',
    category: 'Denizcilik & Lojistik',
    location: 'İzmir · Aliağa',
    startingBidTry: 3_750_000,
    marketValueTry: 5_600_000,
    buyNowTry: 6_450_000,
    dailyYieldTry: 310_000,
    xpReward: 1_300,
    description: 'Uluslararası deniz ticareti hacminden dolar bazlı günlük elleçleme geliri.',
  },
  // Dev Salon
  {
    id: 'auc_ozel_banka',
    hallId: 'giant',
    name: 'Yatırım Bankası %25 Kurucu Ortaklığı',
    category: 'Finans Kurumu',
    location: 'İstanbul · Finans Merkezi',
    startingBidTry: 6_800_000,
    marketValueTry: 10_200_000,
    buyNowTry: 11_800_000,
    dailyYieldTry: 580_000,
    xpReward: 2_100,
    description: 'Kurumsal kredi ve halka arz komisyonlarından dev günlük temettü akışı.',
  },
  {
    id: 'auc_havayolu_filo',
    hallId: 'giant',
    name: 'Kargo Havayolu Filosu & Hangar',
    category: 'Havacılık',
    location: 'İstanbul · Havalimanı',
    startingBidTry: 9_500_000,
    marketValueTry: 14_500_000,
    buyNowTry: 16_900_000,
    dailyYieldTry: 840_000,
    xpReward: 2_800,
    description: 'Avrupa-Asya hattında 7/24 çalışan 4 adet geniş gövde kargo uçağı ortaklığı.',
  },
  {
    id: 'auc_global_fon',
    hallId: 'giant',
    name: 'Küresel Algoritmik Hedge Fon Lisansı',
    category: 'Küresel Finans',
    location: 'Londra · İstanbul',
    startingBidTry: 14_000_000,
    marketValueTry: 21_000_000,
    buyNowTry: 24_500_000,
    dailyYieldTry: 1_320_000,
    xpReward: 4_000,
    description: 'Kurumsal fon yönetim ücretleri ve performans primleriyle zirve nakit akışı.',
  },
];

export interface RealEstateProjectTemplate {
  id: string;
  name: string;
  category: string;
  location: string;
  costTry: number;
  buildDays: number;
  dailyYieldTry: number;
  xpReward: number;
  accent: string;
  description: string;
}

export const REAL_ESTATE_PROJECTS: RealEstateProjectTemplate[] = [
  {
    id: 'proj_rezidans',
    name: 'Finans Park Rezidans',
    category: 'Konut & Kira',
    location: 'İstanbul · Ümraniye',
    costTry: 220_000,
    buildDays: 4,
    dailyYieldTry: 14_500,
    xpReward: 160,
    accent: '#0ECB81',
    description: '48 dairelik akıllı rezidans projesi; tamamlandığında düzenli kira getirisi üretir.',
  },
  {
    id: 'proj_lojistik',
    name: 'Marmara Otomasyon Lojistik Üssü',
    category: 'Endüstriyel',
    location: 'Kocaeli · Dilovası',
    costTry: 540_000,
    buildDays: 6,
    dailyYieldTry: 38_000,
    xpReward: 320,
    accent: '#38BDF8',
    description: 'Robotik depolama ve ihracat aktarma merkezi; yüksek kurumsal kira sözleşmeli.',
  },
  {
    id: 'proj_ges',
    name: 'Anadolu 10 MW Hibrit GES & RES',
    category: 'Yenilenebilir Enerji',
    location: 'Eskişehir · Sivrihisar',
    costTry: 1_150_000,
    buildDays: 8,
    dailyYieldTry: 86_000,
    xpReward: 550,
    accent: '#FCD535',
    description: 'Güneş ve rüzgar hibrit enerji santrali; kesintisiz günlük elektrik satış geliri.',
  },
  {
    id: 'proj_datacenter',
    name: 'Bosphorus AI & Bulut Veri Kampüsü',
    category: 'Teknoloji',
    location: 'İstanbul · Pendik',
    costTry: 2_600_000,
    buildDays: 10,
    dailyYieldTry: 215_000,
    xpReward: 950,
    accent: '#A78BFA',
    description: 'Yüksek hızlı fiber ve AI işlemci kümeleriyle kurumsal abonelik nakit makinesi.',
  },
  {
    id: 'proj_marina',
    name: 'Ege Lüks Marina & AVM Kompleksi',
    category: 'Turizm & Ticaret',
    location: 'İzmir · Çeşme',
    costTry: 5_200_000,
    buildDays: 12,
    dailyYieldTry: 465_000,
    xpReward: 1_650,
    accent: '#F59E0B',
    description: 'Süperyat bağlama limanı ve lüks marka mağazalarıyla devasa döviz bazlı gelir.',
  },
  {
    id: 'proj_plaza',
    name: 'Broker Academy Genel Merkez Kulesi',
    category: 'Finans İkonu',
    location: 'İstanbul · Maslak',
    costTry: 11_000_000,
    buildDays: 15,
    dailyYieldTry: 1_080_000,
    xpReward: 3_200,
    accent: '#FCD535',
    description: '42 katlı ikonik finans gökdeleni — holdinginin prestijini ve gelirini zirveye taşır.',
  },
];

export interface CeoEventChoice {
  id: string;
  label: string;
  riskTag: 'Düşük Risk' | 'Orta Risk' | 'Yüksek Risk';
  cashMinTry: number;
  cashMaxTry: number;
  xpDelta: number;
  creditDelta: number;
  successNote: string;
  failNote: string;
  winChancePct: number;
}

export interface CeoEventDef {
  id: string;
  category: 'Makro Ekonomi' | 'Holding Stratejisi' | 'Piyasa Fırsatı' | 'Kurumsal PR';
  title: string;
  summary: string;
  choices: CeoEventChoice[];
}

export const CEO_DECISION_EVENTS: CeoEventDef[] = [
  {
    id: 'evt_tcmb_rate',
    category: 'Makro Ekonomi',
    title: 'Merkez Bankası Sürpriz Politika Kararı Açıkladı',
    summary:
      'Piyasalarda ani volatilite yükseldi. Hazine ekibin kasa stratejisi için acil kararını bekliyor.',
    choices: [
      {
        id: 'hedge',
        label: 'Döviz & Altın Hedge Pozisyonu Aç',
        riskTag: 'Düşük Risk',
        cashMinTry: 28_000,
        cashMaxTry: 65_000,
        xpDelta: 85,
        creditDelta: 8,
        winChancePct: 88,
        successNote: 'Dengeli hedge stratejin kur dalgalanmasından net kâr üretti.',
        failNote: 'Piyasa hızla normalleşince küçük bir hedge maliyeti oluştu.',
      },
      {
        id: 'bond_arb',
        label: 'Kısa Vadeli Tahvil Arbitrajına Gir',
        riskTag: 'Orta Risk',
        cashMinTry: 55_000,
        cashMaxTry: 140_000,
        xpDelta: 130,
        creditDelta: 12,
        winChancePct: 72,
        successNote: 'Getiri eğrisi arbitrajından yüksek hazine kârı yazıldı!',
        failNote: 'Faiz makası ters yönde açıldı, pozisyon sınırlı zararla kapatıldı.',
      },
      {
        id: 'aggressive_fx',
        label: 'Agresif Kaldıraçlı Kur Hamlesi Yap',
        riskTag: 'Yüksek Risk',
        cashMinTry: 120_000,
        cashMaxTry: 290_000,
        xpDelta: 190,
        creditDelta: 5,
        winChancePct: 54,
        successNote: 'Mükemmel zamanlama! Yüksek kaldıraçlı hamle kasayı patlattı.',
        failNote: 'Sert ters fitil stop-loss seviyesini tetikledi.',
      },
    ],
  },
  {
    id: 'evt_startup_pitch',
    category: 'Holding Stratejisi',
    title: 'Yapay Zekâ Trade Botu Girişimi Tohum Yatırımı İstiyor',
    summary:
      'Genç mühendisler geliştirdikleri düşük gecikmeli arbitraj motoruna holdingini ortak etmek istiyor.',
    choices: [
      {
        id: 'seed',
        label: 'Melek Yatırım & Kâr Ortaklığı İmzala',
        riskTag: 'Orta Risk',
        cashMinTry: 65_000,
        cashMaxTry: 185_000,
        xpDelta: 140,
        creditDelta: 10,
        winChancePct: 76,
        successNote: 'Girişim ilk çeyrekte değerlemesini katladı, holdingine temettü dağıttı!',
        failNote: 'Algoritma güncellemesi gecikti, Ar-Ge masrafı bütçeden karşılandı.',
      },
      {
        id: 'license',
        label: 'Sadece Lisans Anlaşması Yap (Güvenli)',
        riskTag: 'Düşük Risk',
        cashMinTry: 30_000,
        cashMaxTry: 58_000,
        xpDelta: 80,
        creditDelta: 6,
        winChancePct: 92,
        successNote: 'Sıfır sermaye riskiyle düzenli lisans komisyonu kazanıldı.',
        failNote: 'Düşük işlem hacmi nedeniyle beklenen komisyonun altında kalındı.',
      },
      {
        id: 'acquire',
        label: 'Tüm Fikri Mülkiyeti Satın Al',
        riskTag: 'Yüksek Risk',
        cashMinTry: 150_000,
        cashMaxTry: 360_000,
        xpDelta: 220,
        creditDelta: 15,
        winChancePct: 58,
        successNote: 'Dev satın alma başarıyla tamamlandı, kurumsal müşteriler sıraya girdi!',
        failNote: 'Entegrasyon giderleri beklenenden yüksek çıktı.',
      },
    ],
  },
  {
    id: 'evt_global_summit',
    category: 'Kurumsal PR',
    title: 'İstanbul Uluslararası Finans Zirvesi Ana Sponsorluk Teklifi',
    summary:
      'Zirve komitesi holdingine ana sahne konuşmacılığı ve kurumsal sponsorluk önerdi.',
    choices: [
      {
        id: 'keynote',
        label: 'Ana Sponsor Ol & Yatırımcı Ağı Kur',
        riskTag: 'Orta Risk',
        cashMinTry: 50_000,
        cashMaxTry: 155_000,
        xpDelta: 160,
        creditDelta: 20,
        winChancePct: 82,
        successNote: 'Zirve sonrası kurumsal kredi notun ve yeni yatırımcı akışın hızla yükseldi!',
        failNote: 'Organizasyon maliyeti yüksek kaldı ancak marka bilinirliği arttı.',
      },
      {
        id: 'panel',
        label: 'Sadece Uzman Panelist Olarak Katıl',
        riskTag: 'Düşük Risk',
        cashMinTry: 22_000,
        cashMaxTry: 48_000,
        xpDelta: 110,
        creditDelta: 10,
        winChancePct: 95,
        successNote: 'Etkileyici sunumun sayesinde yeni kurumsal bağlantılar kazandın.',
        failNote: 'Sakin geçen panelden sınırlı geri dönüş alındı.',
      },
      {
        id: 'vip_gala',
        label: 'Özel VIP Balina Gala Gecesi Düzenle',
        riskTag: 'Yüksek Risk',
        cashMinTry: 130_000,
        cashMaxTry: 310_000,
        xpDelta: 210,
        creditDelta: 24,
        winChancePct: 62,
        successNote: 'Gala gecesinde dev fon yöneticileri holdingine büyük sermaye yönlendirdi!',
        failNote: 'Yüksek gala masrafı kısa vadede nakit çıkışı oluşturdu.',
      },
    ],
  },
  {
    id: 'evt_whale_otc',
    category: 'Piyasa Fırsatı',
    title: 'Kurumsal OTC Masasında İskontolu Blok Kripto Satışı',
    summary:
      'Büyük bir fon nakde dönmek için piyasa fiyatının %6 altında blok BTC/ETH paketi teklif ediyor.',
    choices: [
      {
        id: 'flip_otc',
        label: 'Blok Paketi Al & Kademeli Arbitraj Yap',
        riskTag: 'Orta Risk',
        cashMinTry: 75_000,
        cashMaxTry: 195_000,
        xpDelta: 150,
        creditDelta: 9,
        winChancePct: 78,
        successNote: 'OTC iskontosu spot piyasada kademeli satılarak tertemiz arbitraj kârı alındı!',
        failNote: 'Piyasa satış baskısı arttı, arbitraj marjı daraldı.',
      },
      {
        id: 'broker_fee',
        label: 'Alıcı Bul & Aracılık Komisyonu Al',
        riskTag: 'Düşük Risk',
        cashMinTry: 35_000,
        cashMaxTry: 72_000,
        xpDelta: 95,
        creditDelta: 12,
        winChancePct: 94,
        successNote: 'Sıfır riskle kurumsal OTC aracılık komisyonunu kasana indirdin.',
        failNote: 'Alıcı taraf işlemi küçülttü, düşük komisyon alındı.',
      },
      {
        id: 'hold_lev',
        label: 'Kredili Al & Trend Kırılımını Bekle',
        riskTag: 'Yüksek Risk',
        cashMinTry: 160_000,
        cashMaxTry: 410_000,
        xpDelta: 240,
        creditDelta: 14,
        winChancePct: 55,
        successNote: 'Kırılım geldi! Blok pozisyon devasa bir ralliyle kapatıldı!',
        failNote: 'Beklenmedik geri çekilme marjin maliyetini artırdı.',
      },
    ],
  },
];

export interface SeasonPassMilestone {
  level: number;
  xpRequired: number;
  title: string;
  cashRewardTry: number;
  xpBonus: number;
  badgeText: string;
}

export const SEASON_PASS_MILESTONES: SeasonPassMilestone[] = [
  { level: 1, xpRequired: 100, title: 'Acemi Broker Kasası', cashRewardTry: 45_000, xpBonus: 40, badgeText: 'SV 1' },
  { level: 2, xpRequired: 300, title: 'İlk İhale Sermayesi', cashRewardTry: 75_000, xpBonus: 60, badgeText: 'SV 2' },
  { level: 3, xpRequired: 600, title: 'Analist Primi', cashRewardTry: 115_000, xpBonus: 80, badgeText: 'SV 3' },
  { level: 4, xpRequired: 1_000, title: 'Portföy Genişletme Fonu', cashRewardTry: 175_000, xpBonus: 110, badgeText: 'SV 4' },
  { level: 5, xpRequired: 1_550, title: 'Altın Lig Hazine Ödülü', cashRewardTry: 260_000, xpBonus: 150, badgeText: 'SV 5' },
  { level: 6, xpRequired: 2_250, title: 'Kurumsal Holding Teşviki', cashRewardTry: 380_000, xpBonus: 190, badgeText: 'SV 6' },
  { level: 7, xpRequired: 3_100, title: 'Balina Masası İkramiyesi', cashRewardTry: 550_000, xpBonus: 240, badgeText: 'SV 7' },
  { level: 8, xpRequired: 4_200, title: 'Platin CEO Fonu', cashRewardTry: 820_000, xpBonus: 320, badgeText: 'SV 8' },
  { level: 9, xpRequired: 5_600, title: 'Elmas Konglomera Ödülü', cashRewardTry: 1_250_000, xpBonus: 420, badgeText: 'SV 9' },
  { level: 10, xpRequired: 7_500, title: 'Efsane Broker Büyük İkramiye', cashRewardTry: 2_200_000, xpBonus: 600, badgeText: 'MAX' },
];

export const WHEEL_SLICES = [
  { label: '+50B ₺', fullLabel: '+50.000 ₺ Nakit', cash: 50_000, xp: 50, color: '#1E2329', textColor: '#EAECEF' },
  { label: '+150B ₺', fullLabel: '+150.000 ₺ Kasa Bonusu', cash: 150_000, xp: 90, color: '#0ECB81', textColor: '#0B0E11' },
  { label: '+75B ₺', fullLabel: '+75.000 ₺ & +180 XP', cash: 75_000, xp: 180, color: '#2B3139', textColor: '#FCD535' },
  { label: '+300B ₺', fullLabel: '+300.000 ₺ Büyük Ödül', cash: 300_000, xp: 160, color: '#FCD535', textColor: '#0B0E11' },
  { label: '+100B ₺', fullLabel: '+100.000 ₺ Sermaye', cash: 100_000, xp: 110, color: '#1E2329', textColor: '#38BDF8' },
  { label: '+500B ₺', fullLabel: '+500.000 ₺ MEGA İKRAMİYE', cash: 500_000, xp: 300, color: '#A78BFA', textColor: '#0B0E11' },
  { label: '+125B ₺', fullLabel: '+125.000 ₺ & +120 XP', cash: 125_000, xp: 120, color: '#2B3139', textColor: '#0ECB81' },
  { label: '+200B ₺', fullLabel: '+200.000 ₺ Altın Kasa', cash: 200_000, xp: 150, color: '#F59E0B', textColor: '#0B0E11' },
];

export const DUEL_RIVALS = [
  { id: 'r1', name: 'Emre_FX99', title: 'Fon Yöneticisi', league: 'Elmas Lig', netWorth: 5_850_000, winRate: 68, avatarBg: '#FCD535' },
  { id: 'r2', name: 'Selin_BIST', title: 'Kıdemli Analist', league: 'Elmas Lig', netWorth: 3_420_000, winRate: 64, avatarBg: '#0ECB81' },
  { id: 'r3', name: 'KriptoKartal', title: 'Pro Trader', league: 'Platin Lig', netWorth: 1_980_000, winRate: 61, avatarBg: '#38BDF8' },
  { id: 'r4', name: 'BorsaDemir', title: 'Broker Adayı', league: 'Altın Lig', netWorth: 1_120_000, winRate: 57, avatarBg: '#A78BFA' },
  { id: 'r5', name: 'Mert_Algo', title: 'Kantitatif Stratejist', league: 'Altın Lig', netWorth: 840_000, winRate: 55, avatarBg: '#F97316' },
  { id: 'r6', name: 'Zeynep_Capital', title: 'Hazine Uzmanı', league: 'Gümüş Lig', netWorth: 610_000, winRate: 52, avatarBg: '#22D3EE' },
];
