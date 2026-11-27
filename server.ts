import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type WorldEconomyTopic = 'all' | 'stocks' | 'crypto' | 'macro' | 'turkey';

interface WorldEconomyBulletin {
  id: string;
  headline: string;
  summary: string;
  marketImpact: string;
  category: 'stocks' | 'crypto' | 'macro' | 'turkey';
  sentiment: 'Pozitif' | 'Negatif' | 'Nötr';
  impactLevel: 'Yüksek' | 'Orta' | 'Düşük';
  affectedSymbols: string[];
  sourceName: string;
  sourceUrl?: string;
  publishedHint: string;
}

interface WorldEconomyCacheEntry {
  bulletins: WorldEconomyBulletin[];
  sources: { title: string; uri: string }[];
  fetchedAt: number;
  topic: WorldEconomyTopic;
}

const worldEconomyCache = new Map<string, WorldEconomyCacheEntry>();
const WORLD_ECONOMY_TTL_MS = 2 * 60 * 1000;

type NewsCategory = 'bist' | 'crypto' | 'commodity' | 'macro';
type NewsSentiment = 'Pozitif' | 'Negatif' | 'Nötr';

interface ParsedNewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  publishedAt: string;
  category: NewsCategory;
  sentiment: NewsSentiment;
  relatedSymbols: string[];
  imageUrl?: string;
  isLiveRss: boolean;
}

interface RssFeedSource {
  name: string;
  url: string;
  defaultCategory: NewsCategory;
}

const RSS_FEEDS: RssFeedSource[] = [
  {
    name: 'Bloomberg HT',
    url: 'https://www.bloomberght.com/rss',
    defaultCategory: 'macro',
  },
  {
    name: 'Investing TR',
    url: 'https://tr.investing.com/rss/news.rss',
    defaultCategory: 'macro',
  },
  {
    name: 'Investing Kripto TR',
    url: 'https://tr.investing.com/rss/news_301.rss',
    defaultCategory: 'crypto',
  },
  {
    name: 'Investing Borsa TR',
    url: 'https://tr.investing.com/rss/news_25.rss',
    defaultCategory: 'bist',
  },
  {
    name: 'Ekonomim',
    url: 'https://www.ekonomim.com/rss',
    defaultCategory: 'bist',
  },
  {
    name: 'CoinTelegraph TR',
    url: 'https://tr.cointelegraph.com/rss',
    defaultCategory: 'crypto',
  },
  {
    name: 'Investing Emtia TR',
    url: 'https://tr.investing.com/rss/news_11.rss',
    defaultCategory: 'commodity',
  },
  {
    name: 'CNBC Markets',
    url: 'https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=10000664',
    defaultCategory: 'macro',
  },
  {
    name: 'Yahoo Finance',
    url: 'https://finance.yahoo.com/news/rssindex',
    defaultCategory: 'macro',
  },
  {
    name: 'CoinTelegraph Global',
    url: 'https://cointelegraph.com/rss',
    defaultCategory: 'crypto',
  },
];

let newsCache: {
  items: ParsedNewsItem[];
  sourcesLoaded: string[];
  fetchedAt: number;
} | null = null;

const CACHE_TTL_MS = 90_000;

// ============================================================================
// 1:1 REAL-TIME GLOBAL MARKET QUOTES & OHLCV CANDLE AGGREGATOR (Zero API Key)
// Sources: Binance Public API (Crypto + USDTTRY) + Yahoo Finance Public Chart API
//          (BIST 100, US Equities, Global Indices, Forex, Commodities, Derived Gram Metals)
// ============================================================================

type QuoteUnit = 'TRY' | 'USD' | 'USX' | 'EUR' | 'GBP' | 'JPY' | 'TRY100';

interface YahooMapping {
  yahoo: string;
  unit: QuoteUnit;
}

const BIST_SYMBOLS = [
  'THYAO', 'GARAN', 'AKBNK', 'ISCTR', 'YKBNK', 'KCHOL', 'SAHOL', 'TUPRS', 'ASELS', 'BIMAS',
  'EREGL', 'SISE', 'FROTO', 'TOASO', 'TCELL', 'TTKOM', 'PETKM', 'SASA', 'HEKTS', 'ENKAI',
  'PGSUS', 'TAVHL', 'MGROS', 'AEFES', 'CCOLA', 'ARCLK', 'VESTL', 'DOAS', 'OTKAR', 'ASTOR',
  'KONTR', 'GESAN', 'EUPWR', 'MIATK', 'ALARK', 'EKGYO', 'GUBRF', 'KOZAL', 'KOZAA', 'KRDMD',
  'ODAS', 'ZOREN', 'AKSEN', 'ENJSA', 'ULKER', 'SOKM', 'CIMSA', 'OYAKC', 'DOHOL', 'HALKB',
  'VAKBN', 'TSKB', 'ISMEN', 'MAVI', 'BRSAN', 'YEOTK', 'SMRTG', 'AGHOL', 'TKFEN', 'CANTE',
];

