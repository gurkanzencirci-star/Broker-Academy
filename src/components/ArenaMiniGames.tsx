import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Flame,
  Rocket,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { GameEngine } from '../hooks/useGameEngine';
import { formatInstrumentPrice, formatMoney } from '../utils/formatters';
import { D3Sparkline } from './D3Sparkline';

interface MiniGameProps {
  engine: GameEngine;
}

const BLITZ_SYMBOLS = ['BTC', 'ETH', 'SOL', 'THYAO', 'GAUTRY', 'NVDA'];

interface BlitzRoundRecord {
  id: string;
  symbol: string;
  dir: 'up' | 'down';
  won: boolean;
  deltaPct: number;
  payoutTry: number;
  stakeTry: number;
}

export const PriceBlitzGame: React.FC<MiniGameProps> = ({ engine }) => {
  const { state, markets, settleArenaMiniGame } = engine;
  const { t } = useAppSettings();

  const selectableAssets = useMemo(() => {
    const matched = BLITZ_SYMBOLS.map((sym) => markets.find((a) => a.symbol === sym)).filter(
      (a): a is NonNullable<typeof a> => Boolean(a)
    );
    return matched.length >= 4 ? matched : markets.slice(0, 6);
  }, [markets]);

  const [selectedSymbol, setSelectedSymbol] = useState<string>(
    selectableAssets[0]?.symbol ?? 'BTC'
  );
  const [stakeTry, setStakeTry] = useState<number>(25_000);
  const [phase, setPhase] = useState<'idle' | 'running' | 'settled'>('idle');
  const [direction, setDirection] = useState<'up' | 'down' | null>(null);
  const [entryPrice, setEntryPrice] = useState<number>(0);
  const [series, setSeries] = useState<number[]>([]);
  const [progressPct, setProgressPct] = useState<number>(0);
  const [lastOutcome, setLastOutcome] = useState<BlitzRoundRecord | null>(null);
  const [history, setHistory] = useState<BlitzRoundRecord[]>([]);

  const timerRef = useRef<number | null>(null);

  const activeAsset = useMemo(
    () => selectableAssets.find((a) => a.symbol === selectedSymbol) ?? selectableAssets[0],
    [selectableAssets, selectedSymbol]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, []);

  const quickStakes = useMemo(() => {
    const tenPct = Math.max(5_000, Math.round((state.cashTry * 0.1) / 1000) * 1000);
    return [
      { label: '10K', value: 10_000 },
      { label: '25K', value: 25_000 },
      { label: '100K', value: 100_000 },
      { label: '%10 Kasa', value: tenPct },
    ];
  }, [state.cashTry]);

  const startRound = (dir: 'up' | 'down') => {
    if (!activeAsset || phase === 'running') return;
    const validStake = Math.min(stakeTry, Math.floor(state.cashTry));
    if (validStake < 2_500) return;

    const startP = activeAsset.priceTry;
    setDirection(dir);
    setEntryPrice(startP);
    setSeries([startP, startP]);
    setProgressPct(0);
    setLastOutcome(null);
    setPhase('running');

    const totalTicks = 36;
    let tick = 0;
    let currentP = startP;
    const vol = Math.max(0.0022, activeAsset.volatility * 0.32);
    // Subtle random session drift to keep price motion crisp and organic
    const drift = (Math.random() - 0.5) * vol * 0.45;

    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
    }

    timerRef.current = window.setInterval(() => {
      tick += 1;
      const shock = (Math.random() - 0.5) * 2 * vol + drift;
      currentP = Math.max(startP * 0.92, currentP * (1 + shock));
      setSeries((prev) => [...prev.slice(-39), currentP]);
      setProgressPct(Math.round((tick / totalTicks) * 100));

      if (tick >= totalTicks) {
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        const deltaPct = ((currentP - startP) / startP) * 100;
        const won = dir === 'up' ? currentP >= startP : currentP <= startP;
        const payoutTry = won ? Math.round(validStake * 1.9) : 0;
        const xpReward = won ? 55 : 15;

        settleArenaMiniGame(
          `${activeAsset.symbol} Fiyat Blitz`,
          validStake,
          payoutTry,
          xpReward,
          won
        );

        const rec: BlitzRoundRecord = {
          id: `blitz-${Date.now()}`,
          symbol: activeAsset.symbol,
          dir,
          won,
          deltaPct,
          payoutTry,
          stakeTry: validStake,
        };
        setLastOutcome(rec);
        setHistory((prev) => [rec, ...prev].slice(0, 8));
        setPhase('settled');
      }
    }, 200);
  };

  const livePrice = series.length > 0 ? series[series.length - 1] : activeAsset?.priceTry ?? 0;
  const liveDeltaPct =
    entryPrice > 0 && phase !== 'idle' ? ((livePrice - entryPrice) / entryPrice) * 100 : 0;
  const currentlyWinning =
    direction === 'up' ? livePrice >= entryPrice : direction === 'down' ? livePrice <= entryPrice : true;
  const canAfford = state.cashTry >= Math.min(stakeTry, 2_500) && state.cashTry >= stakeTry;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left 8 Cols: Live Blitz Stage */}
      <div className="lg:col-span-8 bg-[#121722] border border-[#242D3D] rounded-2xl p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#FCD535]/15 border border-[#FCD535]/35 flex items-center justify-center text-[#FCD535]">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-extrabold text-lg sm:text-xl text-white">
                {t('Canlı Fiyat Tahmin Blitz (1.90x)', 'Live Price Prediction Blitz (1.90x)')}
              </h3>
              <p className="text-xs text-[#9AA4B2]">
                {t(
                  'Enstrümanı seç, yönünü belirle ve canlı D3 grafiğinde 1.90x anlık kazanç yakala.',
                  'Pick an instrument, call the direction, and capture 1.90x instant payout on the live D3 curve.'
                )}
              </p>
            </div>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-[#0ECB81]/15 border border-[#0ECB81]/35 text-[#0ECB81] text-xs font-extrabold font-mono">
            {t('ÇARPAN', 'PAYOUT')} 1.90x
          </div>
        </div>

        {/* Instrument Selector Cards */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {selectableAssets.map((a) => {
            const active = a.symbol === activeAsset?.symbol;
            return (
              <button
                key={a.symbol}
                type="button"
                disabled={phase === 'running'}
                onClick={() => {
                  setSelectedSymbol(a.symbol);
                  if (phase === 'settled') setPhase('idle');
                }}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer disabled:opacity-50 ${
                  active
                    ? 'bg-[#FCD535]/15 border-[#FCD535]/60 text-white shadow-sm'
                    : 'bg-[#0C1018] border-[#222B3A] text-[#9AA4B2] hover:border-[#344258]'
                }`}
              >
                <div className="font-mono font-extrabold text-xs text-white truncate">{a.symbol}</div>
                <div
                  className={`text-[11px] font-mono font-bold mt-0.5 ${
                    a.change24h >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                  }`}
                >
                  {a.change24h >= 0 ? '+' : ''}
                  {a.change24h.toFixed(2)}%
                </div>
              </button>
            );
          })}
        </div>

        {/* Live D3 Chart Arena */}
        <div className="rounded-2xl bg-[#0A0E16] border border-[#1E2635] p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#848E9C]">
                {activeAsset?.name} ({activeAsset?.symbol})
              </div>
              <div className="flex items-baseline gap-2.5 mt-0.5">
                <span className="font-mono font-extrabold text-2xl sm:text-3xl text-white tabular-nums">
                  {formatInstrumentPrice(livePrice, activeAsset, state.currency, state.usdTryRate)}
                </span>
                {phase !== 'idle' && (
                  <span
                    className={`font-mono font-bold text-sm px-2 py-0.5 rounded-lg ${
                      liveDeltaPct >= 0
                        ? 'bg-[#0ECB81]/15 text-[#0ECB81]'
                        : 'bg-[#F6465D]/15 text-[#F6465D]'
                    }`}
                  >
                    {liveDeltaPct >= 0 ? '+' : ''}
                    {liveDeltaPct.toFixed(3)}%
                  </span>
                )}
              </div>
            </div>

            {phase === 'running' && direction && (
              <div
                className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 ${
                  currentlyWinning
                    ? 'bg-[#0ECB81]/15 border-[#0ECB81]/40 text-[#0ECB81]'
                    : 'bg-[#F6465D]/15 border-[#F6465D]/40 text-[#F6465D]'
                }`}
              >
                {direction === 'up' ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                <span>
                  {direction === 'up' ? t('YUKARI POZİSYON', 'CALL UP') : t('AŞAĞI POZİSYON', 'PUT DOWN')}
                  {' · '}
                  {currentlyWinning ? t('KÂRDA', 'IN PROFIT') : t('GERİDE', 'BEHIND')}
                </span>
              </div>
            )}
          </div>

          <div className="h-36 sm:h-44 w-full">
            <D3Sparkline
              values={
                series.length >= 2
                  ? series
                  : activeAsset?.sparkline.slice(-24) ?? [100, 101, 100.5, 102]
              }
              positive={phase === 'idle' ? (activeAsset?.change24h ?? 0) >= 0 : currentlyWinning}
              width={600}
              height={160}
              showBaseline
              className="w-full h-full"
            />
          </div>

          {/* Progress Bar (No seconds clutter — clean advancing bar) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="text-[#848E9C] uppercase tracking-wider">
                {phase === 'running'
                  ? t('TUR İLERLEYİŞİ', 'ROUND PROGRESS')
                  : phase === 'settled'
                  ? t('TUR TAMAMLANDI', 'ROUND SETTLED')
                  : t('BAŞLAMAYA HAZIR', 'READY TO LAUNCH')}
              </span>
              <span className="font-mono text-[#FCD535] tabular-nums">{progressPct}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#171E2B] overflow-hidden border border-[#242F42]">
              <div
                className="h-full rounded-full transition-all duration-200"
                style={{
                  width: `${progressPct}%`,
                  background:
                    phase === 'running'
                      ? currentlyWinning
                        ? 'linear-gradient(90deg, #0ECB81, #34D399)'
                        : 'linear-gradient(90deg, #F6465D, #FB7185)'
                      : 'linear-gradient(90deg, #F5B82E, #FCD535)',
                }}
              />
            </div>
          </div>
        </div>

        {/* Result Banner */}
        {lastOutcome && phase === 'settled' && (
          <div
            className={`rounded-xl p-4 border flex flex-wrap items-center justify-between gap-3 ${
              lastOutcome.won
                ? 'bg-[#0ECB81]/12 border-[#0ECB81]/45 text-[#0ECB81]'
                : 'bg-[#F6465D]/12 border-[#F6465D]/45 text-[#F6465D]'
            }`}
          >
            <div className="flex items-center gap-3">
              <Trophy className="w-6 h-6 shrink-0" />
              <div>
                <div className="font-extrabold text-sm sm:text-base">
                  {lastOutcome.won
                    ? t('TAHMİN TUTTU! KAZANDINIZ', 'CALL HIT! YOU WON')
                    : t('PİYASA TERSİNE DÖNDÜ', 'MARKET REVERSED')}
                </div>
                <div className="text-xs text-[#D5DCE6] mt-0.5">
                  {lastOutcome.symbol} · {lastOutcome.deltaPct >= 0 ? '+' : ''}
                  {lastOutcome.deltaPct.toFixed(3)}%
                </div>
              </div>
            </div>
            <div className="font-mono font-extrabold text-lg tabular-nums">
              {lastOutcome.won
                ? `+${formatMoney(lastOutcome.payoutTry, state.currency, state.usdTryRate)}`
                : `-${formatMoney(lastOutcome.stakeTry, state.currency, state.usdTryRate)}`}
            </div>
          </div>
        )}

        {/* Stake + Direction CTA Row */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#B7BDC6]">
              {t('Bahis Tutarı', 'Stake Amount')}:{' '}
              <span className="font-mono text-white">
                {formatMoney(stakeTry, state.currency, state.usdTryRate)}
              </span>
            </span>
            <div className="flex items-center gap-1.5">
              {quickStakes.map((q) => (
                <button
                  key={q.label}
                  type="button"
                  disabled={phase === 'running'}
                  onClick={() => setStakeTry(q.value)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold font-mono transition-all cursor-pointer ${
                    stakeTry === q.value
                      ? 'bg-[#FCD535] text-[#0B0E11]'
                      : 'bg-[#1A2130] text-[#B7BDC6] hover:text-white border border-[#283246]'
                  }`}
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={phase === 'running' || !canAfford}
              onClick={() => startRound('up')}
              className="py-4 rounded-xl bg-gradient-to-r from-[#0AA86B] to-[#0ECB81] hover:brightness-110 disabled:opacity-45 text-[#06130D] font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all"
            >
              <TrendingUp className="w-5 h-5" />
              <span>{t('YUKARI (1.90x)', 'HIGHER (1.90x)')}</span>
            </button>

            <button
              type="button"
              disabled={phase === 'running' || !canAfford}
              onClick={() => startRound('down')}
              className="py-4 rounded-xl bg-gradient-to-r from-[#DC2646] to-[#F6465D] hover:brightness-110 disabled:opacity-45 text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all"
            >
              <TrendingDown className="w-5 h-5" />
              <span>{t('AŞAĞI (1.90x)', 'LOWER (1.90x)')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Right 4 Cols: Blitz Stats & History */}
      <div className="lg:col-span-4 bg-[#121722] border border-[#242D3D] rounded-2xl p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-extrabold text-white">
            <Activity className="w-4 h-4 text-[#FCD535]" />
            <span>{t('Son Blitz Turları', 'Recent Blitz Rounds')}</span>
          </div>
          <span className="text-xs font-mono font-bold text-[#FCD535]">
            {t('Seri', 'Streak')}: {state.arenaStreak}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl bg-[#0C1018] border border-[#1F293B] p-3">
            <div className="text-[11px] font-semibold text-[#848E9C]">{t('Kasa', 'Cash')}</div>
            <div className="font-mono font-extrabold text-sm text-white mt-0.5 tabular-nums">
              {formatMoney(state.cashTry, state.currency, state.usdTryRate, true)}
            </div>
          </div>
          <div className="rounded-xl bg-[#0C1018] border border-[#1F293B] p-3">
            <div className="text-[11px] font-semibold text-[#848E9C]">{t('Potansiyel', 'Potential')}</div>
            <div className="font-mono font-extrabold text-sm text-[#0ECB81] mt-0.5 tabular-nums">
              +{formatMoney(Math.round(stakeTry * 0.9), state.currency, state.usdTryRate, true)}
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto max-h-72 pr-1">
          {history.length === 0 ? (
            <div className="rounded-xl bg-[#0C1018] border border-dashed border-[#263144] p-5 text-center text-xs text-[#848E9C]">
              {t(
                'Henüz tur oynanmadı. Yukarı veya Aşağı butonuna basarak anlık tahmin başlatın.',
                'No rounds played yet. Press Higher or Lower to start an instant round.'
              )}
            </div>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                className="rounded-xl bg-[#0C1018] border border-[#1F293B] px-3 py-2.5 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                      item.won
                        ? 'bg-[#0ECB81]/15 text-[#0ECB81]'
                        : 'bg-[#F6465D]/15 text-[#F6465D]'
                    }`}
                  >
                    {item.dir === 'up' ? (
                      <TrendingUp className="w-3.5 h-3.5" />
                    ) : (
                      <TrendingDown className="w-3.5 h-3.5" />
                    )}
                  </span>
                  <div>
                    <div className="font-mono font-bold text-white">{item.symbol}</div>
                    <div className="text-[10px] font-mono text-[#848E9C]">
                      {item.deltaPct >= 0 ? '+' : ''}
                      {item.deltaPct.toFixed(2)}%
                    </div>
                  </div>
                </div>
                <div
                  className={`font-mono font-extrabold tabular-nums ${
                    item.won ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                  }`}
                >
                  {item.won
                    ? `+${formatMoney(item.payoutTry, state.currency, state.usdTryRate, true)}`
                    : `-${formatMoney(item.stakeTry, state.currency, state.usdTryRate, true)}`}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export const MarketCrashGame: React.FC<MiniGameProps> = ({ engine }) => {
  const { state, settleArenaMiniGame } = engine;
  const { t } = useAppSettings();

  const [stakeTry, setStakeTry] = useState<number>(25_000);
  const [autoCashout, setAutoCashout] = useState<number>(0); // 0 = manual
  const [phase, setPhase] = useState<'idle' | 'flying' | 'cashed' | 'crashed'>('idle');
  const [multiplier, setMultiplier] = useState<number>(1.0);
  const [curve, setCurve] = useState<number[]>([1.0, 1.0]);
  const [crashHistory, setCrashHistory] = useState<number[]>([2.45, 1.32, 4.18, 1.85, 6.72, 1.14]);
  const [lastWinTry, setLastWinTry] = useState<number>(0);

  const timerRef = useRef<number | null>(null);
  const crashPointRef = useRef<number>(2.0);
  const activeStakeRef = useRef<number>(25_000);
  const multRef = useRef<number>(1.0);
  const settledRef = useRef<boolean>(false);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, []);

  const quickStakes = useMemo(() => {
    const tenPct = Math.max(5_000, Math.round((state.cashTry * 0.1) / 1000) * 1000);
    return [
      { label: '10K', value: 10_000 },
      { label: '25K', value: 25_000 },
      { label: '100K', value: 100_000 },
      { label: '%10 Kasa', value: tenPct },
    ];
  }, [state.cashTry]);

  const cashOutNow = (currentMult: number) => {
    if (settledRef.current) return;
    settledRef.current = true;
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    const payout = Math.round(activeStakeRef.current * currentMult);
    setLastWinTry(payout);
    setPhase('cashed');
    setCrashHistory((prev) => [Number(crashPointRef.current.toFixed(2)), ...prev].slice(0, 10));
    settleArenaMiniGame(
      `Borsa Çarpanı (${currentMult.toFixed(2)}x)`,
      activeStakeRef.current,
      payout,
      Math.min(180, Math.round(35 + currentMult * 22)),
      true
    );
  };

  const launchRocket = () => {
    if (phase === 'flying') return;
    const validStake = Math.min(stakeTry, Math.floor(state.cashTry));
    if (validStake < 2_500) return;

    // Realistic heavy-tailed crash distribution (1.08x to 12.0x)
    const u = Math.max(0.06, Math.random());
    const generatedCrash = Math.min(12.5, Math.max(1.08, Number((0.96 / u).toFixed(2))));

    crashPointRef.current = generatedCrash;
    activeStakeRef.current = validStake;
    multRef.current = 1.0;
    settledRef.current = false;

    setMultiplier(1.0);
    setCurve([1.0, 1.01]);
    setLastWinTry(0);
    setPhase('flying');

    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
    }

    timerRef.current = window.setInterval(() => {
      const next = Number((multRef.current * 1.022 + 0.012).toFixed(2));
      multRef.current = next;

      if (autoCashout > 1 && next >= autoCashout && autoCashout < crashPointRef.current) {
        setMultiplier(autoCashout);
        setCurve((prev) => [...prev.slice(-45), autoCashout]);
        cashOutNow(autoCashout);
        return;
      }

      if (next >= crashPointRef.current) {
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        if (!settledRef.current) {
          settledRef.current = true;
          const cp = crashPointRef.current;
          setMultiplier(cp);
          setCurve((prev) => [...prev.slice(-45), cp]);
          setPhase('crashed');
          setCrashHistory((prev) => [cp, ...prev].slice(0, 10));
          settleArenaMiniGame(
            `Borsa Çarpanı (${cp.toFixed(2)}x Crash)`,
            activeStakeRef.current,
            0,
            12,
            false
          );
        }
        return;
      }

      setMultiplier(next);
      setCurve((prev) => [...prev.slice(-45), next]);
    }, 110);
  };

  const canAfford = state.cashTry >= stakeTry && stakeTry >= 2_500;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left 8 Cols: Live Multiplier Rocket Stage */}
      <div className="lg:col-span-8 bg-[#121722] border border-[#242D3D] rounded-2xl p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#0ECB81]/15 border border-[#0ECB81]/35 flex items-center justify-center text-[#0ECB81]">
              <Rocket className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-extrabold text-lg sm:text-xl text-white">
                {t('Borsa Çarpanı (Rocket Crash)', 'Market Multiplier (Rocket Crash)')}
              </h3>
              <p className="text-xs text-[#9AA4B2]">
                {t(
                  'Çarpan yükselirken piyasa çökmeden "Kâr Al" butonuna bas, yüksek çarpanla kasanı katla.',
                  'Hit Cash Out while the multiplier climbs before the crash to multiply your capital.'
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {crashHistory.slice(0, 6).map((c, idx) => (
              <span
                key={`${c}-${idx}`}
                className={`px-2 py-1 rounded-lg font-mono text-[11px] font-extrabold ${
                  c >= 3
                    ? 'bg-[#FCD535]/20 text-[#FCD535] border border-[#FCD535]/40'
                    : c >= 1.8
                    ? 'bg-[#0ECB81]/15 text-[#0ECB81] border border-[#0ECB81]/35'
                    : 'bg-[#F6465D]/15 text-[#F6465D] border border-[#F6465D]/35'
                }`}
              >
                {c.toFixed(2)}x
              </span>
            ))}
          </div>
        </div>

        {/* Live Curve Display */}
        <div className="relative rounded-2xl bg-[#090D15] border border-[#1E2738] p-5 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#848E9C]">
                {phase === 'flying'
                  ? t('ROKET YÜKSELİŞTE', 'ROCKET ASCENDING')
                  : phase === 'cashed'
                  ? t('KÂR ALINDI!', 'CASHED OUT!')
                  : phase === 'crashed'
                  ? t('PİYASA ÇÖKTÜ!', 'MARKET CRASHED!')
                  : t('KALKIŞA HAZIR', 'READY FOR LAUNCH')}
              </div>
              <div
                className={`font-mono font-extrabold text-4xl sm:text-5xl tabular-nums tracking-tight mt-0.5 ${
                  phase === 'crashed'
                    ? 'text-[#F6465D]'
                    : phase === 'cashed'
                    ? 'text-[#0ECB81]'
                    : phase === 'flying'
                    ? 'text-[#FCD535]'
                    : 'text-white'
                }`}
              >
                {multiplier.toFixed(2)}x
              </div>
            </div>

            {phase === 'flying' && (
              <div className="text-right">
                <div className="text-[11px] font-bold uppercase text-[#848E9C]">
                  {t('Anlık Çekilebilir', 'Live Cashout')}
                </div>
                <div className="font-mono font-extrabold text-xl text-[#0ECB81] tabular-nums">
                  {formatMoney(
                    Math.round(activeStakeRef.current * multiplier),
                    state.currency,
                    state.usdTryRate
                  )}
                </div>
              </div>
            )}

            {phase === 'cashed' && (
              <div className="px-3.5 py-2 rounded-xl bg-[#0ECB81]/15 border border-[#0ECB81]/40 text-right">
                <div className="text-[11px] font-bold text-[#0ECB81]">{t('KAZANILAN', 'WON')}</div>
                <div className="font-mono font-extrabold text-lg text-white tabular-nums">
                  +{formatMoney(lastWinTry, state.currency, state.usdTryRate)}
                </div>
              </div>
            )}
          </div>

          <div className="h-40 sm:h-48 w-full">
            <D3Sparkline
              values={curve}
              positive={phase !== 'crashed'}
              width={620}
              height={170}
              className="w-full h-full"
            />
          </div>
        </div>

        {/* Action Button */}
        {phase === 'flying' ? (
          <button
            type="button"
            onClick={() => cashOutNow(multRef.current)}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-[#0AA86B] to-[#0ECB81] hover:brightness-110 text-[#04140C] font-extrabold text-base sm:text-lg flex items-center justify-center gap-2.5 shadow-xl cursor-pointer transition-all"
          >
            <ShieldCheck className="w-5 h-5" />
            <span>
              {t('KÂR AL (CASH OUT)', 'CASH OUT NOW')} ·{' '}
              {formatMoney(
                Math.round(activeStakeRef.current * multiplier),
                state.currency,
                state.usdTryRate
              )}
            </span>
          </button>
        ) : (
          <button
            type="button"
            disabled={!canAfford}
            onClick={launchRocket}
            className="w-full py-4 rounded-xl gold-gradient hover:brightness-105 disabled:opacity-45 text-[#0B0E11] font-extrabold text-base sm:text-lg flex items-center justify-center gap-2.5 shadow-xl cursor-pointer transition-all"
          >
            <Flame className="w-5 h-5" />
            <span>
              {t('ROKETİ ATEŞLE', 'LAUNCH ROCKET')} (
              {formatMoney(stakeTry, state.currency, state.usdTryRate)})
            </span>
          </button>
        )}
      </div>

      {/* Right 4 Cols: Controls & Auto-Cashout */}
      <div className="lg:col-span-4 bg-[#121722] border border-[#242D3D] rounded-2xl p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#9AA4B2] mb-2">
              {t('Giriş Tutarı', 'Entry Stake')}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {quickStakes.map((q) => (
                <button
                  key={q.label}
                  type="button"
                  disabled={phase === 'flying'}
                  onClick={() => setStakeTry(q.value)}
                  className={`py-2.5 rounded-xl text-xs font-extrabold font-mono transition-all cursor-pointer ${
                    stakeTry === q.value
                      ? 'bg-[#FCD535] text-[#0B0E11]'
                      : 'bg-[#0C1018] border border-[#222B3B] text-[#B7BDC6] hover:text-white'
                  }`}
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#9AA4B2] mb-2">
              {t('Otomatik Kâr Al Hedefi', 'Auto Cashout Target')}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: t('Manuel', 'Manual'), val: 0 },
                { label: '1.50x', val: 1.5 },
                { label: '2.00x', val: 2.0 },
                { label: '3.00x', val: 3.0 },
                { label: '5.00x', val: 5.0 },
                { label: '8.00x', val: 8.0 },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  disabled={phase === 'flying'}
                  onClick={() => setAutoCashout(opt.val)}
                  className={`py-2 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer ${
                    autoCashout === opt.val
                      ? 'bg-[#0ECB81] text-[#05140C]'
                      : 'bg-[#0C1018] border border-[#222B3B] text-[#9AA4B2] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-[#0C1018] border border-[#1E2738] p-3.5 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[#848E9C]">{t('Mevcut Nakit', 'Available Cash')}</span>
            <span className="font-mono font-bold text-white">
              {formatMoney(state.cashTry, state.currency, state.usdTryRate, true)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#848E9C]">{t('2x Hedef Kazancı', 'At 2x Payout')}</span>
            <span className="font-mono font-bold text-[#0ECB81]">
              {formatMoney(stakeTry * 2, state.currency, state.usdTryRate, true)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#848E9C]">{t('5x Hedef Kazancı', 'At 5x Payout')}</span>
            <span className="font-mono font-bold text-[#FCD535]">
              {formatMoney(stakeTry * 5, state.currency, state.usdTryRate, true)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
