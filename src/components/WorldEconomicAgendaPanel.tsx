import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  CandlestickChart,
  ExternalLink,
  Globe2,
  RefreshCw,
  Search,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { GameEngine } from '../hooks/useGameEngine';
import { NavSection, TradeSubTab } from '../types';
import { formatInstrumentPrice, formatPct } from '../utils/formatters';

type WorldTopic = 'all' | 'stocks' | 'crypto' | 'macro' | 'turkey';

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

interface WorldEconomyResponse {
  bulletins: WorldEconomyBulletin[];
  sources: { title: string; uri: string }[];
  fetchedAt: number;
  topic: WorldTopic;
  cached?: boolean;
}

interface WorldEconomicAgendaPanelProps {
  engine: GameEngine;
  onNavigate: (section: NavSection, opts?: { symbol?: string; tradeTab?: TradeSubTab }) => void;
}

const TOPIC_TABS: { id: WorldTopic; labelTr: string; labelEn: string }[] = [
  { id: 'all', labelTr: 'Tümü', labelEn: 'All' },
  { id: 'stocks', labelTr: 'Borsalar & Hisse', labelEn: 'Equities' },
  { id: 'crypto', labelTr: 'Kripto', labelEn: 'Crypto' },
  { id: 'macro', labelTr: 'Merkez Bankaları', labelEn: 'Macro & Fed' },
  { id: 'turkey', labelTr: 'BIST & Türkiye', labelEn: 'BIST & Turkey' },
];

const CATEGORY_LABELS: Record<WorldEconomyBulletin['category'], { tr: string; en: string }> = {
  stocks: { tr: 'Küresel Borsalar', en: 'Global Equities' },
  crypto: { tr: 'Kripto Piyasası', en: 'Crypto Markets' },
  macro: { tr: 'Makro & Merkez Bankaları', en: 'Macro & Central Banks' },
  turkey: { tr: 'BIST & Türkiye Ekonomisi', en: 'BIST & Turkey' },
};

