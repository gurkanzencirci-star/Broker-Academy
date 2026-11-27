import React, { useMemo, useState } from 'react';
import {
  Award,
  BellRing,
  Building2,
  CheckCircle2,
  Coins,
  FileCheck2,
  Globe,
  Landmark,
  Lock,
  Megaphone,
  PieChart,
  RefreshCw,
  Rocket,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { IpoExchange, IpoStepId, IpoUnderwriterTier } from '../types';
import { formatMoney, formatPct } from '../utils/formatters';

interface HoldingIpoViewProps {
  engine: GameEngine;
}

const UNDERWRITER_OPTIONS: {
  id: IpoUnderwriterTier;
  name: string;
  feePct: number;
  upfrontCostTry: number;
  demandLabelTr: string;
  demandLabelEn: string;
  multBonus: string;
  descTr: string;
  descEn: string;
}[] = [
  {
    id: 'local',
    name: 'Anadolu Yatırım Menkul Değerler',
    feePct: 2.5,
    upfrontCostTry: 85_000,
    demandLabelTr: '1.8x – 3.5x Talep',
    demandLabelEn: '1.8x – 3.5x Demand',
    multBonus: '+0.20x Çarpan',
    descTr: 'Düşük aracılık komisyonu ve hızlı bireysel yatırımcı dağıtımı.',
    descEn: 'Low underwriting fee with fast domestic retail distribution.',
  },
  {
    id: 'consortium',
    name: 'Boğaziçi Global Konsorsiyum',
    feePct: 3.5,
    upfrontCostTry: 150_000,
    demandLabelTr: '3.2x – 6.0x Talep',
    demandLabelEn: '3.2x – 6.0x Demand',
    multBonus: '+0.55x Çarpan',
    descTr: 'Yerli ve yabancı kurumsal fonları bir araya getiren lider konsorsiyum.',
    descEn: 'Lead consortium combining domestic and foreign institutional funds.',
  },
  {
    id: 'global',
    name: 'Wall Street & BIST Çift Kotasyon',
    feePct: 4.5,
    upfrontCostTry: 240_000,
    demandLabelTr: '5.0x – 9.4x Rekor Talep',
    demandLabelEn: '5.0x – 9.4x Oversubscribed',
    multBonus: '+1.15x Çarpan',
    descTr: 'Küresel yatırım bankası liderliği, en yüksek değerleme çarpanı ve uluslararası roadshow.',
    descEn: 'Tier-1 global investment bank bookrunner with peak valuation multiple.',
  },
];

export const HoldingIpoView: React.FC<HoldingIpoViewProps> = ({ engine }) => {
  const { t } = useAppSettings();
  const {
    state,
    ipoMetrics,
    updateIpoConfig,
    completeIpoStep,
    launchHoldingIpo,
    distributeIpoDividend,
    executeShareBuyback,
    executeSecondaryOffering,
  } = engine;

  const ipo = state.ipo;
  const [selectedTier, setSelectedTier] = useState<IpoUnderwriterTier>(
    ipo.underwriterTier ?? 'consortium'
  );
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const isListed = ipo.status === 'listed';
  const completed = ipo.completedSteps ?? [];

  // Stock price SVG chart geometry for Listed Public Company
  const chartData = useMemo(() => {
    const pts = ipo.priceHistory ?? [];
    if (pts.length < 2) return null;
    const W = 620;
    const H = 190;
    const prices = pts.map((p) => p.priceTry);
    const min = Math.min(...prices, ipo.ipoPriceTry) * 0.96;
    const max = Math.max(...prices, ipo.ipoPriceTry) * 1.04;
    const span = Math.max(0.1, max - min);
    const coords = pts.map((pt, i) => ({
      x: 16 + (i / Math.max(1, pts.length - 1)) * (W - 32),
      y: H - 20 - ((pt.priceTry - min) / span) * (H - 38),
      pt,
    }));
    const line = coords
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');
    const area = `${line} L ${coords[coords.length - 1].x.toFixed(1)} ${H - 20} L ${coords[0].x.toFixed(1)} ${H - 20} Z`;
    const ipoLineY = H - 20 - ((ipo.ipoPriceTry - min) / span) * (H - 38);
    return { W, H, coords, line, area, ipoLineY };
  }, [ipo.priceHistory, ipo.ipoPriceTry]);

  const hoveredPoint =
    chartData && hoverIdx !== null && chartData.coords[hoverIdx]
      ? chartData.coords[hoverIdx]
      : chartData
        ? chartData.coords[chartData.coords.length - 1]
        : null;

  const stages: {
    id: IpoStepId;
    stepNum: number;
    title: string;
    cost: number;
    desc: string;
    reward: string;
    icon: React.ComponentType<{ className?: string }>;
    prereq?: IpoStepId;
  }[] = [
    {
      id: 'audit',
      stepNum: 1,
      title: t('Bağımsız Finansal Denetim (UFRS / IFRS)', 'Independent Financial Audit (IFRS)'),
      cost: 120_000,
      desc: t(
        'Son 3 yıllık holding bilançosu ve iştirak gelirleri uluslararası denetim standartlarına göre sertifikalandırılır.',
        'Certify holding balance sheets and subsidiary revenues under IFRS audit standards.'
      ),
      reward: t('+0.45x Çarpan · +15 Kredi Notu · +220 XP', '+0.45x Multiple · +15 Credit · +220 XP'),
      icon: FileCheck2,
    },
    {
      id: 'underwriter',
      stepNum: 2,
      title: t('Konsorsiyum Lideri & Aracı Kurum Yetkilendirmesi', 'Lead Underwriter & Bookrunner Mandate'),
      cost:
        UNDERWRITER_OPTIONS.find((u) => u.id === selectedTier)?.upfrontCostTry ?? 150_000,
      desc: t(
        'Halka arz fiyat tespiti, talep toplama ve kurumsal dağıtımı yönetecek yatırım bankasını seç.',
        'Select the investment bank managing bookbuilding, valuation and institutional placement.'
      ),
      reward: t('Aracı Kurum Çarpanı · +12 Kredi Notu · +240 XP', 'Bank Multiple Bonus · +12 Credit · +240 XP'),
      icon: Landmark,
      prereq: 'audit',
    },
    {
      id: 'prospectus',
      stepNum: 3,
      title: t('SPK İzahname & Fiyat Tespit Raporu Onayı', 'Capital Markets Board Prospectus Approval'),
      cost: 180_000,
      desc: t(
        'Sermaye Piyasası Kurulu (SPK) izahname incelemesi, fon kullanım raporu ve halka arz fiyat aralığı tescil edilir.',
        'Official regulatory approval of IPO prospectus, use-of-proceeds and offering price range.'
      ),
      reward: t('+0.45x Çarpan · +20 Kredi Notu · +320 XP', '+0.45x Multiple · +20 Credit · +320 XP'),
      icon: ShieldCheck,
      prereq: 'underwriter',
    },
    {
      id: 'roadshow',
      stepNum: 4,
      title: t('Kurumsal Roadshow & Talep Toplama (Bookbuilding)', 'Institutional Roadshow & Bookbuilding'),
      cost: 210_000,
      desc: t(
        'İstanbul, Londra ve New York fon yöneticilerine sunum yapılır; bireysel ve kurumsal kesin talep toplanır.',
        'Present to institutional funds and close retail/institutional order bookbuilding.'
      ),
      reward: t('Rekor Talep Çarpanı · +22 Kredi Notu · Gong Kilidi Açılır', 'Oversubscription Reveal · Unlocks IPO Bell'),
      icon: Megaphone,
      prereq: 'prospectus',
    },
  ];

  return (
    <div className="space-y-5">
      {/* HERO IPO COMMAND BANNER WITH BIST GONG CEREMONY VISUAL */}
      <div className="surface-panel rounded-2xl overflow-hidden">
        <div className="media-hero-dark relative min-h-[190px] sm:min-h-[210px] flex flex-col justify-end p-5 sm:p-6">
          <img
            src={APP_IMAGES.ipoGong}
            alt="Borsa İstanbul Gong Töreni"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/80 to-[#0B0E11]/45" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="px-2.5 py-0.5 rounded-md bg-[#FCD535]/20 border border-[#FCD535]/50 text-[#FCD535] font-mono">
                  {ipo.exchange} · {ipo.ticker}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-md border text-[11px] ${
                    isListed
                      ? 'bg-[#0ECB81]/20 border-[#0ECB81]/50 text-[#0ECB81]'
                      : ipoMetrics.canLaunchIpo
                        ? 'bg-[#FCD535]/25 border-[#FCD535] text-[#FCD535]'
                        : 'bg-[#0B0E11]/75 border-white/20 text-slate-200'
                  }`}
                >
                  {isListed
                    ? t('BORSADA İŞLEM GÖRÜYOR · +%12 PRESTİJ BONUSU', 'PUBLICLY TRADED · +12% PRESTIGE BOOST')
                    : ipoMetrics.canLaunchIpo
                      ? t('BORSA GONGUNA HAZIR!', 'READY TO RING THE BELL!')
                      : `${t('HALKA ARZ HAZIRLIĞI', 'IPO READINESS')} %${ipoMetrics.readinessPct}`}
                </span>
              </div>

              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white">
                {isListed
                  ? `${state.holdingName} (${ipo.ticker}) · ${t('Halka Açık Şirket & KAP Yönetimi', 'Public Equity & Investor Relations')}`
                  : `${state.holdingName} · ${t('Halka Arza Hazırlık & BIST Gong Merkezi', 'IPO Preparation & Listing War Room')}`}
              </h2>
              <p className="text-xs text-slate-200/90 max-w-2xl">
                {isListed
                  ? t(
                      'Holdingin borsada canlı olarak fiyatlanıyor. Temettü dağıtımı, hisse geri alımı veya ikincil arz (SPO) kararlarıyla piyasa değerini ve hazineni yönet.',
                      'Your conglomerate trades live on the exchange. Drive market cap and treasury via dividends, share buybacks, or secondary offerings.'
                    )
                  : t(
                      '4 kurumsal hazırlık aşamasını tamamla, konsorsiyum liderini seç ve Borsa Gongunu çalarak milyonlarca liralık sermaye fonlaması sağla.',
                      'Complete the 4 regulatory preparation stages, appoint your lead bookrunner, and ring the bell to raise institutional equity capital.'
                    )}
              </p>
            </div>

            <div className="flex items-center gap-3 font-mono tabular-nums shrink-0">
              {/* Visual SVG Readiness / Listed Ring */}
              <div className="relative w-16 h-16 shrink-0 rounded-2xl bg-[#0B0E11]/85 border border-white/15 flex items-center justify-center">
                <svg viewBox="0 0 64 64" className="w-14 h-14 -rotate-90">
                  <circle cx="32" cy="32" r="25" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="5" />
                  <circle
                    cx="32"
                    cy="32"
                    r="25"
                    fill="none"
                    stroke={isListed ? '#0ECB81' : '#FCD535'}
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={157.08}
                    strokeDashoffset={
                      157.08 * (1 - (isListed ? 1 : Math.min(100, ipoMetrics.readinessPct) / 100))
                    }
                  />
                </svg>
                <span className="absolute text-[11px] font-extrabold text-white">
                  {isListed ? 'LIVE' : `%${ipoMetrics.readinessPct}`}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-[#0B0E11]/85 border border-white/15 text-right backdrop-blur-sm">
                <div className="text-[10px] font-sans text-slate-300">
                  {isListed ? t('Canlı Piyasa Değeri', 'Live Market Cap') : t('Tahmini Değerleme', 'Est. Valuation')}
                </div>
                <div className="text-lg font-extrabold text-[#FCD535]">
                  {formatMoney(ipoMetrics.liveMarketCapTry, state.currency, state.usdTryRate, true)}
                </div>
                <div className="text-[10px] text-[#0ECB81]">
                  {ipoMetrics.valuationMultiple.toFixed(2)}x F/K {t('Çarpanı', 'Multiple')}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
        {/* Readiness Progress Bar (Pre-IPO) OR Live Ticker Strip (Post-IPO) */}
        {!isListed ? (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#EAECEF]">
                {t('SPK & Borsa İstanbul Hazırlık İlerlemesi', 'Regulatory & Exchange Readiness')}
              </span>
              <span className="font-mono font-bold text-[#FCD535] tabular-nums">
                %{ipoMetrics.readinessPct} ({completed.length}/4 {t('Aşama', 'Stages')})
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#0B0E11] border border-[#2B3139] overflow-hidden">
              <div
                className="h-full gold-gradient transition-all duration-500"
                style={{ width: `${ipoMetrics.readinessPct}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-3 border-t border-[#2B3139] font-mono tabular-nums">
            <div className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
              <div className="text-[10px] font-sans text-[#848E9C]">{t('Hisse Fiyatı', 'Share Price')}</div>
              <div className="text-lg font-extrabold text-white mt-0.5">
                {ipo.currentPriceTry.toFixed(2)} ₺
              </div>
              <div
                className={`text-[11px] font-bold ${
                  ipoMetrics.performanceSinceIpoPct >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                }`}
              >
                {t('Arza göre', 'vs IPO')} {formatPct(ipoMetrics.performanceSinceIpoPct)}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
              <div className="text-[10px] font-sans text-[#848E9C]">{t('Kurucu Payın', 'Founder Equity')}</div>
              <div className="text-lg font-extrabold text-[#FCD535] mt-0.5">
                %{ipo.founderSharesPct.toFixed(1)}
              </div>
              <div className="text-[11px] text-[#B7BDC6]">
                {formatMoney(ipoMetrics.founderEquityValueTry, state.currency, state.usdTryRate, true)}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
              <div className="text-[10px] font-sans text-[#848E9C]">{t('Toplanan Sermaye', 'Capital Raised')}</div>
              <div className="text-lg font-extrabold text-[#0ECB81] mt-0.5">
                {formatMoney(ipo.raisedCashTry, state.currency, state.usdTryRate, true)}
              </div>
              <div className="text-[11px] text-[#848E9C]">
                {t('Halka Açık:', 'Float:')} %{(100 - ipo.founderSharesPct).toFixed(1)}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
              <div className="text-[10px] font-sans text-[#848E9C]">{t('Ortak Sayısı', 'Shareholders')}</div>
              <div className="text-lg font-extrabold text-[#38BDF8] mt-0.5">
                {ipo.publicInvestorsCount.toLocaleString('tr-TR')}
              </div>
              <div className="text-[11px] text-[#848E9C]">
                {ipo.demandMultiple.toFixed(2)}x {t('Arz Talebi', 'Demand')}
              </div>
            </div>

            <div className="col-span-2 sm:col-span-1 p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
              <div className="text-[10px] font-sans text-[#848E9C]">{t('Analist Konsensüsü', 'Analyst Rating')}</div>
              <div
                className={`text-lg font-extrabold mt-0.5 ${
                  ipo.analystRating === 'GÜÇLÜ AL' || ipo.analystRating === 'AL'
                    ? 'text-[#0ECB81]'
                    : 'text-[#FCD535]'
                }`}
              >
                {ipo.analystRating}
              </div>
              <div className="text-[11px] text-[#848E9C]">
                {t('Temettü:', 'Divs:')} {formatMoney(ipo.totalDividendsPaidTry, state.currency, state.usdTryRate, true)}
              </div>
            </div>
          </div>
        )}
        </div>
      </div>

      {/* PRE-IPO PREPARATION & STRUCTURING WORKSPACE */}
      {!isListed ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* LEFT 7 COLS: 4-STAGE ROADMAP */}
          <div className="xl:col-span-7 space-y-3">
            {stages.map((st) => {
              const Icon = st.icon;
              const isDone = completed.includes(st.id);
              const locked = Boolean(st.prereq && !completed.includes(st.prereq));
              const canAfford = state.cashTry >= st.cost;

              return (
                <div
                  key={st.id}
                  className={`surface-panel rounded-2xl p-4 sm:p-5 space-y-3 transition-all ${
                    isDone
                      ? 'border-[#0ECB81]/50'
                      : locked
                        ? 'opacity-70'
                        : 'border-[#FCD535]/40'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isDone
                            ? 'bg-[#0ECB81]/15 text-[#0ECB81] border border-[#0ECB81]/40'
                            : locked
                              ? 'bg-[#1E2329] text-[#5E6673] border border-[#2B3139]'
                              : 'gold-gradient text-[#0B0E11]'
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : locked ? (
                          <Lock className="w-4 h-4" />
                        ) : (
                          <Icon className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-mono font-bold uppercase text-[#FCD535]">
                            {t('AŞAMA', 'STAGE')} {st.stepNum}/4
                          </span>
                          {isDone && (
                            <span className="text-[10px] font-bold text-[#0ECB81]">
                              ✓ {t('ONAYLANDI', 'APPROVED')}
                            </span>
                          )}
                        </div>
                        <h3 className="font-display font-bold text-base text-[#EAECEF] mt-0.5">
                          {st.title}
                        </h3>
                        <p className="text-xs text-[#848E9C] mt-1 leading-relaxed">{st.desc}</p>
                        <div className="text-[11px] font-semibold text-[#0ECB81] mt-1.5">
                          {st.reward}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 flex flex-col items-end gap-1.5">
                      <div className="font-mono text-xs font-bold text-[#EAECEF] tabular-nums">
                        {formatMoney(st.cost, state.currency, state.usdTryRate, true)}
                      </div>
                      {!isDone && (
                        <button
                          type="button"
                          disabled={locked || !canAfford}
                          onClick={() =>
                            completeIpoStep(
                              st.id,
                              st.id === 'underwriter' ? selectedTier : undefined
                            )
                          }
                          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                            !locked && canAfford
                              ? 'gold-gradient text-[#0B0E11]'
                              : 'bg-[#1E2329] border border-[#2B3139] text-[#848E9C]'
                          }`}
                        >
                          {locked
                            ? t('Kilitli', 'Locked')
                            : !canAfford
                              ? t('Yetersiz Kasa', 'Low Cash')
                              : t('Aşamayı Tamamla', 'Complete Stage')}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Underwriter Bank Picker inside Stage 2 */}
                  {st.id === 'underwriter' && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-2 border-t border-[#2B3139]">
                      {UNDERWRITER_OPTIONS.map((bank) => {
                        const active = (isDone ? ipo.underwriterTier : selectedTier) === bank.id;
                        return (
                          <button
                            key={bank.id}
                            type="button"
                            disabled={isDone}
                            onClick={() => setSelectedTier(bank.id)}
                            className={`p-3 rounded-xl border text-left space-y-1 transition-all cursor-pointer disabled:cursor-default ${
                              active
                                ? 'bg-[#1E2329] border-[#FCD535] text-[#EAECEF]'
                                : 'bg-[#0B0E11] border-[#2B3139] text-[#B7BDC6] hover:border-[#474D57]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold text-xs text-[#EAECEF] leading-tight">
                                {bank.name}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-[10px] font-mono tabular-nums pt-0.5">
                              <span className="text-[#FCD535] font-bold">{bank.multBonus}</span>
                              <span className="text-[#848E9C]">%{bank.feePct} {t('Kom.', 'Fee')}</span>
                            </div>
                            <div className="text-[10px] text-[#0ECB81] font-semibold">
                              {t(bank.demandLabelTr, bank.demandLabelEn)}
                            </div>
                            <div className="text-[10px] text-[#848E9C] leading-snug">
                              {t(bank.descTr, bank.descEn)}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Bookbuilding Results Banner inside Stage 4 */}
                  {st.id === 'roadshow' && isDone && ipo.demandMultiple > 0 && (
                    <div className="p-3 rounded-xl bg-[#0ECB81]/10 border border-[#0ECB81]/35 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 text-[#0ECB81] font-bold">
                        <Sparkles className="w-4 h-4" />
                        <span>
                          {t('Talep Toplama Sonucu:', 'Bookbuilding Result:')}{' '}
                          {ipo.demandMultiple.toFixed(2)}x {t('Rekor Talep!', 'Oversubscribed!')}
                        </span>
                      </div>
                      <span className="font-mono text-[#EAECEF] tabular-nums">
                        {ipo.publicInvestorsCount.toLocaleString('tr-TR')}{' '}
                        {t('Yatırımcı Başvurusu', 'Investor Orders')}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* RIGHT 5 COLS: STRUCTURING, VALUATION & GONG CTA */}
          <div className="xl:col-span-5 space-y-4">
            <div className="surface-panel rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-base text-[#EAECEF] flex items-center gap-2">
                  <PieChart className="w-4 h-4 text-[#FCD535]" />
                  {t('Halka Arz Yapılandırma & Değerleme', 'IPO Structuring & Valuation')}
                </h3>
                <span className="font-mono text-xs text-[#FCD535] font-bold">
                  10M {t('Pay', 'Shares')}
                </span>
              </div>

              {/* Ticker & Exchange Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1 text-xs">
                  <span className="text-[#848E9C] font-semibold">
                    {t('Borsa Kodu (Ticker)', 'Stock Ticker')}
                  </span>
                  <input
                    type="text"
                    maxLength={5}
                    value={ipo.ticker}
                    onChange={(e) => updateIpoConfig({ ticker: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#0B0E11] border border-[#2B3139] focus:border-[#FCD535] font-mono font-extrabold text-sm text-[#FCD535] uppercase tracking-widest focus:outline-none"
                  />
                </label>

                <label className="space-y-1 text-xs">
                  <span className="text-[#848E9C] font-semibold">
                    {t('Hedef Pazar', 'Target Exchange')}
                  </span>
                  <select
                    value={ipo.exchange}
                    onChange={(e) =>
                      updateIpoConfig({ exchange: e.target.value as IpoExchange })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#0B0E11] border border-[#2B3139] focus:border-[#FCD535] text-xs font-bold text-[#EAECEF] focus:outline-none cursor-pointer"
                  >
                    <option value="BIST Yıldız Pazar">BIST Yıldız Pazar (+0.35x)</option>
                    <option value="BIST Ana Pazar">BIST Ana Pazar (+0.10x)</option>
                    <option value="NASDAQ Dual">NASDAQ Çift Kotasyon (+0.85x)</option>
                  </select>
                </label>
              </div>

              {/* Public Float Ratio Slider */}
              <div className="space-y-2 p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#EAECEF] font-semibold">
                    {t('Halka Açıklık Oranı (Float)', 'Public Float Ratio')}
                  </span>
                  <span className="font-mono font-bold text-[#FCD535] tabular-nums">
                    %{ipo.floatPct} {t('Halka Açık', 'Public')} · %{100 - ipo.floatPct}{' '}
                    {t('Kurucu', 'Founder')}
                  </span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={49}
                  step={1}
                  value={ipo.floatPct}
                  onChange={(e) => updateIpoConfig({ floatPct: Number(e.target.value) })}
                  className="w-full accent-[#FCD535] cursor-pointer"
                />
                <div className="h-2 w-full rounded-full overflow-hidden flex bg-[#1E2329]">
                  <div
                    className="h-full bg-[#FCD535]"
                    style={{ width: `${100 - ipo.floatPct}%` }}
                  />
                  <div
                    className="h-full bg-[#0ECB81]"
                    style={{ width: `${ipo.floatPct}%` }}
                  />
                </div>
              </div>

              {/* Financial Valuation Breakdown */}
              <div className="space-y-2 p-3.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] font-mono tabular-nums text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-sans text-[#848E9C]">{t('Şirket Değerlemesi', 'Enterprise Valuation')}</span>
                  <span className="font-bold text-[#EAECEF]">
                    {formatMoney(ipoMetrics.preMoneyValuationTry, state.currency, state.usdTryRate, true)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-sans text-[#848E9C]">{t('Halka Arz Pay Fiyatı', 'Est. Offer Price / Share')}</span>
                  <span className="font-bold text-[#EAECEF]">
                    {ipoMetrics.estimatedOfferPriceTry.toFixed(2)} ₺
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-sans text-[#848E9C]">
                    {t('Brüt Arz Büyüklüğü', 'Gross Offering')} (%{ipo.floatPct})
                  </span>
                  <span className="text-[#B7BDC6]">
                    {formatMoney(ipoMetrics.grossProceedsTry, state.currency, state.usdTryRate, true)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-sans text-[#848E9C]">
                    {t('Konsorsiyum Komisyonu', 'Underwriter Fee')} (%{ipoMetrics.underwriterFeePct})
                  </span>
                  <span className="text-[#F6465D]">
                    -{formatMoney(ipoMetrics.underwriterFeeTry, state.currency, state.usdTryRate, true)}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#2B3139] flex items-center justify-between text-sm">
                  <span className="font-sans font-bold text-[#0ECB81]">
                    {t('Hazineye Girecek Net Nakit', 'Net Cash Proceeds')}
                  </span>
                  <span className="font-extrabold text-[#0ECB81]">
                    +{formatMoney(ipoMetrics.netProceedsTry, state.currency, state.usdTryRate, true)}
                  </span>
                </div>
              </div>

              {/* SPK Eligibility Checklist */}
              <div className="space-y-1.5 text-xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#848E9C]">
                  {t('SPK Halka Arz Uygunluk Kriterleri', 'SPK Listing Eligibility Checklist')}
                </div>
                {[
                  {
                    ok: ipoMetrics.netWorthOk,
                    label: t('Asgari 500.000 ₺ Net Servet / Özkaynak', 'Minimum ₺500K Net Equity'),
                  },
                  {
                    ok: ipoMetrics.creditOk,
                    label: t('Kurumsal Kredi Notu ≥ 650', 'Corporate Credit Score ≥ 650'),
                  },
                  {
                    ok: ipoMetrics.debtOk,
                    label: t('Borç / Varlık Oranı ≤ %65', 'Debt-to-Asset Ratio ≤ 65%'),
                  },
                  {
                    ok: ipoMetrics.allStepsDone,
                    label: t('4 Hazırlık Aşaması & Talep Toplama Onayı', 'All 4 Preparation & Bookbuilding Stages'),
                  },
                ].map((c) => (
                  <div
                    key={c.label}
                    className={`px-3 py-1.5 rounded-lg border flex items-center justify-between ${
                      c.ok
                        ? 'bg-[#0ECB81]/10 border-[#0ECB81]/30 text-[#0ECB81]'
                        : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C]'
                    }`}
                  >
                    <span>{c.label}</span>
                    <span className="font-mono font-bold text-[11px]">
                      {c.ok ? '✓ OK' : '…'}
                    </span>
                  </div>
                ))}
              </div>

              {/* RING THE IPO BELL CTA */}
              <button
                type="button"
                disabled={!ipoMetrics.canLaunchIpo}
                onClick={launchHoldingIpo}
                className={`w-full py-3.5 px-4 rounded-xl font-display font-extrabold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  ipoMetrics.canLaunchIpo
                    ? 'gold-gradient text-[#0B0E11] shadow-lg hover:brightness-105'
                    : 'bg-[#1E2329] border border-[#2B3139] text-[#848E9C]'
                }`}
              >
                <BellRing className="w-5 h-5" />
                {ipoMetrics.canLaunchIpo
                  ? t(
                      `BORSA GONGUNU ÇAL · ${ipo.ticker} HALKA ARZ ET`,
                      `RING THE BELL · LIST ${ipo.ticker} NOW`
                    )
                  : t('4 Aşamayı Tamamlayarak Gongu Aç', 'Complete All 4 Stages to Ring the Bell')}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* POST-IPO LISTED PUBLIC COMPANY CONTROL ROOM */
        <div className="space-y-5">
          {/* Interactive Share Price Performance Chart */}
          <div className="surface-panel rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-base text-[#EAECEF] flex items-center gap-2">
                  <Globe className="w-4 h-4 text-[#0ECB81]" />
                  {ipo.ticker}.IS · {t('Canlı Borsa Hisse Performansı', 'Live Listed Stock Performance')}
                </h3>
                <p className="text-[11px] text-[#848E9C]">
                  {t(
                    'Her iş gününde canlı BIST100 endeksi, holding kârlılığı ve KAP kararlarına göre (±%10 tavan/taban bandında) fiyatlanır.',
                    'Updates every trading day driven by live BIST100 performance, holding profitability, and corporate actions.'
                  )}
                </p>
              </div>
              {hoveredPoint && (
                <div className="px-3 py-1.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] font-mono text-xs tabular-nums">
                  <span className="text-[#848E9C]">{t('Gün', 'Day')} {hoveredPoint.pt.day}: </span>
                  <strong className="text-[#FCD535]">{hoveredPoint.pt.priceTry.toFixed(2)} ₺</strong>
                </div>
              )}
            </div>

            {chartData && (
              <div className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
                <svg
                  viewBox={`0 0 ${chartData.W} ${chartData.H}`}
                  className="w-full h-[200px] select-none"
                  onMouseLeave={() => setHoverIdx(null)}
                >
                  {/* IPO Offering Price Reference Line */}
                  <line
                    x1={16}
                    x2={chartData.W - 16}
                    y1={chartData.ipoLineY}
                    y2={chartData.ipoLineY}
                    stroke="#FCD535"
                    strokeDasharray="4 4"
                    strokeWidth={1.1}
                    opacity={0.7}
                  />
                  <text
                    x={chartData.W - 18}
                    y={Math.max(12, chartData.ipoLineY - 5)}
                    textAnchor="end"
                    fill="#FCD535"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {t('Arz Fiyatı:', 'IPO:')} {ipo.ipoPriceTry.toFixed(2)} ₺
                  </text>

                  <path
                    d={chartData.area}
                    fill={
                      ipoMetrics.performanceSinceIpoPct >= 0
                        ? 'rgba(14,203,129,0.18)'
                        : 'rgba(246,70,93,0.18)'
                    }
                  />
                  <path
                    d={chartData.line}
                    fill="none"
                    stroke={ipoMetrics.performanceSinceIpoPct >= 0 ? '#0ECB81' : '#F6465D'}
                    strokeWidth={2.4}
                    strokeLinecap="round"
                  />

                  {chartData.coords.map((c, idx) => (
                    <circle
                      key={`pt_${idx}`}
                      cx={c.x}
                      cy={c.y}
                      r={hoverIdx === idx ? 4.5 : 2.5}
                      fill={
                        hoverIdx === idx
                          ? '#FCD535'
                          : ipoMetrics.performanceSinceIpoPct >= 0
                            ? '#0ECB81'
                            : '#F6465D'
                      }
                      className="cursor-pointer"
                      onMouseEnter={() => setHoverIdx(idx)}
                    />
                  ))}
                </svg>
              </div>
            )}
          </div>

          {/* 3 Corporate Finance & KAP Action Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* 1. Dividend Distribution */}
            <div className="surface-panel rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[#0ECB81]">
                  <Coins className="w-5 h-5" />
                  <h4 className="font-display font-bold text-base text-[#EAECEF]">
                    {t('Temettü Dağıtımı (KAP)', 'Cash Dividend Payout')}
                  </h4>
                </div>
                <p className="text-xs text-[#848E9C] leading-relaxed">
                  {t(
                    'Halka açık ortaklara nakit kâr payı dağıt. Analist notunu GÜÇLÜ AL seviyesine çeker, hisse fiyatını (+%3 – +%8) destekler ve kredi notu kazandırır.',
                    'Distribute cash dividends to public shareholders. Lifts stock price (+3% to +8%) and upgrades analyst rating.'
                  )}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[3, 6, 10].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    disabled={ipo.lastDividendDay === state.day}
                    onClick={() => distributeIpoDividend(pct)}
                    className="py-2 rounded-xl bg-[#0ECB81]/15 border border-[#0ECB81]/40 hover:bg-[#0ECB81] text-[#0ECB81] hover:text-[#0B0E11] font-mono font-bold text-xs transition-colors cursor-pointer disabled:opacity-40"
                  >
                    %{pct} {t('Kasa', 'Cash')}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Share Buyback Program */}
            <div className="surface-panel rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[#38BDF8]">
                  <RefreshCw className="w-5 h-5" />
                  <h4 className="font-display font-bold text-base text-[#EAECEF]">
                    {t('Hisse Geri Alım (Buyback)', 'Share Buyback Program')}
                  </h4>
                </div>
                <p className="text-xs text-[#848E9C] leading-relaxed">
                  {t(
                    'Borsadan kendi hisselerini geri toplayarak kurucu payını artır ve hisse fiyatına yukarı yönlü destek ver.',
                    'Repurchase public shares from the market to increase founder ownership and support stock price.'
                  )}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[100_000, 350_000, 1_000_000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    disabled={state.cashTry < amt}
                    onClick={() => executeShareBuyback(amt)}
                    className="py-2 rounded-xl bg-[#38BDF8]/15 border border-[#38BDF8]/40 hover:bg-[#38BDF8] text-[#38BDF8] hover:text-[#0B0E11] font-mono font-bold text-[11px] transition-colors cursor-pointer disabled:opacity-40"
                  >
                    {formatMoney(amt, state.currency, state.usdTryRate, true)}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Secondary Offering (SPO) */}
            <div className="surface-panel rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[#FCD535]">
                  <Rocket className="w-5 h-5" />
                  <h4 className="font-display font-bold text-base text-[#EAECEF]">
                    {t('İkincil Arz / Blok Satış (SPO)', 'Secondary Offering (SPO)')}
                  </h4>
                </div>
                <p className="text-xs text-[#848E9C] leading-relaxed">
                  {t(
                    'Kurucu payının bir kısmını (%51 kontrolü koruyarak) kurumsal fonlara satıp dev satın almalar için anında nakit sermaye üret.',
                    'Place a slice of founder shares (keeping ≥51% control) to institutions for instant expansion liquidity.'
                  )}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[3, 5, 8].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    disabled={ipo.founderSharesPct - pct < 51}
                    onClick={() => executeSecondaryOffering(pct)}
                    className="py-2 rounded-xl bg-[#FCD535]/15 border border-[#FCD535]/40 hover:bg-[#FCD535] text-[#FCD535] hover:text-[#0B0E11] font-mono font-bold text-xs transition-colors cursor-pointer disabled:opacity-40"
                  >
                    %{pct} {t('Sat', 'Sell')}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
