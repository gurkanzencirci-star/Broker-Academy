import {
  ConsultingContract,
  CopyTraderProfile,
  EmployeeCandidate,
  MarketInstrument,
  MiningRigDef,
} from '../types';

export const EMPLOYEE_CANDIDATES: EmployeeCandidate[] = [
  {
    id: 'emp_kerem',
    name: 'Kerem Yılmaz',
    role: 'Scalping & Momentum Trader',
    specialty: 'crypto',
    hireCostTry: 65_000,
    dailySalaryTry: 6_500,
    baseWinRate: 62,
    riskProfile: 'Orta',
    bio: 'Kripto paritelerinde yüksek likiditeli kısa vadeli kırılımları takip eder.',
    avatarColor: '#FCD535',
  },
  {
    id: 'emp_defne',
    name: 'Defne Arslan',
    role: 'BIST 100 Kıdemli Analisti',
    specialty: 'bist',
    hireCostTry: 95_000,
    dailySalaryTry: 9_000,
    baseWinRate: 66,
    riskProfile: 'Düşük',
    bio: 'Bilanço odaklı BIST 30 ve sanayi hisselerinde istikrarlı getiri üretir.',
    avatarColor: '#0ECB81',
  },
  {
    id: 'emp_burak',
    name: 'Burak Kaya',
    role: 'Kaldıraçlı Türev Uzmanı',
    specialty: 'crypto',
    hireCostTry: 145_000,
    dailySalaryTry: 14_000,
    baseWinRate: 60,
    riskProfile: 'Yüksek',
    bio: 'Volatilite patlamalarında yüksek getiri hedefli vadeli işlemler açar.',
    avatarColor: '#38BDF8',
  },
  {
    id: 'emp_zeynep',
    name: 'Zeynep Çelik',
    role: 'Emtia & Forex Stratejisti',
    specialty: 'commodity',
    hireCostTry: 185_000,
    dailySalaryTry: 16_500,
    baseWinRate: 68,
    riskProfile: 'Düşük',
    bio: 'Altın, petrol ve majör döviz çiftlerinde makro trendleri değerlendirir.',
    avatarColor: '#A78BFA',
  },
  {
    id: 'emp_caner',
    name: 'Caner Demir',
    role: 'ABD Teknoloji & Nasdaq Trader',
    specialty: 'global',
    hireCostTry: 260_000,
    dailySalaryTry: 22_000,
    baseWinRate: 69,
    riskProfile: 'Orta',
    bio: 'Yapay zeka ve yarı iletken hisselerinde kurumsal akışı takip eder.',
    avatarColor: '#FB923C',
  },
  {
    id: 'emp_elif',
    name: 'Elif Şahin',
    role: 'Kurumsal Portföy Direktörü',
    specialty: 'all',
    hireCostTry: 420_000,
    dailySalaryTry: 34_000,
    baseWinRate: 74,
    riskProfile: 'Düşük',
    bio: 'Çoklu varlık sınıflarında hedge stratejileriyle yüksek net kâr üretir.',
    avatarColor: '#F472B6',
  },
  {
    id: 'emp_mert',
    name: 'Mert Aksoy',
    role: 'Quant & HFT Algoritma Lideri',
    specialty: 'crypto',
    hireCostTry: 310_000,
    dailySalaryTry: 25_000,
    baseWinRate: 72,
    riskProfile: 'Orta',
    bio: 'Yüksek frekanslı istatistiksel arbitraj ve emir defteri dengesizliği yakalar.',
    avatarColor: '#22D3EE',
  },
  {
    id: 'emp_selma',
    name: 'Selma Karadağ',
    role: 'M&A & Kurumsal Finans Direktörü',
    specialty: 'bist',
    hireCostTry: 360_000,
    dailySalaryTry: 28_000,
    baseWinRate: 73,
    riskProfile: 'Düşük',
    bio: 'Şirket birleşmeleri, halka arz değerlemesi ve BIST kurumsal blok işlemlerini yönetir.',
    avatarColor: '#34D399',
  },
  {
    id: 'emp_emirhan',
    name: 'Emirhan Koç',
    role: 'Baş Risk & Hazine Yöneticisi (CRO)',
    specialty: 'fund',
    hireCostTry: 215_000,
    dailySalaryTry: 18_500,
    baseWinRate: 71,
    riskProfile: 'Düşük',
    bio: 'Eurobond, TEFAS ve hazine faiz eğrisinde düşük drawdown ile istikrarlı getiri üretir.',
    avatarColor: '#60A5FA',
  },
  {
    id: 'emp_aylin',
    name: 'Aylin Erdem',
    role: 'Küresel Makro & FX Stratejisti',
    specialty: 'global',
    hireCostTry: 295_000,
    dailySalaryTry: 24_000,
    baseWinRate: 70,
    riskProfile: 'Orta',
    bio: 'FED, ECB ve TCMB faiz döngülerinde majör parite ve endeks trendlerini yakalar.',
    avatarColor: '#C084FC',
  },
  {
    id: 'emp_volkan',
    name: 'Volkan Şimşek',
    role: 'Enerji & Emtia Masası Başkanı',
    specialty: 'commodity',
    hireCostTry: 240_000,
    dailySalaryTry: 20_500,
    baseWinRate: 69,
    riskProfile: 'Orta',
    bio: 'Brent petrol, altın, bakır ve doğal gaz kontratlarında mevsimsel akışı okur.',
    avatarColor: '#F59E0B',
  },
  {
    id: 'emp_nazli',
    name: 'Nazlı Öztürk',
    role: 'Girişim Sermayesi (VC) Ortağı',
    specialty: 'global',
    hireCostTry: 480_000,
    dailySalaryTry: 38_000,
    baseWinRate: 75,
    riskProfile: 'Orta',
    bio: 'Yapay zeka, yarı iletken ve unicorn adayı teknoloji hisselerinde erken büyüme yakalar.',
    avatarColor: '#FB7185',
  },
  {
    id: 'emp_taha',
    name: 'Taha Güler',
    role: 'Opsiyon & Volatilite Masası Uzmanı',
    specialty: 'all',
    hireCostTry: 560_000,
    dailySalaryTry: 44_000,
    baseWinRate: 77,
    riskProfile: 'Düşük',
    bio: 'Delta-nötr opsiyon stratejileri ve çoklu piyasa korumasıyla yüksek Sharpe oranı sağlar.',
    avatarColor: '#FBBF24',
  },
  {
    id: 'emp_deniz',
    name: 'Deniz Soylu',
    role: 'Agresif Kripto Balina Avcısı',
    specialty: 'crypto',
    hireCostTry: 120_000,
    dailySalaryTry: 11_500,
    baseWinRate: 56,
    riskProfile: 'Yüksek',
    bio: 'Yüksek riskli altcoin kırılımlarını kovalar — verimli olmazsa Otomatik İK ile kovulabilir.',
    avatarColor: '#F87171',
  },
];

