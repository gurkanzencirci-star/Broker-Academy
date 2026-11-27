import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Newspaper, Radio, TrendingDown, TrendingUp, X } from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { GameEngine } from '../hooks/useGameEngine';
import { NavSection, TradeSubTab } from '../types';
import { formatInstrumentPrice, formatPct } from '../utils/formatters';
import { AssetIcon } from './AssetIcon';

interface LiveHeadline {
  id: string;
  title: string;
  source: string;
  link?: string;
  pubDate?: string;
  symbol?: string;
}

interface LiveGlobalMarqueeProps {
  engine: GameEngine;
  onNavigate: (
    section: NavSection,
    opts?: { symbol?: string; tradeTab?: TradeSubTab }
  ) => void;
}

const MARQUEE_SYMBOLS = [
  'BTC',
  'ETH',
  'SOL',
  'BNB',
  'XRP',
  'BIST100',
  'THYAO',
  'ASELS',
  'GARAN',
  'KCHOL',
  'TUPRS',
  'GAUTRY',
  'USDTRY',
  'EURTRY',
  'NVDA',
  'AAPL',
] as const;

const FALLBACK_HEADLINES_TR: LiveHeadline[] = [
  { id: 'fb1', title: 'Küresel piyasalarda teknoloji ve yarı iletken hisseleri öncülüğünde hacim artışı izleniyor', source: 'Piyasa Bülteni', symbol: 'NVDA' },
  { id: 'fb2', title: 'BIST 100 endeksinde bankacılık ve havacılık hisselerinde kurumsal alım akışı öne çıkıyor', source: 'Borsa İstanbul', symbol: 'BIST100' },
  { id: 'fb3', title: 'Bitcoin ve Ethereum vadeli işlemlerinde fonlama oranları dengeli bölgede seyrediyor', source: 'Kripto Masası', symbol: 'BTC' },
  { id: 'fb4', title: 'Ons altın ve gram altın fiyatları merkez bankası rezerv talebiyle güçlü duruşunu koruyor', source: 'Emtia Servisi', symbol: 'GAUTRY' },
  { id: 'fb5', title: 'USD/TRY ve EUR/TRY paritelerinde makro veri takvimi öncesi yatay konsolidasyon', source: 'Döviz Masası', symbol: 'USDTRY' },
];

function inferSymbolFromHeadline(text: string): string | undefined {
  const lower = text.toLowerCase();
  if (lower.includes('bitcoin') || lower.includes('btc') || lower.includes('kripto')) return 'BTC';
  if (lower.includes('ethereum') || lower.includes('eth')) return 'ETH';
  if (lower.includes('solana') || lower.includes('sol')) return 'SOL';
  if (lower.includes('altın') || lower.includes('gold') || lower.includes('ons')) return 'GAUTRY';
  if (lower.includes('dolar') || lower.includes('fed') || lower.includes('usd')) return 'USDTRY';
  if (lower.includes('euro') || lower.includes('ecb')) return 'EURTRY';
  if (lower.includes('thy') || lower.includes('havacılık')) return 'THYAO';
  if (lower.includes('aselsan') || lower.includes('savunma')) return 'ASELS';
  if (lower.includes('bist') || lower.includes('borsa istanbul') || lower.includes('tcmb')) return 'BIST100';
  if (lower.includes('nvidia') || lower.includes('yapay zeka')) return 'NVDA';
  return undefined;
}