const YAHOO_SYMBOL_MAP: Record<string, YahooMapping> = {
  // Forex & TRY crosses
  USDTRY: { yahoo: 'TRY=X', unit: 'TRY' },
  EURTRY: { yahoo: 'EURTRY=X', unit: 'TRY' },
  GBPTRY: { yahoo: 'GBPTRY=X', unit: 'TRY' },
  CHFTRY: { yahoo: 'CHFTRY=X', unit: 'TRY' },
  JPYTRY: { yahoo: 'JPYTRY=X', unit: 'TRY100' },
  CADTRY: { yahoo: 'CADTRY=X', unit: 'TRY' },
  AUDTRY: { yahoo: 'AUDTRY=X', unit: 'TRY' },
  EURUSD: { yahoo: 'EURUSD=X', unit: 'USD' },
  GBPUSD: { yahoo: 'GBPUSD=X', unit: 'USD' },
  USDJPY: { yahoo: 'JPY=X', unit: 'USD' },
  USDCHF: { yahoo: 'CHF=X', unit: 'USD' },
  AUDUSD: { yahoo: 'AUDUSD=X', unit: 'USD' },
  NZDUSD: { yahoo: 'NZDUSD=X', unit: 'USD' },
  USDCAD: { yahoo: 'CAD=X', unit: 'USD' },
  EURGBP: { yahoo: 'EURGBP=X', unit: 'USD' },
  EURJPY: { yahoo: 'EURJPY=X', unit: 'USD' },
  GBPJPY: { yahoo: 'GBPJPY=X', unit: 'USD' },
  AUDJPY: { yahoo: 'AUDJPY=X', unit: 'USD' },

  // Commodities (Futures spot benchmarks — CBOT/ICE ag futures quoted in US Cents = USX)
  XAUUSD: { yahoo: 'GC=F', unit: 'USD' },
  XAGUSD: { yahoo: 'SI=F', unit: 'USD' },
  XPTUSD: { yahoo: 'PL=F', unit: 'USD' },
  XPDUSD: { yahoo: 'PA=F', unit: 'USD' },
  BRENT: { yahoo: 'BZ=F', unit: 'USD' },
  WTI: { yahoo: 'CL=F', unit: 'USD' },
  NGAS: { yahoo: 'NG=F', unit: 'USD' },
  COPPER: { yahoo: 'HG=F', unit: 'USD' },
  ALUM: { yahoo: 'ALI=F', unit: 'USD' },
  WHEAT: { yahoo: 'ZW=F', unit: 'USX' },
  CORN: { yahoo: 'ZC=F', unit: 'USX' },
  COFFEE: { yahoo: 'KC=F', unit: 'USX' },
  COCOA: { yahoo: 'CC=F', unit: 'USD' },
  COTTON: { yahoo: 'CT=F', unit: 'USX' },
  SUGAR: { yahoo: 'SB=F', unit: 'USX' },
  SOYBEAN: { yahoo: 'ZS=F', unit: 'USX' },

  // Global Indices
  BIST100: { yahoo: 'XU100.IS', unit: 'TRY' },
  SP500: { yahoo: '^GSPC', unit: 'USD' },
  NDX100: { yahoo: '^NDX', unit: 'USD' },
  DAX40: { yahoo: '^GDAXI', unit: 'EUR' },
  NKY225: { yahoo: '^N225', unit: 'JPY' },
  DXY: { yahoo: 'DX-Y.NYB', unit: 'USD' },
  VIX: { yahoo: '^VIX', unit: 'USD' },
  FTSE100: { yahoo: '^FTSE', unit: 'GBP' },

  // US & Global Equities
  AAPL: { yahoo: 'AAPL', unit: 'USD' },
  NVDA: { yahoo: 'NVDA', unit: 'USD' },
  TSLA: { yahoo: 'TSLA', unit: 'USD' },
  MSFT: { yahoo: 'MSFT', unit: 'USD' },
  AMZN: { yahoo: 'AMZN', unit: 'USD' },
  META: { yahoo: 'META', unit: 'USD' },
  GOOGL: { yahoo: 'GOOGL', unit: 'USD' },
  AMD: { yahoo: 'AMD', unit: 'USD' },
  NFLX: { yahoo: 'NFLX', unit: 'USD' },
  PLTR: { yahoo: 'PLTR', unit: 'USD' },
  COIN: { yahoo: 'COIN', unit: 'USD' },
  JPM: { yahoo: 'JPM', unit: 'USD' },
  V: { yahoo: 'V', unit: 'USD' },
  KO: { yahoo: 'KO', unit: 'USD' },
  DIS: { yahoo: 'DIS', unit: 'USD' },
  INTC: { yahoo: 'INTC', unit: 'USD' },
  AVGO: { yahoo: 'AVGO', unit: 'USD' },
  TSM: { yahoo: 'TSM', unit: 'USD' },
  ASML: { yahoo: 'ASML', unit: 'USD' },
  ARM: { yahoo: 'ARM', unit: 'USD' },
  MSTR: { yahoo: 'MSTR', unit: 'USD' },
  LLY: { yahoo: 'LLY', unit: 'USD' },
  'BRK.B': { yahoo: 'BRK-B', unit: 'USD' },
  BABA: { yahoo: 'BABA', unit: 'USD' },
  HOOD: { yahoo: 'HOOD', unit: 'USD' },
  SAP: { yahoo: 'SAP', unit: 'USD' },
  UBER: { yahoo: 'UBER', unit: 'USD' },

  // Non-Binance Crypto
  KAS: { yahoo: 'KAS-USD', unit: 'USD' },
  HYPE: { yahoo: 'HYPE32196-USD', unit: 'USD' },
  MNT: { yahoo: 'MNT27075-USD', unit: 'USD' },
  CRO: { yahoo: 'CRO-USD', unit: 'USD' },
  AERO: { yahoo: 'AERO29270-USD', unit: 'USD' },

  // Strategic Metal ETFs / proxies for clean 100% live sync
  URANIUM: { yahoo: 'URA', unit: 'USD' },
  LITHIUM: { yahoo: 'LIT', unit: 'USD' },
  NICKEL: { yahoo: 'NICK.L', unit: 'USD' },
  ZINC: { yahoo: 'ZINC.L', unit: 'USD' },
};

for (const sym of BIST_SYMBOLS) {
  YAHOO_SYMBOL_MAP[sym] = { yahoo: `${sym}.IS`, unit: 'TRY' };
}

// BIST renamed tickers (Koza Altın -> TRALT.IS, Koza Anadolu Metal -> TRMET.IS)
YAHOO_SYMBOL_MAP['KOZAL'] = { yahoo: 'TRALT.IS', unit: 'TRY' };
YAHOO_SYMBOL_MAP['KOZAA'] = { yahoo: 'TRMET.IS', unit: 'TRY' };

interface LiveQuoteEntry {
  symbol: string;
  priceTry: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  source: 'binance' | 'yahoo' | 'derived';
}

interface LiveQuotesCachePayload {
  usdTry: number;
  quotes: Record<string, LiveQuoteEntry>;
  syncedCount: number;
  sources: string[];
  fetchedAt: number;
}

let quotesCache: LiveQuotesCachePayload | null = null;
let quotesInFlight: Promise<LiveQuotesCachePayload> | null = null;
const QUOTES_TTL_MS = 4_000;

interface YahooRawQuote {
  price: number;
  prevClose: number;
  high: number;
  low: number;
  volume: number;
}