export const MINING_RIGS: MiningRigDef[] = [
  {
    id: 'rig_gpu_starter',
    name: 'RTX 5090 Masaüstü Rig',
    tier: 'Başlangıç',
    hashrateTh: 18,
    costTry: 55_000,
    dailyGrossTry: 4_800,
    dailyPowerCostTry: 950,
    description: 'Ev/ofis tipi düşük tüketimli ekran kartı madencilik ünitesi.',
  },
  {
    id: 'rig_asic_s21',
    name: 'HyperHash S21 Pro ASIC',
    tier: 'Profesyonel',
    hashrateTh: 234,
    costTry: 165_000,
    dailyGrossTry: 15_500,
    dailyPowerCostTry: 2_800,
    description: 'Yüksek verimli endüstriyel SHA-256 işlemci modülü.',
  },
  {
    id: 'rig_hydro_rack',
    name: 'Sıvı Soğutmalı Rack Kabin (8x)',
    tier: 'Kurumsal',
    hashrateTh: 1_950,
    costTry: 640_000,
    dailyGrossTry: 62_000,
    dailyPowerCostTry: 9_500,
    description: 'Sessiz sıvı soğutma mimarisiyle 7/24 kesintisiz blok ödülü.',
  },
  {
    id: 'rig_solar_container',
    name: 'Güneş Enerjili Maden Konteyneri',
    tier: 'Endüstriyel',
    hashrateTh: 7_800,
    costTry: 2_250_000,
    dailyGrossTry: 225_000,
    dailyPowerCostTry: 18_000,
    description: 'Kendi güneş panelleriyle enerji maliyetini %70 düşüren tesis.',
  },
  {
    id: 'rig_geothermal_farm',
    name: 'Jeotermal Veri Çiftliği',
    tier: 'Holding',
    hashrateTh: 28_000,
    costTry: 8_500_000,
    dailyGrossTry: 910_000,
    dailyPowerCostTry: 65_000,
    description: 'Doğal soğutmalı dev kripto doğrulama ve likidite tesisi.',
  },
  {
    id: 'rig_quantum_center',
    name: 'Kuantum Hash Veri Merkezi',
    tier: 'Efsanevi',
    hashrateTh: 110_000,
    costTry: 28_000_000,
    dailyGrossTry: 3_250_000,
    dailyPowerCostTry: 190_000,
    description: 'Küresel blok zinciri ağının en büyük kurumsal doğrulama üssü.',
  },
];

