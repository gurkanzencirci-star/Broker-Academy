import React, { useEffect, useRef, useState } from 'react';
import { Globe, Search, Sparkles } from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { MarketInstrument } from '../types';

export type ChartTimeframe = '1m' | '5m' | '15m' | '1h' | '4h' | '1d';

const TIMEFRAME_TO_TV: Record<ChartTimeframe, string> = {
  '1m': '1',
  '5m': '5',
  '15m': '15',
  '1h': '60',
  '4h': '240',
  '1d': 'D',
};

const SPECIAL_TV_MAP: Record<string, string> = {
  // Forex & Commodities
  USDTRY: 'FX:USDTRY',
  EURTRY: 'FX:EURTRY',
  GBPTRY: 'FX:GBPTRY',
  CHFTRY: 'FX_IDC:CHFTRY',
  JPYTRY: 'FX_IDC:JPYTRY',
  CADTRY: 'FX_IDC:CADTRY',
  AUDTRY: 'FX_IDC:AUDTRY',
  EURUSD: 'FX:EURUSD',
  GBPUSD: 'FX:GBPUSD',
  USDJPY: 'FX:USDJPY',
  USDCHF: 'FX:USDCHF',
  AUDUSD: 'FX:AUDUSD',
  NZDUSD: 'FX:NZDUSD',
  USDCAD: 'FX:USDCAD',
  EURGBP: 'FX:EURGBP',
  EURJPY: 'FX:EURJPY',
  GBPJPY: 'FX:GBPJPY',
  AUDJPY: 'FX:AUDJPY',
  GAUTRY: 'FX_IDC:XAUTRYG',
  XAGTRY: 'FX_IDC:XAGTRYG',
  XAUUSD: 'OANDA:XAUUSD',
  XAGUSD: 'OANDA:XAGUSD',
  XPTUSD: 'OANDA:XPTUSD',
  XPDUSD: 'OANDA:XPDUSD',
  BRENT: 'TVC:UKOIL',
  WTI: 'TVC:USOIL',
  NGAS: 'TVC:NATURALGAS',
  COPPER: 'COMEX:HG1!',
  ALUM: 'TVC:ALUMINIUM',
  WHEAT: 'CBOT:ZW1!',
  CORN: 'CBOT:ZC1!',
  COFFEE: 'ICEUS:KC1!',
  COCOA: 'ICEUS:CC1!',
  COTTON: 'ICEUS:CT1!',
  SUGAR: 'ICEUS:SB1!',
  SOYBEAN: 'CBOT:ZS1!',
  // Global Indices
  BIST100: 'BIST:XU100',
  SP500: 'FOREXCOM:SPXUSD',
  NDX100: 'NASDAQ:NDX',
  DAX40: 'XETR:DAX',
  NKY225: 'TVC:NI225',
  DXY: 'TVC:DXY',
  VIX: 'CBOE:VIX',
  FTSE100: 'TVC:UKX',
  // Non-Binance Crypto
  KAS: 'BYBIT:KASUSDT',
  HYPE: 'BYBIT:HYPEUSDT',
  ONDO: 'BYBIT:ONDOUSDT',
  MNT: 'BYBIT:MNTUSDT',
  CRO: 'OKX:CROUSDT',
  AERO: 'COINBASE:AEROUSD',
  // Global Equities (NYSE vs NASDAQ)
  AAPL: 'NASDAQ:AAPL',
  NVDA: 'NASDAQ:NVDA',
  TSLA: 'NASDAQ:TSLA',
  MSFT: 'NASDAQ:MSFT',
  AMZN: 'NASDAQ:AMZN',
  META: 'NASDAQ:META',
  GOOGL: 'NASDAQ:GOOGL',
  AMD: 'NASDAQ:AMD',
  NFLX: 'NASDAQ:NFLX',
  PLTR: 'NASDAQ:PLTR',
  COIN: 'NASDAQ:COIN',
  INTC: 'NASDAQ:INTC',
  AVGO: 'NASDAQ:AVGO',
  ASML: 'NASDAQ:ASML',
  ARM: 'NASDAQ:ARM',
  MSTR: 'NASDAQ:MSTR',
  HOOD: 'NASDAQ:HOOD',
  JPM: 'NYSE:JPM',
  V: 'NYSE:V',
  KO: 'NYSE:KO',
  DIS: 'NYSE:DIS',
  TSM: 'NYSE:TSM',
  LLY: 'NYSE:LLY',
  'BRK.B': 'NYSE:BRK.B',
  BABA: 'NYSE:BABA',
  SAP: 'NYSE:SAP',
  // TEFAS / Fund Proxies
  PPF: 'BIST:XU100',
  EBF: 'FX:USDTRY',
  ALF: 'OANDA:XAUUSD',
  GMF: 'OANDA:XAGUSD',
  KRF: 'BIST:XU100',
  HSF: 'BIST:XU100',
  TEK: 'NASDAQ:NDX',
  YBF: 'NASDAQ:QQQ',
  ENF: 'NASDAQ:ICLN',
  KPF: 'CRYPTOCAP:TOTAL',
};

export const POPULAR_TV_PRESETS = [
  { label: 'BIST 100', tv: 'BIST:XU100' },
  { label: 'THYAO', tv: 'BIST:THYAO' },
  { label: 'FROTO', tv: 'BIST:FROTO' },
  { label: 'S&P 500', tv: 'FOREXCOM:SPXUSD' },
  { label: 'NASDAQ', tv: 'NASDAQ:NDX' },
  { label: 'ONS ALTIN', tv: 'OANDA:XAUUSD' },
  { label: 'BRENT', tv: 'TVC:UKOIL' },
  { label: 'DOLAR END.', tv: 'TVC:DXY' },
  { label: 'KASPA', tv: 'BYBIT:KASUSDT' },
  { label: 'HYPERLIQUID', tv: 'BYBIT:HYPEUSDT' },
  { label: 'NVIDIA', tv: 'NASDAQ:NVDA' },
  { label: 'PALANTIR', tv: 'NASDAQ:PLTR' },
] as const;

