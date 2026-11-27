import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  MessageSquare,
  Radio,
  Send,
  TrendingDown,
  TrendingUp,
  UserCheck,
  Users,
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
import { useAppSettings } from '../contexts/AppSettingsContext';
import { useAuth } from '../contexts/AuthContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { GameEngine } from '../hooks/useGameEngine';
import { MarketInstrument } from '../types';
import { formatPct, formatPrice } from '../utils/formatters';

interface LiveMarketChatProps {
  engine: GameEngine;
  compact?: boolean;
  onSelectSymbol?: (symbol: string) => void;
}

interface UnifiedChatMessage {
  id: string;
  authorName: string;
  authorRank: string;
  avatarColor: string;
  symbol: string;
  sentiment: 'Boğa' | 'Ayı' | 'Nötr';
  text: string;
  timestampMs: number;
}

const CHAT_SYMBOLS = [
  'BTC',
  'ETH',
  'SOL',
  'THYAO',
  'ASELS',
  'GAUTRY',
  'NVDA',
  'USDTRY',
  'XAUUSD',
  'EURUSD',
  'KAS',
  'PLTR',
] as const;

const COMMUNITY_TRADERS = [
  { name: 'Emre Karaca', rank: 'Kıdemli Trader', color: '#38BDF8' },
  { name: 'Zeynep Aydın', rank: 'Portföy Yöneticisi', color: '#0ECB81' },
  { name: 'Murat Demirci', rank: 'BIST Yatırımcısı', color: '#FCD535' },
  { name: 'Elif Koçak', rank: 'Emtia & Döviz', color: '#A78BFA' },
  { name: 'Caner Yıldız', rank: 'Vadeli İşlemci', color: '#F97316' },
  { name: 'Selin Arslan', rank: 'Makro Analist', color: '#14B8A6' },
  { name: 'Burak Şahin', rank: 'Swing Trader', color: '#EC4899' },
  { name: 'Deniz Aktaş', rank: 'Teknik Analist', color: '#60A5FA' },
  { name: 'Hakan Çelik', rank: 'Fon Yatırımcısı', color: '#F59E0B' },
  { name: 'Melis Kaya', rank: 'Global Piyasalar', color: '#34D399' },
] as const;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function buildLiveDataComment(
  markets: MarketInstrument[],
  prevPrices: Record<string, number>,
  currency: 'TRY' | 'USD',
  usdTryRate: number,
  seed: number,
  lang: 'tr' | 'en'
): UnifiedChatMessage {
  const syncedTracked = markets.filter(
    (m) => m.isLiveSynced && (CHAT_SYMBOLS as readonly string[]).includes(m.symbol)
  );
  const tracked =
    syncedTracked.length > 0
      ? syncedTracked
      : markets.filter((m) => (CHAT_SYMBOLS as readonly string[]).includes(m.symbol));
  const pool = tracked.length > 0 ? tracked : markets;

  const scored = pool.map((m) => {
    const prev = prevPrices[m.symbol];
    const tickDeltaPct = prev && prev > 0 ? ((m.priceTry - prev) / prev) * 100 : 0;
    return { inst: m, tickDeltaPct };
  });

  const sortedByAction = [...scored].sort(
    (a, b) =>
      Math.abs(b.tickDeltaPct) * 8 +
      Math.abs(b.inst.change24h) -
      (Math.abs(a.tickDeltaPct) * 8 + Math.abs(a.inst.change24h))
  );
  const picked = sortedByAction[seed % Math.min(6, sortedByAction.length)] ?? scored[0];
  const inst = picked.inst;
  const tickDeltaPct = picked.tickDeltaPct;
  const trader = COMMUNITY_TRADERS[(seed * 3 + 1) % COMMUNITY_TRADERS.length];

  const priceStr = formatPrice(inst.priceTry, currency, usdTryRate);
  const highStr = formatPrice(inst.high24h, currency, usdTryRate);
  const lowStr = formatPrice(inst.low24h, currency, usdTryRate);
  const pct = inst.change24h;
  const pctStr = formatPct(pct);
  const distToHighPct =
    inst.high24h > 0 ? Math.max(0.05, ((inst.high24h - inst.priceTry) / inst.high24h) * 100) : 1.2;
  const distToLowPct =
    inst.low24h > 0 ? Math.max(0.05, ((inst.priceTry - inst.low24h) / inst.low24h) * 100) : 1.2;
  const supportEst = formatPrice(Math.min(inst.low24h, inst.priceTry * 0.985), currency, usdTryRate);
  const slEst = formatPrice(inst.priceTry * (pct >= 0 ? 0.982 : 1.018), currency, usdTryRate);

  let sentiment: 'Boğa' | 'Ayı' | 'Nötr' = 'Nötr';
  let text = '';

  if (pct >= 1.0 || tickDeltaPct >= 0.08) {
    sentiment = 'Boğa';
    const templates =
      lang === 'en'
        ? [
            `${inst.symbol} is trading live at ${priceStr} (${pctStr}), just ${distToHighPct.toFixed(2)}% below its 24h high (${highStr}). Buyers are holding momentum well.`,
            `Watching ${inst.symbol} at ${priceStr} (${pctStr}). Support around ${lowStr} held cleanly; I keep my trailing stop near ${slEst}.`,
            `Strong real-time bid on ${inst.name} (${inst.symbol}) at ${priceStr} (${pctStr}). Looking for breakout confirmation above ${highStr}.`,
          ]
        : [
            `${inst.symbol} canlı veride ${priceStr} (${pctStr}) işlem görüyor. 24s zirvesi ${highStr} seviyesine %${distToHighPct.toFixed(2)} mesafe kaldı, alıcılar güçlü.`,
            `${inst.symbol} anlık ${priceStr} (${pctStr}) bandında. ${lowStr} desteğinden net tepki geldi, koruma stopumu ${slEst} bölgesinde tutuyorum.`,
            `${inst.name} (${inst.symbol}) gerçek fiyatta ${pctStr} ile ${priceStr} üzerinde tutunuyor. ${highStr} direnci geçilirse ivme hızlanabilir.`,
          ];
    text = templates[seed % templates.length];
  } else if (pct <= -1.0 || tickDeltaPct <= -0.08) {
    sentiment = 'Ayı';
    const templates =
      lang === 'en'
        ? [
            `${inst.symbol} pulled back to ${priceStr} (${pctStr}), now ${distToLowPct.toFixed(2)}% above its 24h low (${lowStr}). Waiting for support confirmation at ${supportEst}.`,
            `Selling pressure continues on ${inst.name} at ${priceStr} (${pctStr}). Manage stop-loss strictly near ${slEst} on leveraged setups.`,
            `Live print on ${inst.symbol} is ${priceStr} (${pctStr}), well off the ${highStr} high. Watching buyer reaction at ${lowStr} before entering.`,
          ]
        : [
            `${inst.symbol} ${pctStr} geri çekilmeyle anlık ${priceStr} seviyesinde. 24s dibi ${lowStr} bölgesine %${distToLowPct.toFixed(2)} kaldı, ${supportEst} desteğini bekliyorum.`,
            `${inst.name} (${inst.symbol}) canlıda ${priceStr} (${pctStr}) baskı altında. Kaldıraçlı pozisyonlarda ${slEst} stop-loss mesafesi kritik.`,
            `Gerçek fiyatta ${inst.symbol} ${priceStr} (${pctStr}) oldu, ${highStr} zirvesinden uzaklaştı. Destek bölgesinde dönüş mumu görmeden acele etmiyorum.`,
          ];
    text = templates[seed % templates.length];
  } else {
    sentiment = 'Nötr';
    const templates =
      lang === 'en'
        ? [
            `${inst.symbol} is consolidating live at ${priceStr} (${pctStr}) between ${lowStr} support and ${highStr} resistance. Clean scalp range right now.`,
            `${inst.name} (${inst.symbol}) holding steady at ${priceStr} (${pctStr}). Watching volume expansion for a clean breakout.`,
          ]
        : [
            `${inst.symbol} canlı fiyatta ${priceStr} (${pctStr}) ile ${lowStr} destek – ${highStr} direnç aralığında sıkışmış durumda. Scalp için net bant oluştu.`,
            `${inst.name} (${inst.symbol}) anlık ${priceStr} (${pctStr}) seviyesinde dengeli. Kırılım yönüne göre pozisyon alacağım.`,
          ];
    text = templates[seed % templates.length];
  }

  return {
    id: `live-${Date.now()}-${seed}`,
    authorName: trader.name,
    authorRank: trader.rank,
    avatarColor: trader.color,
    symbol: inst.symbol,
    sentiment,
    text,
    timestampMs: Date.now(),
  };
}

