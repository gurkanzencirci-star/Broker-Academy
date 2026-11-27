import { CandleData, CurrencyDisplay, MarketCategory, MarketInstrument } from '../types';
import {
  computeEMA,
  computeRSI,
  computeTradeZoneAnalysis,
  computeVWAP,
  formatInstrumentPrice,
  formatPct,
  TradeZoneAnalysis,
} from '../utils/formatters';

export type CommentSentiment = 'bullish' | 'bearish' | 'neutral';
export type CommentKind = 'quick' | 'analysis' | 'question';

export interface AnalysisSetupLevels {
  timeframe: '15D' | '1S' | '4S' | '1G';
  entryStr: string;
  targetStr: string;
  stopStr: string;
  rrLabel?: string;
}

export interface PairCommentReply {
  id: string;
  authorHandle: string;
  authorTag?: string;
  avatarBg: string;
  avatarInitials: string;
  text: string;
  timestampMs: number;
  likes: number;
  likedByMe?: boolean;
  isUser?: boolean;
}

export interface PairComment {
  id: string;
  symbol: string;
  authorHandle: string;
  authorTag?: string;
  avatarBg: string;
  avatarInitials: string;
  sentiment: CommentSentiment;
  kind: CommentKind;
  text: string;
  timestampMs: number;
  priceAtPostStr: string;
  changeAtPostPct: number;
  likes: number;
  dislikes: number;
  userVote?: 'like' | 'dislike' | null;
  levels?: AnalysisSetupLevels;
  replies: PairCommentReply[];
  isUser?: boolean;
}

export interface MarketTechSnapshot {
  symbol: string;
  name: string;
  category: MarketCategory;
  priceTry: number;
  priceStr: string;
  highStr: string;
  lowStr: string;
  change24h: number;
  changeStr: string;
  rsi: number;
  emaBullish: boolean;
  aboveVwap: boolean;
  superTrendBullish: boolean;
  rangePosPct: number;
  recentMomentumPct: number;
  volatilityPct: number;
  supportTry: number;
  resistanceTry: number;
  supportStr: string;
  resistanceStr: string;
  deepSupportStr: string;
  upperTargetStr: string;
  stopLongStr: string;
  stopShortStr: string;
  tpLongStr: string;
  tpShortStr: string;
  riskReward: number;
  fundingRatePct: number;
  tradeZones: TradeZoneAnalysis | null;
}

interface TraderPersona {
  handle: string;
  tagTr?: string;
  tagEn?: string;
  color: string;
  style: 'casual' | 'technical' | 'macro' | 'scalper' | 'swing';
  categories?: MarketCategory[];
}

const TR_PERSONAS: TraderPersona[] = [
  { handle: 'burak_fx', tagTr: 'Vadeli İşlem', color: '#38BDF8', style: 'scalper' },
  { handle: 'mert.k34', color: '#0ECB81', style: 'casual' },
  { handle: 'Selin Y.', tagTr: 'Teknik Analiz', color: '#A78BFA', style: 'technical' },
  { handle: 'emre_pa', tagTr: 'Price Action', color: '#F59E0B', style: 'technical' },
  { handle: 'kriptocaner', color: '#F97316', style: 'casual', categories: ['crypto'] },
  { handle: 'hakan.bist', tagTr: 'BIST Takipçisi', color: '#14B8A6', style: 'swing', categories: ['bist'] },
  { handle: 'deniz_quant', tagTr: 'Grafik & Veri', color: '#60A5FA', style: 'technical' },
  { handle: 'volkan06', color: '#EC4899', style: 'casual' },
  { handle: 'alp_chart', tagTr: 'Swing Trader', color: '#34D399', style: 'swing' },
  { handle: 'gizem.yatirim', tagTr: 'Portföy', color: '#FBBF24', style: 'macro' },
  { handle: 'onur_scalp', tagTr: 'Kısa Vade', color: '#FB7185', style: 'scalper' },
  { handle: 'murat_altin', tagTr: 'Emtia & Döviz', color: '#FCD535', style: 'macro', categories: ['commodity'] },
  { handle: 'levent_vob', tagTr: 'VİOP', color: '#22D3EE', style: 'technical', categories: ['bist'] },
  { handle: 'ayse.teknik', tagTr: 'Teknik Analiz', color: '#C084FC', style: 'technical' },
  { handle: 'tarik_swing', color: '#4ADE80', style: 'swing' },
  { handle: 'sinan_btc', color: '#F59E0B', style: 'casual', categories: ['crypto'] },
  { handle: 'kerem.tr', color: '#94A3B8', style: 'casual' },
  { handle: 'zeynep_makro', tagTr: 'Makro', color: '#2DD4BF', style: 'macro' },
  { handle: 'berk_margin', tagTr: 'Vadeli İşlem', color: '#F472B6', style: 'scalper' },
  { handle: 'ugur_35', color: '#60A5FA', style: 'casual' },
  { handle: 'tolga.chart', tagTr: '4S / Günlük', color: '#A3E635', style: 'technical' },
  { handle: 'serkan_spot', tagTr: 'Spot Yatırımcı', color: '#38BDF8', style: 'swing' },
  { handle: 'melih_k', color: '#FBBF24', style: 'casual' },
  { handle: 'eda.finans', tagTr: 'Temel & Teknik', color: '#E879F9', style: 'macro' },
  { handle: 'fatih_borsa', tagTr: 'BIST 100', color: '#10B981', style: 'swing', categories: ['bist'] },
  { handle: 'orkun_t', color: '#FB923C', style: 'casual' },
  { handle: 'cemre.fx', tagTr: 'Parite', color: '#818CF8', style: 'technical' },
  { handle: 'baran_perp', color: '#F43F5E', style: 'scalper', categories: ['crypto'] },
  { handle: 'ilker.v', color: '#22C55E', style: 'casual' },
  { handle: 'nihan_yatirim', tagTr: 'Uzun Vade', color: '#67E8F9', style: 'macro' },
  { handle: 'doruk_ta', tagTr: 'Teknik Analiz', color: '#FDE047', style: 'technical' },
  { handle: 'koray.bist', color: '#34D399', style: 'casual', categories: ['bist'] },
  { handle: 'asli_k', color: '#F472B6', style: 'casual' },
  { handle: 'taner_emtia', tagTr: 'Altın & Kur', color: '#FACC15', style: 'macro', categories: ['commodity'] },
  { handle: 'alperen_tr', color: '#38BDF8', style: 'scalper' },
  { handle: 'furkan_s', color: '#A78BFA', style: 'casual' },
  { handle: 'gokhan.p', tagTr: 'Order Flow', color: '#2DD4BF', style: 'technical' },
  { handle: 'pelin_m', color: '#FB7185', style: 'swing' },
  { handle: 'cem_kripto', tagTr: 'Altcoin', color: '#F97316', style: 'swing', categories: ['crypto'] },
  { handle: 'kaan.ekonomi', tagTr: 'Global Piyasa', color: '#60A5FA', style: 'macro', categories: ['global', 'commodity'] },
  { handle: 'batuhan_07', color: '#4ADE80', style: 'casual' },
  { handle: 'ece_portfoy', tagTr: 'Fon & Sepet', color: '#C084FC', style: 'macro', categories: ['fund', 'bist'] },
];

