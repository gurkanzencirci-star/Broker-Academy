import React from 'react';

interface RankEmblemProps {
  level: number;
  accent?: string;
  secondaryAccent?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

const SIZE_MAP = {
  xs: 'w-6 h-6',
  sm: 'w-9 h-9',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
};

/**
 * Custom metallic hexagonal crest SVG representing the player's institutional career rank.
 */
export const RankEmblem: React.FC<RankEmblemProps> = ({
  level,
  accent = '#FCD535',
  secondaryAccent = '#B45309',
  size = 'sm',
}) => {
  const gradId = `rank_g_${level}_${size}`;
  const innerId = `rank_i_${level}_${size}`;
  const chevrons = level >= 9 ? 3 : level >= 5 ? 2 : 1;

  return (
    <svg
      viewBox="0 0 64 64"
      className={`${SIZE_MAP[size]} shrink-0 drop-shadow-[0_2px_8px_rgba(0,0,0,0.55)]`}
      aria-label={`Seviye ${level} Rütbe Arması`}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={accent} />
          <stop offset="100%" stopColor={secondaryAccent} />
        </linearGradient>
        <linearGradient id={innerId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1E2329" />
          <stop offset="100%" stopColor="#0B0E11" />
        </linearGradient>
      </defs>

      {/* Outer Metallic Shield / Hexagon */}
      <polygon
        points="32,3 57,16 57,46 32,61 7,46 7,16"
        fill={`url(#${gradId})`}
        stroke={accent}
        strokeWidth="1.4"
      />
      {/* Inner Dark Obsidian Plate */}
      <polygon
        points="32,8 52,18.5 52,43.5 32,56 12,43.5 12,18.5"
        fill={`url(#${innerId})`}
        stroke={accent}
        strokeOpacity="0.45"
        strokeWidth="1"
      />

      {/* Top Crown / Star Accent */}
      {level >= 9 ? (
        <path
          d="M22 19 L25.5 14 L29 17.5 L32 12.5 L35 17.5 L38.5 14 L42 19 Z"
          fill={accent}
        />
      ) : (
        <polygon
          points="32,12 33.8,16 38,16.4 34.8,19.1 35.7,23 32,20.9 28.3,23 29.2,19.1 26,16.4 30.2,16"
          fill={accent}
        />
      )}

      {/* Center Level Number */}
      <text
        x="32"
        y="37"
        textAnchor="middle"
        dominantBaseline="central"
        fill="#FFFFFF"
        fontSize={level >= 10 ? '18' : '20'}
        fontWeight="900"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        {level}
      </text>

      {/* Bottom Rank Chevrons */}
      {chevrons >= 1 && (
        <path
          d="M23 47 L32 51.5 L41 47"
          fill="none"
          stroke={accent}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {chevrons >= 2 && (
        <path
          d="M26 43.5 L32 46.8 L38 43.5"
          fill="none"
          stroke={accent}
          strokeOpacity="0.8"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {chevrons >= 3 && (
        <circle cx="32" cy="54.2" r="1.8" fill={accent} />
      )}
    </svg>
  );
};

/**
 * Custom architectural skyline crest for the user's Holding identity card.
 */
export const HoldingCrest: React.FC<{ officeLevel: number }> = ({ officeLevel }) => {
  const accent = officeLevel >= 5 ? '#FCD535' : officeLevel >= 3 ? '#38BDF8' : '#0ECB81';
  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="hc_bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.28" />
          <stop offset="100%" stopColor="#0B0E11" stopOpacity="0.95" />
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="44"
        height="44"
        rx="12"
        fill="url(#hc_bg)"
        stroke={accent}
        strokeOpacity="0.55"
        strokeWidth="1.5"
      />
      {/* Institutional Twin Towers & Spire */}
      <path d="M12 36 V22 L19 18 V36 Z" fill={accent} fillOpacity="0.55" />
      <path d="M21 36 V13 L27 10 L33 13 V36 Z" fill={accent} />
      <path d="M35 36 V24 L40 21 V36 Z" fill={accent} fillOpacity="0.45" />
      {/* Tower Windows */}
      <rect x="24" y="16" width="2" height="3" rx="0.5" fill="#0B0E11" />
      <rect x="28" y="16" width="2" height="3" rx="0.5" fill="#0B0E11" />
      <rect x="24" y="21" width="2" height="3" rx="0.5" fill="#0B0E11" />
      <rect x="28" y="21" width="2" height="3" rx="0.5" fill="#0B0E11" />
      <rect x="24" y="26" width="2" height="3" rx="0.5" fill="#0B0E11" />
      <rect x="28" y="26" width="2" height="3" rx="0.5" fill="#0B0E11" />
      {/* Base horizon line */}
      <line x1="9" y1="36.5" x2="41" y2="36.5" stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
};

/**
 * Animated circular ring indicator for the 1-minute game day cycle.
 */
export const DayCycleRing: React.FC<{ progressPct: number; secondsLeft: number }> = ({
  progressPct,
  secondsLeft,
}) => {
  const r = 17;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.min(100, Math.max(0, progressPct)) / 100);
  const secStr = String(secondsLeft).padStart(2, '0');

  return (
    <div className="relative w-11 h-11 shrink-0 flex items-center justify-center">
      <svg viewBox="0 0 44 44" className="w-full h-full -rotate-90">
        <defs>
          <linearGradient id="day_ring_grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0ECB81" />
            <stop offset="55%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#FCD535" />
          </linearGradient>
        </defs>
        <circle
          cx="22"
          cy="22"
          r={r}
          fill="#0B0E11"
          stroke="#1E2329"
          strokeWidth="3.5"
        />
        <circle
          cx="22"
          cy="22"
          r={r}
          fill="none"
          stroke="url(#day_ring_grad)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 220ms linear' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="font-mono font-extrabold text-[11px] text-white tabular-nums">
          {secStr}s
        </span>
      </div>
    </div>
  );
};

/**
 * Institutional semi-circular speedometer arc gauge for the player's Credit Score (300 - 999).
 */
export const CreditScoreGauge: React.FC<{ score: number; color: string }> = ({ score, color }) => {
  const pct = Math.min(1, Math.max(0, (score - 300) / (999 - 300)));
  const r = 18;
  const halfCirc = Math.PI * r;
  const dashOffset = halfCirc * (1 - pct);
  const angleRad = Math.PI * (1 - pct);
  const dotX = 24 + r * Math.cos(angleRad);
  const dotY = 25 - r * Math.sin(angleRad);

  return (
    <svg viewBox="0 0 48 30" className="w-12 h-8 shrink-0 overflow-visible" aria-hidden="true">
      {/* Track arc */}
      <path
        d="M 6 25 A 18 18 0 0 1 42 25"
        fill="none"
        stroke="#1E2329"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      {/* Active filled arc */}
      <path
        d="M 6 25 A 18 18 0 0 1 42 25"
        fill="none"
        stroke={color}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeDasharray={halfCirc}
        strokeDashoffset={dashOffset}
        style={{ transition: 'stroke-dashoffset 450ms ease-out' }}
      />
      {/* Glowing tip dot */}
      <circle cx={dotX} cy={dotY} r="3" fill="#FFFFFF" stroke={color} strokeWidth="1.6" />
    </svg>
  );
};
