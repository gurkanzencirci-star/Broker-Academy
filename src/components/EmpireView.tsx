import React, { useState } from 'react';
import {
  Anchor,
  Building2,
  Check,
  Copy,
  Crown,
  Factory,
  Plane,
  Shield,
  Trophy,
  Watch,
  Car,
} from 'lucide-react';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import {
  COMPANY_ASSETS,
  LUXURY_ITEMS,
  OFFICE_TIERS,
} from '../data/tycoon';
import { GameEngine, getCompanyUpgradeCost } from '../hooks/useGameEngine';
import { LuxuryItem } from '../types';
import { formatMoney } from '../utils/formatters';

interface EmpireViewProps {
  engine: GameEngine;
}

type EmpireTab = 'office' | 'companies' | 'luxury' | 'partners';

export const EmpireView: React.FC<EmpireViewProps> = ({ engine }) => {
  const {
    state,
    currentOffice,
    dailyPassiveIncomeTry,
    upgradeOffice,
    buyOrUpgradeCompany,
    buyLuxuryItem,
    sellLuxuryItem,
  } = engine;

  const [tab, setTab] = useState<EmpireTab>('office');
  const [luxuryFilter, setLuxuryFilter] = useState<LuxuryItem['category']>('yacht');
  const [sectorFilter, setSectorFilter] = useState<string>('Tümü');
  const [copiedCode, setCopiedCode] = useState(false);

  const nextOffice = OFFICE_TIERS.find((o) => o.level === state.officeLevel + 1);

  const sectors = [
    'Tümü',
    'Tarım & Hayvancılık',
    'İnşaat & AVM',
    'Enerji & Maden',
    'Teknoloji & Finans',
    'Savunma Sanayii',
  ];

  const filteredCompanies =
    sectorFilter === 'Tümü'
      ? COMPANY_ASSETS
      : COMPANY_ASSETS.filter((c) => c.sector === sectorFilter);

  const filteredLuxury = LUXURY_ITEMS.filter((i) => i.category === luxuryFilter);

  const totalLuxuryValue = LUXURY_ITEMS.reduce(
    (sum, item) => sum + (state.ownedLuxury[item.id] ?? 0) * item.costTry,
    0
  );

  const handleCopyInvite = () => {
    navigator.clipboard?.writeText(state.inviteCode).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="space-y-5">
      {/* Square Icon Tile Sub-Navigation */}
      <div className="flex flex-col gap-3">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {(
            [
              { id: 'office', label: 'Genel Merkez', icon: Building2 },
              { id: 'companies', label: 'Şirketler & Tesis', icon: Factory },
              { id: 'luxury', label: 'Lüks Koleksiyon', icon: Crown },
              { id: 'partners', label: 'Ortaklık & Davet', icon: Shield },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`square-nav-tile text-xs font-bold ${
                  active
                    ? 'gold-gradient text-[#0B0E11] border-[#FCD535] shadow-md'
                    : 'bg-[#181A20] border-[#2B3139] text-[#EAECEF] hover:border-[#FCD535]/60'
                }`}
              >
                <span
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    active ? 'bg-[#0B0E11]/15 text-[#0B0E11]' : 'bg-[#0B0E11] text-[#FCD535]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                </span>
                <span className="leading-tight">{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="self-end text-xs font-mono text-[#0ECB81] bg-[#181A20] border border-[#2B3139] px-3.5 py-2 rounded-xl tabular-nums whitespace-nowrap">
          Günlük Pasif Gelir: +
          {formatMoney(dailyPassiveIncomeTry, state.currency, state.usdTryRate, true)}
        </div>
      </div>

      {/* TAB 1: OFİSİM & HOLDİNG KULESİ */}
      {tab === 'office' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Architectural Holding Tower Visual Showcase */}
          <div className="lg:col-span-6 surface-panel rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div className="media-hero-dark rounded-xl overflow-hidden border border-[#243F54] relative h-72 flex flex-col justify-between">
              <img
                src={APP_IMAGES.holdingTower}
                alt="Holding Genel Merkez Kulesi"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="hero-scrim-vertical absolute inset-0 bg-gradient-to-t from-[#07121B]/95 via-[#07121B]/35 to-[#07121B]/55" />

              <div className="relative z-10 p-4 flex items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-lg bg-[#08131C]/85 border border-[#F8D57E]/50 text-xs font-display font-bold text-[#F8D57E]">
                  {state.playerName.toUpperCase()} HOLDİNG
                </span>
                <span className="px-3 py-1 rounded-lg bg-[#08131C]/85 border border-[#2EE59D]/40 text-xs font-mono font-bold text-[#2EE59D] tabular-nums">
                  SEVİYE {state.officeLevel} / 6
                </span>
              </div>

              <div className="relative z-10 p-4">
                <div className="text-xs font-semibold text-[#2EE59D]">
                  MEVCUT GENEL MERKEZ
                </div>
                <h3 className="font-display font-bold text-2xl text-white mt-0.5">
                  {currentOffice.name}
                </h3>
                <p className="text-xs text-[#CBD5E1] mt-1">{currentOffice.description}</p>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-[#9DB3C5] px-1">
              <span>Holding Seviye Çarpanı: {Math.max(1, state.officeLevel * 2)}x Şans Çarkı</span>
              <span className="font-mono text-[#F8D57E] font-semibold">
                Kredi Puanı: {state.creditScore}
              </span>
            </div>
          </div>

          {/* Progression Ladder & Upgrade Action (Matches Screenshot #16 right panel) */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            {/* Stepper */}
            <div className="surface-panel rounded-2xl p-5">
              <div className="flex items-center justify-between gap-1 overflow-x-auto pb-1">
                {OFFICE_TIERS.map((tier) => {
                  const reached = state.officeLevel >= tier.level;
                  return (
                    <div key={tier.id} className="flex flex-col items-center min-w-[68px]">
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold ${
                          reached
                            ? 'bg-[#F8D57E] text-[#08131C]'
                            : 'bg-[#0B1722] border border-[#244056] text-[#6D889F]'
                        }`}
                      >
                        {reached ? <Check className="w-3.5 h-3.5" /> : tier.level}
                      </div>
                      <span
                        className={`mt-1.5 text-[11px] whitespace-nowrap ${
                          reached ? 'text-[#F8D57E] font-semibold' : 'text-[#6D889F]'
                        }`}
                      >
                        {tier.name.split(' ')[0]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Active Office Bonuses */}
            <div className="grid grid-cols-3 gap-3">
              <div className="surface-panel rounded-xl p-4">
                <div className="text-[11px] text-[#8BA3B8]">KOMİSYON İNDİRİMİ</div>
                <div className="mt-1 font-mono text-xl font-bold text-[#2EE59D] tabular-nums">
                  -%{currentOffice.feeDiscountPct}
                </div>
              </div>
              <div className="surface-panel rounded-xl p-4">
                <div className="text-[11px] text-[#8BA3B8]">PASİF GELİR BONUSU</div>
                <div className="mt-1 font-mono text-xl font-bold text-[#F8D57E] tabular-nums">
                  +%{currentOffice.passiveBoostPct}
                </div>
              </div>
              <div className="surface-panel rounded-xl p-4">
                <div className="text-[11px] text-[#8BA3B8]">KALDIRAÇ LİMİTİ</div>
                <div className="mt-1 font-mono text-xl font-bold text-[#60A5FA] tabular-nums">
                  {currentOffice.maxLeverageUnlock}x
                </div>
              </div>
            </div>

            {/* Upgrade Card */}
            <div className="surface-panel rounded-2xl p-5 flex-1 flex flex-col justify-between">
              {nextOffice ? (
                <>
                  <div>
                    <div className="text-xs font-semibold text-[#F8D57E]">
                      SONRAKİ SEVİYE · SEVİYE {nextOffice.level}
                    </div>
                    <h4 className="font-display font-bold text-lg text-[#F8FAFC] mt-1">
                      {nextOffice.name}
                    </h4>
                    <p className="text-xs text-[#9DB3C5] mt-1">{nextOffice.description}</p>
                    <div className="mt-3 flex flex-wrap gap-3 text-xs text-[#CBD5E1] font-mono tabular-nums">
                      <span>Komisyon -%{nextOffice.feeDiscountPct}</span>
                      <span>·</span>
                      <span>Pasif Gelir +%{nextOffice.passiveBoostPct}</span>
                      <span>·</span>
                      <span>Kaldıraç {nextOffice.maxLeverageUnlock}x</span>
                    </div>
                  </div>

                  <button
                    onClick={upgradeOffice}
                    disabled={state.cashTry < nextOffice.costTry}
                    className="mt-5 w-full py-3 rounded-xl gold-gradient text-[#08131C] font-bold text-sm disabled:opacity-40 cursor-pointer"
                  >
                    Yükselt · {formatMoney(nextOffice.costTry, state.currency, state.usdTryRate, true)}
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-4 py-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#1D3549] flex items-center justify-center text-[#F8D57E] shrink-0">
                    <Trophy className="w-8 h-8" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#2EE59D]">ZİRVEDESİN</div>
                    <div className="font-display font-bold text-lg text-[#F8FAFC]">
                      Holding Kulesi En Üst Seviye
                    </div>
                    <p className="text-xs text-[#9DB3C5] mt-0.5">
                      Tüm borsa komisyonlarında %60 indirim ve tüm şirketlerde +%55 gelir bonusu aktif.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ŞİRKETLER, FABRİKALAR & YATIRIMLAR */}
      {tab === 'companies' && (
        <div className="space-y-4">
          {/* Visual Industry & Holding Banner */}
          <div className="media-hero-dark relative rounded-2xl overflow-hidden border border-[#243F54] min-h-[150px] flex items-end">
            <img
              src={APP_IMAGES.industryComplex}
              alt="Sanayi, Enerji ve Teknoloji Şirketleri"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#07121B]/95 via-[#07121B]/75 to-transparent" />
            <div className="relative z-10 p-5 flex flex-wrap items-end justify-between gap-4 w-full">
              <div>
                <div className="text-xs font-semibold text-[#F8D57E]">
                  REEL EKONOMİ & PASİF NAKİT AKIŞI
                </div>
                <h3 className="font-display font-bold text-xl text-white mt-0.5">
                  Şirket Kur, Fabrika Büyüt ve Her Gün Gelir Topla
                </h3>
                <p className="text-xs text-[#CBD5E1] mt-1">
                  5 stratejik sektörde 14 şirketi satın al, 10. seviyeye çıkararak holdingini büyüt.
                </p>
              </div>
              <div className="font-mono text-xs bg-[#08131C]/85 border border-[#2EE59D]/40 px-3.5 py-2 rounded-xl text-[#2EE59D] font-bold tabular-nums">
                Aktif Şirket: {Object.values(state.ownedCompanies).filter((l) => l > 0).length} / {COMPANY_ASSETS.length}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {sectors.map((sec) => (
              <button
                key={sec}
                onClick={() => setSectorFilter(sec)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  sectorFilter === sec
                    ? 'bg-[#1A3347] border-[#F8D57E]/50 text-[#F8D57E]'
                    : 'bg-[#0D1D2A] border-[#1D3547] text-[#8BA3B8] hover:text-white'
                }`}
              >
                {sec}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredCompanies.map((comp) => {
              const lvl = state.ownedCompanies[comp.id] ?? 0;
              const nextCost = getCompanyUpgradeCost(comp.baseCostTry, lvl);
              const isMax = lvl >= comp.maxLevel;
              const canAfford = state.cashTry >= nextCost;
              const sectorPhoto =
                comp.id === 'tech_datacenter'
                  ? APP_IMAGES.miningDatacenter
                  : comp.id === 'tech_brokerage'
                  ? APP_IMAGES.quantDesk
                  : comp.id === 'tech_fintech' || comp.id === 'energy_goldmine'
                  ? APP_IMAGES.bankVault
                  : comp.sector === 'Tarım & Hayvancılık'
                  ? APP_IMAGES.companyAgri
                  : comp.sector === 'İnşaat & AVM'
                  ? comp.id === 're_residence'
                    ? APP_IMAGES.holdingTower
                    : APP_IMAGES.companyMall
                  : comp.sector === 'Enerji & Maden'
                  ? comp.id === 'energy_solar'
                    ? APP_IMAGES.companyEnergy
                    : APP_IMAGES.industryComplex
                  : comp.sector === 'Savunma Sanayii'
                  ? APP_IMAGES.companyDefense
                  : APP_IMAGES.holdingTower;

              return (
                <div
                  key={comp.id}
                  className="surface-panel rounded-2xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="media-hero-dark relative h-32 w-full overflow-hidden border-b border-[#2B3139]">
                      <img
                        src={sectorPhoto}
                        alt={comp.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div className="hero-scrim-vertical absolute inset-0 bg-gradient-to-t from-[#0B0E11]/90 via-[#0B0E11]/25 to-transparent" />
                      <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 text-[11px]">
                        <span className="px-2 py-0.5 rounded-md bg-[#0B0E11]/85 border border-[#2EE59D]/40 text-[#2EE59D] font-bold">
                          {comp.sector}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[#0B0E11]/85 border border-[#FCD535]/40 font-mono font-bold text-[#FCD535] tabular-nums">
                          Sv. {lvl}/{comp.maxLevel}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 pb-2">
                      <h3 className="font-display font-bold text-base text-[#F8FAFC] flex items-center gap-2">
                        <Factory className="w-4 h-4 text-[#F8D57E] shrink-0" />
                        <span className="truncate">{comp.name}</span>
                      </h3>
                      <p className="text-xs text-[#9DB3C5] mt-1.5 leading-relaxed">
                        {comp.description}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 p-4 pt-3 border-t border-[#1D3547]">
                    <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                      <span className="font-sans text-[#8BA3B8]">Günlük Gelir</span>
                      <span className="text-[#2EE59D] font-semibold">
                        +
                        {formatMoney(
                          comp.dailyIncomeTry * Math.max(1, lvl),
                          state.currency,
                          state.usdTryRate,
                          true
                        )}
                        /gün
                      </span>
                    </div>

                    <div className="h-1.5 w-full bg-[#09151F] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#F8D57E]"
                        style={{ width: `${(lvl / comp.maxLevel) * 100}%` }}
                      />
                    </div>

                    <button
                      onClick={() => buyOrUpgradeCompany(comp.id)}
                      disabled={isMax || !canAfford}
                      className={`w-full py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer disabled:opacity-40 ${
                        isMax
                          ? 'bg-[#173042] text-[#2EE59D]'
                          : 'gold-gradient text-[#08131C]'
                      }`}
                    >
                      {isMax
                        ? 'Maksimum Seviye'
                        : lvl === 0
                        ? `Şirket Kur · ${formatMoney(nextCost, state.currency, state.usdTryRate, true)}`
                        : `Geliştir (Sv.${lvl + 1}) · ${formatMoney(nextCost, state.currency, state.usdTryRate, true)}`}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: LÜKS KOLEKSİYON MAĞAZASI (Matches Screenshot #9) */}
      {tab === 'luxury' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 bg-[#0D1D2A] border border-[#1D3547] p-1 rounded-xl">
              {(
                [
                  { id: 'yacht', label: 'Süperyat', icon: Anchor },
                  { id: 'watch', label: 'Lüks Saat', icon: Watch },
                  { id: 'jet', label: 'Özel Jet', icon: Plane },
                  { id: 'car', label: 'Süper Araç', icon: Car },
                ] as const
              ).map((c) => {
                const Icon = c.icon;
                return (
                  <button
                    key={c.id}
                    onClick={() => setLuxuryFilter(c.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                      luxuryFilter === c.id
                        ? 'bg-[#2EE59D] text-[#08131C]'
                        : 'text-[#CBD5E1] hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {c.label}
                  </button>
                );
              })}
            </div>

            <div className="text-xs font-mono text-[#F8D57E] tabular-nums">
              Koleksiyon Değeri: {formatMoney(totalLuxuryValue, state.currency, state.usdTryRate, true)}
            </div>
          </div>

          {/* Luxury Showcase Visual Hero */}
          <div className="media-hero-dark relative rounded-2xl overflow-hidden border border-[#243F54] min-h-[168px] flex items-end">
            <img
              src={
                luxuryFilter === 'yacht'
                  ? APP_IMAGES.superyacht
                  : luxuryFilter === 'watch'
                  ? APP_IMAGES.luxuryWatch
                  : luxuryFilter === 'car'
                  ? APP_IMAGES.luxurySupercar
                  : APP_IMAGES.privateJet
              }
              alt="Lüks Koleksiyon Vitrini"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#07121B]/95 via-[#07121B]/70 to-transparent" />
            <div className="relative z-10 p-5">
              <div className="text-xs font-semibold text-[#F8D57E]">
                PRESTİJ & KİRALAMA GELİRİ
              </div>
              <h3 className="font-display font-bold text-xl text-white mt-0.5">
                {luxuryFilter === 'yacht'
                  ? 'Süperyat Filosu & Marina Koleksiyonu'
                  : luxuryFilter === 'jet'
                  ? 'Özel Jet Filosu & Havacılık Prestiji'
                  : luxuryFilter === 'watch'
                  ? 'İsviçre Koleksiyon Saatleri'
                  : 'Süper Spor Araç Garajı'}
              </h3>
              <p className="text-xs text-[#CBD5E1] mt-1">
                Satın aldığın her lüks varlık kredi puanını yükseltir, günlük kiralama getirisi üretir ve dilediğinde nakde çevrilebilir.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredLuxury.map((item) => {
              const ownedCount = state.ownedLuxury[item.id] ?? 0;
              const canAfford = state.cashTry >= item.costTry;
              const previewImg =
                item.category === 'yacht'
                  ? APP_IMAGES.superyacht
                  : item.category === 'watch'
                  ? APP_IMAGES.luxuryWatch
                  : item.category === 'car'
                  ? APP_IMAGES.luxurySupercar
                  : APP_IMAGES.privateJet;

              return (
                <div
                  key={item.id}
                  className="surface-panel rounded-2xl p-4 flex flex-col justify-between gap-4"
                >
                  <div className="flex gap-4 items-center">
                    <div className="w-24 h-20 rounded-xl overflow-hidden border border-[#3B6B99]/40 relative shrink-0 bg-[#0B1722]">
                      <img
                        src={previewImg}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-[#08131C]/30 flex items-end justify-end p-1.5">
                        {item.category === 'yacht' && <Anchor className="w-3.5 h-3.5 text-[#F8D57E]" />}
                        {item.category === 'watch' && <Watch className="w-3.5 h-3.5 text-[#F8D57E]" />}
                        {item.category === 'jet' && <Plane className="w-3.5 h-3.5 text-[#F8D57E]" />}
                        {item.category === 'car' && <Car className="w-3.5 h-3.5 text-[#F8D57E]" />}
                      </div>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-semibold tracking-wider text-[#8BA3B8]">
                        {item.brand}
                      </div>
                      <div className="font-display font-bold text-base text-[#F8FAFC] truncate">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-[#9DB3C5] mt-0.5">{item.spec}</div>
                      <div className="mt-1.5 font-mono text-sm font-bold text-[#F8D57E] tabular-nums">
                        {formatMoney(item.costTry, state.currency, state.usdTryRate, true)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono text-[#9DB3C5] pt-3 border-t border-[#1D3547]">
                    <span>+{item.prestige} Prestij · Kiralama +{formatMoney(item.dailyYieldTry, state.currency, state.usdTryRate, true)}/gün</span>
                    <span className="text-[#F8FAFC] font-bold">Sende: {ownedCount}</span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => buyLuxuryItem(item.id)}
                      disabled={!canAfford}
                      className="flex-1 py-2.5 rounded-xl gold-gradient text-[#08131C] font-bold text-xs disabled:opacity-40 cursor-pointer"
                    >
                      Satın Al
                    </button>
                    {ownedCount > 0 && (
                      <button
                        onClick={() => sellLuxuryItem(item.id)}
                        className="px-4 py-2.5 rounded-xl bg-[#162C3E] border border-[#2EE59D]/40 hover:bg-[#1E3B52] text-xs font-semibold text-[#E2EDF5] cursor-pointer"
                      >
                        Sat (%{(item.resaleRatio * 100).toFixed(0)})
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: ORTAKLIK & DAVET KODU */}
      {tab === 'partners' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 surface-panel rounded-2xl p-6 space-y-5">
            <div>
              <div className="text-xs font-semibold tracking-wider text-[#2EE59D]">
                HOLDİNG DAVET KODUN
              </div>
              <div className="mt-3 flex items-center gap-2">
                {state.inviteCode.split('').map((ch, idx) => (
                  <div
                    key={idx}
                    className="w-11 h-12 rounded-xl bg-[#F8D57E] text-[#08131C] font-mono font-extrabold text-xl flex items-center justify-center"
                  >
                    {ch}
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={handleCopyInvite}
              className="w-full py-2.5 rounded-xl bg-[#162C3E] border border-[#2EE59D]/40 hover:bg-[#1D3950] text-sm font-semibold text-[#E2EDF5] flex items-center justify-center gap-2 cursor-pointer"
            >
              {copiedCode ? <Check className="w-4 h-4 text-[#2EE59D]" /> : <Copy className="w-4 h-4" />}
              {copiedCode ? 'Davet Kodu Kopyalandı!' : 'Davet Kodunu Kopyala'}
            </button>

            <p className="text-xs text-[#8BA3B8] leading-relaxed">
              Arkadaşlarını Holding ortaklığına davet et, portföy sıralamalarını karşılaştır ve topluluk
              forumunda ortak analizler yayınla.
            </p>
          </div>

          <div className="lg:col-span-7 surface-panel rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#F8D57E] font-semibold">
                <Shield className="w-4 h-4" />
                HOLDİNG ORTAKLIK STATÜSÜ
              </div>
              <h3 className="font-display font-bold text-xl text-[#F8FAFC] mt-1">
                {state.playerName} Yatırım Ortaklığı
              </h3>
              <p className="text-xs text-[#9DB3C5] mt-1.5 leading-relaxed">
                Holding seviyen yükseldikçe ve yeni şirketler kurdukça kredi puanın artar, işlem
                komisyonların düşer ve global liderlik tablosunda zirveye çıkarsın.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3 pt-4 border-t border-[#1D3547] font-mono tabular-nums">
              <div>
                <div className="text-[11px] font-sans text-[#8BA3B8]">ŞİRKET SAYISI</div>
                <div className="text-lg font-bold text-[#F8FAFC] mt-0.5">
                  {Object.values(state.ownedCompanies).filter((l) => l > 0).length} / {COMPANY_ASSETS.length}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-sans text-[#8BA3B8]">AKTİF EKİP (İK)</div>
                <div className="text-lg font-bold text-[#F8D57E] mt-0.5">
                  {state.employees.length} / {state.hrSettings?.targetTeamSize ?? 4}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-sans text-[#8BA3B8]">KREDİ PUANI</div>
                <div className="text-lg font-bold text-[#2EE59D] mt-0.5">
                  {state.creditScore} / 1000
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
