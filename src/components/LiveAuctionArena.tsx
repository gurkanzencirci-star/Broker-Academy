import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Gavel,
  MapPin,
  RefreshCw,
  Sparkles,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import {
  AUCTION_HALLS,
  AUCTION_LOTS,
  AuctionHallId,
  AuctionLotTemplate,
} from '../data/gameArena';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { formatMoney } from '../utils/formatters';

interface LiveAuctionArenaProps {
  engine: GameEngine;
}

interface BidEvent {
  id: string;
  bidder: string;
  isPlayer: boolean;
  amountTry: number;
  timeLabel: string;
}

const AI_BIDDERS = [
  'Kuzey Holding A.Ş.',
  'Boğaziçi Girişim Fonu',
  'Mert_Algo',
  'Demir Yatırım Grubu',
  'Selin_BIST',
  'Anadolu Portföy A.Ş.',
  'KriptoKartal',
];

const HALL_INCREMENTS: Record<AuctionHallId, [number, number, number]> = {
  small: [5_000, 15_000, 35_000],
  medium: [25_000, 60_000, 120_000],
  mega: [100_000, 250_000, 500_000],
  giant: [350_000, 800_000, 1_500_000],
};

export const LiveAuctionArena: React.FC<LiveAuctionArenaProps> = ({ engine }) => {
  const { state, winAuctionLot } = engine;

  const [selectedHall, setSelectedHall] = useState<AuctionHallId>('small');
  const [lotCursor, setLotCursor] = useState<number>(0);

  const hallLots = useMemo(
    () => AUCTION_LOTS.filter((l) => l.hallId === selectedHall),
    [selectedHall]
  );
  const currentLot: AuctionLotTemplate = hallLots[lotCursor % hallLots.length] ?? AUCTION_LOTS[0];

  const [currentBid, setCurrentBid] = useState<number>(currentLot.startingBidTry);
  const [highestBidder, setHighestBidder] = useState<string>('Açılış Fiyatı');
  const [playerIsHighest, setPlayerIsHighest] = useState<boolean>(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(15);
  const [status, setStatus] = useState<'live' | 'won' | 'lost'>('live');
  const [bidHistory, setBidHistory] = useState<BidEvent[]>([]);

  // Refs to avoid stale closures inside interval
  const bidRef = useRef(currentBid);
  bidRef.current = currentBid;
  const playerHighestRef = useRef(playerIsHighest);
  playerHighestRef.current = playerIsHighest;
  const statusRef = useRef(status);
  statusRef.current = status;

  const resetLot = (lot: AuctionLotTemplate) => {
    setCurrentBid(lot.startingBidTry);
    setHighestBidder('Açılış Fiyatı');
    setPlayerIsHighest(false);
    setSecondsLeft(15);
    setStatus('live');
    setBidHistory([
      {
        id: `open_${Date.now()}`,
        bidder: 'İhale Masası',
        isPlayer: false,
        amountTry: lot.startingBidTry,
        timeLabel: 'Açılış',
      },
    ]);
  };

  useEffect(() => {
    resetLot(currentLot);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentLot.id]);

  // Countdown timer (1s tick)
  useEffect(() => {
    if (status !== 'live') return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          if (playerHighestRef.current) {
            const ok = winAuctionLot({
              templateId: currentLot.id,
              name: currentLot.name,
              category: currentLot.category,
              location: currentLot.location,
              bidPriceTry: bidRef.current,
              dailyYieldTry: currentLot.dailyYieldTry,
              xpReward: currentLot.xpReward,
            });
            setStatus(ok ? 'won' : 'lost');
          } else {
            setStatus('lost');
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [status, currentLot, winAuctionLot]);

  // Rival AI counter-bid engine (realistic cap near 94% of market value so player can always outbid & win)
  useEffect(() => {
    if (status !== 'live') return;
    const stepBase = HALL_INCREMENTS[selectedHall][0];
    const aiCeiling = Math.round(currentLot.marketValueTry * 0.93);

    const rivalTimer = setInterval(() => {
      if (statusRef.current !== 'live') return;
      if (bidRef.current >= aiCeiling) return;
      // If player is highest bidder, AI has 52% chance to challenge; if another AI is highest, 30% chance
      const triggerChance = playerHighestRef.current ? 0.52 : 0.3;
      if (Math.random() > triggerChance) return;

      const rival = AI_BIDDERS[Math.floor(Math.random() * AI_BIDDERS.length)];
      const bump = stepBase * (Math.random() > 0.65 ? 2 : 1);
      const nextVal = Math.min(aiCeiling, bidRef.current + bump);
      if (nextVal <= bidRef.current) return;

      setCurrentBid(nextVal);
      setHighestBidder(rival);
      setPlayerIsHighest(false);
      setSecondsLeft((s) => Math.max(s, 7));
      setBidHistory((prev) =>
        [
          {
            id: `ai_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
            bidder: rival,
            isPlayer: false,
            amountTry: nextVal,
            timeLabel: 'Az önce',
          },
          ...prev,
        ].slice(0, 7)
      );
    }, 2800);

    return () => clearInterval(rivalTimer);
  }, [status, selectedHall, currentLot]);

  const placePlayerBid = (incrementTry: number) => {
    if (status !== 'live') return;
    const nextBid = currentBid + incrementTry;
    if (state.cashTry < nextBid) return;
    setCurrentBid(nextBid);
    setHighestBidder(`${state.playerName} (Sen)`);
    setPlayerIsHighest(true);
    setSecondsLeft((s) => Math.max(s, 6));
    setBidHistory((prev) =>
      [
        {
          id: `pl_${Date.now()}`,
          bidder: `${state.playerName} (Sen)`,
          isPlayer: true,
          amountTry: nextBid,
          timeLabel: 'Şimdi',
        },
        ...prev,
      ].slice(0, 7)
    );
  };

  const handleBuyNow = () => {
    if (status !== 'live' || state.cashTry < currentLot.buyNowTry) return;
    const ok = winAuctionLot({
      templateId: currentLot.id,
      name: currentLot.name,
      category: currentLot.category,
      location: currentLot.location,
      bidPriceTry: currentLot.buyNowTry,
      dailyYieldTry: currentLot.dailyYieldTry,
      xpReward: currentLot.xpReward,
    });
    if (ok) {
      setCurrentBid(currentLot.buyNowTry);
      setHighestBidder(`${state.playerName} (Hemen Al)`);
      setPlayerIsHighest(true);
      setStatus('won');
    }
  };

  const nextAuction = () => {
    setLotCursor((c) => c + 1);
  };

  const discountPct = Math.round(
    ((currentLot.marketValueTry - currentBid) / currentLot.marketValueTry) * 100
  );
  const increments = HALL_INCREMENTS[selectedHall];
  const auctionAssetsCount = state.ownedProjects.filter((p) => p.source === 'auction').length;

  const getLotPhoto = (lot: AuctionLotTemplate): string => {
    const key = `${lot.name} ${lot.category}`.toLowerCase();
    if (key.includes('yat') || key.includes('marina') || key.includes('liman')) return APP_IMAGES.superyacht;
    if (key.includes('jet') || key.includes('uçak') || key.includes('hava')) return APP_IMAGES.privateJet;
    if (key.includes('saat') || key.includes('koleksiyon') || key.includes('mücevher')) return APP_IMAGES.luxuryWatch;
    if (key.includes('otomobil') || key.includes('araç') || key.includes('filo')) return APP_IMAGES.luxurySupercar;
    if (key.includes('güneş') || key.includes('enerji') || key.includes('santral')) return APP_IMAGES.companyEnergy;
    if (key.includes('avm') || key.includes('plaza') || key.includes('otel') || key.includes('rezidans')) return APP_IMAGES.companyMall;
    if (key.includes('savunma') || key.includes('radar') || key.includes('uydu')) return APP_IMAGES.companyDefense;
    if (key.includes('veri') || key.includes('madencilik') || key.includes('sunucu')) return APP_IMAGES.miningDatacenter;
    if (key.includes('tarım') || key.includes('çiftlik') || key.includes('sera')) return APP_IMAGES.companyAgri;
    if (key.includes('altın') || key.includes('hazine') || key.includes('banka')) return APP_IMAGES.bankVault;
    return APP_IMAGES.auctionHall;
  };

  return (
    <div className="space-y-5">
      {/* Luxury Auction Hall Visual Header */}
      <div className="media-hero-dark relative rounded-2xl overflow-hidden border border-[#2B3139] min-h-[145px] flex flex-col justify-end p-5">
        <img
          src={APP_IMAGES.auctionHall}
          alt="Özel Kurumsal İhale ve Müzayede Salonu"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/80 to-[#0B0E11]/45" />
        <div className="relative z-10 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#FCD535] flex items-center gap-1.5">
              <Gavel className="w-3.5 h-3.5" />
              CANLI KURUMSAL MÜZAYEDE &amp; İHALE SALONU
            </div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white mt-0.5">
              Nadir Varlıklar, İskontolu Gayrimenkul &amp; Stratejik İhaleler
            </h2>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-sm font-mono text-xs tabular-nums text-white">
            Kazanılan İhale: <strong className="text-[#FCD535]">{auctionAssetsCount}</strong> Varlık
          </div>
        </div>
      </div>

      {/* 4 Auction Halls Responsive Button Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {AUCTION_HALLS.map((hall) => {
          const active = selectedHall === hall.id;
          return (
            <button
              key={hall.id}
              type="button"
              onClick={() => {
                setSelectedHall(hall.id);
                setLotCursor(0);
              }}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                active
                  ? 'bg-[#1E2329] border-[#FCD535] shadow-lg shadow-[#FCD535]/10'
                  : 'bg-[#181A20] border-[#2B3139] hover:border-[#474D57]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: hall.accent }}
                >
                  {hall.name}
                </span>
                {active && (
                  <span className="text-[10px] font-bold text-[#0ECB81]">AKTİF</span>
                )}
              </div>
              <div className="text-xs font-semibold text-white mt-1">{hall.subtitle}</div>
              <div className="text-[11px] font-mono text-[#848E9C] mt-0.5 tabular-nums">
                {hall.minRangeLabel}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Live Auction Room Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 8 Cols: Active Lot Photographic Showcase Stage */}
        <div className="lg:col-span-8 bg-[#181A20] border border-[#2B3139] rounded-2xl overflow-hidden">
          <div className="media-hero-dark relative h-52 sm:h-60 w-full overflow-hidden border-b border-[#2B3139]">
            <img
              src={getLotPhoto(currentLot)}
              alt={currentLot.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="hero-scrim-vertical absolute inset-0 bg-gradient-to-t from-[#0B0E11]/95 via-[#0B0E11]/45 to-transparent" />

            <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold px-2.5 py-1 rounded-lg bg-[#0B0E11]/85 border border-white/15 text-[#FCD535]">
                <Gavel className="w-3.5 h-3.5" />
                <span>{currentLot.category}</span>
                <span className="text-white/30">·</span>
                <span className="inline-flex items-center gap-1 text-slate-200 font-medium">
                  <MapPin className="w-3 h-3 text-[#38BDF8]" />
                  {currentLot.location}
                </span>
              </div>

              <div className="rounded-xl bg-[#0B0E11]/90 border border-white/15 px-3.5 py-1.5 text-center backdrop-blur-sm">
                <div className="text-[9px] font-bold uppercase tracking-wider text-slate-300 flex items-center justify-center gap-1">
                  <Clock className="w-3 h-3 text-[#FCD535]" />
                  Kalan Süre
                </div>
                <div
                  className={`font-mono font-extrabold text-xl tabular-nums leading-tight ${
                    secondsLeft <= 5 && status === 'live' ? 'text-[#F6465D]' : 'text-white'
                  }`}
                >
                  00:{String(secondsLeft).padStart(2, '0')}
                </div>
              </div>
            </div>

            <div className="absolute bottom-3.5 left-4 right-4">
              <h3 className="font-display font-extrabold text-xl sm:text-2xl text-white leading-tight">
                {currentLot.name}
              </h3>
              <p className="text-xs text-slate-200/90 mt-1 line-clamp-2">{currentLot.description}</p>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-5">

          {/* Countdown Progress Bar */}
          <div className="h-2 rounded-full bg-[#0B0E11] overflow-hidden border border-[#2B3139]">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${(secondsLeft / 15) * 100}%`,
                backgroundColor:
                  status === 'won'
                    ? '#0ECB81'
                    : secondsLeft <= 5
                    ? '#F6465D'
                    : '#FCD535',
              }}
            />
          </div>

          {/* Key Financial Readouts */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
              <div className="text-[10px] font-semibold uppercase text-[#848E9C]">Güncel Teklif</div>
              <div className="font-mono font-extrabold text-base sm:text-lg text-[#FCD535] tabular-nums mt-1">
                {formatMoney(currentBid, state.currency, state.usdTryRate, true)}
              </div>
              <div
                className={`text-[10px] font-semibold truncate mt-0.5 ${
                  playerIsHighest ? 'text-[#0ECB81]' : 'text-[#848E9C]'
                }`}
              >
                {highestBidder}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
              <div className="text-[10px] font-semibold uppercase text-[#848E9C]">Piyasa Değeri</div>
              <div className="font-mono font-bold text-base sm:text-lg text-white tabular-nums mt-1">
                {formatMoney(currentLot.marketValueTry, state.currency, state.usdTryRate, true)}
              </div>
              <div
                className={`text-[10px] font-mono font-bold mt-0.5 ${
                  discountPct > 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                }`}
              >
                {discountPct > 0 ? `%${discountPct} İskontolu` : 'Piyasa Üstü'}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
              <div className="text-[10px] font-semibold uppercase text-[#848E9C]">Günlük Gelir</div>
              <div className="font-mono font-bold text-base sm:text-lg text-[#0ECB81] tabular-nums mt-1">
                +{formatMoney(currentLot.dailyYieldTry, state.currency, state.usdTryRate, true)}
              </div>
              <div className="text-[10px] text-[#848E9C] mt-0.5">Hemen Aktif Olur</div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
              <div className="text-[10px] font-semibold uppercase text-[#848E9C]">Kasa Bakiyen</div>
              <div className="font-mono font-bold text-base sm:text-lg text-white tabular-nums mt-1">
                {formatMoney(state.cashTry, state.currency, state.usdTryRate, true)}
              </div>
              <div className="text-[10px] text-[#38BDF8] font-mono mt-0.5">
                +{currentLot.xpReward} XP Ödül
              </div>
            </div>
          </div>

          {/* Outcome Banner OR Live Bid Buttons */}
          {status === 'live' ? (
            <div className="space-y-3 pt-1">
              <div className="grid grid-cols-3 gap-2.5">
                {increments.map((inc) => {
                  const targetPrice = currentBid + inc;
                  const affordable = state.cashTry >= targetPrice;
                  return (
                    <button
                      key={inc}
                      type="button"
                      disabled={!affordable}
                      onClick={() => placePlayerBid(inc)}
                      className={`py-3 px-3 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex flex-col items-center justify-center gap-0.5 ${
                        affordable
                          ? 'gold-gradient text-[#0B0E11] hover:brightness-105'
                          : 'bg-[#1E2329] border border-[#2B3139] text-[#848E9C]'
                      }`}
                    >
                      <span className="font-mono font-extrabold">
                        +{formatMoney(inc, state.currency, state.usdTryRate, true)}
                      </span>
                      <span className="text-[10px] opacity-85 font-mono">
                        {formatMoney(targetPrice, state.currency, state.usdTryRate, true)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  disabled={state.cashTry < currentLot.buyNowTry}
                  onClick={handleBuyNow}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#0ECB81]/15 border border-[#0ECB81]/50 hover:bg-[#0ECB81]/25 text-[#0ECB81] font-bold text-xs transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4" />
                  Hemen Al ({formatMoney(currentLot.buyNowTry, state.currency, state.usdTryRate, true)})
                </button>
                <button
                  type="button"
                  onClick={nextAuction}
                  className="py-2.5 px-4 rounded-xl bg-[#1E2329] border border-[#2B3139] hover:border-[#474D57] text-[#B7BDC6] hover:text-white font-bold text-xs transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Sonraki Lota Geç
                </button>
              </div>
            </div>
          ) : (
            <div
              className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                status === 'won'
                  ? 'bg-[#0ECB81]/12 border-[#0ECB81]/45'
                  : 'bg-[#F6465D]/12 border-[#F6465D]/40'
              }`}
            >
              <div className="flex items-start gap-3">
                {status === 'won' ? (
                  <CheckCircle2 className="w-6 h-6 text-[#0ECB81] shrink-0 mt-0.5" />
                ) : (
                  <Gavel className="w-6 h-6 text-[#F6465D] shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-display font-bold text-sm text-white">
                    {status === 'won'
                      ? `Tebrikler! ${currentLot.name} Holdingine Katıldı`
                      : `İhaleyi ${highestBidder} Kazandı`}
                  </div>
                  <div className="text-xs text-[#B7BDC6] mt-0.5">
                    {status === 'won'
                      ? `Kapanış bedeli ${formatMoney(
                          currentBid,
                          state.currency,
                          state.usdTryRate,
                          true
                        )} · Günlük +${formatMoney(
                          currentLot.dailyYieldTry,
                          state.currency,
                          state.usdTryRate,
                          true
                        )} gelir aktif.`
                      : 'Bir sonraki açık artırmaya hemen geçerek yeni fırsat yakalayabilirsin.'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={nextAuction}
                className="px-4 py-2.5 rounded-xl gold-gradient text-[#0B0E11] font-bold text-xs whitespace-nowrap cursor-pointer shrink-0"
              >
                Yeni İhaleye Başla
              </button>
            </div>
          )}
          </div>
        </div>

        {/* Right 4 Cols: Live Bid Tape & Auction Portfolio Summary */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-[#FCD535]" />
                Canlı Teklif Akışı
              </div>
              <span className="text-[11px] font-mono text-[#0ECB81] font-semibold">
                Salon Aktif
              </span>
            </div>

            <div className="space-y-2">
              {bidHistory.map((ev) => (
                <div
                  key={ev.id}
                  className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs ${
                    ev.isPlayer
                      ? 'bg-[#FCD535]/12 border-[#FCD535]/45'
                      : 'bg-[#0B0E11] border-[#2B3139]'
                  }`}
                >
                  <div className="min-w-0">
                    <div
                      className={`font-bold truncate ${
                        ev.isPlayer ? 'text-[#FCD535]' : 'text-[#EAECEF]'
                      }`}
                    >
                      {ev.bidder}
                    </div>
                    <div className="text-[10px] text-[#848E9C]">{ev.timeLabel}</div>
                  </div>
                  <div className="font-mono font-bold text-white tabular-nums shrink-0">
                    {formatMoney(ev.amountTry, state.currency, state.usdTryRate, true)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-[#0ECB81]" />
                İhale Portföyün
              </span>
              <span className="font-mono text-xs font-bold text-[#FCD535] tabular-nums">
                {auctionAssetsCount} Varlık
              </span>
            </div>
            <p className="text-xs text-[#848E9C] leading-relaxed">
              İhaleden piyasa değerinin altında kazandığın varlıklar anında gelir üretmeye başlar ve
              Ana Sayfa Kazançlar defterine otomatik yansır.
            </p>
            <div className="pt-2 border-t border-[#2B3139] flex items-center justify-between text-xs">
              <span className="text-[#848E9C] flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#FCD535]" />
                Sıradaki Lotlar
              </span>
              <span className="font-mono text-[#EAECEF]">
                {(lotCursor % hallLots.length) + 1} / {hallLots.length}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
