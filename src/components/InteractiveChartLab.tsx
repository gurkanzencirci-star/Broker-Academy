import React, { useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Crosshair,
  Eraser,
  Layers,
  PenTool,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { GameEngine } from '../hooks/useGameEngine';

interface InteractiveChartLabProps {
  engine: GameEngine;
  initialMode?: 'studio' | 'patterns' | 'exam';
  onExamPassed?: (scorePct: number) => void;
  onOpenCertificate?: () => void;
}

type LabMode = 'studio' | 'patterns' | 'exam';
type DrawTool = 'trendline' | 'sr' | 'fib' | 'rr';

interface Candle {
  open: number;
  high: number;
  low: number;
  close: number;
}

interface DrawnItem {
  id: string;
  tool: DrawTool;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface DrawingChallenge {
  id: string;
  titleTr: string;
  titleEn: string;
  descTr: string;
  descEn: string;
  recommendedTool: DrawTool;
  candles: Candle[];
  targetHintTr: string;
  targetHintEn: string;
  targetYBand: [number, number]; // normalized 0..1 from top (0=high, 1=low)
}

function generateScenarioCandles(kind: 'uptrend' | 'breakout' | 'fib_pullback' | 'double_bottom'): Candle[] {
  const base =
    kind === 'uptrend'
      ? [100, 103, 101, 105, 108, 104, 109, 113, 110, 115, 119, 116, 121, 125, 122, 128, 132, 129, 135, 139, 136, 142, 146, 149]
      : kind === 'breakout'
      ? [110, 114, 118, 115, 119, 120, 116, 119, 120.5, 117, 120, 120.2, 118, 120.4, 119, 124, 128, 126, 131, 134, 132, 136, 139, 141]
      : kind === 'fib_pullback'
      ? [95, 99, 105, 112, 118, 126, 134, 140, 145, 142, 137, 131, 125, 118, 114, 116, 121, 126, 131, 135, 138, 143, 148, 152]
      : [135, 130, 124, 118, 110, 104, 108, 115, 121, 117, 111, 105, 104.5, 109, 115, 122, 126, 129, 133, 137, 140, 143, 146, 150];

  return base.map((val, idx) => {
    const prev = idx > 0 ? base[idx - 1] : val - 1.5;
    const open = prev;
    const close = val;
    const spread = Math.max(1.8, Math.abs(close - open) * 0.55);
    const high = Math.max(open, close) + spread * ((idx % 3) * 0.4 + 0.5);
    const low = Math.min(open, close) - spread * (((idx + 1) % 3) * 0.4 + 0.5);
    return { open, high, low, close };
  });
}

const DRAWING_CHALLENGES: DrawingChallenge[] = [
  {
    id: 'ch_trend',
    titleTr: 'Görev 1: Yükselen Trend Destek Çizgisi Çiz',
    titleEn: 'Mission 1: Draw Ascending Trendline Support',
    descTr: 'Trend Çizgisi aracını seçin ve grafiğin yükselen dip noktalarını birleştiren net bir destek çizgisi çizin.',
    descEn: 'Select Trendline tool and connect at least two rising swing lows across the chart.',
    recommendedTool: 'trendline',
    candles: generateScenarioCandles('uptrend'),
    targetHintTr: 'Sol alttaki ilk dipten sağ üstteki son dip bölgesine doğru 2 nokta tıklayın.',
    targetHintEn: 'Click 2 points from bottom-left swing low to upper-right higher low.',
    targetYBand: [0.35, 0.92],
  },
  {
    id: 'ch_sr',
    titleTr: 'Görev 2: Yatay Kırılım Direnç Seviyesini İşaretle',
    titleEn: 'Mission 2: Mark Horizontal Breakout Resistance',
    descTr: 'Destek / Direnç aracını seçin ve fiyatın 4 kez reddedilip ardından hacimle kırdığı yatay direnci işaretleyin.',
    descEn: 'Select Horizontal S/R tool and click the key horizontal ceiling broken with momentum.',
    recommendedTool: 'sr',
    candles: generateScenarioCandles('breakout'),
    targetHintTr: 'Fiyatın defalarca test ettiği yatay 120.00 bölgesine tıklayın.',
    targetHintEn: 'Click near the repeated horizontal rejection zone around 120.00.',
    targetYBand: [0.42, 0.72],
  },
  {
    id: 'ch_fib',
    titleTr: 'Görev 3: Fibonacci 0.618 Altın Bölge Çizimi',
    titleEn: 'Mission 3: Plot Fibonacci 0.618 Golden Pocket',
    descTr: 'Fibonacci aracını seçin; rallinin en dip noktasından en tepe noktasına çizerek 0.618 tepki bölgesini doğrulayın.',
    descEn: 'Select Fibonacci tool; click the swing low then the swing high to expose the 0.618 bounce.',
    recommendedTool: 'fib',
    candles: generateScenarioCandles('fib_pullback'),
    targetHintTr: 'Önce en düşük mum dibine, sonra en yüksek mum tepesine tıklayın.',
    targetHintEn: 'Click the lowest swing bottom first, then the highest swing peak.',
    targetYBand: [0.05, 0.95],
  },
  {
    id: 'ch_rr',
    titleTr: 'Görev 4: Çift Dip (W) Boyun Kırılımı 1:3 R:R Planı',
    titleEn: 'Mission 4: Double Bottom Breakout 1:3 R:R Setup',
    descTr: 'Long/Short R:R aracını seçin ve Çift Dip boyun kırılım bölgesine giriş yerleştirerek Stop-Loss & Hedef kurun.',
    descEn: 'Select Long R:R tool and click the neckline breakout zone to establish Stop-Loss and Take-Profit.',
    recommendedTool: 'rr',
    candles: generateScenarioCandles('double_bottom'),
    targetHintTr: 'İkinci dipten sonraki boyun çizgisi (~122) civarına tıklayarak R:R planı kurun.',
    targetHintEn: 'Click near the neckline breakout (~122) after the second bottom.',
    targetYBand: [0.35, 0.72],
  },
];

interface ChartPatternItem {
  id: string;
  nameTr: string;
  nameEn: string;
  category: 'reversal' | 'continuation' | 'candle';
  bias: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  reliability: number;
  summaryTr: string;
  summaryEn: string;
  entryRuleTr: string;
  stopRuleTr: string;
  points: number[]; // 10 normalized points 10..90 (higher = higher price)
  necklineY?: number;
}

const PATTERN_ENCYCLOPEDIA: ChartPatternItem[] = [
  {
    id: 'pat_tobo',
    nameTr: 'Ters Omuz Baş Omuz (TOBO)',
    nameEn: 'Inverse Head & Shoulders',
    category: 'reversal',
    bias: 'BULLISH',
    reliability: 86,
    summaryTr: 'Düşüş trendi sonunda oluşan en güvenilir yükseliş dönüş formasyonu.',
    summaryEn: 'High-conviction bottom reversal formation marking bearish exhaustion.',
    entryRuleTr: 'Boyun çizgisinin hacimli yukarı kırılımında veya retestinde LONG.',
    stopRuleTr: 'Sağ omuz dibinin %1.5 altına Stop-Loss koyulur.',
    points: [68, 45, 58, 22, 59, 44, 62, 78, 84, 90],
    necklineY: 60,
  },
  {
    id: 'pat_obo',
    nameTr: 'Omuz Baş Omuz (OBO)',
    nameEn: 'Head & Shoulders Top',
    category: 'reversal',
    bias: 'BEARISH',
    reliability: 85,
    summaryTr: 'Zirvede alıcıların yorulduğunu ve satıcıların kontrolü aldığını gösterir.',
    summaryEn: 'Classic distribution top signaling major trend reversal downward.',
    entryRuleTr: 'Boyun çizgisi aşağı kırıldığında SHORT / kâr realizasyonu.',
    stopRuleTr: 'Sağ omuz zirvesinin hemen üstüne Stop-Loss.',
    points: [28, 56, 42, 82, 41, 57, 38, 24, 18, 12],
    necklineY: 41,
  },
  {
    id: 'pat_double_bottom',
    nameTr: 'Çift Dip (W Formasyonu)',
    nameEn: 'Double Bottom (W)',
    category: 'reversal',
    bias: 'BULLISH',
    reliability: 82,
    summaryTr: 'Fiyat aynı destek bölgesini iki kez test eder ve güçlü alım tepkisi verir.',
    summaryEn: 'Twin support tests with rising RSI divergence signaling strong demand.',
    entryRuleTr: 'Orta tepe (boyun çizgisi) yukarı geçildiğinde LONG.',
    stopRuleTr: 'İkinci dip seviyesinin hemen altına Stop-Loss.',
    points: [74, 52, 22, 46, 56, 38, 23, 55, 72, 86],
    necklineY: 56,
  },
  {
    id: 'pat_double_top',
    nameTr: 'Çift Tepe (M Formasyonu)',
    nameEn: 'Double Top (M)',
    category: 'reversal',
    bias: 'BEARISH',
    reliability: 80,
    summaryTr: 'Direnç bölgesinde iki başarısız kırılım sonrası satış dalgası başlatır.',
    summaryEn: 'Two failed breakouts at resistance confirming supply wall.',
    entryRuleTr: 'Orta dip (boyun çizgisi) aşağı kırıldığında SHORT.',
    stopRuleTr: 'İkinci tepenin üstüne Stop-Loss.',
    points: [24, 52, 78, 56, 45, 62, 77, 46, 28, 16],
    necklineY: 45,
  },
  {
    id: 'pat_asc_tri',
    nameTr: 'Yükselen Üçgen',
    nameEn: 'Ascending Triangle',
    category: 'continuation',
    bias: 'BULLISH',
    reliability: 79,
    summaryTr: 'Yatay direnç altında giderek yükselen dipler alıcı baskısının arttığını gösterir.',
    summaryEn: 'Higher lows pressing against flat resistance precede explosive breakout.',
    entryRuleTr: 'Yatay direnç üstünde 4 saatlik mum kapanışı ile LONG.',
    stopRuleTr: 'Son yükselen dip çizgisinin altına Stop-Loss.',
    points: [22, 65, 36, 66, 46, 66, 55, 67, 82, 90],
    necklineY: 66,
  },
  {
    id: 'pat_desc_tri',
    nameTr: 'Alçalan Üçgen',
    nameEn: 'Descending Triangle',
    category: 'continuation',
    bias: 'BEARISH',
    reliability: 78,
    summaryTr: 'Yatay destek üstünde alçalan tepeler satıcı baskısının yoğunlaştığını gösterir.',
    summaryEn: 'Lower highs compressing into flat support lead to breakdown.',
    entryRuleTr: 'Yatay destek hacimli kırıldığında SHORT.',
    stopRuleTr: 'Son alçalan tepenin üstüne Stop-Loss.',
    points: [82, 36, 68, 36, 56, 36, 46, 34, 20, 12],
    necklineY: 36,
  },
  {
    id: 'pat_bull_flag',
    nameTr: 'Boğa Bayrağı (Bull Flag)',
    nameEn: 'Bullish Flag',
    category: 'continuation',
    bias: 'BULLISH',
    reliability: 84,
    summaryTr: 'Sert yükseliş (bayrak direği) sonrası düşük hacimli hafif aşağı kanal konsolidasyonu.',
    summaryEn: 'Sharp impulse pole followed by tight downward-sloping pullback channel.',
    entryRuleTr: 'Bayrak üst trend çizgisi kırıldığında direk boyu kadar hedefle LONG.',
    stopRuleTr: 'Bayrak alt kanalının hemen altına Stop-Loss.',
    points: [18, 38, 62, 74, 68, 63, 66, 59, 78, 92],
  },
  {
    id: 'pat_bear_flag',
    nameTr: 'Ayı Bayrağı (Bear Flag)',
    nameEn: 'Bearish Flag',
    category: 'continuation',
    bias: 'BEARISH',
    reliability: 82,
    summaryTr: 'Sert düşüş sonrası zayıf yukarı tepki kanalı; kırılımla düşüş devam eder.',
    summaryEn: 'Steep selloff followed by weak upward relief channel before continuation.',
    entryRuleTr: 'Kanal alt sınırı kırıldığında direk boyu hedefiyle SHORT.',
    stopRuleTr: 'Kanal üst sınırının üzerine Stop-Loss.',
    points: [86, 64, 40, 28, 34, 39, 36, 43, 24, 10],
  },
  {
    id: 'pat_cup_handle',
    nameTr: 'Fincan ve Kulp (Cup & Handle)',
    nameEn: 'Cup & Handle',
    category: 'continuation',
    bias: 'BULLISH',
    reliability: 87,
    summaryTr: 'Uzun vadeli yuvarlak taban (fincan) ve kısa kâr satışı (kulp) sonrası güçlü ralli.',
    summaryEn: 'Institutional rounded accumulation base with tight handle before breakout.',
    entryRuleTr: 'Kulp direnci hacimli kırıldığında fincan derinliği kadar hedefle LONG.',
    stopRuleTr: 'Kulp tabanının altına Stop-Loss.',
    points: [66, 44, 28, 22, 27, 42, 65, 58, 67, 89],
    necklineY: 66,
  },
  {
    id: 'pat_falling_wedge',
    nameTr: 'Alçalan Takoz (Falling Wedge)',
    nameEn: 'Falling Wedge',
    category: 'reversal',
    bias: 'BULLISH',
    reliability: 81,
    summaryTr: 'Aşağı daralan kanal içinde satış momentumu zayıflar; yukarı sert kırılım gelir.',
    summaryEn: 'Converging downward channel showing fading sell pressure and bullish break.',
    entryRuleTr: 'Üst takoz çizgisi kırıldığında LONG.',
    stopRuleTr: 'Son takoz dibinin altına Stop-Loss.',
    points: [82, 54, 70, 42, 56, 33, 44, 30, 62, 82],
  },
  {
    id: 'pat_rising_wedge',
    nameTr: 'Yükselen Takoz (Rising Wedge)',
    nameEn: 'Rising Wedge',
    category: 'reversal',
    bias: 'BEARISH',
    reliability: 79,
    summaryTr: 'Yukarı daralan sıkışmada hacim düşer; ayı kırılımı riski yüksektir.',
    summaryEn: 'Narrowing upward drift with declining volume warns of sharp drop.',
    entryRuleTr: 'Alt takoz trend çizgisi kırıldığında SHORT.',
    stopRuleTr: 'Takoz tepe noktasının üstüne Stop-Loss.',
    points: [20, 46, 34, 58, 49, 68, 60, 72, 42, 22],
  },
  {
    id: 'pat_sym_tri',
    nameTr: 'Simetrik Üçgen Sıkışması',
    nameEn: 'Symmetrical Triangle',
    category: 'continuation',
    bias: 'NEUTRAL',
    reliability: 74,
    summaryTr: 'Alçalan tepeler ve yükselen dipler arasında volatilite daralması; kırılım yönü takip edilir.',
    summaryEn: 'Coiling price action between converging trendlines; trade the confirmed break.',
    entryRuleTr: 'Üçgen dışına hacimli kapanış gelen yöne işlem açılır.',
    stopRuleTr: 'Üçgenin karşı kenarı Stop-Loss olarak kullanılır.',
    points: [24, 78, 34, 68, 42, 60, 48, 55, 74, 86],
  },
  {
    id: 'pat_hammer',
    nameTr: 'Çekiç Mumu (Hammer)',
    nameEn: 'Hammer Candlestick',
    category: 'candle',
    bias: 'BULLISH',
    reliability: 77,
    summaryTr: 'Düşüş dibinde gövdenin en az 2 katı uzun alt fitil; satıcıların reddedildiğini gösterir.',
    summaryEn: 'Long lower wick at support rejecting sellers and signaling reversal.',
    entryRuleTr: 'Çekiç mumunu takip eden yeşil onay mumunda LONG.',
    stopRuleTr: 'Çekiç alt fitil ucunun altına Stop-Loss.',
    points: [76, 62, 48, 36, 20, 38, 42, 56, 68, 79],
  },
  {
    id: 'pat_engulfing',
    nameTr: 'Yutan Boğa (Bullish Engulfing)',
    nameEn: 'Bullish Engulfing',
    category: 'candle',
    bias: 'BULLISH',
    reliability: 81,
    summaryTr: 'Büyük yeşil mum önceki kırmızı mumun tüm gövdesini kaplar; güçlü alıcı hakimiyeti.',
    summaryEn: 'Large green body completely engulfs prior red candle signaling demand surge.',
    entryRuleTr: 'Yutan mum kapanışında destek üzerinde LONG.',
    stopRuleTr: 'Yutan mumun en düşük seviyesinin altına Stop-Loss.',
    points: [70, 58, 46, 36, 30, 56, 62, 70, 78, 86],
  },
  {
    id: 'pat_doji',
    nameTr: 'Yusufçuk / Mezar Taşı Doji',
    nameEn: 'Dragonfly / Gravestone Doji',
    category: 'candle',
    bias: 'NEUTRAL',
    reliability: 73,
    summaryTr: 'Açılış ve kapanışın eşit olduğu kararsızlık mumu; kritik destek/dirençte dönüş habercisidir.',
    summaryEn: 'Equal open and close marking equilibrium and imminent directional shift.',
    entryRuleTr: 'Doji sonrası gelen teyit mumunun yönüne göre işlem açılır.',
    stopRuleTr: 'Doji fitil ucu Stop-Loss referansıdır.',
    points: [74, 60, 46, 38, 38, 39, 52, 64, 72, 80],
  },
  {
    id: 'pat_morning_star',
    nameTr: 'Sabah Yıldızı (Morning Star)',
    nameEn: 'Morning Star',
    category: 'candle',
    bias: 'BULLISH',
    reliability: 83,
    summaryTr: 'Büyük kırmızı mum + küçük kararsız gövde + güçlü yeşil mum üçlüsüyle dip dönüşü.',
    summaryEn: 'Three-candle bottom reversal: bearish bar, small star, strong bullish bar.',
    entryRuleTr: '3. yeşil mum kapanışında LONG.',
    stopRuleTr: 'Ortadaki yıldız mumun en dip noktasının altına Stop-Loss.',
    points: [78, 62, 42, 26, 28, 30, 54, 68, 78, 88],
  },
];

interface ExamQuestion {
  id: string;
  category: 'pattern' | 'risk' | 'macro' | 'execution';
  questionTr: string;
  questionEn: string;
  optionsTr: string[];
  optionsEn: string[];
  correctIdx: number;
  explanationTr: string;
}

const FINAL_EXAM_QUESTIONS: ExamQuestion[] = [
  {
    id: 'q1',
    category: 'pattern',
    questionTr: 'Ters Omuz Baş Omuz (TOBO) formasyonunda en güvenilir LONG giriş noktası neresidir?',
    questionEn: 'Where is the highest-probability LONG entry in an Inverse Head & Shoulders?',
    optionsTr: ['Sol omuz oluşurken', 'Boyun çizgisinin hacimli yukarı kırılımı veya retesti', 'Baş noktasının tam ortası', 'RSI 90 üzerine çıktığında'],
    optionsEn: ['During left shoulder', 'Volume breakout or retest of the neckline', 'Middle of head', 'When RSI exceeds 90'],
    correctIdx: 1,
    explanationTr: 'Formasyon ancak boyun çizgisi (neckline) hacimle yukarı kırıldığında teyit edilmiş sayılır.',
  },
  {
    id: 'q2',
    category: 'risk',
    questionTr: '100.000 ₺ kasası olan disiplinli bir trader, %1 risk kuralıyla tek işlemde en fazla ne kadar zarar göze almalıdır?',
    questionEn: 'With a 100,000 TRY account under the 1% risk rule, what is the max loss per trade?',
    optionsTr: ['10.000 ₺', '5.000 ₺', '1.000 ₺', '25.000 ₺'],
    optionsEn: ['10,000 TRY', '5,000 TRY', '1,000 TRY', '25,000 TRY'],
    correctIdx: 2,
    explanationTr: '%1 risk kuralı sermayeyi art arda kayıplarda korur (100.000 × 0.01 = 1.000 ₺).',
  },
  {
    id: 'q3',
    category: 'risk',
    questionTr: 'İzole 20x kaldıraçlı bir LONG pozisyon, yaklaşık yüzde kaçlık ters hareketle likide olma riskine girer?',
    questionEn: 'An isolated 20x LONG position faces liquidation after roughly what adverse price move?',
    optionsTr: ['~%5 düşüş', '~%20 düşüş', '~%50 düşüş', '~%1 düşüş'],
    optionsEn: ['~5% drop', '~20% drop', '~50% drop', '~1% drop'],
    correctIdx: 0,
    explanationTr: 'Yaklaşık likidasyon mesafesi 100 / Kaldıraç oranıdır (100 / 20 = %5, bakım marjini ile ~%4.5).',
  },
  {
    id: 'q4',
    category: 'pattern',
    questionTr: 'Fibonacci düzeltmesinde kurumsal algoritmaların en çok alım/tepki beklediği "Altın Bölge" (Golden Pocket) hangisidir?',
    questionEn: 'Which Fibonacci retracement band is known as the institutional Golden Pocket?',
    optionsTr: ['0.10 – 0.15', '0.618 – 0.65', '0.90 – 0.99', '1.00 – 1.10'],
    optionsEn: ['0.10 – 0.15', '0.618 – 0.65', '0.90 – 0.99', '1.00 – 1.10'],
    correctIdx: 1,
    explanationTr: '0.618 ve 0.65 arası Golden Pocket, sağlıklı trend düzeltmelerinde en yüksek olasılıklı dönüş alanıdır.',
  },
  {
    id: 'q5',
    category: 'execution',
    questionTr: 'Risk/Ödül (R:R) oranı 1:3 olan bir stratejide uzun vadede kâra geçmek için minimum % kaç kazanma oranı yeterlidir?',
    questionEn: 'With a 1:3 Risk/Reward ratio, what minimum win rate achieves breakeven?',
    optionsTr: ['%55', '%40', '%25', '%70'],
    optionsEn: ['55%', '40%', '25%', '70%'],
    correctIdx: 2,
    explanationTr: 'Başabaş kazanma oranı = 1 / (1 + 3) = %25. %35-%40 kazanma oranı bile çok yüksek kâr üretir.',
  },
  {
    id: 'q6',
    category: 'pattern',
    questionTr: 'Yükselen Üçgen formasyonu kırılırken en kritik teyit göstergesi nedir?',
    questionEn: 'What is the most critical confirmation signal during an Ascending Triangle breakout?',
    optionsTr: ['İşlem hacminde belirgin artış', 'Hacmin sıfıra inmesi', 'Sadece 1 dakikalık iğne atması', 'Spread’in açılması'],
    optionsEn: ['Clear surge in trading volume', 'Volume dropping to zero', 'A 1-minute wick only', 'Widening spread'],
    correctIdx: 0,
    explanationTr: 'Hacimsiz kırılımlar çoğunlukla boğa tuzağıdır (fakeout); hacim patlaması kurumsal katılımı kanıtlar.',
  },
  {
    id: 'q7',
    category: 'macro',
    questionTr: 'Merkez bankası (FED veya TCMB) beklenenden sert faiz artışı yaparsa ilk etapta hangi etki beklenir?',
    questionEn: 'If a central bank delivers a hawkish surprise rate hike, what is the typical initial impact?',
    optionsTr: ['İlgili para birimi güçlenir, riskli varlıklarda satış baskısı oluşabilir', 'Hisseler mutlaka tavan olur', 'Döviz kuru sabitlenir', 'Tahvil faizleri sıfırlanır'],
    optionsEn: ['Local currency strengthens, risk assets face pressure', 'Stocks always rally', 'FX rate freezes', 'Bond yields go to zero'],
    correctIdx: 0,
    explanationTr: 'Yüksek faiz nakit getirisini artırarak yerel para birimini desteklerken büyüme/risk iştahını baskılar.',
  },
  {
    id: 'q8',
    category: 'pattern',
    questionTr: 'Fiyat yeni dip yaparken RSI göstergesinin daha yüksek dip yapması ne anlama gelir?',
    questionEn: 'What does a lower low in price paired with a higher low in RSI signify?',
    optionsTr: ['Pozitif (Boğa) Uyumsuzluk — düşüş momentumu zayıflıyor', 'Negatif Uyumsuzluk — sert düşüş başlıyor', 'Trend tamamen bitti', 'Formasyon geçersiz'],
    optionsEn: ['Bullish Divergence — selling momentum is weakening', 'Bearish Divergence', 'Trend over', 'Invalid setup'],
    correctIdx: 0,
    explanationTr: 'Pozitif RSI uyumsuzluğu satıcıların gücünü kaybettiğini ve yukarı tepki olasılığının arttığını gösterir.',
  },
  {
    id: 'q9',
    category: 'execution',
    questionTr: 'Emir defterinde (Order Book) mevcut fiyatın hemen altında dev bir alım duvarı (Bid Wall) varken fiyat duvarı eritmeden yukarı dönüyorsa bu neyi gösterir?',
    questionEn: 'When a large Bid Wall absorbs selling without breaking and price bounces, what does it indicate?',
    optionsTr: ['Güçlü kurumsal destek / alıcı emilimi (Absorption)', 'Piyasanın kapandığını', 'Likidite olmadığını', 'Short açılması gerektiğini'],
    optionsEn: ['Strong institutional support / absorption', 'Market closed', 'Zero liquidity', 'Signal to short'],
    correctIdx: 0,
    explanationTr: 'Kurumsal limit alıcılar piyasa satışlarını emerek (absorption) güçlü bir taban oluşturur.',
  },
  {
    id: 'q10',
    category: 'risk',
    questionTr: 'Üst üste 3 stop-loss olduktan sonra kaybı hemen çıkarmak için kaldıracı 5 katına çıkarmak hangi psikolojik hatadır?',
    questionEn: 'Increasing leverage 5x after 3 straight losses to win back money is which psychological trap?',
    optionsTr: ['İntikam İşlemi (Revenge Trading)', 'Arbitraj', 'Hedge Etme', 'DCA (Maliyet Ortalaması)'],
    optionsEn: ['Revenge Trading', 'Arbitrage', 'Hedging', 'Dollar-Cost Averaging'],
    correctIdx: 0,
    explanationTr: 'Revenge Trading hesap batıran #1 psikolojik tuzaktır; kayıp serisinde riski azaltmak veya mola vermek gerekir.',
  },
];

export const InteractiveChartLab: React.FC<InteractiveChartLabProps> = ({
  engine,
  initialMode = 'studio',
  onExamPassed,
  onOpenCertificate,
}) => {
  const { t, lang } = useAppSettings();
  const [mode, setMode] = useState<LabMode>(initialMode);

  // === STUDIO STATE ===
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [activeTool, setActiveTool] = useState<DrawTool>('trendline');
  const [drawings, setDrawings] = useState<DrawnItem[]>([]);
  const [pendingPoint, setPendingPoint] = useState<{ x: number; y: number } | null>(null);
  const [hoverPos, setHoverPos] = useState<{ x: number; y: number } | null>(null);
  const [gradeFeedback, setGradeFeedback] = useState<{
    passed: boolean;
    score: number;
    message: string;
  } | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  // === PATTERN ENCYCLOPEDIA STATE ===
  const [patFilter, setPatFilter] = useState<'all' | 'reversal' | 'continuation' | 'candle'>('all');
  const [selectedPattern, setSelectedPattern] = useState<ChartPatternItem>(PATTERN_ENCYCLOPEDIA[0]);

  // === EXAM STATE ===
  const [examStarted, setExamStarted] = useState(false);
  const [examStep, setExamStep] = useState(0);
  const [examAnswers, setExamAnswers] = useState<Record<string, number>>({});
  const [examFinished, setExamFinished] = useState(false);

  const challenge = DRAWING_CHALLENGES[challengeIdx];
  const { minP, maxP } = useMemo(() => {
    const lows = challenge.candles.map((c) => c.low);
    const highs = challenge.candles.map((c) => c.high);
    const mn = Math.min(...lows) * 0.985;
    const mx = Math.max(...highs) * 1.015;
    return { minP: mn, maxP: mx };
  }, [challenge]);

  const W = 720;
  const H = 310;
  const PAD_L = 16;
  const PAD_R = 58;
  const PAD_T = 18;
  const PAD_B = 24;
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;

  const priceToY = (price: number) =>
    PAD_T + ((maxP - price) / Math.max(0.01, maxP - minP)) * plotH;
  const yToPrice = (y: number) =>
    maxP - ((y - PAD_T) / plotH) * (maxP - minP);

  const getSvgCoords = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const y = ((e.clientY - rect.top) / rect.height) * H;
    return {
      x: Math.max(PAD_L, Math.min(W - PAD_R, x)),
      y: Math.max(PAD_T, Math.min(H - PAD_B, y)),
    };
  };

  const handleCanvasClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const pt = getSvgCoords(e);
    setGradeFeedback(null);

    if (activeTool === 'sr') {
      setDrawings((prev) => [
        ...prev,
        { id: `d_${Date.now()}`, tool: 'sr', x1: PAD_L, y1: pt.y, x2: W - PAD_R, y2: pt.y },
      ]);
      setPendingPoint(null);
      return;
    }

    if (activeTool === 'rr') {
      const stopY = Math.min(H - PAD_B, pt.y + plotH * 0.14);
      const targetY = Math.max(PAD_T, pt.y - plotH * 0.34);
      setDrawings((prev) => [
        ...prev,
        { id: `d_${Date.now()}`, tool: 'rr', x1: pt.x, y1: pt.y, x2: stopY, y2: targetY },
      ]);
      setPendingPoint(null);
      return;
    }

    // 2-click tools: trendline & fib
    if (!pendingPoint) {
      setPendingPoint(pt);
    } else {
      setDrawings((prev) => [
        ...prev,
        {
          id: `d_${Date.now()}`,
          tool: activeTool,
          x1: pendingPoint.x,
          y1: pendingPoint.y,
          x2: pt.x,
          y2: pt.y,
        },
      ]);
      setPendingPoint(null);
    }
  };

  const handleGradeDrawing = () => {
    if (drawings.length === 0) {
      setGradeFeedback({
        passed: false,
        score: 0,
        message: t(
          'Önce grafik üzerine seçili çizim aracıyla çizim yapın.',
          'Draw on the chart first using the selected analysis tool.'
        ),
      });
      return;
    }

    const matchingTool = drawings.filter((d) => d.tool === challenge.recommendedTool);
    const candidate = matchingTool[matchingTool.length - 1] ?? drawings[drawings.length - 1];
    const normY = (candidate.y1 - PAD_T) / plotH;
    const inBand = normY >= challenge.targetYBand[0] && normY <= challenge.targetYBand[1];
    const toolMatch = candidate.tool === challenge.recommendedTool;
    const spanOk =
      candidate.tool === 'trendline' || candidate.tool === 'fib'
        ? Math.hypot(candidate.x2 - candidate.x1, candidate.y2 - candidate.y1) > 70
        : true;

    const score = (toolMatch ? 50 : 20) + (inBand ? 35 : 10) + (spanOk ? 15 : 5);
    const passed = score >= 75;

    setGradeFeedback({
      passed,
      score,
      message: passed
        ? t(
            `Mükemmel Teknik Çizim! (%${score} Doğruluk) · +150 XP & Grafik Pratiği kaydedildi.`,
            `Institutional Precision! (${score}% Accuracy) · +150 XP & Chart Drill logged.`
          )
        : t(
            `Yaklaştınız (%${score}). İpucu: ${challenge.targetHintTr}`,
            `Close (${score}%). Hint: ${challenge.targetHintEn}`
          ),
    });

    if (passed) {
      engine.recordChartDrillResult(true);
      engine.addAcademyComboXp(150);
    }
  };

  const filteredPatterns = useMemo(
    () =>
      patFilter === 'all'
        ? PATTERN_ENCYCLOPEDIA
        : PATTERN_ENCYCLOPEDIA.filter((p) => p.category === patFilter),
    [patFilter]
  );

  // Exam calculations
  const examScore = useMemo(() => {
    let correct = 0;
    for (const q of FINAL_EXAM_QUESTIONS) {
      if (examAnswers[q.id] === q.correctIdx) correct += 1;
    }
    const pct = Math.round((correct / FINAL_EXAM_QUESTIONS.length) * 100);
    return { correct, total: FINAL_EXAM_QUESTIONS.length, pct };
  }, [examAnswers]);

  const finishExam = () => {
    setExamFinished(true);
    if (examScore.pct >= 70) {
      engine.addAcademyComboXp(500);
      engine.recordChartDrillResult(true);
      onExamPassed?.(examScore.pct);
    }
  };

  return (
    <div className="space-y-4">
      {/* Studio Mode Switcher */}
      <div className="rounded-2xl bg-[#0F141E] border border-white/[0.08] p-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
        {(
          [
            {
              id: 'studio' as LabMode,
              labelTr: 'Grafik Çizim Stüdyosu',
              labelEn: 'Interactive Drawing Studio',
              subTr: 'Trend · Destek · Fibonacci · R:R',
              subEn: 'Trend · S/R · Fib · R:R',
              icon: PenTool,
            },
            {
              id: 'patterns' as LabMode,
              labelTr: '16 Formasyon Ansiklopedisi',
              labelEn: '16-Pattern Encyclopedia',
              subTr: 'Görsel Yapılar, Giriş & Stop',
              subEn: 'Visual Setups, Entry & SL',
              icon: BookOpen,
            },
            {
              id: 'exam' as LabMode,
              labelTr: 'Uzmanlık Sertifika Sınavı',
              labelEn: 'Specialist Certification Exam',
              subTr: '10 Soru · %70+ Resmi Diploma',
              subEn: '10 Questions · 70%+ Diploma',
              icon: Award,
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`px-3.5 py-2.5 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                active
                  ? 'bg-[#1A2233] border-[#F5D37A]/55 text-white'
                  : 'bg-[#0A0E16] border-white/[0.06] text-[#9AA5B6] hover:text-white'
              }`}
            >
              <span
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                  active ? 'gold-gradient text-[#07090D]' : 'bg-white/[0.05] text-[#F5D37A]'
                }`}
              >
                <Icon className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">{t(tab.labelTr, tab.labelEn)}</div>
                <div className="text-[10.5px] text-[#7D8899] truncate">{t(tab.subTr, tab.subEn)}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* =====================================================================
          MODE 1: INTERACTIVE PROFESSIONAL CHART DRAWING STUDIO
          ===================================================================== */}
      {mode === 'studio' && (
        <div className="rounded-2xl bg-[#0F141E] border border-white/[0.08] overflow-hidden">
          {/* Mission Selector + Drawing Toolbar */}
          <div className="p-4 border-b border-white/[0.07] bg-[#0B0F17] flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="text-[10.5px] font-mono font-bold text-[#F5D37A] uppercase">
                {t('CANLI GRAFİK ÇİZİM GÖREVİ', 'LIVE CHART DRAWING MISSION')} ({challengeIdx + 1}/
                {DRAWING_CHALLENGES.length})
              </div>
              <h3 className="font-display font-bold text-sm sm:text-base text-white">
                {t(challenge.titleTr, challenge.titleEn)}
              </h3>
              <p className="text-xs text-[#8D98A9]">{t(challenge.descTr, challenge.descEn)}</p>
            </div>

            <div className="flex items-center gap-1.5">
              {DRAWING_CHALLENGES.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    setChallengeIdx(idx);
                    setActiveTool(ch.recommendedTool);
                    setDrawings([]);
                    setPendingPoint(null);
                    setGradeFeedback(null);
                  }}
                  className={`w-8 h-8 rounded-lg font-mono text-xs font-extrabold cursor-pointer transition-colors ${
                    challengeIdx === idx
                      ? 'gold-gradient text-[#07090D]'
                      : 'bg-[#141B29] text-[#9AA5B6] hover:text-white border border-white/[0.08]'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Tool Ribbon */}
          <div className="px-4 py-2.5 border-b border-white/[0.06] flex flex-wrap items-center justify-between gap-2 bg-[#0D121C]">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'trendline' as DrawTool, label: t('Trend Çizgisi (2 Tık)', 'Trendline (2-Click)'), icon: TrendingUp },
                  { id: 'sr' as DrawTool, label: t('Destek / Direnç', 'Support / Res'), icon: Layers },
                  { id: 'fib' as DrawTool, label: t('Fibonacci (Dip→Tepe)', 'Fibonacci (Low→High)'), icon: Compass },
                  { id: 'rr' as DrawTool, label: t('Long R:R (1:3)', 'Long R:R Tool'), icon: Target },
                ] as const
              ).map((tool) => {
                const Icon = tool.icon;
                const active = activeTool === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => {
                      setActiveTool(tool.id);
                      setPendingPoint(null);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors border ${
                      active
                        ? 'bg-[#F5D37A] text-[#07090D] border-[#F5D37A]'
                        : 'bg-[#141B29] border-white/[0.08] text-[#CBD5E1] hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tool.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setDrawings([]);
                  setPendingPoint(null);
                  setGradeFeedback(null);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-xs font-semibold text-[#9AA5B6] hover:text-white inline-flex items-center gap-1 cursor-pointer"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>{t('Temizle', 'Clear')}</span>
              </button>
              <button
                type="button"
                onClick={handleGradeDrawing}
                className="px-3.5 py-1.5 rounded-lg bg-[#0ECB81] hover:brightness-105 text-[#07090D] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{t('Çizimimi Puanla', 'Grade My Chart')}</span>
              </button>
            </div>
          </div>

          {/* Interactive Candlestick SVG Drawing Plane */}
          <div className="p-4 bg-[#090D14]">
            <div className="rounded-xl border border-white/[0.08] bg-[#0B0F17] overflow-hidden relative">
              <svg
                ref={svgRef}
                viewBox={`0 0 ${W} ${H}`}
                onClick={handleCanvasClick}
                onMouseMove={(e) => setHoverPos(getSvgCoords(e))}
                onMouseLeave={() => setHoverPos(null)}
                className="w-full h-[270px] sm:h-[320px] select-none cursor-crosshair block"
              >
                {/* Horizontal Price Grid */}
                {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                  const gy = PAD_T + ratio * plotH;
                  const price = maxP - ratio * (maxP - minP);
                  return (
                    <g key={ratio}>
                      <line
                        x1={PAD_L}
                        y1={gy}
                        x2={W - PAD_R}
                        y2={gy}
                        stroke="rgba(255,255,255,0.06)"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={W - PAD_R + 6}
                        y={gy + 3.5}
                        fill="#7D8899"
                        fontSize="10"
                        fontFamily="ui-monospace, monospace"
                      >
                        {price.toFixed(1)}
                      </text>
                    </g>
                  );
                })}

                {/* Candlesticks */}
                {challenge.candles.map((c, idx) => {
                  const step = plotW / challenge.candles.length;
                  const cx = PAD_L + idx * step + step * 0.5;
                  const up = c.close >= c.open;
                  const color = up ? '#0ECB81' : '#F6465D';
                  const yOpen = priceToY(c.open);
                  const yClose = priceToY(c.close);
                  const yHigh = priceToY(c.high);
                  const yLow = priceToY(c.low);
                  const bodyY = Math.min(yOpen, yClose);
                  const bodyH = Math.max(2.5, Math.abs(yClose - yOpen));
                  return (
                    <g key={idx}>
                      <line x1={cx} y1={yHigh} x2={cx} y2={yLow} stroke={color} strokeWidth="1.6" />
                      <rect
                        x={cx - step * 0.28}
                        y={bodyY}
                        width={step * 0.56}
                        height={bodyH}
                        fill={color}
                        rx="1.5"
                      />
                    </g>
                  );
                })}

                {/* User Drawn Technical Analysis Objects */}
                {drawings.map((d) => {
                  if (d.tool === 'trendline') {
                    return (
                      <g key={d.id}>
                        <line
                          x1={d.x1}
                          y1={d.y1}
                          x2={d.x2}
                          y2={d.y2}
                          stroke="#FCD535"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                        <circle cx={d.x1} cy={d.y1} r="4" fill="#FCD535" />
                        <circle cx={d.x2} cy={d.y2} r="4" fill="#FCD535" />
                      </g>
                    );
                  }
                  if (d.tool === 'sr') {
                    const lvlPrice = yToPrice(d.y1);
                    return (
                      <g key={d.id}>
                        <line
                          x1={PAD_L}
                          y1={d.y1}
                          x2={W - PAD_R}
                          y2={d.y1}
                          stroke="#38BDF8"
                          strokeWidth="2"
                          strokeDasharray="6 4"
                        />
                        <rect x={W - PAD_R} y={d.y1 - 9} width="54" height="18" rx="4" fill="#0284C7" />
                        <text
                          x={W - PAD_R + 27}
                          y={d.y1 + 3.5}
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="9.5"
                          fontWeight="700"
                          fontFamily="ui-monospace, monospace"
                        >
                          {lvlPrice.toFixed(1)}
                        </text>
                      </g>
                    );
                  }
                  if (d.tool === 'fib') {
                    const fibLevels = [
                      { r: 0, label: '0.0', color: '#94A3B8' },
                      { r: 0.382, label: '0.382', color: '#38BDF8' },
                      { r: 0.5, label: '0.500', color: '#A855F7' },
                      { r: 0.618, label: '0.618 ALTIN', color: '#FCD535' },
                      { r: 1, label: '1.0', color: '#94A3B8' },
                    ];
                    const leftX = Math.min(d.x1, d.x2);
                    const rightX = Math.max(W - PAD_R - 10, Math.max(d.x1, d.x2));
                    return (
                      <g key={d.id}>
                        <line
                          x1={d.x1}
                          y1={d.y1}
                          x2={d.x2}
                          y2={d.y2}
                          stroke="rgba(252,213,53,0.45)"
                          strokeDasharray="3 3"
                          strokeWidth="1.5"
                        />
                        {fibLevels.map((lv) => {
                          const fy = d.y2 + (d.y1 - d.y2) * lv.r;
                          return (
                            <g key={lv.label}>
                              <line
                                x1={leftX}
                                y1={fy}
                                x2={rightX}
                                y2={fy}
                                stroke={lv.color}
                                strokeWidth={lv.r === 0.618 ? '2' : '1.2'}
                                strokeOpacity={lv.r === 0.618 ? '0.95' : '0.65'}
                              />
                              <text
                                x={leftX + 4}
                                y={fy - 3}
                                fill={lv.color}
                                fontSize="9.5"
                                fontWeight="700"
                                fontFamily="ui-monospace, monospace"
                              >
                                {lv.label} ({yToPrice(fy).toFixed(1)})
                              </text>
                            </g>
                          );
                        })}
                      </g>
                    );
                  }
                  // R:R Long Setup
                  const stopY = d.x2;
                  const targetY = d.y2;
                  return (
                    <g key={d.id}>
                      <rect
                        x={d.x1}
                        y={targetY}
                        width={Math.max(85, W - PAD_R - d.x1 - 8)}
                        height={Math.max(6, d.y1 - targetY)}
                        fill="rgba(14,203,129,0.18)"
                        stroke="#0ECB81"
                        strokeWidth="1.4"
                      />
                      <rect
                        x={d.x1}
                        y={d.y1}
                        width={Math.max(85, W - PAD_R - d.x1 - 8)}
                        height={Math.max(6, stopY - d.y1)}
                        fill="rgba(246,70,93,0.18)"
                        stroke="#F6465D"
                        strokeWidth="1.4"
                      />
                      <text
                        x={d.x1 + 6}
                        y={targetY + 13}
                        fill="#0ECB81"
                        fontSize="10"
                        fontWeight="800"
                        fontFamily="ui-monospace, monospace"
                      >
                        TP {yToPrice(targetY).toFixed(1)} (1:2.5 R:R)
                      </text>
                      <text
                        x={d.x1 + 6}
                        y={stopY - 4}
                        fill="#F6465D"
                        fontSize="10"
                        fontWeight="800"
                        fontFamily="ui-monospace, monospace"
                      >
                        SL {yToPrice(stopY).toFixed(1)}
                      </text>
                    </g>
                  );
                })}

                {/* Active 2-click preview line */}
                {pendingPoint && hoverPos && (
                  <line
                    x1={pendingPoint.x}
                    y1={pendingPoint.y}
                    x2={hoverPos.x}
                    y2={hoverPos.y}
                    stroke="#FCD535"
                    strokeDasharray="4 4"
                    strokeWidth="2"
                  />
                )}

                {/* Live Crosshair & Price Readout */}
                {hoverPos && (
                  <g className="pointer-events-none">
                    <line
                      x1={PAD_L}
                      y1={hoverPos.y}
                      x2={W - PAD_R}
                      y2={hoverPos.y}
                      stroke="rgba(255,255,255,0.22)"
                      strokeDasharray="3 3"
                    />
                    <line
                      x1={hoverPos.x}
                      y1={PAD_T}
                      x2={hoverPos.x}
                      y2={H - PAD_B}
                      stroke="rgba(255,255,255,0.22)"
                      strokeDasharray="3 3"
                    />
                    <rect x={W - PAD_R} y={hoverPos.y - 9} width="54" height="18" rx="4" fill="#1E293B" />
                    <text
                      x={W - PAD_R + 27}
                      y={hoverPos.y + 3.5}
                      textAnchor="middle"
                      fill="#F8FAFC"
                      fontSize="9.5"
                      fontFamily="ui-monospace, monospace"
                    >
                      {yToPrice(hoverPos.y).toFixed(1)}
                    </text>
                  </g>
                )}
              </svg>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-[#9AA5B6]">
                <Crosshair className="w-4 h-4 text-[#F5D37A] shrink-0" />
                <span>
                  {pendingPoint
                    ? t('2. noktaya tıklayarak çizimi tamamlayın.', 'Click a second point to finish drawing.')
                    : t(challenge.targetHintTr, challenge.targetHintEn)}
                </span>
              </div>

              {gradeFeedback && (
                <div
                  className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 ${
                    gradeFeedback.passed
                      ? 'bg-[#0ECB81]/15 border-[#0ECB81]/40 text-[#0ECB81]'
                      : 'bg-[#F59E0B]/15 border-[#F59E0B]/40 text-[#FCD535]'
                  }`}
                >
                  {gradeFeedback.passed ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                  )}
                  <span>{gradeFeedback.message}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODE 2: 16 CHART & CANDLESTICK PATTERN VISUAL ENCYCLOPEDIA
          ===================================================================== */}
      {mode === 'patterns' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Pattern Selector Grid */}
          <div className="lg:col-span-7 rounded-2xl bg-[#0F141E] border border-white/[0.08] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display font-bold text-sm text-white">
                {t('16 Kurumsal Formasyon & Mum Kütüphanesi', '16 Institutional Patterns Library')}
              </h3>
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#0A0E16] border border-white/[0.07]">
                {(
                  [
                    { id: 'all', label: t('Tümü', 'All') },
                    { id: 'reversal', label: t('Dönüş', 'Reversal') },
                    { id: 'continuation', label: t('Devam', 'Cont.') },
                    { id: 'candle', label: t('Mum', 'Candle') },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setPatFilter(f.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                      patFilter === f.id ? 'bg-[#1D2536] text-[#F5D37A]' : 'text-[#848E9C] hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[470px] overflow-y-auto pr-0.5">
              {filteredPatterns.map((pat) => {
                const active = selectedPattern.id === pat.id;
                const strokeColor =
                  pat.bias === 'BULLISH' ? '#0ECB81' : pat.bias === 'BEARISH' ? '#F6465D' : '#F5D37A';
                const polyPts = pat.points
                  .map((p, idx) => `${8 + idx * 11},${54 - (p / 100) * 46}`)
                  .join(' ');
                return (
                  <button
                    key={pat.id}
                    type="button"
                    onClick={() => setSelectedPattern(pat)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
                      active
                        ? 'bg-[#172030] border-[#F5D37A]/60'
                        : 'bg-[#0A0E16] border-white/[0.06] hover:border-white/[0.16]'
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="font-bold text-xs text-white truncate">
                        {lang === 'en' ? pat.nameEn : pat.nameTr}
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] font-mono">
                        <span
                          className="font-bold"
                          style={{ color: strokeColor }}
                        >
                          {pat.bias === 'BULLISH' ? 'BOĞA' : pat.bias === 'BEARISH' ? 'AYI' : 'NÖTR'}
                        </span>
                        <span className="text-white/20">·</span>
                        <span className="text-[#8D98A9]">%{pat.reliability} {t('Güven', 'Rel.')}</span>
                      </div>
                    </div>

                    <svg viewBox="0 0 115 60" className="w-20 h-11 shrink-0 bg-[#0D131F] rounded-lg border border-white/[0.06]">
                      {pat.necklineY && (
                        <line
                          x1="6"
                          y1={54 - (pat.necklineY / 100) * 46}
                          x2="109"
                          y2={54 - (pat.necklineY / 100) * 46}
                          stroke="#38BDF8"
                          strokeDasharray="3 2"
                          strokeWidth="1"
                        />
                      )}
                      <polyline
                        points={polyPts}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Pattern Blueprint Inspector */}
          <div className="lg:col-span-5 rounded-2xl bg-[#0F141E] border border-white/[0.08] p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10.5px] font-mono font-bold uppercase text-[#F5D37A]">
                    {selectedPattern.bias === 'BULLISH'
                      ? t('YÜKSELİŞ FORMASYONU', 'BULLISH STRUCTURE')
                      : selectedPattern.bias === 'BEARISH'
                      ? t('DÜŞÜŞ FORMASYONU', 'BEARISH STRUCTURE')
                      : t('ÇİFT YÖNLÜ KIRILIM', 'BILATERAL BREAKOUT')}
                  </div>
                  <h3 className="font-display font-extrabold text-lg text-white mt-0.5">
                    {lang === 'en' ? selectedPattern.nameEn : selectedPattern.nameTr}
                  </h3>
                </div>
                <span className="font-mono font-extrabold text-sm text-[#0ECB81] tabular-nums">
                  %{selectedPattern.reliability}
                </span>
              </div>

              {/* Large Technical Diagram */}
              <div className="rounded-xl bg-[#090D15] border border-white/[0.08] p-3">
                <svg viewBox="0 0 320 150" className="w-full h-36">
                  {[25, 55, 85, 115].map((y) => (
                    <line key={y} x1="12" y1={y} x2="308" y2={y} stroke="rgba(255,255,255,0.05)" />
                  ))}
                  {selectedPattern.necklineY && (
                    <g>
                      <line
                        x1="16"
                        y1={136 - (selectedPattern.necklineY / 100) * 116}
                        x2="304"
                        y2={136 - (selectedPattern.necklineY / 100) * 116}
                        stroke="#38BDF8"
                        strokeWidth="1.6"
                        strokeDasharray="5 4"
                      />
                      <text
                        x="22"
                        y={131 - (selectedPattern.necklineY / 100) * 116}
                        fill="#38BDF8"
                        fontSize="9"
                        fontFamily="ui-monospace, monospace"
                      >
                        KIRILIM / BOYUN ÇİZGİSİ
                      </text>
                    </g>
                  )}
                  <polyline
                    points={selectedPattern.points
                      .map((p, idx) => `${20 + idx * 31},${136 - (p / 100) * 116}`)
                      .join(' ')}
                    fill="none"
                    stroke={
                      selectedPattern.bias === 'BULLISH'
                        ? '#0ECB81'
                        : selectedPattern.bias === 'BEARISH'
                        ? '#F6465D'
                        : '#F5D37A'
                    }
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {selectedPattern.points.map((p, idx) => (
                    <circle
                      key={idx}
                      cx={20 + idx * 31}
                      cy={136 - (p / 100) * 116}
                      r={idx === 7 ? 5 : 3}
                      fill={idx === 7 ? '#FCD535' : '#FFFFFF'}
                    />
                  ))}
                </svg>
              </div>

              <p className="text-xs text-[#CBD5E1] leading-relaxed">
                {lang === 'en' ? selectedPattern.summaryEn : selectedPattern.summaryTr}
              </p>

              <div className="space-y-2 text-xs">
                <div className="rounded-xl bg-[#0ECB81]/10 border border-[#0ECB81]/25 p-3">
                  <div className="font-mono text-[10px] font-bold text-[#0ECB81] uppercase">
                    {t('İŞLEME GİRİŞ KURALI', 'ENTRY TRIGGER')}
                  </div>
                  <div className="text-[#E2E8F0] mt-0.5">{selectedPattern.entryRuleTr}</div>
                </div>
                <div className="rounded-xl bg-[#F6465D]/10 border border-[#F6465D]/25 p-3">
                  <div className="font-mono text-[10px] font-bold text-[#F6465D] uppercase">
                    {t('ZARAR KES (STOP-LOSS)', 'STOP-LOSS PLACEMENT')}
                  </div>
                  <div className="text-[#E2E8F0] mt-0.5">{selectedPattern.stopRuleTr}</div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMode('studio')}
              className="w-full h-10 rounded-xl gold-gradient text-[#07090D] font-extrabold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <PenTool className="w-4 h-4" />
              <span>{t('Çizim Stüdyosunda Uygula', 'Practice in Drawing Studio')}</span>
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODE 3: 10-QUESTION CERTIFIED MARKET SPECIALIST FINAL EXAM
          ===================================================================== */}
      {mode === 'exam' && (
        <div className="rounded-2xl bg-[#0F141E] border border-white/[0.08] p-5 sm:p-6">
          {!examStarted ? (
            <div className="max-w-2xl mx-auto text-center space-y-5 py-4">
              <div className="w-14 h-14 rounded-2xl gold-gradient text-[#07090D] flex items-center justify-center mx-auto shadow-lg">
                <Trophy className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <div className="text-[11px] font-mono font-bold text-[#F5D37A] uppercase tracking-wider">
                  {t('RESMİ PİYASA UZMANLIĞI SINAVI', 'OFFICIAL MARKET SPECIALIST EXAM')}
                </div>
                <h3 className="font-display font-extrabold text-xl sm:text-2xl text-white">
                  {t(
                    '10 Soruluk Kurumsal Yeterlilik & Sertifika Sınavı',
                    '10-Question Institutional Competency & Diploma Exam'
                  )}
                </h3>
                <p className="text-xs sm:text-sm text-[#9AA5B6]">
                  {t(
                    'Formasyon okuma, Fibonacci, kaldıraç/likidasyon matematiği, makro ekonomi ve işlem psikolojisi sorularından %70 ve üzeri alarak resmi BrokerAcademy CMS Diplomanızı hemen alın.',
                    'Score 70% or higher across pattern reading, Fibonacci, risk math, macro, and trading psychology to unlock your official BrokerAcademy CMS Diploma.'
                  )}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setExamStarted(true);
                    setExamFinished(false);
                    setExamStep(0);
                    setExamAnswers({});
                  }}
                  className="px-6 py-3 rounded-xl gold-gradient text-[#07090D] font-extrabold text-sm inline-flex items-center gap-2 cursor-pointer shadow-lg"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{t('Sınavı Başlat', 'Start Certification Exam')}</span>
                </button>
                {onOpenCertificate && (
                  <button
                    type="button"
                    onClick={onOpenCertificate}
                    className="px-4 py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Award className="w-4 h-4 text-[#F5D37A]" />
                    <span>{t('Sertifika Önizleme', 'Preview Diploma')}</span>
                  </button>
                )}
              </div>
            </div>
          ) : examFinished ? (
            <div className="max-w-2xl mx-auto text-center space-y-5 py-4">
              <div
                className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto ${
                  examScore.pct >= 70
                    ? 'bg-[#0ECB81]/20 text-[#0ECB81] border border-[#0ECB81]/40'
                    : 'bg-[#F6465D]/20 text-[#F6465D] border border-[#F6465D]/40'
                }`}
              >
                {examScore.pct >= 70 ? <Award className="w-8 h-8" /> : <XCircle className="w-8 h-8" />}
              </div>

              <div className="space-y-1">
                <h3 className="font-display font-black text-2xl text-white">
                  {examScore.pct >= 70
                    ? t('Tebrikler! Piyasa Uzmanlığı Onaylandı', 'Congratulations! Certified Specialist')
                    : t('Sınav Barajının Altında Kaldınız', 'Below 70% Passing Threshold')}
                </h3>
                <div className="font-mono font-extrabold text-3xl text-[#F5D37A] tabular-nums">
                  %{examScore.pct} ({examScore.correct}/{examScore.total})
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                {examScore.pct >= 70 && onOpenCertificate && (
                  <button
                    type="button"
                    onClick={onOpenCertificate}
                    className="px-5 py-2.5 rounded-xl gold-gradient text-[#07090D] font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Award className="w-4 h-4" />
                    <span>{t('Resmi Sertifikamı Görüntüle & İndir', 'View & Download Diploma')}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setExamFinished(false);
                    setExamStep(0);
                    setExamAnswers({});
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{t('Sınavı Tekrarla', 'Retake Exam')}</span>
                </button>
              </div>
            </div>
          ) : (
            (() => {
              const q = FINAL_EXAM_QUESTIONS[examStep];
              const chosen = examAnswers[q.id];
              const isAnswered = chosen !== undefined;
              return (
                <div className="max-w-2xl mx-auto space-y-5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-[#F5D37A] font-bold">
                      {t('SORU', 'QUESTION')} {examStep + 1} / {FINAL_EXAM_QUESTIONS.length}
                    </span>
                    <span className="text-[#848E9C] uppercase">{q.category}</span>
                  </div>

                  <div className="h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#F5D37A] to-[#0ECB81] transition-all duration-300"
                      style={{ width: `${((examStep + 1) / FINAL_EXAM_QUESTIONS.length) * 100}%` }}
                    />
                  </div>

                  <h3 className="font-display font-bold text-base sm:text-lg text-white leading-snug">
                    {lang === 'en' ? q.questionEn : q.questionTr}
                  </h3>

                  <div className="space-y-2">
                    {(lang === 'en' ? q.optionsEn : q.optionsTr).map((opt, idx) => {
                      const selected = chosen === idx;
                      const isRight = idx === q.correctIdx;
                      let cls =
                        'bg-[#0A0E16] border-white/[0.08] text-[#E2E8F0] hover:border-[#F5D37A]/50';
                      if (isAnswered) {
                        if (isRight) {
                          cls = 'bg-[#0ECB81]/15 border-[#0ECB81]/50 text-[#0ECB81]';
                        } else if (selected && !isRight) {
                          cls = 'bg-[#F6465D]/15 border-[#F6465D]/50 text-[#F6465D]';
                        } else {
                          cls = 'bg-[#0A0E16] border-white/[0.05] text-[#64748B]';
                        }
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={isAnswered}
                          onClick={() =>
                            setExamAnswers((prev) => ({ ...prev, [q.id]: idx }))
                          }
                          className={`w-full px-4 py-3 rounded-xl border text-left text-xs sm:text-sm font-semibold transition-all cursor-pointer disabled:cursor-default ${cls}`}
                        >
                          <span className="font-mono font-bold mr-2 opacity-70">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div className="rounded-xl bg-[#0A0E16] border border-white/[0.08] p-3.5 text-xs text-[#CBD5E1]">
                      <span className="font-bold text-[#F5D37A] mr-1.5">
                        {t('Uzman Notu:', 'Analyst Note:')}
                      </span>
                      {q.explanationTr}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs font-mono text-[#848E9C]">
                      {t('Doğru Sayısı', 'Score')}: {examScore.correct}/{examStep + (isAnswered ? 1 : 0)}
                    </span>
                    <button
                      type="button"
                      disabled={!isAnswered}
                      onClick={() => {
                        if (examStep + 1 < FINAL_EXAM_QUESTIONS.length) {
                          setExamStep((s) => s + 1);
                        } else {
                          finishExam();
                        }
                      }}
                      className="px-5 py-2.5 rounded-xl gold-gradient text-[#07090D] font-extrabold text-xs cursor-pointer disabled:opacity-40"
                    >
                      {examStep + 1 < FINAL_EXAM_QUESTIONS.length
                        ? t('Sonraki Soru →', 'Next Question →')
                        : t('Sınavı Bitir & Sonucu Gör', 'Finish & Grade Exam')}
                    </button>
                  </div>
                </div>
              );
            })()
          )}
        </div>
      )}
    </div>
  );
};