const EN_PERSONAS: TraderPersona[] = [
  { handle: 'alex_pa', tagEn: 'Price Action', color: '#38BDF8', style: 'technical' },
  { handle: 'marcus.fx', tagEn: 'Macro & FX', color: '#0ECB81', style: 'macro' },
  { handle: 'sarah_charts', tagEn: 'Technical Analysis', color: '#A78BFA', style: 'technical' },
  { handle: 'devon_perp', tagEn: 'Perps', color: '#F59E0B', style: 'scalper', categories: ['crypto'] },
  { handle: 'liam.t', color: '#F97316', style: 'casual' },
  { handle: 'chloe_quant', tagEn: 'Order Flow', color: '#14B8A6', style: 'technical' },
  { handle: 'nolan_swing', tagEn: 'Swing Trader', color: '#60A5FA', style: 'swing' },
  { handle: 'priya_ta', color: '#EC4899', style: 'technical' },
  { handle: 'kyle_0x', color: '#34D399', style: 'casual', categories: ['crypto'] },
  { handle: 'hannah.eq', tagEn: 'Equities', color: '#FBBF24', style: 'macro', categories: ['global', 'bist'] },
  { handle: 'ryan_scalp', tagEn: 'Intraday', color: '#FB7185', style: 'scalper' },
  { handle: 'elena_macro', tagEn: 'Commodities', color: '#FCD535', style: 'macro', categories: ['commodity'] },
  { handle: 'daniel_k', color: '#22D3EE', style: 'casual' },
  { handle: 'sophie.v', tagEn: '4H / Daily', color: '#C084FC', style: 'swing' },
  { handle: 'owen_desk', tagEn: 'Spot & Futures', color: '#4ADE80', style: 'technical' },
  { handle: 'lucas_m', color: '#94A3B8', style: 'casual' },
  { handle: 'maya_fund', tagEn: 'Portfolio', color: '#2DD4BF', style: 'macro' },
  { handle: 'chris_ob', color: '#F472B6', style: 'scalper' },
  { handle: 'noah.b', color: '#A3E635', style: 'casual' },
  { handle: 'claire_ta', tagEn: 'Chartist', color: '#E879F9', style: 'technical' },
  { handle: 'ethan_92', color: '#FB923C', style: 'casual' },
  { handle: 'victor_tape', tagEn: 'Tape Reader', color: '#818CF8', style: 'scalper' },
  { handle: 'zoe.invest', tagEn: 'Long Term', color: '#67E8F9', style: 'swing' },
  { handle: 'ben_levels', color: '#FDE047', style: 'technical' },
];

