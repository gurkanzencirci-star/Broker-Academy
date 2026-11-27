import React, { useEffect, useRef, useState } from 'react';
import {
  Flame,
  Gamepad2,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Trophy,
  Wallet,
  Zap,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { GameEngine } from '../hooks/useGameEngine';
import { formatMoney } from '../utils/formatters';
import { emitGameJuice, playArcadeChord } from '../utils/gameJuice';

interface LiquidityRushCanvasGameProps {
  engine: GameEngine;
}

type RushPhase = 'READY' | 'PLAYING' | 'CASHED_OUT' | 'LIQUIDATED';

interface OrbEntity {
  x: number;
  y: number;
  r: number;
  kind: 'alpha' | 'block' | 'shield';
  collected: boolean;
}

interface HazardEntity {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'candle' | 'laser';
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

const STAKE_OPTIONS = [10_000, 50_000, 150_000, 500_000];

export const LiquidityRushCanvasGame: React.FC<LiquidityRushCanvasGameProps> = ({ engine }) => {
  const { t } = useAppSettings();
  const { state, skillBonuses, settleArenaMiniGame } = engine;
  const fmt = (v: number) => formatMoney(v, state.currency, state.usdTryRate, true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<RushPhase>('READY');
  const [stakeTry, setStakeTry] = useState<number>(50_000);
  const [liveMultiplier, setLiveMultiplier] = useState<number>(1.0);
  const [liveScore, setLiveScore] = useState<number>(0);
  const [shieldReady, setShieldReady] = useState<boolean>(true);
  const [bestMultiplier, setBestMultiplier] = useState<number>(1.0);
  const [lastOutcomeText, setLastOutcomeText] = useState<string | null>(null);

  // Mutable 60fps simulation refs (zero React re-render overhead inside rAF)
  const simRef = useRef({
    running: false,
    playerY: 190,
    targetY: 190,
    vy: 0,
    shieldTimer: 0,
    shieldCooldown: 0,
    multiplier: 1.0,
    orbsCollected: 0,
    speed: 260,
    spawnOrbTimer: 0,
    spawnHazardTimer: 0,
    scrollOffset: 0,
    orbs: [] as OrbEntity[],
    hazards: [] as HazardEntity[],
    particles: [] as Particle[],
    keys: { up: false, down: false },
    stake: 50_000,
    soundEnabled: true,
    arenaMult: 1.0,
    width: 860,
    height: 380,
  });

  useEffect(() => {
    simRef.current.soundEnabled = state.soundEnabled;
    simRef.current.arenaMult = skillBonuses.arenaPayoutMult;
  }, [state.soundEnabled, skillBonuses.arenaPayoutMult]);

  const spawnBurst = (x: number, y: number, color: string, count = 14) => {
    const sim = simRef.current;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 65 + Math.random() * 170;
      sim.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        color,
        size: 2.2 + Math.random() * 2.5,
      });
    }
  };

  const triggerShield = () => {
    const sim = simRef.current;
    if (!sim.running || sim.shieldCooldown > 0) return;
    sim.shieldTimer = 2.4;
    sim.shieldCooldown = 6.5;
    setShieldReady(false);
    spawnBurst(110, sim.playerY, '#38BDF8', 18);
    if (sim.soundEnabled) playArcadeChord('xp');
  };

  const startRun = () => {
    if (state.cashTry < stakeTry) return;
    const sim = simRef.current;
    sim.running = true;
    sim.playerY = sim.height * 0.5;
    sim.targetY = sim.height * 0.5;
    sim.vy = 0;
    sim.shieldTimer = 1.2; // Safe launch grace shield
    sim.shieldCooldown = 0;
    sim.multiplier = 1.0;
    sim.orbsCollected = 0;
    sim.speed = 275;
    sim.spawnOrbTimer = 0.25;
    sim.spawnHazardTimer = 0.85;
    sim.orbs = [];
    sim.hazards = [];
    sim.particles = [];
    sim.stake = stakeTry;

    setLiveMultiplier(1.0);
    setLiveScore(0);
    setShieldReady(true);
    setLastOutcomeText(null);
    setPhase('PLAYING');
    if (state.soundEnabled) playArcadeChord('step', 4);
  };

  const handleCashOut = () => {
    const sim = simRef.current;
    if (!sim.running) return;
    sim.running = false;
    const basePayout = Math.round(sim.stake * sim.multiplier);
    const displayPayout = Math.round(basePayout * sim.arenaMult);
    const xpEarned = Math.max(45, Math.round(sim.orbsCollected * 18 + sim.multiplier * 25));

    settleArenaMiniGame(
      t('Likidite Akını (HFT Pilot)', 'Liquidity Rush (HFT Pilot)'),
      sim.stake,
      basePayout,
      xpEarned,
      true
    );

    setBestMultiplier((b) => Math.max(b, sim.multiplier));
    setLastOutcomeText(
      t(
        `${sim.multiplier.toFixed(2)}x çarpanla güvenli çıkış! +${fmt(displayPayout)} kasaya aktarıldı.`,
        `Safe extraction at ${sim.multiplier.toFixed(2)}x! +${fmt(displayPayout)} banked.`
      )
    );
    emitGameJuice(`+${fmt(displayPayout)}`, 'boss', {
      sublabel: `HFT Pilot ${sim.multiplier.toFixed(2)}x`,
      confetti: sim.multiplier >= 2.0,
      playSynth: state.soundEnabled,
    });
    setPhase('CASHED_OUT');
  };

  const handleLiquidated = () => {
    const sim = simRef.current;
    if (!sim.running) return;
    sim.running = false;
    spawnBurst(110, sim.playerY, '#F6465D', 28);
    settleArenaMiniGame(
      t('Likidite Akını (HFT Pilot)', 'Liquidity Rush (HFT Pilot)'),
      sim.stake,
      0,
      Math.max(20, sim.orbsCollected * 6),
      false
    );
    setLastOutcomeText(
      t(
        `Kırmızı Likidasyon Mumu çarptı! ${sim.multiplier.toFixed(2)}x birikim yandı — bir dahakine erken kâr al veya EMP Kalkan kullan.`,
        `Hit a Crimson Liquidation Candle! Lost ${sim.multiplier.toFixed(2)}x stack — deploy EMP Shield or extract earlier.`
      )
    );
    setPhase('LIQUIDATED');
  };

  // Keyboard Listeners (Arrows / W-S / Spacebar)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        simRef.current.keys.up = true;
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        simRef.current.keys.down = true;
      } else if (e.code === 'Space' && simRef.current.running) {
        e.preventDefault();
        triggerShield();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') simRef.current.keys.up = false;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') simRef.current.keys.down = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Main 60fps HTML5 Canvas Render & Physics Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let hudSyncAcc = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(320, Math.round(rect.width));
      const h = Math.max(320, Math.round(rect.height));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      simRef.current.width = w;
      simRef.current.height = h;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const sim = simRef.current;
      const W = sim.width;
      const H = sim.height;

      // Update physics if playing
      if (sim.running) {
        sim.speed = Math.min(540, sim.speed + dt * 11);
        sim.scrollOffset = (sim.scrollOffset + sim.speed * dt) % 64;

        if (sim.shieldTimer > 0) sim.shieldTimer = Math.max(0, sim.shieldTimer - dt);
        if (sim.shieldCooldown > 0) {
          sim.shieldCooldown = Math.max(0, sim.shieldCooldown - dt);
          if (sim.shieldCooldown === 0) setShieldReady(true);
        }

        // Smooth jet flight control (keyboard overrides targetY)
        if (sim.keys.up) sim.targetY = Math.max(36, sim.targetY - 380 * dt);
        if (sim.keys.down) sim.targetY = Math.min(H - 36, sim.targetY + 380 * dt);
        const diff = sim.targetY - sim.playerY;
        sim.playerY += diff * Math.min(1, dt * 12);

        // Jet exhaust trail
        if (Math.random() < 0.75) {
          sim.particles.push({
            x: 84,
            y: sim.playerY + (Math.random() - 0.5) * 8,
            vx: -130 - Math.random() * 80,
            vy: (Math.random() - 0.5) * 28,
            life: 0.28,
            maxLife: 0.28,
            color: sim.multiplier >= 4 ? '#0ECB81' : '#FCD535',
            size: 2.5,
          });
        }

        // Spawn Golden Alpha Orbs & Institutional Blocks
        sim.spawnOrbTimer -= dt;
        if (sim.spawnOrbTimer <= 0) {
          const rKind = Math.random();
          sim.orbs.push({
            x: W + 30,
            y: 44 + Math.random() * (H - 88),
            r: rKind > 0.8 ? 14 : 10,
            kind: rKind > 0.9 ? 'shield' : rKind > 0.72 ? 'block' : 'alpha',
            collected: false,
          });
          sim.spawnOrbTimer = Math.max(0.32, 0.78 - (sim.speed - 260) * 0.0012);
        }

        // Spawn Crimson Liquidation Candles
        sim.spawnHazardTimer -= dt;
        if (sim.spawnHazardTimer <= 0) {
          const hHeight = 56 + Math.random() * 78;
          const isLaser = Math.random() > 0.74 && sim.multiplier > 1.8;
          sim.hazards.push({
            x: W + 40,
            y: 26 + Math.random() * Math.max(40, H - hHeight - 52),
            w: isLaser ? 88 : 22,
            h: isLaser ? 14 : hHeight,
            kind: isLaser ? 'laser' : 'candle',
          });
          sim.spawnHazardTimer = Math.max(0.45, 1.15 - (sim.speed - 260) * 0.002);
        }

        // Move & collide orbs
        const px = 110;
        const py = sim.playerY;
        for (let i = sim.orbs.length - 1; i >= 0; i--) {
          const orb = sim.orbs[i];
          orb.x -= sim.speed * dt;
          if (!orb.collected && Math.hypot(orb.x - px, orb.y - py) < orb.r + 20) {
            orb.collected = true;
            sim.orbsCollected += 1;
            if (orb.kind === 'shield') {
              sim.shieldTimer = 2.8;
              spawnBurst(orb.x, orb.y, '#38BDF8', 16);
              if (sim.soundEnabled) playArcadeChord('xp');
            } else if (orb.kind === 'block') {
              sim.multiplier = Number((sim.multiplier + 0.55).toFixed(2));
              spawnBurst(orb.x, orb.y, '#0ECB81', 16);
              if (sim.soundEnabled) playArcadeChord('step', Math.min(10, sim.orbsCollected));
            } else {
              sim.multiplier = Number((sim.multiplier + 0.25).toFixed(2));
              spawnBurst(orb.x, orb.y, '#FCD535', 12);
              if (sim.soundEnabled) playArcadeChord('step', Math.min(8, sim.orbsCollected % 9));
            }
          }
          if (orb.x < -40 || orb.collected) sim.orbs.splice(i, 1);
        }

        // Move & collide hazards
        for (let i = sim.hazards.length - 1; i >= 0; i--) {
          const hz = sim.hazards[i];
          hz.x -= (hz.kind === 'laser' ? sim.speed * 1.28 : sim.speed) * dt;

          const hitX = px + 14 > hz.x && px - 14 < hz.x + hz.w;
          const hitY = py + 11 > hz.y && py - 11 < hz.y + hz.h;
          if (hitX && hitY) {
            if (sim.shieldTimer > 0) {
              // Shield shatters the liquidation candle!
              spawnBurst(hz.x + hz.w / 2, hz.y + hz.h / 2, '#38BDF8', 20);
              sim.hazards.splice(i, 1);
              sim.multiplier = Number((sim.multiplier + 0.2).toFixed(2));
              if (sim.soundEnabled) playArcadeChord('crit');
              continue;
            } else {
              handleLiquidated();
              break;
            }
          }
          if (hz.x + hz.w < -40) sim.hazards.splice(i, 1);
        }

        // Throttled HUD state sync (~12Hz)
        hudSyncAcc += dt;
        if (hudSyncAcc >= 0.08) {
          hudSyncAcc = 0;
          setLiveMultiplier(sim.multiplier);
          setLiveScore(sim.orbsCollected);
        }
      } else {
        // Gentle idle drift when ready
        sim.scrollOffset = (sim.scrollOffset + 45 * dt) % 64;
        sim.playerY = H * 0.5 + Math.sin(now * 0.003) * 14;
      }

      // Update particles
      for (let i = sim.particles.length - 1; i >= 0; i--) {
        const pt = sim.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) sim.particles.splice(i, 1);
      }

      // =====================================================================
      // RENDER 60FPS INSTITUTIONAL ARCADE STAGE
      // =====================================================================
      const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, '#070B14');
      bgGrad.addColorStop(0.5, '#0B1120');
      bgGrad.addColorStop(1, '#070A12');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Scrolling precision trading grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.lineWidth = 1;
      for (let gx = -sim.scrollOffset; gx < W; gx += 64) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 48; gy < H; gy += 64) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      // Fever aura when multiplier >= 3.5x
      if (sim.running && sim.multiplier >= 3.5) {
        const feverGrad = ctx.createRadialGradient(110, sim.playerY, 10, 110, sim.playerY, 220);
        feverGrad.addColorStop(0, 'rgba(252, 213, 53, 0.14)');
        feverGrad.addColorStop(1, 'rgba(252, 213, 53, 0)');
        ctx.fillStyle = feverGrad;
        ctx.fillRect(0, 0, W, H);
      }

      // Draw Crimson Liquidation Candles & Margin Lasers
      for (const hz of sim.hazards) {
        if (hz.kind === 'candle') {
          // Candle wick
          ctx.strokeStyle = 'rgba(246, 70, 93, 0.85)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(hz.x + hz.w / 2, hz.y - 14);
          ctx.lineTo(hz.x + hz.w / 2, hz.y + hz.h + 14);
          ctx.stroke();

          // Candle body
          const cGrad = ctx.createLinearGradient(hz.x, hz.y, hz.x + hz.w, hz.y + hz.h);
          cGrad.addColorStop(0, '#FF5C77');
          cGrad.addColorStop(1, '#B91C36');
          ctx.fillStyle = cGrad;
          ctx.fillRect(hz.x, hz.y, hz.w, hz.h);
          ctx.strokeStyle = 'rgba(255,255,255,0.28)';
          ctx.lineWidth = 1;
          ctx.strokeRect(hz.x, hz.y, hz.w, hz.h);
        } else {
          // Margin Call Laser Bolt
          ctx.fillStyle = '#F6465D';
          ctx.fillRect(hz.x, hz.y, hz.w, hz.h);
          ctx.fillStyle = '#FFF1F2';
          ctx.fillRect(hz.x + 4, hz.y + 4, hz.w - 8, hz.h - 8);
        }
      }

      // Draw Alpha Orbs & Institutional Blocks
      for (const orb of sim.orbs) {
        const color =
          orb.kind === 'shield' ? '#38BDF8' : orb.kind === 'block' ? '#0ECB81' : '#FCD535';
        ctx.save();
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r + 5, 0, Math.PI * 2);
        ctx.fillStyle = `${color}26`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        ctx.fillStyle = '#07090D';
        ctx.font = 'bold 11px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(orb.kind === 'shield' ? 'S' : orb.kind === 'block' ? '2x' : '₺', orb.x, orb.y + 0.5);
        ctx.restore();
      }

      // Draw Particles
      for (const pt of sim.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Draw ZncFinance Quantum Execution Jet (Multi-part geometric aircraft)
      const px = 110;
      const py = sim.playerY;
      ctx.save();
      ctx.translate(px, py);

      // Shield bubble if active
      if (sim.shieldTimer > 0) {
        ctx.beginPath();
        ctx.arc(0, 0, 29, 0, Math.PI * 2);
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 2.5;
        ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.fill();
        ctx.stroke();
      }

      // Outer delta wing
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(-16, -17);
      ctx.lineTo(-9, 0);
      ctx.lineTo(-16, 17);
      ctx.closePath();
      ctx.fill();

      // Brushed 24K Gold fuselage
      const jetGrad = ctx.createLinearGradient(-16, -12, 24, 12);
      jetGrad.addColorStop(0, '#D99B00');
      jetGrad.addColorStop(0.5, '#FCD535');
      jetGrad.addColorStop(1, '#FFF3B0');
      ctx.fillStyle = jetGrad;
      ctx.beginPath();
      ctx.moveTo(26, 0);
      ctx.lineTo(-10, -10);
      ctx.lineTo(-18, 0);
      ctx.lineTo(-10, 10);
      ctx.closePath();
      ctx.fill();

      // Canopy glass
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.ellipse(4, 0, 7, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const handleCanvasPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!simRef.current.running) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - rect.top;
    simRef.current.targetY = Math.max(30, Math.min(simRef.current.height - 30, y));
  };

  const potentialPayout = Math.round(stakeTry * liveMultiplier * skillBonuses.arenaPayoutMult);

  return (
    <div className="space-y-4">
      {/* Header & Stake Configuration */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#101520] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-bold text-[#FCD535] flex items-center gap-2">
            <Gamepad2 className="w-4 h-4" />
            <span>{t('60FPS CANLI PİYASA AKSİYON OYUNU', '60FPS LIVE MARKET ACTION GAME')}</span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="text-slate-400 font-mono tabular-nums">
              {t('REKOR', 'BEST')}: {bestMultiplier.toFixed(2)}x
            </span>
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white">
            {t('Likidite Akını — ZncFinance HFT Pilot', 'Liquidity Rush — ZncFinance HFT Pilot')}
          </h3>
          <p className="text-xs text-slate-300 max-w-2xl">
            {t(
              'Fare/dokunma veya W-S / Ok tuşlarıyla altın jeti yönet: Altın Alpha kürelerini topla, kırmızı likidasyon mumlarından kaç, EMP Kalkan (Boşluk) ile duvarları kır ve istediğin an KÂRI ÇEK!',
              'Pilot the gold jet with Mouse/Touch or W-S / Arrows: harvest Alpha Orbs, dodge Crimson Liquidation Candles, smash hazards with EMP Shield (Space), and CASH OUT anytime!'
            )}
          </p>
        </div>

        {/* Stake Chips */}
        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {STAKE_OPTIONS.map((amt) => (
            <button
              key={amt}
              type="button"
              disabled={phase === 'PLAYING'}
              onClick={() => setStakeTry(amt)}
              className={`px-3 py-2 rounded-xl font-mono text-xs font-bold tabular-nums transition cursor-pointer disabled:opacity-50 ${
                stakeTry === amt
                  ? 'gold-gradient text-[#07090D]'
                  : 'bg-[#0A0E16] border border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              {fmt(amt)}
            </button>
          ))}
        </div>
      </div>

      {/* Playable 60fps Canvas Arena */}
      <div className="relative rounded-2xl border border-[#FCD535]/25 bg-[#070B14] overflow-hidden shadow-2xl">
        {/* Top Live Telemetry HUD */}
        <div className="px-4 py-3 border-b border-white/[0.08] bg-[#0B101C] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4 sm:gap-6 font-mono tabular-nums">
            <div>
              <div className="font-sans text-[10px] text-slate-400 uppercase font-semibold">
                {t('Canlı Çarpan', 'Live Multiplier')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-[#FCD535]">
                {liveMultiplier.toFixed(2)}x
              </div>
            </div>
            <div>
              <div className="font-sans text-[10px] text-slate-400 uppercase font-semibold">
                {t('Anlık Çekilebilir Kâr', 'Cash-Out Value')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-[#0ECB81]">
                {fmt(potentialPayout)}
              </div>
            </div>
            <div className="hidden sm:block">
              <div className="font-sans text-[10px] text-slate-400 uppercase font-semibold">
                {t('Toplanan Alpha', 'Alpha Harvested')}
              </div>
              <div className="text-lg font-extrabold text-white">{liveScore}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {phase === 'PLAYING' ? (
              <>
                <button
                  type="button"
                  disabled={!shieldReady}
                  onClick={triggerShield}
                  className={`px-3.5 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                    shieldReady
                      ? 'bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-sky-300'
                      : 'bg-white/[0.05] text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Shield className="w-4 h-4" />
                  <span>{t('EMP Kalkan (Boşluk)', 'EMP Shield (Space)')}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCashOut}
                  className="px-4 py-2.5 rounded-xl bg-[#0ECB81] hover:brightness-105 text-[#04140C] font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-lg cursor-pointer transition whitespace-nowrap"
                >
                  <Wallet className="w-4 h-4" />
                  <span>{t('KÂRI ÇEK', 'CASH OUT')} ({fmt(potentialPayout)})</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={state.cashTry < stakeTry}
                onClick={startRun}
                className="px-5 py-2.5 rounded-xl gold-gradient text-[#07090D] font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 shadow-lg hover:brightness-105 disabled:opacity-45 cursor-pointer transition whitespace-nowrap"
              >
                {phase === 'READY' ? <Play className="w-4 h-4" /> : <RotateCcw className="w-4 h-4" />}
                <span>
                  {phase === 'READY'
                    ? t('Uçuşu Başlat', 'Launch Flight')
                    : t('Tekrar Uç', 'Fly Again')}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Interactive Canvas */}
        <div className="relative h-[360px] sm:h-[400px] w-full touch-none select-none">
          <canvas
            ref={canvasRef}
            onPointerMove={handleCanvasPointer}
            onPointerDown={handleCanvasPointer}
            className="w-full h-full block cursor-crosshair"
          />

          {/* Overlay Card when NOT playing */}
          {phase !== 'PLAYING' && (
            <div className="absolute inset-0 bg-[#060910]/70 flex items-center justify-center p-4">
              <div className="max-w-md w-full rounded-2xl bg-[#0F1522] border border-white/12 p-5 text-center space-y-3.5 shadow-2xl">
                <div className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center bg-[#FCD535]/15 border border-[#FCD535]/40 text-[#FCD535]">
                  {phase === 'CASHED_OUT' ? (
                    <Trophy className="w-6 h-6 text-[#0ECB81]" />
                  ) : phase === 'LIQUIDATED' ? (
                    <Flame className="w-6 h-6 text-[#F6465D]" />
                  ) : (
                    <Zap className="w-6 h-6" />
                  )}
                </div>

                <h4 className="font-display text-lg font-extrabold text-white">
                  {phase === 'CASHED_OUT'
                    ? t('MÜKEMMEL ÇIKIŞ! KÂR KASADA', 'CLEAN EXTRACTION! PROFIT BANKED')
                    : phase === 'LIQUIDATED'
                    ? t('LİKİDASYON ÇARPIŞMASI', 'LIQUIDATION IMPACT')
                    : t('HFT Kuantum Uçuşuna Hazır', 'Ready for HFT Quantum Run')}
                </h4>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {lastOutcomeText ??
                    t(
                      'Ekranda parmağını veya fareni yukarı/aşağı hareket ettirerek altın küreleri topla. Çarpanın yükseldikçe hız artar — doğru anda KÂRI ÇEK butonuna bas!',
                      'Move your pointer or finger up and down to collect gold orbs. Speed climbs with your multiplier — hit CASH OUT before a red liquidation candle hits!'
                    )}
                </p>

                <button
                  type="button"
                  disabled={state.cashTry < stakeTry}
                  onClick={startRun}
                  className="w-full py-3 rounded-xl gold-gradient text-[#07090D] font-extrabold text-sm inline-flex items-center justify-center gap-2 hover:brightness-105 disabled:opacity-45 cursor-pointer transition"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {t('Başlat', 'Start Run')} ({fmt(stakeTry)})
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
