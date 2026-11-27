import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Building2,
  Crown,
  Globe2,
  Layers,
  MapPin,
  Rocket,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import {
  GLOBAL_CITY_ASSETS,
  VC_STARTUP_CATALOG,
  getGlobalCityAssetCost,
} from '../data/holdingExpansion';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { GlobalCityAssetDef } from '../types';
import { formatMoney } from '../utils/formatters';

interface TycoonGlobalExpansionViewProps {
  engine: GameEngine;
  mode: 'globalCities' | 'vc';
}

const CITIES: ('all' | GlobalCityAssetDef['city'])[] = [
  'all',
  'İstanbul',
  'Dubai',
  'Londra',
  'New York',
  'Tokyo',
  'Zürih',
];

const CITY_LABELS_EN: Record<string, string> = {
  all: 'All Capitals',
  İstanbul: 'Istanbul',
  Dubai: 'Dubai',
  Londra: 'London',
  'New York': 'New York',
  Tokyo: 'Tokyo',
  Zürih: 'Zurich',
};

const CITY_SKYLINE_IMAGES: Record<GlobalCityAssetDef['city'], string> = {
  İstanbul: APP_IMAGES.cityIstanbul,
  Dubai: APP_IMAGES.cityDubai,
  Londra: APP_IMAGES.cityLondon,
  'New York': APP_IMAGES.cityNewYork,
  Tokyo: APP_IMAGES.cityTokyo,
  Zürih: APP_IMAGES.cityZurich,
};

const STAGE_ORDER = ['Seed', 'Series A', 'Series B', 'Unicorn IPO'] as const;