export function resolveTradingViewSymbol(instrument: MarketInstrument): string {
  const sym = instrument.symbol.toUpperCase();
  if (SPECIAL_TV_MAP[sym]) return SPECIAL_TV_MAP[sym];
  if (instrument.category === 'bist') return `BIST:${sym}`;
  if (instrument.category === 'crypto') {
    if (instrument.binanceSymbol) return `BINANCE:${instrument.binanceSymbol}`;
    return `CRYPTO:${sym}USD`;
  }
  if (instrument.category === 'global') return `NASDAQ:${sym}`;
  if (instrument.category === 'commodity') return `FX:${sym}`;
  return `BIST:XU100`;
}

interface TradingViewWidgetProps {
  instrument: MarketInstrument;
  timeframe: ChartTimeframe;
  customTvSymbol?: string | null;
  onChangeCustomTvSymbol?: (tvSym: string | null) => void;
  height?: number;
}

export const TradingViewWidget: React.FC<TradingViewWidgetProps> = ({
  instrument,
  timeframe,
  customTvSymbol,
  onChangeCustomTvSymbol,
  height = 470,
}) => {
  const { theme, lang, t } = useAppSettings();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [symbolDraft, setSymbolDraft] = useState(customTvSymbol || '');
  const effectiveSymbol = (customTvSymbol?.trim() || resolveTradingViewSymbol(instrument)).toUpperCase();
  const tvInterval = TIMEFRAME_TO_TV[timeframe] || '15';

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    container.innerHTML = '';

    const widgetWrapper = document.createElement('div');
    widgetWrapper.className = 'tradingview-widget-container__widget';
    widgetWrapper.style.height = `${height}px`;
    widgetWrapper.style.width = '100%';
    container.appendChild(widgetWrapper);

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.type = 'text/javascript';
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: false,
      width: '100%',
      height,
      symbol: effectiveSymbol,
      interval: tvInterval,
      timezone: 'Europe/Istanbul',
      theme: theme === 'dark' ? 'dark' : 'light',
      style: '1',
      locale: lang === 'en' ? 'en' : 'tr',
      allow_symbol_change: true,
      calendar: false,
      hide_side_toolbar: false,
      withdateranges: true,
      details: false,
      hotlist: false,
      studies: ['STD;EMA', 'STD;RSI', 'STD;Bollinger_Bands'],
      support_host: 'https://www.tradingview.com',
    });

    container.appendChild(script);

    return () => {
      container.innerHTML = '';
    };
  }, [effectiveSymbol, tvInterval, height, theme, lang]);

  void t;

  const handleLaunchCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = symbolDraft.trim().toUpperCase();
    if (!cleaned) {
      onChangeCustomTvSymbol?.(null);
      return;
    }
    onChangeCustomTvSymbol?.(cleaned);
  };

  return (
    <div className="space-y-2.5">
      {/* Global Any-Symbol TradingView Launcher Bar */}
      <div className="p-2.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Globe className="w-4 h-4 text-[#FCD535] shrink-0" />
            <div className="text-[11px] text-[#EAECEF] truncate">
              <span className="font-bold">TradingView Tüm Borsalar:</span>{' '}
              <span className="font-mono font-bold text-[#FCD535]">{effectiveSymbol}</span>
            </div>
            {customTvSymbol && (
              <button
                type="button"
                onClick={() => {
                  setSymbolDraft('');
                  onChangeCustomTvSymbol?.(null);
                }}
                className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#1E2329] text-[#B7BDC6] hover:text-white cursor-pointer shrink-0"
              >
                Aktif Pariteye Dön
              </button>
            )}
          </div>

          <form onSubmit={handleLaunchCustom} className="flex items-center gap-1.5 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-3.5 h-3.5 text-[#848E9C] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={symbolDraft}
                onChange={(e) => setSymbolDraft(e.target.value)}
                placeholder="Örn: BIST:FROTO, BYBIT:KASUSDT, OANDA:XAUUSD"
                className="w-full bg-[#181A20] border border-[#2B3139] focus:border-[#FCD535] rounded-lg pl-8 pr-2.5 py-1.5 text-[11px] font-mono text-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg gold-gradient text-[#0B0E11] font-bold text-[11px] flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3 h-3" />
              Grafiği Aç
            </button>
          </form>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          <span className="text-[10px] text-[#848E9C] font-semibold shrink-0">Hızlı Borsalar:</span>
          {POPULAR_TV_PRESETS.map((p) => {
            const active = effectiveSymbol === p.tv;
            return (
              <button
                key={p.tv}
                type="button"
                onClick={() => {
                  setSymbolDraft(p.tv);
                  onChangeCustomTvSymbol?.(p.tv);
                }}
                className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FCD535]/20 border-[#FCD535] text-[#FCD535]'
                    : 'bg-[#181A20] border-[#2B3139] text-[#B7BDC6] hover:border-[#FCD535]/50'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Embedded TradingView Chart Container */}
      <div
        className="rounded-xl overflow-hidden border border-[#2B3139] bg-[#0B0E11]"
        style={{ height: `${height}px` }}
      >
        <div
          ref={containerRef}
          className="tradingview-widget-container w-full h-full"
        />
      </div>
    </div>
  );
};
