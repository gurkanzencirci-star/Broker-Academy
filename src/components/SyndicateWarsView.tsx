import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Coins,
  Crown,
  Flame,
  Gem,
  ShieldCheck,
  Sparkles,
  Swords,
  Timer,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { LUXURY_ITEMS } from '../data/tycoon';
import { GameEngine } from '../hooks/useGameEngine';
import { formatMoney } from '../utils/formatters';
import { emitGameJuice, playArcadeChord } from '../utils/gameJuice';

interface SyndicateWarsViewProps {
  engine: GameEngine;
}

interface SyndicateDef {
  id: string;
  name: string;
  mottoTr: string;
  mottoEn: string;
  perkTr: string;
  perkEn: string;
  membersCount: number;
  basePowerBn: number;
  accent: string;
  image: string;
}

const SYNDICATES: SyndicateDef[] = [
  {
    id: 'bosphorus_whales',
    name: 'Bosphorus Whales',
    mottoTr: 'Boğaz’ın Milyarder Balina Konseyi',
    mottoEn: 'Istanbul Billionaire Whale Council',
    perkTr: '+%15 BIST & ZncFinance Operasyon Bonusu',
    perkEn: '+15% BIST & ZncFinance Raid Bonus',
    membersCount: 48,
    basePowerBn: 42.8,
    accent: '#FCD535',
    image: APP_IMAGES.zncHqSkyline,
  },
  {
    id: 'wallstreet_apex',
    name: 'Wall Street Apex',
    mottoTr: 'Küresel Kaldıraç & Opsiyon Avcıları',
    mottoEn: 'Global Leverage & Options Predators',
    perkTr: '+%18 Short Squeeze Saldırı Çarpanı',
    perkEn: '+18% Short Squeeze Attack Multiplier',
    membersCount: 54,
    basePowerBn: 46.2,
    accent: '#38BDF8',
    image: APP_IMAGES.propFundDesk,
  },
  {
    id: 'zurich_bullion',
    name: 'Zurich Bullion Guild',
    mottoTr: 'İsviçre Altın & Özel Bankacılık Loncası',
    mottoEn: 'Swiss Bullion & Private Banking Guild',
    perkTr: '+%20 Kasa Koruması & İstikrarlı Temettü',
    perkEn: '+20% Vault Shield & Steady Dividends',
    membersCount: 39,
    basePowerBn: 38.5,
    accent: '#0ECB81',
    image: APP_IMAGES.bankVault,
  },
  {
    id: 'tokyo_ronin',
    name: 'Tokyo HFT Ronin',
    mottoTr: 'Milisaniyelik Kripto & Algo Samurayları',
    mottoEn: 'Millisecond Crypto & Algo Samurais',
    perkTr: '+%22 HFT & Kripto Arbitraj Hızı',
    perkEn: '+22% HFT & Crypto Arbitrage Speed',
    membersCount: 44,
    basePowerBn: 41.1,
    accent: '#C084FC',
    image: APP_IMAGES.miningDatacenter,
  },
];

interface SyndicateOperation {
  id: string;
  titleTr: string;
  titleEn: string;
  descTr: string;
  descEn: string;
  stakeTry: number;
  winChancePct: number;
  payoutMult: number;
  xpReward: number;
  image: string;
}

const SYNDICATE_OPS: SyndicateOperation[] = [
  {
    id: 'op_short_squeeze',
    titleTr: 'Koordineli Short Squeeze Operasyonu',
    titleEn: 'Coordinated Short Squeeze Op',
    descTr: 'Sendika fonlarıyla açığa satışçıları sıkıştır ve likidasyon havuzunu paylaş.',
    descEn: 'Pool syndicate liquidity to squeeze shorts and share the liquidation pool.',
    stakeTry: 80_000,
    winChancePct: 74,
    payoutMult: 2.35,
    xpReward: 160,
    image: APP_IMAGES.duelArena,
  },
  {
    id: 'op_darkpool_arb',
    titleTr: 'Dark Pool Kurumsal Blok Arbitrajı',
    titleEn: 'Dark Pool Institutional Block Arb',
    descTr: 'Borsa dışı dev blok emri Londra ve İstanbul arasında anlık arbitrajla kapat.',
    descEn: 'Capture OTC block spread instantaneously between London and Istanbul.',
    stakeTry: 240_000,
    winChancePct: 68,
    payoutMult: 2.75,
    xpReward: 340,
    image: APP_IMAGES.signalsBanner,
  },
  {
    id: 'op_sovereign_tender',
    titleTr: 'Küresel Altyapı Konsorsiyum İhalesi',
    titleEn: 'Global Infrastructure Syndicate Tender',
    descTr: 'Sendika liderleriyle ortak dev enerji ve liman ihalesine girip payını al.',
    descEn: 'Bid alongside syndicate whales on a mega energy & port consortium.',
    stakeTry: 650_000,
    winChancePct: 62,
    payoutMult: 3.25,
    xpReward: 720,
    image: APP_IMAGES.empireCity3d,
  },
];

