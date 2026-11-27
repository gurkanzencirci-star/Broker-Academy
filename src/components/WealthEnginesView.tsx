import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bot,
  Coins,
  Crown,
  Flame,
  Rocket,
  Sparkles,
  Timer,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import {
  BILLIONAIRE_RIVALS,
  CASHFLOW_VENTURES,
  FLASH_DEAL_TEMPLATES,
  getVentureIncomePerMin,
  getVentureUpgradeCost,
} from '../data/wealthEngines';
import { GameEngine } from '../hooks/useGameEngine';
import { formatMoney } from '../utils/formatters';

interface WealthEnginesViewProps {
  engine: GameEngine;
}

export const WealthEnginesView: React.FC<WealthEnginesViewProps> = ({ engine }) => {
  const {
    state,
    netWorthTry,
    upgradeVenture,
    collectVentureCash,
    collectAllVentures,
    hireVentureManager,
    claimFlashArbitrageDeal,
  } = engine;
  const { lang, t } = useAppSettings();

  // 1-second heartbeat for live-ticking vault counters & flash arbitrage countdown
  const [nowTs, setNowTs] = useState<number>(() => Date.now());
  const [dealIdx, setDealIdx] = useState<number>(0);
  const [dealSecondsLeft, setDealSecondsLeft] = useState<number>(38);
  const [dealClaimedThisCycle, setDealClaimedThisCycle] = useState<boolean>(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowTs(Date.now());
      setDealSecondsLeft((prev) => {
        if (prev <= 1) {
          setDealIdx((i) => (i + 1) % FLASH_DEAL_TEMPLATES.length);
          setDealClaimedThisCycle(false);
          return 40;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const passiveMult = state.adminConfig?.passiveIncomeMultiplier ?? 1;
  const ownedVentures = state.ownedVentures ?? {};

  // Compute live pending cash in every venture vault
  const ventureStats = useMemo(() => {
    let totalPerMin = 0;
    let totalPending = 0;
    let activeCount = 0;
    let managedCount = 0;

    const rows = CASHFLOW_VENTURES.map((v) => {
      const entry = ownedVentures[v.id];
      const level = entry?.level ?? 0;
      const perMin =
        level > 0 ? Math.round(getVentureIncomePerMin(v.baseIncomePerMinTry, level) * passiveMult) : 0;
      const elapsedMin =
        level > 0 && entry ? Math.min(240, Math.max(0, (nowTs - entry.lastCollectedAt) / 60_000)) : 0;
      const pending = level > 0 ? Math.round(perMin * elapsedMin) : 0;
      const fillPct = level > 0 ? Math.min(100, (elapsedMin / 5) * 100) : 0; // visual 5-min full-bar cycle
      const nextCost = getVentureUpgradeCost(v.baseCostTry, level);

      if (level > 0) {
        activeCount++;
        totalPerMin += perMin;
        totalPending += pending;
        if (entry?.hasManager) managedCount++;
      }

      return {
        def: v,
        level,
        hasManager: entry?.hasManager ?? false,
        perMin,
        pending,
        fillPct,
        nextCost,
        totalCollected: entry?.totalEarnedTry ?? 0,
      };
    });

    return { rows, totalPerMin, totalPending, activeCount, managedCount };
  }, [ownedVentures, nowTs, passiveMult]);

  // Live Flash Arbitrage Deal scaled smoothly to player's wallet
  const activeDealTemplate = FLASH_DEAL_TEMPLATES[dealIdx];
  const activeDealCapital = useMemo(() => {
    const scaled = Math.max(
      activeDealTemplate.investTry,
      Math.min(Math.round(state.cashTry * 0.35), activeDealTemplate.investTry * 6)
    );
    return Math.round(scaled / 5_000) * 5_000;
  }, [activeDealTemplate, state.cashTry]);

  const activeDealProfit = useMemo(() => {
    const midPct = (activeDealTemplate.minProfitPct + activeDealTemplate.maxProfitPct) / 2;
    return Math.round((activeDealCapital * midPct) / 100);
  }, [activeDealTemplate, activeDealCapital]);

  // Live Billionaire Leaderboard Ranking
  const leaderboard = useMemo(() => {
    const entries = [
      ...BILLIONAIRE_RIVALS.map((r) => ({
        id: r.id,
        name: r.name,
        title: lang === 'en' ? r.titleEn : r.titleTr,
        flag: r.country,
        netWorthTry: r.netWorthTry,
        isPlayer: false,
      })),
      {
        id: 'player',
        name: state.playerName,
        title: state.holdingName,
        flag: 'TR',
        netWorthTry,
        isPlayer: true,
      },
    ].sort((a, b) => b.netWorthTry - a.netWorthTry);

    const playerRank = entries.findIndex((e) => e.isPlayer) + 1;
    const nextRival = playerRank > 1 ? entries[playerRank - 2] : null;
    const progressToNext = nextRival
      ? Math.min(100, Math.max(2, (netWorthTry / Math.max(1, nextRival.netWorthTry)) * 100))
      : 100;

    return { entries, playerRank, nextRival, progressToNext };
  }, [lang, state.playerName, state.holdingName, netWorthTry]);

  return (
    <div className="space-y-5 animate-page-enter">
      {/* Executive Illustrated Hero Banner */}
      <section className="relative rounded-2xl overflow-hidden border border-[#FCD535]/35 p-5 sm:p-6 shadow-[0_14px_36px_-12px_rgba(0,0,0,0.75)]">
        <img
          src={APP_IMAGES.wealthBaskets}
          alt="Wealth Engines Vault"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#070A12]/96 via-[#0C1220]/86 to-[#090D16]/75"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#0ECB81]/18 backdrop-blur-md border border-[#0ECB81]/40 text-[#0ECB81] text-[11px] font-extrabold uppercase tracking-wider">
              <Rocket className="w-3.5 h-3.5" />
              {t('ANLIK NAKİT AKIŞI · FLAŞ ARBİTRAJ · MİLYARDER LİGİ', 'LIVE CASHFLOW · FLASH ARBITRAGE · BILLIONAIRE LEAGUE')}
            </div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight drop-shadow-sm">
              {t('Para Kazanma Motorları & Servet Merkezi', 'Wealth Engines & Cashflow Hub')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-200/90 max-w-2xl">
              {t(
                '10 yüksek marjlı girişimden saniye saniye pasif nakit topla, oto-yönetici atayarak tam otomasyona geç, 40 saniyelik flaş arbitraj fırsatlarını yakala ve küresel milyarder listesinde #1’e tırman!',
                'Harvest real-time passive cash from 10 high-margin ventures, hire Auto-Managers for full automation, snipe 40-second flash arbitrage spreads, and climb to #1 on the Billionaire Leaderboard!'
              )}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 shrink-0 font-mono tabular-nums">
            <div className="rounded-xl bg-[#070B13]/85 backdrop-blur-md border border-[#0ECB81]/35 px-3.5 py-2.5">
              <div className="font-sans text-[10px] text-slate-300 flex items-center gap-1">
                <TrendingUp className="w-3 h-3 text-[#0ECB81]" />
                {t('Dakikalık Gelir', 'Income / Min')}
              </div>
              <div className="text-base font-black text-[#0ECB81] mt-0.5">
                +{formatMoney(ventureStats.totalPerMin, state.currency, state.usdTryRate, true)}
              </div>
            </div>
            <div className="rounded-xl bg-[#070B13]/85 backdrop-blur-md border border-[#FCD535]/50 px-3.5 py-2.5">
              <div className="font-sans text-[10px] text-[#FCD535] flex items-center gap-1">
                <Coins className="w-3 h-3 text-[#FCD535]" />
                {t('Toplanabilir Kasa', 'Ready to Claim')}
              </div>
              <div className="text-base font-black text-[#FCD535] mt-0.5">
                +{formatMoney(ventureStats.totalPending, state.currency, state.usdTryRate, true)}
              </div>
            </div>
            <div className="col-span-2 sm:col-span-1 rounded-xl bg-[#070B13]/85 backdrop-blur-md border border-white/15 px-3.5 py-2.5">
              <div className="font-sans text-[10px] text-slate-300 flex items-center gap-1">
                <Trophy className="w-3 h-3 text-[#F5D37A]" />
                {t('Milyarder Sırası', 'Global Rank')}
              </div>
              <div className="text-base font-black text-white mt-0.5">
                #{leaderboard.playerRank} / {leaderboard.entries.length}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Timed Flash Arbitrage Deal Radar (Addictive High-Engagement Loop) */}
      <section className="rounded-2xl bg-[#12161E] border border-[#FCD535]/45 p-4 sm:p-5 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-[#FCD535] text-[#0B0E11] text-[10px] font-black uppercase flex items-center gap-1">
                <Zap className="w-3 h-3" />
                {t('CANLI FLAŞ ARBİTRAJ RADARI', 'LIVE FLASH ARBITRAGE RADAR')}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-[#1A202B] border border-[#2B3445] font-mono text-[11px] font-bold text-[#0ECB81] flex items-center gap-1">
                <Timer className="w-3 h-3" />
                {dealSecondsLeft}s
              </span>
              <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/35 font-mono text-[11px] font-bold text-amber-300 flex items-center gap-1">
                <Flame className="w-3 h-3" />
                {state.comboStreak ?? 1}x {t('Seri Bonusu', 'Combo Streak')}
              </span>
            </div>

            <h2 className="font-display font-extrabold text-lg text-white">
              {lang === 'en' ? activeDealTemplate.titleEn : activeDealTemplate.titleTr}
            </h2>
            <p className="text-xs text-slate-400">
              {lang === 'en' ? activeDealTemplate.categoryEn : activeDealTemplate.categoryTr} ·{' '}
              {t(
                'Süre dolmadan tek tıkla arbitraj kârını kasana geçir ve kombo serini artır.',
                'Capture the spread in one click before the timer expires and boost your combo streak.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="text-right font-mono tabular-nums">
              <div className="text-[10px] font-sans text-slate-400">
                {t('Gerekli Likidite', 'Required Liquidity')}:{' '}
                <strong className="text-white">
                  {formatMoney(activeDealCapital, state.currency, state.usdTryRate, true)}
                </strong>
              </div>
              <div className="text-lg font-black text-[#0ECB81]">
                +{formatMoney(activeDealProfit, state.currency, state.usdTryRate, true)}{' '}
                <span className="text-xs text-slate-400">
                  (+{((activeDealTemplate.minProfitPct + activeDealTemplate.maxProfitPct) / 2).toFixed(1)}%)
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={dealClaimedThisCycle || state.cashTry < activeDealCapital}
              onClick={() => {
                const ok = claimFlashArbitrageDeal(
                  lang === 'en' ? activeDealTemplate.titleEn : activeDealTemplate.titleTr,
                  activeDealCapital,
                  activeDealProfit
                );
                if (ok) setDealClaimedThisCycle(true);
              }}
              className="px-5 py-3 rounded-xl gold-gradient text-[#0B0E11] font-display font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg hover:brightness-105 cursor-pointer disabled:opacity-45"
            >
              <Sparkles className="w-4 h-4" />
              {dealClaimedThisCycle
                ? t('Bu Tur Yakalandı ✓', 'Captured This Cycle ✓')
                : t('ARBİTRAJI YAKALA', 'SNIPE ARBITRAGE')}
            </button>
          </div>
        </div>

        {/* Smooth Countdown Progress Bar */}
        <div className="mt-3.5 h-1.5 rounded-full bg-[#1E2532] overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#0ECB81] to-[#FCD535] transition-all duration-700"
            style={{ width: `${(dealSecondsLeft / 40) * 100}%` }}
          />
        </div>
      </section>

      {/* Main Split: 10 Cashflow Ventures (Left 8) + Billionaire Leaderboard (Right 4) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* 10 Live Cashflow Ventures */}
        <div className="xl:col-span-8 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-extrabold text-lg text-white flex items-center gap-2">
                <Coins className="w-5 h-5 text-[#FCD535]" />
                {t('Nakit Akışı Girişimleri (10 Sektör)', 'Cashflow Ventures (10 Industries)')}
              </h2>
              <p className="text-xs text-slate-400">
                {t(
                  `${ventureStats.activeCount}/10 Aktif · ${ventureStats.managedCount} Oto-Yönetici Devrede`,
                  `${ventureStats.activeCount}/10 Active · ${ventureStats.managedCount} Auto-Managers Running`
                )}
              </p>
            </div>

            <button
              type="button"
              disabled={ventureStats.totalPending <= 0}
              onClick={collectAllVentures}
              className="px-4 py-2.5 rounded-xl bg-[#0ECB81] hover:bg-emerald-400 text-[#0B0E11] font-display font-black text-xs flex items-center gap-2 shadow-md cursor-pointer disabled:opacity-40"
            >
              <TrendingUp className="w-4 h-4" />
              {t('HEPSİNİ TOPLA', 'COLLECT ALL')} · +
              {formatMoney(ventureStats.totalPending, state.currency, state.usdTryRate, true)}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {ventureStats.rows.map((row) => {
              const canUpgrade = state.cashTry >= row.nextCost;
              const canHireMgr = row.level > 0 && !row.hasManager && state.cashTry >= row.def.managerCostTry;

              return (
                <div
                  key={row.def.id}
                  className={`rounded-2xl bg-[#12161E] border p-4 flex flex-col justify-between gap-3 transition-all ${
                    row.level > 0 ? 'border-[#2B3445]' : 'border-[#232A36] opacity-90'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: row.def.accent }}
                          />
                          <h3 className="font-display font-extrabold text-sm text-white">
                            {lang === 'en' ? row.def.nameEn : row.def.nameTr}
                          </h3>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {lang === 'en' ? row.def.sectorEn : row.def.sectorTr}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {row.hasManager && (
                          <span className="px-2 py-0.5 rounded-md bg-[#0ECB81]/15 border border-[#0ECB81]/35 text-[#0ECB81] text-[10px] font-black flex items-center gap-1">
                            <Bot className="w-3 h-3" />
                            AUTO
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-md bg-[#1A202B] font-mono text-[11px] font-black text-[#FCD535]">
                          Lv.{row.level}
                        </span>
                      </div>
                    </div>

                    {/* Live Ticking Cash Vault Bar */}
                    <div className="rounded-xl bg-[#0A0D12] border border-[#232A36] p-2.5 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                        <span className="font-sans text-slate-400">
                          {row.level > 0
                            ? `+${formatMoney(row.perMin, state.currency, state.usdTryRate, true)}/dk`
                            : `+${formatMoney(row.def.baseIncomePerMinTry, state.currency, state.usdTryRate, true)}/dk`}
                        </span>
                        <span className="font-extrabold text-[#0ECB81]">
                          {row.level > 0
                            ? `+${formatMoney(row.pending, state.currency, state.usdTryRate, true)}`
                            : t('Kurulmadı', 'Locked')}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#1A202B] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${row.fillPct}%`,
                            backgroundColor: row.def.accent,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Venture Action Buttons */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={!canUpgrade}
                      onClick={() => upgradeVenture(row.def.id)}
                      className="py-2 px-2.5 rounded-xl gold-gradient text-[#0B0E11] font-extrabold text-[11px] flex items-center justify-center gap-1 cursor-pointer disabled:opacity-40"
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" />
                      {row.level === 0 ? t('Kur', 'Launch') : t('Yükselt', 'Upgrade')} ·{' '}
                      <span className="font-mono">
                        {formatMoney(row.nextCost, state.currency, state.usdTryRate, true)}
                      </span>
                    </button>

                    {row.level > 0 && row.pending > 0 ? (
                      <button
                        type="button"
                        onClick={() => collectVentureCash(row.def.id)}
                        className="py-2 px-2.5 rounded-xl bg-[#0ECB81]/20 hover:bg-[#0ECB81]/30 border border-[#0ECB81]/50 text-[#0ECB81] font-extrabold text-[11px] cursor-pointer"
                      >
                        {t('Kârı Topla', 'Claim Cash')}
                      </button>
                    ) : row.level > 0 && !row.hasManager ? (
                      <button
                        type="button"
                        disabled={!canHireMgr}
                        onClick={() => hireVentureManager(row.def.id)}
                        className="py-2 px-2.5 rounded-xl bg-[#1A202B] hover:bg-[#232B3A] border border-sky-400/40 text-sky-300 font-bold text-[11px] flex items-center justify-center gap-1 cursor-pointer disabled:opacity-40"
                      >
                        <Bot className="w-3.5 h-3.5" />
                        {t('Oto-Yönetici', 'Auto-Mgr')} ·{' '}
                        {formatMoney(row.def.managerCostTry, state.currency, state.usdTryRate, true)}
                      </button>
                    ) : (
                      <div className="py-2 px-2.5 rounded-xl bg-[#0E1219] border border-[#232A36] text-[10px] font-mono text-slate-400 flex items-center justify-center">
                        {row.hasManager
                          ? t('Oto-Tahsilat Aktif', 'Auto-Collecting')
                          : t('Önce Girişimi Kur', 'Launch First')}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 4 Cols: Live Global Billionaire Leaderboard */}
        <div className="xl:col-span-4 rounded-2xl bg-[#12161E] border border-[#232A36] p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-[#FCD535]" />
              <h3 className="font-display font-extrabold text-base text-white">
                {t('Küresel Milyarder Ligi', 'Global Billionaire League')}
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-[#FCD535]/15 text-[#FCD535] font-mono text-xs font-black">
              #{leaderboard.playerRank}
            </span>
          </div>

          {/* Next Rival Overtake Meter */}
          {leaderboard.nextRival ? (
            <div className="rounded-xl bg-[#0A0D12] border border-[#FCD535]/35 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">{t('Sonraki Hedef:', 'Next Rival:')}</span>
                <span className="font-bold text-white">{leaderboard.nextRival.name}</span>
              </div>
              <div className="h-2 rounded-full bg-[#1A202B] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#0ECB81] to-[#FCD535] transition-all duration-500"
                  style={{ width: `${leaderboard.progressToNext}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                <span className="text-[#0ECB81]">{leaderboard.progressToNext.toFixed(1)}%</span>
                <span className="text-slate-400">
                  {t('Kalan', 'Gap')}:{' '}
                  {formatMoney(
                    Math.max(0, leaderboard.nextRival.netWorthTry - netWorthTry),
                    state.currency,
                    state.usdTryRate,
                    true
                  )}
                </span>
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-[#0ECB81]/15 border border-[#0ECB81]/40 p-3 text-center text-xs font-extrabold text-[#0ECB81] flex items-center justify-center gap-2">
              <Trophy className="w-4 h-4" />
              {t('DÜNYANIN #1 NUMARALI MİLYARDERİ SENSİN!', 'YOU ARE THE #1 BILLIONAIRE IN THE WORLD!')}
            </div>
          )}

          {/* Full Ranking List */}
          <div className="space-y-1.5">
            {leaderboard.entries.map((item, idx) => (
              <div
                key={item.id}
                className={`rounded-xl px-3 py-2 flex items-center justify-between gap-2 border ${
                  item.isPlayer
                    ? 'bg-[#FCD535]/12 border-[#FCD535]/60'
                    : 'bg-[#0E1219] border-[#232A36]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-6 h-6 rounded-lg font-mono text-xs font-black flex items-center justify-center shrink-0 ${
                      idx === 0
                        ? 'bg-[#FCD535] text-[#0B0E11]'
                        : idx === 1
                        ? 'bg-slate-300 text-[#0B0E11]'
                        : idx === 2
                        ? 'bg-amber-700 text-white'
                        : 'bg-[#1A202B] text-slate-400'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className={`text-xs font-extrabold truncate ${item.isPlayer ? 'text-[#FCD535]' : 'text-white'}`}>
                      {item.name} {item.isPlayer && t('(Sen)', '(You)')}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">{item.title}</div>
                  </div>
                </div>

                <div className="font-mono text-xs font-bold text-[#0ECB81] tabular-nums shrink-0">
                  {formatMoney(item.netWorthTry, state.currency, state.usdTryRate, true)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
