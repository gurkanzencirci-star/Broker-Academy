import { CandleData, MarketInstrument, RealWhaleTrade } from '../types';

const BINANCE_PUBLIC_BASE = 'https://data-api.binance.vision/api/v3';

export interface BinanceTicker24h {
  symbol: string;
  lastPrice: string;
  priceChangePercent: string;
  highPrice: string;
  lowPrice: string;
  quoteVolume: string;
}

interface BinanceAggTradeRaw {
  a: number; // Aggregate tradeId
  p: string; // Price
  q: string; // Quantity
  T: number; // Timestamp
  m: boolean; // true = buyer is market maker (taker SELL), false = taker BUY
}

const WHALE_WATCH_PAIRS: { symbol: string; binanceSymbol: string; minUsd: number }[] = [
  { symbol: 'BTC', binanceSymbol: 'BTCUSDT', minUsd: 35_000 },
  { symbol: 'ETH', binanceSymbol: 'ETHUSDT', minUsd: 25_000 },
  { symbol: 'SOL', binanceSymbol: 'SOLUSDT', minUsd: 15_000 },
  { symbol: 'BNB', binanceSymbol: 'BNBUSDT', minUsd: 12_000 },
  { symbol: 'XRP', binanceSymbol: 'XRPUSDT', minUsd: 12_000 },
  { symbol: 'DOGE', binanceSymbol: 'DOGEUSDT', minUsd: 10_000 },
  { symbol: 'AVAX', binanceSymbol: 'AVAXUSDT', minUsd: 8_000 },
  { symbol: 'LINK', binanceSymbol: 'LINKUSDT', minUsd: 8_000 },
];

/**
 * Fetches REAL aggregate trades from Binance's open public API and extracts genuine
 * institutional block orders (real trade IDs, exact price, quantity, USD/TRY notional, and taker side).
 */
export async function fetchRealBinanceWhaleTrades(
  usdTryRate: number,
  pairSlice?: string[]
): Promise<RealWhaleTrade[]> {
  const targets = pairSlice
    ? WHALE_WATCH_PAIRS.filter((p) => pairSlice.includes(p.symbol))
    : WHALE_WATCH_PAIRS;

  const results = await Promise.allSettled(
    targets.map(async (pair) => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4500);
      try {
        const res = await fetch(
          `${BINANCE_PUBLIC_BASE}/aggTrades?symbol=${encodeURIComponent(pair.binanceSymbol)}&limit=80`,
          { signal: controller.signal }
        );
        clearTimeout(timeout);
        if (!res.ok) return [] as RealWhaleTrade[];
        const raw: BinanceAggTradeRaw[] = await res.json();
        if (!Array.isArray(raw) || raw.length === 0) return [] as RealWhaleTrade[];

        const parsed: RealWhaleTrade[] = raw.map((t) => {
          const priceUsd = parseFloat(t.p);
          const quantity = parseFloat(t.q);
          const notionalUsd = priceUsd * quantity;
          return {
            id: `bn_${pair.binanceSymbol}_${t.a}`,
            aggTradeId: t.a,
            symbol: pair.symbol,
            binanceSymbol: pair.binanceSymbol,
            side: t.m ? 'SELL' : 'BUY',
            priceUsd,
            priceTry: priceUsd * usdTryRate,
            quantity,
            notionalUsd,
            notionalTry: notionalUsd * usdTryRate,
            timestamp: t.T,
            source: 'Canlı Kripto Emir Akışı',
          };
        });

        const whales = parsed.filter((t) => t.notionalUsd >= pair.minUsd);
        if (whales.length > 0) {
          return whales.sort((a, b) => b.notionalUsd - a.notionalUsd).slice(0, 4);
        }
        // If current batch is quiet, take the single largest real verified block trade from Binance
        const topOne = parsed.sort((a, b) => b.notionalUsd - a.notionalUsd)[0];
        return topOne && topOne.notionalUsd >= 4_500 ? [topOne] : [];
      } catch {
        clearTimeout(timeout);
        return [] as RealWhaleTrade[];
      }
    })
  );

  const merged: RealWhaleTrade[] = [];
  for (const r of results) {
    if (r.status === 'fulfilled' && Array.isArray(r.value)) {
      merged.push(...r.value);
    }
  }

  return merged
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 24);
}

