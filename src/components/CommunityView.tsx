import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  MessageSquare,
  Radio,
  Send,
  TrendingDown,
  TrendingUp,
  Trophy,
  UserCheck,
} from 'lucide-react';
import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  where,
} from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { GLOBAL_LEADERBOARD_RIVALS } from '../data/community';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { GameEngine } from '../hooks/useGameEngine';
import { ForumPost, MarketInstrument } from '../types';
import { formatMoney, formatPct, formatPrice } from '../utils/formatters';
import { LiveMarketChat } from './LiveMarketChat';

interface CommunityViewProps {
  engine: GameEngine;
}

interface RealPriceForumPost {
  id: string;
  isLiveDesk: boolean;
  authorName: string;
  rankTitle: string;
  level: number;
  category: ForumPost['category'];
  symbol: string;
  livePriceLabel: string;
  change24h?: number;
  title: string;
  content: string;
  createdAtMs: number;
}

const LIVE_ANALYSIS_SYMBOLS = [
  { symbol: 'BTC', author: 'Kaan Demir · Kurumsal Desk', rank: 'Baş Yatırım Direktörü', level: 8, category: 'Kripto Sinyal' as const },
  { symbol: 'ETH', author: 'Selin Kaya · On-Chain Analiz', rank: 'Hedge Fon Yöneticisi', level: 7, category: 'Teknik Analiz' as const },
  { symbol: 'THYAO', author: 'Emre Yılmaz · BIST Masası', rank: 'Kıdemli Portföy Yöneticisi', level: 6, category: 'BIST Gündem' as const },
  { symbol: 'ASELS', author: 'Elif Arslan · Savunma & Sanayi', rank: 'Yatırım Bankası CEO', level: 9, category: 'BIST Gündem' as const },
  { symbol: 'GAUTRY', author: 'Defne Karahan · Emtia Masası', rank: 'Piyasa Stratejisti', level: 5, category: 'Teknik Analiz' as const },
  { symbol: 'NVDA', author: 'Burak Öztürk · ABD Teknoloji', rank: 'Fon Direktörü', level: 8, category: 'Kaldıraç Stratejisi' as const },
  { symbol: 'SOL', author: 'Mert Çelik · Kripto Türev', rank: 'Kıdemli Yatırım Uzmanı', level: 5, category: 'Kripto Sinyal' as const },
  { symbol: 'USDTRY', author: 'Zeynep Aksoy · Makro Hazine', rank: 'Küresel Finans Mimarı', level: 12, category: 'İmparatorluk' as const },
];

function buildRealPriceAnalysisPosts(
  marketMap: Record<string, MarketInstrument>,
  currency: 'TRY' | 'USD',
  usdTryRate: number
): RealPriceForumPost[] {
  const now = Date.now();
  return LIVE_ANALYSIS_SYMBOLS.map((cfg, idx) => {
    const inst = marketMap[cfg.symbol];
    if (!inst) return null;

    const priceStr = formatPrice(inst.priceTry, currency, usdTryRate);
    const supStr = formatPrice(inst.priceTry * 0.978, currency, usdTryRate);
    const resStr = formatPrice(inst.priceTry * 1.024, currency, usdTryRate);
    const pct = inst.change24h;
    const pctStr = formatPct(pct);

    const trendWord =
      pct >= 1.5
        ? 'güçlü yükseliş ivmesiyle alıcı kontrolünde'
        : pct <= -1.5
        ? 'satış baskısı altında ve kritik destek testinde'
        : 'dar bantta dengeli konsolidasyon aşamasında';

    const strategyText =
      pct >= 1.5
        ? `Anlık ${priceStr} (${pctStr}) fiyatı üzerinden geri çekilmelerde ${supStr} bölgesi ana talep desteği olarak izleniyor. ${resStr} direnci hacimli kırılırsa yükseliş dalgası genişleyebilir.`
        : pct <= -1.5
        ? `Anlık ${priceStr} (${pctStr}) seviyesinde kısa vadeli satıcılar baskın. ${supStr} desteğinin korunması tepki alımı için kritik; kaldıraçlı işlemlerde stop-loss mesafesi dar tutulmalı.`
        : `Anlık ${priceStr} (${pctStr}) çevresinde volatilite daraldı. ${supStr} desteği ile ${resStr} direnci arasındaki kırılım yönü yeni trendin teyidi olacaktır.`;

    return {
      id: `live-analysis-${cfg.symbol}`,
      isLiveDesk: true,
      authorName: cfg.author,
      rankTitle: cfg.rank,
      level: cfg.level,
      category: cfg.category,
      symbol: inst.symbol,
      livePriceLabel: `${priceStr} (${pctStr})`,
      change24h: pct,
      title: `${inst.symbol} Canlı Fiyat Analizi: ${priceStr} (${pctStr}) — ${inst.name}`,
      content: `${inst.name} (${inst.symbol}) şu an ${trendWord}. ${strategyText}`,
      createdAtMs: now - idx * 12 * 60_000,
    };
  }).filter(Boolean) as RealPriceForumPost[];
}