export const TycoonGlobalExpansionView: React.FC<TycoonGlobalExpansionViewProps> = ({
  engine,
  mode,
}) => {
  const { t, lang } = useAppSettings();
  const {
    state,
    buyOrUpgradeGlobalCityAsset,
    investInVcStartup,
    advanceVcRound,
    exitVcInvestment,
  } = engine;

  const [cityFilter, setCityFilter] = useState<'all' | GlobalCityAssetDef['city']>('all');

  // Global Cities Aggregates
  const globalCityStats = useMemo(() => {
    const ownedMap = state.globalCityAssets ?? {};
    let totalLevels = 0;
    let totalDailyYieldTry = 0;
    let totalPrestige = 0;
    for (const def of GLOBAL_CITY_ASSETS) {
      const lvl = ownedMap[def.id] ?? 0;
      if (lvl > 0) {
        totalLevels += lvl;
        totalDailyYieldTry += def.dailyYieldTry * lvl;
        totalPrestige += def.prestige * lvl;
      }
    }
    return { totalLevels, totalDailyYieldTry, totalPrestige };
  }, [state.globalCityAssets]);

  const filteredCityAssets = useMemo(
    () =>
      cityFilter === 'all'
        ? GLOBAL_CITY_ASSETS
        : GLOBAL_CITY_ASSETS.filter((a) => a.city === cityFilter),
    [cityFilter]
  );

  // Venture Capital Aggregates
  const vcPortfolio = state.vcInvestments ?? [];
  const vcStats = useMemo(() => {
    const invested = vcPortfolio.reduce((s, v) => s + v.investedTry, 0);
    const current = vcPortfolio.reduce((s, v) => s + v.currentValueTry, 0);
    const pnl = current - invested;
    const roiPct = invested > 0 ? (pnl / invested) * 100 : 0;
    return { invested, current, pnl, roiPct };
  }, [vcPortfolio]);

  if (mode === 'globalCities') {
    return (
      <div className="space-y-5 animate-page-enter">
        {/* Global Cities Megaprojects Hero */}
        <div className="media-hero-dark relative rounded-2xl overflow-hidden border border-[#2B3139] min-h-[185px] flex flex-col justify-end p-5 sm:p-6">
          <img
            src={cityFilter === 'all' ? APP_IMAGES.cityIstanbul : CITY_SKYLINE_IMAGES[cityFilter]}
            alt={t('Küresel Şehirler Megaprojeleri', 'Global Cities Megaprojects')}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover transition-all duration-500"
          />
          <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/82 to-[#0B0E11]/45" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold tracking-wider uppercase text-[#FCD535] flex flex-wrap items-center gap-2">
                <span>{t('KÜRESEL TYCOON İMPARATORLUĞU', 'GLOBAL TYCOON EMPIRE')}</span>
                <span className="text-slate-500">·</span>
                <span className="text-[#0ECB81]">
                  6 {t('FİNANS BAŞKENTİ', 'WORLD CAPITALS')} · 18 {t('MEGAPROJE', 'LANDMARKS')}
                </span>
              </div>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white">
                {t(
                  'İstanbul, Dubai, Londra, New York, Tokyo & Zürih Yatırımları',
                  'Istanbul, Dubai, London, New York, Tokyo & Zurich Megaprojects'
                )}
              </h2>
              <p className="text-xs sm:text-sm text-slate-200/90 max-w-2xl">
                {t(
                  'Dünyanın 6 dev finans merkezinde gökdelenler, süperyat marinaları, AI süper bilgisayar kampüsleri ve altın kasaları inşa et; her tesisi Sv.10 seviyesine yükselt.',
                  'Acquire and upgrade 18 iconic landmarks across 6 financial capitals up to Lv.10 for compounding daily passive revenue and holding prestige.'
                )}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 font-mono tabular-nums shrink-0">
              <div className="px-3 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-sm">
                <div className="font-sans text-[10px] text-slate-300">
                  {t('Günlük Gelir', 'Daily Yield')}
                </div>
                <div className="text-xs sm:text-sm font-extrabold text-[#0ECB81]">
                  +{formatMoney(globalCityStats.totalDailyYieldTry, state.currency, state.usdTryRate, true)}
                </div>
              </div>
              <div className="px-3 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-sm">
                <div className="font-sans text-[10px] text-slate-300">
                  {t('Toplam Seviye', 'Total Levels')}
                </div>
                <div className="text-xs sm:text-sm font-extrabold text-[#FCD535]">
                  {globalCityStats.totalLevels} / {GLOBAL_CITY_ASSETS.length * 10}
                </div>
              </div>
              <div className="px-3 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-sm">
                <div className="font-sans text-[10px] text-slate-300">
                  {t('Prestij Puanı', 'Prestige')}
                </div>
                <div className="text-xs sm:text-sm font-extrabold text-sky-300">
                  +{globalCityStats.totalPrestige.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* City Selector Bar */}
        <div className="flex flex-wrap items-center gap-2 bg-[#181A20] border border-[#2B3139] rounded-2xl p-3">
          {CITIES.map((city) => {
            const active = cityFilter === city;
            const cityOwnedCount =
              city === 'all'
                ? globalCityStats.totalLevels
                : GLOBAL_CITY_ASSETS.filter((a) => a.city === city).reduce(
                    (s, a) => s + (state.globalCityAssets?.[a.id] ?? 0),
                    0
                  );
            return (
              <button
                key={city}
                type="button"
                onClick={() => setCityFilter(city)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  active
                    ? 'gold-gradient text-[#0B0E11] shadow-sm'
                    : 'bg-[#0B0E11] border border-[#2B3139] text-[#EAECEF] hover:border-[#FCD535]/60'
                }`}
              >
                {city === 'all' ? (
                  <Globe2 className="w-3.5 h-3.5" />
                ) : (
                  <MapPin className="w-3.5 h-3.5" />
                )}
                <span>{lang === 'en' ? CITY_LABELS_EN[city] : city === 'all' ? 'Tüm Şehirler' : city}</span>
                {cityOwnedCount > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono tabular-nums ${
                      active ? 'bg-[#0B0E11]/20 text-[#0B0E11]' : 'bg-[#181A20] text-[#FCD535]'
                    }`}
                  >
                    Sv.{cityOwnedCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* 18 Photographic Megaproject Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredCityAssets.map((asset) => {
            const lvl = state.globalCityAssets?.[asset.id] ?? 0;
            const isMax = lvl >= asset.maxLevel;
            const nextCost = getGlobalCityAssetCost(asset.baseCostTry, lvl);
            const canAfford = !isMax && state.cashTry >= nextCost;
            const imgSrc =
              CITY_SKYLINE_IMAGES[asset.city] ??
              APP_IMAGES[asset.imageKey as keyof typeof APP_IMAGES] ??
              APP_IMAGES.tycoonSkyline;
            const currentDaily = asset.dailyYieldTry * lvl;

            return (
              <div
                key={asset.id}
                className={`rounded-2xl bg-[#181A20] border overflow-hidden flex flex-col justify-between transition-colors ${
                  lvl > 0 ? 'border-[#FCD535]/45' : 'border-[#2B3139]'
                }`}
              >
                <div>
                  {/* Photographic Header */}
                  <div className="media-hero-dark relative h-36 p-4 flex flex-col justify-between">
                    <img
                      src={imgSrc}
                      alt={lang === 'en' ? asset.nameEn : asset.nameTr}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div className="hero-scrim absolute inset-0 bg-gradient-to-t from-[#0B0E11]/95 via-[#0B0E11]/55 to-[#0B0E11]/25" />

                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-[#0B0E11]/85 border border-white/15 text-[10px] font-bold text-[#FCD535] flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {lang === 'en' ? CITY_LABELS_EN[asset.city] : asset.city}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-extrabold tabular-nums ${
                          isMax
                            ? 'bg-[#0ECB81] text-[#0B0E11]'
                            : lvl > 0
                            ? 'bg-[#FCD535] text-[#0B0E11]'
                            : 'bg-[#0B0E11]/85 text-slate-200 border border-white/15'
                        }`}
                      >
                        {t('Sv.', 'Lv.')}{lvl} / {asset.maxLevel}
                      </span>
                    </div>

                    <div className="relative z-10">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                        {lang === 'en' ? asset.sectorEn : asset.sectorTr}
                      </div>
                      <h3 className="font-display font-extrabold text-sm sm:text-base text-white leading-snug">
                        {lang === 'en' ? asset.nameEn : asset.nameTr}
                      </h3>
                    </div>
                  </div>

                  {/* Metrics & 10-Level Progress Strip */}
                  <div className="p-4 space-y-3">
                    <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] text-[11px] font-mono tabular-nums">
                      <div>
                        <div className="font-sans text-[10px] text-[#848E9C]">
                          {t('Birim Getiri', 'Yield / Lv')}
                        </div>
                        <div className="font-extrabold text-[#0ECB81]">
                          +{formatMoney(asset.dailyYieldTry, state.currency, state.usdTryRate, true)}
                        </div>
                      </div>
                      <div>
                        <div className="font-sans text-[10px] text-[#848E9C]">
                          {t('Mevcut Akış', 'Current')}
                        </div>
                        <div className="font-extrabold text-white">
                          {formatMoney(currentDaily, state.currency, state.usdTryRate, true)}/{t('g', 'd')}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-sans text-[10px] text-[#848E9C]">
                          {t('Prestij', 'Prestige')}
                        </div>
                        <div className="font-extrabold text-[#FCD535]">+{asset.prestige}</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-10 gap-1">
                      {Array.from({ length: asset.maxLevel }).map((_, i) => (
                        <div
                          key={i}
                          className="h-1.5 rounded-full transition-colors"
                          style={{
                            backgroundColor: i < lvl ? '#FCD535' : '#2B3139',
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Invest / Upgrade Action */}
                <div className="p-4 pt-0">
                  <button
                    type="button"
                    disabled={isMax || !canAfford}
                    onClick={() => buyOrUpgradeGlobalCityAsset(asset.id)}
                    className={`w-full py-2.5 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                      isMax
                        ? 'bg-[#0ECB81]/15 text-[#0ECB81] border border-[#0ECB81]/40'
                        : canAfford
                        ? 'gold-gradient text-[#0B0E11] hover:brightness-105'
                        : 'bg-[#0B0E11] border border-[#2B3139] text-[#848E9C]'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    {isMax
                      ? t('Maksimum Seviye (Sv.10)', 'Maxed Out (Lv.10)')
                      : lvl === 0
                      ? `${t('Satın Al', 'Acquire')} · ${formatMoney(nextCost, state.currency, state.usdTryRate, true)}`
                      : `${t('Yükselt', 'Upgrade')} Lv.${lvl + 1} · ${formatMoney(nextCost, state.currency, state.usdTryRate, true)}`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // MODE 2: VENTURE CAPITAL & STARTUP INCUBATOR
  return (
    <div className="space-y-5 animate-page-enter">
      {/* VC Campus Hero */}
      <div className="media-hero-dark relative rounded-2xl overflow-hidden border border-[#2B3139] min-h-[185px] flex flex-col justify-end p-5 sm:p-6">
        <img
          src={APP_IMAGES.vcCampus}
          alt={t('Girişim Sermayesi & Startup Kuluçka Merkezi', 'Venture Capital & Startup Incubator')}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/82 to-[#0B0E11]/45" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold tracking-wider uppercase text-[#FCD535] flex flex-wrap items-center gap-2">
              <span>{t('GİRİŞİM SERMAYESİ (VC) FONU', 'VENTURE CAPITAL & INCUBATOR')}</span>
              <span className="text-slate-500">·</span>
              <span className="text-purple-300">SEED → SERIES A → SERIES B → UNICORN IPO</span>
            </div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white">
              {t(
                'AI, Fintek, Uzay & Kuantum Startup Yatırımları (19x’e Kadar Çıkış)',
                'Back AI, Fintech, SpaceTech & Quantum Startups up to 19x Unicorn Exits'
              )}
            </h2>
            <p className="text-xs sm:text-sm text-slate-200/90 max-w-2xl">
              {t(
                'Tohum turunda gelecek vadeden girişimlere ortak ol, Series A/B turlarına katılarak değerlemeyi katla ve Unicorn halka arzında nakit çıkış yap.',
                'Invest in early-stage Seed startups, join Series A/B follow-on rounds to multiply valuation, and exit to cash at Unicorn IPO.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 font-mono tabular-nums shrink-0">
            <div className="px-3 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-sm">
              <div className="font-sans text-[10px] text-slate-300">
                {t('VC Portföy Değeri', 'VC Portfolio Value')}
              </div>
              <div className="text-xs sm:text-sm font-extrabold text-white">
                {formatMoney(vcStats.current, state.currency, state.usdTryRate, true)}
              </div>
            </div>
            <div className="px-3 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-sm">
              <div className="font-sans text-[10px] text-slate-300">
                {t('Toplam Getiri', 'Unrealized ROI')}
              </div>
              <div
                className={`text-xs sm:text-sm font-extrabold ${
                  vcStats.pnl >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                }`}
              >
                {vcStats.pnl >= 0 ? '+' : ''}
                {vcStats.roiPct.toFixed(1)}%
              </div>
            </div>
            <div className="px-3 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-sm">
              <div className="font-sans text-[10px] text-slate-300">
                {t('Aktif Girişim', 'Active Deals')}
              </div>
              <div className="text-xs sm:text-sm font-extrabold text-[#FCD535]">
                {vcPortfolio.length} Startup
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Active VC Portfolio */}
      {vcPortfolio.length > 0 && (
        <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display font-extrabold text-base text-white flex items-center gap-2">
                <Crown className="w-4 h-4 text-[#FCD535]" />
                {t('Aktif VC Portföyün', 'Your Active VC Portfolio')} ({vcPortfolio.length})
              </h3>
              <p className="text-xs text-[#848E9C]">
                {t(
                  'Her oyun gününde girişimlerinin değerlemesi piyasa ivmesine göre büyür. Sonraki tura katıl veya kârını nakde çevir!',
                  'Portfolio valuations grow dynamically each game day. Lead follow-on rounds or exit to treasury cash anytime.'
                )}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {vcPortfolio.map((inv) => {
              const pnl = inv.currentValueTry - inv.investedTry;
              const roi = inv.investedTry > 0 ? (pnl / inv.investedTry) * 100 : 0;
              const stageIdx = STAGE_ORDER.indexOf(inv.stage);
              const isUnicorn = inv.stage === 'Unicorn IPO';
              const followOnCost = Math.round(inv.investedTry * 0.45);
              const canFollowOn = !isUnicorn && state.cashTry >= followOnCost;

              return (
                <div
                  key={inv.id}
                  className="p-4 rounded-2xl bg-[#0B0E11] border border-[#2B3139] space-y-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="px-2 py-0.5 rounded-md text-[10px] font-bold"
                          style={{
                            backgroundColor: `${inv.accent}22`,
                            color: inv.accent,
                          }}
                        >
                          {inv.sector}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[#FCD535]/15 text-[#FCD535] font-mono text-[10px] font-extrabold">
                          {inv.stage}
                        </span>
                      </div>
                      <h4 className="font-display font-extrabold text-base text-white mt-1">
                        {inv.name}
                      </h4>
                    </div>

                    <div className="text-right font-mono tabular-nums">
                      <div className="text-sm font-extrabold text-white">
                        {formatMoney(inv.currentValueTry, state.currency, state.usdTryRate, true)}
                      </div>
                      <div
                        className={`text-xs font-bold ${
                          pnl >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                        }`}
                      >
                        {pnl >= 0 ? '+' : ''}
                        {roi.toFixed(1)}% ({pnl >= 0 ? '+' : ''}
                        {formatMoney(pnl, state.currency, state.usdTryRate, true)})
                      </div>
                    </div>
                  </div>

                  {/* Stage Progress Bar */}
                  <div className="grid grid-cols-4 gap-1.5">
                    {STAGE_ORDER.map((st, idx) => (
                      <div key={st} className="space-y-1">
                        <div
                          className="h-1.5 rounded-full"
                          style={{
                            backgroundColor: idx <= stageIdx ? inv.accent : '#2B3139',
                          }}
                        />
                        <div
                          className={`text-[9px] font-mono text-center truncate ${
                            idx <= stageIdx ? 'text-white font-bold' : 'text-[#5E6673]'
                          }`}
                        >
                          {st}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      disabled={isUnicorn || !canFollowOn}
                      onClick={() => advanceVcRound(inv.id)}
                      className={`py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                        isUnicorn
                          ? 'bg-[#181A20] border border-[#2B3139] text-[#848E9C]'
                          : canFollowOn
                          ? 'gold-gradient text-[#0B0E11]'
                          : 'bg-[#181A20] border border-[#2B3139] text-[#848E9C]'
                      }`}
                    >
                      <Rocket className="w-3.5 h-3.5" />
                      {isUnicorn
                        ? t('Unicorn Zirvesi!', 'Unicorn Reached!')
                        : `${t('Sonraki Tur', 'Next Round')} (${formatMoney(followOnCost, state.currency, state.usdTryRate, true)})`}
                    </button>

                    <button
                      type="button"
                      onClick={() => exitVcInvestment(inv.id)}
                      className="py-2 px-3 rounded-xl bg-[#0ECB81] hover:bg-[#12DF8F] text-[#0B0E11] text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" />
                      {t('Çıkış Yap (Nakit)', 'Exit to Cash')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Startup Deal Flow Catalog */}
      <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-extrabold text-base text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#FCD535]" />
              {t('Yeni Nesil Startup Deal Flow (Tohum Turu)', 'Curated Startup Deal Flow (Seed Stage)')}
            </h3>
            <p className="text-xs text-[#848E9C]">
              {t(
                'Yüksek büyüme potansiyelli derin teknoloji girişimlerine erken aşamada ortak ol.',
                'Back vetted high-upside deep-tech startups at Seed valuation before institutional rounds.'
              )}
            </p>
          </div>
          <span className="text-xs font-mono text-[#FCD535] tabular-nums">
            {VC_STARTUP_CATALOG.length} {t('Aktif Fırsat', 'Open Deals')}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {VC_STARTUP_CATALOG.map((st) => {
            const canAfford = state.cashTry >= st.seedTicketTry;
            const heldCount = vcPortfolio.filter((v) => v.startupId === st.id).length;

            return (
              <div
                key={st.id}
                className="p-4 rounded-2xl bg-[#0B0E11] border border-[#2B3139] hover:border-[#FCD535]/50 transition-colors flex flex-col justify-between gap-3.5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold"
                      style={{
                        backgroundColor: `${st.accent}22`,
                        color: st.accent,
                      }}
                    >
                      {st.sector}
                    </span>
                    {heldCount > 0 && (
                      <span className="px-2 py-0.5 rounded-md bg-[#0ECB81]/15 text-[#0ECB81] text-[10px] font-mono font-bold">
                        {heldCount}x {t('Portföyde', 'Held')}
                      </span>
                    )}
                  </div>

                  <div>
                    <h4 className="font-display font-extrabold text-sm sm:text-base text-white">
                      {st.name}
                    </h4>
                    <p className="text-[11px] text-[#848E9C] mt-1 leading-relaxed">
                      {lang === 'en' ? st.taglineEn : st.taglineTr}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 p-2.5 rounded-xl bg-[#181A20] border border-[#2B3139] text-[10px] font-mono tabular-nums">
                    <div>
                      <div className="font-sans text-[#848E9C]">{t('Tohum', 'Seed')}</div>
                      <div className="font-bold text-white">
                        {formatMoney(st.seedTicketTry, state.currency, state.usdTryRate, true)}
                      </div>
                    </div>
                    <div>
                      <div className="font-sans text-[#848E9C]">{t('Başarı', 'Odds')}</div>
                      <div className="font-bold text-[#0ECB81]">%{st.successChancePct}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-sans text-[#848E9C]">{t('Hedef', 'Target')}</div>
                      <div className="font-bold text-[#FCD535]">{st.potentialMultiple}x</div>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => investInVcStartup(st.id)}
                  className={`w-full py-2.5 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                    canAfford
                      ? 'gold-gradient text-[#0B0E11] hover:brightness-105'
                      : 'bg-[#181A20] border border-[#2B3139] text-[#848E9C]'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  {t('Seed Turuna Yatır', 'Invest Seed')}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