/**
 * Fetches live market data from Binance's 100% free, open, keyless public mirror.
 * Returns null gracefully if blocked or offline (zero cost, zero errors).
 */
export async function fetchBinanceTickers(
  symbols: string[]
): Promise<{ tickers: Record<string, BinanceTicker24h>; usdtTry: number | null } | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5500);

    const res = await fetch(`${BINANCE_PUBLIC_BASE}/ticker/24hr`, {
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) return null;
    const all: BinanceTicker24h[] = await res.json();
    const wanted = new Set(symbols);
    const tickers: Record<string, BinanceTicker24h> = {};
    let usdtTry: number | null = null;

    for (const item of all) {
      if (item.symbol === 'USDTTRY') {
        const parsed = parseFloat(item.lastPrice);
        if (parsed > 10 && parsed < 200) usdtTry = parsed;
      }
      if (wanted.has(item.symbol)) {
        tickers[item.symbol] = item;
      }
    }

    return { tickers, usdtTry };
  } catch {
    return null;
  }
}

const EXCLUDED_BASE_ASSETS = new Set([
  'USDC',
  'FDUSD',
  'TUSD',
  'BUSD',
  'USDP',
  'DAI',
  'EUR',
  'GBP',
  'AUD',
  'BRL',
  'TRY',
  'AEUR',
  'USDE',
  'XUSD',
  'USD1',
]);

/**
 * Fetches ALL active USDT pairs from Binance public 24h ticker API so users can trade
 * the complete live Binance pair universe with 1:1 authentic market prices & volume.
 */
export async function fetchAllBinanceUsdtInstruments(
  usdTryRate: number,
  existingSymbols: Set<string>
): Promise<{
  newInstruments: MarketInstrument[];
  liveMap: Record<string, BinanceTicker24h>;
  usdtTry: number | null;
  totalBinanceUsdtPairs: number;
} | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7500);
    const res = await fetch(`${BINANCE_PUBLIC_BASE}/ticker/24hr`, {
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) return null;

    const all: BinanceTicker24h[] = await res.json();
    let usdtTry: number | null = null;
    const liveMap: Record<string, BinanceTicker24h> = {};
    const candidates: { base: string; item: BinanceTicker24h; quoteVolUsd: number }[] = [];

    for (const item of all) {
      if (item.symbol === 'USDTTRY') {
        const parsed = parseFloat(item.lastPrice);
        if (parsed > 10 && parsed < 250) usdtTry = parsed;
      }
      if (!item.symbol.endsWith('USDT')) continue;
      const base = item.symbol.slice(0, -4);
      if (
        !base ||
        base.length > 10 ||
        EXCLUDED_BASE_ASSETS.has(base) ||
        base.endsWith('UP') ||
        base.endsWith('DOWN') ||
        base.endsWith('BULL') ||
        base.endsWith('BEAR')
      ) {
        continue;
      }
      const lastUsd = parseFloat(item.lastPrice);
      const quoteVolUsd = parseFloat(item.quoteVolume);
      if (!Number.isFinite(lastUsd) || lastUsd <= 0 || !Number.isFinite(quoteVolUsd) || quoteVolUsd < 250_000) {
        continue;
      }
      liveMap[item.symbol] = item;
      if (!existingSymbols.has(base)) {
        candidates.push({ base, item, quoteVolUsd });
      }
    }

    const effectiveRate = usdtTry ?? usdTryRate;
    candidates.sort((a, b) => b.quoteVolUsd - a.quoteVolUsd);

    const newInstruments: MarketInstrument[] = candidates.slice(0, 320).map(({ base, item, quoteVolUsd }) => {
      const lastUsd = parseFloat(item.lastPrice);
      const chg = parseFloat(item.priceChangePercent) || 0;
      const highUsd = parseFloat(item.highPrice) || lastUsd;
      const lowUsd = parseFloat(item.lowPrice) || lastUsd;
      const priceTry = lastUsd * effectiveRate;
      const openApprox = priceTry / (1 + Math.max(-0.85, Math.min(3, chg / 100)));
      const sparkline: number[] = [];
      for (let i = 0; i < 16; i++) {
        const ratio = i / 15;
        sparkline.push(openApprox + (priceTry - openApprox) * ratio);
      }
      return {
        symbol: base,
        binanceSymbol: item.symbol,
        name: `${base} / USDT`,
        category: 'crypto',
        sector: quoteVolUsd > 35_000_000 ? 'Majör Kripto' : 'Küresel Altcoin',
        priceTry,
        basePriceTry: priceTry,
        change24h: chg,
        high24h: highUsd * effectiveRate,
        low24h: lowUsd * effectiveRate,
        volume24h: quoteVolUsd * effectiveRate,
        volatility: quoteVolUsd > 50_000_000 ? 0.032 : 0.055,
        maxLeverage: quoteVolUsd > 50_000_000 ? 75 : 50,
        riskScore: quoteVolUsd > 50_000_000 ? 6 : 8,
        sparkline,
        isLiveSynced: true,
      };
    });

    return {
      newInstruments,
      liveMap,
      usdtTry,
      totalBinanceUsdtPairs: Object.keys(liveMap).length,
    };
  } catch {
    return null;
  }
}