export const LiveGlobalMarquee: React.FC<LiveGlobalMarqueeProps> = ({ engine, onNavigate }) => {
  const { state, marketMap } = engine;
  const { t, lang } = useAppSettings();
  const [headlines, setHeadlines] = useState<LiveHeadline[]>(FALLBACK_HEADLINES_TR);
  const [selectedNews, setSelectedNews] = useState<LiveHeadline | null>(null);

  useEffect(() => {
    let active = true;
    const fetchLiveNews = async () => {
      try {
        const res = await fetch('/api/news');
        if (!res.ok) return;
        const data = await res.json();
        const rawItems: Array<{
          id?: string;
          title?: string;
          source?: string;
          link?: string;
          pubDate?: string;
        }> = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : [];
        if (active && rawItems.length > 0) {
          const parsed: LiveHeadline[] = rawItems
            .filter((item) => item.title && item.title.trim().length > 8)
            .slice(0, 14)
            .map((item, idx) => ({
              id: item.id || `live_${idx}`,
              title: String(item.title).trim(),
              source: item.source || 'Canlı Haber',
              link: item.link,
              pubDate: item.pubDate,
              symbol: inferSymbolFromHeadline(String(item.title)),
            }));
          if (parsed.length > 0) {
            setHeadlines(parsed);
          }
        }
      } catch {
        // Keep existing headlines seamlessly
      }
    };

    fetchLiveNews();
    const timer = window.setInterval(fetchLiveNews, 90_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const tickerInstruments = useMemo(
    () =>
      MARQUEE_SYMBOLS.map((sym) => marketMap[sym]).filter(
        (x): x is NonNullable<typeof x> => Boolean(x)
      ),
    [marketMap]
  );

  return (
    <>
      <div className="rounded-2xl bg-[#0D1119] border border-white/[0.08] overflow-hidden shadow-[0_8px_24px_-12px_rgba(0,0,0,0.75)]">
        {/* Track 1: Continuous Live 1:1 Market Prices */}
        <div className="marquee-wrapper relative flex items-center border-b border-white/[0.06] bg-[#0B0F17] overflow-hidden">
          <div className="relative z-10 shrink-0 px-3 py-2 bg-[#0B0F17] border-r border-white/[0.08] flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#0ECB81] animate-pulse" />
            <span className="font-mono text-[10px] font-extrabold tracking-wider text-[#0ECB81] whitespace-nowrap">
              {t('CANLI PİYASA', 'LIVE MARKETS')}
            </span>
          </div>

          <div className="flex-1 overflow-hidden py-1.5">
            <div className="animate-marquee flex items-center">
              {[0, 1].map((dup) => (
                <div key={dup} className="flex items-center gap-1 pr-2">
                  {tickerInstruments.map((inst) => {
                    const up = inst.change24h >= 0;
                    return (
                      <button
                        key={`${dup}_${inst.symbol}`}
                        type="button"
                        onClick={() =>
                          onNavigate('trade', { symbol: inst.symbol, tradeTab: 'terminal' })
                        }
                        className="px-2.5 py-1 rounded-lg hover:bg-white/[0.06] transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <AssetIcon symbol={inst.symbol} category={inst.category} size="xs" />
                        <span className="font-mono font-bold text-[11px] text-white">
                          {inst.symbol}
                        </span>
                        <span className="font-mono text-[11px] text-[#CBD5E1] tabular-nums">
                          {formatInstrumentPrice(inst.priceTry, inst, state.currency, state.usdTryRate)}
                        </span>
                        <span
                          className={`inline-flex items-center gap-0.5 font-mono text-[10px] font-bold tabular-nums ${
                            up ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                          }`}
                        >
                          {up ? (
                            <TrendingUp className="w-2.5 h-2.5" />
                          ) : (
                            <TrendingDown className="w-2.5 h-2.5" />
                          )}
                          {formatPct(inst.change24h)}
                        </span>
                        <span className="text-white/15 ml-1" aria-hidden="true">
                          ·
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Track 2: Continuous Live Breaking Financial News */}
        <div className="marquee-wrapper relative flex items-center bg-[#0F141F] overflow-hidden">
          <div className="relative z-10 shrink-0 px-3 py-2 bg-[#16121A] border-r border-white/[0.08] flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-[#F6465D] animate-pulse shrink-0" />
            <span className="font-mono text-[10px] font-extrabold tracking-wider text-[#F6465D] whitespace-nowrap">
              {t('SON DAKİKA', 'BREAKING')}
            </span>
          </div>

          <div className="flex-1 overflow-hidden py-1.5">
            <div className="animate-marquee-slow flex items-center">
              {[0, 1].map((dup) => (
                <div key={dup} className="flex items-center gap-3 pr-4">
                  {headlines.map((item) => (
                    <button
                      key={`${dup}_${item.id}`}
                      type="button"
                      onClick={() => setSelectedNews(item)}
                      className="flex items-center gap-2 text-[11.5px] text-[#DCE3EE] hover:text-[#F5D37A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span className="font-mono text-[10px] font-bold text-[#F5D37A]/90 uppercase">
                        [{item.source}]
                      </span>
                      <span className="font-medium">{item.title}</span>
                      {item.symbol && (
                        <span className="font-mono text-[10px] font-bold text-[#38BDF8]">
                          #{item.symbol}
                        </span>
                      )}
                      <span className="text-white/20 mx-1" aria-hidden="true">
                        ◆
                      </span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Compact Breaking News Reader Popover */}
      {selectedNews && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedNews(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#0F141E] border border-white/[0.12] p-5 shadow-2xl space-y-4 animate-page-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#F6465D]">
                <Newspaper className="w-4 h-4" />
                <span>{selectedNews.source}</span>
                {selectedNews.pubDate && (
                  <>
                    <span className="text-white/25">·</span>
                    <span className="text-[#848E9C] font-normal">
                      {new Date(selectedNews.pubDate).toLocaleTimeString(
                        lang === 'en' ? 'en-US' : 'tr-TR',
                        { hour: '2-digit', minute: '2-digit' }
                      )}
                    </span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedNews(null)}
                className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h3 className="font-display font-bold text-base text-white leading-snug">
              {selectedNews.title}
            </h3>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.08]">
              {selectedNews.symbol ? (
                <button
                  type="button"
                  onClick={() => {
                    const sym = selectedNews.symbol!;
                    setSelectedNews(null);
                    onNavigate('trade', { symbol: sym, tradeTab: 'terminal' });
                  }}
                  className="px-3.5 py-2 rounded-xl gold-gradient text-[#07090D] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>
                    {selectedNews.symbol} {t('Grafiğini Aç', 'Open Chart')}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <span className="text-[11px] text-[#7D8899]">
                  {t('Canlı piyasa haber akışı', 'Live financial news wire')}
                </span>
              )}

              <button
                type="button"
                onClick={() => setSelectedNews(null)}
                className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] text-xs font-semibold text-slate-200 cursor-pointer"
              >
                {t('Kapat', 'Close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
