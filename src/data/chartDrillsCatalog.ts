export interface DrillCandle {
  o: number;
  h: number;
  l: number;
  c: number;
}

export type DrillAction = 'LONG' | 'SHORT' | 'WAIT';
export type DrillDifficulty = 'Başlangıç' | 'Orta' | 'İleri';
export type DrillPatternGroup =
  | 'Dönüş Formasyonları'
  | 'Trend Devam'
  | 'Klasik Yapılar'
  | 'Fiyat Hareketi (PA)'
  | 'Yatay & Tuzak';

export interface ChartDrillScenario {
  id: string;
  index: number;
  symbol: string;
  timeframe: string;
  patternName: string;
  group: DrillPatternGroup;
  difficulty: DrillDifficulty;
  title: string;
  setupNote: string;
  hint: string;
  keyLevel: number;
  keyLevelLabel: string;
  candles: DrillCandle[];
  outcomeCandles: DrillCandle[];
  correctAction: DrillAction;
  explanation: string;
}

interface PatternTemplate {
  key: string;
  patternName: string;
  group: DrillPatternGroup;
  difficulty: DrillDifficulty;
  correctAction: DrillAction;
  keyLevelRatio: number;
  keyLevelLabel: string;
  hint: string;
  setupNote: (sym: string, tf: string) => string;
  explanation: (sym: string) => string;
  // Relative normalized offsets around 100
  baseSeries: [number, number, number, number][]; // [o, h, l, c]
  outcomeSeries: [number, number, number, number][];
}

