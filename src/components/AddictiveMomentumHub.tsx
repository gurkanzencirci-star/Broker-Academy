import React, { useMemo } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Crown,
  Flame,
  Gift,
  Grid,
  RefreshCw,
  Rocket,
  Skull,
  Target,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { GameEngine } from '../hooks/useGameEngine';
import { HoldingSubTab, NavSection, TradeSubTab } from '../types';
import { formatInstrumentPrice, formatMoney, formatPct } from '../utils/formatters';
import { AcademySubTab } from './AcademyHubView';
import { GameSubTab } from './GameArenaView';

interface AddictiveMomentumHubProps {
  engine: GameEngine;
  onNavigate: (
    section: NavSection,
    opts?: {
      symbol?: string;
      tradeTab?: TradeSubTab;
      holdingTab?: HoldingSubTab;
      academyTab?: AcademySubTab;
      gameTab?: GameSubTab;
    }
  ) => void;
}

const WEALTH_MILESTONES = [
  { targetTry: 500_000, rewardTry: 65_000, rewardXp: 180, labelTr: '500 Bin ₺ Kulübü', labelEn: '500K TRY Club' },
  { targetTry: 1_000_000, rewardTry: 140_000, rewardXp: 320, labelTr: 'Milyoner Kasası', labelEn: 'Millionaire Vault' },
  { targetTry: 2_500_000, rewardTry: 280_000, rewardXp: 500, labelTr: 'Kurumsal Fon Eşiği', labelEn: 'Institutional Fund Tier' },
  { targetTry: 10_000_000, rewardTry: 950_000, rewardXp: 900, labelTr: 'Holding Patronu', labelEn: 'Holding Tycoon' },
  { targetTry: 50_000_000, rewardTry: 4_500_000, rewardXp: 1_800, labelTr: 'Küresel Finans Lideri', labelEn: 'Global Finance Leader' },
  { targetTry: 250_000_000, rewardTry: 18_000_000, rewardXp: 3_500, labelTr: 'Milyar Yolculuğu', labelEn: 'Billionaire Path' },
  { targetTry: 1_000_000_000, rewardTry: 75_000_000, rewardXp: 8_000, labelTr: '1 Milyar ₺ Efsane', labelEn: '1B TRY Legend' },
];

