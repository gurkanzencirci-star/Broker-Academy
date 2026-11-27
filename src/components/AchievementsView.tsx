import React, { useState } from 'react';
import { Award, CheckCircle2, RotateCcw, Trophy } from 'lucide-react';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { BADGE_DEFINITIONS } from '../data/tycoon';
import { GameEngine } from '../hooks/useGameEngine';
import { BadgeDefinition } from '../types';
import { CAREER_LEVELS, formatMoney } from '../utils/formatters';
import { RankEmblem } from './RankEmblem';

interface AchievementsViewProps {
  engine: GameEngine;
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({ engine }) => {
  const { state, levelInfo, badgeMetrics, claimBadge, resetProgress } = engine;
  const [catFilter, setCatFilter] = useState<'all' | BadgeDefinition['category']>('all');
  const [confirmReset, setConfirmReset] = useState(false);

  const filteredBadges =
    catFilter === 'all'
      ? BADGE_DEFINITIONS
      : BADGE_DEFINITIONS.filter((b) => b.category === catFilter);

  const completedCount = state.claimedBadges.length;

  return (
    <div className="space-y-6">
      {/* Level & XP Visual Hero Card with Trophy Hall Backdrop & SVG Completion Ring */}
      <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl overflow-hidden">
        <div className="media-hero-dark relative p-6">
          <img
            src={APP_IMAGES.leagueTrophy}
            alt="Başarım ve Kariyer Rütbeleri Salonu"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/85 to-[#0B0E11]/55" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <RankEmblem
                level={levelInfo.level}
                accent={levelInfo.accent}
                secondaryAccent={levelInfo.secondaryAccent}
                size="lg"
              />

              <div>
                <div
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: levelInfo.accent }}
                >
                  {levelInfo.tier} · SEVİYE {levelInfo.level}
                </div>
                <h2 className="font-display font-extrabold text-2xl text-white mt-0.5">
                  {levelInfo.title}
                </h2>
                <div className="text-xs text-slate-200/90 mt-1 font-mono tabular-nums">
                  Toplam {state.xp.toLocaleString('tr-TR')} XP · Sonraki ünvan:{' '}
                  <span className="text-[#FCD535] font-semibold">{levelInfo.nextTitle}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 flex-1 max-w-md w-full">
              {/* Circular SVG Badge Completion Ring */}
              <div className="relative w-16 h-16 shrink-0 rounded-2xl bg-[#0B0E11]/85 border border-white/15 flex items-center justify-center">
                <svg viewBox="0 0 64 64" className="w-14 h-14 -rotate-90">
                  <circle cx="32" cy="32" r="24" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="5" />
                  <circle
                    cx="32"
                    cy="32"
                    r="24"
                    fill="none"
                    stroke="#FCD535"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={150.8}
                    strokeDashoffset={
                      150.8 * (1 - completedCount / Math.max(1, BADGE_DEFINITIONS.length))
                    }
                  />
                </svg>
                <span className="absolute text-[11px] font-mono font-extrabold text-white">
                  {Math.round((completedCount / Math.max(1, BADGE_DEFINITIONS.length)) * 100)}%
                </span>
              </div>

              <div className="flex-1 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-200">Rütbe İlerlemesi</span>
                  <span className="font-mono font-bold text-[#FCD535] tabular-nums">
                    %{levelInfo.progressPct.toFixed(0)}
                  </span>
                </div>
                <div className="h-3 w-full bg-[#0B0E11]/90 rounded-full overflow-hidden border border-white/15">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(4, levelInfo.progressPct)}%`,
                      background: `linear-gradient(90deg, ${levelInfo.secondaryAccent} 0%, ${levelInfo.accent} 100%)`,
                    }}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-mono text-slate-300 tabular-nums">
                  <span>Kazanılan Rozet: {completedCount} / {BADGE_DEFINITIONS.length}</span>
                  <span>
                    {levelInfo.currentLevelXp.toLocaleString('tr-TR')} /{' '}
                    {levelInfo.nextLevelXp.toLocaleString('tr-TR')} XP
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Visual 12-Rank Career Progression Grid */}
        <div className="p-5 sm:p-6 border-t border-[#2B3139]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#848E9C] mb-3">
            Kurumsal Kariyer Rütbe Merdiveni (12 Kademe)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {CAREER_LEVELS.map((lv) => {
              const reached = state.xp >= lv.xp;
              const isCurrent = levelInfo.level === lv.level;
              return (
                <div
                  key={lv.level}
                  className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-all ${
                    isCurrent
                      ? 'bg-[#FCD535]/12 border-[#FCD535]/70'
                      : reached
                      ? 'bg-[#0B0E11] border-[#2B3139]'
                      : 'bg-[#0B0E11]/50 border-[#2B3139]/60 opacity-55'
                  }`}
                >
                  <RankEmblem
                    level={lv.level}
                    accent={lv.accent}
                    secondaryAccent={lv.secondaryAccent}
                    size="xs"
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-white truncate leading-tight">
                      {lv.title}
                    </div>
                    <div className="text-[10px] font-mono text-[#848E9C] tabular-nums">
                      {lv.xp.toLocaleString('tr-TR')} XP
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {(
            [
              { id: 'all', label: 'Tüm Rozetler' },
              { id: 'trading', label: 'İşlem & Kaldıraç' },
              { id: 'wealth', label: 'Portföy & Servet' },
              { id: 'education', label: 'Finansal Eğitim' },
              { id: 'empire', label: 'Holding & Şirket' },
              { id: 'community', label: 'Topluluk' },
            ] as const
          ).map((c) => (
            <button
              key={c.id}
              onClick={() => setCatFilter(c.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                catFilter === c.id
                  ? 'gold-gradient text-[#08131C] border-transparent'
                  : 'bg-[#0D1D2A] border-[#1D3547] text-[#CBD5E1] hover:border-[#2C4D66]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Reset Simulation Safety Control */}
        <div>
          {confirmReset ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#FCA5A5]">Emin misin?</span>
              <button
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                }}
                className="px-3 py-1.5 rounded-lg bg-[#F25C66] text-white text-xs font-bold cursor-pointer"
              >
                Evet, Sıfırla
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 rounded-lg bg-[#162C3E] text-[#CBD5E1] text-xs cursor-pointer"
              >
                Vazgeç
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmReset(true)}
              className="px-3.5 py-2 rounded-xl bg-[#0D1D2A] border border-[#1E3648] hover:border-[#F25C66]/60 text-xs text-[#8BA3B8] hover:text-[#FCA5A5] flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Simülasyonu Sıfırla
            </button>
          )}
        </div>
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredBadges.map((badge) => {
          const currentVal = badgeMetrics[badge.metricKey];
          const progressPct = Math.min(100, (currentVal / badge.targetValue) * 100);
          const isClaimed = state.claimedBadges.includes(badge.id);
          const isReady = !isClaimed && currentVal >= badge.targetValue;

          const formatMetricVal = (v: number) =>
            badge.metricKey === 'netWorthTry' || badge.metricKey === 'totalProfitTry'
              ? formatMoney(v, state.currency, state.usdTryRate, true)
              : String(Math.floor(v));

          return (
            <div
              key={badge.id}
              className={`rounded-2xl p-5 border flex flex-col justify-between gap-4 transition-all ${
                isReady
                  ? 'bg-[#1A2F42] border-[#F8D57E]'
                  : isClaimed
                  ? 'bg-[#102430] border-[#2EE59D]/35'
                  : 'bg-[#112230] border-[#1E3648]'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    isClaimed
                      ? 'bg-[#123332] text-[#2EE59D]'
                      : isReady
                      ? 'gold-gradient text-[#08131C]'
                      : 'bg-[#0B1722] text-[#7A95AB]'
                  }`}
                >
                  {isClaimed ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : isReady ? (
                    <Trophy className="w-5 h-5" />
                  ) : (
                    <Award className="w-5 h-5" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-display font-bold text-base text-[#F8FAFC]">
                    {badge.title}
                  </h3>
                  <p className="text-xs text-[#9DB3C5] mt-1 leading-relaxed">
                    {badge.description}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[#1D3547]">
                <div className="flex justify-between text-[11px] font-mono tabular-nums">
                  <span className="text-[#8BA3B8]">
                    {formatMetricVal(Math.min(currentVal, badge.targetValue))} /{' '}
                    {formatMetricVal(badge.targetValue)}
                  </span>
                  <span className="text-[#F8D57E] font-semibold">
                    +{formatMoney(badge.rewardTry, state.currency, state.usdTryRate, true)} · +
                    {badge.rewardXp} XP
                  </span>
                </div>

                <div className="h-1.5 w-full bg-[#09151F] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      isClaimed ? 'bg-[#2EE59D]' : 'bg-[#F8D57E]'
                    }`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                {isReady && (
                  <button
                    onClick={() => claimBadge(badge)}
                    className="w-full py-2.5 rounded-xl gold-gradient text-[#08131C] font-bold text-xs cursor-pointer"
                  >
                    Rozet Ödülünü Al
                  </button>
                )}

                {isClaimed && (
                  <div className="text-center text-xs font-semibold text-[#2EE59D] py-1">
                    Rozet Kazanıldı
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