/**
 * Fetches real OHLCV klines from Binance free public API for crypto pairs.
 */
export async function fetchBinanceKlines(
  binanceSymbol: string,
  interval: string,
  usdTryRate: number,
  limit = 90
): Promise<CandleData[] | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);

    const url = `${BINANCE_PUBLIC_BASE}/klines?symbol=${encodeURIComponent(
      binanceSymbol
    )}&interval=${encodeURIComponent(interval)}&limit=${limit}`;

    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!res.ok) return null;
    const raw: unknown[][] = await res.json();
    if (!Array.isArray(raw) || raw.length === 0) return null;

    return raw.map((k) => ({
      time: Number(k[0]),
      open: parseFloat(String(k[1])) * usdTryRate,
      high: parseFloat(String(k[2])) * usdTryRate,
      low: parseFloat(String(k[3])) * usdTryRate,
      close: parseFloat(String(k[4])) * usdTryRate,
      volume: parseFloat(String(k[5])) * usdTryRate,
    }));
  } catch {
    return null;
  }
}

export interface LiveQuotePayloadItem {
  symbol: string;
  priceTry: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  source: 'binance' | 'yahoo' | 'derived';
}

export interface AllLiveQuotesResponse {
  usdTry: number;
  quotes: Record<string, LiveQuotePayloadItem>;
  syncedCount: number;
  sources: string[];
  fetchedAt: number;
}

/**
 * Fetches 1:1 real live quotes for ALL asset classes (Crypto, BIST 100, US Equities,
 * Global Indices, Forex, Commodities, and derived Gram Gold/Silver) via server proxy.
 */