export const LiveMarketChat: React.FC<LiveMarketChatProps> = ({
  engine,
  compact = false,
  onSelectSymbol,
}) => {
  const { state, markets, levelInfo } = engine;
  const { lang, t } = useAppSettings();
  const { user, profile, setProfileModalOpen } = useAuth();

  const [memberMessages, setMemberMessages] = useState<UnifiedChatMessage[]>([]);
  const [liveFeedMessages, setLiveFeedMessages] = useState<UnifiedChatMessage[]>([]);
  const [selectedSymbol, setSelectedSymbol] = useState<string>('BTC');
  const [sentiment, setSentiment] = useState<'Boğa' | 'Ayı' | 'Nötr'>('Boğa');
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);

  const marketsRef = useRef(markets);
  const prevPricesRef = useRef<Record<string, number>>({});
  const currencyRef = useRef(state.currency);
  const usdRateRef = useRef(state.usdTryRate);
  const langRef = useRef(lang);
  const seedRef = useRef(Math.floor(Math.random() * 100));

  useEffect(() => {
    marketsRef.current = markets;
    currencyRef.current = state.currency;
    usdRateRef.current = state.usdTryRate;
    langRef.current = lang;
  }, [markets, state.currency, state.usdTryRate, lang]);

  // Seed initial live-data trader messages & keep updating strictly from live market ticks
  useEffect(() => {
    if (marketsRef.current.length === 0) return;

    const snapshotPrices: Record<string, number> = {};
    for (const m of marketsRef.current) {
      snapshotPrices[m.symbol] = m.priceTry;
    }
    prevPricesRef.current = snapshotPrices;

    const now = Date.now();
    const initial: UnifiedChatMessage[] = [0, 1, 2, 3].map((offset) => {
      const msg = buildLiveDataComment(
        marketsRef.current,
        prevPricesRef.current,
        currencyRef.current,
        usdRateRef.current,
        seedRef.current + offset,
        langRef.current
      );
      return { ...msg, id: `live-init-${offset}`, timestampMs: now - (4 - offset) * 16_000 };
    });
    seedRef.current += 4;
    setLiveFeedMessages(initial);

    const timer = window.setInterval(() => {
      if (marketsRef.current.length === 0) return;
      seedRef.current += 1;
      const nextMsg = buildLiveDataComment(
        marketsRef.current,
        prevPricesRef.current,
        currencyRef.current,
        usdRateRef.current,
        seedRef.current,
        langRef.current
      );
      const nextSnap: Record<string, number> = {};
      for (const m of marketsRef.current) {
        nextSnap[m.symbol] = m.priceTry;
      }
      prevPricesRef.current = nextSnap;
      setLiveFeedMessages((prev) => [...prev.slice(-24), nextMsg]);
    }, 8000);

    return () => window.clearInterval(timer);
  }, [lang]);

  // Subscribe to real-time Firestore member messages
  useEffect(() => {
    const q = query(
      collection(db, 'liveChat'),
      where('visibility', '==', 'public'),
      limit(60)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const loaded: UnifiedChatMessage[] = snap.docs.map((d) => {
          const data = d.data();
          const ts = data.createdAt as Timestamp | null | undefined;
          return {
            id: d.id,
            authorName: String(data.authorName || 'Yatırımcı'),
            authorRank: String(data.authorRank || 'Broker Üyesi'),
            avatarColor: String(data.avatarColor || '#FCD535'),
            symbol: String(data.symbol || 'BTC'),
            sentiment:
              data.sentiment === 'Boğa' || data.sentiment === 'Ayı' ? data.sentiment : 'Nötr',
            text: String(data.text || ''),
            timestampMs: ts?.toMillis ? ts.toMillis() : Date.now(),
          };
        });
        setMemberMessages(loaded);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'liveChat');
      }
    );
    return () => unsub();
  }, []);

  const combinedMessages = useMemo(() => {
    return [...liveFeedMessages, ...memberMessages]
      .sort((a, b) => b.timestampMs - a.timestampMs)
      .slice(0, compact ? 14 : 36);
  }, [liveFeedMessages, memberMessages, compact]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setProfileModalOpen(true);
      return;
    }
    const text = inputText.trim();
    if (text.length < 2 || sending) return;

    setSending(true);
    try {
      await addDoc(collection(db, 'liveChat'), {
        authorUid: user.uid,
        authorName: (profile?.displayName || user.displayName || state.playerName).slice(0, 60),
        authorRank: levelInfo.title.slice(0, 60),
        avatarColor: (profile?.avatarColor || '#FCD535').slice(0, 20),
        symbol: selectedSymbol.slice(0, 16),
        sentiment,
        text: text.slice(0, 300),
        visibility: 'public',
        createdAt: serverTimestamp(),
      });
      setInputText('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'liveChat');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 bg-[#12151A] border-b border-[#2B3139] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-[#0ECB81]/15 border border-[#0ECB81]/40 flex items-center justify-center shrink-0">
            <Radio className="w-4 h-4 text-[#0ECB81]" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-display font-bold text-white flex items-center gap-1.5 truncate">
              {t('Canlı Piyasa Sohbet Odası', 'Live Market Chat Room')}
              <span className="px-1.5 py-0.5 rounded bg-[#0ECB81]/15 text-[#0ECB81] text-[9px] font-mono">
                {t('CANLI', 'LIVE')}
              </span>
            </div>
            <div className="text-[10px] text-[#848E9C] truncate">
              {t(
                'Birebir gerçek piyasa fiyatları üzerine anlık yatırımcı yorumları',
                'Real-time trader commentary grounded in 1:1 live market prices'
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#B7BDC6] bg-[#1E2329] px-2 py-1 rounded-lg border border-[#2B3139] shrink-0 tabular-nums">
          <Users className="w-3 h-3 text-[#FCD535]" />
          <span>
            {COMMUNITY_TRADERS.length + memberMessages.length} {t('çevrimiçi', 'online')}
          </span>
        </div>
      </div>

      {/* Message Stream */}
      <div
        className={`divide-y divide-[#2B3139]/50 overflow-y-auto ${
          compact ? 'max-h-[340px]' : 'max-h-[520px]'
        }`}
      >
        {combinedMessages.map((msg) => (
          <div
            key={msg.id}
            className="px-4 py-2.5 hover:bg-[#1E2329]/50 transition-colors space-y-1"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-extrabold text-[#0B0E11] shrink-0"
                  style={{ backgroundColor: msg.avatarColor }}
                >
                  {getInitials(msg.authorName)}
                </span>
                <span className="text-[11px] font-bold text-white truncate">
                  {msg.authorName}
                </span>
                <span className="text-[9px] px-1.5 py-0.5 rounded font-semibold shrink-0 bg-[#1E2329] border border-[#2B3139] text-[#B7BDC6]">
                  {msg.authorRank}
                </span>
              </div>
              <span className="text-[10px] font-mono text-[#848E9C] shrink-0 tabular-nums">
                {new Date(msg.timestampMs).toLocaleTimeString('tr-TR', {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}
              </span>
            </div>

            <div className="pl-8 flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => onSelectSymbol?.(msg.symbol)}
                className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#0B0E11] border border-[#2B3139] text-[#FCD535] hover:border-[#FCD535] cursor-pointer"
              >
                ${msg.symbol}
              </button>
              <span
                className={`text-[10px] font-semibold inline-flex items-center gap-0.5 ${
                  msg.sentiment === 'Boğa'
                    ? 'text-[#0ECB81]'
                    : msg.sentiment === 'Ayı'
                    ? 'text-[#F6465D]'
                    : 'text-[#848E9C]'
                }`}
              >
                {msg.sentiment === 'Boğa' ? (
                  <TrendingUp className="w-3 h-3" />
                ) : msg.sentiment === 'Ayı' ? (
                  <TrendingDown className="w-3 h-3" />
                ) : null}
                {msg.sentiment}
              </span>
            </div>

            <p className="pl-8 text-xs text-[#EAECEF] leading-relaxed">{msg.text}</p>
          </div>
        ))}
      </div>

      {/* Composer / Auth Gate */}
      <div className="p-3 bg-[#12151A] border-t border-[#2B3139]">
        {user ? (
          <form onSubmit={handleSend} className="space-y-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <select
                value={selectedSymbol}
                onChange={(e) => setSelectedSymbol(e.target.value)}
                className="bg-[#0B0E11] border border-[#2B3139] rounded-lg px-2 py-1 text-[11px] font-mono font-bold text-[#FCD535] focus:outline-none"
              >
                {CHAT_SYMBOLS.map((sym) => (
                  <option key={sym} value={sym}>
                    ${sym}
                  </option>
                ))}
              </select>

              {(['Boğa', 'Ayı', 'Nötr'] as const).map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => setSentiment(s)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                    sentiment === s
                      ? s === 'Boğa'
                        ? 'bg-[#0ECB81]/20 border-[#0ECB81] text-[#0ECB81]'
                        : s === 'Ayı'
                        ? 'bg-[#F6465D]/20 border-[#F6465D] text-[#F6465D]'
                        : 'bg-[#2B3139] border-[#848E9C] text-white'
                      : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                maxLength={280}
                placeholder="Canlı piyasa yorumunu yaz..."
                className="flex-1 bg-[#0B0E11] border border-[#2B3139] focus:border-[#FCD535] rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending || inputText.trim().length < 2}
                className="px-3.5 py-2 rounded-xl gold-gradient text-[#0B0E11] font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                Gönder
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setProfileModalOpen(true)}
            className="w-full py-2.5 px-4 rounded-xl bg-[#1E2329] hover:bg-[#2B3139] border border-[#FCD535]/40 text-xs font-bold text-[#FCD535] flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <UserCheck className="w-4 h-4" />
            <MessageSquare className="w-3.5 h-3.5" />
            Google ile Giriş Yap & Canlı Sohbete Katıl
          </button>
        )}
      </div>
    </div>
  );
};