export const WorldEconomicAgendaPanel: React.FC<WorldEconomicAgendaPanelProps> = ({
  engine,
  onNavigate,
}) => {
  const { marketMap, state } = engine;
  const { lang, t } = useAppSettings();

  const [topic, setTopic] = useState<WorldTopic>('all');
  const [data, setData] = useState<WorldEconomyResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadAgenda = useCallback(
    async (selectedTopic: WorldTopic, forceRefresh = false) => {
      if (forceRefresh) setRefreshing(true);
      else setLoading(true);
      setErrorMsg(null);
      try {
        const qs = new URLSearchParams({
          topic: selectedTopic,
          lang: lang === 'en' ? 'en' : 'tr',
          ...(forceRefresh ? { refresh: '1' } : {}),
        });
        const res = await fetch(`/api/world-economy-news?${qs.toString()}`);
        const json = await res.json();
        if (!res.ok) {
          setErrorMsg(
            json?.error ||
              t(
                'Dünya Ekonomik Gündemi yüklenirken bir hata oluştu.',
                'Unable to load World Economic Agenda right now.'
              )
          );
          return;
        }
        setData(json as WorldEconomyResponse);
      } catch {
        setErrorMsg(
          t(
            'Sunucuya bağlanılamadı. Lütfen tekrar deneyin.',
            'Network connection failed. Please try again.'
          )
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [lang, t]
  );

  useEffect(() => {
    loadAgenda(topic, false);
  }, [topic, loadAgenda]);

  const bulletins = data?.bulletins ?? [];
  const sources = data?.sources ?? [];

  return (
    <section className="rounded-2xl bg-[#0F141E] border border-white/[0.08] overflow-hidden">
      {/* Editorial Newsroom Top Bar */}
      <div className="px-4 sm:px-5 py-4 border-b border-white/[0.07] bg-[#0B0F17] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Globe2 className="w-5 h-5 text-[#F5D37A] shrink-0" />
            <h2 className="font-display font-extrabold text-base sm:text-lg text-white tracking-tight">
              {t('Dünya Ekonomik Gündemi', 'World Economic Agenda')}
            </h2>
            <span className="text-white/20 hidden sm:inline" aria-hidden="true">·</span>
            <span className="text-xs text-[#0ECB81] font-semibold inline-flex items-center gap-1">
              <Search className="w-3.5 h-3.5 text-[#0ECB81]" />
              <span>{t('Ücretsiz Canlı Küresel RSS Akışı', 'Free Live Global Wire')}</span>
            </span>
          </div>
          <p className="text-xs text-[#9AA5B6] mt-0.5">
            {t(
              'Kotasız, sınırsız canlı küresel borsalar, BIST 100 ve kripto haber akışı',
              'Unlimited free live global equities, BIST 100, and crypto news wire'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex items-center p-0.5 rounded-lg bg-[#080B12] border border-white/[0.07] overflow-x-auto max-w-full">
            {TOPIC_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTopic(tab.id)}
                className={`px-2.5 py-1.5 rounded-md text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  topic === tab.id
                    ? 'bg-[#1D2536] text-[#F5D37A]'
                    : 'text-[#848E9C] hover:text-white'
                }`}
              >
                {t(tab.labelTr, tab.labelEn)}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => loadAgenda(topic, true)}
            disabled={loading || refreshing}
            className="h-8 px-3 rounded-lg bg-[#141C2B] hover:bg-[#1B263B] border border-white/[0.1] hover:border-[#F5D37A]/50 text-[11px] font-bold text-[#F5D37A] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading || refreshing ? 'animate-spin' : ''}`} />
            <span>{t('Canlı Tara', 'Refresh')}</span>
          </button>
        </div>
      </div>

      {/* Main Bulletin Area */}
      <div className="p-4 sm:p-5 space-y-4">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="rounded-xl bg-[#0A0E16] border border-white/[0.07] p-4 space-y-3 animate-pulse"
              >
                <div className="h-3 w-32 bg-white/10 rounded" />
                <div className="h-4 w-full bg-white/10 rounded" />
                <div className="h-4 w-4/5 bg-white/10 rounded" />
                <div className="h-12 w-full bg-white/[0.05] rounded" />
                <div className="h-7 w-2/3 bg-white/[0.06] rounded" />
              </div>
            ))}
          </div>
        ) : errorMsg ? (
          <div className="rounded-xl bg-[#0A0E16] border border-[#F6465D]/35 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#F6465D] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="text-xs font-bold text-white">
                  {t('Canlı Gündem Akışı Alınamadı', 'Live Agenda Feed Unavailable')}
                </div>
                <p className="text-xs text-[#9AA5B6] leading-relaxed">{errorMsg}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => loadAgenda(topic, true)}
              className="px-4 py-2 rounded-lg gold-gradient text-[#07090D] font-extrabold text-xs cursor-pointer shrink-0 whitespace-nowrap"
            >
              {t('Tekrar Dene', 'Retry')}
            </button>
          </div>
        ) : bulletins.length === 0 ? (
          <div className="rounded-xl bg-[#0A0E16] border border-white/[0.07] py-10 text-center text-xs text-[#848E9C]">
            {t('Bu kategori için güncel bülten bulunamadı.', 'No current bulletins found for this topic.')}
          </div>
        ) : (
          <>
            {/* Editorial Bulletin Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {bulletins.map((item) => {
                const isPos = item.sentiment === 'Pozitif';
                const isNeg = item.sentiment === 'Negatif';
                const catLabel = CATEGORY_LABELS[item.category] ?? CATEGORY_LABELS.macro;
                return (
                  <article
                    key={item.id}
                    className="rounded-xl bg-[#0A0E16] border border-white/[0.08] hover:border-[#F5D37A]/40 p-4 flex flex-col justify-between gap-3.5 transition-colors"
                  >
                    <div className="space-y-2.5">
                      {/* Clean Unboxed Metadata Line (Zero-Pill Discipline) */}
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <div className="flex items-center gap-1.5 text-[#848E9C] min-w-0 truncate">
                          <span className="font-semibold text-[#C8D0DC] truncate">
                            {t(catLabel.tr, catLabel.en)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-semibold whitespace-nowrap ${
                              item.impactLevel === 'Yüksek'
                                ? 'text-[#F5D37A]'
                                : 'text-[#848E9C]'
                            }`}
                          >
                            {item.impactLevel} {t('Etki', 'Impact')}
                          </span>
                        </div>

                        <span
                          className={`inline-flex items-center gap-0.5 font-mono text-[11px] font-bold shrink-0 ${
                            isPos
                              ? 'text-[#0ECB81]'
                              : isNeg
                              ? 'text-[#F6465D]'
                              : 'text-[#9AA5B6]'
                          }`}
                        >
                          {isPos ? (
                            <TrendingUp className="w-3 h-3" />
                          ) : isNeg ? (
                            <TrendingDown className="w-3 h-3" />
                          ) : null}
                          <span>{item.sentiment}</span>
                        </span>
                      </div>

                      {/* Headline */}
                      <h3 className="font-display font-bold text-sm sm:text-[15px] text-white leading-snug">
                        {item.headline}
                      </h3>

                      {/* Concise Editorial Body */}
                      <p className="text-xs text-[#9AA5B6] leading-relaxed">{item.summary}</p>

                      {/* Direct Market Impact Callout (Subtle Surface Contrast, No Left Stripe) */}
                      <div className="rounded-lg bg-[#111725] border border-white/[0.06] px-3 py-2 text-[11px] text-[#D6DCE6] leading-snug">
                        <span className="font-semibold text-[#F5D37A]">
                          {t('Piyasa Etkisi:', 'Market Impact:')}{' '}
                        </span>
                        {item.marketImpact}
                      </div>
                    </div>

                    {/* Interactive Symbols + Source Attribution Footer */}
                    <div className="pt-2.5 border-t border-white/[0.06] space-y-2.5">
                      {item.affectedSymbols.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {item.affectedSymbols.map((sym) => {
                            const inst = marketMap[sym];
                            return (
                              <button
                                key={sym}
                                type="button"
                                onClick={() =>
                                  onNavigate('trade', { symbol: sym, tradeTab: 'terminal' })
                                }
                                className="px-2 py-1 rounded-lg bg-[#141B29] hover:bg-[#1C2639] border border-white/[0.08] hover:border-[#F5D37A]/55 font-mono text-[10.5px] tabular-nums inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                              >
                                <CandlestickChart className="w-3 h-3 text-[#F5D37A]" />
                                <span className="font-bold text-white">{sym}</span>
                                {inst && (
                                  <>
                                    <span className="text-[#9AA5B6]">
                                      {formatInstrumentPrice(
                                        inst.priceTry,
                                        inst,
                                        state.currency,
                                        state.usdTryRate
                                      )}
                                    </span>
                                    <span
                                      className={
                                        inst.change24h >= 0
                                          ? 'text-[#0ECB81] font-bold'
                                          : 'text-[#F6465D] font-bold'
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
                      )}

                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#7D8899]">
                        <span className="truncate">
                          {item.sourceName} · {item.publishedHint}
                        </span>
                        {item.sourceUrl && (
                          <a
                            href={item.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-[#38BDF8] hover:underline shrink-0"
                          >
                            <span>{t('Kaynak', 'Source')}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Verified Google Search Grounding Sources Strip */}
            {sources.length > 0 && (
              <div className="pt-3 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#7D8899]">
                  <span className="font-semibold text-[#9AA5B6]">
                    {t('Doğrulanmış Haber Kaynakları:', 'Verified News Sources:')}
                  </span>
                  {sources.slice(0, 6).map((src) => (
                    <a
                      key={src.uri}
                      href={src.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#C8D0DC] hover:text-[#F5D37A] inline-flex items-center gap-0.5 transition-colors max-w-[200px] truncate"
                    >
                      <span className="truncate">{src.title}</span>
                      <ArrowUpRight className="w-3 h-3 shrink-0" />
                    </a>
                  ))}
                </div>

                {data?.fetchedAt && (
                  <span className="font-mono text-[10px] text-[#6E7A8C] tabular-nums shrink-0">
                    {t('Son tarama', 'Updated')}:{' '}
                    {new Date(data.fetchedAt).toLocaleTimeString('tr-TR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};
