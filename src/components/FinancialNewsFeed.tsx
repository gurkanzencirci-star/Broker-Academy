import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  CandlestickChart,
  Clock,
  Coins,
  ExternalLink,
  Globe2,
  Newspaper,
  Radio,
  RefreshCw,
  Rss,
  Search,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import {
  fetchFinancialNews,
  FinancialNewsItem,
  formatRelativeTimeTr,
  NewsCategory,
  NewsFeedResponse,
} from '../services/newsService';
import { NavSection, TradeSubTab } from '../types';
import { formatPct, formatPrice } from '../utils/formatters';

interface FinancialNewsFeedProps {
  engine: GameEngine;
  onNavigate: (section: NavSection, opts?: { symbol?: string; tradeTab?: TradeSubTab }) => void;
}

const CATEGORY_TABS: {
  id: 'all' | NewsCategory;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'all', label: 'Tüm Haberler', icon: Newspaper },
  { id: 'bist', label: 'BIST & Şirket', icon: BarChart3 },
  { id: 'crypto', label: 'Kripto', icon: CandlestickChart },
  { id: 'commodity', label: 'Altın & Emtia', icon: Coins },
  { id: 'macro', label: 'Makro & Döviz', icon: Globe2 },
];

const CATEGORY_LABEL: Record<NewsCategory, string> = {
  bist: 'BIST & Şirket',
  crypto: 'Kripto',
  commodity: 'Altın & Emtia',
  macro: 'Makro & Döviz',
};

