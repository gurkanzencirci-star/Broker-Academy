import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Coins,
  Gem,
  Grid,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { GameEngine } from '../hooks/useGameEngine';
import { formatMoney } from '../utils/formatters';
import { playArcadeChord } from '../utils/gameJuice';

interface VaultMinesGameProps {
  engine: GameEngine;
}

const GRID_SIZE = 25;

function calcMultiplier(openedSafe: number, traps: number): number {
  if (openedSafe <= 0) return 1.0;
  let prob = 1;
  for (let i = 0; i < openedSafe; i++) {
    prob *= (GRID_SIZE - traps - i) / (GRID_SIZE - i);
  }
  const fair = 0.965 / Math.max(0.0001, prob);
  return Math.max(1.05, Number(fair.toFixed(2)));
}

export const VaultMinesGame: React.FC<VaultMinesGameProps> = ({ engine }) => {
  const { t } = useAppSettings();
  const { state, settleArenaMiniGame } = engine;

  const fmt = (v: number) => formatMoney(v, state.currency, state.usdTryRate, true);

  const [stakeTry, setStakeTry] = useState<number>(25_000);
  const [trapCount, setTrapCount] = useState<number>(5);
  const [phase, setPhase] = useState<'IDLE' | 'PLAYING' | 'CASHED' | 'BUSTED'>('IDLE');
  const [trapSet, setTrapSet] = useState<Set<number>>(new Set());
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [hitTrapIdx, setHitTrapIdx] = useState<number | null>(null);
  const [activeStake, setActiveStake] = useState<number>(25_000);

  const quickStakes = useMemo(() => {
    const tenPct = Math.max(5_000, Math.round((state.cashTry * 0.1) / 1000) * 1000);
    return [
      { label: '10K', value: 10_000 },
      { label: '25K', value: 25_000 },
      { label: '100K', value: 100_000 },
      { label: '%10 Kasa', value: tenPct },
    ];
  }, [state.cashTry]);

  const safeOpened = useMemo(() => {
    let count = 0;
    revealed.forEach((idx) => {
      if (!trapSet.has(idx)) count += 1;
    });
    return count;
  }, [revealed, trapSet]);

  const currentMult = calcMultiplier(safeOpened, trapCount);
  const nextMult = calcMultiplier(safeOpened + 1, trapCount);
  const currentPayout = Math.round(activeStake * currentMult);

  const startRound = () => {
    const validStake = Math.min(stakeTry, Math.floor(state.cashTry));
    if (validStake < 2_500) return;

    const indices = Array.from({ length: GRID_SIZE }, (_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    setTrapSet(new Set(indices.slice(0, trapCount)));
    setRevealed(new Set());
    setHitTrapIdx(null);
    setActiveStake(validStake);
    setPhase('PLAYING');
    if (state.soundEnabled) playArcadeChord('step', 0);
  };

  const openVault = (idx: number) => {
    if (phase !== 'PLAYING' || revealed.has(idx)) return;
    const nextRev = new Set(revealed);
    nextRev.add(idx);
    setRevealed(nextRev);

    if (trapSet.has(idx)) {
      setHitTrapIdx(idx);
      setPhase('BUSTED');
      settleArenaMiniGame('Kasa Avı (Margin Call)', activeStake, 0, 12, false);
      return;
    }

    const nextSafe = safeOpened + 1;
    if (state.soundEnabled) {
      playArcadeChord('step', nextSafe + 1);
    }

    // Auto cashout if all safe vaults cleared
    if (nextSafe >= GRID_SIZE - trapCount) {
      const maxMult = calcMultiplier(nextSafe, trapCount);
      const payout = Math.round(activeStake * maxMult);
      setPhase('CASHED');
      settleArenaMiniGame(
        `Kasa Avı TAM TEMİZLİK (${maxMult.toFixed(2)}x)`,
        activeStake,
        payout,
        180,
        true
      );
    }
  };

  const cashOut = () => {
    if (phase !== 'PLAYING' || safeOpened <= 0) return;
    const payout = Math.round(activeStake * currentMult);
    setPhase('CASHED');
    settleArenaMiniGame(
      `Kasa Avı (${currentMult.toFixed(2)}x)`,
      activeStake,
      payout,
      Math.min(160, 28 + safeOpened * 16),
      true
    );
  };

  const canAfford = state.cashTry >= stakeTry && stakeTry >= 2_500;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left 7 Cols: Interactive 5x5 Vault Grid */}
      <div className="lg:col-span-7 rounded-2xl border border-white/[0.08] bg-[#101520] p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/35 text-[#FCD535] flex items-center justify-center">
              <Grid className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-white">
                {t('Kurumsal Kasa Avı (5×5 Çarpan Matrisi)', 'Institutional Vault Hunt (5×5 Matrix)')}
              </h3>
              <p className="text-xs text-slate-400">
                {t(
                  'Altın kasaları açtıkça çarpan katlanır — Margin Call tuzağına basmadan kârını çek!',
                  'Every Gold Vault multiplies your payout — cash out before hitting a Margin Call trap!'
                )}
              </p>
            </div>
          </div>

          <div className="text-right font-mono tabular-nums">
            <div className="text-[11px] text-slate-400">{t('Anlık Çarpan', 'Current Mult')}</div>
            <div className="text-xl font-extrabold text-[#FCD535]">{currentMult.toFixed(2)}x</div>
          </div>
        </div>

        {/* 5x5 Vault Tile Matrix */}
        <div className="grid grid-cols-5 gap-2 sm:gap-2.5 max-w-md w-full mx-auto py-1">
          {Array.from({ length: GRID_SIZE }, (_, idx) => {
            const isRevealed = revealed.has(idx);
            const isTrap = trapSet.has(idx);
            const showFullBoard = phase === 'CASHED' || phase === 'BUSTED';
            const isHitTrap = hitTrapIdx === idx;

            let tileCls =
              'bg-[#161E2E] border-white/[0.09] hover:border-[#FCD535]/60 hover:bg-[#1C273B] text-slate-400 cursor-pointer';
            if (isRevealed && !isTrap) {
              tileCls =
                'bg-emerald-500/18 border-[#0ECB81] text-[#0ECB81] shadow-[0_0_18px_-6px_rgba(14,203,129,0.55)] cursor-default';
            } else if (isHitTrap) {
              tileCls = 'bg-[#F6465D]/25 border-[#F6465D] text-[#F6465D] cursor-default';
            } else if (showFullBoard && isTrap) {
              tileCls = 'bg-[#F6465D]/10 border-[#F6465D]/40 text-[#F6465D]/80 cursor-default';
            } else if (showFullBoard && !isTrap) {
              tileCls = 'bg-[#0E1420] border-white/[0.06] text-emerald-500/45 cursor-default';
            } else if (phase === 'IDLE') {
              tileCls = 'bg-[#0E131D] border-white/[0.06] text-slate-600 cursor-default';
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={phase !== 'PLAYING' || isRevealed}
                onClick={() => openVault(idx)}
                className={`aspect-square min-h-[48px] rounded-xl border flex items-center justify-center transition-all duration-150 active:scale-95 ${tileCls}`}
                aria-label={`Vault ${idx + 1}`}
              >
                {isRevealed && !isTrap ? (
                  <Gem className="w-6 h-6" />
                ) : isHitTrap || (showFullBoard && isTrap) ? (
                  <AlertTriangle className="w-6 h-6" />
                ) : showFullBoard && !isTrap ? (
                  <Coins className="w-5 h-5 opacity-50" />
                ) : (
                  <Lock className="w-4 h-4 opacity-55" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right 5 Cols: Risk Controls, Live Payout & Cash Out */}
      <div className="lg:col-span-5 rounded-2xl border border-white/[0.08] bg-[#101520] p-5 flex flex-col justify-between gap-5">
        <div className="space-y-4">
          {/* Risk Selector */}
          <div>
            <div className="text-xs font-bold text-slate-300 mb-2">
              {t('Tuzak Sayısı (Risk / Çarpan)', 'Trap Count (Risk / Reward)')}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { count: 3, labelTr: '3 Tuzak · Dengeli', labelEn: '3 Traps · Safe' },
                { count: 5, labelTr: '5 Tuzak · Pro', labelEn: '5 Traps · Pro' },
                { count: 8, labelTr: '8 Tuzak · Yüksek', labelEn: '8 Traps · High' },
              ].map((opt) => (
                <button
                  key={opt.count}
                  type="button"
                  disabled={phase === 'PLAYING'}
                  onClick={() => setTrapCount(opt.count)}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold transition cursor-pointer disabled:opacity-45 ${
                    trapCount === opt.count
                      ? 'bg-[#FCD535] text-[#0B0E11]'
                      : 'bg-[#0B0F17] border border-white/[0.08] text-slate-300 hover:text-white'
                  }`}
                >
                  {t(opt.labelTr, opt.labelEn)}
                </button>
              ))}
            </div>
          </div>

          {/* Stake Selector */}
          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-bold text-slate-300">{t('Giriş Tutarı', 'Stake')}</span>
              <span className="font-mono font-bold text-white tabular-nums">{fmt(stakeTry)}</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {quickStakes.map((q) => (
                <button
                  key={q.label}
                  type="button"
                  disabled={phase === 'PLAYING'}
                  onClick={() => setStakeTry(q.value)}
                  className={`py-2 rounded-xl text-xs font-mono font-bold transition cursor-pointer disabled:opacity-45 ${
                    stakeTry === q.value
                      ? 'bg-[#0ECB81] text-[#04140C]'
                      : 'bg-[#0B0F17] border border-white/[0.08] text-slate-300 hover:text-white'
                  }`}
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>

          {/* Live Telemetry */}
          <div className="pt-3 border-t border-white/[0.08] space-y-2.5 text-xs font-mono tabular-nums">
            <div className="flex items-center justify-between">
              <span className="font-sans text-slate-400">{t('Açılan Altın Kasa', 'Gold Vaults Opened')}</span>
              <span className="font-bold text-white">
                {safeOpened} / {GRID_SIZE - trapCount}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-sans text-slate-400">{t('Sıradaki Kasa Çarpanı', 'Next Vault Mult')}</span>
              <span className="font-bold text-[#FCD535]">{nextMult.toFixed(2)}x</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-sans text-slate-400">{t('Mevcut Çekilebilir Ödül', 'Cash Out Value')}</span>
              <span className="font-extrabold text-base text-[#0ECB81]">
                {safeOpened > 0 ? fmt(currentPayout) : fmt(stakeTry)}
              </span>
            </div>
          </div>
        </div>

        {/* Primary Action CTA */}
        <div className="space-y-2.5">
          {phase === 'PLAYING' ? (
            <button
              type="button"
              disabled={safeOpened <= 0}
              onClick={cashOut}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-[#0AA86B] to-[#0ECB81] hover:brightness-110 disabled:opacity-45 text-[#04140C] font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-xl cursor-pointer transition"
            >
              <ShieldCheck className="w-5 h-5" />
              <span>
                {safeOpened > 0
                  ? `${t('KÂRI AL', 'CASH OUT')} · ${fmt(currentPayout)} (${currentMult.toFixed(2)}x)`
                  : t('İlk Altın Kasayı Seç', 'Pick Your First Vault')}
              </span>
            </button>
          ) : (
            <button
              type="button"
              disabled={!canAfford}
              onClick={startRound}
              className="w-full py-4 rounded-xl gold-gradient hover:brightness-105 disabled:opacity-45 text-[#0B0E11] font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-xl cursor-pointer transition"
            >
              {phase === 'IDLE' ? <Sparkles className="w-5 h-5" /> : <RotateCcw className="w-5 h-5" />}
              <span>
                {phase === 'IDLE'
                  ? `${t('KASA AVINI BAŞLAT', 'START VAULT HUNT')} (${fmt(stakeTry)})`
                  : `${t('TEKRAR OYNA', 'PLAY AGAIN')} (${fmt(stakeTry)})`}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