const TOURNAMENT_CHESTS = [
  { id: 'chest_bronze', rankMax: 10, nameTr: 'Bronz Balina Sandığı', nameEn: 'Bronze Whale Chest', rewardTry: 120_000, xp: 140, color: '#CD7F32' },
  { id: 'chest_silver', rankMax: 7, nameTr: 'Gümüş Fon Sandığı', nameEn: 'Silver Fund Chest', rewardTry: 320_000, xp: 260, color: '#94A3B8' },
  { id: 'chest_gold', rankMax: 5, nameTr: 'Altın Konsey Sandığı', nameEn: 'Gold Council Chest', rewardTry: 850_000, xp: 480, color: '#FCD535' },
  { id: 'chest_diamond', rankMax: 3, nameTr: 'Elmas İmparator Sandığı', nameEn: 'Diamond Emperor Chest', rewardTry: 2_400_000, xp: 950, color: '#38BDF8' },
  { id: 'chest_legend', rankMax: 1, nameTr: 'Efsanevi #1 Şampiyonluk Kupası', nameEn: 'Legendary #1 Champion Cup', rewardTry: 7_500_000, xp: 2200, color: '#C084FC' },
];

export const SyndicateWarsView: React.FC<SyndicateWarsViewProps> = ({ engine }) => {
  const { state, netWorthTry, settleArenaMiniGame } = engine;
  const { t } = useAppSettings();

  const [tab, setTab] = useState<'syndicate' | 'tournament' | 'showroom'>('syndicate');
  const [joinedSyndicateId, setJoinedSyndicateId] = useState<string>('bosphorus_whales');
  const [opCooldownId, setOpCooldownId] = useState<string | null>(null);
  const [claimedChests, setClaimedChests] = useState<string[]>([]);
  const [countdownSec, setCountdownSec] = useState<number>(4 * 86400 + 11 * 3600 + 42 * 60 + 18);

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdownSec((s) => (s > 1 ? s - 1 : 4 * 86400));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const formatCountdown = (sec: number) => {
    const d = Math.floor(sec / 86400);
    const h = Math.floor((sec % 86400) / 3600);
    const m = Math.floor((sec % 3600) / 60);
    return `${d}g ${h}s ${m}dk`;
  };

  const joinedSyndicate =
    SYNDICATES.find((s) => s.id === joinedSyndicateId) ?? SYNDICATES[0];

  const handleLaunchOp = (op: SyndicateOperation) => {
    if (opCooldownId || state.cashTry < op.stakeTry) return;
    setOpCooldownId(op.id);
    const won = Math.random() * 100 <= op.winChancePct;
    const payout = won ? Math.round(op.stakeTry * op.payoutMult) : 0;

    settleArenaMiniGame(
      `Sendika · ${op.titleTr}`,
      op.stakeTry,
      payout,
      won ? op.xpReward : 35,
      won
    );

    if (won) {
      playArcadeChord('victory');
      emitGameJuice(
        `+${formatMoney(payout - op.stakeTry, state.currency, state.usdTryRate, true)}`,
        'levelup',
        {
          sublabel: `${joinedSyndicate.name} · ${t('Operasyon Başarılı!', 'Operation Succeeded!')}`,
          confetti: true,
          playSynth: false,
        }
      );
    } else {
      playArcadeChord('loss');
      emitGameJuice(
        `-${formatMoney(op.stakeTry, state.currency, state.usdTryRate, true)}`,
        'loss',
        {
          sublabel: t('Rakip sendika karşı hamle yaptı!', 'Rival syndicate countered!'),
          playSynth: false,
        }
      );
    }

    window.setTimeout(() => setOpCooldownId(null), 1800);
  };

  const leaderboard = useMemo(() => {
    const rivals = [
      { id: 'r1', name: 'Satoshi_Vance', syndicate: 'Wall Street Apex', netWorthTry: 180_000_000, streak: 14 },
      { id: 'r2', name: 'Aylin_Capital', syndicate: 'Bosphorus Whales', netWorthTry: 75_000_000, streak: 11 },
      { id: 'r3', name: 'Kenji_HFT', syndicate: 'Tokyo HFT Ronin', netWorthTry: 32_000_000, streak: 9 },
      { id: 'r4', name: 'Zurich_Baron', syndicate: 'Zurich Bullion Guild', netWorthTry: 14_500_000, streak: 8 },
      { id: 'r5', name: 'Emir_Quant', syndicate: 'Bosphorus Whales', netWorthTry: 6_200_000, streak: 6 },
      { id: 'r6', name: 'Elena_Macro', syndicate: 'Wall Street Apex', netWorthTry: 2_800_000, streak: 5 },
      { id: 'r7', name: 'Kaan_Derivatives', syndicate: 'Tokyo HFT Ronin', netWorthTry: 1_150_000, streak: 4 },
      { id: 'r8', name: 'Lukas_Vault', syndicate: 'Zurich Bullion Guild', netWorthTry: 480_000, streak: 3 },
      { id: 'r9', name: 'Deniz_Spot', syndicate: 'Bosphorus Whales', netWorthTry: 160_000, streak: 2 },
    ];
    const all = [
      ...rivals.map((r) => ({ ...r, isMe: false })),
      {
        id: 'me',
        name: state.playerName || 'CEO',
        syndicate: joinedSyndicate.name,
        netWorthTry,
        streak: state.arenaStreak || 1,
        isMe: true,
      },
    ].sort((a, b) => b.netWorthTry - a.netWorthTry);
    const myRank = all.findIndex((x) => x.isMe) + 1;
    return { entries: all, myRank };
  }, [joinedSyndicate.name, netWorthTry, state.arenaStreak, state.playerName]);

  const ownedLuxuryCatalog = useMemo(() => {
    return LUXURY_ITEMS.map((item) => ({
      ...item,
      qty: state.ownedLuxury?.[item.id] ?? 0,
    }));
  }, [state.ownedLuxury]);

  const totalLuxuryOwned = ownedLuxuryCatalog.reduce((s, x) => s + x.qty, 0);
  const prestigeAuraBonusPct = totalLuxuryOwned * 6 + (state.prestigeLevel ?? 0) * 15;

  const claimChest = (chest: (typeof TOURNAMENT_CHESTS)[number]) => {
    if (claimedChests.includes(chest.id) || leaderboard.myRank > chest.rankMax) return;
    setClaimedChests((prev) => [...prev, chest.id]);
    settleArenaMiniGame(`Turnuva · ${chest.nameTr}`, 0, chest.rewardTry, chest.xp, true);
    playArcadeChord('victory');
    emitGameJuice(
      `+${formatMoney(chest.rewardTry, state.currency, state.usdTryRate, true)}`,
      'levelup',
      {
        sublabel: `${t(chest.nameTr, chest.nameEn)} · +${chest.xp} XP`,
        confetti: true,
        playSynth: false,
      }
    );
  };

  return (
    <div className="space-y-5 animate-page-enter">
      {/* Cinematic War Room Hero Banner */}
      <section className="relative rounded-3xl overflow-hidden border border-[#FCD535]/35 p-5 sm:p-6 shadow-[0_18px_48px_-14px_rgba(0,0,0,0.85)]">
        <img
          src={tab === 'showroom' ? APP_IMAGES.luxuryShowroom : APP_IMAGES.syndicateWarRoom}
          alt="Syndicate War Room"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-48 transition-all duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050810]/96 via-[#0A101E]/84 to-[#080C16]/68" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#FCD535]/15 border border-[#FCD535]/40 text-[#FCD535] text-[10.5px] font-mono font-extrabold uppercase tracking-wider">
              <Swords className="w-3.5 h-3.5" />
              {t('SENDİKA SAVAŞLARI · ŞAMPİYONA · MİLYARDER GALERİSİ', 'SYNDICATE WARS · CHAMPIONSHIP · LUXURY GALLERY')}
            </div>
            <h1 className="font-display font-black text-2xl sm:text-3xl text-white tracking-tight">
              {t('Küresel Borsa Sendikaları & Şampiyonluk Arenası', 'Global Trading Syndicates & Championship Arena')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-200/90 max-w-2xl">
              {t(
                'Dünyanın en güçlü 4 finans sendikasından birine katıl, ortak short-squeeze operasyonlarıyla devasa kâr havuzlarını bölüş, haftalık turnuva sandıklarını aç ve Milyarder Koleksiyon Galerini sergile.',
                'Join one of 4 elite financial syndicates, execute coordinated liquidity raids, claim weekly championship chests, and showcase your Billionaire Collector Vault.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            {(
              [
                { id: 'syndicate', labelTr: 'Sendika Savaşı', labelEn: 'Syndicate War', icon: Swords },
                { id: 'tournament', labelTr: `Turnuva (#${leaderboard.myRank})`, labelEn: `Tourney (#${leaderboard.myRank})`, icon: Trophy },
                { id: 'showroom', labelTr: 'Lüks Galeri', labelEn: 'Vault Gallery', icon: Gem },
              ] as const
            ).map((btn) => {
              const Icon = btn.icon;
              const active = tab === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setTab(btn.id)}
                  className={`px-3.5 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 cursor-pointer transition-all border ${
                    active
                      ? 'gold-gradient text-[#07090D] border-[#FCD535] shadow-[0_0_20px_rgba(252,213,53,0.4)]'
                      : 'bg-[#090E18]/85 border-white/15 text-slate-200 hover:border-[#FCD535]/50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{t(btn.labelTr, btn.labelEn)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {tab === 'syndicate' && (
        <div className="space-y-4">
          {/* 4 Illustrated Syndicate Banner Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {SYNDICATES.map((syn) => {
              const joined = syn.id === joinedSyndicateId;
              return (
                <button
                  key={syn.id}
                  type="button"
                  onClick={() => {
                    setJoinedSyndicateId(syn.id);
                    playArcadeChord('click');
                  }}
                  className={`banner-card-fx group relative h-[142px] rounded-2xl overflow-hidden text-left p-3.5 flex flex-col justify-between cursor-pointer border ${
                    joined
                      ? 'border-[#FCD535]/90 shadow-[0_12px_30px_-10px_rgba(252,213,53,0.45)]'
                      : 'border-white/12 hover:border-[#FCD535]/50'
                  }`}
                >
                  <img
                    src={syn.image}
                    alt={syn.name}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-48 group-hover:scale-108 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#05080F]/96 via-[#0A101D]/76 to-[#080C15]/40" />

                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span
                      className="px-2 py-0.5 rounded-md bg-[#070B13]/85 border font-mono text-[10px] font-extrabold"
                      style={{ borderColor: `${syn.accent}55`, color: syn.accent }}
                    >
                      ${syn.basePowerBn}B AUM
                    </span>
                    {joined && (
                      <span className="px-2 py-0.5 rounded-md bg-[#0ECB81]/20 border border-[#0ECB81]/50 text-[#0ECB81] text-[10px] font-extrabold">
                        {t('ÜYESİN', 'JOINED')}
                      </span>
                    )}
                  </div>

                  <div className="relative z-10 space-y-0.5">
                    <div className="font-display font-black text-sm text-white group-hover:text-[#FCD535]">
                      {syn.name}
                    </div>
                    <div className="text-[10.5px] text-slate-300 truncate">{t(syn.mottoTr, syn.mottoEn)}</div>
                    <div className="text-[10px] font-bold text-[#0ECB81] truncate pt-0.5">
                      {t(syn.perkTr, syn.perkEn)}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* 3 Illustrated Coordinated Syndicate Raid Operations */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
            {SYNDICATE_OPS.map((op) => {
              const canAfford = state.cashTry >= op.stakeTry;
              const busy = opCooldownId === op.id;
              return (
                <div
                  key={op.id}
                  className="relative rounded-2xl overflow-hidden border border-white/12 bg-[#0D121D] flex flex-col justify-between"
                >
                  <div className="relative h-28 overflow-hidden">
                    <img
                      src={op.image}
                      alt={t(op.titleTr, op.titleEn)}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-65"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0D121D] via-[#0D121D]/45 to-transparent" />
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded-md bg-[#070B13]/85 border border-[#0ECB81]/45 text-[#0ECB81] font-mono text-[10px] font-extrabold">
                        %{op.winChancePct} {t('BAŞARI', 'WIN RATE')}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#FCD535]/20 border border-[#FCD535]/55 text-[#FCD535] font-mono text-[11px] font-black">
                        {op.payoutMult}x
                      </span>
                    </div>
                  </div>

                  <div className="p-4 pt-1 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <h3 className="font-display font-extrabold text-sm text-white">
                        {t(op.titleTr, op.titleEn)}
                      </h3>
                      <p className="text-[11.5px] text-slate-400 mt-1 leading-relaxed">
                        {t(op.descTr, op.descEn)}
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-mono bg-[#080C15] border border-white/[0.07] rounded-xl px-3 py-2">
                        <span className="text-slate-400">{t('Sermaye', 'Stake')}</span>
                        <span className="font-bold text-white">
                          {formatMoney(op.stakeTry, state.currency, state.usdTryRate, true)}
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={!canAfford || !!opCooldownId}
                        onClick={() => handleLaunchOp(op)}
                        className={`w-full py-2.5 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                          canAfford && !opCooldownId
                            ? 'gold-gradient text-[#07090D] hover:brightness-105'
                            : 'bg-white/10 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>
                          {busy
                            ? t('Operasyon Yürütülüyor...', 'Executing...')
                            : t('Sendika Operasyonunu Başlat', 'Launch Syndicate Raid')}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'tournament' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* Left 7 Cols: Live Ranking Board */}
          <div className="xl:col-span-7 rounded-2xl bg-[#0D121D] border border-white/10 overflow-hidden">
            <div className="px-4 py-3.5 border-b border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-2 font-display font-extrabold text-sm text-white">
                <Trophy className="w-4 h-4 text-[#FCD535]" />
                <span>{t('Haftalık Küresel Balina Şampiyonası', 'Weekly Global Whale Championship')}</span>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-[#141C2C] border border-white/10 font-mono text-[11px] font-bold text-[#0ECB81] flex items-center gap-1">
                <Timer className="w-3.5 h-3.5" /> {formatCountdown(countdownSec)}
              </span>
            </div>

            <div className="divide-y divide-white/[0.05]">
              {leaderboard.entries.map((entry, idx) => {
                const rank = idx + 1;
                return (
                  <div
                    key={entry.id}
                    className={`px-4 py-3 flex items-center justify-between gap-3 ${
                      entry.isMe ? 'bg-[#FCD535]/10' : 'hover:bg-white/[0.02]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-lg font-mono text-xs font-black flex items-center justify-center shrink-0 ${
                          rank === 1
                            ? 'gold-gradient text-[#07090D]'
                            : rank <= 3
                            ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                            : 'bg-white/[0.06] text-slate-300'
                        }`}
                      >
                        #{rank}
                      </span>
                      <div className="min-w-0">
                        <div className="font-display font-bold text-xs sm:text-sm text-white truncate flex items-center gap-1.5">
                          <span>{entry.name}</span>
                          {entry.isMe && (
                            <span className="px-1.5 py-0.5 rounded bg-[#FCD535] text-[#07090D] text-[9px] font-black">
                              {t('SEN', 'YOU')}
                            </span>
                          )}
                        </div>
                        <div className="text-[10.5px] text-slate-400 truncate">
                          {entry.syndicate} · 🔥 {entry.streak} {t('Seri', 'Streak')}
                        </div>
                      </div>
                    </div>
                    <div className="font-mono font-extrabold text-xs sm:text-sm text-[#0ECB81] tabular-nums shrink-0">
                      {formatMoney(entry.netWorthTry, state.currency, state.usdTryRate, true)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right 5 Cols: Claimable Championship Tier Chests */}
          <div className="xl:col-span-5 rounded-2xl bg-[#0D121D] border border-white/10 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="font-display font-extrabold text-sm text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-[#FCD535]" />
                <span>{t('Şampiyonluk Ödül Sandıkları', 'Championship Prize Chests')}</span>
              </div>
              <span className="font-mono text-xs font-bold text-[#FCD535]">
                {t('Sıran', 'Rank')}: #{leaderboard.myRank}
              </span>
            </div>

            <div className="space-y-2.5">
              {TOURNAMENT_CHESTS.map((chest) => {
                const unlocked = leaderboard.myRank <= chest.rankMax;
                const claimed = claimedChests.includes(chest.id);
                return (
                  <div
                    key={chest.id}
                    className={`rounded-xl p-3 border flex items-center justify-between gap-3 ${
                      unlocked && !claimed
                        ? 'bg-[#141D2F] border-[#FCD535]/55'
                        : 'bg-[#080C15] border-white/[0.08]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="text-[10px] font-mono font-extrabold px-1.5 py-0.5 rounded bg-black/50"
                          style={{ color: chest.color }}
                        >
                          TOP {chest.rankMax}
                        </span>
                        <span className="font-display font-bold text-xs text-white truncate">
                          {t(chest.nameTr, chest.nameEn)}
                        </span>
                      </div>
                      <div className="font-mono text-xs font-bold text-[#0ECB81] mt-1">
                        +{formatMoney(chest.rewardTry, state.currency, state.usdTryRate, true)} · +{chest.xp} XP
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!unlocked || claimed}
                      onClick={() => claimChest(chest)}
                      className={`px-3 py-2 rounded-xl text-[11px] font-extrabold shrink-0 cursor-pointer transition-all ${
                        claimed
                          ? 'bg-[#0ECB81]/15 text-[#0ECB81] border border-[#0ECB81]/35 cursor-default'
                          : unlocked
                          ? 'gold-gradient text-[#07090D]'
                          : 'bg-white/5 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {claimed
                        ? t('Alındı', 'Claimed')
                        : unlocked
                        ? t('Sandığı Aç', 'Claim')
                        : t('Kilitli', 'Locked')}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'showroom' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl bg-[#0D121D] border border-[#FCD535]/35 p-4 flex items-center gap-3">
              <span className="w-11 h-11 rounded-xl gold-gradient text-[#07090D] flex items-center justify-center shrink-0">
                <Gem className="w-5 h-5" />
              </span>
              <div>
                <div className="text-[11px] text-slate-400">{t('Koleksiyon Parçaları', 'Owned Collectibles')}</div>
                <div className="font-mono font-black text-xl text-white tabular-nums">{totalLuxuryOwned}</div>
              </div>
            </div>
            <div className="rounded-2xl bg-[#0D121D] border border-[#0ECB81]/35 p-4 flex items-center gap-3">
              <span className="w-11 h-11 rounded-xl bg-[#0ECB81]/20 border border-[#0ECB81]/50 text-[#0ECB81] flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </span>
              <div>
                <div className="text-[11px] text-slate-400">{t('Prestij Aura Çarpanı', 'Prestige Aura Boost')}</div>
                <div className="font-mono font-black text-xl text-[#0ECB81] tabular-nums">+%{prestigeAuraBonusPct}</div>
              </div>
            </div>
            <div className="rounded-2xl bg-[#0D121D] border border-sky-500/35 p-4 flex items-center gap-3">
              <span className="w-11 h-11 rounded-xl bg-sky-500/20 border border-sky-500/50 text-sky-300 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </span>
              <div>
                <div className="text-[11px] text-slate-400">{t('Aktif Sendika', 'Active Syndicate')}</div>
                <div className="font-display font-black text-base text-white truncate">{joinedSyndicate.name}</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {ownedLuxuryCatalog.slice(0, 6).map((item, idx) => {
              const fallbackImgs = [
                APP_IMAGES.luxuryWatch,
                APP_IMAGES.luxurySupercar,
                APP_IMAGES.superyacht,
                APP_IMAGES.privateJet,
                APP_IMAGES.luxuryShowroom,
                APP_IMAGES.vipCard,
              ];
              const img = fallbackImgs[idx % fallbackImgs.length];
              return (
                <div
                  key={item.id}
                  className={`relative h-[168px] rounded-2xl overflow-hidden border p-4 flex flex-col justify-between ${
                    item.qty > 0
                      ? 'border-[#FCD535]/70 shadow-[0_12px_28px_-12px_rgba(252,213,53,0.4)]'
                      : 'border-white/10 opacity-75'
                  }`}
                >
                  <img
                    src={img}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-55"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#05080F]/96 via-[#0A101D]/68 to-[#080C15]/30" />

                  <div className="relative z-10 flex items-center justify-between">
                    <span
                      className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-extrabold ${
                        item.qty > 0
                          ? 'bg-[#0ECB81]/20 border border-[#0ECB81]/50 text-[#0ECB81]'
                          : 'bg-black/60 border border-white/15 text-slate-300'
                      }`}
                    >
                      {item.qty > 0 ? `${item.qty}x ${t('SAHİP', 'OWNED')}` : t('VİTRİNDE', 'SHOWCASE')}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-black/65 font-mono text-[10px] font-bold text-[#FCD535]">
                      {formatMoney(item.costTry, state.currency, state.usdTryRate, true)}
                    </span>
                  </div>

                  <div className="relative z-10">
                    <div className="font-display font-black text-base text-white drop-shadow-sm">
                      {item.name}
                    </div>
                    <div className="text-[11px] text-slate-300 mt-0.5 line-clamp-1">
                      +{formatMoney(item.dailyYieldTry, state.currency, state.usdTryRate, true)}/{t('gün', 'd')} · +{item.prestige} {t('Prestij', 'Prestige')}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
