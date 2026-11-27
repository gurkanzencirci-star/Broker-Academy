import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Crown,
  Flame,
  Swords,
  TrendingDown,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import { DUEL_RIVALS } from '../data/gameArena';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { formatMoney, formatPrice } from '../utils/formatters';

interface BrokerDuelArenaProps {
  engine: GameEngine;
}

const DUEL_SYMBOLS = ['BTC', 'ETH', 'SOL', 'THYAO', 'GAUTRY', 'NVDA'] as const;
const DUEL_STAKES = [10_000, 25_000, 50_000, 100_000, 250_000] as const;

export const BrokerDuelArena: React.FC<BrokerDuelArenaProps> = ({ engine }) => {
  const { state, marketMap, netWorthTry, levelInfo, settleBrokerDuel } = engine;

  const [selectedRivalId, setSelectedRivalId] = useState<string>(DUEL_RIVALS[2].id);
  const [selectedSymbol, setSelectedSymbol] = useState<string>('BTC');
  const [stakeTry, setStakeTry] = useState<number>(25_000);
  const [duelSide, setDuelSide] = useState<'LONG' | 'SHORT'>('LONG');

  const [phase, setPhase] = useState<'idle' | 'battling' | 'result'>('idle');
  const [timeLeft, setTimeLeft] = useState<number>(8);
  const [entryPrice, setEntryPrice] = useState<number>(0);
  const [priceTicks, setPriceTicks] = useState<number[]>([]);
  const [lastOutcome, setLastOutcome] = useState<{
    won: boolean;
    deltaPct: number;
    payoutTry: number;
  } | null>(null);

  const selectedRival = useMemo(
    () => DUEL_RIVALS.find((r) => r.id === selectedRivalId) ?? DUEL_RIVALS[0],
    [selectedRivalId]
  );

  const inst = marketMap[selectedSymbol] ?? marketMap['BTC'];
  const ticksRef = useRef<number[]>([]);
  ticksRef.current = priceTicks;

  const startDuel = (side: 'LONG' | 'SHORT') => {
    if (phase === 'battling' || !inst || state.cashTry < stakeTry) return;
    setDuelSide(side);
    setEntryPrice(inst.priceTry);
    setPriceTicks([inst.priceTry]);
    setTimeLeft(8);
    setLastOutcome(null);
    setPhase('battling');
  };

  useEffect(() => {
    if (phase !== 'battling') return;

    let step = 0;
    const totalSteps = 16; // 8 seconds at 500ms tick
    const battleTimer = setInterval(() => {
      step += 1;
      setTimeLeft(Math.max(0, Math.ceil(((totalSteps - step) * 500) / 1000)));

      setPriceTicks((prev) => {
        const last = prev[prev.length - 1] || entryPrice || 100;
        const drift = (Math.random() - 0.495) * 0.0042;
        const next = Math.max(last * 0.95, last * (1 + drift));
        const updated = [...prev, next];
        ticksRef.current = updated;
        return updated;
      });

      if (step >= totalSteps) {
        clearInterval(battleTimer);
        const finalPrice = ticksRef.current[ticksRef.current.length - 1] || entryPrice;
        const pct = entryPrice > 0 ? ((finalPrice - entryPrice) / entryPrice) * 100 : 0;
        const won = duelSide === 'LONG' ? finalPrice >= entryPrice : finalPrice <= entryPrice;
        settleBrokerDuel({
          won,
          stakeTry,
          symbol: selectedSymbol,
          rivalName: selectedRival.name,
          payoutMultiplier: 1.85,
        });
        setLastOutcome({
          won,
          deltaPct: pct,
          payoutTry: won ? Math.round(stakeTry * 0.85) : -stakeTry,
        });
        setPhase('result');
      }
    }, 500);

    return () => clearInterval(battleTimer);
  }, [phase, entryPrice, duelSide, stakeTry, selectedSymbol, selectedRival.name, settleBrokerDuel]);

  const currentLivePrice =
    priceTicks.length > 0 ? priceTicks[priceTicks.length - 1] : inst?.priceTry ?? 0;
  const liveDeltaPct =
    entryPrice > 0 ? ((currentLivePrice - entryPrice) / entryPrice) * 100 : 0;
  const playerWinningNow =
    duelSide === 'LONG' ? currentLivePrice >= entryPrice : currentLivePrice <= entryPrice;

  // SVG Battle Chart Path
  const chartSvg = useMemo(() => {
    if (priceTicks.length < 2) return null;
    const W = 420;
    const H = 120;
    const min = Math.min(...priceTicks, entryPrice) * 0.9992;
    const max = Math.max(...priceTicks, entryPrice) * 1.0008;
    const span = Math.max(max - min, 1e-6);
    const entryY = H - 12 - ((entryPrice - min) / span) * (H - 24);
    const pts = priceTicks.map((v, i) => ({
      x: (i / Math.max(1, 16)) * (W - 16) + 8,
      y: H - 12 - ((v - min) / span) * (H - 24),
    }));
    const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    const lastPt = pts[pts.length - 1];
    return { d, entryY, lastPt, W, H };
  }, [priceTicks, entryPrice]);

  // Weekly Champions League Leaderboard
  const leaderboard = useMemo(() => {
    const me = {
      id: 'me',
      name: `${state.playerName} (Sen)`,
      title: `${levelInfo.title} · ${state.arenaWins}G/${state.arenaLosses}M`,
      league:
        netWorthTry >= 5_000_000
          ? 'Efsane Lig'
          : netWorthTry >= 2_500_000
          ? 'Elmas Lig'
          : netWorthTry >= 1_200_000
          ? 'Platin Lig'
          : 'Altın Lig',
      netWorth: netWorthTry,
      avatarBg: '#FCD535',
      isMe: true,
    };
    return [...DUEL_RIVALS.map((r) => ({ ...r, isMe: false })), me].sort(
      (a, b) => b.netWorth - a.netWorth
    );
  }, [state.playerName, state.arenaWins, state.arenaLosses, levelInfo.title, netWorthTry]);

  const totalDuels = state.arenaWins + state.arenaLosses;
  const winRatePct = totalDuels > 0 ? Math.round((state.arenaWins / totalDuels) * 100) : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left 7 Cols: 1v1 Live Price Prediction Duel */}
      <div className="lg:col-span-7 bg-[#181A20] border border-[#2B3139] rounded-2xl overflow-hidden">
        <div className="media-hero-dark relative min-h-[145px] flex flex-col justify-end p-5 border-b border-[#2B3139]">
          <img
            src={APP_IMAGES.duelArena}
            alt="1v1 Kurumsal Broker Düello Arenası"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/80 to-[#0B0E11]/45" />
          <div className="relative z-10 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-[#FCD535] flex items-center gap-1.5">
                <Swords className="w-4 h-4" />
                1v1 CANLI BROKER DÜELLOSU (8 SANİYE)
              </div>
              <h3 className="font-display font-extrabold text-xl sm:text-2xl text-white mt-0.5">
                Yönü Tahmin Et · 1.85x Ödül Kazan
              </h3>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
              <span className="px-2.5 py-1.5 rounded-lg bg-[#0B0E11]/85 border border-white/15 text-[#0ECB81] font-bold">
                {state.arenaWins}G / {state.arenaLosses}M (%{winRatePct})
              </span>
              {state.arenaStreak > 0 && (
                <span className="px-2.5 py-1.5 rounded-lg bg-[#F97316]/25 border border-[#F97316]/50 text-[#F97316] font-bold inline-flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5" />
                  {state.arenaStreak} Seri
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">

        {/* Step 1: Select Symbol */}
        <div className="space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#848E9C]">
            1. Düello Varlığı Seç
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {DUEL_SYMBOLS.map((sym) => {
              const m = marketMap[sym];
              const active = selectedSymbol === sym;
              return (
                <button
                  key={sym}
                  type="button"
                  disabled={phase === 'battling'}
                  onClick={() => setSelectedSymbol(sym)}
                  className={`p-2 rounded-xl border text-center transition-all cursor-pointer disabled:opacity-50 ${
                    active
                      ? 'bg-[#FCD535]/15 border-[#FCD535] text-white'
                      : 'bg-[#0B0E11] border-[#2B3139] text-[#B7BDC6] hover:border-[#474D57]'
                  }`}
                >
                  <div className="font-mono font-bold text-xs">{sym}</div>
                  <div
                    className={`text-[10px] font-mono tabular-nums mt-0.5 ${
                      (m?.change24h ?? 0) >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                    }`}
                  >
                    {(m?.change24h ?? 0) >= 0 ? '+' : ''}
                    {(m?.change24h ?? 0).toFixed(1)}%
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Select Rival & Stake */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#848E9C]">
              2. Rakip Broker Seç
            </div>
            <div className="grid grid-cols-2 gap-2">
              {DUEL_RIVALS.slice(0, 4).map((rival) => {
                const active = selectedRivalId === rival.id;
                return (
                  <button
                    key={rival.id}
                    type="button"
                    disabled={phase === 'battling'}
                    onClick={() => setSelectedRivalId(rival.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer disabled:opacity-50 ${
                      active
                        ? 'bg-[#1E2329] border-[#FCD535]'
                        : 'bg-[#0B0E11] border-[#2B3139] hover:border-[#474D57]'
                    }`}
                  >
                    <div className="text-xs font-bold text-white truncate">{rival.name}</div>
                    <div className="text-[10px] text-[#848E9C] truncate">{rival.league}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#848E9C]">
              3. Düello Tutarı (1.85x Ödül)
            </div>
            <div className="grid grid-cols-3 gap-2">
              {DUEL_STAKES.map((amt) => {
                const active = stakeTry === amt;
                const canAfford = state.cashTry >= amt;
                return (
                  <button
                    key={amt}
                    type="button"
                    disabled={phase === 'battling' || !canAfford}
                    onClick={() => setStakeTry(amt)}
                    className={`py-2.5 px-2 rounded-xl border font-mono text-xs font-bold transition-all cursor-pointer disabled:opacity-35 ${
                      active
                        ? 'gold-gradient text-[#0B0E11] border-[#FCD535]'
                        : 'bg-[#0B0E11] border-[#2B3139] text-[#EAECEF] hover:border-[#474D57]'
                    }`}
                  >
                    {formatMoney(amt, state.currency, state.usdTryRate, true)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live Battle Stage / SVG Price Arena */}
        <div className="rounded-2xl bg-[#0B0E11] border border-[#2B3139] p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-white">{state.playerName}</span>
              <span className="px-2 py-0.5 rounded bg-[#FCD535]/15 text-[#FCD535] font-mono font-bold text-[10px]">
                VS
              </span>
              <span className="font-bold text-[#38BDF8]">{selectedRival.name}</span>
            </div>
            <div className="font-mono font-bold tabular-nums text-white">
              {phase === 'battling'
                ? `00:0${timeLeft}`
                : inst
                ? formatPrice(inst.priceTry, state.currency, state.usdTryRate)
                : '—'}
            </div>
          </div>

          {chartSvg ? (
            <div className="relative">
              <svg
                viewBox={`0 0 ${chartSvg.W} ${chartSvg.H}`}
                className="w-full h-32 overflow-visible"
              >
                <line
                  x1={0}
                  y1={chartSvg.entryY}
                  x2={chartSvg.W}
                  y2={chartSvg.entryY}
                  stroke="#474D57"
                  strokeDasharray="4 4"
                  strokeWidth="1.2"
                />
                <path
                  d={chartSvg.d}
                  fill="none"
                  stroke={playerWinningNow ? '#0ECB81' : '#F6465D'}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle
                  cx={chartSvg.lastPt.x}
                  cy={chartSvg.lastPt.y}
                  r="4.5"
                  fill={playerWinningNow ? '#0ECB81' : '#F6465D'}
                />
              </svg>
              <div className="flex items-center justify-between text-[11px] font-mono tabular-nums mt-1">
                <span className="text-[#848E9C]">
                  Giriş: {formatPrice(entryPrice, state.currency, state.usdTryRate)}
                </span>
                <span className={playerWinningNow ? 'text-[#0ECB81] font-bold' : 'text-[#F6465D] font-bold'}>
                  {liveDeltaPct >= 0 ? '+' : ''}
                  {liveDeltaPct.toFixed(3)}% ({duelSide})
                </span>
              </div>
            </div>
          ) : (
            <div className="h-28 flex flex-col items-center justify-center text-center px-4">
              <Zap className="w-6 h-6 text-[#FCD535] mb-1.5" />
              <div className="text-xs font-semibold text-[#EAECEF]">
                8 saniye sonunda {selectedSymbol} fiyatının yönünü doğru bil,{' '}
                <span className="text-[#0ECB81] font-mono font-bold">
                  +{formatMoney(Math.round(stakeTry * 0.85), state.currency, state.usdTryRate, true)}
                </span>{' '}
                net kâr kazan!
              </div>
              <div className="text-[11px] text-[#848E9C] mt-1">
                Rakip ({selectedRival.name}) otomatik olarak senin ters yönünü alır.
              </div>
            </div>
          )}

          {phase === 'result' && lastOutcome && (
            <div
              className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-between ${
                lastOutcome.won
                  ? 'bg-[#0ECB81]/15 border-[#0ECB81]/45 text-[#0ECB81]'
                  : 'bg-[#F6465D]/15 border-[#F6465D]/40 text-[#F6465D]'
              }`}
            >
              <span>
                {lastOutcome.won
                  ? `KAZANDIN! ${selectedSymbol} ${duelSide} tahmini tuttu.`
                  : `KAYBETTİN! ${selectedRival.name} bu raundu kazandı.`}
              </span>
              <span className="font-mono tabular-nums">
                {lastOutcome.payoutTry >= 0 ? '+' : ''}
                {formatMoney(lastOutcome.payoutTry, state.currency, state.usdTryRate, true)}
              </span>
            </div>
          )}
        </div>

        {/* Action Buttons: LONG vs SHORT */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={phase === 'battling' || state.cashTry < stakeTry}
            onClick={() => startDuel('LONG')}
            className="py-3.5 px-4 rounded-xl bg-[#0ECB81] hover:bg-[#12DF8F] text-[#0B0E11] font-extrabold text-sm transition-all cursor-pointer disabled:opacity-45 inline-flex items-center justify-center gap-2"
          >
            <TrendingUp className="w-4 h-4" />
            {phase === 'battling' && duelSide === 'LONG' ? 'Savaş Sürüyor...' : 'YÜKSELİR (LONG)'}
          </button>
          <button
            type="button"
            disabled={phase === 'battling' || state.cashTry < stakeTry}
            onClick={() => startDuel('SHORT')}
            className="py-3.5 px-4 rounded-xl bg-[#F6465D] hover:bg-[#FF5B71] text-white font-extrabold text-sm transition-all cursor-pointer disabled:opacity-45 inline-flex items-center justify-center gap-2"
          >
            <TrendingDown className="w-4 h-4" />
            {phase === 'battling' && duelSide === 'SHORT' ? 'Savaş Sürüyor...' : 'DÜŞER (SHORT)'}
          </button>
        </div>
        </div>
      </div>

      {/* Right 5 Cols: Weekly Champions League */}
      <div className="lg:col-span-5 bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#FCD535]" />
              Haftalık Şampiyonlar Ligi
            </h3>
            <p className="text-xs text-[#848E9C]">
              Net servet & düello performansı canlı sıralaması
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-[#FCD535]/15 text-[#FCD535] text-[11px] font-bold">
            Sezon 4
          </span>
        </div>

        <div className="space-y-2">
          {leaderboard.map((row, idx) => (
            <div
              key={row.id}
              className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                row.isMe
                  ? 'bg-[#FCD535]/12 border-[#FCD535]/55'
                  : 'bg-[#0B0E11] border-[#2B3139]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-7 h-7 rounded-lg font-mono font-bold text-xs flex items-center justify-center shrink-0 ${
                    idx === 0
                      ? 'bg-[#FCD535] text-[#0B0E11]'
                      : idx === 1
                      ? 'bg-[#CBD5E1] text-[#0B0E11]'
                      : idx === 2
                      ? 'bg-[#D97706] text-white'
                      : 'bg-[#1E2329] text-[#848E9C]'
                  }`}
                >
                  #{idx + 1}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate flex items-center gap-1.5">
                    {row.name}
                    {row.isMe && state.subscriptionTier !== 'free' && (
                      <Crown className="w-3.5 h-3.5 text-[#FCD535] shrink-0" />
                    )}
                  </div>
                  <div className="text-[11px] text-[#848E9C] truncate">{row.title}</div>
                </div>
              </div>

              <div className="text-right font-mono tabular-nums shrink-0">
                <div className="text-xs font-bold text-white">
                  {formatMoney(row.netWorth, state.currency, state.usdTryRate, true)}
                </div>
                <div className="text-[10px] font-semibold text-[#FCD535]">{row.league}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
