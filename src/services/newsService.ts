import { MarketInstrument } from '../types';

export type NewsCategory = 'bist' | 'crypto' | 'commodity' | 'macro';
export type NewsSentiment = 'Pozitif' | 'Negatif' | 'Nötr';

export interface FinancialNewsItem {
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

export interface NewsFeedResponse {
  items: FinancialNewsItem[];
  sourcesLoaded: string[];
  fetchedAt: number;
  mode: 'live-rss' | 'public-api' | 'market-pulse';
}

function buildDynamicMarketPulseNews(markets: MarketInstrument[]): FinancialNewsItem[] {
  const now = Date.now();
  const find = (sym: string) => markets.find((m) => m.symbol === sym);
  const btc = find('BTC');
  const eth = find('ETH');
  const thyao = find('THYAO');
  const asels = find('ASELS');
  const gold = find('GAUTRY');
  const brent = find('BRENT');
  const usd = find('USDTRY');
  const sol = find('SOL');

  const sortedByMove = [...markets].sort((a, b) => Math.abs(b.change24h) - Math.abs(a.change24h));
  const topMover = sortedByMove[0];

  const items: FinancialNewsItem[] = [
    {
      id: 'pulse_btc',
      title: `Bitcoin ${btc && btc.change24h >= 0 ? 'yükseliş ivmesini koruyor' : 'kritik destek bölgesini test ediyor'}: Kurumsal ETF akışları odakta`,
      summary:
        'Küresel kripto piyasalarında spot işlem hacimleri artış gösterirken yatırımcılar ABD makro verileri öncesi kaldıraç oranlarını dengeliyor. EMA 21 üzerindeki kapanışlar trendin devamı açısından yakından izleniyor.',
      source: 'Broker Academy Kripto Masası',
      url: '',
      publishedAt: new Date(now - 6 * 60_000).toISOString(),
      category: 'crypto',
      sentiment: btc && btc.change24h >= 0 ? 'Pozitif' : 'Negatif',
      relatedSymbols: ['BTC', 'ETH'],
      isLiveRss: false,
    },
    {
      id: 'pulse_bist',
      title: 'BIST 100 lokomotif hisselerinde hacim artışı: Havacılık ve savunma öne çıkıyor',
      summary:
        'Yabancı takas oranındaki kademeli toparlanma ve güçlü bilanço beklentileriyle ulaştırma ve savunma sanayii hisselerinde alıcılı seyir hakim. Analistler geri çekilmelerde destek seviyelerini izliyor.',
      source: 'Broker Academy BIST Bülteni',
      url: '',
      publishedAt: new Date(now - 18 * 60_000).toISOString(),
      category: 'bist',
      sentiment: thyao && thyao.change24h >= 0 ? 'Pozitif' : 'Nötr',
      relatedSymbols: ['THYAO', 'ASELS', 'GARAN'],
      isLiveRss: false,
    },
    {
      id: 'pulse_gold',
      title: 'Altın ve değerli metallerde merkez bankası talebi güvenli liman etkisini güçlendiriyor',
      summary:
        'Küresel tahvil faizlerindeki dalgalanma sürerken ons ve gram altın yatırımcı portföylerinde koruma kalkanı rolünü sürdürüyor. Gümüş tarafında da sanayi talebi destekleyici kalıyor.',
      source: 'Emtia & Döviz Strateji',
      url: '',
      publishedAt: new Date(now - 34 * 60_000).toISOString(),
      category: 'commodity',
      sentiment: gold && gold.change24h >= 0 ? 'Pozitif' : 'Nötr',
      relatedSymbols: ['GAUTRY', 'XAGTRY'],
      isLiveRss: false,
    },
    {
      id: 'pulse_macro',
      title: 'Merkez bankaları faiz patikası ve enflasyon verileri döviz paritelerinde oynaklığı artırdı',
      summary:
        'Piyasalar enflasyon eğilimi ve politika faizi yönlendirmelerine odaklanırken USD/TRY ve EUR/TRY paritelerinde dengeli fiyatlama izleniyor. Sabit getirili fonlara talep yüksek kalmaya devam ediyor.',
      source: 'Makro Ekonomi Servisi',
      url: '',
      publishedAt: new Date(now - 52 * 60_000).toISOString(),
      category: 'macro',
      sentiment: usd && Math.abs(usd.change24h) < 0.8 ? 'Nötr' : 'Negatif',
      relatedSymbols: ['USDTRY', 'EURTRY', 'PPF'],
      isLiveRss: false,
    },
    {
      id: 'pulse_sol_eth',
      title: `Layer-1 ekosisteminde rekabet hızlandı: ${sol?.symbol ?? 'SOL'} ve ${eth?.symbol ?? 'ETH'} zincir içi aktivitede öne geçiyor`,
      summary:
        'Merkeziyetsiz borsalardaki günlük işlem hacminin artmasıyla akıllı kontrat ağlarında ücret gelirleri yükseliyor. Kısa vadeli işlemlerde fonlama oranları ve açık pozisyon verileri kritik sinyal üretiyor.',
      source: 'Zincir Üstü Analiz',
      url: '',
      publishedAt: new Date(now - 74 * 60_000).toISOString(),
      category: 'crypto',
      sentiment: eth && eth.change24h >= 0 ? 'Pozitif' : 'Nötr',
      relatedSymbols: ['SOL', 'ETH', 'RENDER'],
      isLiveRss: false,
    },
    {
      id: 'pulse_energy',
      title: 'Enerji ve ham petrol piyasasında arz projeksiyonları: Brent fiyatlaması şirket marjlarını etkiliyor',
      summary:
        'Küresel üretim kotaları ve stok verileri Brent petrolü dar bir bantta tutarken, rafineri ve enerji dağıtım şirketlerinin kârlılık beklentileri piyasa katılımcıları tarafından yeniden fiyatlanıyor.',
      source: 'Küresel Emtia Masası',
      url: '',
      publishedAt: new Date(now - 95 * 60_000).toISOString(),
      category: 'commodity',
      sentiment: brent && brent.change24h >= 0 ? 'Pozitif' : 'Negatif',
      relatedSymbols: ['BRENT', 'TUPRS', 'ASTOR'],
      isLiveRss: false,
    },
    {
      id: 'pulse_asels',
      title: `Savunma ve ihracat odaklı BIST şirketlerinde yeni sözleşme beklentileri güçleniyor`,
      summary:
        'Bakiye sipariş hacmindeki büyüme ve yüksek katma değerli teknoloji ihracatı, orta vadeli kurumsal fon portföylerinde savunma ve sanayi ağırlığının artmasını sağlıyor.',
      source: 'Kurumsal Araştırma',
      url: '',
      publishedAt: new Date(now - 125 * 60_000).toISOString(),
      category: 'bist',
      sentiment: asels && asels.change24h >= 0 ? 'Pozitif' : 'Nötr',
      relatedSymbols: ['ASELS', 'KCHOL', 'FROTO'],
      isLiveRss: false,
    },
  ];

  if (topMover) {
    items.unshift({
      id: `pulse_mover_${topMover.symbol}`,
      title: `Piyasa Alarmı: ${topMover.name} (${topMover.symbol}) son 24 saatte ${
        topMover.change24h >= 0 ? '+' : ''
      }%${topMover.change24h.toFixed(2)} hareketle gündemde`,
      summary: `${topMover.sector} grubundaki ${topMover.name} paritesinde artan hacim ve volatilite yatırımcıların dikkatini çekti. Destek/direnç seviyeleri ve kaldıraç riski canlı grafikten takip edilebilir.`,
      source: 'Canlı Piyasa Radarı',
      url: '',
      publishedAt: new Date(now - 2 * 60_000).toISOString(),
      category:
        topMover.category === 'fund' ? 'macro' : (topMover.category as NewsCategory),
      sentiment: topMover.change24h >= 0 ? 'Pozitif' : 'Negatif',
      relatedSymbols: [topMover.symbol],
      isLiveRss: false,
    });
  }

  return items;
}

async function fetchPublicCryptoCompareFallback(): Promise<FinancialNewsItem[]> {
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 4500);
    const res = await fetch('https://min-api.cryptocompare.com/data/v2/news/?lang=EN', {
      signal: controller.signal,
    });
    clearTimeout(t);
    if (!res.ok) return [];
    const json = (await res.json()) as {
      Data?: Array<{
        id: string;
        title: string;
        body: string;
        source_info?: { name?: string };
        url: string;
        published_on: number;
        imageurl?: string;
        categories?: string;
      }>;
    };
    const rows = json.Data ?? [];
    return rows.slice(0, 10).map((row) => {
      const cats = (row.categories ?? '').toUpperCase();
      const related: string[] = [];
      if (cats.includes('BTC') || row.title.toLowerCase().includes('bitcoin')) related.push('BTC');
      if (cats.includes('ETH') || row.title.toLowerCase().includes('ethereum')) related.push('ETH');
      if (cats.includes('SOL') || row.title.toLowerCase().includes('solana')) related.push('SOL');
      if (related.length === 0) related.push('BTC');

      const safeUrl = /^https:\/\//i.test(row.url) ? row.url : '';
      const safeImg = row.imageurl && /^https:\/\//i.test(row.imageurl) ? row.imageurl : undefined;

      return {
        id: `cc_${row.id}`,
        title: row.title,
        summary:
          row.body && row.body.length > 240 ? `${row.body.slice(0, 237)}...` : row.body || '',
        source: row.source_info?.name || 'CryptoCompare News',
        url: safeUrl,
        publishedAt: new Date((row.published_on || Date.now() / 1000) * 1000).toISOString(),
        category: 'crypto',
        sentiment: 'Nötr',
        relatedSymbols: related.slice(0, 2),
        imageUrl: safeImg,
        isLiveRss: true,
      };
    });
  } catch {
    return [];
  }
}