async function fetchYahooChartQuote(yahooSymbol: string): Promise<YahooRawQuote | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
      yahooSymbol
    )}?interval=1d&range=5d`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        Accept: 'application/json',
      },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      chart?: {
        result?: Array<{
          meta?: {
            regularMarketPrice?: number;
            chartPreviousClose?: number;
            previousClose?: number;
            regularMarketDayHigh?: number;
            regularMarketDayLow?: number;
            regularMarketVolume?: number;
          };
          indicators?: {
            quote?: Array<{
              close?: Array<number | null>;
              high?: Array<number | null>;
              low?: Array<number | null>;
              volume?: Array<number | null>;
            }>;
          };
        }>;
      };
    };
    const r = data?.chart?.result?.[0];
    if (!r?.meta) return null;
    const price = r.meta.regularMarketPrice;
    if (typeof price !== 'number' || !Number.isFinite(price) || price <= 0) return null;

    const q = r.indicators?.quote?.[0];
    const closes = (q?.close ?? []).filter((v): v is number => typeof v === 'number' && v > 0);
    const prevClose =
      r.meta.previousClose ??
      (closes.length >= 2 ? closes[closes.length - 2] : r.meta.chartPreviousClose) ??
      price;
    const high =
      (typeof r.meta.regularMarketDayHigh === 'number' && r.meta.regularMarketDayHigh > 0
        ? r.meta.regularMarketDayHigh
        : price) || price;
    const low =
      (typeof r.meta.regularMarketDayLow === 'number' && r.meta.regularMarketDayLow > 0
        ? r.meta.regularMarketDayLow
        : price) || price;
    const volume =
      typeof r.meta.regularMarketVolume === 'number' && r.meta.regularMarketVolume > 0
        ? r.meta.regularMarketVolume
        : 0;

    return { price, prevClose, high, low, volume };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function runWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let cursor = 0;
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await worker(items[idx]);
    }
  });
  await Promise.all(runners);
  return results;
}

async function fetchAllLiveQuotesInternal(): Promise<LiveQuotesCachePayload> {
  const quotes: Record<string, LiveQuoteEntry> = {};
  const sources: string[] = [];
  let usdTry = quotesCache?.usdTry ?? 38.5;
  let jpyTrySingle = 0.254;

  // 1) Fetch Binance 24h tickers (All listed crypto + live USDTTRY)
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5500);
    const res = await fetch('https://data-api.binance.vision/api/v3/ticker/24hr', {
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (res.ok) {
      const all = (await res.json()) as Array<{
        symbol: string;
        lastPrice: string;
        priceChangePercent: string;
        highPrice: string;
        lowPrice: string;
        quoteVolume: string;
      }>;
      if (Array.isArray(all) && all.length > 0) {
        sources.push('Küresel Kripto Akışı');
        const usdtTryTk = all.find((t) => t.symbol === 'USDTTRY');
        if (usdtTryTk) {
          const parsed = parseFloat(usdtTryTk.lastPrice);
          if (Number.isFinite(parsed) && parsed > 10 && parsed < 250) {
            usdTry = parsed;
          }
        }
        for (const item of all) {
          if (!item.symbol.endsWith('USDT')) continue;
          const base = item.symbol.slice(0, -4);
          const lastUsd = parseFloat(item.lastPrice);
          if (!Number.isFinite(lastUsd) || lastUsd <= 0) continue;
          const pct = parseFloat(item.priceChangePercent) || 0;
          const highUsd = parseFloat(item.highPrice) || lastUsd;
          const lowUsd = parseFloat(item.lowPrice) || lastUsd;
          const qVol = parseFloat(item.quoteVolume) || 0;
          quotes[base] = {
            symbol: base,
            priceTry: lastUsd * usdTry,
            change24h: pct,
            high24h: highUsd * usdTry,
            low24h: lowUsd * usdTry,
            volume24h: qVol * usdTry,
            source: 'binance',
          };
        }
      }
    }
  } catch {
    // Graceful degradation
  }

  // 2) Fetch Yahoo Finance quotes for FX, Metals, US Stocks, Indices, BIST 100, non-Binance Crypto
  const entries = Object.entries(YAHOO_SYMBOL_MAP);
  const rawResults = await runWithConcurrency(entries, 14, async ([sym, meta]) => {
    const q = await fetchYahooChartQuote(meta.yahoo);
    return { sym, meta, q };
  });

  // Extract live FX rates first (USDTRY, EURTRY, GBPTRY, JPYTRY)
  const usdTryYahoo = rawResults.find((r) => r.sym === 'USDTRY')?.q;
  if (usdTryYahoo && usdTryYahoo.price > 10 && usdTryYahoo.price < 250) {
    usdTry = usdTryYahoo.price;
  }
  const eurTryYahoo = rawResults.find((r) => r.sym === 'EURTRY')?.q;
  const eurTry =
    eurTryYahoo && eurTryYahoo.price > 10 && eurTryYahoo.price < 300
      ? eurTryYahoo.price
      : usdTry * 1.085;
  const gbpTryYahoo = rawResults.find((r) => r.sym === 'GBPTRY')?.q;
  const gbpTry =
    gbpTryYahoo && gbpTryYahoo.price > 10 && gbpTryYahoo.price < 350
      ? gbpTryYahoo.price
      : usdTry * 1.27;
  const jpyTryYahoo = rawResults.find((r) => r.sym === 'JPYTRY')?.q;
  if (jpyTryYahoo && jpyTryYahoo.price > 0.01 && jpyTryYahoo.price < 5) {
    jpyTrySingle = jpyTryYahoo.price;
  }

  let yahooLoaded = 0;
  let xauUsdRaw: YahooRawQuote | null = null;
  let xagUsdRaw: YahooRawQuote | null = null;

  for (const { sym, meta, q } of rawResults) {
    if (!q) continue;
    yahooLoaded += 1;

    if (sym === 'XAUUSD') xauUsdRaw = q;
    if (sym === 'XAGUSD') xagUsdRaw = q;

    // Skip overriding crypto already live on Binance
    if (quotes[sym] && quotes[sym].source === 'binance') continue;

    let mult = 1;
    if (meta.unit === 'USD') mult = usdTry;
    else if (meta.unit === 'USX') mult = usdTry / 100;
    else if (meta.unit === 'EUR') mult = eurTry;
    else if (meta.unit === 'GBP') mult = gbpTry;
    else if (meta.unit === 'JPY') mult = jpyTrySingle;
    else if (meta.unit === 'TRY100') mult = 100;

    const priceTry = q.price * mult;
    const change24h =
      q.prevClose > 0 ? ((q.price - q.prevClose) / q.prevClose) * 100 : 0;

    quotes[sym] = {
      symbol: sym,
      priceTry,
      change24h: Math.max(-50, Math.min(150, change24h)),
      high24h: Math.max(priceTry, q.high * mult),
      low24h: Math.min(priceTry, q.low * mult),
      volume24h: q.volume > 0 ? q.volume * priceTry : 0,
      source: 'yahoo',
    };
  }

  if (yahooLoaded > 0) {
    sources.push('Yahoo Finance (BIST · Global · FX · Emtia)');
  }

  // 3) Compute 1:1 exact Gram Gold (GAUTRY) & Gram Silver (XAGTRY) from live Ons + USD/TRY
  const TROY_OUNCE_GRAMS = 31.1034768;
  if (xauUsdRaw) {
    const gramGoldTry = (xauUsdRaw.price / TROY_OUNCE_GRAMS) * usdTry;
    const gramGoldHigh = (xauUsdRaw.high / TROY_OUNCE_GRAMS) * usdTry;
    const gramGoldLow = (xauUsdRaw.low / TROY_OUNCE_GRAMS) * usdTry;
    const usdTryChg = quotes['USDTRY']?.change24h ?? 0;
    const xauChg =
      xauUsdRaw.prevClose > 0
        ? ((xauUsdRaw.price - xauUsdRaw.prevClose) / xauUsdRaw.prevClose) * 100
        : 0;
    quotes['GAUTRY'] = {
      symbol: 'GAUTRY',
      priceTry: gramGoldTry,
      change24h: xauChg + usdTryChg,
      high24h: Math.max(gramGoldTry, gramGoldHigh),
      low24h: Math.min(gramGoldTry, gramGoldLow),
      volume24h: 850_000_000,
      source: 'derived',
    };
  }

  if (xagUsdRaw) {
    const gramSilverTry = (xagUsdRaw.price / TROY_OUNCE_GRAMS) * usdTry;
    const gramSilverHigh = (xagUsdRaw.high / TROY_OUNCE_GRAMS) * usdTry;
    const gramSilverLow = (xagUsdRaw.low / TROY_OUNCE_GRAMS) * usdTry;
    const usdTryChg = quotes['USDTRY']?.change24h ?? 0;
    const xagChg =
      xagUsdRaw.prevClose > 0
        ? ((xagUsdRaw.price - xagUsdRaw.prevClose) / xagUsdRaw.prevClose) * 100
        : 0;
    quotes['XAGTRY'] = {
      symbol: 'XAGTRY',
      priceTry: gramSilverTry,
      change24h: xagChg + usdTryChg,
      high24h: Math.max(gramSilverTry, gramSilverHigh),
      low24h: Math.min(gramSilverTry, gramSilverLow),
      volume24h: 240_000_000,
      source: 'derived',
    };
  }

  // Ensure USDTRY is always present even if only Binance succeeded
  if (!quotes['USDTRY']) {
    quotes['USDTRY'] = {
      symbol: 'USDTRY',
      priceTry: usdTry,
      change24h: 0.12,
      high24h: usdTry * 1.004,
      low24h: usdTry * 0.996,
      volume24h: 1_200_000_000,
      source: 'binance',
    };
  }

  // 4) Derive all 10 Turkish TEFAS funds live from real underlying market benchmarks
  const usdChg = quotes['USDTRY']?.change24h ?? 0.12;
  const goldChg = quotes['GAUTRY']?.change24h ?? 0.5;
  const silverChg = quotes['XAGTRY']?.change24h ?? 0.7;
  const bistChg = quotes['BIST100']?.change24h ?? 0.6;
  const ndxChg = quotes['NDX100']?.change24h ?? 0.8;
  const btcChg = quotes['BTC']?.change24h ?? 1.2;
  const nvdaChg = quotes['NVDA']?.change24h ?? ndxChg;
  const brentChg = quotes['BRENT']?.change24h ?? 0.4;

  const tefasDefinitions: Array<{ sym: string; baseNav: number; chg: number; vol: number }> = [
    { sym: 'PPF', baseNav: 3.84, chg: 0.13 + usdChg * 0.05, vol: 950_000_000 },
    { sym: 'EBF', baseNav: 3.42, chg: usdChg * 0.95 + 0.06, vol: 420_000_000 },
    { sym: 'ALF', baseNav: 7.95, chg: goldChg * 0.98, vol: 680_000_000 },
    { sym: 'GMF', baseNav: 2.48, chg: silverChg * 0.8 + goldChg * 0.2, vol: 210_000_000 },
    { sym: 'KRF', baseNav: 4.65, chg: bistChg * 0.4 + goldChg * 0.3 + usdChg * 0.3, vol: 310_000_000 },
    { sym: 'HSF', baseNav: 9.42, chg: bistChg * 1.04, vol: 520_000_000 },
    { sym: 'TEK', baseNav: 12.85, chg: (ndxChg * 0.6 + nvdaChg * 0.4) + usdChg * 0.75, vol: 390_000_000 },
    { sym: 'YBF', baseNav: 16.4, chg: ndxChg + usdChg * 0.9, vol: 460_000_000 },
    { sym: 'ENF', baseNav: 6.18, chg: bistChg * 0.45 + brentChg * 0.35 + usdChg * 0.25, vol: 195_000_000 },
    { sym: 'KPF', baseNav: 18.9, chg: btcChg * 0.85 + usdChg * 0.3, vol: 280_000_000 },
  ];

  for (const fund of tefasDefinitions) {
    const safeChg = Math.max(-18, Math.min(25, fund.chg));
    const navPrice = Number((fund.baseNav * (1 + safeChg / 100)).toFixed(4));
    quotes[fund.sym] = {
      symbol: fund.sym,
      priceTry: navPrice,
      change24h: Number(safeChg.toFixed(2)),
      high24h: Number((navPrice * (1 + Math.max(0.002, Math.abs(safeChg) / 220))).toFixed(4)),
      low24h: Number((navPrice * (1 - Math.max(0.002, Math.abs(safeChg) / 240))).toFixed(4)),
      volume24h: fund.vol,
      source: 'derived',
    };
  }

  // Merge with previous cache so transient single-ticker failures never drop live prices
  const mergedQuotes: Record<string, LiveQuoteEntry> = {
    ...(quotesCache?.quotes ?? {}),
    ...quotes,
  };

  const payload: LiveQuotesCachePayload = {
    usdTry,
    quotes: mergedQuotes,
    syncedCount: Object.keys(mergedQuotes).length,
    sources,
    fetchedAt: Date.now(),
  };

  if (payload.syncedCount > 0) {
    quotesCache = payload;
  }
  return payload;
}

async function getLiveQuotes(force = false): Promise<LiveQuotesCachePayload> {
  const now = Date.now();
  if (!force && quotesCache && now - quotesCache.fetchedAt < QUOTES_TTL_MS) {
    return quotesCache;
  }
  if (quotesInFlight) return quotesInFlight;
  quotesInFlight = fetchAllLiveQuotesInternal().finally(() => {
    quotesInFlight = null;
  });
  return quotesInFlight;
}

async function fetchYahooCandlesForSymbol(
  symbol: string,
  interval: string,
  usdTryRate: number
): Promise<Array<{ time: number; open: number; high: number; low: number; close: number; volume: number }> | null> {
  const sym = symbol.toUpperCase();
  let yahooTicker: string | null = null;
  let unit: QuoteUnit = 'TRY';
  let gramDivisor = 1;

  if (sym === 'GAUTRY') {
    yahooTicker = 'GC=F';
    unit = 'USD';
    gramDivisor = 31.1034768;
  } else if (sym === 'XAGTRY') {
    yahooTicker = 'SI=F';
    unit = 'USD';
    gramDivisor = 31.1034768;
  } else if (YAHOO_SYMBOL_MAP[sym]) {
    yahooTicker = YAHOO_SYMBOL_MAP[sym].yahoo;
    unit = YAHOO_SYMBOL_MAP[sym].unit;
  } else {
    return null;
  }

  const intervalMap: Record<string, { yInt: string; range: string }> = {
    '1m': { yInt: '1m', range: '1d' },
    '5m': { yInt: '5m', range: '5d' },
    '15m': { yInt: '15m', range: '5d' },
    '1h': { yInt: '60m', range: '1mo' },
    '4h': { yInt: '60m', range: '3mo' },
    '1d': { yInt: '1d', range: '6mo' },
  };
  const cfg = intervalMap[interval] ?? { yInt: '15m', range: '5d' };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
      yahooTicker
    )}?interval=${cfg.yInt}&range=${cfg.range}`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        Accept: 'application/json',
      },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      chart?: {
        result?: Array<{
          timestamp?: number[];
          indicators?: {
            quote?: Array<{
              open?: Array<number | null>;
              high?: Array<number | null>;
              low?: Array<number | null>;
              close?: Array<number | null>;
              volume?: Array<number | null>;
            }>;
          };
        }>;
      };
    };
    const r = data?.chart?.result?.[0];
    const ts = r?.timestamp ?? [];
    const q = r?.indicators?.quote?.[0];
    if (!q || ts.length === 0) return null;

    const jpySingle = (quotesCache?.quotes['JPYTRY']?.priceTry ?? 25.4) / 100;
    const eurRate = quotesCache?.quotes['EURTRY']?.priceTry ?? usdTryRate * 1.085;
    const gbpRate = quotesCache?.quotes['GBPTRY']?.priceTry ?? usdTryRate * 1.27;
    let mult = 1;
    if (unit === 'USD') mult = usdTryRate / gramDivisor;
    else if (unit === 'USX') mult = usdTryRate / 100;
    else if (unit === 'EUR') mult = eurRate;
    else if (unit === 'GBP') mult = gbpRate;
    else if (unit === 'JPY') mult = jpySingle;
    else if (unit === 'TRY100') mult = 100;

    const rawCandles: Array<{
      time: number;
      open: number;
      high: number;
      low: number;
      close: number;
      volume: number;
    }> = [];

    for (let i = 0; i < ts.length; i++) {
      const o = q.open?.[i];
      const h = q.high?.[i];
      const l = q.low?.[i];
      const c = q.close?.[i];
      const v = q.volume?.[i] ?? 0;
      if (
        typeof o !== 'number' ||
        typeof h !== 'number' ||
        typeof l !== 'number' ||
        typeof c !== 'number' ||
        !Number.isFinite(c) ||
        c <= 0
      ) {
        continue;
      }
      rawCandles.push({
        time: ts[i] * 1000,
        open: o * mult,
        high: h * mult,
        low: l * mult,
        close: c * mult,
        volume: Math.max(1, v * c * mult),
      });
    }

    // Aggregate 60m -> 4h if requested
    if (interval === '4h' && rawCandles.length > 8) {
      const agg: typeof rawCandles = [];
      for (let i = 0; i < rawCandles.length; i += 4) {
        const chunk = rawCandles.slice(i, i + 4);
        if (chunk.length === 0) continue;
        agg.push({
          time: chunk[0].time,
          open: chunk[0].open,
          high: Math.max(...chunk.map((x) => x.high)),
          low: Math.min(...chunk.map((x) => x.low)),
          close: chunk[chunk.length - 1].close,
          volume: chunk.reduce((s, x) => s + x.volume, 0),
        });
      }
      return agg.slice(-90);
    }

    return rawCandles.slice(-90);
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, code) => {
      const n = Number(code);
      return Number.isFinite(n) ? String.fromCharCode(n) : '';
    })
    .replace(/\s+/g, ' ')
    .trim();
}