const PATTERN_TEMPLATES: PatternTemplate[] = [
  {
    key: 'hammer_support',
    patternName: 'Destekte Çekiç (Hammer)',
    group: 'Dönüş Formasyonları',
    difficulty: 'Başlangıç',
    correctAction: 'LONG',
    keyLevelRatio: 96.4,
    keyLevelLabel: 'Ana Destek',
    hint: 'Son mumun uzun alt fitili satışların agresif biçimde karşılandığını gösteriyor.',
    setupNote: (s, tf) =>
      `${s} ${tf} grafiğinde geri çekilme ana destek bölgesine ulaştı ve uzun alt fitilli çekiç mumu kapandı.`,
    explanation: (s) =>
      `${s} destekte Çekiç (Hammer) formasyonu oluşturarak likidite temizliği yaptı. Alıcı baskısıyla yukarı dönüş (LONG) yüksek olasılıklıdır.`,
    baseSeries: [
      [104.2, 105.0, 102.5, 103.0],
      [103.0, 103.4, 100.8, 101.2],
      [101.2, 101.8, 99.2, 99.6],
      [99.6, 100.1, 98.1, 98.4],
      [98.4, 98.9, 97.2, 97.6],
      [97.6, 98.0, 96.6, 96.9],
      [96.9, 97.5, 96.1, 96.5],
      [96.5, 97.1, 95.8, 96.3],
      [96.3, 97.2, 93.8, 97.0],
    ],
    outcomeSeries: [
      [97.0, 99.4, 96.8, 99.1],
      [99.1, 101.8, 98.7, 101.4],
      [101.4, 103.6, 100.9, 103.2],
    ],
  },
  {
    key: 'shooting_star',
    patternName: 'Dirençte Kayan Yıldız',
    group: 'Dönüş Formasyonları',
    difficulty: 'Başlangıç',
    correctAction: 'SHORT',
    keyLevelRatio: 105.6,
    keyLevelLabel: 'Güçlü Direnç',
    hint: 'Zirvedeki uzun üst fitil, alıcıların direnci kıramayıp satıcılara teslim olduğunu gösterir.',
    setupNote: (s, tf) =>
      `${s} ${tf} grafiğinde dik yükseliş sonrası direnç bölgesinde uzun üst fitilli Kayan Yıldız oluştu.`,
    explanation: (s) =>
      `${s} dirençte alıcı yorgunluğu yaşadı. Uzun üst fitil (Shooting Star) kâr realizasyonu ve SHORT yönlü geri çekilme sinyalidir.`,
    baseSeries: [
      [96.2, 97.5, 95.8, 97.2],
      [97.2, 98.8, 96.9, 98.5],
      [98.5, 100.4, 98.1, 100.0],
      [100.0, 101.6, 99.5, 101.3],
      [101.3, 103.0, 100.8, 102.7],
      [102.7, 104.2, 102.2, 103.9],
      [103.9, 105.4, 103.5, 105.1],
      [105.1, 106.1, 104.7, 105.5],
      [105.5, 108.6, 104.6, 104.8],
    ],
    outcomeSeries: [
      [104.8, 105.1, 102.4, 102.7],
      [102.7, 103.2, 100.1, 100.5],
      [100.5, 101.0, 98.2, 98.6],
    ],
  },
  {
    key: 'bullish_engulfing',
    patternName: 'Yutan Boğa (Bullish Engulfing)',
    group: 'Dönüş Formasyonları',
    difficulty: 'Başlangıç',
    correctAction: 'LONG',
    keyLevelRatio: 97.0,
    keyLevelLabel: 'Talep Bölgesi',
    hint: 'Son yeşil mum, önceki kırmızı mumun gövdesini tamamen içine alarak kapandı.',
    setupNote: (s, tf) =>
      `${s} ${tf} grafiğinde düşüş trendi sonunda dev bir yeşil gövde önceki kırmızı mumu tamamen yuttu.`,
    explanation: (s) =>
      `Yutan Boğa (Bullish Engulfing) formasyonu kurumsal alım iştahının satıcıları bastırdığını kanıtlar; LONG yönü öne çıkar.`,
    baseSeries: [
      [104.8, 105.4, 103.2, 103.5],
      [103.5, 104.0, 101.6, 102.0],
      [102.0, 102.5, 100.4, 100.7],
      [100.7, 101.2, 99.0, 99.4],
      [99.4, 99.8, 98.2, 98.5],
      [98.5, 99.1, 97.5, 97.8],
      [97.8, 98.3, 97.0, 97.3],
      [97.4, 97.7, 96.4, 96.6],
      [96.4, 99.6, 96.2, 99.3],
    ],
    outcomeSeries: [
      [99.3, 101.5, 98.9, 101.2],
      [101.2, 103.4, 100.8, 103.0],
      [103.0, 105.2, 102.6, 104.9],
    ],
  },
  {
    key: 'bearish_engulfing',
    patternName: 'Yutan Ayı (Bearish Engulfing)',
    group: 'Dönüş Formasyonları',
    difficulty: 'Başlangıç',
    correctAction: 'SHORT',
    keyLevelRatio: 105.0,
    keyLevelLabel: 'Arz Bölgesi',
    hint: 'Son kırmızı mum önceki yükseliş mumunu baştan sona yutarak güçlü satıcı hakimiyeti kurdu.',
    setupNote: (s, tf) =>
      `${s} ${tf} grafiğinde yükseliş kanalının üst bandında sert bir kırmızı mum önceki yeşil mumu yuttu.`,
    explanation: (s) =>
      `Arz bölgesinde oluşan Yutan Ayı formasyonu momentumun satıcılara geçtiğini gösterir; SHORT işlemi risk/ödül açısından idealdir.`,
    baseSeries: [
      [97.0, 98.4, 96.6, 98.1],
      [98.1, 99.6, 97.7, 99.2],
      [99.2, 100.8, 98.8, 100.4],
      [100.4, 102.0, 100.0, 101.7],
      [101.7, 103.2, 101.3, 102.9],
      [102.9, 104.1, 102.4, 103.8],
      [103.8, 104.9, 103.4, 104.6],
      [104.5, 105.6, 104.2, 105.3],
      [105.5, 105.8, 102.6, 102.9],
    ],
    outcomeSeries: [
      [102.9, 103.4, 100.6, 100.9],
      [100.9, 101.5, 98.8, 99.1],
      [99.1, 99.6, 97.0, 97.4],
    ],
  },
  {
    key: 'bull_flag',
    patternName: 'Boğa Bayrağı Kırılımı (Bull Flag)',
    group: 'Trend Devam',
    difficulty: 'Orta',
    correctAction: 'LONG',
    keyLevelRatio: 103.0,
    keyLevelLabel: 'Bayrak Üst Bandı',
    hint: 'Sert yükseliş direği sonrası düzenli, düşük eğimli geri çekilme yukarı kırıldı.',
    setupNote: (s, tf) =>
      `${s} ${tf} grafiğinde güçlü yükseliş dalgası sonrası dar bayrak kanalı yukarı yönlü hacimli kırıldı.`,
    explanation: (s) =>
      `Boğa Bayrağı klasik trend devam formasyonudur. Kırılım mumuyla birlikte yeni bir yükseliş dalgası (LONG) beklenir.`,
    baseSeries: [
      [95.0, 97.6, 94.8, 97.3],
      [97.3, 100.8, 97.0, 100.4],
      [100.4, 103.8, 100.1, 103.4],
      [103.4, 103.7, 102.2, 102.5],
      [102.5, 103.0, 101.6, 101.9],
      [101.9, 102.4, 101.1, 101.4],
      [101.4, 102.2, 100.9, 101.8],
      [101.8, 102.9, 101.5, 102.7],
      [102.7, 105.2, 102.5, 104.9],
    ],
    outcomeSeries: [
      [104.9, 107.4, 104.5, 107.0],
      [107.0, 109.2, 106.5, 108.8],
      [108.8, 110.9, 108.2, 110.4],
    ],
  },
  {
    key: 'bear_flag',
    patternName: 'Ayı Bayrağı Kırılımı (Bear Flag)',
    group: 'Trend Devam',
    difficulty: 'Orta',
    correctAction: 'SHORT',
    keyLevelRatio: 97.5,
    keyLevelLabel: 'Bayrak Alt Bandı',
    hint: 'Sert düşüş sonrası zayıf tepki kanalı aşağı yönlü kırıldı.',
    setupNote: (s, tf) =>
      `${s} ${tf} grafiğinde sert satış dalgasının ardından oluşan zayıf tepki kanalı aşağı kırıldı.`,
    explanation: (s) =>
      `Ayı Bayrağı düşüş trendinin dinlenme evresidir. Alt bandın kırılmasıyla satış baskısı (SHORT) hızlanır.`,
    baseSeries: [
      [106.5, 106.8, 103.2, 103.6],
      [103.6, 104.0, 100.0, 100.4],
      [100.4, 100.9, 97.0, 97.4],
      [97.4, 98.6, 97.1, 98.3],
      [98.3, 99.3, 97.9, 99.0],
      [99.0, 99.8, 98.4, 99.4],
      [99.4, 99.9, 98.2, 98.5],
      [98.5, 98.9, 97.3, 97.6],
      [97.6, 97.9, 95.1, 95.4],
    ],
    outcomeSeries: [
      [95.4, 95.8, 93.1, 93.5],
      [93.5, 94.0, 91.4, 91.8],
      [91.8, 92.4, 89.8, 90.2],
    ],
  },
  {
    key: 'double_bottom',
    patternName: 'İkili Dip (W Formasyonu)',
    group: 'Klasik Yapılar',
    difficulty: 'Başlangıç',
    correctAction: 'LONG',
    keyLevelRatio: 101.2,
    keyLevelLabel: 'Boyun Çizgisi',
    hint: 'Fiyat aynı destekten ikinci kez güçlü tepki verip boyun çizgisini aştı.',
    setupNote: (s, tf) =>
      `${s} ${tf} grafiğinde aynı dip iki kez test edildi ve son mum W formasyonu boyun çizgisini kırdı.`,
    explanation: (s) =>
      `İkili Dip (W) formasyonunda boyun çizgisinin kırılması trend dönüşünü teyit eder; LONG pozisyon hedefi dip-boyun mesafesi kadardır.`,
    baseSeries: [
      [103.2, 103.6, 100.5, 100.8],
      [100.8, 101.2, 97.6, 98.0],
      [98.0, 98.4, 96.4, 97.2],
      [97.2, 100.2, 97.0, 99.8],
      [99.8, 101.2, 99.2, 100.8],
      [100.8, 101.0, 98.4, 98.6],
      [98.6, 99.0, 96.5, 97.4],
      [97.4, 100.6, 97.2, 100.3],
      [100.3, 103.0, 100.0, 102.6],
    ],
    outcomeSeries: [
      [102.6, 104.8, 102.1, 104.5],
      [104.5, 106.5, 104.0, 106.1],
      [106.1, 108.0, 105.6, 107.6],
    ],
  },
  {
    key: 'double_top',
    patternName: 'İkili Tepe (M Formasyonu)',
    group: 'Klasik Yapılar',
    difficulty: 'Başlangıç',
    correctAction: 'SHORT',
    keyLevelRatio: 99.6,
    keyLevelLabel: 'Boyun Desteği',
    hint: 'Aynı zirvede iki kez reddedilen fiyat, boyun desteğinin altında kapanış yaptı.',
    setupNote: (s, tf) =>
      `${s} ${tf} grafiğinde dirençte iki başarısız tepe oluştu ve son mum boyun desteğini aşağı kırdı.`,
    explanation: (s) =>
      `İkili Tepe (M) formasyonunda boyun kırılımı kurumsal dağıtımı teyit eder; SHORT yönlü düşüş beklenir.`,
    baseSeries: [
      [97.2, 99.8, 97.0, 99.5],
      [99.5, 103.0, 99.2, 102.6],
      [102.6, 104.4, 102.0, 103.6],
      [103.6, 103.9, 100.4, 100.7],
      [100.7, 101.1, 99.4, 99.8],
      [99.8, 102.6, 99.6, 102.2],
      [102.2, 104.3, 101.8, 103.4],
      [103.4, 103.6, 100.2, 100.5],
      [100.5, 100.8, 97.9, 98.2],
    ],
    outcomeSeries: [
      [98.2, 98.8, 96.1, 96.4],
      [96.4, 96.9, 94.3, 94.7],
      [94.7, 95.2, 92.8, 93.1],
    ],
  },
  {
    key: 'morning_star',
    patternName: 'Sabah Yıldızı (Morning Star)',
    group: 'Dönüş Formasyonları',
    difficulty: 'Orta',
    correctAction: 'LONG',
    keyLevelRatio: 96.8,
    keyLevelLabel: 'Dip Denge Bölgesi',
    hint: 'Büyük kırmızı mum + küçük kararsızlık mumu + güçlü yeşil teyit mumu üçlü dönüş kurdu.',
    setupNote: (s, tf) =>
      `${s} ${tf} grafiğinde düşüşün sonunda 3 mumlu klasik Sabah Yıldızı formasyonu tamamlandı.`,
    explanation: (s) =>
      `Sabah Yıldızı (Morning Star), satıcıların gücünü yitirdiğini ve 3. güçlü yeşil mumla alıcıların kontrolü devraldığını gösterir (LONG).`,
    baseSeries: [
      [104.5, 105.0, 102.6, 103.0],
      [103.0, 103.5, 101.2, 101.5],
      [101.5, 102.0, 100.0, 100.3],
      [100.3, 100.7, 99.0, 99.4],
      [99.4, 99.9, 98.6, 98.9],
      [98.9, 99.4, 98.3, 98.6],
      [98.6, 98.9, 96.1, 96.4],
      [96.3, 96.9, 95.8, 96.5],
      [96.6, 99.5, 96.4, 99.2],
    ],
    outcomeSeries: [
      [99.2, 101.6, 98.8, 101.2],
      [101.2, 103.5, 100.8, 103.1],
      [103.1, 105.0, 102.7, 104.7],
    ],
  },
  {
    key: 'evening_star',
    patternName: 'Akşam Yıldızı (Evening Star)',
    group: 'Dönüş Formasyonları',
    difficulty: 'Orta',
    correctAction: 'SHORT',
    keyLevelRatio: 104.6,
    keyLevelLabel: 'Zirve Denge Bölgesi',
    hint: 'Güçlü yeşil mum + zirvede küçük yıldız mumu + sert kırmızı teyit mumu düşüşü başlattı.',
    setupNote: (s, tf) =>
      `${s} ${tf} grafiğinde yükseliş zirvesinde 3 mumlu Akşam Yıldızı dönüş formasyonu tamamlandı.`,
    explanation: (s) =>
      `Akşam Yıldızı (Evening Star) zirve dönüşünün en güvenilir 3 mumlu sinyallerindendir; SHORT yönlü geri çekilme beklenir.`,
    baseSeries: [
      [96.5, 97.8, 96.2, 97.5],
      [97.5, 99.0, 97.2, 98.7],
      [98.7, 100.2, 98.4, 99.9],
      [99.9, 101.3, 99.6, 101.0],
      [101.0, 102.4, 100.6, 102.0],
      [102.0, 103.2, 101.7, 102.9],
      [102.9, 105.4, 102.7, 105.1],
      [105.2, 105.8, 104.7, 105.0],
      [104.9, 105.2, 102.1, 102.4],
    ],
    outcomeSeries: [
      [102.4, 102.8, 100.1, 100.5],
      [100.5, 101.0, 98.4, 98.7],
      [98.7, 99.2, 96.6, 97.0],
    ],
  },
  {
    key: 'ascending_triangle',
    patternName: 'Yükselen Üçgen Kırılımı',
    group: 'Klasik Yapılar',
    difficulty: 'Orta',
    correctAction: 'LONG',
    keyLevelRatio: 103.2,
    keyLevelLabel: 'Yatay Direnç',
    hint: 'Direnç sabit kalırken dipler sürekli daha yukarıda oluştu ve sonunda yatay direnç kırıldı.',
    setupNote: (s, tf) =>
      `${s} ${tf} grafiğinde yükselen dipler yatay direnci sıkıştırdı ve hacimli kırılım geldi.`,
    explanation: (s) =>
      `Yükselen Üçgen alıcıların her düşüşte daha yüksek fiyattan mal topladığını gösterir. Direnç kırılımıyla LONG trendi başlar.`,
    baseSeries: [
      [98.0, 103.1, 97.8, 102.7],
      [102.7, 103.2, 99.2, 99.6],
      [99.6, 103.0, 99.4, 102.8],
      [102.8, 103.3, 100.4, 100.7],
      [100.7, 103.1, 100.5, 102.9],
      [102.9, 103.2, 101.4, 101.7],
      [101.7, 103.1, 101.5, 102.8],
      [102.8, 103.3, 102.1, 102.9],
      [102.9, 105.5, 102.7, 105.1],
    ],
    outcomeSeries: [
      [105.1, 107.6, 104.8, 107.2],
      [107.2, 109.5, 106.8, 109.0],
      [109.0, 111.0, 108.5, 110.6],
    ],
  },
  {
    key: 'descending_triangle',
    patternName: 'Alçalan Üçgen Kırılımı',
    group: 'Klasik Yapılar',
    difficulty: 'Orta',
    correctAction: 'SHORT',
    keyLevelRatio: 97.6,
    keyLevelLabel: 'Yatay Destek',
    hint: 'Tepeler giderek alçalırken yatay destek zayıfladı ve sonunda aşağı kırıldı.',
    setupNote: (s, tf) =>
      `${s} ${tf} grafiğinde alçalan tepeler yatay desteği zorladı ve destek aşağı yönlü kırıldı.`,
    explanation: (s) =>
      `Alçalan Üçgende satıcı baskısı her tepkide daha aşağıdan gelir. Yatay desteğin kırılmasıyla sert SHORT hareketi beklenir.`,
    baseSeries: [
      [103.4, 103.8, 97.8, 98.2],
      [98.2, 102.2, 97.9, 101.8],
      [101.8, 102.0, 97.7, 98.1],
      [98.1, 101.0, 97.8, 100.6],
      [100.6, 100.9, 97.7, 98.0],
      [98.0, 99.8, 97.6, 99.4],
      [99.4, 99.6, 97.7, 98.0],
      [98.0, 98.9, 97.5, 97.8],
      [97.8, 98.0, 95.3, 95.6],
    ],
    outcomeSeries: [
      [95.6, 96.0, 93.4, 93.8],
      [93.8, 94.2, 91.7, 92.1],
      [92.1, 92.6, 90.0, 90.4],
    ],
  },
  {
    key: 'inverse_hs',
    patternName: 'TOBO (Ters Omuz Baş Omuz)',
    group: 'Klasik Yapılar',
    difficulty: 'İleri',
    correctAction: 'LONG',
    keyLevelRatio: 101.8,
    keyLevelLabel: 'TOBO Boyun Çizgisi',
    hint: 'Sol omuz, daha derin baş ve dengeli sağ omuz sonrası boyun çizgisi yukarı kırıldı.',
    setupNote: (s, tf) =>
      `${s} ${tf} grafiğinde kurumsal birikim yapısı olan TOBO tamamlandı ve boyun çizgisi geçildi.`,
    explanation: (s) =>
      `Ters Omuz Baş Omuz (TOBO) en güçlü majör yükseliş dönüş yapılarındandır. Boyun kırılımıyla LONG trendi ivmelenir.`,
    baseSeries: [
      [101.8, 102.2, 98.8, 99.2],
      [99.2, 101.6, 98.9, 101.3],
      [101.3, 101.6, 96.5, 96.9],
      [96.9, 97.5, 95.2, 96.4],
      [96.4, 101.7, 96.2, 101.4],
      [101.4, 101.8, 98.7, 99.1],
      [99.1, 100.5, 98.6, 100.2],
      [100.2, 101.9, 99.9, 101.6],
      [101.6, 104.2, 101.4, 103.9],
    ],
    outcomeSeries: [
      [103.9, 106.4, 103.4, 106.0],
      [106.0, 108.5, 105.6, 108.1],
      [108.1, 110.2, 107.6, 109.8],
    ],
  },
  {
    key: 'head_shoulders',
    patternName: 'OBO (Omuz Baş Omuz)',
    group: 'Klasik Yapılar',
    difficulty: 'İleri',
    correctAction: 'SHORT',
    keyLevelRatio: 99.0,
    keyLevelLabel: 'OBO Boyun Desteği',
    hint: 'Sol omuz, zirve baş ve zayıf sağ omuz sonrası boyun desteği aşağı kırıldı.',
    setupNote: (s, tf) =>
      `${s} ${tf} grafiğinde zirve dağıtım yapısı olan OBO tamamlandı ve boyun desteği kırıldı.`,
    explanation: (s) =>
      `Omuz Baş Omuz (OBO) kurumsal mal dağıtımının bitişini işaret eder. Boyun kırılımıyla SHORT pozisyon güçlü potansiyel sunar.`,
    baseSeries: [
      [99.0, 102.2, 98.7, 101.8],
      [101.8, 102.1, 99.1, 99.4],
      [99.4, 104.8, 99.2, 104.4],
      [104.4, 105.8, 103.6, 104.0],
      [104.0, 104.2, 99.1, 99.5],
      [99.5, 102.1, 99.2, 101.7],
      [101.7, 102.0, 100.1, 100.4],
      [100.4, 100.7, 98.8, 99.1],
      [99.1, 99.4, 96.5, 96.8],
    ],
    outcomeSeries: [
      [96.8, 97.3, 94.5, 94.9],
      [94.9, 95.4, 92.6, 93.0],
      [93.0, 93.6, 90.8, 91.2],
    ],
  },
  {
    key: 'break_retest_long',
    patternName: 'Kırılım & Retest Onayı (LONG)',
    group: 'Fiyat Hareketi (PA)',
    difficulty: 'İleri',
    correctAction: 'LONG',
    keyLevelRatio: 101.5,
    keyLevelLabel: 'Eski Direnç → Yeni Destek',
    hint: 'Kırılan direnç noktasına geri dönüp destek onayı alan fiyat tekrar yukarı ivmelendi.',
    setupNote: (s, tf) =>
      `${s} ${tf} grafiğinde kırılan majör direnç çizgisine retest yapıldı ve güçlü alıcı mumuyla onay alındı.`,
    explanation: (s) =>
      `Break & Retest (Kırılım ve Onay) en düşük riskli kurumsal giriş stratejisidir. Eski direncin destek olarak çalışması LONG sinyalidir.`,
    baseSeries: [
      [97.8, 99.4, 97.4, 99.1],
      [99.1, 101.3, 98.8, 101.0],
      [101.0, 101.4, 99.8, 100.2],
      [100.2, 101.4, 100.0, 101.2],
      [101.2, 104.0, 101.0, 103.7],
      [103.7, 104.6, 102.8, 103.1],
      [103.1, 103.4, 101.6, 101.9],
      [101.9, 102.3, 101.3, 101.7],
      [101.7, 104.3, 101.5, 104.0],
    ],
    outcomeSeries: [
      [104.0, 106.5, 103.6, 106.1],
      [106.1, 108.4, 105.7, 108.0],
      [108.0, 110.2, 107.6, 109.7],
    ],
  },
  {
    key: 'choppy_doji_wait',
    patternName: 'Kararsız Doji & Yatay Sıkışma',
    group: 'Yatay & Tuzak',
    difficulty: 'Orta',
    correctAction: 'WAIT',
    keyLevelRatio: 100.0,
    keyLevelLabel: 'Denge Ekseni',
    hint: 'Üst üste kısa gövdeli Doji ve zıt fitiller net yön olmadığını, testere piyasasını gösteriyor.',
    setupNote: (s, tf) =>
      `${s} ${tf} grafiğinde fiyat dar yatay bantta çift taraflı fitil atarak kararsız Doji mumları üretiyor.`,
    explanation: (s) =>
      `Profesyonel trader her mumda işlem açmaz! Kararsız Doji ve testere bandında net kırılım gelene kadar BEKLE (WAIT) kararı sermayeyi korur.`,
    baseSeries: [
      [99.8, 101.4, 98.7, 100.2],
      [100.2, 101.3, 98.9, 99.6],
      [99.6, 101.2, 98.8, 100.5],
      [100.5, 101.6, 99.1, 99.8],
      [99.8, 101.1, 98.6, 100.1],
      [100.1, 101.5, 98.8, 99.9],
      [99.9, 101.3, 98.9, 100.2],
      [100.2, 101.4, 98.7, 99.9],
      [99.9, 101.2, 98.8, 100.0],
    ],
    outcomeSeries: [
      [100.0, 101.5, 98.5, 99.7],
      [99.7, 101.3, 98.6, 100.3],
      [100.3, 101.2, 98.9, 99.8],
    ],
  },
];

