import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Bell,
  CandlestickChart,
  ChevronDown,
  Clock,
  Edit3,
  History,
  Info,
  Keyboard,
  Layers,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sliders,
  Sparkles,
  Star,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
  Zap,
  Crosshair,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { GameEngine } from '../hooks/useGameEngine';
import { fetchRealCandles, generateRealisticCandles } from '../services/binanceService';
import {
  CandleData,
  FuturesContractType,
  MarginMode,
  MarketCategory,
  NavSection,
  PositionSide,
  TradeSubTab,
} from '../types';
import {
  calculateLiquidationMetrics,
  computeTradeZoneAnalysis,
  formatInstrumentPrice,
  formatMoney,
  formatPct,
  formatPrice,
  getEffectiveInstrumentCurrency,
  getInstrumentPairLabel,
  isTryNativeInstrument,
} from '../utils/formatters';
import { AssetIcon } from './AssetIcon';
import { OrderBookPanel } from './OrderBookPanel';
import { PairCommentsSection } from './PairCommentsSection';
import { TradingChart } from './TradingChart';
import { TradingViewWidget } from './TradingViewWidget';

type Timeframe = '1m' | '5m' | '15m' | '1h' | '4h' | '1d';
type TerminalMarketMode = 'usdm' | 'coinm' | 'spot' | 'scalp';
type MobilePane = 'chart' | 'book' | 'trade' | 'positions';

interface BinanceFuturesTerminalProps {
  engine: GameEngine;
  selectedSymbol: string;
  onSelectSymbol: (sym: string) => void;
  onOpenTab?: (tab: TradeSubTab) => void;
  onNavigate?: (
    section: NavSection,
    opts?: { symbol?: string; tradeTab?: TradeSubTab }
  ) => void;
}

const TIMEFRAMES: Timeframe[] = ['1m', '5m', '15m', '1h', '4h', '1d'];
const LEVERAGE_PRESETS = [1, 3, 5, 10, 20, 50, 75, 100, 125];
const PCT_STOPS = [0, 25, 50, 75, 100];

const COINM_PREFERRED_SYMBOLS = new Set([
  'BTC',
  'ETH',
  'BNB',
  'SOL',
  'XRP',
  'ADA',
  'DOGE',
  'AVAX',
  'LINK',
  'DOT',
  'LTC',
  'UNI',
  'ATOM',
  'NEAR',
  'OP',
  'ARB',
  'SUI',
  'XAUUSD',
  'GAUTRY',
]);

const TRADE_TYPE_LABELS: Record<string, { label: string; color: string }> = {
  SPOT_BUY: { label: 'SPOT AL', color: 'text-[#0ECB81]' },
  SPOT_SELL: { label: 'SPOT SAT', color: 'text-[#F6465D]' },
  LONG_OPEN: { label: 'LONG AÇ', color: 'text-[#0ECB81]' },
  SHORT_OPEN: { label: 'SHORT AÇ', color: 'text-[#F6465D]' },
  LONG_CLOSE: { label: 'LONG KAPAT', color: 'text-[#FCD535]' },
  SHORT_CLOSE: { label: 'SHORT KAPAT', color: 'text-[#FCD535]' },
  LIQUIDATION: { label: 'LİKİDASYON', color: 'text-[#F6465D]' },
};