export const AddictiveMomentumHub: React.FC<AddictiveMomentumHubProps> = ({
  engine,
  onNavigate,
}) => {
  const { t } = useAppSettings();
  const {
    state,
    markets,
    netWorthTry,
    badgeMetrics,
    availableSkillPoints,
    activeFlashCatalyst,
    flashProgressPct,
    triggerNextFlashCatalyst,
    claimFlashCatalystBonus,
    claimWealthMilestone,
    claimQuickMomentumQuest,
    buySpot,
  } = engine;

  const defeatedBossCount = (state.defeatedBossIds ?? []).length;
  const prestigeLevel = state.prestigeLevel ?? 0;

  const fmt = (v: number, compact = true) =>
    formatMoney(v, state.currency, state.usdTryRate, compact);

  const comboStreak = state.comboStreak ?? 0;
  const comboMultiplier = Number((1 + Math.min(2, comboStreak * 0.12)).toFixed(2));

  // Auto-escalating 3 Quick Momentum Quests so there is ALWAYS an achievable loop 1–2 clicks away
  const momentumQuests = useMemo(() => {
    const claimed = new Set(state.claimedMissionIds);

    const tradeChain = [
      { id: 'qm_trade_1', target: 1, rewardTry: 28_000, rewardXp: 65, titleTr: 'İlk Piyasa İşlemini Yap', titleEn: 'Execute Your First Trade' },
      { id: 'qm_trade_5', target: 5, rewardTry: 65_000, rewardXp: 130, titleTr: '5 Aktif İşlem Tamamla', titleEn: 'Complete 5 Active Trades' },
      { id: 'qm_trade_15', target: 15, rewardTry: 145_000, rewardXp: 260, titleTr: '15 Profesyonel Emir', titleEn: '15 Pro Market Orders' },
      { id: 'qm_trade_40', target: 40, rewardTry: 340_000, rewardXp: 520, titleTr: '40 Hacim Lideri İşlemi', titleEn: '40 Volume Leader Trades' },
    ];
    const activeTradeQuest = tradeChain.find((q) => !claimed.has(q.id)) ?? tradeChain[tradeChain.length - 1];

    const arenaChain = [
      { id: 'qm_arena_1', target: 1, rewardTry: 38_000, rewardXp: 85, titleTr: 'Arenada 1 Zafer Kazan', titleEn: 'Win 1 Arena Match' },
      { id: 'qm_arena_3', target: 3, rewardTry: 95_000, rewardXp: 185, titleTr: '3 Arena Galibiyeti', titleEn: '3 Arena Victories' },
      { id: 'qm_arena_8', target: 8, rewardTry: 230_000, rewardXp: 400, titleTr: '8 Arena Şampiyonluğu', titleEn: '8 Arena Championships' },
    ];
    const activeArenaQuest = arenaChain.find((q) => !claimed.has(q.id)) ?? arenaChain[arenaChain.length - 1];

    const zncChain = [
      { id: 'qm_znc_1', target: 1, rewardTry: 55_000, rewardXp: 115, titleTr: 'ZncFinance Borsa Şirketini Kur', titleEn: 'Establish ZncFinance Exchange' },
      { id: 'qm_znc_desk3', target: 3, rewardTry: 140_000, rewardXp: 240, titleTr: 'ZncFinance 3 Masa Seviyesi', titleEn: 'Reach 3 ZncFinance Desk Levels' },
      { id: 'qm_znc_desk10', target: 10, rewardTry: 360_000, rewardXp: 540, titleTr: 'ZncFinance 10 Masa Seviyesi', titleEn: 'Reach 10 ZncFinance Desk Levels' },
    ];
    const zncTotalDesks = Object.values(state.zncFinance?.desks ?? {}).reduce((a, b) => a + b, 0);
    const activeZncQuest = zncChain.find((q) => !claimed.has(q.id)) ?? zncChain[zncChain.length - 1];
    const zncCurrent =
      activeZncQuest.id === 'qm_znc_1' ? (state.zncFinance?.established ? 1 : 0) : zncTotalDesks;

    return [
      {
        ...activeTradeQuest,
        current: badgeMetrics.totalTrades,
        claimed: claimed.has(activeTradeQuest.id),
        go: () => onNavigate('trade', { symbol: 'BTC', tradeTab: 'terminal' }),
        goLabel: t('İşlem Yap', 'Trade'),
      },
      {
        ...activeArenaQuest,
        current: state.arenaWins,
        claimed: claimed.has(activeArenaQuest.id),
        go: () => onNavigate('game', { gameTab: 'blitz' }),
        goLabel: t('Blitz Oyna', 'Play Blitz'),
      },
      {
        ...activeZncQuest,
        current: zncCurrent,
        claimed: claimed.has(activeZncQuest.id),
        go: () => onNavigate('holding', { holdingTab: 'zncfinance' }),
        goLabel: 'ZncFinance',
      },
    ];
  }, [state.claimedMissionIds, state.arenaWins, state.zncFinance, badgeMetrics.totalTrades, onNavigate, t]);

  // Next Wealth Milestone Vault
  const nextMilestone = useMemo(() => {
    const claimed = new Set(state.claimedWealthMilestones ?? []);
    return (
      WEALTH_MILESTONES.find((m) => !claimed.has(m.targetTry)) ??
      WEALTH_MILESTONES[WEALTH_MILESTONES.length - 1]
    );
  }, [state.claimedWealthMilestones]);

  const milestonePct = Math.min(100, Math.round((netWorthTry / nextMilestone.targetTry) * 100));
  const milestoneReady =
    netWorthTry >= nextMilestone.targetTry &&
    !(state.claimedWealthMilestones ?? []).includes(nextMilestone.targetTry);

  // Top 3 Live Momentum Surgers for 1-Click Instant Buy
  const hotMovers = useMemo(() => {
    return [...markets]
      .filter((m) => m.priceTry > 0)
      .sort((a, b) => b.change24h - a.change24h)
      .slice(0, 3);
  }, [markets]);

  const handleCatalystNavigate = () => {
    if (activeFlashCatalyst.actionKind === 'znc') {
      onNavigate('holding', { holdingTab: 'zncfinance' });
    } else if (activeFlashCatalyst.actionKind === 'arena') {
      onNavigate('game', { gameTab: 'blitz' });
    } else {
      onNavigate('trade', {
        symbol: activeFlashCatalyst.symbols[0] ?? 'BTC',
        tradeTab: 'terminal',
      });
    }
  };

  return (
    <section className="space-y-4">
      {/* =====================================================================
          1. LIVE FLASH MARKET CATALYST & COMBO STRIP (Advancing Progress Bar)
          ===================================================================== */}
      <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-r from-[#131926] via-[#101622] to-[#17130A] p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/35 text-[#FCD535] flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-[#FCD535]">
                  {t('Canlı Piyasa Fırsat Penceresi', 'Live Market Opportunity Window')}
                </span>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span className="font-mono font-bold text-[#0ECB81]">
                  {activeFlashCatalyst.multiplierLabel}
                </span>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span className="font-mono font-bold text-orange-400 inline-flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5" />
                  {t('Seri Çarpanı', 'Combo')} x{comboMultiplier.toFixed(2)}
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-white leading-snug">
                {t(activeFlashCatalyst.titleTr, activeFlashCatalyst.titleEn)}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
                {t(activeFlashCatalyst.descTr, activeFlashCatalyst.descEn)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={triggerNextFlashCatalyst}
              className="p-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-slate-300 hover:text-white transition cursor-pointer"
              title={t('Sonraki Fırsatı Tara', 'Scan Next Opportunity')}
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleCatalystNavigate}
              className="px-3.5 py-2.5 rounded-xl bg-[#1A2438] hover:bg-[#23314B] border border-sky-500/35 text-xs font-bold text-white inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
            >
              <span>{t('Tahtaya Git', 'Open Desk')}</span>
              <ArrowUpRight className="w-4 h-4 text-sky-400" />
            </button>

            <button
              type="button"
              onClick={claimFlashCatalystBonus}
              disabled={activeFlashCatalyst.claimed}
              className={`px-4 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                activeFlashCatalyst.claimed
                  ? 'bg-emerald-500/15 text-[#0ECB81] border border-emerald-500/30 cursor-default'
                  : 'gold-gradient text-[#0B0E11] shadow-md hover:brightness-105'
              }`}
            >
              {activeFlashCatalyst.claimed ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  {t('Bonus Alındı', 'Claimed')}
                </>
              ) : (
                <>
                  <Gift className="w-4 h-4" />
                  {t('Fırsatı Kap', 'Claim Bonus')} (+{fmt(Math.round(activeFlashCatalyst.bonusCashTry * comboMultiplier))})
                </>
              )}
            </button>
          </div>
        </div>

        {/* Clean Advancing Opportunity Window Progress Bar + Hot Symbols */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-medium text-slate-400">
              {t('Odak Enstrümanlar:', 'Focus Symbols:')}
            </span>
            {activeFlashCatalyst.symbols.map((sym) => (
              <button
                key={sym}
                type="button"
                onClick={() => onNavigate('trade', { symbol: sym, tradeTab: 'terminal' })}
                className="px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-[#FCD535]/20 hover:text-[#FCD535] font-mono text-xs font-bold text-white transition cursor-pointer"
              >
                {sym} →
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5 min-w-[180px] sm:w-56">
            <div className="flex-1 h-2 rounded-full bg-white/[0.08] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#FCD535] to-[#0ECB81] transition-all duration-500"
                style={{ width: `${Math.max(4, 100 - flashProgressPct)}%` }}
              />
            </div>
            <span className="text-[11px] font-mono font-bold text-slate-400 tabular-nums whitespace-nowrap">
              {t('Pencere', 'Window')}
            </span>
          </div>
        </div>
      </div>

      {/* =====================================================================
          2. QUICK MOMENTUM QUESTS (LEFT 7) + WEALTH VAULT & HOT RADAR (RIGHT 5)
          ===================================================================== */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        {/* Left 7 Cols: 3 Escalating Instant-Reward Quests */}
        <div className="xl:col-span-7 rounded-2xl border border-white/[0.08] bg-[#0F141E] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Target className="w-5 h-5 text-[#FCD535]" />
              <div>
                <h3 className="text-base font-bold text-white">
                  {t('Anlık Momentum Görevleri', 'Instant Momentum Quests')}
                </h3>
                <p className="text-xs text-slate-400">
                  {t('Tamamla, anında seri çarpanlı nakit & XP topla — yeni kademeler otomatik açılır', 'Complete goals to claim combo-boosted cash & XP with auto-escalating tiers')}
                </p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-[#FCD535] tabular-nums whitespace-nowrap">
              x{comboMultiplier.toFixed(2)} {t('Ödül', 'Boost')}
            </span>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {momentumQuests.map((q) => {
              const pct = Math.min(100, Math.round((q.current / Math.max(1, q.target)) * 100));
              const ready = q.current >= q.target && !q.claimed;
              return (
                <div
                  key={q.id}
                  className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-white truncate">
                        {t(q.titleTr, q.titleEn)}
                      </span>
                      <span className="font-mono text-slate-300 tabular-nums shrink-0">
                        {Math.min(q.current, q.target)} / {q.target}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-white/[0.07] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          background: ready
                            ? 'linear-gradient(90deg, #FCD535, #0ECB81)'
                            : '#38BDF8',
                        }}
                      />
                    </div>
                    <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                      {t('Ödül:', 'Reward:')}{' '}
                      <span className="text-[#0ECB81] font-bold">+{fmt(q.rewardTry)}</span>
                      <span className="mx-1.5 text-slate-600">·</span>
                      <span className="text-[#FCD535] font-bold">+{q.rewardXp} XP</span>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {ready ? (
                      <button
                        type="button"
                        onClick={() => claimQuickMomentumQuest(q.id, q.rewardTry, q.rewardXp)}
                        className="w-full sm:w-auto px-4 py-2 rounded-xl gold-gradient text-[#0B0E11] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-sm hover:brightness-105 whitespace-nowrap"
                      >
                        <Gift className="w-3.5 h-3.5" />
                        {t('Ödülü Al', 'Claim')}
                      </button>
                    ) : q.claimed ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0ECB81]">
                        <CheckCircle2 className="w-4 h-4" />
                        {t('Tamam', 'Done')}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={q.go}
                        className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-white/[0.07] hover:bg-white/[0.13] border border-white/10 text-xs font-semibold text-white inline-flex items-center justify-center gap-1 cursor-pointer transition whitespace-nowrap"
                      >
                        <span>{q.goLabel}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 5 Cols: Wealth Milestone Chest + Hot Momentum 1-Click Radar */}
        <div className="xl:col-span-5 rounded-2xl border border-white/[0.08] bg-[#0F141E] p-5 flex flex-col justify-between gap-4">
          {/* Milestone Chest Section */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#FCD535]" />
                <h3 className="text-sm font-bold text-white">
                  {t('Servet Kilometre Taşı Sandığı', 'Wealth Milestone Vault')}
                </h3>
              </div>
              <span className="font-mono text-xs font-bold text-[#FCD535] tabular-nums">
                %{milestonePct}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300 font-medium">
                {t(nextMilestone.labelTr, nextMilestone.labelEn)}
              </span>
              <span className="font-mono text-slate-400 tabular-nums">
                {fmt(netWorthTry)} / {fmt(nextMilestone.targetTry)}
              </span>
            </div>

            <div className="h-2.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#F59E0B] via-[#FCD535] to-[#0ECB81] transition-all duration-500"
                style={{ width: `${Math.max(4, milestonePct)}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[11px] font-mono text-[#0ECB81] font-bold">
                +{fmt(nextMilestone.rewardTry)} · +{nextMilestone.rewardXp} XP
              </span>
              <button
                type="button"
                disabled={!milestoneReady}
                onClick={() =>
                  claimWealthMilestone(
                    nextMilestone.targetTry,
                    nextMilestone.rewardTry,
                    nextMilestone.rewardXp
                  )
                }
                className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition whitespace-nowrap ${
                  milestoneReady
                    ? 'gold-gradient text-[#0B0E11] cursor-pointer shadow-md hover:brightness-105'
                    : 'bg-white/[0.05] text-slate-500 cursor-not-allowed'
                }`}
              >
                <Rocket className="w-3.5 h-3.5" />
                {milestoneReady ? t('Sandığı Aç', 'Open Vault') : t('Kilitli', 'Locked')}
              </button>
            </div>
          </div>

          {/* Hairline + Hot Momentum Radar (1-Click Instant Buy) */}
          <div className="pt-4 border-t border-white/[0.08] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200 inline-flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-[#0ECB81]" />
                {t('Sıcak Momentum Radarı (Tek Tıkla Al)', 'Hot Momentum Radar (1-Click Buy)')}
              </span>
              <span className="text-[11px] font-mono text-slate-400">10K ₺</span>
            </div>

            <div className="divide-y divide-white/[0.06]">
              {hotMovers.map((inst) => (
                <div key={inst.symbol} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('trade', { symbol: inst.symbol, tradeTab: 'terminal' })}
                    className="flex items-center gap-2 min-w-0 text-left cursor-pointer group"
                  >
                    <span className="font-mono font-extrabold text-xs text-white group-hover:text-[#FCD535] transition">
                      {inst.symbol}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400 tabular-nums truncate">
                      {formatInstrumentPrice(inst.priceTry, inst, state.currency, state.usdTryRate)}
                    </span>
                  </button>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="font-mono text-xs font-bold text-[#0ECB81] tabular-nums">
                      {formatPct(inst.change24h)}
                    </span>
                    <button
                      type="button"
                      disabled={state.cashTry < 10_000}
                      onClick={() => buySpot(inst.symbol, 10_000)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-[#0ECB81] hover:text-[#04140C] disabled:opacity-40 text-[#0ECB81] text-[11px] font-extrabold transition cursor-pointer whitespace-nowrap"
                    >
                      {t('Hızlı Al', 'Quick Buy')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          3. FLAGSHIP RPG & STRATEGY QUICK-LAUNCH STRIP (Boss Raid · Mines · Skills)
          ===================================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          {
            id: 'boss' as GameSubTab,
            icon: Skull,
            accent: '#F472B6',
            title: t('Balina Boss Savaşları', 'Whale Boss Raids'),
            meta: `${defeatedBossCount}/5 ${t('Boss Yenildi', 'Defeated')}`,
            desc: t(
              '5 dev piyasa patronuna karşı 3 enerjili taktik kart savaşı — nakit + kalıcı SP kazan',
              '3-energy tactical card battles vs 5 Wall Street bosses — earn cash & permanent SP'
            ),
            cta: t('Savaşa Gir', 'Enter Raid'),
          },
          {
            id: 'mines' as GameSubTab,
            icon: Grid,
            accent: '#10B981',
            title: t('5×5 Kasa Avı (Mines)', '5×5 Vault Mines'),
            meta: t('Katlanan Çarpan', 'Rising Multiplier'),
            desc: t(
              'Altın kasaları açarak çarpanı büyüt, SEC tuzağına yakalanmadan tek tıkla kârı çek',
              'Open gold vaults to compound your multiplier and cash out before hitting a trap'
            ),
            cta: t('Kasa Aç', 'Play Mines'),
          },
          {
            id: 'skills' as GameSubTab,
            icon: Crown,
            accent: '#A855F7',
            title: t('Yetenek Ağacı & Prestij', 'Skill Tree & Prestige'),
            meta:
              availableSkillPoints > 0
                ? `${availableSkillPoints} SP ${t('Hazır', 'Available')}`
                : `${t('Prestij', 'Prestige')} ${prestigeLevel}`,
            desc: t(
              'ZncFinance geliri, Arena ödemesi ve Boss hasarını 16 kalıcı yetenekle güçlendir',
              'Boost ZncFinance yield, Arena payouts & Boss damage with 16 permanent RPG nodes'
            ),
            cta: availableSkillPoints > 0 ? t('SP Harca', 'Spend SP') : t('Ağacı Aç', 'Open Tree'),
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onNavigate('game', { gameTab: card.id })}
              className="group rounded-2xl border border-white/[0.08] hover:border-white/25 bg-[#0F141E] hover:bg-[#141C2B] p-4 text-left transition flex flex-col justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: `${card.accent}20`,
                      color: card.accent,
                      border: `1px solid ${card.accent}40`,
                    }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display font-extrabold text-sm text-white truncate">
                      {card.title}
                    </div>
                    <div
                      className="text-[11px] font-mono font-bold tabular-nums"
                      style={{ color: card.accent }}
                    >
                      {card.meta}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-300 group-hover:text-[#FCD535] inline-flex items-center gap-0.5 shrink-0 transition">
                  {card.cta}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">{card.desc}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
};
