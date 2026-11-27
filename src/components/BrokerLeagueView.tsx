import React, { useMemo } from 'react';
import { Award, CheckCircle2, Crown, Medal, Shield, Trophy } from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { formatMoney } from '../utils/formatters';

interface BrokerLeagueViewProps {
  engine: GameEngine;
}

interface LeagueDivision {
  id: string;
  nameTr: string;
  nameEn: string;
  minNetWorthTry: number;
  rewardTry: number;
  rewardXp: number;
  accent: string;
}

const LEAGUE_DIVISIONS: LeagueDivision[] = [
  {
    id: 'div_bronze',
    nameTr: 'Bronz Masa',
    nameEn: 'Bronze Desk',
    minNetWorthTry: 500_000,
    rewardTry: 50_000,
    rewardXp: 100,
    accent: '#CD7F32',
  },
  {
    id: 'div_silver',
    nameTr: 'Gümüş Fon',
    nameEn: 'Silver Fund',
    minNetWorthTry: 1_500_000,
    rewardTry: 150_000,
    rewardXp: 250,
    accent: '#94A3B8',
  },
  {
    id: 'div_gold',
    nameTr: 'Altın Broker',
    nameEn: 'Gold Broker',
    minNetWorthTry: 5_000_000,
    rewardTry: 400_000,
    rewardXp: 500,
    accent: '#F59E0B',
  },
  {
    id: 'div_diamond',
    nameTr: 'Elmas Kurumsal',
    nameEn: 'Diamond Institutional',
    minNetWorthTry: 20_000_000,
    rewardTry: 1_250_000,
    rewardXp: 1_100,
    accent: '#38BDF8',
  },
  {
    id: 'div_legend',
    nameTr: 'Wall Street Efsanesi',
    nameEn: 'Wall Street Legend',
    minNetWorthTry: 100_000_000,
    rewardTry: 5_000_000,
    rewardXp: 2_500,
    accent: '#FCD535',
  },
];

interface RivalEntry {
  id: string;
  name: string;
  holding: string;
  ticker?: string;
  baseNetWorthTry: number;
  winRatePct: number;
  duelWins: number;
  betaSymbol: string;
}

const RIVAL_BROKERS: RivalEntry[] = [
  { id: 'r1', name: 'Kerem Alkan', holding: 'Boğaziçi Sermaye', ticker: 'BGSY', baseNetWorthTry: 142_000_000, winRatePct: 74, duelWins: 48, betaSymbol: 'BTC' },
  { id: 'r2', name: 'Defne Arslan', holding: 'Marmara Quant Fon', ticker: 'MRMQ', baseNetWorthTry: 88_500_000, winRatePct: 71, duelWins: 39, betaSymbol: 'NVDA' },
  { id: 'r3', name: 'Mertcan Demir', holding: 'Anadolu Girişim A.Ş.', ticker: 'ANDG', baseNetWorthTry: 52_000_000, winRatePct: 68, duelWins: 31, betaSymbol: 'THYAO' },
  { id: 'r4', name: 'Zeynep Karaca', holding: 'Ege Varlık Yönetimi', ticker: 'EGEV', baseNetWorthTry: 28_400_000, winRatePct: 66, duelWins: 27, betaSymbol: 'GAUTRY' },
  { id: 'r5', name: 'Emirhan Yılmaz', holding: 'Kuzey Kapital', baseNetWorthTry: 14_200_000, winRatePct: 64, duelWins: 22, betaSymbol: 'ETH' },
  { id: 'r6', name: 'Selin Özkan', holding: 'Pera Yatırım', baseNetWorthTry: 7_800_000, winRatePct: 62, duelWins: 18, betaSymbol: 'ASELS' },
  { id: 'r7', name: 'Burak Şahin', holding: 'Levent Portföy', baseNetWorthTry: 4_100_000, winRatePct: 59, duelWins: 14, betaSymbol: 'SOL' },
  { id: 'r8', name: 'İrem Çelik', holding: 'Kadıköy Makro', baseNetWorthTry: 2_350_000, winRatePct: 57, duelWins: 11, betaSymbol: 'SP500' },
  { id: 'r9', name: 'Oğuzhan Kaya', holding: 'Galata Menkul', baseNetWorthTry: 1_280_000, winRatePct: 54, duelWins: 8, betaSymbol: 'BIST100' },
  { id: 'r10', name: 'Ece Aydın', holding: 'Nişantaşı Trade', baseNetWorthTry: 890_000, winRatePct: 52, duelWins: 5, betaSymbol: 'XAUUSD' },
  { id: 'r11', name: 'Caner Polat', holding: 'Anatolia Desk', baseNetWorthTry: 640_000, winRatePct: 49, duelWins: 3, betaSymbol: 'DOGE' },
  { id: 'r12', name: 'Melis Yıldız', holding: 'Çankaya Fon', baseNetWorthTry: 490_000, winRatePct: 46, duelWins: 1, betaSymbol: 'GARAN' },
];

