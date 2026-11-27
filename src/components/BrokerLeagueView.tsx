import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Crown,
  Medal,
  RefreshCw,
  Shield,
  Trophy,
  Users,
} from 'lucide-react';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { useAuth } from '../contexts/AuthContext';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { db } from '../firebase';
import { GameEngine } from '../hooks/useGameEngine';
import { formatMoney } from '../utils/formatters';

interface LivePublicPlayer {
  uid: string;
  displayName: string;
  username: string;
  holdingName: string;
  favoriteMarket?: string;
  avatarColor?: string;
  photoURL?: string;
  rankTitle?: string;
  level: number;
}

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
  const { t, maskMoney } = useAppSettings();
  const { user } = useAuth();
  const { state, marketMap, netWorthTry, claimLeagueTierReward } = engine;

  const [boardTab, setBoardTab] = useState<'seasonal' | 'live_players'>('seasonal');
  const [livePlayers, setLivePlayers] = useState<LivePublicPlayer[]>([]);
  const [loadingPlayers, setLoadingPlayers] = useState(false);

  const loadLivePlayers = useCallback(async () => {
    setLoadingPlayers(true);
    try {
      const q = query(
        collection(db, 'publicProfiles'),
        where('visibility', '==', 'public'),
        limit(40)
      );
      const snap = await getDocs(q);
      const list: LivePublicPlayer[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data();
        list.push({
          uid: String(d.uid || docSnap.id),
          displayName: String(d.displayName || 'Broker'),
          username: String(d.username || 'trader'),
          holdingName: String(d.holdingName || 'Holding'),
          favoriteMarket: typeof d.favoriteMarket === 'string' ? d.favoriteMarket : undefined,
          avatarColor: typeof d.avatarColor === 'string' ? d.avatarColor : '#D97706',
          photoURL: typeof d.photoURL === 'string' ? d.photoURL : undefined,
          rankTitle: typeof d.rankTitle === 'string' ? d.rankTitle : 'Broker',
          level: Number.isFinite(Number(d.level)) ? Number(d.level) : 1,
        });
      });
      list.sort((a, b) => b.level - a.level);
      setLivePlayers(list);
    } catch {
      // Keep existing list silently if offline or unauthenticated
    } finally {
      setLoadingPlayers(false);
    }
  }, []);

  useEffect(() => {
    void loadLivePlayers();
  }, [loadLivePlayers]);

  const weeklyCountdown = useMemo(() => {
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0=Sun
    const daysLeft = dayOfWeek === 0 ? 0 : 7 - dayOfWeek;
    const hoursLeft = Math.max(0, 23 - now.getHours());
    return `${daysLeft}g ${hoursLeft}s`;
  }, []);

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
                {maskMoney(formatMoney(netWorthTry, state.currency, state.usdTryRate, true))}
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

      {/* Live Ranked Leaderboard Table + Real Registered Players Tab */}
      <div className="bg-white dark:bg-[#181A20] border border-slate-200 dark:border-[#2B3139] rounded-2xl overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-100 dark:border-[#2B3139] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setBoardTab('seasonal')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors ${
                boardTab === 'seasonal'
                  ? 'gold-gradient text-[#07090D]'
                  : 'bg-[#0F141E] text-slate-300 border border-white/10 hover:text-white'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>{t('Sezonluk Broker Ligi', 'Seasonal Broker League')}</span>
            </button>

            <button
              type="button"
              onClick={() => setBoardTab('live_players')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors ${
                boardTab === 'live_players'
                  ? 'bg-[#0ECB81] text-[#07140E]'
                  : 'bg-[#0F141E] text-slate-300 border border-white/10 hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>
                {t('Canlı Üyeler Turnuvası', 'Live Players Championship')} ({livePlayers.length})
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0F141E] border border-white/10 font-mono text-[#FCD535]">
              <Clock className="w-3.5 h-3.5" />
              {t('Haftalık Sıfırlama:', 'Weekly Reset:')} {weeklyCountdown}
            </span>
            {boardTab === 'live_players' && (
              <button
                type="button"
                onClick={() => void loadLivePlayers()}
                disabled={loadingPlayers}
                className="p-1.5 rounded-lg bg-[#0F141E] hover:bg-[#192235] border border-white/10 text-slate-200 cursor-pointer disabled:opacity-50"
                title={t('Listeyi Yenile', 'Refresh Leaderboard')}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingPlayers ? 'animate-spin' : ''}`} />
              </button>
            )}
          </div>
        </div>

        {boardTab === 'seasonal' ? (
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
                        {row.isPlayer
                          ? maskMoney(formatMoney(row.netWorthTry, state.currency, state.usdTryRate, true))
                          : formatMoney(row.netWorthTry, state.currency, state.usdTryRate, true)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            {livePlayers.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <Users className="w-8 h-8 text-[#FCD535] mx-auto opacity-80" />
                <div className="font-display font-bold text-sm text-white">
                  {loadingPlayers
                    ? t('Canlı oyuncular yükleniyor...', 'Loading live players...')
                    : t('Henüz herkese açık kayıtlı üye görünmüyor', 'No public registered players yet')}
                </div>
                <p className="text-xs text-[#9AA5B6] max-w-md mx-auto">
                  {t(
                    'Google ile giriş yapıp profilini kaydettiğinde canlı haftalık turnuva tablosunda yerini alırsın.',
                    'Sign in with Google and save your profile to appear on the live weekly championship leaderboard.'
                  )}
                </p>
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-[#0B0E11] text-slate-500 dark:text-[#848E9C] border-b border-slate-200 dark:border-[#2B3139]">
                  <tr>
                    <th className="py-2.5 px-4 font-semibold">#</th>
                    <th className="py-2.5 px-4 font-semibold">{t('Üye & Holding', 'Member & Holding')}</th>
                    <th className="py-2.5 px-4 font-semibold">{t('Uzmanlık', 'Market')}</th>
                    <th className="py-2.5 px-4 font-semibold text-right">{t('Ünvan', 'Rank')}</th>
                    <th className="py-2.5 px-4 font-semibold text-right">{t('Seviye', 'Level')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#2B3139]">
                  {livePlayers.map((p, idx) => {
                    const rank = idx + 1;
                    const isMe = Boolean(user && user.uid === p.uid);
                    return (
                      <tr
                        key={p.uid}
                        className={
                          isMe
                            ? 'bg-emerald-500/15 font-bold'
                            : 'hover:bg-slate-50 dark:hover:bg-[#1E2329]'
                        }
                      >
                        <td className="py-3 px-4 font-mono">
                          {rank === 1 ? (
                            <Crown className="w-4 h-4 text-amber-400" />
                          ) : rank <= 3 ? (
                            <Medal className="w-4 h-4 text-sky-400" />
                          ) : (
                            <span className="text-[#9AA5B6]">#{rank}</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            {p.photoURL ? (
                              <img
                                src={p.photoURL}
                                alt={p.displayName}
                                referrerPolicy="no-referrer"
                                className="w-8 h-8 rounded-lg object-cover border border-white/15 shrink-0"
                              />
                            ) : (
                              <div
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-xs shrink-0"
                                style={{ backgroundColor: p.avatarColor || '#D97706' }}
                              >
                                {p.displayName.slice(0, 2).toUpperCase()}
                              </div>
                            )}
                            <div>
                              <div className="font-bold text-white flex items-center gap-1.5">
                                <span>{p.displayName}</span>
                                {isMe && (
                                  <span className="text-[11px] text-[#0ECB81]">({t('Sen', 'You')})</span>
                                )}
                              </div>
                              <div className="text-[11px] text-[#9AA5B6]">
                                @{p.username} · {p.holdingName}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-300">
                          {p.favoriteMarket || 'Kripto'}
                        </td>
                        <td className="py-3 px-4 text-right text-[#FCD535] font-semibold">
                          {p.rankTitle || 'Broker'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-extrabold text-white">
                          Lv.{p.level}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