export const CONSULTING_TEMPLATES: Omit<
  ConsultingContract,
  'id' | 'status' | 'assignedEmployeeId' | 'daysRemaining' | 'accumulatedPnlTry'
>[] = [
  {
    clientName: 'Dr. Hakan Özdemir',
    clientType: 'Özel Servet Yönetimi',
    aumTry: 1_200_000,
    durationDays: 5,
    managementFeeDailyTry: 7_500,
    performanceSharePct: 18,
    focusCategory: 'bist',
    brief: 'Düşük volatiliteli BIST temettü ve altın dengeli portföy yönetimi talep ediyor.',
  },
  {
    clientName: 'Anadolu Lojistik A.Ş.',
    clientType: 'Kurumsal Hazine',
    aumTry: 3_500_000,
    durationDays: 7,
    managementFeeDailyTry: 19_000,
    performanceSharePct: 20,
    focusCategory: 'commodity',
    brief: 'Akaryakıt ve döviz riskini dengelemek için emtia & FX aktif hedge yönetimi istiyor.',
  },
  {
    clientName: 'Ege Girişim Sermayesi',
    clientType: 'Yatırım Fonu',
    aumTry: 6_000_000,
    durationDays: 8,
    managementFeeDailyTry: 32_000,
    performanceSharePct: 22,
    focusCategory: 'crypto',
    brief: 'Kripto majör paritelerinde kontrollü momentum stratejisiyle alfa getiri hedefliyor.',
  },
  {
    clientName: 'Marmara Teknoloji Vakfı',
    clientType: 'Kurumsal Vakıf',
    aumTry: 9_500_000,
    durationDays: 10,
    managementFeeDailyTry: 48_000,
    performanceSharePct: 24,
    focusCategory: 'global',
    brief: 'Küresel teknoloji hisseleri ve endeks ETF ağırlıklı büyüme portföyü devrediyor.',
  },
  {
    clientName: 'Bosphorus Aile Ofisi',
    clientType: 'Ultra Yüksek Servet',
    aumTry: 18_000_000,
    durationDays: 12,
    managementFeeDailyTry: 95_000,
    performanceSharePct: 25,
    focusCategory: 'all',
    brief: 'Çoklu piyasa (Kripto + BIST + Altın + ABD) tam yetkili özel fon danışmanlığı teklifi.',
  },
];

export const COPY_TRADER_BOTS: CopyTraderProfile[] = [
  {
    id: 'bot_ahmet',
    name: 'Ahmet Karahan',
    handle: '@akarahan_pro',
    title: 'Kripto Trend Stratejisti',
    avatarBg: '#FCD535',
    winRatePct: 74,
    roi30dPct: 148.4,
    followers: 4_820,
    aumTry: 48_500_000,
    riskScore: 4,
    favoriteSymbols: ['BTC', 'ETH', 'SOL'],
    strategyNote: '4 saatlik EMA kırılımları ve VWAP retestleriyle disiplinli 5x–15x işlemler açar.',
  },
  {
    id: 'bot_merve',
    name: 'Merve Aydın',
    handle: '@merve_bist',
    title: 'BIST & Emtia Fon Yöneticisi',
    avatarBg: '#0ECB81',
    winRatePct: 81,
    roi30dPct: 64.2,
    followers: 3_910,
    aumTry: 62_100_000,
    riskScore: 2,
    favoriteSymbols: ['THYAO', 'ASELS', 'GAUTRY', 'TUPRS'],
    strategyNote: 'Düşük kaldıraç, yüksek kazanma oranı ve sıkı stop-loss ile sermaye korur.',
  },
  {
    id: 'bot_oguzhan',
    name: 'Oğuzhan Tekin',
    handle: '@oguzhan_scalp',
    title: 'Yüksek Frekans Scalper',
    avatarBg: '#38BDF8',
    winRatePct: 68,
    roi30dPct: 236.8,
    followers: 6_140,
    aumTry: 31_400_000,
    riskScore: 7,
    favoriteSymbols: ['SOL', 'AVAX', 'XRP', 'DOGE'],
    strategyNote: 'Kısa vadeli likidite avları ve hacim patlamalarında hızlı kâr realizasyonu yapar.',
  },
  {
    id: 'bot_derya',
    name: 'Derya Yıldız',
    handle: '@derya_nasdaq',
    title: 'Küresel Hisse & Yapay Zeka Analisti',
    avatarBg: '#A78BFA',
    winRatePct: 77,
    roi30dPct: 92.6,
    followers: 2_890,
    aumTry: 54_800_000,
    riskScore: 3,
    favoriteSymbols: ['NVDA', 'AAPL', 'MSFT', 'TSLA'],
    strategyNote: 'Büyük teknoloji hisseleri ve makro verilerle orta vadeli yönlü pozisyon taşır.',
  },
  {
    id: 'bot_serkan',
    name: 'Serkan Bozkurt',
    handle: '@serkan_macro',
    title: 'Forex & Altın Kıdemli Broker',
    avatarBg: '#FB923C',
    winRatePct: 72,
    roi30dPct: 112.5,
    followers: 3_420,
    aumTry: 41_900_000,
    riskScore: 5,
    favoriteSymbols: ['GAUTRY', 'XAUUSD', 'EURUSD', 'BRENT'],
    strategyNote: 'Merkez bankası faiz patikaları ve altın/dolar korelasyonu üzerinden işlem açar.',
  },
  {
    id: 'bot_melis',
    name: 'Melis Korkmaz',
    handle: '@melis_quant',
    title: 'Algoritmik Arbitraj Lideri',
    avatarBg: '#F472B6',
    winRatePct: 79,
    roi30dPct: 124.0,
    followers: 5_210,
    aumTry: 74_300_000,
    riskScore: 3,
    favoriteSymbols: ['ETH', 'BNB', 'LINK', 'SUI'],
    strategyNote: 'RSI uyumsuzlukları ve Bollinger bant dönüşlerinde çift yönlü (Long/Short) çalışır.',
  },
];