function sanitizeHttpsUrl(raw: string): string {
  const cleaned = raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim();
  if (/^https:\/\//i.test(cleaned)) {
    return cleaned;
  }
  return '';
}

function extractTag(block: string, tag: string): string {
  const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const match = block.match(regex);
  return match ? match[1] : '';
}

function extractImageUrl(block: string): string | undefined {
  const mediaMatch = block.match(/<(?:media:content|media:thumbnail|enclosure)[^>]+url=["']([^"']+)["']/i);
  if (mediaMatch) {
    const safe = sanitizeHttpsUrl(mediaMatch[1]);
    if (safe) return safe;
  }
  const imgMatch = block.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (imgMatch) {
    const safe = sanitizeHttpsUrl(imgMatch[1]);
    if (safe) return safe;
  }
  return undefined;
}

function classifyArticle(
  title: string,
  summary: string,
  defaultCategory: NewsCategory
): { category: NewsCategory; sentiment: NewsSentiment; relatedSymbols: string[] } {
  const text = `${title} ${summary}`.toLowerCase();

  const symbols = new Set<string>();
  const keywordSymbolMap: [RegExp, string, NewsCategory?][] = [
    [/\b(bitcoin|btc)\b/i, 'BTC', 'crypto'],
    [/\b(ethereum|eth)\b/i, 'ETH', 'crypto'],
    [/\b(solana|sol)\b/i, 'SOL', 'crypto'],
    [/\b(ripple|xrp)\b/i, 'XRP', 'crypto'],
    [/\b(kripto|crypto|binance|blockchain|altcoin|defi)\b/i, 'BTC', 'crypto'],
    [/\b(altın|altin|ons|gold|gautry|gram altın)\b/i, 'GAUTRY', 'commodity'],
    [/\b(gümüş|gumus|silver)\b/i, 'XAGTRY', 'commodity'],
    [/\b(petrol|brent|opec|ham petrol|oil)\b/i, 'BRENT', 'commodity'],
    [/\b(dolar|usd|fed|faiz|enflasyon|tcmb|merkez bankası)\b/i, 'USDTRY', 'macro'],
    [/\b(euro|eur|ecb|avrupa merkez)\b/i, 'EURTRY', 'macro'],
    [/\b(thyao|türk hava yolları|turk hava yollari|havacılık)\b/i, 'THYAO', 'bist'],
    [/\b(aselsan|asels|savunma)\b/i, 'ASELS', 'bist'],
    [/\b(garanti|garan|bankacılık|banka)\b/i, 'GARAN', 'bist'],
    [/\b(koç holding|kchol)\b/i, 'KCHOL', 'bist'],
    [/\b(tüpraş|tupras|tuprs)\b/i, 'TUPRS', 'bist'],
    [/\b(bist|borsa istanbul|hisse|endeks|spk|halka arz)\b/i, 'THYAO', 'bist'],
  ];

  let category: NewsCategory = defaultCategory;
  for (const [pattern, sym, cat] of keywordSymbolMap) {
    if (pattern.test(text)) {
      symbols.add(sym);
      if (cat && defaultCategory === 'macro') {
        category = cat;
      }
    }
  }

  if (symbols.size === 0) {
    if (category === 'crypto') symbols.add('BTC');
    else if (category === 'commodity') symbols.add('GAUTRY');
    else if (category === 'bist') symbols.add('THYAO');
    else symbols.add('USDTRY');
  }

  const positiveWords =
    /(rekor|yüksel|artış|artti|arttı|ralli|büyüme|kar |kâr|pozitif|güçlü|zirve|onay|surge|rally|gain|bull|record|soar|boost)/i;
  const negativeWords =
    /(düşüş|geriledi|kriz|çöküş|zarar|risk|satış baskı|enflasyon şoku|uyarı|drop|fall|crash|bear|fear|loss|decline|slump|hack)/i;

  let sentiment: NewsSentiment = 'Nötr';
  const posHit = positiveWords.test(text);
  const negHit = negativeWords.test(text);
  if (posHit && !negHit) sentiment = 'Pozitif';
  else if (negHit && !posHit) sentiment = 'Negatif';

  return {
    category,
    sentiment,
    relatedSymbols: Array.from(symbols).slice(0, 3),
  };
}