function getFundingCountdown(): string {
  const now = new Date();
  const utcH = now.getUTCHours();
  const nextSlotH = Math.ceil((utcH + 0.0001) / 8) * 8;
  const target = new Date(now);
  target.setUTCHours(nextSlotH, 0, 0, 0);
  const diffSec = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
  const hh = String(Math.floor(diffSec / 3600)).padStart(2, '0');
  const mm = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
  const ss = String(diffSec % 60).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export const BinanceFuturesTerminal: React.FC<BinanceFuturesTerminalProps> = ({
  engine,
  selectedSymbol,
  onSelectSymbol,
  onOpenTab,
}) => {
  const {
    state,
    markets,
    marketMap,
    binanceConnected,
    liveWhaleTrades,
    leveragedMetrics,
    earningsBreakdown,
    currentOffice,
    buySpot,
    sellSpot,
    openLeveragedPosition,
    closeLeveragedPosition,
    closePartialPosition,
    closeAllPositions,
    updatePositionTpSl,
    reverseLeveragedPosition,
    addMarginToPosition,
    placeLimitOrder,
    placeOcoOrder,
    cancelPendingOrder,
    cancelAllPendingOrders,
    toggleWatchlist,
    addPriceAlert,
    removePriceAlert,
  } = engine;

  const { t } = useAppSettings();

  // Market Mode: USDⓈ-M Futures, COIN-M Futures, Scalp Mode, Spot
  const [marketMode, setMarketMode] = useState<TerminalMarketMode>('usdm');
  const [mobilePane, setMobilePane] = useState<MobilePane>('chart');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerCategory, setPickerCategory] = useState<
    MarketCategory | 'coinm' | 'favorites' | 'portfolio'
  >('crypto');
  const [pickerSort, setPickerSort] = useState<'popular' | 'gainers' | 'losers'>('popular');
  const [pickerSearch, setPickerSearch] = useState('');

  // Chart Engine & Timeframe (Default 'pro' so S/R, Buy/Sell & SL zones are immediately visible!)
  const [timeframe, setTimeframe] = useState<Timeframe>('15m');
  const [chartEngine, setChartEngine] = useState<'tradingview' | 'pro'>('pro');
  const [customTvSymbol, setCustomTvSymbol] = useState<string | null>(null);
  const [candles, setCandles] = useState<CandleData[]>([]);
  const [isRealCandleFeed, setIsRealCandleFeed] = useState<boolean>(false);
  const [loadingChart, setLoadingChart] = useState(false);

  // Dedicated Scalp Trading Deck Controls
  const [showScalpDeck, setShowScalpDeck] = useState<boolean>(true);
  const [scalpLeverage, setScalpLeverage] = useState<number>(20);
  const [scalpMarginPct, setScalpMarginPct] = useState<number>(15);
  const [scalpAutoSlTp, setScalpAutoSlTp] = useState<boolean>(true);

  // Order Ticket Controls (1:1 Binance Futures)
  const [orderType, setOrderType] = useState<'limit' | 'market' | 'oco'>('market');
  const [marginMode, setMarginMode] = useState<MarginMode>('isolated');
  const [positionMode, setPositionMode] = useState<'oneway' | 'hedge'>('oneway');
  const [leverage, setLeverage] = useState<number>(20);
  const [leverageOpen, setLeverageOpen] = useState<boolean>(false);
  const [spotSide, setSpotSide] = useState<'buy' | 'sell'>('buy');
  const [activeSideBias, setActiveSideBias] = useState<PositionSide>('LONG');

  const [limitPriceInput, setLimitPriceInput] = useState<string>('');
  const [ocoUpperInput, setOcoUpperInput] = useState<string>('');
  const [ocoLowerInput, setOcoLowerInput] = useState<string>('');
  const [marginPct, setMarginPct] = useState<number>(25);
  const [marginCustomTry, setMarginCustomTry] = useState<string>('');
  const [spotPct, setSpotPct] = useState<number>(25);
  const [spotCustomTry, setSpotCustomTry] = useState<string>('');

  const [enableTpSl, setEnableTpSl] = useState<boolean>(false);
  const [tpInput, setTpInput] = useState<string>('');
  const [slInput, setSlInput] = useState<string>('');
  const [trailingStopPct, setTrailingStopPct] = useState<number>(0);
  const [reduceOnly, setReduceOnly] = useState<boolean>(false);
  const [tif, setTif] = useState<'GTC' | 'IOC' | 'FOK'>('GTC');

  // Keyboard hotkeys popover & inline +Margin drawer
  const [hotkeysOpen, setHotkeysOpen] = useState(false);
  const [addingMarginPosId, setAddingMarginPosId] = useState<string | null>(null);
  const [addMarginInput, setAddMarginInput] = useState<string>('');

  // Price alert popover
  const [alertPopoverOpen, setAlertPopoverOpen] = useState(false);
  const [alertPriceInput, setAlertPriceInput] = useState<string>('');
  const [alertNoteInput, setAlertNoteInput] = useState<string>('');

  // Bottom Desk Tab
  const [deskTab, setDeskTab] = useState<
    'positions' | 'orders' | 'balances' | 'history' | 'alerts'
  >('positions');
  const [editingPosId, setEditingPosId] = useState<string | null>(null);
  const [editTpVal, setEditTpVal] = useState('');
  const [editSlVal, setEditSlVal] = useState('');
  const [editTrailVal, setEditTrailVal] = useState<number>(0);

  // Live 8h Funding Countdown Timer
  const [fundingCountdown, setFundingCountdown] = useState<string>(() => getFundingCountdown());
  useEffect(() => {
    const id = setInterval(() => setFundingCountdown(getFundingCountdown()), 1000);
    return () => clearInterval(id);
  }, []);

  const pickerRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!pickerOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPickerOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onEsc);
    };
  }, [pickerOpen]);

  const activeInstrument = marketMap[selectedSymbol] ?? markets[0];
  const allowedMaxLeverage = activeInstrument?.maxLeverage ?? 20;
  const activeHolding = state.holdings[activeInstrument?.symbol];
  const isStarred = state.watchlist.includes(activeInstrument?.symbol);

  useEffect(() => {
    if (leverage > allowedMaxLeverage) {
      setLeverage(allowedMaxLeverage);
    }
  }, [allowedMaxLeverage, leverage]);

  const isTryNative = isTryNativeInstrument(activeInstrument);
  const quoteCurrency = getEffectiveInstrumentCurrency(activeInstrument, state.currency);
  const currSymbol = quoteCurrency === 'USD' ? '$' : '₺';
  const currCode = quoteCurrency;
  const fxRate = Math.max(1, state.usdTryRate);
  const toDisp = (tryVal: number) => (quoteCurrency === 'USD' ? tryVal / fxRate : tryVal);
  const toTry = (dispVal: number) => (quoteCurrency === 'USD' ? dispVal * fxRate : dispVal);
  const fmtDispInput = (tryVal: number) => {
    const v = toDisp(tryVal);
    return v >= 100 ? v.toFixed(2) : v.toPrecision(5);
  };

  // Reset per-symbol or per-currency defaults so inputs always match active instrument currency (₺ TRY for BIST)
  useEffect(() => {
    setCustomTvSymbol(null);
    setTpInput('');
    setSlInput('');
    setMarginCustomTry('');
    setSpotCustomTry('');
    if (activeInstrument) {
      setLimitPriceInput(fmtDispInput(activeInstrument.priceTry));
      setOcoUpperInput(fmtDispInput(activeInstrument.priceTry * 1.04));
      setOcoLowerInput(fmtDispInput(activeInstrument.priceTry * 0.96));
      setAlertPriceInput(fmtDispInput(activeInstrument.priceTry * 1.03));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSymbol, state.currency, quoteCurrency]);

  // Load REAL historical OHLCV candles for ALL asset classes (Crypto via Binance, BIST/US/FX/Commodities via Yahoo proxy)
  useEffect(() => {
    if (!activeInstrument) return;
    let cancelled = false;
    const loadCandles = async () => {
      setLoadingChart(true);
      if (state.dataFeedMode === 'binance') {
        const realRes = await fetchRealCandles(
          activeInstrument,
          timeframe,
          state.usdTryRate,
          90
        );
        if (!cancelled && realRes && realRes.candles.length > 10) {
          setCandles(realRes.candles);
          setIsRealCandleFeed(true);
          setLoadingChart(false);
          return;
        }
      }
      if (!cancelled) {
        setCandles(generateRealisticCandles(activeInstrument, timeframe, 90));
        setIsRealCandleFeed(false);
        setLoadingChart(false);
      }
    };
    loadCandles();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSymbol, timeframe, state.dataFeedMode]);

  useEffect(() => {
    if (!activeInstrument) return;
    setCandles((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      const nextClose = activeInstrument.priceTry;
      return [
        ...prev.slice(0, -1),
        {
          ...last,
          close: nextClose,
          high: Math.max(last.high, nextClose),
          low: Math.min(last.low, nextClose),
        },
      ];
    });
  }, [activeInstrument?.priceTry]);

  // Derived Pair Display Name (Native TRY for BIST/TEFAS, Binance Convention for Crypto/Global)
  const pairDisplay = useMemo(() => {
    if (!activeInstrument) return { code: 'BTCUSDT', badge: 'Sürekli', sub: 'USDⓈ-M' };
    const code = getInstrumentPairLabel(activeInstrument, marketMode, state.currency);
    if (isTryNativeInstrument(activeInstrument)) {
      return {
        code,
        badge:
          marketMode === 'spot'
            ? t('BIST Spot · ₺ TRY', 'BIST Spot · ₺ TRY')
            : t('VİOP Vadeli · ₺ TRY', 'VIOP Futures · ₺ TRY'),
        sub: `${activeInstrument.name} · ${t('Yerel TL Fiyatı', 'Native TRY Quote')}`,
      };
    }
    if (marketMode === 'spot') {
      return {
        code,
        badge: 'Spot',
        sub: activeInstrument.name,
      };
    }
    if (marketMode === 'coinm') {
      return {
        code,
        badge: 'COIN-M Sürekli',
        sub: `1 Kont = $${activeInstrument.symbol === 'BTC' ? 100 : 10}`,
      };
    }
    return {
      code,
      badge: 'USDⓈ-M Sürekli',
      sub: activeInstrument.name,
    };
  }, [activeInstrument, marketMode, state.currency, t]);

  // Realistic Mark Price, Index Price, Funding Rate & Open Interest
  const futuresMetrics = useMemo(() => {
    if (!activeInstrument) {
      return { markTry: 0, indexTry: 0, fundingRatePct: 0.01, openInterestTry: 0 };
    }
    const bias = Math.sin(activeInstrument.priceTry * 0.013) * 0.00035;
    const markTry = activeInstrument.priceTry * (1 + bias);
    const indexTry = activeInstrument.priceTry * (1 - bias * 0.6);
    const fundingRatePct =
      0.01 + Math.max(-0.04, Math.min(0.06, activeInstrument.change24h * 0.0028));
    const openInterestTry = activeInstrument.volume24h * (marketMode === 'coinm' ? 0.34 : 0.62);
    return { markTry, indexTry, fundingRatePct, openInterestTry };
  }, [activeInstrument, marketMode]);

  // Filtered Market List inside Symbol Selector Popover
  const filteredPickerMarkets = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    const list = markets.filter((m) => {
      if (q) {
        return (
          m.symbol.toLowerCase().includes(q) ||
          m.name.toLowerCase().includes(q) ||
          m.sector.toLowerCase().includes(q)
        );
      }
      if (pickerCategory === 'coinm') return COINM_PREFERRED_SYMBOLS.has(m.symbol);
      if (pickerCategory === 'favorites') return state.watchlist.includes(m.symbol);
      if (pickerCategory === 'portfolio') return Boolean(state.holdings[m.symbol]);
      return m.category === pickerCategory;
    });
    if (pickerSort === 'gainers') return [...list].sort((a, b) => b.change24h - a.change24h);
    if (pickerSort === 'losers') return [...list].sort((a, b) => a.change24h - b.change24h);
    return list;
  }, [markets, pickerSearch, pickerCategory, pickerSort, state.watchlist, state.holdings]);

  // Spot holdings list
  const holdingsList = useMemo(() => {
    return Object.values(state.holdings)
      .filter((h) => h.quantity > 0)
      .map((h) => {
        const inst = marketMap[h.symbol];
        const currentPrice = inst?.priceTry ?? h.avgCostTry;
        const marketVal = h.quantity * currentPrice;
        const costBasis = h.quantity * h.avgCostTry;
        const pnl = marketVal - costBasis;
        const pnlPct = costBasis > 0 ? (pnl / costBasis) * 100 : 0;
        return { ...h, inst, currentPrice, marketVal, pnl, pnlPct };
      })
      .sort((a, b) => b.marketVal - a.marketVal);
  }, [state.holdings, marketMap]);

  // Order Calculations (Spot + Dual-Side Futures USD-M / COIN-M)
  const effectiveSpotFeeRate = 0.001 * (1 - currentOffice.feeDiscountPct / 100);
  const maxSpendableTry = state.cashTry / (1 + effectiveSpotFeeRate);
  const parsedCustomSpotRaw = parseFloat(spotCustomTry);
  const parsedCustomSpot =
    Number.isFinite(parsedCustomSpotRaw) && parsedCustomSpotRaw > 0
      ? toTry(parsedCustomSpotRaw)
      : NaN;
  const spotBuyAmountTry =
    spotSide === 'buy' && Number.isFinite(parsedCustomSpot) && parsedCustomSpot > 0
      ? Math.min(maxSpendableTry, parsedCustomSpot)
      : maxSpendableTry * (spotPct / 100);
  const spotSellGrossTry =
    (activeHolding?.quantity ?? 0) * (spotPct / 100) * (activeInstrument?.priceTry ?? 0);
  const spotEffectiveFee =
    spotSide === 'buy'
      ? spotBuyAmountTry * effectiveSpotFeeRate
      : spotSellGrossTry * effectiveSpotFeeRate;
  const spotTotalDisplay =
    spotSide === 'buy'
      ? spotBuyAmountTry + spotEffectiveFee
      : Math.max(0, spotSellGrossTry - spotEffectiveFee);
  const spotQuantityPreview =
    spotSide === 'buy'
      ? activeInstrument && activeInstrument.priceTry > 0
        ? spotBuyAmountTry / activeInstrument.priceTry
        : 0
      : (activeHolding?.quantity ?? 0) * (spotPct / 100);

  const effectiveFuturesFeeRate = 0.0005 * (1 - currentOffice.feeDiscountPct / 100);
  const parsedCustomMarginRaw = parseFloat(marginCustomTry);
  const parsedCustomMargin =
    Number.isFinite(parsedCustomMarginRaw) && parsedCustomMarginRaw > 0
      ? toTry(parsedCustomMarginRaw)
      : NaN;
  const rawFuturesMargin =
    Number.isFinite(parsedCustomMargin) && parsedCustomMargin > 0
      ? parsedCustomMargin
      : state.cashTry * (marginPct / 100);
  const futuresMarginTry = Math.min(
    state.cashTry / (1 + leverage * effectiveFuturesFeeRate),
    Math.max(0, rawFuturesMargin)
  );
  const coinCollateralQty =
    activeInstrument && activeInstrument.priceTry > 0
      ? state.cashTry / activeInstrument.priceTry
      : 0;
  const coinContractUnitUsd = activeInstrument?.symbol === 'BTC' ? 100 : 10;
  const estimatedContracts = Math.max(
    1,
    Math.round((futuresMarginTry * leverage) / Math.max(1, state.usdTryRate) / coinContractUnitUsd)
  );

  const rawTpNum = enableTpSl && tpInput ? parseFloat(tpInput) : NaN;
  const rawSlNum = enableTpSl && slInput ? parseFloat(slInput) : NaN;
  const rawLimitNum = limitPriceInput ? parseFloat(limitPriceInput) : NaN;

  const parsedTp = Number.isFinite(rawTpNum) && rawTpNum > 0 ? toTry(rawTpNum) : undefined;
  const parsedSl = Number.isFinite(rawSlNum) && rawSlNum > 0 ? toTry(rawSlNum) : undefined;
  const parsedLimitPrice =
    Number.isFinite(rawLimitNum) && rawLimitNum > 0 ? toTry(rawLimitNum) : undefined;

  const entryRefPrice =
    orderType === 'limit' && parsedLimitPrice && parsedLimitPrice > 0
      ? parsedLimitPrice
      : activeInstrument?.priceTry ?? 1;

  const longPreview = useMemo(
    () =>
      calculateLiquidationMetrics({
        side: 'LONG',
        entryPrice: entryRefPrice,
        leverage,
        margin: Math.max(100, futuresMarginTry),
        marginMode,
        walletBalance: state.cashTry,
        takeProfit: activeSideBias === 'LONG' ? parsedTp : undefined,
        stopLoss: activeSideBias === 'LONG' ? parsedSl : undefined,
      }),
    [entryRefPrice, leverage, futuresMarginTry, marginMode, state.cashTry, activeSideBias, parsedTp, parsedSl]
  );

  const shortPreview = useMemo(
    () =>
      calculateLiquidationMetrics({
        side: 'SHORT',
        entryPrice: entryRefPrice,
        leverage,
        margin: Math.max(100, futuresMarginTry),
        marginMode,
        walletBalance: state.cashTry,
        takeProfit: activeSideBias === 'SHORT' ? parsedTp : undefined,
        stopLoss: activeSideBias === 'SHORT' ? parsedSl : undefined,
      }),
    [entryRefPrice, leverage, futuresMarginTry, marginMode, state.cashTry, activeSideBias, parsedTp, parsedSl]
  );

  // Live Account Margin Ratio & Unrealized PnL (Binance Margin Ratio Card)
  const accountHealth = useMemo(() => {
    let totalMargin = 0;
    let totalNotional = 0;
    let totalUnrealizedPnl = 0;
    for (const pos of state.positions) {
      const m = marketMap[pos.symbol];
      const mark = m?.priceTry ?? pos.entryPriceTry;
      const diff = pos.side === 'LONG' ? mark - pos.entryPriceTry : pos.entryPriceTry - mark;
      totalUnrealizedPnl += diff * pos.quantity;
      totalMargin += pos.marginTry;
      totalNotional += pos.notionalTry;
    }
    const maintenanceMargin = totalNotional * 0.005;
    const marginBalance = Math.max(1, state.cashTry + totalMargin + totalUnrealizedPnl);
    const marginRatioPct =
      totalNotional > 0 ? Math.min(100, (maintenanceMargin / marginBalance) * 100) : 0;
    return {
      totalMargin,
      totalNotional,
      totalUnrealizedPnl,
      maintenanceMargin,
      marginBalance,
      marginRatioPct,
    };
  }, [state.positions, state.cashTry, marketMap]);

  const activeSymbolPos = state.positions.find((p) => p.symbol === activeInstrument?.symbol);

  const applyQuickTpSl = (side: PositionSide, tpPct: number, slPct: number) => {
    if (!activeInstrument) return;
    setActiveSideBias(side);
    setEnableTpSl(true);
    const p = entryRefPrice;
    const tp = side === 'LONG' ? p * (1 + tpPct / 100) : p * (1 - tpPct / 100);
    const sl = side === 'LONG' ? p * (1 - slPct / 100) : p * (1 + slPct / 100);
    setTpInput(fmtDispInput(tp));
    setSlInput(fmtDispInput(sl));
  };

  const applyQuickOcoBand = (upPct: number, dnPct: number) => {
    if (!activeInstrument) return;
    const p = activeInstrument.priceTry;
    setOcoUpperInput(fmtDispInput(p * (1 + upPct / 100)));
    setOcoLowerInput(fmtDispInput(p * (1 - dnPct / 100)));
  };

  const handleSubmitSpotOrder = () => {
    if (!activeInstrument) return;
    if (orderType === 'market') {
      if (spotSide === 'buy') {
        buySpot(activeInstrument.symbol, spotBuyAmountTry);
      } else {
        sellSpot(activeInstrument.symbol, spotPct);
      }
      setDeskTab('balances');
    } else if (orderType === 'limit' && parsedLimitPrice && parsedLimitPrice > 0) {
      placeLimitOrder({
        symbol: activeInstrument.symbol,
        mode: 'spot',
        side: spotSide === 'buy' ? 'BUY' : 'SELL',
        limitPriceTry: parsedLimitPrice,
        amountTry: spotSide === 'buy' ? spotBuyAmountTry : spotSellGrossTry,
        sellFractionPct: spotSide === 'sell' ? spotPct : undefined,
        leverage: 1,
        marginMode: 'isolated',
      });
      setDeskTab('orders');
    } else if (orderType === 'oco') {
      const upperRaw = parseFloat(ocoUpperInput);
      const lowerRaw = parseFloat(ocoLowerInput);
      if (Number.isFinite(upperRaw) && Number.isFinite(lowerRaw) && upperRaw > 0 && lowerRaw > 0) {
        const ok = placeOcoOrder({
          symbol: activeInstrument.symbol,
          mode: 'spot',
          side: spotSide === 'buy' ? 'BUY' : 'SELL',
          upperPriceTry: toTry(upperRaw),
          lowerPriceTry: toTry(lowerRaw),
          amountTry: spotSide === 'buy' ? spotBuyAmountTry : spotSellGrossTry,
          sellFractionPct: spotSide === 'sell' ? spotPct : undefined,
          leverage: 1,
          marginMode: 'isolated',
        });
        if (ok) setDeskTab('orders');
      }
    }
  };

  const handleSubmitFuturesSide = (side: PositionSide) => {
    if (!activeInstrument) return;
    setActiveSideBias(side);
    const contractType: FuturesContractType = marketMode === 'coinm' ? 'coinm' : 'usdm';

    // Reduce-Only helper: if user checked Reduce-Only and has an opposite open position on this symbol, close 50% of it
    if (reduceOnly) {
      const opposite = state.positions.find(
        (p) => p.symbol === activeInstrument.symbol && p.side !== side
      );
      if (opposite) {
        closePartialPosition(opposite.id, Math.max(25, Math.min(100, marginPct || 50)));
        setDeskTab('positions');
        return;
      }
    }

    const validTp =
      parsedTp &&
      ((side === 'LONG' && parsedTp > entryRefPrice) ||
        (side === 'SHORT' && parsedTp < entryRefPrice))
        ? parsedTp
        : undefined;
    const validSl =
      parsedSl &&
      ((side === 'LONG' && parsedSl < entryRefPrice) ||
        (side === 'SHORT' && parsedSl > entryRefPrice))
        ? parsedSl
        : undefined;

    if (orderType === 'market') {
      const ok = openLeveragedPosition({
        symbol: activeInstrument.symbol,
        side,
        leverage,
        marginTry: futuresMarginTry,
        marginMode,
        contractType,
        takeProfitTry: validTp,
        stopLossTry: validSl,
        trailingStopPct: enableTpSl && trailingStopPct > 0 ? trailingStopPct : undefined,
      });
      if (ok) {
        setTpInput('');
        setSlInput('');
        setDeskTab('positions');
      }
    } else if (orderType === 'limit' && parsedLimitPrice && parsedLimitPrice > 0) {
      const ok = placeLimitOrder({
        symbol: activeInstrument.symbol,
        mode: 'futures',
        side,
        limitPriceTry: parsedLimitPrice,
        amountTry: futuresMarginTry,
        leverage,
        marginMode,
        takeProfitTry: validTp,
        stopLossTry: validSl,
      });
      if (ok) {
        setTpInput('');
        setSlInput('');
        setDeskTab('orders');
      }
    } else if (orderType === 'oco') {
      const upperRaw = parseFloat(ocoUpperInput);
      const lowerRaw = parseFloat(ocoLowerInput);
      if (Number.isFinite(upperRaw) && Number.isFinite(lowerRaw) && upperRaw > 0 && lowerRaw > 0) {
        const ok = placeOcoOrder({
          symbol: activeInstrument.symbol,
          mode: 'futures',
          side,
          upperPriceTry: toTry(upperRaw),
          lowerPriceTry: toTry(lowerRaw),
          amountTry: futuresMarginTry,
          leverage,
          marginMode,
        });
        if (ok) setDeskTab('orders');
      }
    }
  };

  // Pro Keyboard Trading Hotkeys (Shift+L Long, Shift+S Short, Shift+X Close, Shift+B Breakeven, 1-6 Timeframe)
  const hotkeyActionsRef = useRef({
    long: () => {},
    short: () => {},
    closeActive: () => {},
    breakevenActive: () => {},
  });
  hotkeyActionsRef.current = {
    long: () => {
      if (marketMode !== 'spot') handleSubmitFuturesSide('LONG');
    },
    short: () => {
      if (marketMode !== 'spot') handleSubmitFuturesSide('SHORT');
    },
    closeActive: () => {
      if (activeSymbolPos) closeLeveragedPosition(activeSymbolPos.id);
    },
    breakevenActive: () => {
      if (activeSymbolPos) {
        updatePositionTpSl(
          activeSymbolPos.id,
          activeSymbolPos.takeProfitTry,
          activeSymbolPos.entryPriceTry,
          activeSymbolPos.trailingStopPct
        );
      }
    },
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.shiftKey) {
        const k = e.key.toUpperCase();
        if (k === 'L') {
          e.preventDefault();
          hotkeyActionsRef.current.long();
        } else if (k === 'S') {
          e.preventDefault();
          hotkeyActionsRef.current.short();
        } else if (k === 'X') {
          e.preventDefault();
          hotkeyActionsRef.current.closeActive();
        } else if (k === 'B') {
          e.preventDefault();
          hotkeyActionsRef.current.breakevenActive();
        }
        return;
      }

      if (e.key >= '1' && e.key <= '6') {
        const tf = TIMEFRAMES[Number(e.key) - 1];
        if (tf) setTimeframe(tf);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleQuickMarketMode = (nextMode: TerminalMarketMode) => {
    setMarketMode(nextMode);
    if (nextMode === 'coinm') {
      setPickerCategory('coinm');
      if (!COINM_PREFERRED_SYMBOLS.has(selectedSymbol)) {
        onSelectSymbol('BTC');
      }
    } else if (nextMode === 'scalp') {
      setChartEngine('pro');
      setShowScalpDeck(true);
      if (timeframe !== '1m' && timeframe !== '5m') {
        setTimeframe('5m');
      }
    }
  };

  const liveZones = useMemo(() => computeTradeZoneAnalysis(candles), [candles]);

  const handleQuickScalpOrder = (side: PositionSide) => {
    if (!activeInstrument) return;
    const safeLev = Math.min(allowedMaxLeverage, Math.max(1, scalpLeverage));
    const marginTry = Math.max(1000, Math.floor((state.cashTry * scalpMarginPct) / 100));
    const price = activeInstrument.priceTry;
    const atrVal = liveZones?.atr ?? price * Math.max(0.004, activeInstrument.volatility * 0.35);

    const autoSl =
      side === 'LONG'
        ? Math.max(0.000001, price - atrVal * 1.15)
        : price + atrVal * 1.15;
    const autoTp =
      side === 'LONG'
        ? price + atrVal * 1.95
        : Math.max(0.000001, price - atrVal * 1.95);

    const ok = openLeveragedPosition({
      symbol: activeInstrument.symbol,
      side,
      leverage: safeLev,
      marginTry,
      marginMode: 'isolated',
      contractType: 'usdm',
      takeProfitTry: scalpAutoSlTp ? autoTp : undefined,
      stopLossTry: scalpAutoSlTp ? autoSl : undefined,
    });
    if (ok) {
      setDeskTab('positions');
    }
  };

  if (!activeInstrument) return null;

  const isUp = activeInstrument.change24h >= 0;
  const closedTrades = state.trades.filter((t) => t.realizedPnlTry !== 0);
  const winTrades = closedTrades.filter((t) => t.realizedPnlTry > 0).length;
  const trainingWinRate =
    closedTrades.length > 0 ? Math.round((winTrades / closedTrades.length) * 100) : 0;
  const latestWhale = liveWhaleTrades[0] ?? null;

  return (
    <div className="space-y-2.5 pb-16 xl:pb-0">
      {/* REAL-DATA TRAINING SIMULATOR BAR + LIVE BINANCE WHALE TICKER */}
      <div className="bg-white border border-slate-200 rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2.5 shadow-xs">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-extrabold">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Gerçek Veri · Sanal Antrenman</span>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-mono tabular-nums">
            <div>
              <span className="font-sans text-[10px] text-slate-500 mr-1">Başarı:</span>
              <strong className="text-slate-900">%{trainingWinRate}</strong>
            </div>
            <div>
              <span className="font-sans text-[10px] text-slate-500 mr-1">Açık K/Z:</span>
              <strong
                className={
                  leveragedMetrics.totalUnrealizedPnl >= 0 ? 'text-emerald-600' : 'text-rose-600'
                }
              >
                {leveragedMetrics.totalUnrealizedPnl >= 0 ? '+' : ''}
                {formatMoney(
                  leveragedMetrics.totalUnrealizedPnl,
                  state.currency,
                  state.usdTryRate,
                  true
                )}
              </strong>
            </div>
            <div className="hidden sm:block">
              <span className="font-sans text-[10px] text-slate-500 mr-1">Toplam K/Z:</span>
              <strong
                className={
                  earningsBreakdown.tradingRealizedPnlTry >= 0
                    ? 'text-emerald-600'
                    : 'text-rose-600'
                }
              >
                {earningsBreakdown.tradingRealizedPnlTry >= 0 ? '+' : ''}
                {formatMoney(
                  earningsBreakdown.tradingRealizedPnlTry,
                  state.currency,
                  state.usdTryRate,
                  true
                )}
              </strong>
            </div>
          </div>
        </div>

        {/* Live Real Binance Whale Block Ticker */}
        {latestWhale ? (
          <button
            type="button"
            onClick={() => onSelectSymbol(latestWhale.symbol)}
            className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-[11px] font-mono tabular-nums transition-colors cursor-pointer max-w-full"
            title="Gerçek Binance aggTrades blok emri — pariteye geç"
          >
            <span
              className={`px-1.5 py-0.5 rounded text-[9px] font-sans font-extrabold ${
                latestWhale.side === 'BUY'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-rose-600 text-white'
              }`}
            >
              {latestWhale.side === 'BUY' ? 'BALİNA ALIM' : 'BALİNA SATIŞ'}
            </span>
            <span className="font-sans font-extrabold text-slate-900">{latestWhale.symbol}</span>
            <span className="font-bold text-amber-800">
              ${Math.round(latestWhale.notionalUsd).toLocaleString('tr-TR')}
            </span>
            <span className="hidden md:inline text-[10px] text-slate-500">
              #{latestWhale.aggTradeId}
            </span>
          </button>
        ) : (
          <span className="text-[11px] text-slate-500 font-semibold">
            {binanceConnected ? 'Binance emir akışı izleniyor' : 'Piyasa akışı aktif'}
          </span>
        )}
      </div>

      {/* 1:1 BINANCE FUTURES TOP CONTRACT BAR (USDⓈ-M / COIN-M / SPOT + TICKER TELEMETRY) */}
      <div className="bg-[#181A20] border border-[#2B3139] rounded-xl relative z-20">
        {/* Row 1: Contract Type Switcher (USDⓈ-M Futures · COIN-M Futures · Scalp · Spot) */}
        <div className="px-3 py-2 border-b border-[#2B3139] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 bg-[#0B0E11] p-0.5 rounded-lg border border-[#2B3139] flex-wrap">
            {(
              [
                { id: 'usdm', label: t('USDⓈ-M Vadeli', 'USDⓈ-M Futures'), tag: 'USDT' },
                { id: 'coinm', label: t('COIN-M Vadeli', 'COIN-M Futures'), tag: 'COIN' },
                { id: 'scalp', label: t('Scalp İşlem', 'Scalp Desk'), tag: '1m/5m' },
                { id: 'spot', label: 'Spot', tag: '1x' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleQuickMarketMode(m.id)}
                className={`px-2.5 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  marketMode === m.id
                    ? m.id === 'scalp'
                      ? 'bg-emerald-500 text-[#0B0E11]'
                      : 'gold-gradient text-[#0B0E11]'
                    : 'text-[#848E9C] hover:text-[#EAECEF]'
                }`}
              >
                {m.id === 'scalp' && <Zap className="w-3.5 h-3.5 shrink-0" />}
                <span>{m.label}</span>
                <span
                  className={`hidden sm:inline font-mono text-[9px] px-1 py-0.5 rounded leading-none ${
                    marketMode === m.id
                      ? 'bg-[#0B0E11]/15 text-[#0B0E11]'
                      : 'bg-[#181A20] text-[#848E9C]'
                  }`}
                >
                  {m.tag}
                </span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#848E9C]">
            <span className="px-2 py-1 rounded-md bg-emerald-500/15 border border-[#0ECB81]/40 text-[#0ECB81] font-mono text-[10px] font-extrabold">
              {t('DEMO İŞLEM · 1:1 GERÇEK CANLI VERİ', 'DEMO TRADING · 1:1 LIVE DATA')}
            </span>
            <button
              type="button"
              onClick={() => {
                void engine.syncFullBinanceUniverse();
              }}
              className="px-2.5 py-1 rounded-md bg-[#0B0E11] hover:bg-[#1E2329] border border-[#FCD535]/45 text-[#FCD535] font-mono text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
              title={t('Binance üzerindeki tüm aktif USDT paritelerini 1:1 gerçek fiyatlarla indir', 'Load all live Binance USDT pairs 1:1')}
            >
              <RefreshCw className="w-3 h-3" />
              <span>
                {markets.filter((m) => m.category === 'crypto').length}{' '}
                {t('Binance Paritesi', 'Binance Pairs')}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                document
                  .getElementById('pair-comments-section')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="px-2.5 py-1 rounded-md bg-[#0B0E11] hover:bg-[#1E2329] border border-[#2B3139] hover:border-[#FCD535]/50 text-[#EAECEF] text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
            >
              <MessageSquare className="w-3 h-3 text-[#FCD535]" />
              <span>{t('Yorumlar & Analiz', 'Comments & Analysis')}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenTab?.('portfolio')}
              className="hidden xl:flex text-[#FCD535] hover:underline font-semibold items-center gap-1 cursor-pointer"
            >
              {t('Likidasyon Riski', 'Liquidation Risk')}
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Row 2: Symbol Selector Trigger + Binance Futures 24h Mark / Index / Funding / OI Strip */}
        <div className="px-3 py-2.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Left: Clickable Pair Picker + Big Live Price */}
          <div className="flex items-center justify-between lg:justify-start gap-4 flex-wrap">
            <div ref={pickerRef} className="relative">
              <button
                type="button"
                onClick={() => setPickerOpen((v) => !v)}
                className="flex items-center gap-2.5 px-2.5 py-1.5 -ml-1 rounded-lg hover:bg-[#1E2329] transition-colors cursor-pointer text-left"
              >
                <AssetIcon
                  symbol={activeInstrument.symbol}
                  category={activeInstrument.category}
                  size="sm"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-display font-extrabold text-base sm:text-lg text-[#EAECEF] leading-none">
                      {pairDisplay.code}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#848E9C] transition-transform ${
                        pickerOpen ? 'rotate-180 text-[#FCD535]' : ''
                      }`}
                    />
                  </div>
                  <div className="text-[10px] text-[#848E9C] font-medium mt-0.5 flex items-center gap-1.5">
                    <span className="text-[#FCD535] font-semibold">{pairDisplay.badge}</span>
                    <span>·</span>
                    <span className="truncate max-w-[130px]">{pairDisplay.sub}</span>
                  </div>
                </div>
              </button>

              {/* Searchable Binance Contract Selector Popover */}
              {pickerOpen && (
                <div className="absolute left-0 top-full mt-2 w-[min(92vw,420px)] bg-[#181A20] border border-[#2B3139] rounded-xl shadow-2xl p-3 space-y-2.5 z-50">
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#848E9C] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={pickerSearch}
                      onChange={(e) => setPickerSearch(e.target.value)}
                      placeholder={`${markets.length}+ parite ara (BTC, ETH, THYAO, XAUUSD)...`}
                      autoFocus
                      className="w-full bg-[#0B0E11] border border-[#2B3139] rounded-lg pl-9 pr-8 py-2 text-xs text-[#EAECEF] placeholder-[#848E9C] focus:outline-none focus:border-[#FCD535]"
                    />
                    {pickerSearch && (
                      <button
                        type="button"
                        onClick={() => setPickerSearch('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#848E9C] hover:text-white cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Category Tabs */}
                  <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
                    {(
                      [
                        { id: 'crypto', label: 'USDⓈ-M' },
                        { id: 'coinm', label: 'COIN-M' },
                        { id: 'bist', label: 'BIST 100' },
                        { id: 'global', label: 'ABD & FX' },
                        { id: 'commodity', label: 'Altın/Döviz' },
                        { id: 'fund', label: 'Fonlar' },
                        { id: 'favorites', label: '★ Fav' },
                        { id: 'portfolio', label: 'Cüzdan' },
                      ] as const
                    ).map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setPickerCategory(cat.id);
                          setPickerSearch('');
                          if (cat.id === 'coinm') setMarketMode('coinm');
                        }}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                          pickerCategory === cat.id
                            ? 'bg-[#2B3139] text-[#FCD535]'
                            : 'text-[#848E9C] hover:text-[#EAECEF]'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  {/* Sort Row */}
                  <div className="flex items-center justify-between text-[10px] text-[#848E9C] px-1">
                    <span>Kontrat ({filteredPickerMarkets.length})</span>
                    <div className="flex items-center gap-2">
                      {(
                        [
                          { id: 'popular', label: 'Popüler' },
                          { id: 'gainers', label: 'Yükselen' },
                          { id: 'losers', label: 'Düşen' },
                        ] as const
                      ).map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setPickerSort(s.id)}
                          className={`cursor-pointer font-semibold ${
                            pickerSort === s.id ? 'text-[#FCD535]' : 'hover:text-[#EAECEF]'
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Scrollable Pair List */}
                  <div className="max-h-[340px] overflow-y-auto divide-y divide-[#2B3139]/50">
                    {filteredPickerMarkets.length === 0 ? (
                      <div className="py-8 text-center text-xs text-[#848E9C]">
                        Aramaya uygun parite bulunamadı.
                      </div>
                    ) : (
                      filteredPickerMarkets.map((m) => {
                        const mUp = m.change24h >= 0;
                        const selected = m.symbol === activeInstrument.symbol;
                        const starred = state.watchlist.includes(m.symbol);
                        const suffix = isTryNativeInstrument(m)
                          ? '/TRY'
                          : marketMode === 'coinm'
                          ? 'USD CM'
                          : marketMode === 'spot'
                          ? ''
                          : 'USDT';
                        return (
                          <div
                            key={m.symbol}
                            onClick={() => {
                              onSelectSymbol(m.symbol);
                              setPickerOpen(false);
                            }}
                            className={`py-2 px-2 flex items-center justify-between gap-2 rounded-lg cursor-pointer transition-colors ${
                              selected ? 'bg-[#2B3139]' : 'hover:bg-[#1E2329]'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleWatchlist(m.symbol);
                                }}
                                className="text-[#848E9C] hover:text-[#FCD535] cursor-pointer shrink-0"
                                aria-label="Favori"
                              >
                                <Star
                                  className={`w-3.5 h-3.5 ${
                                    starred ? 'fill-[#FCD535] text-[#FCD535]' : ''
                                  }`}
                                />
                              </button>
                              <AssetIcon symbol={m.symbol} category={m.category} size="xs" />
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-[#EAECEF] flex items-center gap-1.5">
                                  <span>
                                    {m.symbol}
                                    <span className="text-[#848E9C] font-normal">{suffix}</span>
                                  </span>
                                  <span className="font-mono text-[9px] text-[#FCD535]">
                                    {m.maxLeverage}x
                                  </span>
                                </div>
                                <div className="text-[10px] text-[#848E9C] truncate max-w-[140px]">
                                  {m.name}
                                </div>
                              </div>
                            </div>
                            <div className="text-right font-mono tabular-nums shrink-0">
                              <div className="text-xs font-semibold text-[#EAECEF]">
                                {formatInstrumentPrice(m.priceTry, m, state.currency, state.usdTryRate)}
                              </div>
                              <div
                                className={`text-[10px] font-bold ${
                                  mUp ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                                }`}
                              >
                                {formatPct(m.change24h)}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Live Last Price + Star */}
            <div className="flex items-center gap-3">
              <div className="font-mono tabular-nums">
                <div
                  className={`text-xl sm:text-2xl font-bold leading-none ${
                    isUp ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                  }`}
                >
                  {formatPrice(activeInstrument.priceTry, quoteCurrency, state.usdTryRate)}
                </div>
                <div className="text-[11px] text-[#848E9C] mt-0.5 flex items-center gap-1.5 flex-wrap">
                  <span className={`font-semibold ${isUp ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>
                    {formatPct(activeInstrument.change24h)}
                  </span>
                  {isTryNative && state.currency === 'USD' && (
                    <>
                      <span>·</span>
                      <span className="text-[#FCD535] font-semibold">
                        ≈ {formatPrice(activeInstrument.priceTry, 'USD', state.usdTryRate)}
                      </span>
                    </>
                  )}
                  <span>·</span>
                  <span>{allowedMaxLeverage}x Maks</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => toggleWatchlist(activeInstrument.symbol)}
                className="p-1.5 rounded-lg bg-[#0B0E11] border border-[#2B3139] hover:border-[#FCD535]/60 text-[#848E9C] hover:text-[#FCD535] cursor-pointer"
                title="Favorilere ekle/çıkar"
                aria-label="Favori"
              >
                <Star className={`w-4 h-4 ${isStarred ? 'fill-[#FCD535] text-[#FCD535]' : ''}`} />
              </button>
            </div>
          </div>

          {/* Right: Real Binance Futures Telemetry Ribbon (Scrollable on Portrait Mobile) */}
          <div className="flex items-center gap-4 sm:gap-5 overflow-x-auto no-scrollbar pt-2 lg:pt-0 border-t lg:border-t-0 border-[#2B3139] text-[11px] font-mono tabular-nums">
            {marketMode !== 'spot' && (
              <>
                <div className="shrink-0">
                  <div className="font-sans text-[10px] text-[#848E9C]">Gösterge (Mark)</div>
                  <div className="text-[#EAECEF] font-semibold">
                    {formatPrice(futuresMetrics.markTry, quoteCurrency, state.usdTryRate)}
                  </div>
                </div>
                <div className="shrink-0">
                  <div className="font-sans text-[10px] text-[#848E9C]">Endeks</div>
                  <div className="text-[#EAECEF] font-semibold">
                    {formatPrice(futuresMetrics.indexTry, quoteCurrency, state.usdTryRate)}
                  </div>
                </div>
                <div className="shrink-0">
                  <div className="font-sans text-[10px] text-[#848E9C]">Fonlama / Geri Sayım</div>
                  <div className="text-[#FCD535] font-semibold">
                    {futuresMetrics.fundingRatePct >= 0 ? '+' : ''}%
                    {futuresMetrics.fundingRatePct.toFixed(4)}{' '}
                    <span className="text-[#EAECEF] font-normal">/ {fundingCountdown}</span>
                  </div>
                </div>
              </>
            )}
            <div className="shrink-0">
              <div className="font-sans text-[10px] text-[#848E9C]">24s Yüksek</div>
              <div className="text-[#EAECEF] font-semibold">
                {formatPrice(activeInstrument.high24h, quoteCurrency, state.usdTryRate)}
              </div>
            </div>
            <div className="shrink-0">
              <div className="font-sans text-[10px] text-[#848E9C]">24s Düşük</div>
              <div className="text-[#EAECEF] font-semibold">
                {formatPrice(activeInstrument.low24h, quoteCurrency, state.usdTryRate)}
              </div>
            </div>
            <div className="shrink-0">
              <div className="font-sans text-[10px] text-[#848E9C]">24s Hacim</div>
              <div className="text-[#EAECEF] font-semibold">
                {formatMoney(activeInstrument.volume24h, state.currency, state.usdTryRate, true)}
              </div>
            </div>
            {marketMode !== 'spot' && (
              <div className="shrink-0">
                <div className="font-sans text-[10px] text-[#848E9C]">Açık Faiz (OI)</div>
                <div className="text-[#EAECEF] font-semibold">
                  {formatMoney(futuresMetrics.openInterestTry, state.currency, state.usdTryRate, true)}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* PORTRAIT / MOBILE NATIVE BINANCE APP PANE SWITCHER (< xl) */}
      <div className="xl:hidden grid grid-cols-4 gap-1 bg-[#181A20] border border-[#2B3139] p-1 rounded-xl">
        {(
          [
            { id: 'chart', label: 'Grafik' },
            { id: 'book', label: 'Emir Defteri' },
            { id: 'trade', label: 'İşlem Yap' },
            { id: 'positions', label: `Pozisyon (${state.positions.length})` },
          ] as const
        ).map((pane) => (
          <button
            key={pane.id}
            type="button"
            onClick={() => setMobilePane(pane.id)}
            className={`py-2 px-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap truncate ${
              mobilePane === pane.id
                ? 'bg-[#2B3139] text-[#FCD535]'
                : 'text-[#848E9C] hover:text-[#EAECEF]'
            }`}
          >
            {pane.label}
          </button>
        ))}
      </div>

      {/* MAIN 1:1 BINANCE FUTURES WORKSPACE GRID: CHART (7) + ORDER BOOK (2) + ORDER TICKET (3) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-2.5 items-start">
        {/* ZONE A (7 Cols on Landscape): Chart + Full-Width Binance Bottom Positions Desk */}
        <div className="xl:col-span-7 space-y-2.5">
          {/* Chart Panel (Always visible on desktop, visible on mobile when mobilePane === 'chart') */}
          <div
            className={`${
              mobilePane === 'chart' ? 'block' : 'hidden xl:block'
            } bg-[#181A20] border border-[#2B3139] rounded-xl p-3 space-y-2.5`}
          >
            {/* Single Clean Chart Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <div className="flex items-center bg-[#0B0E11] p-0.5 rounded-lg border border-[#2B3139]">
                  <button
                    type="button"
                    onClick={() => setChartEngine('pro')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                      chartEngine === 'pro'
                        ? 'gold-gradient text-[#0B0E11]'
                        : 'text-[#848E9C] hover:text-[#EAECEF]'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {t('Pro Bölgeler & İndikatör', 'Pro Zones & Indicators')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartEngine('tradingview')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                      chartEngine === 'tradingview'
                        ? 'bg-[#2B3139] text-[#FCD535]'
                        : 'text-[#848E9C] hover:text-[#EAECEF]'
                    }`}
                  >
                    <CandlestickChart className="w-3.5 h-3.5" />
                    TradingView
                  </button>
                </div>

                <div className="flex items-center bg-[#0B0E11] p-0.5 rounded-lg border border-[#2B3139]">
                  {TIMEFRAMES.map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => setTimeframe(tf)}
                      className={`px-2 py-1 rounded-md text-[11px] font-mono font-semibold cursor-pointer ${
                        timeframe === tf
                          ? 'bg-[#2B3139] text-[#FCD535]'
                          : 'text-[#848E9C] hover:text-[#EAECEF]'
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowScalpDeck((v) => !v)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                    showScalpDeck
                      ? 'bg-[#0ECB81]/15 border-[#0ECB81]/60 text-[#0ECB81]'
                      : 'bg-[#0B0E11] border-[#2B3139] text-[#EAECEF]'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  {t('Scalp Alanı', 'Scalp Deck')}
                </button>
                <button
                  type="button"
                  onClick={() => setHotkeysOpen((v) => !v)}
                  className={`px-2 py-1 rounded-lg border text-[11px] font-semibold flex items-center gap-1 cursor-pointer ${
                    hotkeysOpen
                      ? 'bg-[#2B3139] border-[#FCD535] text-[#FCD535]'
                      : 'bg-[#0B0E11] border-[#2B3139] text-[#EAECEF] hover:border-[#FCD535]/50'
                  }`}
                  title={t('Klavye İşlem Kısayolları', 'Keyboard Trading Hotkeys')}
                >
                  <Keyboard className="w-3.5 h-3.5 text-[#FCD535]" />
                  <span className="hidden sm:inline">{t('Kısayol', 'Keys')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAlertPopoverOpen((v) => !v)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer ${
                    alertPopoverOpen
                      ? 'bg-[#2B3139] border-[#FCD535] text-[#FCD535]'
                      : 'bg-[#0B0E11] border-[#2B3139] text-[#EAECEF] hover:border-[#FCD535]/50'
                  }`}
                >
                  <Bell className="w-3.5 h-3.5 text-[#FCD535]" />
                  {t('Alarm', 'Alert')}
                </button>
              </div>
            </div>

            {hotkeysOpen && (
              <div className="p-2.5 rounded-lg bg-[#0B0E11] border border-[#FCD535]/40 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex flex-wrap items-center gap-2 font-mono">
                  <span className="text-[#848E9C] font-sans font-bold">
                    {t('Pro Kısayollar:', 'Pro Hotkeys:')}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[#181A20] border border-[#2B3139] text-[#0ECB81]">
                    Shift+L {t('Long', 'Long')}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[#181A20] border border-[#2B3139] text-[#F6465D]">
                    Shift+S {t('Short', 'Short')}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[#181A20] border border-[#2B3139] text-[#FCD535]">
                    Shift+B {t('Başabaş SL', 'Breakeven')}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[#181A20] border border-[#2B3139] text-[#EAECEF]">
                    Shift+X {t('Kapat', 'Close')}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[#181A20] border border-[#2B3139] text-[#B7BDC6]">
                    1–6 {t('Periyot', 'Timeframe')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setHotkeysOpen(false)}
                  className="text-[#848E9C] hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {alertPopoverOpen && (
              <div className="p-2.5 rounded-lg bg-[#0B0E11] border border-[#FCD535]/40 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-[#EAECEF]">
                  <strong className="text-[#FCD535]">{activeInstrument.symbol}</strong> {t('fiyat alarmı:', 'price alert:')}
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="any"
                    value={alertPriceInput}
                    onChange={(e) => setAlertPriceInput(e.target.value)}
                    placeholder={`${t('Hedef', 'Target')} ${currSymbol}`}
                    className="w-32 bg-[#181A20] border border-[#2B3139] rounded-lg px-2.5 py-1.5 font-mono text-xs text-[#EAECEF] focus:outline-none focus:border-[#FCD535]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const target = parseFloat(alertPriceInput);
                      if (Number.isFinite(target) && target > 0) {
                        addPriceAlert(activeInstrument.symbol, toTry(target));
                        setAlertPopoverOpen(false);
                        setDeskTab('alerts');
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg gold-gradient text-[#0B0E11] font-bold text-xs cursor-pointer"
                  >
                    {t('Kur', 'Set')}
                  </button>
                </div>
              </div>
            )}

            {chartEngine === 'tradingview' ? (
              <TradingViewWidget
                instrument={activeInstrument}
                timeframe={timeframe}
                customTvSymbol={customTvSymbol}
                onChangeCustomTvSymbol={setCustomTvSymbol}
                height={430}
              />
            ) : loadingChart && candles.length === 0 ? (
              <div className="h-[430px] rounded-xl bg-[#0B0E11] border border-[#2B3139] flex items-center justify-center text-xs text-[#848E9C]">
                {t('Gerçek piyasa mum verileri yükleniyor...', 'Loading real market OHLCV candles...')}
              </div>
            ) : (
              <TradingChart
                symbol={activeInstrument.symbol}
                candles={candles}
                currency={quoteCurrency}
                usdTryRate={state.usdTryRate}
                avgCostTry={activeHolding?.avgCostTry}
                liquidationPriceTry={activeSymbolPos?.liquidationPriceTry}
                takeProfitTry={activeSymbolPos?.takeProfitTry ?? parsedTp}
                stopLossTry={activeSymbolPos?.stopLossTry ?? parsedSl}
                height={365}
                onApplyAutoLevels={({ side, slTry, tpTry }) => {
                  setActiveSideBias(side);
                  setEnableTpSl(true);
                  setSlInput(fmtDispInput(slTry));
                  setTpInput(fmtDispInput(tpTry));
                  setMobilePane('trade');
                }}
              />
            )}

            {/* DEDICATED SCALP TRADING WORKSPACE (1-Click Real-Data Scalp Desk) */}
            {(showScalpDeck || marketMode === 'scalp') && (
              <div className="rounded-xl bg-[#0B0E11] border border-[#2B3139] p-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-[#0ECB81]/15 border border-[#0ECB81]/40 text-[#0ECB81] flex items-center justify-center shrink-0">
                      <Zap className="w-4 h-4" />
                    </span>
                    <div>
                      <div className="text-xs font-display font-extrabold text-[#EAECEF] flex items-center gap-1.5">
                        {t('Hızlı Scalp İşlem Alanı', 'Rapid Scalp Execution Deck')}
                        <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-[#181A20] border border-[#2B3139] text-[#0ECB81]">
                          {isRealCandleFeed ? t('1:1 CANLI MUM', '1:1 LIVE OHLCV') : timeframe}
                        </span>
                      </div>
                      <div className="text-[10px] text-[#848E9C]">
                        {t(
                          'Otomatik Destek/Direnç + ATR Stop-Loss & Take-Profit ile tek tıkla anlık scalp',
                          '1-click live scalp with auto Support/Resistance + ATR Stop-Loss & Take-Profit'
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Quick Scalp Timeframe + Auto SL/TP Switch */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {(['1m', '5m', '15m'] as const).map((tf) => (
                      <button
                        key={tf}
                        type="button"
                        onClick={() => setTimeframe(tf)}
                        className={`px-2 py-1 rounded text-[10px] font-mono font-bold border cursor-pointer ${
                          timeframe === tf
                            ? 'bg-[#FCD535]/15 border-[#FCD535] text-[#FCD535]'
                            : 'bg-[#181A20] border-[#2B3139] text-[#848E9C]'
                        }`}
                      >
                        {tf}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setScalpAutoSlTp((v) => !v)}
                      className={`px-2 py-1 rounded text-[10px] font-bold border flex items-center gap-1 cursor-pointer ${
                        scalpAutoSlTp
                          ? 'bg-[#0ECB81]/15 border-[#0ECB81]/60 text-[#0ECB81]'
                          : 'bg-[#181A20] border-[#2B3139] text-[#848E9C]'
                      }`}
                    >
                      <Crosshair className="w-3 h-3" />
                      {t('Oto SL/TP', 'Auto SL/TP')}
                    </button>
                  </div>
                </div>

                {/* Live Scalp Zones Readout */}
                {liveZones && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10.5px] font-mono tabular-nums">
                    <div className="p-2 rounded-lg bg-[#181A20] border border-[#0ECB81]/30">
                      <div className="font-sans text-[9.5px] font-bold text-[#0ECB81] uppercase">
                        {t('Alım (Talep) Bölgesi', 'Buy (Demand) Zone')}
                      </div>
                      <div className="text-[#EAECEF] font-bold mt-0.5 truncate">
                        {formatPrice(liveZones.buyZone.low, state.currency, state.usdTryRate)}
                      </div>
                      <div className="text-[9.5px] text-[#848E9C] truncate">
                        → {formatPrice(liveZones.buyZone.high, state.currency, state.usdTryRate)}
                      </div>
                    </div>

                    <div className="p-2 rounded-lg bg-[#181A20] border border-[#F6465D]/30">
                      <div className="font-sans text-[9.5px] font-bold text-[#F6465D] uppercase">
                        {t('Satım (Arz) Bölgesi', 'Sell (Supply) Zone')}
                      </div>
                      <div className="text-[#EAECEF] font-bold mt-0.5 truncate">
                        {formatPrice(liveZones.sellZone.low, state.currency, state.usdTryRate)}
                      </div>
                      <div className="text-[9.5px] text-[#848E9C] truncate">
                        → {formatPrice(liveZones.sellZone.high, state.currency, state.usdTryRate)}
                      </div>
                    </div>

                    <div className="p-2 rounded-lg bg-[#181A20] border border-orange-500/35">
                      <div className="font-sans text-[9.5px] font-bold text-orange-400 uppercase">
                        {t('Stop-Loss Bölgesi', 'Stop-Loss Zone')}
                      </div>
                      <div className="text-orange-400 font-bold mt-0.5 truncate">
                        {formatPrice(liveZones.stopLossZone.trigger, state.currency, state.usdTryRate)}
                      </div>
                      <div className="text-[9.5px] text-[#848E9C]">
                        ATR: %{liveZones.atrPct.toFixed(2)}
                      </div>
                    </div>

                    <div className="p-2 rounded-lg bg-[#181A20] border border-sky-500/35">
                      <div className="font-sans text-[9.5px] font-bold text-sky-400 uppercase">
                        {t('TP1 / SuperTrend', 'TP1 / SuperTrend')}
                      </div>
                      <div className="text-sky-400 font-bold mt-0.5 truncate">
                        {formatPrice(liveZones.takeProfit1, state.currency, state.usdTryRate)}
                      </div>
                      <div
                        className={`text-[9.5px] font-bold ${
                          liveZones.superTrendDir === 1 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                        }`}
                      >
                        {liveZones.superTrendDir === 1
                          ? t('SuperTrend YUKARI', 'SuperTrend BULL')
                          : t('SuperTrend AŞAĞI', 'SuperTrend BEAR')}{' '}
                        · RSI {liveZones.rsi.toFixed(0)}
                      </div>
                    </div>
                  </div>
                )}

                {/* Quick Scalp Controls + 1-Click Long / Short Buttons */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-[#848E9C] font-semibold">
                        {t('Kaldıraç:', 'Lev:')}
                      </span>
                      {[10, 20, 50, 75].map((lv) => {
                        const capped = Math.min(allowedMaxLeverage, lv);
                        const active = Math.min(allowedMaxLeverage, scalpLeverage) === capped;
                        return (
                          <button
                            key={lv}
                            type="button"
                            onClick={() => setScalpLeverage(capped)}
                            disabled={lv > allowedMaxLeverage && lv !== 10}
                            className={`px-1.5 py-1 rounded text-[10px] font-mono font-bold border cursor-pointer disabled:opacity-35 ${
                              active
                                ? 'bg-[#FCD535]/20 border-[#FCD535] text-[#FCD535]'
                                : 'bg-[#181A20] border-[#2B3139] text-[#B7BDC6]'
                            }`}
                          >
                            {lv}x
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-[#848E9C] font-semibold">
                        {t('Teminat:', 'Margin:')}
                      </span>
                      {[10, 25, 50].map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => setScalpMarginPct(pct)}
                          className={`px-1.5 py-1 rounded text-[10px] font-mono font-bold border cursor-pointer ${
                            scalpMarginPct === pct
                              ? 'bg-[#2B3139] border-[#FCD535]/70 text-[#FCD535]'
                              : 'bg-[#181A20] border-[#2B3139] text-[#B7BDC6]'
                          }`}
                        >
                          %{pct}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:w-auto w-full">
                    <button
                      type="button"
                      onClick={() => handleQuickScalpOrder('LONG')}
                      className="px-3.5 py-2 rounded-lg bg-[#0ECB81] hover:bg-[#0BB574] text-[#0B0E11] font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <TrendingUp className="w-3.5 h-3.5" />
                      SCALP LONG {Math.min(allowedMaxLeverage, scalpLeverage)}x
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickScalpOrder('SHORT')}
                      className="px-3.5 py-2 rounded-lg bg-[#F6465D] hover:bg-[#E03950] text-white font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <TrendingDown className="w-3.5 h-3.5" />
                      SCALP SHORT {Math.min(allowedMaxLeverage, scalpLeverage)}x
                    </button>
                  </div>
                </div>

                {/* Active Symbol Open Scalp Quick-Manage Strip */}
                {activeSymbolPos && (
                  <div className="pt-2 border-t border-[#2B3139] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`px-1.5 py-0.5 rounded font-sans text-[10px] font-extrabold ${
                          activeSymbolPos.side === 'LONG'
                            ? 'bg-[#0ECB81]/20 text-[#0ECB81]'
                            : 'bg-[#F6465D]/20 text-[#F6465D]'
                        }`}
                      >
                        {activeSymbolPos.side} {activeSymbolPos.leverage}x
                      </span>
                      <span className="text-[#848E9C]">
                        {t('Giriş:', 'Entry:')}{' '}
                        <strong className="text-[#EAECEF]">
                          {formatPrice(activeSymbolPos.entryPriceTry, state.currency, state.usdTryRate)}
                        </strong>
                      </span>
                      <span
                        className={
                          (activeSymbolPos.side === 'LONG'
                            ? activeInstrument.priceTry - activeSymbolPos.entryPriceTry
                            : activeSymbolPos.entryPriceTry - activeInstrument.priceTry) >= 0
                            ? 'text-[#0ECB81] font-bold'
                            : 'text-[#F6465D] font-bold'
                        }
                      >
                        PnL:{' '}
                        {formatMoney(
                          (activeSymbolPos.side === 'LONG'
                            ? activeInstrument.priceTry - activeSymbolPos.entryPriceTry
                            : activeSymbolPos.entryPriceTry - activeInstrument.priceTry) *
                            activeSymbolPos.quantity,
                          state.currency,
                          state.usdTryRate
                        )}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updatePositionTpSl(
                            activeSymbolPos.id,
                            activeSymbolPos.takeProfitTry,
                            activeSymbolPos.entryPriceTry
                          )
                        }
                        className="px-2 py-1 rounded bg-[#181A20] hover:bg-[#2B3139] border border-[#FCD535]/40 text-[#FCD535] font-sans font-bold text-[10px] cursor-pointer"
                      >
                        {t('SL Girişe Çek', 'Move SL to BE')}
                      </button>
                      <button
                        type="button"
                        onClick={() => closeLeveragedPosition(activeSymbolPos.id)}
                        className="px-2.5 py-1 rounded bg-[#F6465D]/20 hover:bg-[#F6465D]/30 border border-[#F6465D]/60 text-[#F6465D] font-sans font-bold text-[10px] cursor-pointer"
                      >
                        {t('Hızlı Kapat', 'Quick Close')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* BINANCE FUTURES BOTTOM DESK: Positions / Open Orders / Spot Wallet / History / Alerts */}
          <div
            className={`${
              mobilePane === 'positions' ? 'block' : 'hidden xl:block'
            } bg-[#181A20] border border-[#2B3139] rounded-xl p-3 space-y-3`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2B3139] pb-2">
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full">
                {(
                  [
                    { id: 'positions', label: `Pozisyonlar (${state.positions.length})` },
                    { id: 'orders', label: `Açık Emirler (${state.pendingOrders.length})` },
                    { id: 'balances', label: `Varlıklarım (${holdingsList.length})` },
                    { id: 'history', label: `İşlem Geçmişi (${state.trades.length})` },
                    { id: 'alerts', label: `Alarmlar (${state.priceAlerts.length})` },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDeskTab(t.id)}
                    className={`px-2.5 py-1.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                      deskTab === t.id
                        ? 'border-[#FCD535] text-[#FCD535]'
                        : 'border-transparent text-[#848E9C] hover:text-[#EAECEF]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {deskTab === 'positions' && state.positions.length > 0 && (
                <button
                  type="button"
                  onClick={closeAllPositions}
                  className="px-2.5 py-1 rounded-md bg-[#F6465D]/15 border border-[#F6465D]/40 text-[11px] font-bold text-[#F6465D] hover:bg-[#F6465D] hover:text-white transition-colors cursor-pointer"
                >
                  {t('Tüm Pozisyonları Kapat', 'Close All Positions')}
                </button>
              )}
              {deskTab === 'orders' && state.pendingOrders.length > 0 && (
                <button
                  type="button"
                  onClick={cancelAllPendingOrders}
                  className="px-2.5 py-1 rounded-md bg-[#F6465D]/15 border border-[#F6465D]/40 text-[11px] font-bold text-[#F6465D] hover:bg-[#F6465D] hover:text-white transition-colors cursor-pointer"
                >
                  {t('Tüm Emirleri İptal Et', 'Cancel All Orders')}
                </button>
              )}
            </div>

            {/* DESK 1: OPEN FUTURES POSITIONS (1:1 Binance Table Columns) */}
            {deskTab === 'positions' && (
              <>
                {state.positions.length === 0 ? (
                  <div className="py-8 text-center space-y-2">
                    <div className="text-xs text-[#848E9C]">
                      Açık vadeli işlem pozisyonunuz bulunmuyor.
                    </div>
                    <button
                      type="button"
                      onClick={() => setMobilePane('trade')}
                      className="xl:hidden px-4 py-2 rounded-lg gold-gradient text-[#0B0E11] font-bold text-xs cursor-pointer"
                    >
                      İlk Pozisyonu Aç
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {state.positions.map((pos) => {
                      const m = marketMap[pos.symbol];
                      const mark = m?.priceTry ?? pos.entryPriceTry;
                      const diff =
                        pos.side === 'LONG' ? mark - pos.entryPriceTry : pos.entryPriceTry - mark;
                      const pnl = diff * pos.quantity;
                      const roe = (pnl / pos.marginTry) * 100;
                      const isCoinM = pos.contractType === 'coinm';
                      const isEditing = editingPosId === pos.id;
                      const liqDistPct =
                        mark > 0 ? Math.abs((mark - pos.liquidationPriceTry) / mark) * 100 : 0;

                      return (
                        <div
                          key={pos.id}
                          className="p-3 rounded-lg bg-[#0B0E11] border border-[#2B3139] space-y-2.5"
                        >
                          {/* Top Row: Pair + Badges + Live PnL/ROE */}
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => onSelectSymbol(pos.symbol)}
                              className="flex items-center gap-2 text-left cursor-pointer"
                            >
                              <span
                                className={`w-1 h-7 rounded-full shrink-0 ${
                                  pos.side === 'LONG' ? 'bg-[#0ECB81]' : 'bg-[#F6465D]'
                                }`}
                              />
                              <div>
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-display font-bold text-sm text-[#EAECEF]">
                                    {isTryNativeInstrument(m ?? { symbol: pos.symbol })
                                      ? `${pos.symbol}/TRY VİOP`
                                      : isCoinM
                                      ? `${pos.symbol}USD CM`
                                      : `${pos.symbol}USDT`}
                                  </span>
                                  <span
                                    className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                      pos.side === 'LONG'
                                        ? 'bg-[#0ECB81]/15 text-[#0ECB81]'
                                        : 'bg-[#F6465D]/15 text-[#F6465D]'
                                    }`}
                                  >
                                    {pos.leverage}x {pos.side}
                                  </span>
                                  <span className="text-[10px] text-[#848E9C] font-mono">
                                    {isTryNativeInstrument(m ?? { symbol: pos.symbol })
                                      ? 'BIST VİOP'
                                      : isCoinM
                                      ? 'COIN-M'
                                      : 'USDⓈ-M'}{' '}
                                    · {pos.marginMode === 'isolated' ? 'İzole' : 'Çapraz'}
                                  </span>
                                </div>
                              </div>
                            </button>

                            <div className="text-right font-mono tabular-nums">
                              <div
                                className={`text-sm font-bold ${
                                  pnl >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                                }`}
                              >
                                {pnl >= 0 ? '+' : ''}
                                {formatMoney(pnl, state.currency, state.usdTryRate, true)}
                              </div>
                              <div
                                className={`text-[10px] font-bold ${
                                  roe >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                                }`}
                              >
                                ROE {roe >= 0 ? '+' : ''}%{roe.toFixed(2)}
                              </div>
                            </div>
                          </div>

                          {/* Binance Metrics Grid (Responsive 2-col Portrait / 5-col Landscape) */}
                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px] font-mono tabular-nums pt-1 border-t border-[#2B3139]/60">
                            <div>
                              <div className="font-sans text-[10px] text-[#848E9C]">
                                {isCoinM ? 'Kontrat / Hacim' : 'Büyüklük'}
                              </div>
                              <div className="text-[#EAECEF] font-semibold">
                                {isCoinM && pos.contractsCount
                                  ? `${pos.contractsCount} Kont`
                                  : formatMoney(pos.notionalTry, state.currency, state.usdTryRate, true)}
                              </div>
                            </div>
                            <div>
                              <div className="font-sans text-[10px] text-[#848E9C]">Marjin</div>
                              <div className="text-[#EAECEF] font-semibold">
                                {formatMoney(pos.marginTry, state.currency, state.usdTryRate, true)}
                              </div>
                            </div>
                            <div>
                              <div className="font-sans text-[10px] text-[#848E9C]">Giriş Fiyatı</div>
                              <div className="text-[#EAECEF]">
                                {formatPrice(pos.entryPriceTry, state.currency, state.usdTryRate)}
                              </div>
                            </div>
                            <div>
                              <div className="font-sans text-[10px] text-[#848E9C]">Gösterge</div>
                              <div className="text-[#EAECEF]">
                                {formatPrice(mark, state.currency, state.usdTryRate)}
                              </div>
                            </div>
                            <div className="col-span-2 sm:col-span-1">
                              <div className="font-sans text-[10px] text-[#848E9C]">
                                Lik. Fiyatı ({liqDistPct.toFixed(1)}%)
                              </div>
                              <div className="text-[#F6465D] font-bold">
                                {formatPrice(
                                  pos.liquidationPriceTry,
                                  state.currency,
                                  state.usdTryRate
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Action Buttons Row */}
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <div className="text-[10px] font-mono text-[#848E9C] tabular-nums flex flex-wrap items-center gap-1.5">
                              <span>
                                TP:{' '}
                                <span className="text-[#0ECB81]">
                                  {pos.takeProfitTry
                                    ? formatPrice(pos.takeProfitTry, state.currency, state.usdTryRate)
                                    : '—'}
                                </span>
                              </span>
                              <span>/</span>
                              <span>
                                SL:{' '}
                                <span className="text-[#F59E0B]">
                                  {pos.stopLossTry
                                    ? formatPrice(pos.stopLossTry, state.currency, state.usdTryRate)
                                    : '—'}
                                </span>
                              </span>
                              {pos.trailingStopPct && pos.trailingStopPct > 0 && (
                                <span className="px-1.5 py-0.5 rounded bg-[#FCD535]/15 border border-[#FCD535]/35 text-[#FCD535] font-bold">
                                  {t('İzleyen', 'Trail')} %{pos.trailingStopPct}
                                </span>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  if (isEditing) {
                                    setEditingPosId(null);
                                  } else {
                                    setEditingPosId(pos.id);
                                    setAddingMarginPosId(null);
                                    setEditTpVal(pos.takeProfitTry ? fmtDispInput(pos.takeProfitTry) : '');
                                    setEditSlVal(pos.stopLossTry ? fmtDispInput(pos.stopLossTry) : '');
                                    setEditTrailVal(pos.trailingStopPct ?? 0);
                                  }
                                }}
                                className="px-2 py-1 rounded-md bg-[#181A20] border border-[#2B3139] hover:border-[#FCD535] text-[11px] font-semibold text-[#FCD535] flex items-center gap-1 cursor-pointer"
                              >
                                <Edit3 className="w-3 h-3" />
                                TP/SL
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (addingMarginPosId === pos.id) {
                                    setAddingMarginPosId(null);
                                  } else {
                                    setAddingMarginPosId(pos.id);
                                    setEditingPosId(null);
                                    setAddMarginInput(
                                      String(Math.round(toDisp(Math.min(state.cashTry * 0.2, pos.marginTry * 0.5))))
                                    );
                                  }
                                }}
                                className="px-2 py-1 rounded-md bg-[#181A20] border border-[#2B3139] hover:border-[#38BDF8] text-[11px] font-bold text-[#38BDF8] flex items-center gap-0.5 cursor-pointer"
                                title={t('Pozisyona ek teminat ekleyerek likidasyon fiyatını uzaklaştır', 'Add margin to push liquidation further')}
                              >
                                <Plus className="w-3 h-3" />
                                {t('Marjin', 'Margin')}
                              </button>
                              <button
                                type="button"
                                onClick={() => reverseLeveragedPosition(pos.id)}
                                className="px-2 py-1 rounded-md bg-[#181A20] border border-[#2B3139] hover:border-[#FCD535] text-[11px] font-bold text-[#EAECEF] flex items-center gap-1 cursor-pointer"
                                title={t('Pozisyonu kapatıp aynı kaldıraçla ters yönde aç', 'Close & flip LONG/SHORT immediately')}
                              >
                                <RefreshCw className="w-3 h-3 text-[#FCD535]" />
                                {t('Tersine', 'Reverse')}
                              </button>
                              <button
                                type="button"
                                onClick={() => closePartialPosition(pos.id, 50)}
                                className="px-2 py-1 rounded-md bg-[#181A20] border border-[#2B3139] hover:border-[#0ECB81] text-[11px] font-bold text-[#0ECB81] cursor-pointer"
                              >
                                %50
                              </button>
                              <button
                                type="button"
                                onClick={() => closeLeveragedPosition(pos.id)}
                                className="px-2.5 py-1 rounded-md bg-[#F6465D]/15 border border-[#F6465D]/40 hover:bg-[#F6465D] text-[11px] font-bold text-[#F6465D] hover:text-white cursor-pointer"
                              >
                                {t('Kapat', 'Close')}
                              </button>
                            </div>
                          </div>

                          {addingMarginPosId === pos.id && (
                            <div className="pt-2 border-t border-[#2B3139] flex flex-wrap items-center gap-2">
                              <span className="text-[11px] text-[#38BDF8] font-bold">
                                {t('Ek Teminat:', 'Add Margin:')}
                              </span>
                              <input
                                type="number"
                                step="any"
                                value={addMarginInput}
                                onChange={(e) => setAddMarginInput(e.target.value)}
                                placeholder={`${currSymbol}`}
                                className="w-32 bg-[#181A20] border border-[#38BDF8]/50 rounded-md px-2 py-1 font-mono text-xs text-[#EAECEF]"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const v = parseFloat(addMarginInput);
                                  if (Number.isFinite(v) && v > 0) {
                                    addMarginToPosition(pos.id, toTry(v));
                                    setAddingMarginPosId(null);
                                  }
                                }}
                                className="px-3 py-1 rounded-md bg-[#38BDF8] text-[#0B0E11] font-bold text-xs cursor-pointer"
                              >
                                {t('Teminat Ekle', 'Confirm')}
                              </button>
                            </div>
                          )}

                          {isEditing && (
                            <div className="pt-2 border-t border-[#2B3139] flex flex-wrap items-center gap-2">
                              <input
                                type="number"
                                step="any"
                                value={editTpVal}
                                onChange={(e) => setEditTpVal(e.target.value)}
                                placeholder={`Take-Profit ${currSymbol}`}
                                className="w-28 bg-[#181A20] border border-[#0ECB81]/40 rounded-md px-2 py-1 font-mono text-xs text-[#0ECB81]"
                              />
                              <input
                                type="number"
                                step="any"
                                value={editSlVal}
                                onChange={(e) => setEditSlVal(e.target.value)}
                                placeholder={`Stop-Loss ${currSymbol}`}
                                className="w-28 bg-[#181A20] border border-[#F59E0B]/40 rounded-md px-2 py-1 font-mono text-xs text-[#F59E0B]"
                              />
                              <select
                                value={editTrailVal}
                                onChange={(e) => setEditTrailVal(Number(e.target.value))}
                                className="bg-[#181A20] border border-[#FCD535]/40 rounded-md px-2 py-1 font-mono text-xs text-[#FCD535] cursor-pointer"
                                aria-label="Trailing Stop %"
                              >
                                <option value={0}>{t('İzleyen: Yok', 'Trail: Off')}</option>
                                <option value={0.5}>{t('İzleyen %0.5', 'Trail 0.5%')}</option>
                                <option value={1}>{t('İzleyen %1', 'Trail 1%')}</option>
                                <option value={2}>{t('İzleyen %2', 'Trail 2%')}</option>
                                <option value={3}>{t('İzleyen %3', 'Trail 3%')}</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => {
                                  const tp = editTpVal ? parseFloat(editTpVal) : undefined;
                                  const sl = editSlVal ? parseFloat(editSlVal) : undefined;
                                  updatePositionTpSl(
                                    pos.id,
                                    tp && Number.isFinite(tp) && tp > 0 ? toTry(tp) : undefined,
                                    sl && Number.isFinite(sl) && sl > 0 ? toTry(sl) : undefined,
                                    editTrailVal > 0 ? editTrailVal : undefined
                                  );
                                  setEditingPosId(null);
                                }}
                                className="px-3 py-1 rounded-md gold-gradient text-[#0B0E11] font-bold text-xs cursor-pointer"
                              >
                                {t('Kaydet', 'Save')}
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {/* DESK 2: OPEN LIMIT / OCO ORDERS */}
            {deskTab === 'orders' && (
              <>
                {state.pendingOrders.length === 0 ? (
                  <div className="py-6 text-center text-xs text-[#848E9C]">
                    Bekleyen Limit veya OCO emriniz yok.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {state.pendingOrders.map((ord) => (
                      <div
                        key={ord.id}
                        className="p-2.5 rounded-lg bg-[#0B0E11] border border-[#2B3139] flex items-center justify-between gap-2"
                      >
                        <button
                          type="button"
                          onClick={() => onSelectSymbol(ord.symbol)}
                          className="flex items-center gap-2 text-left cursor-pointer"
                        >
                          <AssetIcon
                            symbol={ord.symbol}
                            category={marketMap[ord.symbol]?.category}
                            size="xs"
                          />
                          <div>
                            <div className="text-xs font-bold text-[#EAECEF] flex items-center gap-1.5">
                              <span>{ord.symbol}</span>
                              <span
                                className={
                                  ord.side === 'BUY' || ord.side === 'LONG'
                                    ? 'text-[#0ECB81]'
                                    : 'text-[#F6465D]'
                                }
                              >
                                {ord.leverage > 1 ? `${ord.leverage}x ` : ''}
                                {ord.side}
                              </span>
                              {ord.ocoGroupId && (
                                <span className="text-[10px] font-mono text-[#FCD535]">OCO</span>
                              )}
                            </div>
                            <div className="text-[11px] font-mono text-[#848E9C] tabular-nums">
                              Tetik:{' '}
                              <strong className="text-[#FCD535]">
                                {formatPrice(ord.limitPriceTry, state.currency, state.usdTryRate)}
                              </strong>{' '}
                              · {formatMoney(ord.amountTry, state.currency, state.usdTryRate, true)}
                            </div>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => cancelPendingOrder(ord.id)}
                          className="px-2.5 py-1 rounded-md bg-[#F6465D]/15 text-[11px] font-bold text-[#F6465D] hover:bg-[#F6465D] hover:text-white cursor-pointer"
                        >
                          İptal
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* DESK 3: SPOT BALANCES */}
            {deskTab === 'balances' && (
              <>
                {holdingsList.length === 0 ? (
                  <div className="py-6 text-center text-xs text-[#848E9C]">
                    Spot cüzdanınızda varlık yok. Üstten Spot sekmesine geçerek alım yapabilirsiniz.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {holdingsList.map((h) => {
                      const hUp = h.pnl >= 0;
                      return (
                        <div
                          key={h.symbol}
                          className="p-2.5 rounded-lg bg-[#0B0E11] border border-[#2B3139] flex flex-wrap items-center justify-between gap-2"
                        >
                          <button
                            type="button"
                            onClick={() => onSelectSymbol(h.symbol)}
                            className="flex items-center gap-2 text-left cursor-pointer"
                          >
                            <AssetIcon symbol={h.symbol} category={h.inst?.category} size="xs" />
                            <div>
                              <div className="text-xs font-bold text-[#EAECEF]">
                                {h.symbol}{' '}
                                <span className="font-mono font-normal text-[#848E9C]">
                                  {h.quantity.toFixed(4)}
                                </span>
                              </div>
                              <div className="text-[10px] font-mono text-[#848E9C]">
                                Ort. {formatPrice(h.avgCostTry, state.currency, state.usdTryRate)}
                              </div>
                            </div>
                          </button>
                          <div className="flex items-center gap-2">
                            <div className="text-right font-mono tabular-nums text-xs">
                              <div className="font-bold text-[#EAECEF]">
                                {formatMoney(h.marketVal, state.currency, state.usdTryRate, true)}
                              </div>
                              <div className={hUp ? 'text-[#0ECB81]' : 'text-[#F6465D]'}>
                                {hUp ? '+' : ''}%{h.pnlPct.toFixed(1)}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => sellSpot(h.symbol, 100)}
                              className="px-2.5 py-1 rounded-md bg-[#F6465D]/15 text-[11px] font-bold text-[#F6465D] hover:bg-[#F6465D] hover:text-white cursor-pointer"
                            >
                              Sat
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {/* DESK 4: TRADE HISTORY */}
            {deskTab === 'history' && (
              <>
                {state.trades.length === 0 ? (
                  <div className="py-6 text-center text-xs text-[#848E9C]">
                    Henüz gerçekleşmiş işlem geçmişiniz yok.
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1">
                    {state.trades.slice(0, 20).map((tr) => {
                      const meta = TRADE_TYPE_LABELS[tr.type] ?? {
                        label: tr.type,
                        color: 'text-[#EAECEF]',
                      };
                      return (
                        <div
                          key={tr.id}
                          onClick={() => onSelectSymbol(tr.symbol)}
                          className="p-2 rounded-lg bg-[#0B0E11] border border-[#2B3139] flex items-center justify-between gap-2 text-xs cursor-pointer hover:border-[#474D57]"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <History className="w-3.5 h-3.5 text-[#848E9C] shrink-0" />
                            <div className="min-w-0">
                              <div className="font-bold text-[#EAECEF] flex items-center gap-1.5">
                                <span>{tr.symbol}</span>
                                <span className={`font-mono text-[10px] ${meta.color}`}>
                                  {meta.label} {tr.leverage > 1 ? `${tr.leverage}x` : ''}
                                </span>
                                {tr.note && (
                                  <span className="text-[10px] font-normal text-[#848E9C] hidden sm:inline">
                                    · {tr.note}
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] font-mono text-[#848E9C] tabular-nums">
                                {formatPrice(tr.priceTry, state.currency, state.usdTryRate)} · Hacim{' '}
                                {formatMoney(tr.notionalTry, state.currency, state.usdTryRate, true)}
                              </div>
                            </div>
                          </div>
                          <div className="text-right font-mono tabular-nums shrink-0">
                            {tr.realizedPnlTry !== 0 ? (
                              <div
                                className={`font-bold ${
                                  tr.realizedPnlTry >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                                }`}
                              >
                                {tr.realizedPnlTry >= 0 ? '+' : ''}
                                {formatMoney(
                                  tr.realizedPnlTry,
                                  state.currency,
                                  state.usdTryRate,
                                  true
                                )}
                              </div>
                            ) : (
                              <div className="text-[10px] text-[#848E9C]">Açılış</div>
                            )}
                            <div className="text-[10px] text-[#848E9C]">
                              {new Date(tr.timestamp).toLocaleTimeString('tr-TR', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {/* DESK 5: PRICE ALERTS */}
            {deskTab === 'alerts' && (
              <div className="space-y-2.5">
                <div className="p-2.5 rounded-lg bg-[#0B0E11] border border-[#2B3139] flex flex-col sm:flex-row gap-2">
                  <input
                    type="number"
                    step="any"
                    value={alertPriceInput}
                    onChange={(e) => setAlertPriceInput(e.target.value)}
                    placeholder={`${t('Hedef Fiyat', 'Target Price')} ${currSymbol}`}
                    className="sm:w-32 bg-[#181A20] border border-[#2B3139] rounded-md px-2.5 py-1.5 font-mono text-xs text-white"
                  />
                  <input
                    type="text"
                    value={alertNoteInput}
                    onChange={(e) => setAlertNoteInput(e.target.value)}
                    placeholder={t('Not (ör. Direnç kırılımı)', 'Note (e.g. Resistance breakout)')}
                    className="flex-1 bg-[#181A20] border border-[#2B3139] rounded-md px-2.5 py-1.5 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const v = parseFloat(alertPriceInput);
                      if (Number.isFinite(v) && v > 0) {
                        addPriceAlert(activeInstrument.symbol, toTry(v), alertNoteInput);
                        setAlertNoteInput('');
                      }
                    }}
                    className="px-3 py-1.5 rounded-md gold-gradient text-[#0B0E11] font-bold text-xs cursor-pointer"
                  >
                    {t('Alarm Ekle', 'Add Alert')}
                  </button>
                </div>
                {state.priceAlerts.length === 0 ? (
                  <div className="py-4 text-center text-xs text-[#848E9C]">
                    {t('Aktif fiyat alarmı yok.', 'No active price alerts.')}
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {state.priceAlerts.map((al) => (
                      <div
                        key={al.id}
                        className="p-2.5 rounded-lg bg-[#0B0E11] border border-[#2B3139] flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-[#FCD535]" />
                          <span className="font-bold text-[#EAECEF]">{al.symbol}</span>
                          <span className="font-mono text-[#FCD535]">
                            {al.condition === 'above' ? '≥' : '≤'}{' '}
                            {formatPrice(al.targetPriceTry, state.currency, state.usdTryRate)}
                          </span>
                          {al.note && <span className="text-[#848E9C]">· {al.note}</span>}
                        </div>
                        <button
                          type="button"
                          onClick={() => removePriceAlert(al.id)}
                          className="text-[#848E9C] hover:text-[#F6465D] cursor-pointer"
                          aria-label={t('Sil', 'Delete')}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ZONE B (2 Cols on Landscape): Dedicated Binance Order Book & Recent Trades */}
        <div
          className={`${
            mobilePane === 'book' ? 'block' : 'hidden xl:block'
          } xl:col-span-2`}
        >
          <OrderBookPanel
            instrument={activeInstrument}
            currency={quoteCurrency}
            usdTryRate={state.usdTryRate}
            onSelectPrice={(priceTry) => {
              setOrderType('limit');
              setLimitPriceInput(fmtDispInput(priceTry));
              setMobilePane('trade');
            }}
          />
        </div>

        {/* ZONE C (3 Cols on Landscape): 1:1 BINANCE FUTURES ORDER TICKET + MARGIN RATIO CARD */}
        <div
          className={`${
            mobilePane === 'trade' ? 'block' : 'hidden xl:block'
          } xl:col-span-3 space-y-2.5`}
        >
          <div className="bg-[#181A20] border border-[#2B3139] rounded-xl p-3.5 space-y-3">
            {/* Futures Mode Controls: [Çapraz/İzole] [20x] [Tek Yön] */}
            {marketMode !== 'spot' ? (
              <>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setMarginMode((prev) => (prev === 'isolated' ? 'cross' : 'isolated'))
                    }
                    className="py-1.5 px-2 rounded-lg bg-[#2B3139] hover:bg-[#363D47] text-[11px] font-bold text-[#EAECEF] transition-colors cursor-pointer whitespace-nowrap"
                    title="Marjin Modunu Değiştir (İzole / Çapraz)"
                  >
                    {marginMode === 'isolated' ? 'İzole' : 'Çapraz'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLeverageOpen((v) => !v)}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-mono font-bold transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                      leverageOpen
                        ? 'gold-gradient text-[#0B0E11]'
                        : 'bg-[#2B3139] hover:bg-[#363D47] text-[#FCD535]'
                    }`}
                    title="Kaldıraç Ayarla"
                  >
                    <Sliders className="w-3 h-3" />
                    {leverage}x
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPositionMode((prev) => (prev === 'oneway' ? 'hedge' : 'oneway'))
                    }
                    className="py-1.5 px-2 rounded-lg bg-[#2B3139] hover:bg-[#363D47] text-[11px] font-bold text-[#EAECEF] transition-colors cursor-pointer whitespace-nowrap"
                    title="Pozisyon Modu (Tek Yön / Hedge)"
                  >
                    {positionMode === 'oneway' ? 'Tek Yön' : 'Hedge'}
                  </button>
                </div>

                {/* Expandable Binance Leverage Adjuster Drawer */}
                {leverageOpen && (
                  <div className="p-3 rounded-lg bg-[#0B0E11] border border-[#FCD535]/40 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#EAECEF]">Kaldıraç Ayarı</span>
                      <span className="font-mono font-bold text-[#FCD535]">
                        {leverage}x / {allowedMaxLeverage}x
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={allowedMaxLeverage}
                      value={leverage}
                      onChange={(e) => setLeverage(Number(e.target.value))}
                      className="w-full accent-[#FCD535] cursor-pointer"
                    />
                    <div className="grid grid-cols-5 gap-1">
                      {LEVERAGE_PRESETS.filter((lv) => lv <= allowedMaxLeverage).map((lv) => (
                        <button
                          key={lv}
                          type="button"
                          onClick={() => setLeverage(lv)}
                          className={`py-1 rounded text-[10px] font-mono font-bold cursor-pointer ${
                            leverage === lv
                              ? 'gold-gradient text-[#0B0E11]'
                              : 'bg-[#181A20] border border-[#2B3139] text-[#B7BDC6] hover:text-white'
                          }`}
                        >
                          {lv}x
                        </button>
                      ))}
                    </div>
                    {leverage >= 25 && (
                      <div className="text-[10px] text-[#F59E0B] flex items-start gap-1.5 leading-snug">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>
                          Yüksek kaldıraç ({leverage}x) likidasyon mesafesini daraltır.
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setSpotSide('buy')}
                  className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                    spotSide === 'buy'
                      ? 'bg-[#0ECB81] text-[#0B0E11]'
                      : 'bg-[#0B0E11] border border-[#2B3139] text-[#848E9C]'
                  }`}
                >
                  Spot Al
                </button>
                <button
                  type="button"
                  onClick={() => setSpotSide('sell')}
                  className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                    spotSide === 'sell'
                      ? 'bg-[#F6465D] text-white'
                      : 'bg-[#0B0E11] border border-[#2B3139] text-[#848E9C]'
                  }`}
                >
                  Spot Sat
                </button>
              </div>
            )}

            {/* Binance Underline Order Type Tabs: Limit | Piyasa | OCO / Stop */}
            <div className="flex items-center gap-4 border-b border-[#2B3139] text-xs font-bold">
              {(
                [
                  { id: 'limit', label: 'Limit' },
                  { id: 'market', label: 'Piyasa' },
                  { id: 'oco', label: 'OCO / Stop' },
                ] as const
              ).map((ot) => (
                <button
                  key={ot.id}
                  type="button"
                  onClick={() => setOrderType(ot.id)}
                  className={`pb-2 border-b-2 transition-colors cursor-pointer ${
                    orderType === ot.id
                      ? 'border-[#FCD535] text-[#FCD535]'
                      : 'border-transparent text-[#848E9C] hover:text-[#EAECEF]'
                  }`}
                >
                  {ot.label}
                </button>
              ))}
            </div>

            {/* Available Balance Row (Shows Coin Collateral in COIN-M!) */}
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
              <span className="font-sans text-[#848E9C] flex items-center gap-1">
                <Wallet className="w-3 h-3 text-[#FCD535]" />
                Kullanılabilir
              </span>
              <span className="font-bold text-[#EAECEF]">
                {marketMode === 'coinm'
                  ? `${coinCollateralQty.toFixed(4)} ${activeInstrument.symbol}`
                  : formatMoney(state.cashTry, state.currency, state.usdTryRate, true)}
              </span>
            </div>

            {/* Price Input for Limit */}
            {orderType === 'limit' && (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] text-[#848E9C]">
                  <span>{t('Limit Fiyatı', 'Limit Price')} ({currSymbol})</span>
                  <button
                    type="button"
                    onClick={() => setLimitPriceInput(fmtDispInput(activeInstrument.priceTry))}
                    className="font-mono text-[10px] font-bold text-[#FCD535] hover:underline cursor-pointer"
                  >
                    {t('BBO (Anlık)', 'BBO (Live)')}
                  </button>
                </div>
                <input
                  type="number"
                  step="any"
                  value={limitPriceInput}
                  onChange={(e) => setLimitPriceInput(e.target.value)}
                  className="w-full bg-[#0B0E11] border border-[#2B3139] focus:border-[#FCD535] rounded-lg px-3 py-2 font-mono text-xs text-[#EAECEF] focus:outline-none"
                />
              </div>
            )}

            {/* OCO Dual Price Band */}
            {orderType === 'oco' && (
              <div className="p-2.5 rounded-lg bg-[#0B0E11] border border-[#FCD535]/35 space-y-2">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-bold text-[#FCD535]">{t('OCO Çift Emir Bandı', 'OCO Dual Price Band')}</span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => applyQuickOcoBand(4, 2)}
                      className="px-1.5 py-0.5 rounded bg-[#181A20] border border-[#2B3139] text-[#0ECB81] font-mono cursor-pointer"
                    >
                      +4/-2%
                    </button>
                    <button
                      type="button"
                      onClick={() => applyQuickOcoBand(8, 4)}
                      className="px-1.5 py-0.5 rounded bg-[#181A20] border border-[#2B3139] text-[#FCD535] font-mono cursor-pointer"
                    >
                      +8/-4%
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="number"
                    step="any"
                    value={ocoUpperInput}
                    onChange={(e) => setOcoUpperInput(e.target.value)}
                    placeholder={`${t('Üst', 'Upper')} ≥ ${currSymbol}`}
                    className="w-full bg-[#181A20] border border-[#0ECB81]/40 rounded-md px-2 py-1.5 font-mono text-xs text-[#0ECB81]"
                  />
                  <input
                    type="number"
                    step="any"
                    value={ocoLowerInput}
                    onChange={(e) => setOcoLowerInput(e.target.value)}
                    placeholder={`${t('Alt', 'Lower')} ≤ ${currSymbol}`}
                    className="w-full bg-[#181A20] border border-[#F6465D]/40 rounded-md px-2 py-1.5 font-mono text-xs text-[#F6465D]"
                  />
                </div>
              </div>
            )}

            {/* Size / Margin Input + Binance 5-Node Percentage Slider */}
            {marketMode === 'spot' ? (
              <div className="space-y-3">
                {spotSide === 'buy' && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-[#848E9C]">
                      <span>{t('Tutar', 'Amount')} ({currSymbol})</span>
                      <span className="font-mono text-[#EAECEF]">
                        {spotQuantityPreview.toFixed(4)} {activeInstrument.symbol}
                      </span>
                    </div>
                    <input
                      type="number"
                      step="any"
                      value={spotCustomTry}
                      onChange={(e) => setSpotCustomTry(e.target.value)}
                      placeholder={`${t('Oto', 'Auto')}: ${Math.round(toDisp(spotBuyAmountTry)).toLocaleString('tr-TR')} ${currSymbol}`}
                      className="w-full bg-[#0B0E11] border border-[#2B3139] focus:border-[#FCD535] rounded-lg px-3 py-2 font-mono text-xs text-[#EAECEF] focus:outline-none"
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <input
                    type="range"
                    min={5}
                    max={100}
                    step={5}
                    value={spotPct}
                    onChange={(e) => {
                      setSpotPct(Number(e.target.value));
                      setSpotCustomTry('');
                    }}
                    className="w-full accent-[#FCD535] cursor-pointer"
                  />
                  <div className="grid grid-cols-5 gap-1">
                    {PCT_STOPS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => {
                          setSpotPct(Math.max(5, p));
                          setSpotCustomTry('');
                        }}
                        className={`py-1 rounded text-[10px] font-mono font-bold cursor-pointer ${
                          spotPct === p && !spotCustomTry
                            ? 'bg-[#2B3139] text-[#FCD535]'
                            : 'bg-[#0B0E11] text-[#848E9C] hover:text-white'
                        }`}
                      >
                        %{p}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-[#0B0E11] border border-[#2B3139] space-y-1 text-[11px] font-mono tabular-nums">
                  <div className="flex justify-between">
                    <span className="font-sans text-[#848E9C]">Komisyon</span>
                    <span className="text-[#B7BDC6]">
                      {formatMoney(spotEffectiveFee, state.currency, state.usdTryRate, true)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans text-[#EAECEF] font-semibold">Toplam</span>
                    <span className="text-[#FCD535] font-bold">
                      {formatMoney(spotTotalDisplay, state.currency, state.usdTryRate, true)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSubmitSpotOrder}
                  disabled={
                    spotSide === 'buy'
                      ? state.cashTry < 10
                      : !activeHolding || activeHolding.quantity <= 0
                  }
                  className={`w-full py-3 rounded-lg font-bold text-sm cursor-pointer disabled:opacity-40 transition-all ${
                    spotSide === 'buy'
                      ? 'bg-[#0ECB81] hover:brightness-110 text-[#0B0E11]'
                      : 'bg-[#F6465D] hover:brightness-110 text-white'
                  }`}
                >
                  {spotSide === 'buy' ? `${activeInstrument.symbol} Al` : `${activeInstrument.symbol} Sat`}
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Margin Input */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-[#848E9C]">
                    <span>Teminat (Marjin)</span>
                    <span className="font-mono text-[#FCD535]">
                      {marketMode === 'coinm'
                        ? `≈ ${estimatedContracts} Kontrat`
                        : `Hacim: ${formatMoney(futuresMarginTry * leverage, state.currency, state.usdTryRate, true)}`}
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      step="any"
                      value={marginCustomTry}
                      onChange={(e) => setMarginCustomTry(e.target.value)}
                      placeholder={`${Math.round(toDisp(futuresMarginTry)).toLocaleString('tr-TR')}`}
                      className="w-full bg-[#0B0E11] border border-[#2B3139] focus:border-[#FCD535] rounded-lg pl-3 pr-14 py-2 font-mono text-xs text-[#EAECEF] focus:outline-none"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[11px] font-bold text-[#848E9C]">
                      {marketMode === 'coinm' ? `${currSymbol}→CM` : currCode}
                    </span>
                  </div>
                </div>

                {/* Binance 5-Stop Slider */}
                <div className="space-y-1.5">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={marginPct}
                    onChange={(e) => {
                      setMarginPct(Math.max(1, Number(e.target.value)));
                      setMarginCustomTry('');
                    }}
                    className="w-full accent-[#FCD535] cursor-pointer"
                  />
                  <div className="grid grid-cols-5 gap-1">
                    {PCT_STOPS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => {
                          setMarginPct(Math.max(1, p));
                          setMarginCustomTry('');
                        }}
                        className={`py-1 rounded text-[10px] font-mono font-bold cursor-pointer ${
                          marginPct === p && !marginCustomTry
                            ? 'bg-[#2B3139] text-[#FCD535]'
                            : 'bg-[#0B0E11] text-[#848E9C] hover:text-white'
                        }`}
                      >
                        %{p}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Binance Checkboxes: TP/SL + Reduce-Only + TIF */}
                <div className="flex items-center justify-between gap-2 text-[11px] pt-0.5">
                  <label className="flex items-center gap-1.5 text-[#EAECEF] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={enableTpSl}
                      onChange={(e) => setEnableTpSl(e.target.checked)}
                      className="accent-[#FCD535] rounded cursor-pointer"
                    />
                    <span>TP/SL</span>
                  </label>
                  <label className="flex items-center gap-1.5 text-[#EAECEF] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={reduceOnly}
                      onChange={(e) => setReduceOnly(e.target.checked)}
                      className="accent-[#FCD535] rounded cursor-pointer"
                    />
                    <span>{t('Sadece Azalt', 'Reduce-Only')}</span>
                  </label>
                  <select
                    value={tif}
                    onChange={(e) => setTif(e.target.value as 'GTC' | 'IOC' | 'FOK')}
                    className="bg-[#0B0E11] border border-[#2B3139] rounded px-1.5 py-0.5 font-mono text-[10px] text-[#B7BDC6] focus:outline-none cursor-pointer"
                    aria-label="Time in Force"
                  >
                    <option value="GTC">GTC</option>
                    <option value="IOC">IOC</option>
                    <option value="FOK">FOK</option>
                  </select>
                </div>

                {enableTpSl && (
                  <div className="p-2.5 rounded-lg bg-[#0B0E11] border border-[#2B3139] space-y-2">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-[#848E9C]">{t('Hızlı TP/SL', 'Quick TP/SL')} ({activeSideBias})</span>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => applyQuickTpSl(activeSideBias, 4, 2)}
                          className="px-1.5 py-0.5 rounded bg-[#181A20] border border-[#2B3139] text-[#0ECB81] font-mono cursor-pointer"
                        >
                          +4/-2%
                        </button>
                        <button
                          type="button"
                          onClick={() => applyQuickTpSl(activeSideBias, 8, 3)}
                          className="px-1.5 py-0.5 rounded bg-[#181A20] border border-[#2B3139] text-[#FCD535] font-mono cursor-pointer"
                        >
                          +8/-3%
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="number"
                        step="any"
                        value={tpInput}
                        onChange={(e) => setTpInput(e.target.value)}
                        placeholder={`Take-Profit ${currSymbol}`}
                        className="w-full bg-[#181A20] border border-[#0ECB81]/40 rounded-md px-2 py-1.5 font-mono text-xs text-[#0ECB81]"
                      />
                      <input
                        type="number"
                        step="any"
                        value={slInput}
                        onChange={(e) => setSlInput(e.target.value)}
                        placeholder={`Stop-Loss ${currSymbol}`}
                        className="w-full bg-[#181A20] border border-[#F59E0B]/40 rounded-md px-2 py-1.5 font-mono text-xs text-[#F59E0B]"
                      />
                    </div>

                    {/* Trailing Stop-Loss Selector */}
                    <div className="flex items-center justify-between gap-1 pt-1 border-t border-[#2B3139]/70">
                      <span className="text-[10px] text-[#848E9C]">
                        {t('İzleyen Stop:', 'Trailing SL:')}
                      </span>
                      <div className="flex items-center gap-1">
                        {[0, 0.5, 1, 2, 3].map((pct) => (
                          <button
                            key={pct}
                            type="button"
                            onClick={() => setTrailingStopPct(pct)}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold cursor-pointer ${
                              trailingStopPct === pct
                                ? 'gold-gradient text-[#0B0E11]'
                                : 'bg-[#181A20] border border-[#2B3139] text-[#B7BDC6]'
                            }`}
                          >
                            {pct === 0 ? t('Yok', 'Off') : `%${pct}`}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Risk-Based Position Sizer (% Risk -> Auto Margin) */}
                    <div className="flex items-center justify-between gap-1 pt-1 border-t border-[#2B3139]/70">
                      <span className="text-[10px] text-[#848E9C]">
                        {t('Risk → Oto Marjin:', 'Risk → Margin:')}
                      </span>
                      <div className="flex items-center gap-1">
                        {[0.5, 1, 2, 5].map((riskPct) => (
                          <button
                            key={riskPct}
                            type="button"
                            onClick={() => {
                              const slDistFraction =
                                parsedSl && entryRefPrice > 0
                                  ? Math.max(0.004, Math.abs(entryRefPrice - parsedSl) / entryRefPrice)
                                  : 0.02;
                              const riskBudgetTry = state.cashTry * (riskPct / 100);
                              const optimalNotional = riskBudgetTry / slDistFraction;
                              const optimalMarginTry = Math.min(
                                state.cashTry * 0.95,
                                Math.max(100, optimalNotional / Math.max(1, leverage))
                              );
                              setMarginCustomTry(fmtDispInput(optimalMarginTry));
                            }}
                            className="px-1.5 py-0.5 rounded bg-[#181A20] border border-[#2B3139] hover:border-[#FCD535] text-[10px] font-mono font-bold text-[#FCD535] cursor-pointer"
                            title={t('Kasanın bu yüzdesini riske edecek optimal marjini hesapla', 'Auto-size margin for this % portfolio risk')}
                          >
                            %{riskPct}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* 1:1 BINANCE DUAL SIDE-BY-SIDE LONG / SHORT BUTTONS */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleSubmitFuturesSide('LONG')}
                    disabled={state.cashTry < 100 || futuresMarginTry < 50}
                    className="py-3 rounded-lg bg-[#0ECB81] hover:brightness-110 active:scale-[0.98] text-[#0B0E11] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1 cursor-pointer disabled:opacity-40 transition-all"
                  >
                    <TrendingUp className="w-4 h-4 shrink-0" />
                    Al / Long
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSubmitFuturesSide('SHORT')}
                    disabled={state.cashTry < 100 || futuresMarginTry < 50}
                    className="py-3 rounded-lg bg-[#F6465D] hover:brightness-110 active:scale-[0.98] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1 cursor-pointer disabled:opacity-40 transition-all"
                  >
                    <TrendingDown className="w-4 h-4 shrink-0" />
                    Sat / Short
                  </button>
                </div>

                {/* Dual-Side Cost & Liquidation Preview (Exact Binance Bottom Ticket Specs) */}
                <div className="grid grid-cols-2 gap-2 pt-1.5 border-t border-[#2B3139] text-[10px] font-mono tabular-nums">
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="font-sans text-[#848E9C]">Maliyet</span>
                      <span className="text-[#EAECEF]">
                        {formatMoney(futuresMarginTry, state.currency, state.usdTryRate, true)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-sans text-[#848E9C]">Long Lik.</span>
                      <span className="text-[#0ECB81] font-bold">
                        {formatPrice(longPreview.liquidationPrice, state.currency, state.usdTryRate)}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1 border-l border-[#2B3139] pl-2">
                    <div className="flex justify-between">
                      <span className="font-sans text-[#848E9C]">Maliyet</span>
                      <span className="text-[#EAECEF]">
                        {formatMoney(futuresMarginTry, state.currency, state.usdTryRate, true)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-sans text-[#848E9C]">Short Lik.</span>
                      <span className="text-[#F6465D] font-bold">
                        {formatPrice(shortPreview.liquidationPrice, state.currency, state.usdTryRate)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 1:1 BINANCE MARGIN RATIO & ACCOUNT HEALTH CARD */}
          <div className="bg-[#181A20] border border-[#2B3139] rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-[#EAECEF] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#0ECB81]" />
                Marjin Oranı
              </div>
              <span
                className={`font-mono text-sm font-extrabold tabular-nums ${
                  accountHealth.marginRatioPct < 35
                    ? 'text-[#0ECB81]'
                    : accountHealth.marginRatioPct < 70
                    ? 'text-[#FCD535]'
                    : 'text-[#F6465D]'
                }`}
              >
                %{accountHealth.marginRatioPct.toFixed(2)}
              </span>
            </div>

            <div className="h-1.5 w-full rounded-full bg-[#0B0E11] overflow-hidden border border-[#2B3139]">
              <div
                className={`h-full transition-all duration-300 ${
                  accountHealth.marginRatioPct < 35
                    ? 'bg-[#0ECB81]'
                    : accountHealth.marginRatioPct < 70
                    ? 'bg-[#FCD535]'
                    : 'bg-[#F6465D]'
                }`}
                style={{ width: `${Math.max(2, Math.min(100, accountHealth.marginRatioPct))}%` }}
              />
            </div>

            <div className="space-y-1.5 text-[11px] font-mono tabular-nums pt-1">
              <div className="flex justify-between">
                <span className="font-sans text-[#848E9C]">Sürdürme Marjini</span>
                <span className="text-[#EAECEF]">
                  {formatMoney(
                    accountHealth.maintenanceMargin,
                    state.currency,
                    state.usdTryRate,
                    true
                  )}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans text-[#848E9C]">Marjin Bakiyesi</span>
                <span className="text-[#EAECEF] font-semibold">
                  {formatMoney(
                    accountHealth.marginBalance,
                    state.currency,
                    state.usdTryRate,
                    true
                  )}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans text-[#848E9C]">Anlık uPNL</span>
                <span
                  className={`font-bold ${
                    accountHealth.totalUnrealizedPnl >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                  }`}
                >
                  {accountHealth.totalUnrealizedPnl >= 0 ? '+' : ''}
                  {formatMoney(
                    accountHealth.totalUnrealizedPnl,
                    state.currency,
                    state.usdTryRate,
                    true
                  )}
                </span>
              </div>
            </div>

            {marketMode === 'coinm' && (
              <div className="pt-2 border-t border-[#2B3139] text-[10px] text-[#848E9C] flex items-start gap-1.5 leading-snug">
                <Info className="w-3.5 h-3.5 text-[#FCD535] shrink-0 mt-0.5" />
                <span>
                  COIN-M modunda teminat ve kâr/zarar {activeInstrument.symbol} bazlı kontratlarla
                  hesaplanır (1 Kont = ${coinContractUnitUsd}).
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={() => onOpenTab?.('portfolio')}
              className="w-full py-2 rounded-lg bg-[#0B0E11] border border-[#2B3139] hover:border-[#FCD535]/60 text-[11px] font-bold text-[#FCD535] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Layers className="w-3.5 h-3.5" />
              Portföy & Kaldıraç Risk Simülatörü
            </button>
          </div>
        </div>
      </div>

      {/* LIVE TRADER COMMENTS & REAL-TIME MARKET ANALYSIS FOR EVERY PAIR & COIN */}
      <PairCommentsSection
        instrument={activeInstrument}
        pairLabel={pairDisplay.code}
        candles={candles}
        currency={state.currency}
        usdTryRate={state.usdTryRate}
        playerName={state.playerName}
      />

      {/* PORTRAIT / MOBILE STICKY BINANCE QUICK-TRADE BAR (Visible when viewing Chart or OrderBook) */}
      {(mobilePane === 'chart' || mobilePane === 'book') && (
        <div className="xl:hidden fixed bottom-[58px] left-0 right-0 z-30 bg-[#181A20]/98 backdrop-blur-md border-t border-[#2B3139] px-3 py-2 flex items-center gap-2 shadow-2xl">
          <button
            type="button"
            onClick={() => {
              setActiveSideBias('LONG');
              if (marketMode === 'spot') setSpotSide('buy');
              setMobilePane('trade');
            }}
            className="flex-1 py-2.5 rounded-lg bg-[#0ECB81] text-[#0B0E11] font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
          >
            <TrendingUp className="w-4 h-4" />
            {marketMode === 'spot' ? 'Spot Al' : `Al / Long (${leverage}x)`}
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveSideBias('SHORT');
              if (marketMode === 'spot') setSpotSide('sell');
              setMobilePane('trade');
            }}
            className="flex-1 py-2.5 rounded-lg bg-[#F6465D] text-white font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
          >
            <TrendingDown className="w-4 h-4" />
            {marketMode === 'spot' ? 'Spot Sat' : `Sat / Short (${leverage}x)`}
          </button>
        </div>
      )}
    </div>
  );
};