export interface LiveAnalystCommentary {
  id: string;
  analystName: string;
  analystRole: string;
  symbol: string;
  stance: 'ALIM BÖLGESİ' | 'DİKKATLİ TAKİP' | 'SATIŞ BASKISI';
  comment: string;
  keyLevelLabel: string;
  keyLevelTry: number;
  updatedLabel: string;
}

export function generateDynamicAnalystCommentaries(
  markets: MarketInstrument[]
): LiveAnalystCommentary[] {
  const bySym = new Map(markets.map((m) => [m.symbol, m]));
  const specs = [
    {
      id: 'an_1',
      analystName: 'Prof. Dr. Murat Sönmez',
      analystRole: 'Baş Makro Stratejist',
      symbol: 'BTC',
    },
    {
      id: 'an_2',
      analystName: 'Nihan Kılıç, CFA',
      analystRole: 'BIST Hisse Araştırma Direktörü',
      symbol: 'THYAO',
    },
    {
      id: 'an_3',
      analystName: 'Tolga Erdem',
      analystRole: 'Kripto & Türev Masası Lideri',
      symbol: 'ETH',
    },
    {
      id: 'an_4',
      analystName: 'Seda Aksoy',
      analystRole: 'Emtia & Altın Kıdemli Analisti',
      symbol: 'GAUTRY',
    },
    {
      id: 'an_5',
      analystName: 'Kaan Yalçın',
      analystRole: 'ABD Teknoloji Analisti',
      symbol: 'NVDA',
    },
    {
      id: 'an_6',
      analystName: 'Cemre Aydın',
      analystRole: 'Altcoin Momentum Uzmanı',
      symbol: 'SOL',
    },
  ];

  const out: LiveAnalystCommentary[] = [];
  for (const s of specs) {
    const m = bySym.get(s.symbol);
    if (!m) continue;
    const range = Math.max(m.high24h - m.low24h, m.priceTry * 0.005);
    const posInRange = (m.priceTry - m.low24h) / range;

    let stance: LiveAnalystCommentary['stance'] = 'DİKKATLİ TAKİP';
    let comment = '';
    let keyLevelLabel = 'Kritik Destek';
    let keyLevelTry = m.low24h * 1.004;

    if (m.change24h >= 1.5) {
      stance = 'ALIM BÖLGESİ';
      keyLevelLabel = 'Kırılım Hedefi';
      keyLevelTry = m.high24h * 1.022;
      comment = `${m.symbol} son 24 saatte +%${m.change24h.toFixed(
        2
      )} primle alıcı kontrolünde. 24s bandının %${Math.round(
        posInRange * 100
      )} bölgesinde fiyatlanıyor; geri çekilmelerde VWAP üzeri tutunma sürerse yukarı momentum devam edebilir.`;
    } else if (m.change24h <= -1.5) {
      stance = 'SATIŞ BASKISI';
      keyLevelLabel = 'Ana Destek';
      keyLevelTry = m.low24h * 0.988;
      comment = `${m.symbol} gün içinde %${m.change24h.toFixed(
        2
      )} geri çekilme ile kısa vadeli satıcı baskısında. Kaldıraçlı işlemlerde kademeli giriş ve sıkı stop-loss disiplini ön planda tutulmalı.`;
    } else {
      stance = 'DİKKATLİ TAKİP';
      keyLevelLabel = 'Direnç Eşiği';
      keyLevelTry = m.high24h * 1.01;
      comment = `${m.symbol} son 24 saatte %${m.change24h.toFixed(
        2
      )} ile yatay sıkışma bölgesinde. Hacimli yön kırılımı gelmeden yüksek kaldıraç yerine limit emirlerle destek-direnç takibi daha sağlıklı görünüyor.`;
    }

    out.push({
      ...s,
      stance,
      comment,
      keyLevelLabel,
      keyLevelTry,
      updatedLabel: 'Canlı Veri Analizi',
    });
  }
  return out;
}