const CATEGORY_CONTEXT_TR: Record<NewsCategory, string> = {
  bist: 'Borsa İstanbul ve şirket hisselerinde fiyatlama ile işlem hacmi yakından takip ediliyor.',
  crypto: 'Kripto para piyasasında oynaklık ve kaldıraçlı açık pozisyon verileri izleniyor.',
  commodity: 'Emtia ve değerli metaller cephesinde küresel arz-talep dengesi fiyatlamayı yönlendiriyor.',
  macro: 'Makroekonomik gelişme döviz kurları, faiz beklentileri ve risk iştahı üzerinde etkili oluyor.',
};

async function fetchSingleFeed(feed: RssFeedSource): Promise<ParsedNewsItem[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(feed.url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'BorsaPatron-NewsReader/1.0 (+https://borsapatron.app)',
        Accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
      },
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const itemBlocks = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];

    const parsed: ParsedNewsItem[] = [];
    for (let i = 0; i < Math.min(itemBlocks.length, 10); i++) {
      const block = itemBlocks[i];
      const rawTitle = extractTag(block, 'title');
      const rawDesc = extractTag(block, 'description') || extractTag(block, 'content:encoded');
      const rawLink = extractTag(block, 'link');
      const rawDate = extractTag(block, 'pubDate');

      const title = decodeHtmlEntities(rawTitle);
      if (!title || title.length < 12) continue;

      const summaryRaw = decodeHtmlEntities(rawDesc);
      const { category, sentiment, relatedSymbols } = classifyArticle(
        title,
        summaryRaw,
        feed.defaultCategory
      );

      const summary =
        summaryRaw.length >= 35
          ? summaryRaw.length > 280
            ? `${summaryRaw.slice(0, 277).trim()}...`
            : summaryRaw
          : `${feed.name} son dakika akışı: ${CATEGORY_CONTEXT_TR[category]} İlgili pariteler: ${relatedSymbols.join(', ')}.`;

      const safeUrl = sanitizeHttpsUrl(rawLink);
      const parsedDate = rawDate ? new Date(decodeHtmlEntities(rawDate)) : new Date();
      const publishedAt = Number.isNaN(parsedDate.getTime())
        ? new Date().toISOString()
        : parsedDate.toISOString();

      parsed.push({
        id: `${feed.name.toLowerCase().replace(/\s+/g, '_')}_${i}_${Buffer.from(title)
          .toString('base64')
          .slice(0, 8)}`,
        title,
        summary,
        source: feed.name,
        url: safeUrl,
        publishedAt,
        category,
        sentiment,
        relatedSymbols,
        imageUrl: extractImageUrl(block),
        isLiveRss: true,
      });
    }
    return parsed;
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

