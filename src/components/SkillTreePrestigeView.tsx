import React, { useState } from 'react';
import {
  ArrowUpRight,
  Crown,
  Flame,
  Layers,
  Lock,
  Sparkles,
  Swords,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import {
  PRESTIGE_REQUIREMENT_TRY,
  SKILL_BRANCHES,
  SKILL_TREE_NODES,
  SkillBranchId,
} from '../data/skillTreeAndBosses';
import { GameEngine } from '../hooks/useGameEngine';
import { formatMoney } from '../utils/formatters';

interface SkillTreePrestigeViewProps {
  engine: GameEngine;
}

const BRANCH_ICON: Record<SkillBranchId, React.ComponentType<{ className?: string }>> = {
  trading: TrendingUp,
  tycoon: Layers,
  quant: Zap,
  apex: Swords,
};

export const SkillTreePrestigeView: React.FC<SkillTreePrestigeViewProps> = ({ engine }) => {
  const { t } = useAppSettings();
  const {
    state,
    netWorthTry,
    skillBonuses,
    availableSkillPoints,
    upgradeSkillNode,
    triggerPrestigeAscension,
  } = engine;

  const [selectedBranch, setSelectedBranch] = useState<SkillBranchId | 'all'>('all');
  const fmt = (v: number) => formatMoney(v, state.currency, state.usdTryRate, true);

  const prestigeLevel = state.prestigeLevel ?? 0;
  const prestigeReqTry = PRESTIGE_REQUIREMENT_TRY * Math.pow(2.5, prestigeLevel);
  const prestigePct = Math.min(100, Math.round((netWorthTry / prestigeReqTry) * 100));
  const canPrestige = netWorthTry >= prestigeReqTry;

  const visibleBranches =
    selectedBranch === 'all'
      ? SKILL_BRANCHES
      : SKILL_BRANCHES.filter((b) => b.id === selectedBranch);

  return (
    <div className="space-y-6">
      {/* =====================================================================
          1. SKILL POINTS & ACTIVE MULTIPLIERS HEADER
          ===================================================================== */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#101520] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-[#FCD535]">
              {t('KALICI RPG BROKER GELİŞİMİ', 'PERMANENT RPG BROKER PROGRESSION')} ·{' '}
              {t(`PRESTİJ ${prestigeLevel}`, `PRESTIGE ${prestigeLevel}`)}
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2.5">
              <Sparkles className="w-6 h-6 text-[#FCD535]" />
              <span>{t('Yetenek Ağacı & İmparatorluk Prestiji', 'Broker Skill Tree & Empire Prestige')}</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
              {t(
                'Her seviye atladığında +1 SP ve her yeni Balina Boss zaferinde bonus SP kazan. Puanlarını 4 stratejik dala yatırarak ZncFinance, işlem ve arena çarpanlarını kalıcı katla.',
                'Earn +1 SP every level up and bonus SP from Whale Boss victories. Invest in 4 branches to permanently multiply ZncFinance, trading & arena returns.'
              )}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 font-mono tabular-nums">
            <div className="rounded-2xl bg-amber-500/12 border border-amber-500/40 px-4 py-3 text-center min-w-[130px]">
              <div className="font-sans text-[11px] font-semibold text-[#FCD535]">
                {t('Kullanılabilir SP', 'Available SP')}
              </div>
              <div className="text-2xl font-extrabold text-white mt-0.5">
                {availableSkillPoints} SP
              </div>
            </div>
            <div className="rounded-2xl bg-[#0B0F17] border border-white/[0.08] px-4 py-3 text-center min-w-[130px]">
              <div className="font-sans text-[11px] font-semibold text-slate-400">
                {t('Prestij Çarpanı', 'Prestige Mult')}
              </div>
              <div className="text-2xl font-extrabold text-[#0ECB81] mt-0.5">
                {(1 + prestigeLevel * 0.5).toFixed(1)}x
              </div>
            </div>
          </div>
        </div>

        {/* Active Combined Modifiers Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/[0.08] text-xs font-mono tabular-nums">
          <div>
            <div className="font-sans text-[11px] text-slate-400">{t('ZncFinance Gelir Çarpanı', 'ZncFinance Yield')}</div>
            <div className="text-sm font-extrabold text-[#FCD535] mt-0.5">
              {skillBonuses.zncRevenueMult.toFixed(2)}x
            </div>
          </div>
          <div>
            <div className="font-sans text-[11px] text-slate-400">{t('Oyun & Arena Ödeme', 'Arena Payout')}</div>
            <div className="text-sm font-extrabold text-[#0ECB81] mt-0.5">
              {skillBonuses.arenaPayoutMult.toFixed(2)}x
            </div>
          </div>
          <div>
            <div className="font-sans text-[11px] text-slate-400">{t('Kariyer XP Hızı', 'Career XP Rate')}</div>
            <div className="text-sm font-extrabold text-sky-400 mt-0.5">
              {skillBonuses.xpMult.toFixed(2)}x
            </div>
          </div>
          <div>
            <div className="font-sans text-[11px] text-slate-400">{t('Boss Hasar & Kritik', 'Boss Atk & Crit')}</div>
            <div className="text-sm font-extrabold text-[#F472B6] mt-0.5">
              {skillBonuses.bossDamageMult.toFixed(2)}x · %{skillBonuses.bossCritChancePct}
            </div>
          </div>
        </div>

        {/* Branch Filter Segmented Control */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2">
          <button
            type="button"
            onClick={() => setSelectedBranch('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              selectedBranch === 'all'
                ? 'gold-gradient text-[#0B0E11]'
                : 'bg-white/[0.06] text-slate-300 hover:text-white'
            }`}
          >
            {t('Tüm Dallar (16)', 'All Branches (16)')}
          </button>
          {SKILL_BRANCHES.map((b) => {
            const Icon = BRANCH_ICON[b.id];
            const active = selectedBranch === b.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedBranch(b.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                  active
                    ? 'bg-white text-[#0B0E11]'
                    : 'bg-white/[0.06] text-slate-300 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t(b.titleTr, b.titleEn)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          2. 4-BRANCH SKILL TREE CARDS
          ===================================================================== */}
      <div className="space-y-5">
        {visibleBranches.map((branch) => {
          const BranchIcon = BRANCH_ICON[branch.id];
          const nodes = SKILL_TREE_NODES.filter((n) => n.branch === branch.id);
          return (
            <div
              key={branch.id}
              className="rounded-2xl border border-white/[0.08] bg-[#101520] p-5 space-y-4"
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: `${branch.accent}18`,
                    color: branch.accent,
                    border: `1px solid ${branch.accent}40`,
                  }}
                >
                  <BranchIcon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">{t(branch.titleTr, branch.titleEn)}</h4>
                  <p className="text-xs text-slate-400">{t(branch.subtitleTr, branch.subtitleEn)}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
                {nodes.map((node) => {
                  const curLv = state.skillLevels?.[node.id] ?? 0;
                  const isMax = curLv >= node.maxLevel;
                  const canUpgrade = !isMax && availableSkillPoints >= node.costPerLevel;
                  const pct = Math.round((curLv / node.maxLevel) * 100);

                  return (
                    <div
                      key={node.id}
                      className="rounded-xl border border-white/[0.07] bg-[#0B0F17] p-4 flex flex-col justify-between gap-3.5"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="font-bold text-sm text-white leading-snug">
                            {t(node.nameTr, node.nameEn)}
                          </div>
                          <span
                            className="font-mono text-xs font-extrabold tabular-nums shrink-0"
                            style={{ color: branch.accent }}
                          >
                            {curLv}/{node.maxLevel}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {t(node.descTr, node.descEn)}
                        </p>
                        <div className="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{ width: `${pct}%`, backgroundColor: branch.accent }}
                          />
                        </div>
                        <div className="text-[11px] font-mono font-bold text-[#0ECB81]">
                          {curLv > 0
                            ? t(node.effectLabelTr(curLv), node.effectLabelEn(curLv))
                            : t(node.effectLabelTr(1), node.effectLabelEn(1)) + ' (Sv.1)'}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={!canUpgrade}
                        onClick={() => upgradeSkillNode(node.id)}
                        className={`w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-between transition ${
                          isMax
                            ? 'bg-emerald-500/15 text-[#0ECB81] border border-emerald-500/30 cursor-default'
                            : canUpgrade
                              ? 'gold-gradient text-[#0B0E11] cursor-pointer hover:brightness-105'
                              : 'bg-white/[0.05] text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <span>
                          {isMax
                            ? t('MAKSİMUM', 'MAXED')
                            : curLv === 0
                              ? t('Kilidi Aç', 'Unlock')
                              : t(`Sv.${curLv + 1} Yükselt`, `Upgrade Lv.${curLv + 1}`)}
                        </span>
                        {!isMax && (
                          <span className="font-mono font-extrabold">{node.costPerLevel} SP</span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* =====================================================================
          3. EMPIRE PRESTIGE ASCENSION (ENDGAME META-LOOP)
          ===================================================================== */}
      <div className="rounded-2xl border border-amber-500/35 bg-gradient-to-r from-[#16140D] via-[#111521] to-[#131926] p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-bold text-[#FCD535]">
              <Crown className="w-4 h-4" />
              <span>{t('SONSUZ İMPARATORLUK PRESTİJ SİSTEMİ', 'ENDLESS EMPIRE PRESTIGE ASCENSION')}</span>
            </div>
            <h4 className="text-xl font-extrabold text-white">
              {t(`Küresel Prestij ${prestigeLevel + 1} Yükselişi`, `Ascend to Global Prestige ${prestigeLevel + 1}`)}
            </h4>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {t(
                'Net servetin hedef eşiğe ulaştığında imparatorluğunu Prestij +1 kademesine yükselt: tüm Yetenek Ağacı puanların, rozetlerin ve ZncFinance unvanın korunur; üstüne kalıcı +%50 gelir & XP çarpanı + 3 Bonus SP kazanırsın!',
                'Once your net worth hits the threshold, ascend to Prestige +1: keep all Skill Tree nodes, badges & ZncFinance status, and gain a permanent +50% global income & XP multiplier + 3 Bonus SP!'
              )}
            </p>
            <div className="space-y-1.5 pt-1 max-w-lg">
              <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                <span className="text-slate-400 font-sans">{t('Prestij Eşiği İlerlemesi', 'Ascension Progress')}</span>
                <span className="text-[#FCD535] font-bold">
                  {fmt(netWorthTry)} / {fmt(prestigeReqTry)} (%{prestigePct})
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-white/[0.08] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#F59E0B] via-[#FCD535] to-[#0ECB81] transition-all duration-500"
                  style={{ width: `${Math.max(3, prestigePct)}%` }}
                />
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={!canPrestige}
            onClick={triggerPrestigeAscension}
            className={`px-6 py-4 rounded-2xl text-sm font-extrabold inline-flex items-center justify-center gap-2 shrink-0 whitespace-nowrap transition ${
              canPrestige
                ? 'gold-gradient text-[#0B0E11] shadow-xl shadow-amber-500/20 cursor-pointer hover:brightness-105'
                : 'bg-white/[0.06] text-slate-500 border border-white/10 cursor-not-allowed'
            }`}
          >
            {canPrestige ? <Flame className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            <span>
              {canPrestige
                ? t(`Prestij ${prestigeLevel + 1} Başlat (+%50)`, `Ascend Prestige ${prestigeLevel + 1}`)
                : t(`Hedef: ${fmt(prestigeReqTry)}`, `Target: ${fmt(prestigeReqTry)}`)}
            </span>
            {canPrestige && <ArrowUpRight className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};