const SYMBOLS: { symbol: string; basePrice: number }[] = [
  { symbol: 'BTC', basePrice: 92_400 },
  { symbol: 'ETH', basePrice: 3_180 },
  { symbol: 'SOL', basePrice: 186 },
  { symbol: 'BNB', basePrice: 642 },
  { symbol: 'THYAO', basePrice: 312 },
  { symbol: 'ASELS', basePrice: 78.5 },
  { symbol: 'GARAN', basePrice: 124 },
  { symbol: 'GAUTRY', basePrice: 3_420 },
  { symbol: 'NVDA', basePrice: 138 },
  { symbol: 'AAPL', basePrice: 229 },
  { symbol: 'EURUSD', basePrice: 1.084 },
  { symbol: 'XRP', basePrice: 2.38 },
  { symbol: 'AVAX', basePrice: 34.5 },
  { symbol: 'TUPRS', basePrice: 162 },
  { symbol: 'TSLA', basePrice: 268 },
];

const TIMEFRAMES = ['5m', '15m', '1h', '4h', '1G'] as const;

// Deterministic PRNG so every user sees crisp, reproducible 208-chart catalog
function seededNoise(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function scaleCandles(
  series: [number, number, number, number][],
  basePrice: number,
  ampScale: number,
  seedOffset: number
): DrillCandle[] {
  return series.map(([o, h, l, c], idx) => {
    const jitter = (seededNoise(seedOffset + idx * 17) - 0.5) * 0.35;
    const toPrice = (v: number) => {
      const pctFrom100 = (v - 100) * ampScale + jitter;
      return Number((basePrice * (1 + pctFrom100 / 100)).toFixed(basePrice < 10 ? 4 : 2));
    };
    const po = toPrice(o);
    const pc = toPrice(c);
    const ph = Math.max(po, pc, toPrice(h));
    const pl = Math.min(po, pc, toPrice(l));
    return { o: po, h: ph, l: pl, c: pc };
  });
}

// Generate 208 diverse institutional candlestick chart scenarios (16 templates x 13 variations)
export const CHART_DRILLS_CATALOG: ChartDrillScenario[] = (() => {
  const list: ChartDrillScenario[] = [];
  const VARIATIONS_PER_PATTERN = 13; // 16 * 13 = 208 chart drills

  let globalIndex = 1;
  for (let v = 0; v < VARIATIONS_PER_PATTERN; v++) {
    for (let p = 0; p < PATTERN_TEMPLATES.length; p++) {
      const tpl = PATTERN_TEMPLATES[p];
      const symObj = SYMBOLS[(v * 5 + p * 3) % SYMBOLS.length];
      const tf = TIMEFRAMES[(v + p) % TIMEFRAMES.length];
      const priceShift = 0.88 + seededNoise(globalIndex * 31) * 0.28;
      const basePrice = symObj.basePrice * priceShift;
      const ampScale = 0.8 + seededNoise(globalIndex * 19) * 0.65;

      const candles = scaleCandles(tpl.baseSeries, basePrice, ampScale, globalIndex * 100);
      const outcomeCandles = scaleCandles(
        tpl.outcomeSeries,
        basePrice,
        ampScale,
        globalIndex * 100 + 50
      );
      const keyLevel = Number(
        (basePrice * (1 + ((tpl.keyLevelRatio - 100) * ampScale) / 100)).toFixed(
          basePrice < 10 ? 4 : 2
        )
      );

      list.push({
        id: `drill_${globalIndex}_${tpl.key}`,
        index: globalIndex,
        symbol: symObj.symbol,
        timeframe: tf,
        patternName: tpl.patternName,
        group: tpl.group,
        difficulty: tpl.difficulty,
        title: `#${globalIndex} · ${symObj.symbol} (${tf}) — ${tpl.patternName}`,
        setupNote: tpl.setupNote(symObj.symbol, tf),
        hint: tpl.hint,
        keyLevel,
        keyLevelLabel: tpl.keyLevelLabel,
        candles,
        outcomeCandles,
        correctAction: tpl.correctAction,
        explanation: tpl.explanation(symObj.symbol),
      });
      globalIndex += 1;
    }
  }
  return list;
})();