export const CommunityView: React.FC<CommunityViewProps> = ({ engine }) => {
  const { state, markets, marketMap, netWorthTry, levelInfo, currentOffice } = engine;
  const { user, profile, setProfileModalOpen } = useAuth();

  const [viewMode, setViewMode] = useState<'forum' | 'chat' | 'leaderboard'>('forum');
  const [categoryFilter, setCategoryFilter] = useState<'Tümü' | ForumPost['category']>('Tümü');
  const [memberPosts, setMemberPosts] = useState<RealPriceForumPost[]>([]);

  // Composer state
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState<ForumPost['category']>('Teknik Analiz');
  const [newSymbol, setNewSymbol] = useState('BTC');
  const [publishing, setPublishing] = useState(false);

  // Subscribe to real Firestore member analyses
  useEffect(() => {
    const q = query(
      collection(db, 'communityPosts'),
      where('visibility', '==', 'public'),
      limit(40)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const docs: RealPriceForumPost[] = snap.docs.map((d) => {
          const data = d.data();
          const ts = data.createdAt as Timestamp | null | undefined;
          const sym = String(data.symbol || 'BTC');
          return {
            id: d.id,
            isLiveDesk: false,
            authorName: String(data.authorName || 'Üye Broker'),
            rankTitle: String(data.rankTitle || 'Broker Üyesi'),
            level: Number(data.level || 1),
            category: (data.category as ForumPost['category']) || 'Teknik Analiz',
            symbol: sym,
            livePriceLabel: String(data.livePriceLabel || ''),
            change24h: marketMap[sym]?.change24h,
            title: String(data.title || ''),
            content: String(data.content || ''),
            createdAtMs: ts?.toMillis ? ts.toMillis() : Date.now(),
          };
        });
        setMemberPosts(docs);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'communityPosts');
      }
    );
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const liveDeskPosts = useMemo(
    () => buildRealPriceAnalysisPosts(marketMap, state.currency, state.usdTryRate),
    [marketMap, state.currency, state.usdTryRate]
  );

  const allPosts = useMemo(() => {
    const merged = [...memberPosts, ...liveDeskPosts].sort(
      (a, b) => b.createdAtMs - a.createdAtMs
    );
    if (categoryFilter === 'Tümü') return merged;
    return merged.filter((p) => p.category === categoryFilter);
  }, [memberPosts, liveDeskPosts, categoryFilter]);

  const leaderboard = useMemo(() => {
    const companiesCount = Object.values(state.ownedCompanies).filter((l) => l > 0).length;
    const closed = state.trades.filter((t) => t.realizedPnlTry !== 0);
    const wins = closed.filter((t) => t.realizedPnlTry > 0).length;
    const myWinRate = closed.length > 0 ? (wins / closed.length) * 100 : 0;

    const me = {
      id: 'me',
      name: `${profile?.displayName || state.playerName} (Sen)`,
      title: levelInfo.title,
      level: levelInfo.level,
      netWorthTry,
      winRatePct: myWinRate,
      companiesCount,
      officeName: currentOffice.name,
    };
    return [...GLOBAL_LEADERBOARD_RIVALS, me].sort((a, b) => b.netWorthTry - a.netWorthTry);
  }, [
    profile?.displayName,
    state.playerName,
    state.ownedCompanies,
    state.trades,
    levelInfo,
    netWorthTry,
    currentOffice.name,
  ]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setProfileModalOpen(true);
      return;
    }
    const title = newTitle.trim();
    const content = newContent.trim();
    if (title.length < 4 || content.length < 8 || publishing) return;

    const inst = marketMap[newSymbol];
    const liveLabel = inst
      ? `${formatPrice(inst.priceTry, state.currency, state.usdTryRate)} (${formatPct(inst.change24h)})`
      : newSymbol;

    setPublishing(true);
    try {
      await addDoc(collection(db, 'communityPosts'), {
        authorUid: user.uid,
        authorName: (profile?.displayName || user.displayName || state.playerName).slice(0, 60),
        rankTitle: levelInfo.title.slice(0, 60),
        level: Math.max(1, Math.min(99, levelInfo.level)),
        category: newCategory,
        symbol: newSymbol.slice(0, 16),
        livePriceLabel: liveLabel.slice(0, 40),
        title: title.slice(0, 120),
        content: content.slice(0, 1000),
        visibility: 'public',
        createdAt: serverTimestamp(),
      });
      setNewTitle('');
      setNewContent('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'communityPosts');
    } finally {
      setPublishing(false);
    }
  };

  const trackedSymbols = useMemo(() => markets.slice(0, 20).map((m) => m.symbol), [markets]);

  const myRank = leaderboard.findIndex((x) => x.id === 'me') + 1;

  return (
    <div className="space-y-5 animate-page-enter">
      {/* Community Trading Floor Visual Hero */}
      <div className="media-hero-dark relative rounded-2xl overflow-hidden border border-[#2B3139] min-h-[152px] flex items-end shadow-lg">
        <img
          src={APP_IMAGES.researchDesk}
          alt="Yatırımcı Topluluğu ve Analist Masası"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/82 to-[#0B0E11]/45" />
        <div className="relative z-10 w-full p-5 sm:p-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-xl">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#FCD535] flex items-center gap-1.5">
              <Radio className="w-4 h-4" />
              Kurumsal Analist Masası & Küresel Yatırımcı Ağı
            </div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white mt-1">
              Canlı Fiyat Yorumları, Sohbet Odası ve Küresel Liderlik
            </h2>
            <p className="text-xs text-[#EAECEF]/85 mt-1">
              Tüm forum analizleri ve sohbet akışı gerçek piyasa fiyatlarıyla anlık senkronize çalışır.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 font-mono tabular-nums shrink-0">
            <div className="px-3 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-md text-center">
              <div className="font-sans text-[10px] text-[#B7BDC6]">Küresel Sıran</div>
              <div className="text-sm font-extrabold text-[#FCD535]">#{myRank}</div>
            </div>
            <div className="px-3 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-md text-center">
              <div className="font-sans text-[10px] text-[#B7BDC6]">Canlı Analiz</div>
              <div className="text-sm font-extrabold text-[#0ECB81]">{allPosts.length}</div>
            </div>
            <div className="px-3 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-md text-center">
              <div className="font-sans text-[10px] text-[#B7BDC6]">İzlenen Parite</div>
              <div className="text-sm font-extrabold text-white">{markets.length}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Square Icon Sub-Navigation */}
      <div className="grid grid-cols-3 gap-2.5">
        {(
          [
            {
              id: 'forum',
              label: 'Gerçek Piyasa Forumu',
              sub: `${allPosts.length} canlı fiyat analizi`,
              icon: BarChart3,
            },
            {
              id: 'chat',
              label: 'Canlı Sohbet Odası',
              sub: 'Analist Botlar + Üyeler',
              icon: Radio,
            },
            {
              id: 'leaderboard',
              label: 'Küresel Liderlik',
              sub: `Sıran: #${leaderboard.findIndex((x) => x.id === 'me') + 1}`,
              icon: Trophy,
            },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = viewMode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setViewMode(item.id)}
              className={`square-nav-tile text-xs font-bold ${
                active
                  ? 'gold-gradient text-[#0B0E11] border-[#FCD535] shadow-md'
                  : 'bg-[#181A20] border-[#2B3139] text-[#EAECEF] hover:border-[#FCD535]/60'
              }`}
            >
              <span
                className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                  active ? 'bg-[#0B0E11]/15 text-[#0B0E11]' : 'bg-[#0B0E11] text-[#FCD535]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
              </span>
              <span className="leading-tight">{item.label}</span>
              <span
                className={`text-[10px] font-normal ${
                  active ? 'text-[#0B0E11]/75 font-semibold' : 'text-[#848E9C]'
                }`}
              >
                {item.sub}
              </span>
            </button>
          );
        })}
      </div>

      {/* MODE 1: REAL-PRICE MARKET FORUM + SIDE LIVE CHAT */}
      {viewMode === 'forum' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left 7 Cols: Live-Price Analysis Feed & Member Publisher */}
          <div className="xl:col-span-7 space-y-4">
            {/* Member Real-Price Post Composer */}
            <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display font-bold text-sm text-white flex items-center gap-2">
                    <Activity className="w-4 h-4 text-[#0ECB81]" />
                    Canlı Fiyat Etiketli Piyasa Yorumu Paylaş
                  </h3>
                  <p className="text-[11px] text-[#848E9C]">
                    Yorumun seçtiğin paritenin o anki gerçek piyasa fiyatıyla etiketlenerek yayınlanır.
                  </p>
                </div>
              </div>

              {user ? (
                <form onSubmit={handlePublish} className="space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <select
                      value={newSymbol}
                      onChange={(e) => setNewSymbol(e.target.value)}
                      className="bg-[#0B0E11] border border-[#2B3139] rounded-xl px-3 py-2 text-xs font-mono font-bold text-[#FCD535]"
                    >
                      {trackedSymbols.map((sym) => (
                        <option key={sym} value={sym}>
                          ${sym}
                        </option>
                      ))}
                    </select>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as ForumPost['category'])}
                      className="bg-[#0B0E11] border border-[#2B3139] rounded-xl px-3 py-2 text-xs text-white"
                    >
                      <option value="Teknik Analiz">Teknik Analiz</option>
                      <option value="Kripto Sinyal">Kripto Sinyal</option>
                      <option value="BIST Gündem">BIST Gündem</option>
                      <option value="Kaldıraç Stratejisi">Kaldıraç Stratejisi</option>
                      <option value="İmparatorluk">İmparatorluk</option>
                    </select>
                    <div className="col-span-2 sm:col-span-1 px-3 py-2 rounded-xl bg-[#0B0E11] border border-[#2B3139] text-[11px] font-mono text-[#0ECB81] flex items-center justify-center">
                      {marketMap[newSymbol]
                        ? formatPrice(
                            marketMap[newSymbol].priceTry,
                            state.currency,
                            state.usdTryRate
                          )
                        : '—'}
                    </div>
                  </div>

                  <input
                    type="text"
                    required
                    minLength={4}
                    maxLength={120}
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Analiz başlığı (Örn: BTC direnç kırılımı ve hacim teyidi)"
                    className="w-full bg-[#0B0E11] border border-[#2B3139] focus:border-[#FCD535] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
                  />

                  <textarea
                    required
                    minLength={8}
                    maxLength={950}
                    rows={3}
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    placeholder="Destek/direnç seviyelerini, teknik görünümü ve risk planını yaz..."
                    className="w-full bg-[#0B0E11] border border-[#2B3139] focus:border-[#FCD535] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none resize-none"
                  />

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={publishing}
                      className="px-5 py-2.5 rounded-xl gold-gradient text-[#0B0E11] font-bold text-xs flex items-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {publishing ? 'Yayınlanıyor...' : 'Analizi Yayınla'}
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setProfileModalOpen(true)}
                  className="w-full py-3 rounded-xl bg-[#0B0E11] border border-[#FCD535]/40 hover:border-[#FCD535] text-xs font-bold text-[#FCD535] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserCheck className="w-4 h-4" />
                  Analiz Paylaşmak için Google ile Giriş Yap / Kayıt Ol
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  'Tümü',
                  'Teknik Analiz',
                  'Kripto Sinyal',
                  'BIST Gündem',
                  'Kaldıraç Stratejisi',
                  'İmparatorluk',
                ] as const
              ).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer ${
                    categoryFilter === cat
                      ? 'gold-gradient text-[#0B0E11] border-[#FCD535]'
                      : 'bg-[#181A20] border-[#2B3139] text-[#B7BDC6] hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Real-Price Analysis Feed */}
            <div className="space-y-3">
              {allPosts.map((post) => {
                const liveInst = marketMap[post.symbol];
                const up = (liveInst?.change24h ?? post.change24h ?? 0) >= 0;
                return (
                  <article
                    key={post.id}
                    className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            post.isLiveDesk
                              ? 'bg-[#38BDF8]/15 text-[#38BDF8]'
                              : 'bg-[#0ECB81]/15 text-[#0ECB81]'
                          }`}
                        >
                          {post.isLiveDesk ? 'CANLI PİYASA DESK' : 'ÜYE ANALİZİ'}
                        </span>
                        <span className="text-xs font-bold text-white">{post.authorName}</span>
                        <span className="text-[10px] text-[#848E9C]">
                          · Sv.{post.level} {post.rankTitle}
                        </span>
                      </div>

                      <span className="px-2.5 py-1 rounded-lg bg-[#0B0E11] border border-[#2B3139] font-mono text-[11px] font-bold flex items-center gap-1.5">
                        <span className="text-[#FCD535]">${post.symbol}</span>
                        <span className={up ? 'text-[#0ECB81]' : 'text-[#F6465D]'}>
                          {up ? (
                            <TrendingUp className="w-3 h-3 inline mr-0.5" />
                          ) : (
                            <TrendingDown className="w-3 h-3 inline mr-0.5" />
                          )}
                          {liveInst
                            ? `${formatPrice(liveInst.priceTry, state.currency, state.usdTryRate)} (${formatPct(liveInst.change24h)})`
                            : post.livePriceLabel}
                        </span>
                      </span>
                    </div>

                    <h4 className="font-display font-bold text-sm sm:text-base text-white">
                      {post.title}
                    </h4>

                    <p className="text-xs text-[#EAECEF] leading-relaxed">{post.content}</p>

                    <div className="flex items-center justify-between text-[10px] text-[#848E9C] pt-2 border-t border-[#2B3139]/60">
                      <span className="px-2 py-0.5 rounded bg-[#0B0E11] text-[#B7BDC6]">
                        {post.category}
                      </span>
                      <span className="font-mono">
                        {new Date(post.createdAtMs).toLocaleTimeString('tr-TR', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Right 5 Cols: Always-Streaming Real-Data Bot + Member Live Chat */}
          <div className="xl:col-span-5 xl:sticky xl:top-28">
            <LiveMarketChat engine={engine} />
          </div>
        </div>
      )}

      {/* MODE 2: FULL-WIDTH LIVE MARKET CHAT ROOM */}
      {viewMode === 'chat' && (
        <div className="max-w-4xl mx-auto">
          <LiveMarketChat engine={engine} />
        </div>
      )}

      {/* MODE 3: GLOBAL LEADERBOARD */}
      {viewMode === 'leaderboard' && (
        <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[#FCD535]" />
                Küresel Broker & Holding Sıralaması
              </h3>
              <p className="text-xs text-[#848E9C]">
                Net servet, işlem kazanma oranı ve genel merkez seviyesine göre lig tablosu
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-[10px] uppercase text-[#848E9C] border-b border-[#2B3139]">
                  <th className="text-left py-2.5 px-3">#</th>
                  <th className="text-left py-2.5 px-3">Broker</th>
                  <th className="text-left py-2.5 px-3">Genel Merkez</th>
                  <th className="text-right py-2.5 px-3">İsabet</th>
                  <th className="text-right py-2.5 px-3">Net Servet</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2B3139]/60">
                {leaderboard.map((row, idx) => (
                  <tr
                    key={row.id}
                    className={
                      row.id === 'me'
                        ? 'bg-[#FCD535]/10 text-white font-bold'
                        : 'hover:bg-[#1E2329]/50'
                    }
                  >
                    <td className="py-3 px-3 font-mono font-bold text-[#FCD535]">#{idx + 1}</td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-white">{row.name}</div>
                      <div className="text-[10px] text-[#848E9C]">
                        Sv.{row.level} · {row.title}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-[#B7BDC6]">{row.officeName}</td>
                    <td className="py-3 px-3 text-right font-mono text-[#0ECB81]">
                      %{row.winRatePct.toFixed(1)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-white tabular-nums">
                      {formatMoney(row.netWorthTry, state.currency, state.usdTryRate, true)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