export function hashSymbolSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function getHandleInitials(handle: string): string {
  const cleaned = handle.replace(/[^a-zA-Z0-9çğıöşüÇĞİÖŞÜ\s._]/g, '').trim();
  const parts = cleaned.split(/[\s._]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase() || 'TR';
}

export function buildMarketTechSnapshot(
  instrument: MarketInstrument,
  candles: CandleData[],
  currency: CurrencyDisplay,
  usdTryRate: number
): MarketTechSnapshot {
  const priceTry = Math.max(instrument.priceTry, 0.000001);
  const tradeZones = candles.length >= 15 ? computeTradeZoneAnalysis(candles) : null;

  let rsi = tradeZones?.rsi ?? 50;
  let emaBullish = instrument.change24h >= 0;
  let aboveVwap = instrument.change24h >= 0;
  let recentMomentumPct = instrument.change24h * 0.2;

  if (candles.length >= 22) {
    const ema9 = computeEMA(candles, 9);
    const ema21 = computeEMA(candles, 21);
    const vwap = computeVWAP(candles);
    const rsiArr = computeRSI(candles, 14);
    const idx = candles.length - 1;
    if (ema9[idx] !== null && ema21[idx] !== null) {
      emaBullish = (ema9[idx] as number) >= (ema21[idx] as number);
    }
    if (vwap[idx] !== null) {
      aboveVwap = priceTry >= (vwap[idx] as number);
    }
    if (rsiArr[idx] !== null) {
      rsi = rsiArr[idx] as number;
    }
    const lookback = candles[Math.max(0, idx - 4)];
    if (lookback && lookback.close > 0) {
      recentMomentumPct = ((priceTry - lookback.close) / lookback.close) * 100;
    }
  } else if (instrument.sparkline.length >= 6) {
    let gains = 0;
    let losses = 0;
    for (let i = 1; i < instrument.sparkline.length; i++) {
      const d = instrument.sparkline[i] - instrument.sparkline[i - 1];
      if (d >= 0) gains += d;
      else losses -= d;
    }
    rsi = losses === 0 ? (gains > 0 ? 74 : 50) : Math.max(14, Math.min(86, 100 - 100 / (1 + gains / losses)));
    const prev = instrument.sparkline[instrument.sparkline.length - 4] || priceTry;
    recentMomentumPct = ((priceTry - prev) / Math.max(prev, 0.000001)) * 100;
  }

  const high24 = Math.max(instrument.high24h, priceTry);
  const low24 = Math.min(instrument.low24h, priceTry);
  const span = Math.max(high24 - low24, priceTry * 0.004);
  const rangePosPct = Math.max(0, Math.min(100, ((priceTry - low24) / span) * 100));

  const volatilityPct =
    tradeZones?.atrPct ?? Math.max(0.45, Math.min(7.5, ((high24 - low24) / priceTry) * 100 * 0.45));

  const supportTry =
    tradeZones?.nearestSupport?.mid ??
    tradeZones?.buyZone.high ??
    Math.min(priceTry * (1 - Math.max(0.008, volatilityPct / 140)), low24 * 1.003);
  const resistanceTry =
    tradeZones?.nearestResistance?.mid ??
    tradeZones?.sellZone.low ??
    Math.max(priceTry * (1 + Math.max(0.008, volatilityPct / 140)), high24 * 0.997);

  const safeSupport = supportTry >= priceTry * 0.999 ? priceTry * 0.986 : supportTry;
  const safeResistance = resistanceTry <= priceTry * 1.001 ? priceTry * 1.016 : resistanceTry;
  const deepSupportTry = safeSupport * (1 - Math.max(0.01, volatilityPct / 180));
  const upperTargetTry = safeResistance * (1 + Math.max(0.014, volatilityPct / 130));

  const stopLongTry =
    tradeZones && tradeZones.direction !== 'SHORT'
      ? Math.min(safeSupport * 0.996, tradeZones.stopLossZone.trigger)
      : safeSupport * 0.992;
  const stopShortTry =
    tradeZones && tradeZones.direction === 'SHORT'
      ? Math.max(safeResistance * 1.004, tradeZones.stopLossZone.trigger)
      : safeResistance * 1.008;

  const tpLongTry =
    tradeZones && tradeZones.direction !== 'SHORT'
      ? Math.max(safeResistance, tradeZones.takeProfit1)
      : upperTargetTry;
  const tpShortTry =
    tradeZones && tradeZones.direction === 'SHORT'
      ? Math.min(safeSupport, tradeZones.takeProfit1)
      : deepSupportTry;

  const fmt = (val: number) => formatInstrumentPrice(val, instrument, currency, usdTryRate);
  const fundingRatePct =
    0.01 + Math.max(-0.035, Math.min(0.055, instrument.change24h * 0.0026));

  return {
    symbol: instrument.symbol,
    name: instrument.name,
    category: instrument.category,
    priceTry,
    priceStr: fmt(priceTry),
    highStr: fmt(high24),
    lowStr: fmt(low24),
    change24h: instrument.change24h,
    changeStr: formatPct(instrument.change24h),
    rsi: Math.round(rsi),
    emaBullish,
    aboveVwap,
    superTrendBullish: tradeZones ? tradeZones.superTrendDir === 1 : emaBullish,
    rangePosPct: Math.round(rangePosPct),
    recentMomentumPct,
    volatilityPct,
    supportTry: safeSupport,
    resistanceTry: safeResistance,
    supportStr: fmt(safeSupport),
    resistanceStr: fmt(safeResistance),
    deepSupportStr: fmt(deepSupportTry),
    upperTargetStr: fmt(upperTargetTry),
    stopLongStr: fmt(stopLongTry),
    stopShortStr: fmt(stopShortTry),
    tpLongStr: fmt(tpLongTry),
    tpShortStr: fmt(tpShortTry),
    riskReward: tradeZones?.riskReward ?? 1.85,
    fundingRatePct,
    tradeZones,
  };
}

function pickPersona(
  category: MarketCategory,
  lang: 'tr' | 'en',
  seed: number,
  avoidHandles: Set<string>,
  preferredStyle?: TraderPersona['style']
): TraderPersona {
  const pool = lang === 'en' ? EN_PERSONAS : TR_PERSONAS;
  const catMatching = pool.filter(
    (p) => (!p.categories || p.categories.includes(category)) && !avoidHandles.has(p.handle)
  );
  const styleMatching = preferredStyle
    ? catMatching.filter((p) => p.style === preferredStyle)
    : catMatching;
  const candidates = styleMatching.length > 0 ? styleMatching : catMatching.length > 0 ? catMatching : pool;
  return candidates[Math.floor(seededRand(seed) * candidates.length) % candidates.length];
}

function pickSentimentForMarket(snap: MarketTechSnapshot, seed: number): CommentSentiment {
  // Base bias reflects real market trend, but real markets ALWAYS have both bulls and bears debating
  let bullProb = 0.5;
  if (snap.change24h > 2.2) bullProb = 0.68;
  else if (snap.change24h > 0.6) bullProb = 0.59;
  else if (snap.change24h < -2.2) bullProb = 0.34;
  else if (snap.change24h < -0.6) bullProb = 0.42;

  if (snap.rsi >= 72) bullProb -= 0.14; // Overbought draws contrarian bears
  if (snap.rsi <= 30) bullProb += 0.14; // Oversold draws dip buyers
  if (snap.emaBullish && snap.aboveVwap) bullProb += 0.06;
  if (!snap.emaBullish && !snap.aboveVwap) bullProb -= 0.06;

  bullProb = Math.max(0.24, Math.min(0.78, bullProb));
  const r = seededRand(seed);
  if (r < bullProb) return 'bullish';
  if (r < bullProb + 0.15) return 'neutral';
  return 'bearish';
}

function buildCommentTextTr(
  snap: MarketTechSnapshot,
  sentiment: CommentSentiment,
  kind: CommentKind,
  seed: number
): { text: string; levels?: AnalysisSetupLevels } {
  const s = snap.symbol;
  const p = snap.priceStr;
  const sup = snap.supportStr;
  const res = snap.resistanceStr;
  const deepSup = snap.deepSupportStr;
  const upperTgt = snap.upperTargetStr;
  const slLong = snap.stopLongStr;
  const slShort = snap.stopShortStr;
  const tpLong = snap.tpLongStr;
  const tpShort = snap.tpShortStr;
  const rsi = snap.rsi;
  const chg = snap.changeStr;
  const cat = snap.category;

  const timeframes: AnalysisSetupLevels['timeframe'][] = ['15D', '1S', '4S', '1G'];
  const tf = timeframes[Math.floor(seededRand(seed + 19) * timeframes.length)];

  if (kind === 'question') {
    const questions = [
      `${s} için ${sup} bölgesi tutar mı sizce, yoksa biraz daha aşağı sarkma ihtimali var mı?`,
      `Arkadaşlar ${p} seviyesinden kademeli giren var mı, ${res} geçilmeden acele etmek istemiyorum.`,
      `RSI ${rsi} civarında geziyor, 4 saatlik kapanışı beklemek mi mantıklı burdan parça almak mı?`,
      cat === 'bist'
        ? `Endeks tarafı biraz dalgalı, ${s} kapanışta ${res} üstüne atabilir mi dersiniz?`
        : cat === 'crypto'
        ? `${s} fonlama tarafı ne durumda, yukarıda şort likidasyonu toplamaya gider mi sizce?`
        : cat === 'commodity'
        ? `${s} tarafında makas varken buradan ekleme yapılır mı yoksa ${sup} beklenir mi?`
        : `${s} bugünkü hacimle ${res} direncini kırabilecek gibi duruyor mu sizce?`,
    ];
    return { text: questions[Math.floor(seededRand(seed + 3) * questions.length)] };
  }

  if (kind === 'analysis') {
    if (sentiment === 'bullish') {
      const analyses = [
        `${tf} grafikte ${s} ${sup} talebini güzel korudu. ${snap.emaBullish ? 'EMA 9/21 kesişimi pozitif' : 'Dip dönüş emareleri var'}, RSI ${rsi} seviyesinde ve yukarı yönlü alan hâlâ mevcut. ${p} civarından kademeli maliyetle ${tpLong} ilk hedefim, ${slLong} altında 1 saatlik kapanışta stop olurum.`,
        `${s} anlık ${p} (${chg}) fiyatlamasında ${snap.aboveVwap ? 'VWAP üzerinde kalıcılık sağlaması' : `${sup} desteğinden gelen tepki`} olumlu. ${res} üstü hacimli mum gelirse ${upperTgt} bandına doğru hareket hızlanabilir. Risk/ödül oranı yaklaşık 1:${snap.riskReward.toFixed(1)}.`,
        cat === 'bist'
          ? `${s} tahtasında ${sup} desteğine her gelişte karşılayan bir alıcı var. Gün içi ${p} bölgesinde dengelenme güzel, BIST 100 bozmazsa ${res} direnci sonrası ${tpLong} gündeme gelir. Kısa vadeciler için ${slLong} altı disiplinli stop.`
          : cat === 'crypto'
          ? `${s} ${tf} yapıda yükselen dipler oluşturuyor, fonlama %${snap.fundingRatePct.toFixed(3)} ile aşırı şişmiş değil. ${sup} üstünde kaldıkça yön yukarı; ${res} kırılımıyla ${tpLong} hedefini takip ediyorum.`
          : cat === 'commodity'
          ? `${s} küresel fiyatlama ve kur desteğiyle ${sup} üstünde güçlü duruyor. RSI ${rsi} dengeli bölgede, geri çekilmeler şimdilik alım fırsatı gibi çalışıyor. İlk direnç ${res}, üstünde ${tpLong} takip edilebilir.`
          : `${s} ${tf} periyotta ${snap.superTrendBullish ? 'SuperTrend al bölgesinde' : 'tepki bölgesinde'} ilerliyor. ${p} civarında hacim artışı görülürse ${res} üstüne atıp ${tpLong} seviyesini test edebilir.`,
      ];
      return {
        text: analyses[Math.floor(seededRand(seed + 7) * analyses.length)],
        levels: {
          timeframe: tf,
          entryStr: p,
          targetStr: tpLong,
          stopStr: slLong,
          rrLabel: `1:${snap.riskReward.toFixed(1)}`,
        },
      };
    }

    if (sentiment === 'bearish') {
      const analyses = [
        `${s} ${p} bandında ${res} direncine yaklaştıkça satıcılar devreye giriyor. RSI ${rsi} ${rsi >= 62 ? 'aşırı alım sınırına dayanmış durumda' : 'zayıf momentum gösteriyor'}. ${res} üstünde net kapanış gelmediği sürece ${tpShort} bölgesine geri çekilme ihtimalini masada tutuyorum, stop ${slShort}.`,
        `${tf} zaman diliminde ${snap.aboveVwap ? 'fiyat VWAP üstünde olsa da momentum yoruluyor' : 'fiyat VWAP altında baskılanıyor'}. ${sup} desteği aşağı kırılırsa ${deepSup} boşluğu hızlı dolabilir. Kısa vadeli şort/koruma planında ${slShort} üstü geçersiz sayılır.`,
        cat === 'bist'
          ? `${s} tarafında ${res} bölgesinde kar satışları belirginleşti. Endekste gevşeme olursa ${sup} altına sarkıp ${tpShort} desteğini yoklayabilir. Yeni alım için acele etmeyip alt bandı bekliyorum.`
          : cat === 'crypto'
          ? `${s} tarafında yukarı fitiller artmaya başladı, ${p} civarında long yığılması var gibi görünüyor. ${res} geçilemezse ${sup} ve devamında ${tpShort} likiditesi alınabilir.`
          : `${s} ${p} (${chg}) seviyesinde ivme kaybediyor. ${snap.emaBullish ? 'Kısa ortalamalardan uzaklaşma düzeltme getirebilir' : 'EMA 9/21 aşağı kesmiş durumda'}. Temkinli kalıp ${tpShort} testini izliyorum.`,
      ];
      return {
        text: analyses[Math.floor(seededRand(seed + 11) * analyses.length)],
        levels: {
          timeframe: tf,
          entryStr: p,
          targetStr: tpShort,
          stopStr: slShort,
          rrLabel: `1:${Math.max(1.4, snap.riskReward).toFixed(1)}`,
        },
      };
    }

    // Neutral analysis
    const neutralAnalyses = [
      `${s} şu an ${sup} ile ${res} arasında net bir sıkışma yaşıyor (${p}). RSI ${rsi} orta bantta, yön tayini için bant dışına hacimli kırılım şart. Kırılım yönüne göre ${tpLong} veya ${deepSup} hedeflenebilir.`,
      `${tf} grafikte ${s} karar bölgesinde. Gün içi en düşük ${snap.lowStr} ve en yüksek ${snap.highStr} bandının ortasındayız, ortada işlem açmak yerine ${sup} desteğine ya da ${res} direncine temas beklemek çok daha sağlıklı.`,
    ];
    return {
      text: neutralAnalyses[Math.floor(seededRand(seed + 13) * neutralAnalyses.length)],
      levels: {
        timeframe: tf,
        entryStr: sup,
        targetStr: res,
        stopStr: slLong,
      },
    };
  }

  // Quick, natural, conversational trader reactions
  if (sentiment === 'bullish') {
    const quicks = [
      `${sup} bölgesini çok temiz savundu, buralardan ufak ufak ekleme yaptım.`,
      `${p} üstünde kalıcılık sağlarsa ${res} kırılımı çok uzamaz bence, hacim fena değil.`,
      `Sabahki geri çekilme silkelemeydi gibi duruyor, ${s} tekrar toparladı.`,
      rsi <= 38
        ? `RSI ${rsi} olmuş artık, buralardan tepki gelmesi çok normal. Kademeli topluyorum.`
        : `Trend güzel oturmuş, stopu ${slLong} altına çekip izlemeye devam.`,
      cat === 'bist'
        ? `${s} tahtası bugün diri duruyor, kapanışa doğru ${res} üstünü denerse şaşırmam.`
        : cat === 'crypto'
        ? `BTC sakin kaldığı sürece ${s} bu yapıdan güzel yürür, ${tpLong} hedefim duruyor.`
        : cat === 'commodity'
        ? `Geri çekilmeler kısa sürüyor, ${s} tarafında ${sup} altı gelmedikçe bozmam.`
        : `${s} bugün alıcı iştahı gayet yerinde (${chg}), elimdekileri tutuyorum.`,
      `4 saatlik mum güzel şekilleniyor, ${res} geçilirse gerisi çorap söküğü gibi gelir.`,
      `Dün ${sup} alarmım çalmıştı, iyi ki panik yapmamışım. Şu an ${p}gayet keyifli.`.replace(`${p}gayet`, `${p} gayet`),
      `Hacim destekliyor, acele edip erken kâr almayacağım bu sefer.`,
    ];
    return { text: quicks[Math.floor(seededRand(seed + 5) * quicks.length)] };
  }

  if (sentiment === 'bearish') {
    const quicks = [
      `${res} civarında yine satış yedi, üstünde kapanış görmeden long açmam.`,
      rsi >= 66
        ? `RSI ${rsi} oldu biraz soğuması lazım bence, buradan kovalamak riskli.`
        : `Momentum zayıfladı gibi, ${sup} kırılırsa ${deepSup} gündeme gelir.`,
      `Kısa vadede kâr realizasyonu normal, elimdekinin yarısını ${p} civarından verdim.`,
      `Kaldıraçlı girenler dikkat etsin, ${s} bugün iki yönlü çok stop patlatıyor.`,
      cat === 'bist'
        ? `Tahtada üst kademeler biraz dolu görünüyor, ${sup} desteğini tekrar yoklayabilir.`
        : cat === 'crypto'
        ? `Yukarı iğneler hoşuma gitmedi, ${sup} altına bir likidasyon süpürmesi gelebilir.`
        : `${p} seviyesinde biraz yorulma var, ${slShort} üstü stop ile beklemedeyim.`,
      `Hacim düşmeye başladı, kırılım gelmezse tekrar ${sup} bandına salar.`,
    ];
    return { text: quicks[Math.floor(seededRand(seed + 9) * quicks.length)] };
  }

  const neutrals = [
    `${s} tam ortada kaldı (${p}), ne alım ne satım için net yer değil. Alarm kurdum bekliyorum.`,
    `${sup} – ${res} bandında testere yapıyor, gün içi kaldıraçta terste kalmamak lazım.`,
    `Hacim henüz karar vermemiş, ABD / seans akışına göre yön netleşir.`,
    `RSI ${rsi} tam dengede, bir sonraki 1 saatlik mumu görmeden hamle yapmayacağım.`,
    `Bugün izlemedeyim, ${res} üstü kapanış olursa oyuna dahil olurum.`,
  ];
  return { text: neutrals[Math.floor(seededRand(seed + 15) * neutrals.length)] };
}

function buildCommentTextEn(
  snap: MarketTechSnapshot,
  sentiment: CommentSentiment,
  kind: CommentKind,
  seed: number
): { text: string; levels?: AnalysisSetupLevels } {
  const s = snap.symbol;
  const p = snap.priceStr;
  const sup = snap.supportStr;
  const res = snap.resistanceStr;
  const deepSup = snap.deepSupportStr;
  const upperTgt = snap.upperTargetStr;
  const slLong = snap.stopLongStr;
  const slShort = snap.stopShortStr;
  const tpLong = snap.tpLongStr;
  const tpShort = snap.tpShortStr;
  const rsi = snap.rsi;
  const chg = snap.changeStr;

  const timeframes: AnalysisSetupLevels['timeframe'][] = ['15D', '1S', '4S', '1G'];
  const tf = timeframes[Math.floor(seededRand(seed + 19) * timeframes.length)];
  const tfEn = tf === '15D' ? '15M' : tf === '1S' ? '1H' : tf === '4S' ? '4H' : '1D';

  if (kind === 'question') {
    const qs = [
      `Anyone scaling in around ${p} or waiting to see if ${sup} holds first?`,
      `RSI sitting near ${rsi} on ${s} — do you guys think ${res} breaks today or another sweep lower?`,
      `What's everyone's invalidation level on ${s} here? Watching ${slLong} closely myself.`,
    ];
    return { text: qs[Math.floor(seededRand(seed + 3) * qs.length)] };
  }

  if (kind === 'analysis') {
    if (sentiment === 'bullish') {
      const analyses = [
        `${s} defended the ${sup} demand pocket cleanly on the ${tfEn}. ${snap.emaBullish ? 'EMA 9/21 structure remains bullish' : 'Early reversal structure forming'} with RSI at ${rsi}. Scaling in near ${p} targeting ${tpLong}, invalidation below ${slLong}.`,
        `Live tape on ${s} at ${p} (${chg}) looks constructive${snap.aboveVwap ? ' holding above VWAP' : ''}. A clean candle close over ${res} opens room toward ${upperTgt}. Running ~1:${snap.riskReward.toFixed(1)} R:R here.`,
      ];
      return {
        text: analyses[Math.floor(seededRand(seed + 7) * analyses.length)],
        levels: {
          timeframe: tf,
          entryStr: p,
          targetStr: tpLong,
          stopStr: slLong,
          rrLabel: `1:${snap.riskReward.toFixed(1)}`,
        },
      };
    }

    if (sentiment === 'bearish') {
      const analyses = [
        `Seeing repeated supply hitting ${s} near ${res}. RSI at ${rsi} ${rsi >= 64 ? 'is getting stretched' : 'lacks follow-through'}. Unless buyers reclaim ${res} on volume, expecting a retest of ${tpShort}. Tight stop above ${slShort}.`,
        `${tfEn} structure looks heavy around ${p} (${chg}). ${snap.aboveVwap ? 'Momentum is fading off the highs' : 'Trading below VWAP favors sellers'}. Watching ${sup} closely — a break opens ${deepSup}.`,
      ];
      return {
        text: analyses[Math.floor(seededRand(seed + 11) * analyses.length)],
        levels: {
          timeframe: tf,
          entryStr: p,
          targetStr: tpShort,
          stopStr: slShort,
          rrLabel: `1:${Math.max(1.4, snap.riskReward).toFixed(1)}`,
        },
      };
    }

    return {
      text: `${s} is coiling tightly between ${sup} support and ${res} resistance right now (${p}). RSI at ${rsi} is neutral — waiting for a decisive range break before committing size.`,
      levels: {
        timeframe: tf,
        entryStr: sup,
        targetStr: res,
        stopStr: slLong,
      },
    };
  }

  if (sentiment === 'bullish') {
    const quicks = [
      `Clean bounce off ${sup}, added a starter position around ${p}.`,
      `Bids keep stepping up on ${s}. If ${res} gives way this could run to ${tpLong} fast.`,
      `Moving my stop up under ${slLong} and letting the rest ride.`,
      rsi <= 38
        ? `RSI down at ${rsi}, decent risk/reward for a bounce play right here.`
        : `Structure looks healthy (${chg}), not rushing to take profits yet.`,
    ];
    return { text: quicks[Math.floor(seededRand(seed + 5) * quicks.length)] };
  }

  if (sentiment === 'bearish') {
    const quicks = [
      `Upper wicks around ${res} don't look great, took some profit at ${p}.`,
      `Careful chasing green candles here with RSI at ${rsi}, waiting for ${sup}.`,
      `Feels like a liquidity grab before a pullback toward ${tpShort}.`,
      `Volume drying up near ${res}, staying defensive with a stop at ${slShort}.`,
    ];
    return { text: quicks[Math.floor(seededRand(seed + 9) * quicks.length)] };
  }

  const neutrals = [
    `Choppy range between ${sup} and ${res}, sitting on my hands for now.`,
    `No rush at ${p}, set alerts at ${sup} and ${res} and waiting for the market to show its hand.`,
    `Mid-range price action on ${s}, better to wait for the next hourly close.`,
  ];
  return { text: neutrals[Math.floor(seededRand(seed + 15) * neutrals.length)] };
}

export function buildNaturalReply(
  parent: PairComment,
  snap: MarketTechSnapshot,
  lang: 'tr' | 'en',
  seed: number
): PairCommentReply {
  const avoid = new Set<string>([parent.authorHandle, ...parent.replies.map((r) => r.authorHandle)]);
  const persona = pickPersona(snap.category, lang, seed, avoid);

  let text = '';
  if (lang === 'en') {
    if (parent.kind === 'question') {
      const opts = [
        `I'm watching ${snap.supportStr} first — if it holds on the 1H close I'll scale in, otherwise ${snap.deepSupportStr} is next.`,
        `Personally waiting for a clean break over ${snap.resistanceStr}. Middle of the range is too noisy right now.`,
        `RSI is around ${snap.rsi} so a small pullback to ${snap.supportStr} wouldn't surprise me before continuation.`,
      ];
      text = opts[Math.floor(seededRand(seed + 17) * opts.length)];
    } else if (parent.sentiment === 'bullish') {
      const opts = [
        `Agreed, ${snap.supportStr} held nicely. Keeping my stop right around ${snap.stopLongStr} just in case.`,
        `Good call, though I want to see volume expand over ${snap.resistanceStr} before adding more.`,
        `Same view here — ${snap.tpLongStr} looks realistic if momentum holds through the session.`,
      ];
      text = opts[Math.floor(seededRand(seed + 17) * opts.length)];
    } else if (parent.sentiment === 'bearish') {
      const opts = [
        `Fair point, ${snap.resistanceStr} has been tough to clear. Watching ${snap.supportStr} to see if buyers step back in.`,
        `I'm actually leaning the other way if ${snap.supportStr} holds, risk/reward for longs is getting tempting.`,
        `Trimmed half my spot bag too around ${snap.priceStr}, better safe than sorry.`,
      ];
      text = opts[Math.floor(seededRand(seed + 17) * opts.length)];
    } else {
      const opts = [
        `Yep, patience pays in a range like this. Alerts set on both sides.`,
        `Watching the exact same ${snap.supportStr} - ${snap.resistanceStr} box.`,
      ];
      text = opts[Math.floor(seededRand(seed + 17) * opts.length)];
    }
  } else {
    if (parent.kind === 'question') {
      const opts = [
        `Ben şahsen ${snap.supportStr} desteğini takip ediyorum, üstünde tutunursa kademeli girilir. Kırılırsa ${snap.deepSupportStr} beklenir.`,
        `Şu an tam karar yerindeyiz, ${snap.resistanceStr} üstü kapanış görmeden acele etmemek daha güvenli bence.`,
        `RSI ${snap.rsi} civarında, ufak bir geri çekilme gelirse ${snap.supportStr} bandı güzel maliyet yeri olur.`,
      ];
      text = opts[Math.floor(seededRand(seed + 17) * opts.length)];
    } else if (parent.sentiment === 'bullish') {
      const opts = [
        `Katılıyorum, ${snap.supportStr} çok sağlam çalıştı. Ben de stopu ${snap.stopLongStr} civarına koyup bekliyorum.`,
        `Güzel tespit ama ${snap.resistanceStr} hacimli geçilmeden tam pozisyon açmak biraz erken olabilir.`,
        `Aynen ben de o seviyeye alarm kurdum, bakalım kapanış ${snap.tpLongStr} yolunu açacak mı.`,
        `Hacim biraz daha artarsa hedef rahat gelir gibi görünüyor.`,
      ];
      text = opts[Math.floor(seededRand(seed + 17) * opts.length)];
    } else if (parent.sentiment === 'bearish') {
      const opts = [
        `Haklı olabilirsin, ${snap.resistanceStr} tarafında gerçekten satıcı var. Yine de ${snap.supportStr} tepkisini görmek lazım.`,
        `Ben biraz farklı düşünüyorum, ${snap.supportStr} kırılmadığı sürece düzeltme olarak kalır bence.`,
        `Ben de ${snap.priceStr} civarında kârın bir kısmını realize ettim, nakitte beklemek rahatlatıyor.`,
      ];
      text = opts[Math.floor(seededRand(seed + 17) * opts.length)];
    } else {
      const opts = [
        `Kesinlikle, sıkışma bitmeden işlem açmak sadece komisyon ödetiyor.`,
        `Aynı ${snap.supportStr} - ${snap.resistanceStr} bandını izliyorum, kırılım yönü belli etsin kendini.`,
      ];
      text = opts[Math.floor(seededRand(seed + 17) * opts.length)];
    }
  }

  return {
    id: `rep-${Date.now()}-${Math.floor(seededRand(seed + 41) * 1e6)}`,
    authorHandle: persona.handle,
    authorTag: lang === 'en' ? persona.tagEn : persona.tagTr,
    avatarBg: persona.color,
    avatarInitials: getHandleInitials(persona.handle),
    text,
    timestampMs: Date.now(),
    likes: Math.floor(seededRand(seed + 23) * 5),
  };
}

export function createLivePairComment(
  snap: MarketTechSnapshot,
  lang: 'tr' | 'en',
  seed: number,
  avoidHandles: Set<string>,
  timestampMs: number,
  forceKind?: CommentKind
): PairComment {
  const kindRoll = seededRand(seed + 2);
  const kind: CommentKind =
    forceKind ?? (kindRoll < 0.36 ? 'analysis' : kindRoll < 0.86 ? 'quick' : 'question');
  const sentiment =
    kind === 'question' ? 'neutral' : pickSentimentForMarket(snap, seed + 1);

  const preferredStyle: TraderPersona['style'] | undefined =
    kind === 'analysis' ? 'technical' : kind === 'question' ? 'casual' : undefined;
  const persona = pickPersona(snap.category, lang, seed + 4, avoidHandles, preferredStyle);

  const built =
    lang === 'en'
      ? buildCommentTextEn(snap, sentiment, kind, seed)
      : buildCommentTextTr(snap, sentiment, kind, seed);

  const ageMins = Math.max(0, (Date.now() - timestampMs) / 60_000);
  const baseLikes =
    kind === 'analysis'
      ? Math.floor(2 + seededRand(seed + 29) * Math.min(28, 5 + ageMins * 0.7))
      : Math.floor(seededRand(seed + 31) * Math.min(14, 2 + ageMins * 0.35));
  const baseDislikes =
    seededRand(seed + 37) > 0.62 ? Math.floor(seededRand(seed + 39) * Math.max(1, baseLikes * 0.25)) : 0;

  return {
    id: `cm-${snap.symbol}-${timestampMs}-${Math.floor(seededRand(seed + 53) * 1e6)}`,
    symbol: snap.symbol,
    authorHandle: persona.handle,
    authorTag: lang === 'en' ? persona.tagEn : persona.tagTr,
    avatarBg: persona.color,
    avatarInitials: getHandleInitials(persona.handle),
    sentiment,
    kind,
    text: built.text,
    timestampMs,
    priceAtPostStr: snap.priceStr,
    changeAtPostPct: snap.change24h,
    likes: baseLikes,
    dislikes: baseDislikes,
    levels: built.levels,
    replies: [],
  };
}

export function generateInitialPairComments(
  snap: MarketTechSnapshot,
  lang: 'tr' | 'en'
): PairComment[] {
  const baseSeed = hashSymbolSeed(`${snap.symbol}-${lang}`);
  const now = Date.now();
  const usedHandles = new Set<string>();
  const comments: PairComment[] = [];

  // Stagger 9 natural comments from ~1 min ago back to ~52 min ago
  const offsetsMin = [1.2, 3.8, 7.5, 12.4, 18.2, 24.6, 33.1, 41.8, 52.5];
  const forcedKinds: (CommentKind | undefined)[] = [
    'quick',
    'analysis',
    'quick',
    'question',
    'analysis',
    'quick',
    'analysis',
    'quick',
    'quick',
  ];

  for (let i = 0; i < offsetsMin.length; i++) {
    const ts = now - Math.round(offsetsMin[i] * 60_000);
    const seed = baseSeed + i * 97 + 13;
    const cm = createLivePairComment(snap, lang, seed, usedHandles, ts, forcedKinds[i]);
    usedHandles.add(cm.authorHandle);

    // Attach 1-2 natural replies to select analyses and questions
    if (i === 1 || i === 3 || i === 4) {
      const rep1 = buildNaturalReply(cm, snap, lang, seed + 501);
      rep1.timestampMs = Math.min(now - 25_000, ts + Math.round((1.5 + seededRand(seed + 71) * 4) * 60_000));
      cm.replies.push(rep1);
      usedHandles.add(rep1.authorHandle);

      if (i === 3) {
        const rep2 = buildNaturalReply(cm, snap, lang, seed + 809);
        rep2.timestampMs = Math.min(now - 10_000, rep1.timestampMs + 95_000);
        cm.replies.push(rep2);
        usedHandles.add(rep2.authorHandle);
      }
    }

    comments.push(cm);
  }

  return comments.sort((a, b) => b.timestampMs - a.timestampMs);
}

export function formatRelativeTime(timestampMs: number, nowMs: number, lang: 'tr' | 'en'): string {
  const diffSec = Math.max(0, Math.floor((nowMs - timestampMs) / 1000));
  if (diffSec < 45) return lang === 'en' ? 'just now' : 'şimdi';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return lang === 'en' ? `${diffMin}m ago` : `${diffMin} dk önce`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return lang === 'en' ? `${diffHr}h ago` : `${diffHr} sa önce`;
  const diffDay = Math.floor(diffHr / 24);
  return lang === 'en' ? `${diffDay}d ago` : `${diffDay} gün önce`;
}
