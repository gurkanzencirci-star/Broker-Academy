import React, { useEffect, useRef, useState } from 'react';
import { Crown, Flame, Sparkles, TrendingUp, Trophy, Zap } from 'lucide-react';
import { JuicePopupEvent, subscribeGameJuice } from '../utils/gameJuice';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  rot: number;
  vrot: number;
}

const CONFETTI_COLORS = ['#FCD535', '#0ECB81', '#38BDF8', '#F472B6', '#FFFFFF', '#F59E0B'];

export const GameJuiceOverlay: React.FC = () => {
  const [popups, setPopups] = useState<JuicePopupEvent[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const spawnConfetti = () => {
      if (prefersReduced || !canvasRef.current) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvasRef.current.width = w;
      canvasRef.current.height = h;

      const count = 48;
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
        const speed = 5 + Math.random() * 10;
        particlesRef.current.push({
          x: w * 0.5 + (Math.random() - 0.5) * 180,
          y: h * 0.34,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2,
          size: 5 + Math.random() * 6,
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          alpha: 1,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.25,
        });
      }

      if (rafRef.current === null) {
        const loop = () => {
          const canvas = canvasRef.current;
          if (!canvas) {
            rafRef.current = null;
            return;
          }
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            rafRef.current = null;
            return;
          }
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          const next: Particle[] = [];
          for (const p of particlesRef.current) {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.28;
            p.rot += p.vrot;
            p.alpha -= 0.015;
            if (p.alpha > 0.02 && p.y < canvas.height + 30) {
              ctx.save();
              ctx.globalAlpha = Math.max(0, p.alpha);
              ctx.translate(p.x, p.y);
              ctx.rotate(p.rot);
              ctx.fillStyle = p.color;
              ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
              ctx.restore();
              next.push(p);
            }
          }
          particlesRef.current = next;
          if (next.length > 0) {
            rafRef.current = window.requestAnimationFrame(loop);
          } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            rafRef.current = null;
          }
        };
        rafRef.current = window.requestAnimationFrame(loop);
      }
    };

    const unsub = subscribeGameJuice((ev) => {
      setPopups((prev) => [...prev.slice(-3), ev]);
      if (ev.confetti) {
        spawnConfetti();
      }
      window.setTimeout(() => {
        setPopups((prev) => prev.filter((item) => item.id !== ev.id));
      }, ev.confetti ? 2600 : 1750);
    });

    return () => {
      unsub();
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      <div className="absolute top-20 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 w-full max-w-md px-4">
        {popups.map((p) => {
          const isBoss = p.kind === 'boss';
          const isLevel = p.kind === 'levelup';
          const isCrit = p.kind === 'crit';
          const isLoss = p.kind === 'loss';

          const styleClass = isBoss
            ? 'bg-gradient-to-r from-[#241608]/95 via-[#1A1309]/95 to-[#241608]/95 border-[#FCD535] text-[#FCD535] shadow-[0_12px_40px_-8px_rgba(252,213,53,0.55)]'
            : isLevel
              ? 'bg-gradient-to-r from-[#0B1E18]/95 to-[#151D2B]/95 border-[#0ECB81] text-[#0ECB81] shadow-[0_12px_40px_-8px_rgba(14,203,129,0.45)]'
              : isCrit
                ? 'bg-[#1F1224]/95 border-[#F472B6] text-[#F9A8D4] shadow-xl'
                : isLoss
                  ? 'bg-[#221016]/95 border-[#F6465D]/60 text-[#F6465D]'
                  : 'bg-[#101826]/95 border-[#FCD535]/55 text-white shadow-xl';

          const Icon = isBoss
            ? Trophy
            : isLevel
              ? Crown
              : isCrit
                ? Flame
                : p.kind === 'xp'
                  ? Zap
                  : isLoss
                    ? Sparkles
                    : TrendingUp;

          return (
            <div
              key={p.id}
              className={`px-4 py-2.5 rounded-2xl border backdrop-blur-md flex items-center gap-2.5 transition-all duration-300 animate-page-enter ${styleClass}`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <div className="text-left leading-tight">
                <div className="font-mono font-extrabold text-sm tracking-tight tabular-nums">
                  {p.label}
                </div>
                {p.sublabel && (
                  <div className="text-[11px] font-sans font-medium text-slate-300 mt-0.5">
                    {p.sublabel}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