export const FAQ_ITEMS: { q: string; a: string }[] = [
  {
    q: 'Broker Academy tamamen ücretsiz mi? Gerçek para riske giriyor mu?',
    a: 'Evet, uygulama %100 ücretsiz ve risksiz bir profesyonel finans simülatörüdür. Gerçek para yatırmazsınız; canlı piyasa verileri üzerinde sanal sermaye ile sınırsız işlem antrenmanı yaparsınız.',
  },
  {
    q: 'Piyasa verileri gerçek zamanlı mı?',
    a: 'Kripto pariteleri ve dolar/TL kuru ücretsiz açık piyasa veri kaynaklarından anlık olarak çekilir; BIST 100, ABD hisseleri, emtia ve fon pariteleri ise gerçekçi volatilite motoruyla kesintisiz güncellenir.',
  },
  {
    q: '125x kaldıraçta likidasyon nasıl hesaplanıyor?',
    a: 'Kaldıraçlı işlemlerde gerçekçi kademeli sürdürme teminatı (MMR) uygulanır. 125x kaldıraçta başlangıç teminatı %0,80, sürdürme teminatı %0,28 olarak hesaplanır; yani giriş fiyatından ~%0,52 ters hareket gerçekleşmeden likidasyon olmaz.',
  },
  {
    q: 'Maaşlı çalışanlar ve prim sistemi nasıl işler?',
    a: 'Holding Yönetimi bölümünden farklı uzmanlıklara sahip traderlar işe alabilirsiniz. Çalışanlar sizin adınıza otomatik işlem yapar; kâr ettiren çalışanlara prim vererek başarı oranlarını yükseltebilir, zarar ettirenlere prim vermeden uyarabilir veya işten çıkarabilirsiniz.',
  },
  {
    q: 'Mining cihazları ve danışmanlık teklifleri nasıl gelir sağlar?',
    a: 'Kazandığınız sanal kârlarla mining cihazları satın alarak elektrik gideri düşülmüş net günlük pasif gelir elde edersiniz. Ayrıca gelen kurumsal danışmanlık tekliflerini kabul edip çalışanlarınıza atayarak yüksek yönetim ve performans komisyonları kazanabilirsiniz.',
  },
  {
    q: 'Copy Trade özelliği nasıl çalışır?',
    a: 'Trading Alanı içindeki Copy Trade sekmesinde aktif işlem yapan lider traderları inceleyebilir, belirlediğiniz bütçeyle tek tıkla kopyalamaya başlayabilirsiniz. Lider trader kâr elde ettikçe kopyaladığınız sermaye büyür; istediğiniz an durdurup kârınızı çekebilirsiniz.',
  },
  {
    q: 'Yönetici asistanı mail sistemi ne işe yarar?',
    a: 'Kıdemli asistanınız Selin Hanım her oyun gününde holding bilançonuzu, çalışan kâr/zarar özetini, mining gelirlerinizi ve danışmanlık komisyonlarınızı üst menüdeki E-Posta Gelen Kutunuza rapor olarak gönderir. İstediğiniz zaman anlık bilanço maili talep edebilirsiniz.',
  },
  {
    q: 'Sesli bildirimleri ve anlık bildirimleri kapatabilir miyim?',
    a: 'Evet. Üst menüdeki ses ve bildirim düğmelerinden veya Ayarlar penceresinden ses efektlerini, anlık açılır bildirimleri ve balina radarını ayrı ayrı açıp kapatabilirsiniz.',
  },
];