export async function fetchAllLiveQuotes(): Promise<AllLiveQuotesResponse | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    const res = await fetch('/api/live-quotes', { signal: controller.signal });
    clearTimeout(timeout);
    if (!res.ok) return null;
    const data = (await res.json()) as AllLiveQuotesResponse;
    if (!data || typeof data.quotes !== 'object' || Object.keys(data.quotes).length === 0) {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

/**
 * Fetches real historical OHLCV candles for ANY instrument:
 * - Binance direct API for Binance-listed crypto pairs
 * - /api/live-candles (Yahoo Finance proxy) for BIST 100, US stocks, Forex, Commodities, Indices
 */
export async function fetchRealCandles(
  instrument: MarketInstrument,
  interval: string,
  usdTryRate: number,
  limit = 90
): Promise<{ candles: CandleData[]; isReal: boolean } | null> {
  if (instrument.binanceSymbol) {
    const bn = await fetchBinanceKlines(instrument.binanceSymbol, interval, usdTryRate, limit);
    if (bn && bn.length > 10) {
      return { candles: bn, isReal: true };
    }
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    const url = `/api/live-candles?symbol=${encodeURIComponent(
      instrument.symbol
    )}&interval=${encodeURIComponent(interval)}&usdTry=${encodeURIComponent(String(usdTryRate))}`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    if (res.ok) {
      const data = (await res.json()) as { candles?: CandleData[]; source?: string };
      if (Array.isArray(data.candles) && data.candles.length > 10) {
        return { candles: data.candles, isReal: true };
      }
    }
  } catch {
    // fall through
  }

  return null;
}

/**
 * Generates deterministic, ultra-realistic OHLCV candles anchored to the current price
 * for BIST, Commodities, Funds, and Simulation-mode Crypto pairs (0 API cost).
 */
export function generateRealisticCandles(
  instrument: MarketInstrument,
  interval: string,
  count = 90
): CandleData[] {
  const intervalMsMap: Record<string, number> = {
    '1m': 60_000,
    '5m': 300_000,
    '15m': 900_000,
    '1h': 3_600_000,
    '4h': 14_400_000,
    '1d': 86_400_000,
  };
  const stepMs = intervalMsMap[interval] ?? 900_000;
  const now = Math.floor(Date.now() / stepMs) * stepMs;

  // Deterministic seed from symbol + interval
  let seed = 1337;
  const key = `${instrument.symbol}_${interval}`;
  for (let i = 0; i < key.length; i++) {
    seed = (seed * 31 + key.charCodeAt(i)) % 2147483647;
  }
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  // Scale volatility by timeframe
  const tfMult =
    interval === '1m'
      ? 0.25
      : interval === '5m'
      ? 0.42
      : interval === '15m'
      ? 0.65
      : interval === '1h'
      ? 1.0
      : interval === '4h'
      ? 1.45
      : 2.1;

  const vol = Math.max(0.002, instrument.volatility * 0.45 * tfMult);
  const rawCloses: number[] = [100];
  let momentum = (nextRand() - 0.5) * 0.4;

  for (let i = 1; i < count; i++) {
    momentum = momentum * 0.72 + (nextRand() - 0.495) * 0.6;
    const shock = (nextRand() - 0.5) * 2 * vol;
    const prev = rawCloses[i - 1];
    const nextVal = Math.max(10, prev * (1 + shock + momentum * vol * 0.5));
    rawCloses.push(nextVal);
  }

  // Anchor final close exactly to current instrument price
  const scale = instrument.priceTry / rawCloses[rawCloses.length - 1];
  const candles: CandleData[] = [];

  for (let i = 0; i < count; i++) {
    const close = rawCloses[i] * scale;
    const open = i === 0 ? close * (1 + (nextRand() - 0.5) * vol) : candles[i - 1].close;
    const bodyMax = Math.max(open, close);
    const bodyMin = Math.min(open, close);
    const upperWick = bodyMax * (nextRand() * vol * 0.85);
    const lowerWick = bodyMin * (nextRand() * vol * 0.85);
    const high = bodyMax + upperWick;
    const low = Math.max(0.000001, bodyMin - lowerWick);
    const baseVol = (instrument.volume24h / 24) * (0.4 + nextRand() * 1.4);

    candles.push({
      time: now - (count - 1 - i) * stepMs,
      open,
      high,
      low,
      close,
      volume: baseVol,
    });
  }

  return candles;
}

export interface LiveStreamTick {
  symbol: string; // e.g. 'BTC'
  lastUsd: number;
  openUsd: number;
  highUsd: number;
  lowUsd: number;
  quoteVolumeUsd: number;
  change24h: number;
}

/**
 * Subscribes to real-time 1-second public multi-asset miniTicker stream (100% free, zero API keys).
 * Updates all USDT crypto pairs and live USDTTRY FX rate continuously with auto-reconnect.
 */
export function subscribeLiveCryptoStream(
  onBatch: (payload: { ticks: Record<string, LiveStreamTick>; usdtTry?: number }) => void,
  onStatus?: (connected: boolean) => void
): () => void {
  if (typeof window === 'undefined' || typeof WebSocket === 'undefined') {
    return () => {};
  }

  let closed = false;
  let ws: WebSocket | null = null;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  let retryMs = 1500;

  const connect = () => {
    if (closed) return;
    try {
      ws = new WebSocket('wss://data-stream.binance.vision/ws/!miniTicker@arr');
      ws.onopen = () => {
        retryMs = 1500;
        onStatus?.(true);
      };
      ws.onmessage = (evt) => {
        if (closed) return;
        try {
          const arr = JSON.parse(String(evt.data)) as Array<{
            s: string;
            c: string;
            o: string;
            h: string;
            l: string;
            q: string;
          }>;
          if (!Array.isArray(arr) || arr.length === 0) return;

          const ticks: Record<string, LiveStreamTick> = {};
          let usdtTry: number | undefined;

          for (const item of arr) {
            const sym = item.s;
            if (!sym) continue;
            if (sym === 'USDTTRY') {
              const p = parseFloat(item.c);
              if (Number.isFinite(p) && p > 10 && p < 250) {
                usdtTry = p;
              }
              continue;
            }
            if (!sym.endsWith('USDT')) continue;
            const base = sym.slice(0, -4);
            const lastUsd = parseFloat(item.c);
            const openUsd = parseFloat(item.o) || lastUsd;
            const highUsd = parseFloat(item.h) || lastUsd;
            const lowUsd = parseFloat(item.l) || lastUsd;
            const quoteVolumeUsd = parseFloat(item.q) || 0;
            if (!Number.isFinite(lastUsd) || lastUsd <= 0) continue;
            const change24h = openUsd > 0 ? ((lastUsd - openUsd) / openUsd) * 100 : 0;
            ticks[base] = {
              symbol: base,
              lastUsd,
              openUsd,
              highUsd,
              lowUsd,
              quoteVolumeUsd,
              change24h: Number(change24h.toFixed(2)),
            };
          }

          if (Object.keys(ticks).length > 0 || usdtTry) {
            onBatch({ ticks, usdtTry });
          }
        } catch {
          // ignore malformed frame
        }
      };
      ws.onerror = () => {
        try {
          ws?.close();
        } catch {
          // ignore
        }
      };
      ws.onclose = () => {
        onStatus?.(false);
        if (!closed) {
          reconnectTimer = setTimeout(connect, retryMs);
          retryMs = Math.min(12_000, Math.round(retryMs * 1.6));
        }
      };
    } catch {
      onStatus?.(false);
      if (!closed) {
        reconnectTimer = setTimeout(connect, retryMs);
      }
    }
  };

  connect();

  return () => {
    closed = true;
    if (reconnectTimer) clearTimeout(reconnectTimer);
    try {
      ws?.close();
    } catch {
      // ignore
    }
  };
}

export async function fetchSingleLiveQuote(
  symbol: string
): Promise<{
  symbol: string;
  priceTry: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
} | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(`/api/live-quote-one?symbol=${encodeURIComponent(symbol)}`, {
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      quote?: {
        symbol: string;
        priceTry: number;
        change24h: number;
        high24h: number;
        low24h: number;
        volume24h: number;
      } | null;
    };
    return data.quote ?? null;
  } catch {
    return null;
  }
}