export const FinancialNewsFeed: React.FC<FinancialNewsFeedProps> = ({ engine, onNavigate }) => {
  const { markets, marketMap, state } = engine;

  const [feed, setFeed] = useState<NewsFeedResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [category, setCategory] = useState<'all' | NewsCategory>('all');
  const [search, setSearch] = useState('');
  const [selectedArticle, setSelectedArticle] = useState<FinancialNewsItem | null>(null);

  const loadNews = useCallback(
    async (force = false) => {
      if (force) setRefreshing(true);
      else setLoading(true);
      try {
        const res = await fetchFinancialNews(markets, force);
        setFeed(res);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    loadNews(false);
    const interval = setInterval(() => loadNews(false), 120_000);
    return () => clearInterval(interval);
  }, [loadNews]);

  const filteredItems = useMemo(() => {
    const list = feed?.items ?? [];
    const q = search.trim().toLowerCase();
    return list.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q) ||
        item.relatedSymbols.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [feed, category, search]);

  // Live Market Sentiment Barometer from actual news + market prices
  const sentimentStats = useMemo(() => {
    const items = feed?.items ?? [];
    const bullNews = items.filter((i) => i.sentiment === 'Pozitif').length;
    const bearNews = items.filter((i) => i.sentiment === 'Negatif').length;
    const bullMarkets = markets.filter((m) => m.change24h >= 0).length;
    const marketBullPct = markets.length > 0 ? (bullMarkets / markets.length) * 100 : 50;
    const newsBullPct =
      bullNews + bearNews > 0 ? (bullNews / (bullNews + bearNews)) * 100 : marketBullPct;
    const blendedBull = Math.round(marketBullPct * 0.6 + newsBullPct * 0.4);
    return {
      bullPct: Math.max(12, Math.min(88, blendedBull)),
      bearPct: Math.max(12, Math.min(88, 100 - blendedBull)),
      bullNews,
      bearNews,
    };
  }, [feed, markets]);

  const breakingHeadlines = (feed?.items ?? []).slice(0, 4);
  const featuredItem = filteredItems[0];
  const secondaryItems = filteredItems.slice(1, 11);

  return (
    <section className="surface-panel rounded-2xl p-5 space-y-5">
      {/* Breaking News Live Strip */}
      {breakingHeadlines.length > 0 && (
        <div className="rounded-xl bg-[#0B0E11] border border-[#FCD535]/35 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F6465D] text-white text-[10px] font-extrabold uppercase tracking-wider shrink-0">
            <Radio className="w-3 h-3" />
            Son Dakika
          </span>
          <div className="flex items-center gap-4 overflow-x-auto text-xs text-[#EAECEF]">
            {breakingHeadlines.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => setSelectedArticle(h)}
                className="whitespace-nowrap hover:text-[#FCD535] transition-colors cursor-pointer flex items-center gap-1.5 shrink-0"
              >
                <span className="text-[#FCD535] font-mono text-[10px]">
                  [{h.relatedSymbols[0] || 'PİYASA'}]
                </span>
                <span className="max-w-[320px] truncate">{h.title}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Visual Editorial Newsroom Banner + Live Market Sentiment Barometer */}
      <div className="media-hero-dark relative rounded-2xl overflow-hidden border border-[#2B3139] p-4 sm:p-5">
        <img
          src={APP_IMAGES.macroCentralBank}
          alt="Canlı Ekonomi ve Borsa Haber Odası"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/85 to-[#0B0E11]/60" />

        <div className="relative z-10 grid grid-cols-1 xl:grid-cols-12 gap-4 items-center">
          <div className="xl:col-span-7 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display font-extrabold text-lg sm:text-xl text-white flex items-center gap-2">
                <Newspaper className="w-5 h-5 text-[#FCD535]" />
                Canlı Ekonomi, Borsa &amp; Kripto Haber Odası
              </h2>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-md border flex items-center gap-1 ${
                  feed?.mode === 'live-rss'
                    ? 'bg-[#0ECB81]/20 border-[#0ECB81]/45 text-[#0ECB81]'
                    : 'bg-[#FCD535]/20 border-[#FCD535]/45 text-[#FCD535]'
                }`}
              >
                <Rss className="w-3 h-3" />
                {feed?.mode === 'live-rss' ? 'Canlı RSS Akışı' : 'Canlı Piyasa Bülteni'}
              </span>
            </div>
            <p className="text-xs text-slate-200/90">
              Gerçek zamanlı haber başlıklarını oku, ilgili paritenin canlı fiyatını anında gör ve tek
              tıkla işlem terminaline geç.
            </p>
          </div>

        {/* Live Market Sentiment Barometer */}
        <div className="xl:col-span-5 p-3.5 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-sm space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-bold text-[#0ECB81] flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              Boğa Duyarlılığı %{sentimentStats.bullPct}
            </span>
            <span className="text-[10px] text-slate-300 font-mono">Piyasa Nabzı</span>
            <span className="font-bold text-[#F6465D] flex items-center gap-1">
              Ayı %{sentimentStats.bearPct}
              <TrendingDown className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="h-2.5 rounded-full overflow-hidden flex bg-white/15">
            <div
              className="h-full bg-[#0ECB81] transition-all duration-500"
              style={{ width: `${sentimentStats.bullPct}%` }}
            />
            <div
              className="h-full bg-[#F6465D] transition-all duration-500"
              style={{ width: `${sentimentStats.bearPct}%` }}
            />
          </div>
        </div>
        </div>
      </div>

      {/* Square Icon Category Filter Tiles + Search & Refresh */}
      <div className="space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {CATEGORY_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`square-nav-tile text-[11px] font-bold ${
                  active
                    ? 'gold-gradient text-[#0B0E11] border-[#FCD535] shadow-md'
                    : 'bg-[#0B0E11] border-[#2B3139] text-[#EAECEF] hover:border-[#FCD535]/60'
                }`}
              >
                <span
                  className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                    active ? 'bg-[#0B0E11]/15 text-[#0B0E11]' : 'bg-[#181A20] text-[#FCD535]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                </span>
                <span className="leading-tight">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-[#848E9C] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Haber, kaynak veya sembol ara (BTC, THYAO, Altın, FED)..."
              className="w-full bg-[#0B0E11] border border-[#2B3139] rounded-xl pl-8 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#FCD535]"
            />
          </div>

          <button
            type="button"
            onClick={() => loadNews(true)}
            disabled={refreshing}
            className="px-3.5 py-2 rounded-xl bg-[#0B0E11] border border-[#2B3139] hover:border-[#FCD535] text-xs font-bold text-[#FCD535] flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Yenile
          </button>
        </div>
      </div>

      {/* News Content Area */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 h-64 rounded-2xl bg-[#0B0E11] border border-[#2B3139] animate-pulse" />
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-28 rounded-xl bg-[#0B0E11] border border-[#2B3139] animate-pulse"
              />
            ))}
          </div>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="py-12 text-center text-xs text-[#848E9C] bg-[#0B0E11] rounded-xl border border-[#2B3139]">
          Bu filtre veya arama için haber bulunamadı.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Featured Lead Headline (5 cols) */}
          {featuredItem && (
            <article
              onClick={() => setSelectedArticle(featuredItem)}
              className="lg:col-span-5 rounded-2xl bg-[#0B0E11] border border-[#2B3139] hover:border-[#FCD535]/60 p-5 flex flex-col justify-between gap-4 transition-all cursor-pointer group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="px-2.5 py-0.5 rounded-md bg-[#FCD535]/15 text-[#FCD535] font-bold">
                    MANŞET · {CATEGORY_LABEL[featuredItem.category]}
                  </span>
                  <span className="text-[#848E9C] flex items-center gap-1 font-mono">
                    <Clock className="w-3 h-3" />
                    {formatRelativeTimeTr(featuredItem.publishedAt)}
                  </span>
                </div>

                <h3 className="font-display font-extrabold text-lg sm:text-xl text-white group-hover:text-[#FCD535] transition-colors leading-snug">
                  {featuredItem.title}
                </h3>

                <p className="text-xs text-[#B7BDC6] leading-relaxed">{featuredItem.summary}</p>
              </div>

              <div className="space-y-3 pt-3 border-t border-[#2B3139]">
                <div className="flex flex-wrap items-center gap-1.5">
                  {featuredItem.relatedSymbols.slice(0, 3).map((sym) => {
                    const inst = marketMap[sym];
                    return (
                      <button
                        key={sym}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onNavigate('trade', { symbol: sym, tradeTab: 'terminal' });
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#181A20] border border-[#2B3139] hover:border-[#FCD535] text-[11px] font-mono flex items-center gap-1.5 cursor-pointer"
                      >
                        <span className="font-bold text-white">{sym}</span>
                        {inst && (
                          <>
                            <span className="text-[#B7BDC6]">
                              {formatPrice(inst.priceTry, state.currency, state.usdTryRate)}
                            </span>
                            <span
                              className={
                                inst.change24h >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                              }
                            >
                              {formatPct(inst.change24h)}
                            </span>
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#848E9C] font-semibold">
                    Kaynak: <span className="text-[#EAECEF]">{featuredItem.source}</span>
                  </span>
                  <span className="text-[#FCD535] font-bold flex items-center gap-1">
                    Detayı Oku <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </article>
          )}

          {/* Secondary News Grid (7 cols) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {secondaryItems.map((item) => {
              const primarySym = item.relatedSymbols[0];
              const inst = primarySym ? marketMap[primarySym] : undefined;
              return (
                <article
                  key={item.id}
                  onClick={() => setSelectedArticle(item)}
                  className="rounded-xl bg-[#0B0E11] border border-[#2B3139] hover:border-[#FCD535]/50 p-3.5 flex flex-col justify-between gap-2.5 transition-all cursor-pointer group"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[10px]">
                      <span
                        className={`font-bold px-2 py-0.5 rounded ${
                          item.sentiment === 'Pozitif'
                            ? 'bg-[#0ECB81]/15 text-[#0ECB81]'
                            : item.sentiment === 'Negatif'
                            ? 'bg-[#F6465D]/15 text-[#F6465D]'
                            : 'bg-[#1E2329] text-[#B7BDC6]'
                        }`}
                      >
                        {CATEGORY_LABEL[item.category]}
                      </span>
                      <span className="text-[#848E9C] font-mono">
                        {formatRelativeTimeTr(item.publishedAt)}
                      </span>
                    </div>
                    <h4 className="font-display font-bold text-xs sm:text-[13px] text-white group-hover:text-[#FCD535] transition-colors line-clamp-2 leading-snug">
                      {item.title}
                    </h4>
                    <p className="text-[11px] text-[#848E9C] line-clamp-2 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#2B3139]/60 text-[10px]">
                    <span className="text-[#848E9C] truncate">{item.source}</span>
                    {primarySym && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onNavigate('trade', { symbol: primarySym, tradeTab: 'terminal' });
                        }}
                        className="px-2 py-0.5 rounded bg-[#181A20] border border-[#2B3139] hover:border-[#FCD535] font-mono font-bold text-[#FCD535] flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        <span>{primarySym}</span>
                        {inst && (
                          <span
                            className={
                              inst.change24h >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                            }
                          >
                            {formatPct(inst.change24h)}
                          </span>
                        )}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Article Detail Modal */}
      {selectedArticle && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedArticle(null)}
        >
          <div
            className="w-full max-w-xl bg-[#181A20] border border-[#2B3139] rounded-2xl p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="px-2 py-0.5 rounded bg-[#FCD535]/15 text-[#FCD535] font-bold">
                    {CATEGORY_LABEL[selectedArticle.category]}
                  </span>
                  <span className="text-[#848E9C]">{selectedArticle.source}</span>
                  <span className="text-[#848E9C] font-mono">
                    · {formatRelativeTimeTr(selectedArticle.publishedAt)}
                  </span>
                </div>
                <h3 className="font-display font-bold text-lg text-white leading-snug">
                  {selectedArticle.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedArticle(null)}
                className="w-8 h-8 rounded-lg bg-[#1E2329] text-[#848E9C] hover:text-white flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-[#EAECEF] leading-relaxed">
              {selectedArticle.summary}
            </p>

            {selectedArticle.relatedSymbols.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-[#2B3139]">
                <div className="text-[11px] font-semibold text-[#848E9C]">
                  İlgili Canlı Piyasa Pariteleri (Tek Tıkla İşleme Git)
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedArticle.relatedSymbols.map((sym) => {
                    const inst = marketMap[sym];
                    return (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => {
                          setSelectedArticle(null);
                          onNavigate('trade', { symbol: sym, tradeTab: 'terminal' });
                        }}
                        className="px-3 py-2 rounded-xl bg-[#0B0E11] border border-[#2B3139] hover:border-[#FCD535] text-xs font-mono flex items-center gap-2 cursor-pointer"
                      >
                        <CandlestickChart className="w-3.5 h-3.5 text-[#FCD535]" />
                        <span className="font-bold text-white">{sym}</span>
                        {inst && (
                          <>
                            <span className="text-[#B7BDC6]">
                              {formatPrice(inst.priceTry, state.currency, state.usdTryRate)}
                            </span>
                            <span
                              className={
                                inst.change24h >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                              }
                            >
                              {formatPct(inst.change24h)}
                            </span>
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-[#2B3139]">
              <span className="text-[10px] text-[#848E9C]">
                Bilgilendirme amaçlıdır, yatırım tavsiyesi değildir.
              </span>
              {selectedArticle.url && selectedArticle.url.startsWith('http') && (
                <a
                  href={selectedArticle.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-[#FCD535] hover:underline flex items-center gap-1"
                >
                  Kaynağa Git <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