export const BrokerLeagueView: React.FC<BrokerLeagueViewProps> = ({ engine }) => {
  const { t } = useAppSettings();
  const { state, marketMap, netWorthTry, claimLeagueTierReward } = engine;

  const currentDivision = useMemo(() => {
    let best = LEAGUE_DIVISIONS[0];
    for (const div of LEAGUE_DIVISIONS) {
      if (netWorthTry >= div.minNetWorthTry) best = div;
    }
    return best;
  }, [netWorthTry]);

  const nextDivision = useMemo(() => {
    const idx = LEAGUE_DIVISIONS.findIndex((d) => d.id === currentDivision.id);
    return LEAGUE_DIVISIONS[idx + 1] ?? null;
  }, [currentDivision]);

  const playerWinRate = useMemo(() => {
    const closed = state.trades.filter((tr) => tr.realizedPnlTry !== 0);
    if (closed.length === 0) return 55;
    const wins = closed.filter((tr) => tr.realizedPnlTry > 0).length;
    return Math.round((wins / closed.length) * 100);
  }, [state.trades]);

  const leaderboard = useMemo(() => {
    const rows = RIVAL_BROKERS.map((r) => {
      const m = marketMap[r.betaSymbol];
      const liveDelta = m ? m.change24h / 100 : 0;
      const liveWorth = Math.round(r.baseNetWorthTry * (1 + liveDelta * 0.65));
      return {
        id: r.id,
        name: r.name,
        holding: r.holding,
        ticker: r.ticker,
        netWorthTry: liveWorth,
        winRatePct: r.winRatePct,
        duelWins: r.duelWins,
        isPlayer: false,
      };
    });

    rows.push({
      id: 'player_me',
      name: state.playerName,
      holding: state.holdingName,
      ticker: state.ipo?.status === 'listed' ? state.ipo.ticker : undefined,
      netWorthTry,
      winRatePct: playerWinRate,
      duelWins: state.arenaWins,
      isPlayer: true,
    });

    return rows.sort((a, b) => b.netWorthTry - a.netWorthTry);
  }, [
    marketMap,
    state.playerName,
    state.holdingName,
    state.ipo,
    netWorthTry,
    playerWinRate,
    state.arenaWins,
  ]);

  const playerRank = leaderboard.findIndex((r) => r.isPlayer) + 1;
  const topPercentile = Math.max(1, Math.round((playerRank / leaderboard.length) * 100));

  const nextProgressPct = nextDivision
    ? Math.min(
        100,
        Math.max(
          4,
          Math.round(
            ((netWorthTry - currentDivision.minNetWorthTry) /
              Math.max(1, nextDivision.minNetWorthTry - currentDivision.minNetWorthTry)) *
              100
          )
        )
      )
    : 100;

  return (
    <div className="space-y-4">
      {/* Championship Trophy Hall Visual Hero Banner */}
      <div className="media-hero-dark relative rounded-2xl overflow-hidden border border-[#2B3139] min-h-[180px] flex flex-col justify-end p-5">
        <img
          src={APP_IMAGES.leagueTrophy}
          alt="Broker Ligi Şampiyonlar Salonu"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/80 to-[#0B0E11]/45" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 flex-1">
            <div className="text-xs font-bold tracking-wide text-[#FCD535]">
              {t('SEZONLUK REKABETÇİ BROKER LİGİ · CANLI SIRALAMA', 'SEASONAL COMPETITIVE BROKER LEAGUE · LIVE RANKING')}
            </div>
            <h3 className="font-display font-extrabold text-xl sm:text-2xl text-white flex items-center gap-2">
              <Trophy className="w-6 h-6 shrink-0" style={{ color: currentDivision.accent }} />
              <span>{t(currentDivision.nameTr, currentDivision.nameEn)}</span>
            </h3>
            <p className="text-xs text-slate-200/90">
              {nextDivision
                ? t(
                    `Bir sonraki lig (${nextDivision.nameTr}) için gereken net servet: ${formatMoney(
                      nextDivision.minNetWorthTry,
                      state.currency,
                      state.usdTryRate,
                      true
                    )}`,
                    `Net worth required for ${nextDivision.nameEn}: ${formatMoney(
                      nextDivision.minNetWorthTry,
                      state.currency,
                      state.usdTryRate,
                      true
                    )}`
                  )
                : t(
                    'En üst ligdesin! Wall Street Efsanesi olarak zirveyi koru.',
                    'You reached the apex division! Defend the Wall Street Legend crown.'
                  )}
            </p>
            {/* Visual Division Progression Bar */}
            <div className="max-w-md pt-1 space-y-1">
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-300">
                <span>{t(currentDivision.nameTr, currentDivision.nameEn)}</span>
                <span className="text-[#FCD535] font-bold">%{nextProgressPct}</span>
                <span>{nextDivision ? t(nextDivision.nameTr, nextDivision.nameEn) : 'MAX'}</span>
              </div>
              <div className="h-2 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FCD535] to-[#0ECB81]"
                  style={{ width: `${nextProgressPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 font-mono tabular-nums shrink-0">
            <div className="px-3.5 py-2.5 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-sm">
              <div className="font-sans text-[10px] text-slate-300">
                {t('Canlı Sıran', 'Live Rank')}
              </div>
              <div className="text-base font-extrabold text-[#FCD535]">
                #{playerRank} / {leaderboard.length}
              </div>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-sm">
              <div className="font-sans text-[10px] text-slate-300">
                {t('Yüzdelik', 'Percentile')}
              </div>
              <div className="text-base font-extrabold text-[#0ECB81]">
                Top %{topPercentile}
              </div>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-sm">
              <div className="font-sans text-[10px] text-slate-300">
                {t('Net Servetin', 'Your Net Worth')}
              </div>
              <div className="text-base font-extrabold text-white">
                {formatMoney(netWorthTry, state.currency, state.usdTryRate, true)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Division Promotion Rewards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {LEAGUE_DIVISIONS.map((div) => {
          const unlocked = netWorthTry >= div.minNetWorthTry;
          const claimed = state.claimedLeagueTiers.includes(div.id);
          return (
            <div
              key={div.id}
              className="bg-white dark:bg-[#181A20] border border-slate-200 dark:border-[#2B3139] rounded-2xl p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Shield className="w-5 h-5" style={{ color: div.accent }} />
                  <span className="text-[11px] font-mono text-slate-500 dark:text-[#848E9C] tabular-nums">
                    {formatMoney(div.minNetWorthTry, state.currency, state.usdTryRate, true)}+
                  </span>
                </div>
                <div className="font-display font-bold text-sm text-slate-900 dark:text-[#EAECEF]">
                  {t(div.nameTr, div.nameEn)}
                </div>
                <div className="text-xs font-mono text-emerald-600 dark:text-[#0ECB81] font-bold tabular-nums">
                  +{formatMoney(div.rewardTry, state.currency, state.usdTryRate, true)} · +{div.rewardXp} XP
                </div>
              </div>

              {claimed ? (
                <div className="py-2 rounded-lg bg-slate-50 dark:bg-[#0B0E11] text-center text-xs font-semibold text-emerald-600 dark:text-[#0ECB81] flex items-center justify-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {t('Ödül Alındı', 'Claimed')}
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!unlocked}
                  onClick={() =>
                    claimLeagueTierReward(
                      div.id,
                      div.rewardTry,
                      div.rewardXp,
                      t(div.nameTr, div.nameEn)
                    )
                  }
                  className={`w-full py-2 rounded-lg text-xs font-bold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    unlocked
                      ? 'gold-gradient text-[#0B0E11]'
                      : 'bg-slate-100 dark:bg-[#0B0E11] text-slate-500 dark:text-[#848E9C]'
                  }`}
                >
                  {unlocked ? t('Terfi Ödülünü Al', 'Claim Reward') : t('Kilitli', 'Locked')}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Live Ranked Leaderboard Table */}
      <div className="bg-white dark:bg-[#181A20] border border-slate-200 dark:border-[#2B3139] rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 dark:border-[#2B3139] flex items-center justify-between">
          <div className="font-display font-bold text-sm text-slate-900 dark:text-[#EAECEF] flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" />
            {t('Canlı Liderlik Tablosu (Piyasa Hareketleriyle Anlık Güncellenir)', 'Live Leaderboard (Updated with Market Moves)')}
          </div>
          <span className="text-xs text-slate-500 dark:text-[#848E9C]">
            {t('Gün', 'Day')} {state.day}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-[#0B0E11] text-slate-500 dark:text-[#848E9C] border-b border-slate-200 dark:border-[#2B3139]">
              <tr>
                <th className="py-2.5 px-4 font-semibold">#</th>
                <th className="py-2.5 px-4 font-semibold">{t('Broker & Holding', 'Broker & Holding')}</th>
                <th className="py-2.5 px-4 font-semibold text-right">{t('Kazanma %', 'Win Rate')}</th>
                <th className="py-2.5 px-4 font-semibold text-right">{t('Düello', 'Duels')}</th>
                <th className="py-2.5 px-4 font-semibold text-right">{t('Toplam Servet', 'Net Worth')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#2B3139] font-mono tabular-nums">
              {leaderboard.map((row, idx) => {
                const rank = idx + 1;
                return (
                  <tr
                    key={row.id}
                    className={
                      row.isPlayer
                        ? 'bg-amber-50/80 dark:bg-amber-500/15 font-bold'
                        : 'hover:bg-slate-50 dark:hover:bg-[#1E2329]'
                    }
                  >
                    <td className="py-3 px-4">
                      {rank === 1 ? (
                        <Crown className="w-4 h-4 text-amber-500" />
                      ) : rank <= 3 ? (
                        <Medal className="w-4 h-4 text-sky-500" />
                      ) : (
                        <span className="text-slate-500 dark:text-[#848E9C]">#{rank}</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-sans">
                      <div className="font-bold text-slate-900 dark:text-[#EAECEF] flex items-center gap-1.5">
                        <span>{row.name}</span>
                        {row.isPlayer && (
                          <span className="text-[11px] font-bold text-amber-600 dark:text-[#FCD535]">
                            ({t('Sen', 'You')})
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-[#848E9C]">
                        {row.holding}
                        {row.ticker ? ` · BIST:${row.ticker}` : ''}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right text-emerald-600 dark:text-[#0ECB81]">
                      %{row.winRatePct}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-700 dark:text-[#EAECEF]">
                      {row.duelWins}G
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900 dark:text-[#EAECEF]">
                      {formatMoney(row.netWorthTry, state.currency, state.usdTryRate, true)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
