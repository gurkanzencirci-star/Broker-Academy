import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  CornerDownRight,
  MessageSquare,
  Send,
  SlidersHorizontal,
  ThumbsDown,
  ThumbsUp,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { useAuth } from '../contexts/AuthContext';
import {
  AnalysisSetupLevels,
  buildMarketTechSnapshot,
  buildNaturalReply,
  CommentSentiment,
  createLivePairComment,
  formatRelativeTime,
  generateInitialPairComments,
  getHandleInitials,
  PairComment,
  PairCommentReply,
} from '../data/pairCommentsEngine';
import { CandleData, CurrencyDisplay, MarketInstrument } from '../types';

interface PairCommentsSectionProps {
  instrument: MarketInstrument;
  pairLabel: string;
  candles: CandleData[];
  currency: CurrencyDisplay;
  usdTryRate: number;
  playerName: string;
  onApplyLevels?: (tpTry?: number, slTry?: number) => void;
}

type FilterMode = 'all' | 'analysis' | 'bullish' | 'bearish' | 'popular';

const USER_COMMENTS_STORAGE_KEY = 'broker_academy_pair_comments_user_v1';

// Module-level thread cache so switching between pairs preserves active discussions smoothly
const sessionThreadCache = new Map<string, PairComment[]>();

function loadSavedUserComments(): Record<string, PairComment[]> {
  try {
    const raw = localStorage.getItem(USER_COMMENTS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') return parsed as Record<string, PairComment[]>;
  } catch {
    // Ignore storage read errors
  }
  return {};
}

function persistUserComment(symbol: string, comment: PairComment): void {
  try {
    const existing = loadSavedUserComments();
    const list = existing[symbol] ?? [];
    existing[symbol] = [comment, ...list].slice(0, 25);
    localStorage.setItem(USER_COMMENTS_STORAGE_KEY, JSON.stringify(existing));
  } catch {
    // Ignore storage quota errors
  }
}

export const PairCommentsSection: React.FC<PairCommentsSectionProps> = ({
  instrument,
  pairLabel,
  candles,
  currency,
  usdTryRate,
  playerName,
}) => {
  const { lang, t } = useAppSettings();
  const { user, profile } = useAuth();

  const snapshot = useMemo(
    () => buildMarketTechSnapshot(instrument, candles, currency, usdTryRate),
    [instrument, candles, currency, usdTryRate]
  );

  const snapshotRef = useRef(snapshot);
  const langRef = useRef(lang);
  const streamSeedRef = useRef(Math.floor(Date.now() % 100000));

  useEffect(() => {
    snapshotRef.current = snapshot;
    langRef.current = lang;
  }, [snapshot, lang]);

  const cacheKey = `${instrument.symbol}::${lang}`;

  const [comments, setComments] = useState<PairComment[]>(() => {
    const cached = sessionThreadCache.get(cacheKey);
    if (cached && cached.length > 0) return cached;
    const savedMap = loadSavedUserComments();
    const userSaved = savedMap[instrument.symbol] ?? [];
    const initial = generateInitialPairComments(snapshot, lang);
    const merged = [...userSaved, ...initial].sort((a, b) => b.timestampMs - a.timestampMs);
    sessionThreadCache.set(cacheKey, merged);
    return merged;
  });

  const [filter, setFilter] = useState<FilterMode>('all');
  const [visibleCount, setVisibleCount] = useState(8);
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Composer state
  const [draftText, setDraftText] = useState('');
  const [draftSentiment, setDraftSentiment] = useState<CommentSentiment>('bullish');
  const [showLevelFields, setShowLevelFields] = useState(false);
  const [draftTimeframe, setDraftTimeframe] = useState<AnalysisSetupLevels['timeframe']>('4S');
  const [draftTarget, setDraftTarget] = useState('');
  const [draftStop, setDraftStop] = useState('');

  // Inline reply state
  const [replyOpenId, setReplyOpenId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');

  // Load or initialize pair-specific discussion whenever symbol or language changes
  useEffect(() => {
    const key = `${instrument.symbol}::${lang}`;
    const cached = sessionThreadCache.get(key);
    if (cached && cached.length > 0) {
      setComments(cached);
    } else {
      const savedMap = loadSavedUserComments();
      const userSaved = savedMap[instrument.symbol] ?? [];
      const initial = generateInitialPairComments(snapshotRef.current, lang);
      const merged = [...userSaved, ...initial].sort((a, b) => b.timestampMs - a.timestampMs);
      sessionThreadCache.set(key, merged);
      setComments(merged);
    }
    setFilter('all');
    setVisibleCount(8);
    setReplyOpenId(null);
    setReplyDraft('');
    setDraftTarget('');
    setDraftStop('');
  }, [instrument.symbol, lang]);

  // Keep session cache synced
  useEffect(() => {
    sessionThreadCache.set(cacheKey, comments);
  }, [cacheKey, comments]);

  // Refresh relative timestamps naturally every 20s
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 20_000);
    return () => window.clearInterval(id);
  }, []);

  // Organic real-time discussion activity synced strictly to the active pair's live price & technicals
  useEffect(() => {
    let timeoutId: number | null = null;
    let active = true;

    const scheduleNext = () => {
      if (!active) return;
      // Natural irregular timing between 12s and 23s so arrivals never look mechanical
      const delayMs = 12_000 + Math.floor(Math.random() * 11_000);
      timeoutId = window.setTimeout(() => {
        if (!active) return;
        const snap = snapshotRef.current;
        const currentLang = langRef.current;
        streamSeedRef.current += 17 + Math.floor(Math.random() * 29);
        const seed = streamSeedRef.current;
        const roll = Math.random();

        setComments((prev) => {
          if (prev.length === 0) return prev;
          const recentHandles = new Set(prev.slice(0, 8).map((c) => c.authorHandle));

          // ~28% chance: organic reply to a recent comment (feels like real back-and-forth)
          if (roll < 0.28) {
            const candidatePool = prev.slice(0, 5).filter((c) => c.replies.length < 3);
            if (candidatePool.length > 0) {
              const target = candidatePool[seed % candidatePool.length];
              const rep = buildNaturalReply(target, snap, currentLang, seed);
              return prev.map((c) =>
                c.id === target.id ? { ...c, replies: [...c.replies, rep] } : c
              );
            }
          }

          // ~14% chance: quiet organic like tick on a recent analysis + no spam
          if (roll < 0.42) {
            const idx = seed % Math.min(6, prev.length);
            return prev.map((c, i) => (i === idx ? { ...c, likes: c.likes + 1 } : c));
          }

          // Otherwise: fresh live comment grounded in the exact current price & indicator state
          const nextComment = createLivePairComment(
            snap,
            currentLang,
            seed,
            recentHandles,
            Date.now()
          );
          return [nextComment, ...prev].slice(0, 48);
        });

        setNowMs(Date.now());
        scheduleNext();
      }, delayMs);
    };

    scheduleNext();
    return () => {
      active = false;
      if (timeoutId !== null) window.clearTimeout(timeoutId);
    };
  }, [instrument.symbol, lang]);

  // Sentiment stats derived directly from the active thread
  const sentimentStats = useMemo(() => {
    let bull = 0;
    let bear = 0;
    let neut = 0;
    let analysisCount = 0;
    for (const c of comments) {
      if (c.sentiment === 'bullish') bull += 1;
      else if (c.sentiment === 'bearish') bear += 1;
      else neut += 1;
      if (c.kind === 'analysis') analysisCount += 1;
    }
    const directionalTotal = Math.max(1, bull + bear);
    const bullPct = Math.round((bull / directionalTotal) * 100);
    const bearPct = 100 - bullPct;
    return { bull, bear, neut, bullPct, bearPct, analysisCount, total: comments.length };
  }, [comments]);

  const filteredComments = useMemo(() => {
    let list = comments;
    if (filter === 'analysis') list = comments.filter((c) => c.kind === 'analysis');
    else if (filter === 'bullish') list = comments.filter((c) => c.sentiment === 'bullish');
    else if (filter === 'bearish') list = comments.filter((c) => c.sentiment === 'bearish');
    else if (filter === 'popular') {
      list = [...comments].sort((a, b) => b.likes - b.dislikes - (a.likes - a.dislikes));
    }
    return list;
  }, [comments, filter]);

  const authorDisplayName =
    (profile?.displayName || user?.displayName || playerName || 'Yatırımcı').trim();
  const authorColor = profile?.avatarColor || '#FCD535';

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftText.trim();
    if (cleaned.length < 2) return;

    const hasLevels = showLevelFields && (draftTarget.trim() || draftStop.trim());
    const newComment: PairComment = {
      id: `u-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      symbol: instrument.symbol,
      authorHandle: authorDisplayName,
      authorTag: t('Doğrulanmış Hesap', 'Verified Member'),
      avatarBg: authorColor,
      avatarInitials: getHandleInitials(authorDisplayName),
      sentiment: draftSentiment,
      kind: hasLevels ? 'analysis' : 'quick',
      text: cleaned,
      timestampMs: Date.now(),
      priceAtPostStr: snapshot.priceStr,
      changeAtPostPct: snapshot.change24h,
      likes: 0,
      dislikes: 0,
      levels: hasLevels
        ? {
            timeframe: draftTimeframe,
            entryStr: snapshot.priceStr,
            targetStr:
              draftTarget.trim() ||
              (draftSentiment === 'bearish' ? snapshot.tpShortStr : snapshot.tpLongStr),
            stopStr:
              draftStop.trim() ||
              (draftSentiment === 'bearish' ? snapshot.stopShortStr : snapshot.stopLongStr),
          }
        : undefined,
      replies: [],
      isUser: true,
    };

    setComments((prev) => [newComment, ...prev]);
    persistUserComment(instrument.symbol, newComment);
    setDraftText('');
    setDraftTarget('');
    setDraftStop('');
    setShowLevelFields(false);
    setNowMs(Date.now());

    // Realistic community engagement: another trader often responds thoughtfully 7-13s later
    const targetId = newComment.id;
    const replyDelay = 7_500 + Math.floor(Math.random() * 5_500);
    window.setTimeout(() => {
      const snapNow = snapshotRef.current;
      if (snapNow.symbol !== newComment.symbol) return;
      streamSeedRef.current += 31;
      const rep = buildNaturalReply(newComment, snapNow, langRef.current, streamSeedRef.current);
      setComments((prev) =>
        prev.map((c) =>
          c.id === targetId
            ? { ...c, likes: c.likes + 1, replies: [...c.replies, rep] }
            : c
        )
      );
      setNowMs(Date.now());
    }, replyDelay);
  };

  const handleVote = (commentId: string, vote: 'like' | 'dislike') => {
    setComments((prev) =>
      prev.map((c) => {
        if (c.id !== commentId) return c;
        let likes = c.likes;
        let dislikes = c.dislikes;
        let nextVote: 'like' | 'dislike' | null = vote;

        if (c.userVote === vote) {
          nextVote = null;
          if (vote === 'like') likes = Math.max(0, likes - 1);
          else dislikes = Math.max(0, dislikes - 1);
        } else {
          if (c.userVote === 'like') likes = Math.max(0, likes - 1);
          if (c.userVote === 'dislike') dislikes = Math.max(0, dislikes - 1);
          if (vote === 'like') likes += 1;
          else dislikes += 1;
        }
        return { ...c, likes, dislikes, userVote: nextVote };
      })
    );
  };

  const handleReplyLike = (commentId: string, replyId: string) => {
    setComments((prev) =>
      prev.map((c) => {
        if (c.id !== commentId) return c;
        return {
          ...c,
          replies: c.replies.map((r) => {
            if (r.id !== replyId) return r;
            const liked = !r.likedByMe;
            return { ...r, likedByMe: liked, likes: Math.max(0, r.likes + (liked ? 1 : -1)) };
          }),
        };
      })
    );
  };

  const handlePublishReply = (commentId: string) => {
    const cleaned = replyDraft.trim();
    if (cleaned.length < 2) return;
    const reply: PairCommentReply = {
      id: `ur-${Date.now()}`,
      authorHandle: authorDisplayName,
      avatarBg: authorColor,
      avatarInitials: getHandleInitials(authorDisplayName),
      text: cleaned,
      timestampMs: Date.now(),
      likes: 0,
      isUser: true,
    };
    setComments((prev) =>
      prev.map((c) => (c.id === commentId ? { ...c, replies: [...c.replies, reply] } : c))
    );
    setReplyDraft('');
    setReplyOpenId(null);
    setNowMs(Date.now());
  };

  const formatTimeframeLabel = (tf: AnalysisSetupLevels['timeframe']) => {
    if (lang === 'en') {
      return tf === '15D' ? '15M' : tf === '1S' ? '1H' : tf === '4S' ? '4H' : '1D';
    }
    return tf;
  };

  const sentimentLabel = (s: CommentSentiment) => {
    if (s === 'bullish') return t('Yükseliş', 'Bullish');
    if (s === 'bearish') return t('Düşüş', 'Bearish');
    return t('Nötr', 'Neutral');
  };

  return (
    <section
      id="pair-comments-section"
      className="bg-[#181A20] border border-[#2B3139] rounded-xl overflow-hidden mt-2.5 mb-14 xl:mb-2"
    >
      {/* Top Header & Live Market Context Strip */}
      <div className="px-4 py-3.5 bg-[#12151A] border-b border-[#2B3139] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <MessageSquare className="w-4 h-4 text-[#FCD535] shrink-0" />
            <h2 className="text-sm sm:text-[15px] font-display font-bold text-[#EAECEF] tracking-tight">
              {pairLabel} {t('Yatırımcı Yorumları & Analizler', 'Trader Comments & Analysis')}
            </h2>
            <span className="text-xs font-mono text-[#848E9C] tabular-nums">
              · {sentimentStats.total} {t('yorum', 'comments')}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono tabular-nums text-[#848E9C]">
            <span>
              {t('Destek', 'Support')}:{' '}
              <strong className="text-[#0ECB81] font-semibold">{snapshot.supportStr}</strong>
            </span>
            <span>·</span>
            <span>
              {t('Direnç', 'Resistance')}:{' '}
              <strong className="text-[#F6465D] font-semibold">{snapshot.resistanceStr}</strong>
            </span>
            <span>·</span>
            <span>
              RSI(14):{' '}
              <strong
                className={
                  snapshot.rsi >= 68
                    ? 'text-[#F6465D] font-semibold'
                    : snapshot.rsi <= 34
                    ? 'text-[#0ECB81] font-semibold'
                    : 'text-[#EAECEF] font-semibold'
                }
              >
                {snapshot.rsi}
              </strong>
            </span>
            <span>·</span>
            <span className="font-sans">
              {snapshot.emaBullish
                ? t('Kısa Trend: Yukarı', 'Short Trend: Up')
                : t('Kısa Trend: Aşağı', 'Short Trend: Down')}
            </span>
          </div>
        </div>

        {/* Community Bullish / Bearish Sentiment Meter */}
        <div className="w-full lg:w-[270px] shrink-0 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
            <span className="text-[#0ECB81] font-bold flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              {t('Yükseliş', 'Bullish')} %{sentimentStats.bullPct}
            </span>
            <span className="text-[#F6465D] font-bold flex items-center gap-1">
              %{sentimentStats.bearPct} {t('Düşüş', 'Bearish')}
              <TrendingDown className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#2B3139] overflow-hidden flex">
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

      {/* Composer Area */}
      <form
        onSubmit={handlePublish}
        className="px-4 py-3.5 border-b border-[#2B3139] bg-[#14171D] space-y-2.5"
      >
        <div className="flex items-start gap-2.5">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-extrabold text-[#0B0E11] shrink-0 mt-0.5"
            style={{ backgroundColor: authorColor }}
          >
            {getHandleInitials(authorDisplayName)}
          </div>
          <div className="flex-1 min-w-0 space-y-2">
            <textarea
              rows={2}
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              maxLength={420}
              placeholder={t(
                `${instrument.symbol} (${snapshot.priceStr}) hakkında piyasa görüşünü veya teknik analizini paylaş...`,
                `Share your market view or technical setup on ${instrument.symbol} (${snapshot.priceStr})...`
              )}
              className="w-full bg-[#0B0E11] border border-[#2B3139] focus:border-[#FCD535] rounded-lg px-3 py-2 text-xs sm:text-[13px] text-[#EAECEF] placeholder-[#6B7280] focus:outline-none resize-none"
            />

            {showLevelFields && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-0.5">
                <div className="flex items-center gap-1 bg-[#0B0E11] border border-[#2B3139] rounded-lg px-2 py-1.5">
                  <span className="text-[10px] text-[#848E9C] shrink-0">
                    {t('Periyot', 'TF')}:
                  </span>
                  <div className="flex items-center gap-1 ml-auto">
                    {(['15D', '1S', '4S', '1G'] as const).map((tf) => (
                      <button
                        key={tf}
                        type="button"
                        onClick={() => setDraftTimeframe(tf)}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold cursor-pointer ${
                          draftTimeframe === tf
                            ? 'bg-[#2B3139] text-[#FCD535]'
                            : 'text-[#848E9C] hover:text-[#EAECEF]'
                        }`}
                      >
                        {formatTimeframeLabel(tf)}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="text"
                  value={draftTarget}
                  onChange={(e) => setDraftTarget(e.target.value)}
                  placeholder={`${t('Hedef', 'Target')} (${
                    draftSentiment === 'bearish' ? snapshot.tpShortStr : snapshot.tpLongStr
                  })`}
                  className="bg-[#0B0E11] border border-[#2B3139] focus:border-[#0ECB81] rounded-lg px-2.5 py-1.5 text-[11px] font-mono text-[#EAECEF] placeholder-[#6B7280] focus:outline-none"
                />
                <input
                  type="text"
                  value={draftStop}
                  onChange={(e) => setDraftStop(e.target.value)}
                  placeholder={`${t('Stop', 'Stop')} (${
                    draftSentiment === 'bearish' ? snapshot.stopShortStr : snapshot.stopLongStr
                  })`}
                  className="bg-[#0B0E11] border border-[#2B3139] focus:border-[#F6465D] rounded-lg px-2.5 py-1.5 text-[11px] font-mono text-[#EAECEF] placeholder-[#6B7280] focus:outline-none"
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                {(
                  [
                    { id: 'bullish', label: t('Yükseliş', 'Bullish') },
                    { id: 'bearish', label: t('Düşüş', 'Bearish') },
                    { id: 'neutral', label: t('Nötr', 'Neutral') },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDraftSentiment(opt.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold border transition-colors cursor-pointer ${
                      draftSentiment === opt.id
                        ? opt.id === 'bullish'
                          ? 'bg-[#0ECB81]/15 border-[#0ECB81] text-[#0ECB81]'
                          : opt.id === 'bearish'
                          ? 'bg-[#F6465D]/15 border-[#F6465D] text-[#F6465D]'
                          : 'bg-[#2B3139] border-[#848E9C] text-[#EAECEF]'
                        : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C] hover:text-[#EAECEF]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setShowLevelFields((v) => !v)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border flex items-center gap-1 transition-colors cursor-pointer ${
                    showLevelFields
                      ? 'bg-[#FCD535]/15 border-[#FCD535]/60 text-[#FCD535]'
                      : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C] hover:text-[#EAECEF]'
                  }`}
                >
                  <SlidersHorizontal className="w-3 h-3" />
                  {t('Hedef / Stop Ekle', 'Add Target / Stop')}
                </button>
              </div>

              <button
                type="submit"
                disabled={draftText.trim().length < 2}
                className="px-4 py-1.5 rounded-lg gold-gradient text-[#0B0E11] font-extrabold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-40 transition-opacity whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" />
                {t('Paylaş', 'Post')}
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Filter Bar */}
      <div className="px-4 py-2 bg-[#12151A] border-b border-[#2B3139] flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1">
          {(
            [
              { id: 'all', label: `${t('Tümü', 'All')} (${sentimentStats.total})` },
              {
                id: 'analysis',
                label: `${t('Teknik Analiz', 'Technical Analysis')} (${sentimentStats.analysisCount})`,
              },
              { id: 'bullish', label: `${t('Yükseliş', 'Bullish')} (${sentimentStats.bull})` },
              { id: 'bearish', label: `${t('Düşüş', 'Bearish')} (${sentimentStats.bear})` },
              { id: 'popular', label: t('En Çok Beğenilen', 'Top Liked') },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#2B3139] text-[#FCD535]'
                  : 'text-[#848E9C] hover:text-[#EAECEF]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <span className="hidden sm:inline text-[11px] font-mono text-[#848E9C] tabular-nums shrink-0">
          {instrument.symbol} {snapshot.priceStr}
        </span>
      </div>

      {/* Comments Feed */}
      <div className="divide-y divide-[#2B3139]/70">
        {filteredComments.length === 0 ? (
          <div className="px-4 py-8 text-center text-xs text-[#848E9C]">
            {t(
              'Bu filtrede henüz yorum yok. İlk görüşü yukarıdan paylaşabilirsiniz.',
              'No comments in this filter yet. Share the first view above.'
            )}
          </div>
        ) : (
          filteredComments.slice(0, visibleCount).map((comment) => (
            <article
              key={comment.id}
              className="px-4 py-3.5 hover:bg-[#1C2028]/50 transition-colors space-y-2"
            >
              {/* Author & Unboxed Metadata Line */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-extrabold text-[#0B0E11] shrink-0"
                    style={{ backgroundColor: comment.avatarBg }}
                  >
                    {comment.avatarInitials}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap text-xs">
                      <span className="font-bold text-[#EAECEF] truncate">
                        {comment.authorHandle}
                      </span>
                      {comment.authorTag && (
                        <>
                          <span className="text-[#474D57]">·</span>
                          <span className="text-[11px] text-[#848E9C]">{comment.authorTag}</span>
                        </>
                      )}
                      <span className="text-[#474D57]">·</span>
                      <span className="text-[11px] font-mono text-[#848E9C] tabular-nums">
                        {formatRelativeTime(comment.timestampMs, nowMs, lang)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Directional Sentiment & Price Snapshot at Post Time */}
                <div className="flex items-center gap-2 shrink-0 text-[11px]">
                  <span className="hidden sm:inline font-mono text-[#848E9C] tabular-nums">
                    @ {comment.priceAtPostStr}
                  </span>
                  <span
                    className={`font-bold inline-flex items-center gap-1 ${
                      comment.sentiment === 'bullish'
                        ? 'text-[#0ECB81]'
                        : comment.sentiment === 'bearish'
                        ? 'text-[#F6465D]'
                        : 'text-[#848E9C]'
                    }`}
                  >
                    {comment.sentiment === 'bullish' && <TrendingUp className="w-3 h-3" />}
                    {comment.sentiment === 'bearish' && <TrendingDown className="w-3 h-3" />}
                    {sentimentLabel(comment.sentiment)}
                  </span>
                </div>
              </div>

              {/* Comment Body */}
              <div className="pl-9 space-y-2">
                <p className="text-[13px] text-[#EAECEF] leading-relaxed whitespace-pre-line">
                  {comment.text}
                </p>

                {/* Structured Technical Levels Strip (Only for Analysis Posts) */}
                {comment.levels && (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#2B3139] text-[11px] font-mono tabular-nums">
                    <span className="text-[#FCD535] font-bold">
                      {formatTimeframeLabel(comment.levels.timeframe)}
                    </span>
                    <span className="text-[#848E9C]">
                      {t('Giriş', 'Entry')}:{' '}
                      <strong className="text-[#EAECEF] font-semibold">
                        {comment.levels.entryStr}
                      </strong>
                    </span>
                    <span className="text-[#848E9C]">
                      {t('Hedef', 'Target')}:{' '}
                      <strong className="text-[#0ECB81] font-semibold">
                        {comment.levels.targetStr}
                      </strong>
                    </span>
                    <span className="text-[#848E9C]">
                      {t('Stop', 'Stop')}:{' '}
                      <strong className="text-[#F6465D] font-semibold">
                        {comment.levels.stopStr}
                      </strong>
                    </span>
                    {comment.levels.rrLabel && (
                      <span className="text-[#848E9C] ml-auto">
                        R/R <strong className="text-[#EAECEF]">{comment.levels.rrLabel}</strong>
                      </span>
                    )}
                  </div>
                )}

                {/* Action Row */}
                <div className="flex items-center gap-4 pt-0.5 text-[11px] text-[#848E9C]">
                  <button
                    type="button"
                    onClick={() => handleVote(comment.id, 'like')}
                    className={`inline-flex items-center gap-1 font-mono tabular-nums transition-colors cursor-pointer ${
                      comment.userVote === 'like'
                        ? 'text-[#0ECB81] font-bold'
                        : 'hover:text-[#EAECEF]'
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>{comment.likes}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleVote(comment.id, 'dislike')}
                    className={`inline-flex items-center gap-1 font-mono tabular-nums transition-colors cursor-pointer ${
                      comment.userVote === 'dislike'
                        ? 'text-[#F6465D] font-bold'
                        : 'hover:text-[#EAECEF]'
                    }`}
                  >
                    <ThumbsDown className="w-3.5 h-3.5" />
                    {comment.dislikes > 0 && <span>{comment.dislikes}</span>}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReplyOpenId((prev) => (prev === comment.id ? null : comment.id));
                      setReplyDraft('');
                    }}
                    className="inline-flex items-center gap-1 hover:text-[#FCD535] transition-colors cursor-pointer font-semibold"
                  >
                    <CornerDownRight className="w-3.5 h-3.5" />
                    <span>
                      {t('Yanıtla', 'Reply')}
                      {comment.replies.length > 0 ? ` (${comment.replies.length})` : ''}
                    </span>
                  </button>
                </div>

                {/* Inline Reply Composer */}
                {replyOpenId === comment.id && (
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={replyDraft}
                      onChange={(e) => setReplyDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handlePublishReply(comment.id);
                        }
                      }}
                      maxLength={280}
                      placeholder={t(
                        `@${comment.authorHandle} kullanıcısına yanıt yaz...`,
                        `Reply to @${comment.authorHandle}...`
                      )}
                      className="flex-1 bg-[#0B0E11] border border-[#2B3139] focus:border-[#FCD535] rounded-lg px-3 py-1.5 text-xs text-[#EAECEF] placeholder-[#6B7280] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handlePublishReply(comment.id)}
                      disabled={replyDraft.trim().length < 2}
                      className="px-3 py-1.5 rounded-lg bg-[#2B3139] hover:bg-[#3A424D] text-xs font-bold text-[#FCD535] cursor-pointer disabled:opacity-40"
                    >
                      {t('Gönder', 'Send')}
                    </button>
                  </div>
                )}

                {/* Nested Replies */}
                {comment.replies.length > 0 && (
                  <div className="mt-2 space-y-2 pl-3 border-l border-[#2B3139]">
                    {comment.replies.map((rep) => (
                      <div key={rep.id} className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span
                              className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-extrabold text-[#0B0E11] shrink-0"
                              style={{ backgroundColor: rep.avatarBg }}
                            >
                              {rep.avatarInitials}
                            </span>
                            <span className="font-bold text-[#EAECEF] truncate">
                              {rep.authorHandle}
                            </span>
                            <span className="text-[#474D57]">·</span>
                            <span className="font-mono text-[#848E9C] tabular-nums shrink-0">
                              {formatRelativeTime(rep.timestampMs, nowMs, lang)}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleReplyLike(comment.id, rep.id)}
                            className={`inline-flex items-center gap-1 font-mono tabular-nums cursor-pointer ${
                              rep.likedByMe
                                ? 'text-[#0ECB81] font-bold'
                                : 'text-[#848E9C] hover:text-[#EAECEF]'
                            }`}
                          >
                            <ThumbsUp className="w-3 h-3" />
                            {rep.likes > 0 && <span>{rep.likes}</span>}
                          </button>
                        </div>
                        <p className="pl-6 text-xs text-[#D1D5DB] leading-relaxed">{rep.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))
        )}
      </div>

      {/* Expand / Collapse Pagination */}
      {filteredComments.length > 8 && (
        <div className="px-4 py-2.5 bg-[#12151A] border-t border-[#2B3139] flex justify-center">
          {visibleCount < filteredComments.length ? (
            <button
              type="button"
              onClick={() => setVisibleCount((v) => v + 8)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FCD535] hover:underline cursor-pointer"
            >
              <ChevronDown className="w-3.5 h-3.5" />
              {t(
                `Daha fazla yorum göster (${filteredComments.length - visibleCount} kalan)`,
                `Show more comments (${filteredComments.length - visibleCount} remaining)`
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setVisibleCount(8)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#848E9C] hover:text-[#EAECEF] cursor-pointer"
            >
              <ChevronUp className="w-3.5 h-3.5" />
              {t('Daha az göster', 'Show less')}
            </button>
          )}
        </div>
      )}
    </section>
  );
};