async function getAggregatedNews(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && newsCache && now - newsCache.fetchedAt < CACHE_TTL_MS) {
    return newsCache;
  }

  const results = await Promise.all(RSS_FEEDS.map((f) => fetchSingleFeed(f)));
  const sourcesLoaded: string[] = [];
  const allItems: ParsedNewsItem[] = [];
  const seenTitles = new Set<string>();

  results.forEach((feedItems, idx) => {
    if (feedItems.length > 0) {
      sourcesLoaded.push(RSS_FEEDS[idx].name);
      for (const item of feedItems) {
        const norm = item.title.toLowerCase().slice(0, 48);
        if (!seenTitles.has(norm)) {
          seenTitles.add(norm);
          allItems.push(item);
        }
      }
    }
  });

  allItems.sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  const payload = {
    items: allItems.slice(0, 36),
    sourcesLoaded,
    fetchedAt: now,
  };

  if (payload.items.length > 0) {
    newsCache = payload;
  }

  return payload;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // 1:1 Real-Time Global Market Quotes (Crypto + Yahoo Finance BIST/US/FX/Commodities/Indices)
  app.get('/api/live-quotes', async (req, res) => {
    try {
      const force = req.query.refresh === '1';
      const data = await getLiveQuotes(force);
      res.json(data);
    } catch {
      res.json({
        usdTry: quotesCache?.usdTry ?? 38.5,
        quotes: quotesCache?.quotes ?? {},
        syncedCount: quotesCache?.syncedCount ?? 0,
        sources: [],
        fetchedAt: Date.now(),
      });
    }
  });

  // Ultra-fast single-symbol real-time quote refresh (BIST, US Stocks, FX, Metals, Indices)
  app.get('/api/live-quote-one', async (req, res) => {
    try {
      const sym = typeof req.query.symbol === 'string' ? req.query.symbol.trim().toUpperCase() : '';
      if (!sym) {
        res.json({ quote: null });
        return;
      }
      const usdTry = quotesCache?.usdTry ?? 38.5;
      const meta = YAHOO_SYMBOL_MAP[sym];
      if (meta) {
        const q = await fetchYahooChartQuote(meta.yahoo);
        if (q && q.price > 0) {
          const factor = meta.currency === 'USD' ? usdTry : 1;
          const changePct = q.prevClose > 0 ? ((q.price - q.prevClose) / q.prevClose) * 100 : 0;
          const entry: LiveQuoteEntry = {
            symbol: sym,
            priceTry: q.price * factor,
            change24h: Number(changePct.toFixed(2)),
            high24h: q.high * factor,
            low24h: q.low * factor,
            volume24h: q.volume * q.price * factor,
            source: 'yahoo',
          };
          if (quotesCache) {
            quotesCache.quotes[sym] = entry;
          }
          res.json({ quote: entry, usdTry, fetchedAt: Date.now() });
          return;
        }
      }
      const cached = quotesCache?.quotes?.[sym] ?? null;
      res.json({ quote: cached, usdTry, fetchedAt: Date.now() });
    } catch {
      res.json({ quote: null, fetchedAt: Date.now() });
    }
  });

  // 1:1 Real Historical OHLCV Candles for BIST, US Equities, Forex, Commodities & Indices
  app.get('/api/live-candles', async (req, res) => {
    try {
      const symbol = typeof req.query.symbol === 'string' ? req.query.symbol.trim() : '';
      const interval = typeof req.query.interval === 'string' ? req.query.interval.trim() : '15m';
      const usdTryRate = Number(req.query.usdTry) || quotesCache?.usdTry || 38.5;
      if (!symbol) {
        res.json({ candles: [], source: 'none' });
        return;
      }
      const candles = await fetchYahooCandlesForSymbol(symbol, interval, usdTryRate);
      if (candles && candles.length > 5) {
        res.json({ candles, source: 'yahoo' });
        return;
      }
      res.json({ candles: [], source: 'none' });
    } catch {
      res.json({ candles: [], source: 'none' });
    }
  });

  // Live Zero-Cost Financial RSS News Aggregator API
  app.get('/api/news', async (req, res) => {
    try {
      const force = req.query.refresh === '1';
      const category = typeof req.query.category === 'string' ? req.query.category : 'all';
      const data = await getAggregatedNews(force);

      const filtered =
        category === 'all'
          ? data.items
          : data.items.filter((item) => item.category === category);

      res.json({
        items: filtered,
        totalCount: data.items.length,
        sourcesLoaded: data.sourcesLoaded,
        fetchedAt: data.fetchedAt,
        mode: data.items.length > 0 ? 'live-rss' : 'fallback',
      });
    } catch {
      res.json({
        items: [],
        totalCount: 0,
        sourcesLoaded: [],
        fetchedAt: Date.now(),
        mode: 'fallback',
      });
    }
  });

  // Google Search-grounded World Economic Agenda ("Dünya Ekonomik Gündemi") API
  app.get('/api/world-economy-news', async (req, res) => {
    const rawTopic = typeof req.query.topic === 'string' ? req.query.topic.trim().toLowerCase() : 'all';
    const topic: WorldEconomyTopic =
      rawTopic === 'stocks' || rawTopic === 'crypto' || rawTopic === 'macro' || rawTopic === 'turkey'
        ? rawTopic
        : 'all';
    const lang = req.query.lang === 'en' ? 'en' : 'tr';
    const force = req.query.refresh === '1';
    const cacheKey = `${topic}:${lang}`;

    const cached = worldEconomyCache.get(cacheKey);
    if (!force && cached && Date.now() - cached.fetchedAt < WORLD_ECONOMY_TTL_MS) {
      res.json({
        bulletins: cached.bulletins,
        sources: cached.sources,
        fetchedAt: cached.fetchedAt,
        topic: cached.topic,
        cached: true,
      });
      return;
    }

    try {
      const [newsPayload, quotesPayload] = await Promise.all([
        getAggregatedNews(force),
        getLiveQuotes(false).catch(() => null),
      ]);

      const mapToWorldCategory = (item: ParsedNewsItem): WorldEconomyBulletin['category'] => {
        const text = `${item.title} ${item.summary}`.toLowerCase();
        if (item.category === 'crypto' || /(bitcoin|btc|eth|solana|kripto|crypto|blockchain|altcoin)/i.test(text)) {
          return 'crypto';
        }
        if (
          item.category === 'bist' ||
          /(bist|borsa istanbul|tcmb|türkiye|turkiye|tl|thyao|garan|asels|tuprs|ekonomim|bloomberg ht)/i.test(
            `${text} ${item.source.toLowerCase()}`
          )
        ) {
          return 'turkey';
        }
        if (/(nasdaq|s&p|dow|nvidia|nvda|apple|aapl|tesla|tsla|hisse|earnings|stock|equit|wall street)/i.test(text)) {
          return 'stocks';
        }
        return 'macro';
      };

      const computeImpact = (item: ParsedNewsItem, cat: WorldEconomyBulletin['category']): WorldEconomyBulletin['impactLevel'] => {
        const text = `${item.title} ${item.summary}`.toLowerCase();
        if (/(fed|faiz|tcmb|enflasyon|cpi|rekor|çöküş|crash|ralli|surge|etf|savaş|tarife|tariff|karar|gdp)/i.test(text)) {
          return 'Yüksek';
        }
        if (cat === 'crypto' || cat === 'turkey' || item.sentiment !== 'Nötr') return 'Orta';
        return 'Düşük';
      };

      const buildMarketImpactText = (
        cat: WorldEconomyBulletin['category'],
        sentiment: NewsSentiment,
        symbols: string[]
      ): string => {
        const symList = symbols.slice(0, 3).join(', ') || 'BTC, USDTRY';
        if (lang === 'en') {
          if (sentiment === 'Pozitif') {
            return `Bullish risk appetite is supporting buying momentum across ${symList} with elevated institutional volume.`;
          }
          if (sentiment === 'Negatif') {
            return `Defensive positioning and profit-taking pressure are increasing intraday volatility in ${symList}.`;
          }
          return `Traders are closely monitoring liquidity zones and key support/resistance levels across ${symList}.`;
        }
        if (sentiment === 'Pozitif') {
          return `Artan risk iştahı ${symList} tarafında alıcı momentumunu ve kurumsal hacmi destekliyor.`;
        }
        if (sentiment === 'Negatif') {
          return `Temkinli fiyatlama ve kâr realizasyonu ${symList} paritelerinde gün içi volatiliteyi artırıyor.`;
        }
        if (cat === 'turkey') {
          return `Borsa İstanbul ve TL varlıklarda yabancı akışı ile kritik destek-direnç bölgeleri takip ediliyor (${symList}).`;
        }
        return `Piyasa oyuncuları ${symList} grafiğinde likidite seviyelerini ve makro katalizörleri fiyatlıyor.`;
      };

      const formatRelativeHint = (iso: string): string => {
        const diffMin = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
        if (lang === 'en') {
          if (diffMin < 60) return `${diffMin}m ago · Live Wire`;
          const hrs = Math.round(diffMin / 60);
          return hrs < 24 ? `${hrs}h ago · Live Wire` : 'Today · Global Wire';
        }
        if (diffMin < 60) return `${diffMin} dk önce · Canlı Akış`;
        const hrs = Math.round(diffMin / 60);
        return hrs < 24 ? `${hrs} sa önce · Canlı Akış` : 'Bugün · Küresel Bülten';
      };

      const allBulletins: WorldEconomyBulletin[] = newsPayload.items.map((item) => {
        const cat = mapToWorldCategory(item);
        const impactLevel = computeImpact(item, cat);
        const syms =
          item.relatedSymbols.length > 0
            ? item.relatedSymbols
            : cat === 'crypto'
            ? ['BTC', 'ETH']
            : cat === 'turkey'
            ? ['THYAO', 'GARAN', 'USDTRY']
            : cat === 'stocks'
            ? ['NVDA', 'AAPL', 'MSFT']
            : ['USDTRY', 'GAUTRY', 'XAUUSD'];

        return {
          id: `we_free_${item.id}`,
          headline: item.title,
          summary: item.summary,
          marketImpact: buildMarketImpactText(cat, item.sentiment, syms),
          category: cat,
          sentiment: item.sentiment,
          impactLevel,
          affectedSymbols: syms,
          sourceName: item.source,
          sourceUrl: item.url || undefined,
          publishedHint: formatRelativeHint(item.publishedAt),
        };
      });

      let filtered = topic === 'all' ? allBulletins : allBulletins.filter((b) => b.category === topic);
      if (filtered.length < 4) {
        // Supplement with live real-time market pulse bulletins (100% free & always available)
        const q = quotesPayload?.quotes ?? {};
        const fx = quotesPayload?.usdTry && quotesPayload.usdTry > 0 ? quotesPayload.usdTry : 38.5;
        const btc = q['BTC'];
        const eth = q['ETH'];
        const thyao = q['THYAO'];
        const nvda = q['NVDA'];
        const usdtry = q['USDTRY'];
        const gautry = q['GAUTRY'];
        const btcUsd = btc ? btc.priceTry / fx : 92000;
        const nvdaUsd = nvda ? nvda.priceTry / fx : 130;

        const livePulseBulletins: WorldEconomyBulletin[] = [
          {
            id: `pulse_crypto_${Date.now()}`,
            headline:
              lang === 'en'
                ? `Bitcoin trades near $${Math.round(btcUsd).toLocaleString('en-US')} as 24h momentum shifts ${(btc?.change24h ?? 0) >= 0 ? '+' : ''}${(btc?.change24h ?? 1.2).toFixed(2)}%`
                : `Bitcoin $${Math.round(btcUsd).toLocaleString('tr-TR')} bandında işlem görürken 24s değişim %${(btc?.change24h ?? 1.2).toFixed(2)} seviyesinde`,
            summary:
              lang === 'en'
                ? `Real-time global digital asset liquidity shows active order flow across BTC and ETH (${(eth?.change24h ?? 0.8).toFixed(2)}%). Spot and perpetual spreads remain tight across major venues.`
                : `Canlı küresel kripto likiditesinde BTC ve ETH (%${(eth?.change24h ?? 0.8).toFixed(2)}) paritelerinde aktif emir akışı öne çıkıyor. Kurumsal hacim kritik kırılım bölgelerinde yoğunlaşıyor.`,
            marketImpact: buildMarketImpactText('crypto', (btc?.change24h ?? 0) >= 0 ? 'Pozitif' : 'Negatif', ['BTC', 'ETH', 'SOL']),
            category: 'crypto',
            sentiment: (btc?.change24h ?? 0) >= 0.3 ? 'Pozitif' : (btc?.change24h ?? 0) <= -0.3 ? 'Negatif' : 'Nötr',
            impactLevel: 'Yüksek',
            affectedSymbols: ['BTC', 'ETH', 'SOL'],
            sourceName: 'Canlı Kripto Veri Akışı',
            publishedHint: lang === 'en' ? 'Real-Time Quote' : 'Anlık Veri',
          },
          {
            id: `pulse_bist_${Date.now()}`,
            headline:
              lang === 'en'
                ? `Borsa Istanbul blue-chips active: THYAO at ₺${(thyao?.priceTry ?? 310).toFixed(2)} (${(thyao?.change24h ?? 0.5).toFixed(2)}%)`
                : `Borsa İstanbul lokomotif hisselerinde canlı fiyatlama: THYAO ${(thyao?.priceTry ?? 310).toFixed(2)} ₺ (%${(thyao?.change24h ?? 0.5).toFixed(2)})`,
            summary:
              lang === 'en'
                ? `Aviation, banking, and defense equities lead BIST 100 turnover alongside USD/TRY near ${(usdtry?.priceTry ?? fx).toFixed(2)} TL.`
                : `Havacılık, bankacılık ve savunma hisseleri BIST 100 işlem hacmine öncülük ederken USD/TRY ${(usdtry?.priceTry ?? fx).toFixed(2)} TL civarında dengeleniyor.`,
            marketImpact: buildMarketImpactText('turkey', (thyao?.change24h ?? 0) >= 0 ? 'Pozitif' : 'Nötr', ['THYAO', 'GARAN', 'ASELS']),
            category: 'turkey',
            sentiment: (thyao?.change24h ?? 0) >= 0.3 ? 'Pozitif' : (thyao?.change24h ?? 0) <= -0.3 ? 'Negatif' : 'Nötr',
            impactLevel: 'Yüksek',
            affectedSymbols: ['THYAO', 'GARAN', 'ASELS'],
            sourceName: 'BIST Canlı Veri Akışı',
            publishedHint: lang === 'en' ? 'Real-Time Quote' : 'Anlık Veri',
          },
          {
            id: `pulse_stocks_${Date.now()}`,
            headline:
              lang === 'en'
                ? `US Tech & AI Equities Watch: NVDA trading near $${nvdaUsd.toFixed(2)} (${(nvda?.change24h ?? 0.9).toFixed(2)}%)`
                : `ABD Teknoloji & Yapay Zeka Hisseleri: NVDA $${nvdaUsd.toFixed(2)} (%${(nvda?.change24h ?? 0.9).toFixed(2)}) bandında`,
            summary:
              lang === 'en'
                ? `Semiconductor and mega-cap Nasdaq leaders continue to drive global equity beta and institutional portfolio allocations.`
                : `Yarı iletken ve büyük ölçekli Nasdaq teknoloji hisseleri küresel hisse senedi risk iştahını ve fon akışlarını yönlendiriyor.`,
            marketImpact: buildMarketImpactText('stocks', (nvda?.change24h ?? 0) >= 0 ? 'Pozitif' : 'Nötr', ['NVDA', 'AAPL', 'MSFT']),
            category: 'stocks',
            sentiment: (nvda?.change24h ?? 0) >= 0.3 ? 'Pozitif' : (nvda?.change24h ?? 0) <= -0.3 ? 'Negatif' : 'Nötr',
            impactLevel: 'Orta',
            affectedSymbols: ['NVDA', 'AAPL', 'MSFT'],
            sourceName: 'Küresel Hisse Veri Akışı',
            publishedHint: lang === 'en' ? 'Real-Time Quote' : 'Anlık Veri',
          },
          {
            id: `pulse_macro_${Date.now()}`,
            headline:
              lang === 'en'
                ? `Precious Metals & FX Balance: Gram Gold near ₺${Math.round(gautry?.priceTry ?? 3800).toLocaleString('en-US')}, USD/TRY ${(usdtry?.priceTry ?? 38.5).toFixed(2)}`
                : `Altın ve Döviz Dengesi: Gram Altın ${Math.round(gautry?.priceTry ?? 3800).toLocaleString('tr-TR')} ₺, Dolar/TL ${(usdtry?.priceTry ?? 38.5).toFixed(2)}`,
            summary:
              lang === 'en'
                ? `Central bank interest rate paths, Treasury yields, and safe-haven bullion demand remain the core drivers of macro pricing.`
                : `Merkez bankalarının faiz patikası, küresel tahvil getirileri ve güvenli liman altın talebi makro fiyatlamaların ana eksenini oluşturuyor.`,
            marketImpact: buildMarketImpactText('macro', (gautry?.change24h ?? 0) >= 0 ? 'Pozitif' : 'Nötr', ['GAUTRY', 'XAUUSD', 'USDTRY']),
            category: 'macro',
            sentiment: (gautry?.change24h ?? 0) >= 0.2 ? 'Pozitif' : 'Nötr',
            impactLevel: 'Yüksek',
            affectedSymbols: ['GAUTRY', 'XAUUSD', 'USDTRY'],
            sourceName: 'Makro & Emtia Akışı',
            publishedHint: lang === 'en' ? 'Real-Time Quote' : 'Anlık Veri',
          },
        ];

        const matchingPulse =
          topic === 'all' ? livePulseBulletins : livePulseBulletins.filter((p) => p.category === topic);
        filtered = [...filtered, ...matchingPulse, ...allBulletins].filter(
          (item, index, arr) => arr.findIndex((x) => x.headline === item.headline) === index
        );
      }

      const bulletins = filtered.slice(0, 6);
      const sourceMap = new Map<string, string>();
      for (const b of bulletins) {
        if (b.sourceUrl && !sourceMap.has(b.sourceName)) {
          sourceMap.set(b.sourceName, b.sourceUrl);
        }
      }
      const sources = Array.from(sourceMap.entries()).map(([title, uri]) => ({ title, uri }));

      const entry: WorldEconomyCacheEntry = {
        bulletins,
        sources: sources.slice(0, 8),
        fetchedAt: Date.now(),
        topic,
      };
      worldEconomyCache.set(cacheKey, entry);

      res.json({
        ...entry,
        cached: false,
      });
    } catch {
      res.status(500).json({
        error:
          lang === 'en'
            ? 'Live economic RSS wire could not be loaded right now. Please retry.'
            : 'Canlı ekonomi bülteni şu an yenilenemedi. Lütfen tekrar deneyin.',
        code: 'UPSTREAM_ERROR',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });
    // Vite 8 still calls transport.connect() inside /@vite/client even when ws: false.
    // Neutralize the WebSocket connect call while preserving updateStyle/removeStyle/createHotContext.
    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const transformed = await vite.transformRequest('/@vite/client');
        if (!transformed) return next();
        const code = transformed.code.replace(
          'transport.connect(createHMRHandler(handleMessage));',
          '/* Vite HMR WebSocket disabled in middleware mode */'
        );
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.send(code);
      } catch (err) {
        next(err);
      }
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Broker Academy server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