export async function fetchFinancialNews(
  markets: MarketInstrument[],
  forceRefresh = false
): Promise<NewsFeedResponse> {
  // 1. Primary: Zero-cost server-side RSS aggregator (/api/news)
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(`/api/news${forceRefresh ? '?refresh=1' : ''}`, {
      signal: controller.signal,
    });
    clearTimeout(t);

    if (res.ok) {
      const data = (await res.json()) as {
        items?: FinancialNewsItem[];
        sourcesLoaded?: string[];
        fetchedAt?: number;
      };
      if (data.items && data.items.length > 0) {
        return {
          items: data.items,
          sourcesLoaded: data.sourcesLoaded ?? [],
          fetchedAt: data.fetchedAt ?? Date.now(),
          mode: 'live-rss',
        };
      }
    }
  } catch {
    // Fall through to public keyless API / local pulse
  }

  // 2. Secondary: Keyless CORS-enabled CryptoCompare News + Turkish Market Pulse
  const ccItems = await fetchPublicCryptoCompareFallback();
  const pulseItems = buildDynamicMarketPulseNews(markets);
  if (ccItems.length > 0) {
    return {
      items: [...pulseItems.slice(0, 4), ...ccItems],
      sourcesLoaded: ['CryptoCompare API', 'Broker Academy Piyasa Masası'],
      fetchedAt: Date.now(),
      mode: 'public-api',
    };
  }

  // 3. Always-on live price-driven Turkish financial bulletin
  return {
    items: pulseItems,
    sourcesLoaded: ['Broker Academy Canlı Piyasa Masası'],
    fetchedAt: Date.now(),
    mode: 'market-pulse',
  };
}

export function formatRelativeTimeTr(isoDate: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000));
  if (diffSec < 60) return 'Az önce';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} dk önce`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} sa önce`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} gün önce`;
}
