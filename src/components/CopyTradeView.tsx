import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Copy,
  FileBarChart2,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import {
  COPY_TRADER_BOTS,
  generateDynamicAnalystCommentaries,
} from '../data/holdingAndBots';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { formatMoney, formatPct, formatPrice } from '../utils/formatters';
import { AssetIcon } from './AssetIcon';

interface CopyTradeViewProps {
  engine: GameEngine;
  onJumpToSymbol: (symbol: string) => void;
}

const getInitials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

export const CopyTradeView: React.FC<CopyTradeViewProps> = ({
  engine,
  onJumpToSymbol,
}) => {
  const {
    state,
    markets,
    marketMap,
    botFeed,
    totalCopyAllocatedTry,
    totalCopyPnlTry,
    startCopyTrade,
    stopCopyTrade,
  } = engine;

  const [allocInputs, setAllocInputs] = useState<Record<string, number>>({});
  const [sectionView, setSectionView] = useState<'copy' | 'analysts'>('copy');

  const commentaries = useMemo(
    () => generateDynamicAnalystCommentaries(markets),
    [markets]
  );

  const MIN_COPY_TRY = 10_000;
  const getAlloc = (botId: string) =>
    allocInputs[botId] ?? Math.max(MIN_COPY_TRY, Math.min(50_000, Math.floor(state.cashTry * 0.15)));

  return (
    <div className="space-y-5 animate-page-enter">
      {/* Top Executive Copy Trade Visual Hero */}
      <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl overflow-hidden">
        <div className="media-hero-dark relative min-h-[168px] flex flex-col justify-end p-5">
          <img
            src={sectionView === 'analysts' ? APP_IMAGES.signalsBanner : APP_IMAGES.copyTradeDesk}
            alt="Kurumsal Copy Trade ve Analist Masası"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/82 to-[#0B0E11]/45" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-[#FCD535] tracking-wider flex items-center gap-1.5">
                <Copy className="w-4 h-4" />
                SOSYAL COPY TRADE &amp; GERÇEK VERİLİ ANALİST MASASI
              </div>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white mt-1">
                Lider Trader&apos;ları Kopyala &amp; Canlı Piyasa Akışını İzle
              </h2>
              <p className="text-xs text-slate-200/90 mt-1 max-w-2xl">
                Deneyimli lider trader&apos;ların stratejilerini tek tıkla kopyala, işlemlerini canlı
                akışta takip et ve anlık fiyat verileriyle üretilen analist yorumlarını incele.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0 font-mono tabular-nums">
              <div className="px-3.5 py-2.5 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-sm">
                <div className="text-[10px] font-sans text-slate-300">Kopyalanan Sermaye</div>
                <div className="text-sm font-bold text-white">
                  {formatMoney(totalCopyAllocatedTry, state.currency, state.usdTryRate, true)}
                </div>
              </div>
              <div className="px-3.5 py-2.5 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-sm">
                <div className="text-[10px] font-sans text-slate-300">Copy Trade K/Z</div>
                <div
                  className={`text-sm font-bold ${
                    totalCopyPnlTry >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                  }`}
                >
                  {totalCopyPnlTry >= 0 ? '+' : ''}
                  {formatMoney(totalCopyPnlTry, state.currency, state.usdTryRate, true)}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="px-4 py-3 border-t border-[#2B3139] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 bg-[#0B0E11] border border-[#2B3139] p-1 rounded-xl">
            <button
              onClick={() => setSectionView('copy')}
              className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                sectionView === 'copy'
                  ? 'gold-gradient text-[#0B0E11]'
                  : 'text-[#EAECEF] hover:bg-[#1E2329]'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Copy Trade &amp; Canlı Akış
            </button>
            <button
              onClick={() => setSectionView('analysts')}
              className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                sectionView === 'analysts'
                  ? 'gold-gradient text-[#0B0E11]'
                  : 'text-[#EAECEF] hover:bg-[#1E2329]'
              }`}
            >
              <FileBarChart2 className="w-3.5 h-3.5" />
              Analist Yorumları ({commentaries.length})
            </button>
          </div>
          <span className="text-xs text-[#848E9C]">
            {COPY_TRADER_BOTS.length} Doğrulanmış Lider · Canlı Performans Eğrileri
          </span>
        </div>
      </div>

      {sectionView === 'copy' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left 8 Cols: Copyable Human-Named Pro Trader Cards + Active Copies */}
          <div className="xl:col-span-8 space-y-5">
            {state.activeCopyTrades.length > 0 && (
              <div className="bg-[#181A20] border border-[#0ECB81]/40 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-sm text-[#0ECB81] flex items-center gap-2">
                    <UserCheck className="w-4 h-4" />
                    Aktif Kopyaladığın Liderler ({state.activeCopyTrades.length})
                  </h3>
                  <span className="text-[11px] text-[#848E9C]">
                    Liderler işlem açtıkça K/Z bakiyen otomatik güncellenir
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {state.activeCopyTrades.map((ct) => {
                    const bot = COPY_TRADER_BOTS.find((b) => b.id === ct.traderId);
                    const totalBack = Math.max(0, ct.allocatedTry + ct.currentPnlTry);
                    const pnlPct =
                      ct.allocatedTry > 0 ? (ct.currentPnlTry / ct.allocatedTry) * 100 : 0;
                    return (
                      <div
                        key={ct.traderId}
                        className="p-3.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className="w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-extrabold text-[#0B0E11] shrink-0"
                              style={{ backgroundColor: bot?.avatarBg ?? '#FCD535' }}
                            >
                              {getInitials(ct.traderName)}
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-white truncate">
                                {ct.traderName}
                              </div>
                              <div className="text-[10px] text-[#848E9C] font-mono tabular-nums">
                                {ct.tradesCopied} kopyalanan işlem
                              </div>
                            </div>
                          </div>
                          <div className="mt-2 flex items-center gap-3 text-xs font-mono tabular-nums">
                            <span className="text-[#848E9C]">
                              Sermaye:{' '}
                              <strong className="text-white">
                                {formatMoney(ct.allocatedTry, state.currency, state.usdTryRate, true)}
                              </strong>
                            </span>
                            <span
                              className={
                                ct.currentPnlTry >= 0
                                  ? 'text-[#0ECB81] font-bold'
                                  : 'text-[#F6465D] font-bold'
                              }
                            >
                              {ct.currentPnlTry >= 0 ? '+' : ''}
                              {formatMoney(ct.currentPnlTry, state.currency, state.usdTryRate, true)}{' '}
                              ({formatPct(pnlPct)})
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => stopCopyTrade(ct.traderId)}
                          className="px-3 py-2 rounded-lg bg-[#2A151B] border border-[#F6465D]/40 hover:bg-[#F6465D] text-[#FCA5A5] hover:text-white text-[11px] font-bold cursor-pointer whitespace-nowrap transition-colors shrink-0"
                        >
                          Durdur & Çek ({formatMoney(totalBack, state.currency, state.usdTryRate, true)})
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Leader Directory Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {COPY_TRADER_BOTS.map((bot) => {
                const activeCopy = state.activeCopyTrades.find((c) => c.traderId === bot.id);
                const amountVal = getAlloc(bot.id);
                const riskLabel =
                  bot.riskScore <= 3 ? 'Düşük' : bot.riskScore <= 5 ? 'Orta' : 'Yüksek';
                const riskColor =
                  bot.riskScore <= 3
                    ? 'text-[#0ECB81] bg-[#0ECB81]/12 border-[#0ECB81]/30'
                    : bot.riskScore <= 5
                    ? 'text-[#FCD535] bg-[#FCD535]/12 border-[#FCD535]/30'
                    : 'text-[#F6465D] bg-[#F6465D]/12 border-[#F6465D]/30';

                return (
                  <div
                    key={bot.id}
                    className={`bg-[#181A20] border rounded-2xl p-4 flex flex-col justify-between gap-4 transition-colors ${
                      activeCopy ? 'border-[#0ECB81]/60' : 'border-[#2B3139] hover:border-[#474D57]'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="w-11 h-11 rounded-xl flex items-center justify-center font-display font-extrabold text-sm text-[#0B0E11] shrink-0"
                            style={{ backgroundColor: bot.avatarBg }}
                          >
                            {getInitials(bot.name)}
                          </div>
                          <div className="min-w-0">
                            <div className="font-display font-bold text-sm text-white flex items-center gap-1.5 truncate">
                              {bot.name}
                              <ShieldCheck className="w-3.5 h-3.5 text-[#0ECB81] shrink-0" />
                            </div>
                            <div className="text-[11px] text-[#848E9C] truncate">
                              {bot.handle} · {bot.title}
                            </div>
                          </div>
                        </div>

                        <span
                          className={`px-2 py-0.5 rounded-md border text-[10px] font-bold shrink-0 ${riskColor}`}
                        >
                          {riskLabel} ({bot.riskScore}/10)
                        </span>
                      </div>

                      <p className="text-xs text-[#B7BDC6] leading-relaxed">{bot.strategyNote}</p>

                      {/* 30d Performance Metrics + Visual SVG Equity Sparkline */}
                      <div className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139] space-y-2.5">
                        <div className="grid grid-cols-3 gap-2 font-mono tabular-nums">
                          <div>
                            <div className="text-[10px] font-sans text-[#848E9C]">30G ROI</div>
                            <div className="text-sm font-extrabold text-[#0ECB81]">
                              +{bot.roi30dPct.toFixed(1)}%
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] font-sans text-[#848E9C]">Başarı</div>
                            <div className="text-sm font-bold text-white">%{bot.winRatePct}</div>
                          </div>
                          <div>
                            <div className="text-[10px] font-sans text-[#848E9C]">Takipçi</div>
                            <div className="text-sm font-bold text-[#FCD535]">
                              {bot.followers.toLocaleString('tr-TR')}
                            </div>
                          </div>
                        </div>

                        {/* Deterministic 30-Day Equity Curve Visual */}
                        {(() => {
                          const seed = bot.roi30dPct + bot.riskScore * 7;
                          const pts = Array.from({ length: 12 }, (_, idx) => {
                            const t = idx / 11;
                            const wave = Math.sin(idx * 1.15 + seed) * (bot.riskScore * 0.9);
                            const yVal = 36 - t * 24 - wave;
                            return {
                              x: 4 + t * 212,
                              y: Math.max(4, Math.min(38, yVal)),
                            };
                          });
                          const d = pts
                            .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
                            .join(' ');
                          const area = `${d} L 216 42 L 4 42 Z`;
                          return (
                            <div className="space-y-1.5">
                              <svg viewBox="0 0 220 44" className="w-full h-11">
                                <defs>
                                  <linearGradient id={`ctGrad_${bot.id}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#0ECB81" stopOpacity="0.35" />
                                    <stop offset="100%" stopColor="#0ECB81" stopOpacity="0.02" />
                                  </linearGradient>
                                </defs>
                                <path d={area} fill={`url(#ctGrad_${bot.id})`} />
                                <path d={d} fill="none" stroke="#0ECB81" strokeWidth="2" strokeLinecap="round" />
                                <circle cx={pts[pts.length - 1].x} cy={pts[pts.length - 1].y} r="3" fill="#0ECB81" />
                              </svg>
                              <div className="h-1.5 rounded-full bg-[#1E2329] overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-[#FCD535] to-[#0ECB81]"
                                  style={{ width: `${Math.min(100, bot.winRatePct)}%` }}
                                />
                              </div>
                            </div>
                          );
                        })()}
                      </div>

                      {/* Favorite Pairs */}
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {bot.favoriteSymbols.map((sym) => (
                            <button
                              key={sym}
                              onClick={() => onJumpToSymbol(sym)}
                              className="px-2 py-0.5 rounded-md bg-[#1E2329] border border-[#2B3139] hover:border-[#FCD535] text-[10px] font-mono font-bold text-[#EAECEF] cursor-pointer"
                            >
                              {sym}
                            </button>
                          ))}
                        </div>
                        <span className="text-[#848E9C] font-mono shrink-0">
                          AUM: {formatMoney(bot.aumTry, state.currency, state.usdTryRate, true)}
                        </span>
                      </div>
                    </div>

                    {/* Allocation & Copy CTA */}
                    <div className="pt-3 border-t border-[#2B3139] space-y-2.5">
                      {!activeCopy ? (
                        <>
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-[#848E9C]">Kopyalama Tutarı (TRY)</span>
                            <span className="font-mono text-[#FCD535] tabular-nums">
                              Min: {formatMoney(MIN_COPY_TRY, 'TRY', state.usdTryRate, true)}
                            </span>
                          </div>
                          <div className="flex gap-2">
                            <input
                              type="number"
                              min={MIN_COPY_TRY}
                              step={5000}
                              value={amountVal}
                              onChange={(e) =>
                                setAllocInputs((prev) => ({
                                  ...prev,
                                  [bot.id]: Math.max(0, Number(e.target.value)),
                                }))
                              }
                              className="flex-1 bg-[#0B0E11] border border-[#2B3139] rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#FCD535]"
                            />
                            <button
                              onClick={() => startCopyTrade(bot.id, amountVal)}
                              disabled={state.cashTry < MIN_COPY_TRY}
                              className="px-4 py-2 rounded-xl gold-gradient text-[#0B0E11] font-extrabold text-xs cursor-pointer whitespace-nowrap disabled:opacity-40"
                            >
                              Kopyala
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#0ECB81] flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" />
                            Kopyalama Aktif
                          </span>
                          <button
                            onClick={() => stopCopyTrade(bot.id)}
                            className="px-3 py-1.5 rounded-lg bg-[#2A151B] border border-[#F6465D]/40 text-[#FCA5A5] hover:bg-[#F6465D] hover:text-white text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Durdur
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right 4 Cols: Live Human-Named Bot Traders Real-Time Feed */}
          <div className="xl:col-span-4 bg-[#181A20] border border-[#2B3139] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-[#2B3139] pb-3">
              <div>
                <h3 className="font-display font-bold text-sm text-white flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-[#0ECB81]" />
                  Canlı Platform İşlem Akışı
                </h3>
                <p className="text-[11px] text-[#848E9C]">
                  Aktif trader&apos;ların anlık gerçek fiyatlı işlemleri
                </p>
              </div>
              <span className="text-[10px] font-mono text-[#0ECB81] font-bold">CANLI</span>
            </div>

            <div className="space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
              {botFeed.map((item) => {
                const m = marketMap[item.symbol];
                const isLong = item.side === 'LONG' || item.side === 'SPOT';
                const pnlVal = item.pnlPct;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onJumpToSymbol(item.symbol)}
                    className="w-full p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139] hover:border-[#FCD535]/50 text-left transition-colors cursor-pointer space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-extrabold text-[#0B0E11] shrink-0"
                          style={{ backgroundColor: item.avatarBg }}
                        >
                          {getInitials(item.traderName)}
                        </span>
                        <span className="text-xs font-bold text-white truncate">
                          {item.traderName}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-[#848E9C] shrink-0">
                        {new Date(item.timestamp).toLocaleTimeString('tr-TR', {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5">
                        <AssetIcon symbol={item.symbol} category={m?.category} size="xs" />
                        <span className="font-bold text-[#EAECEF]">{item.symbol}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                            isLong
                              ? 'bg-[#0ECB81]/15 text-[#0ECB81]'
                              : 'bg-[#F6465D]/15 text-[#F6465D]'
                          }`}
                        >
                          {item.side} {item.leverage > 1 ? `${item.leverage}x` : ''}
                        </span>
                      </div>

                      {pnlVal !== undefined && (
                        <span
                          className={`font-mono font-bold tabular-nums ${
                            pnlVal >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                          }`}
                        >
                          {formatPct(pnlVal)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-[#848E9C] gap-2">
                      <span className="truncate">{item.actionText}</span>
                      {m && (
                        <span className="font-mono text-[#EAECEF] shrink-0 tabular-nums">
                          {formatPrice(m.priceTry, state.currency, state.usdTryRate)}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Live-Data Dynamic Analyst Commentaries */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {commentaries.map((c) => {
            const m = marketMap[c.symbol];
            const isBuy = c.stance === 'ALIM BÖLGESİ';
            const isSell = c.stance === 'SATIŞ BASKISI';
            return (
              <div
                key={c.id}
                className="bg-[#181A20] border border-[#2B3139] hover:border-[#474D57] rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <AssetIcon symbol={c.symbol} category={m?.category} size="md" />
                      <div>
                        <div className="font-display font-bold text-base text-white flex items-center gap-2 flex-wrap">
                          <span>{c.symbol}</span>
                          {m && (
                            <>
                              <span className="text-xs font-mono text-[#EAECEF] tabular-nums">
                                {formatPrice(m.priceTry, state.currency, state.usdTryRate)}
                              </span>
                              <span
                                className={`text-xs font-mono font-bold tabular-nums ${
                                  m.change24h >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                                }`}
                              >
                                {formatPct(m.change24h)}
                              </span>
                            </>
                          )}
                        </div>
                        <div className="text-[11px] text-[#848E9C]">
                          {c.analystName} · {c.analystRole}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold flex items-center gap-1 shrink-0 ${
                        isBuy
                          ? 'bg-[#0ECB81]/15 text-[#0ECB81] border border-[#0ECB81]/40'
                          : isSell
                          ? 'bg-[#F6465D]/15 text-[#F6465D] border border-[#F6465D]/40'
                          : 'bg-[#FCD535]/15 text-[#FCD535] border border-[#FCD535]/40'
                      }`}
                    >
                      {isBuy ? (
                        <TrendingUp className="w-3.5 h-3.5" />
                      ) : isSell ? (
                        <TrendingDown className="w-3.5 h-3.5" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      {c.stance}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-[#EAECEF] leading-relaxed">
                    {c.comment}
                  </p>

                  <div className="flex items-center justify-between p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139] font-mono tabular-nums text-xs">
                    <span className="font-sans text-[#848E9C]">{c.keyLevelLabel}</span>
                    <span className="font-bold text-[#FCD535]">
                      {formatPrice(c.keyLevelTry, state.currency, state.usdTryRate)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#2B3139]">
                  <span className="text-[11px] text-[#848E9C]">{c.updatedLabel}</span>
                  <button
                    onClick={() => onJumpToSymbol(c.symbol)}
                    className="px-3.5 py-2 rounded-xl gold-gradient text-[#0B0E11] font-bold text-xs flex items-center gap-1 cursor-pointer"
                  >
                    Grafikte İncele
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
