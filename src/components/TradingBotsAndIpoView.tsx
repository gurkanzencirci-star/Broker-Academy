import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Bot,
  CalendarClock,
  CheckCircle2,
  Flame,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Rocket,
  Search,
  Square,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { formatMoney, formatPct, formatPrice } from '../utils/formatters';
import { AssetIcon } from './AssetIcon';

interface TradingBotsAndIpoViewProps {
  engine: GameEngine;
  selectedSymbol: string;
  onSelectSymbol: (sym: string) => void;
}

type SubDesk = 'grid' | 'dca' | 'ipo' | 'swap';

interface MarketIpoOffer {
  offerId: string;
  ticker: string;
  companyName: string;
  sectorTr: string;
  sectorEn: string;
  offerPriceTry: number;
  distribution: 'Eşit Dağıtım' | 'Oransal Dağıtım';
  oversubscriptionHint: string;
  summaryTr: string;
  summaryEn: string;
  marketCapMlnTry: number;
}

const MARKET_IPO_OFFERS: MarketIpoOffer[] = [
  {
    offerId: 'ipo_tksv_2026',
    ticker: 'TKSV',
    companyName: 'TeknoSavunma Elektronik A.Ş.',
    sectorTr: 'Savunma & Aviyonik',
    sectorEn: 'Defense & Avionics',
    offerPriceTry: 46.5,
    distribution: 'Eşit Dağıtım',
    oversubscriptionHint: '6.4x Kurumsal Talep',
    summaryTr:
      'İnsansız sistem radarları ve yerli uydu haberleşme modülleri üreten yüksek ihracat oranlı savunma şirketi.',
    summaryEn:
      'Export-heavy defense electronics manufacturer specializing in UAV radar and satellite comms.',
    marketCapMlnTry: 14_800,
  },
  {
    offerId: 'ipo_anrn_2026',
    ticker: 'ANRN',
    companyName: 'Anadolu Yenilenebilir Enerji A.Ş.',
    sectorTr: 'Temiz Enerji & Depolama',
    sectorEn: 'Clean Energy & Storage',
    offerPriceTry: 28.2,
    distribution: 'Eşit Dağıtım',
    oversubscriptionHint: '5.1x Talep Yoğunluğu',
    summaryTr:
      '780 MW lisanslı güneş ve rüzgar santrali portföyüne sahip, batarya depolama yatırımı yapan enerji üreticisi.',
    summaryEn:
      '780 MW licensed solar and wind power producer expanding into grid-scale battery storage.',
    marketCapMlnTry: 9_400,
  },
  {
    offerId: 'ipo_mrmd_2026',
    ticker: 'MRMD',
    companyName: 'Marmara Veri Merkezleri A.Ş.',
    sectorTr: 'Bulut & Yapay Zeka Altyapısı',
    sectorEn: 'Cloud & AI Infrastructure',
    offerPriceTry: 64.0,
    distribution: 'Oransal Dağıtım',
    oversubscriptionHint: '8.2x Yabancı Fon İlgisi',
    summaryTr:
      'Tier-4 sertifikalı yapay zeka GPU veri merkezleri işleten, döviz bazlı uzun vadeli kontratlara sahip teknoloji şirketi.',
    summaryEn:
      'Tier-4 AI GPU data center operator backed by long-term USD-denominated enterprise leases.',
    marketCapMlnTry: 22_500,
  },
  {
    offerId: 'ipo_egeb_2026',
    ticker: 'EGEB',
    companyName: 'Ege Biyoteknoloji & İlaç A.Ş.',
    sectorTr: 'Sağlık & Biyoteknoloji',
    sectorEn: 'Biotech & Pharma',
    offerPriceTry: 35.8,
    distribution: 'Eşit Dağıtım',
    oversubscriptionHint: '4.3x Talep',
    summaryTr:
      'Biyobenzer onkoloji ilaçları geliştiren ve Avrupa Birliği GMP onaylı üretim tesisine sahip AR-GE şirketi.',
    summaryEn:
      'R&D biotech developing biosimilar oncology therapeutics with EU-GMP certified production.',
    marketCapMlnTry: 7_200,
  },
  {
    offerId: 'ipo_qrob_2026',
    ticker: 'QROB',
    companyName: 'Quantum Robotics & Otomasyon',
    sectorTr: 'Endüstriyel Robotik',
    sectorEn: 'Industrial Robotics',
    offerPriceTry: 82.4,
    distribution: 'Oransal Dağıtım',
    oversubscriptionHint: '7.6x Yüksek Talep',
    summaryTr:
      'Otomotiv ve lojistik fabrikaları için otonom kollar ve yapay görme kalite kontrol sistemleri geliştirir.',
    summaryEn:
      'Builds autonomous robotic arms and vision quality-inspection lines for automotive and logistics.',
    marketCapMlnTry: 19_100,
  },
  {
    offerId: 'ipo_bsfn_2026',
    ticker: 'BSFN',
    companyName: 'Bosphorus Fintek Ödeme A.Ş.',
    sectorTr: 'Fintek & Ödeme Sistemleri',
    sectorEn: 'Fintech & Payments',
    offerPriceTry: 31.5,
    distribution: 'Eşit Dağıtım',
    oversubscriptionHint: '5.8x Bireysel Talep',
    summaryTr:
      '4.2 milyon aktif cüzdan kullanıcısı ve sınır ötesi anlık tahsilat altyapısıyla hızlı büyüyen fintek platformu.',
    summaryEn:
      'Fast-growing digital wallet and cross-border merchant settlement fintech with 4.2M active users.',
    marketCapMlnTry: 11_300,
  },
];

const DCA_PRESETS = [
  {
    id: 'preset_btc_gold',
    titleTr: 'Bitcoin + Gram Altın Çift Kalkan',
    titleEn: 'Bitcoin + Gold Dual Shield',
    descTr: 'Her gün enflasyona karşı düzenli BTC & GAUTRY birikimi',
    descEn: 'Daily inflation-hedge accumulation in BTC & Gold',
    legs: [
      { symbol: 'BTC', amountTry: 5_000 },
      { symbol: 'GAUTRY', amountTry: 5_000 },
    ],
  },
  {
    id: 'preset_bist_blue',
    titleTr: 'BIST 30 Devler Sepeti',
    titleEn: 'BIST 30 Blue-Chip Basket',
    descTr: 'THYAO ve ASELS paylarında her gün otomatik maliyet ortalaması',
    descEn: 'Automated daily cost averaging into THYAO and ASELS',
    legs: [
      { symbol: 'THYAO', amountTry: 4_000 },
      { symbol: 'ASELS', amountTry: 4_000 },
    ],
  },
  {
    id: 'preset_ai_tech',
    titleTr: 'Küresel Yapay Zeka & Kripto',
    titleEn: 'Global AI & Crypto Growth',
    descTr: 'NVDA ve ETH ikilisinde günlük büyüme birikimi',
    descEn: 'Daily growth allocation across NVDA and ETH',
    legs: [
      { symbol: 'NVDA', amountTry: 6_000 },
      { symbol: 'ETH', amountTry: 4_000 },
    ],
  },
];

export const TradingBotsAndIpoView: React.FC<TradingBotsAndIpoViewProps> = ({
  engine,
  selectedSymbol,
  onSelectSymbol,
}) => {
  const { t } = useAppSettings();
  const {
    state,
    markets,
    marketMap,
    createGridBot,
    stopGridBot,
    createDcaPlan,
    toggleDcaPlan,
    deleteDcaPlan,
    subscribeMarketIpo,
    sellMarketIpoPosition,
    swapSpotAssets,
  } = engine;

  const [desk, setDesk] = useState<SubDesk>('grid');

  // Grid Bot Config State
  const [gridSymbol, setGridSymbol] = useState<string>(selectedSymbol || 'BTC');
  const [gridInvestTry, setGridInvestTry] = useState<number>(50_000);
  const [gridBandPct, setGridBandPct] = useState<number>(8);
  const [gridLevels, setGridLevels] = useState<number>(12);

  // DCA Config State
  const [dcaSymbol, setDcaSymbol] = useState<string>('BTC');
  const [dcaDailyTry, setDcaDailyTry] = useState<number>(5_000);

  // IPO Subscription Budget State
  const [ipoAmountMap, setIpoAmountMap] = useState<Record<string, number>>({});

  // 0% Instant Swap State
  const heldSymbols = useMemo(
    () => Object.values(state.holdings).filter((h) => h.quantity > 0 && marketMap[h.symbol]),
    [state.holdings, marketMap]
  );
  const [swapFrom, setSwapFrom] = useState<string>(heldSymbols[0]?.symbol || 'BTC');
  const [swapTo, setSwapTo] = useState<string>('ETH');
  const [swapFraction, setSwapFraction] = useState<number>(50);
  const [swapSearch, setSwapSearch] = useState<string>('');

  const gridMarket = marketMap[gridSymbol] || markets[0];
  const lowerBound = gridMarket ? gridMarket.priceTry * (1 - gridBandPct / 100) : 0;
  const upperBound = gridMarket ? gridMarket.priceTry * (1 + gridBandPct / 100) : 0;
  const estProfitPerGridPct = ((gridBandPct * 2) / Math.max(4, gridLevels)) * 0.88;

  const activeGridBots = useMemo(
    () => state.gridBots.filter((b) => b.status === 'active'),
    [state.gridBots]
  );
  const totalGridCapital = activeGridBots.reduce((s, b) => s + b.investedTry, 0);
  const totalGridProfit = state.gridBots.reduce((s, b) => s + b.realizedProfitTry, 0);

  const totalIpoValue = state.marketIpoPositions.reduce(
    (s, p) => s + p.shares * p.currentPriceTry,
    0
  );
  const totalIpoCost = state.marketIpoPositions.reduce((s, p) => s + p.investedTry, 0);
  const totalIpoPnl = totalIpoValue - totalIpoCost;

  const effectiveSwapFrom = state.holdings[swapFrom]
    ? swapFrom
    : heldSymbols[0]?.symbol || '';
  const fromHolding = effectiveSwapFrom ? state.holdings[effectiveSwapFrom] : undefined;
  const fromMarket = effectiveSwapFrom ? marketMap[effectiveSwapFrom] : undefined;
  const toMarket = marketMap[swapTo] || markets[0];
  const swapValueTry =
    fromHolding && fromMarket
      ? fromHolding.quantity * (swapFraction / 100) * fromMarket.priceTry
      : 0;
  const swapEstReceiveQty =
    toMarket && toMarket.priceTry > 0 ? swapValueTry / toMarket.priceTry : 0;

  const filteredSwapTargets = useMemo(() => {
    const q = swapSearch.trim().toLowerCase();
    return markets
      .filter(
        (m) =>
          m.symbol !== effectiveSwapFrom &&
          (!q ||
            m.symbol.toLowerCase().includes(q) ||
            m.name.toLowerCase().includes(q) ||
            m.sector.toLowerCase().includes(q))
      )
      .slice(0, 18);
  }, [markets, swapSearch, effectiveSwapFrom]);

  return (
    <div className="space-y-4">
      {/* Executive Automation & Exchange Launchpad Visual Hero */}
      <div className="bg-white dark:bg-[#181A20] border border-slate-200 dark:border-[#2B3139] rounded-2xl overflow-hidden">
        <div className="media-hero-dark relative min-h-[168px] flex flex-col justify-end p-5">
          <img
            src={desk === 'ipo' ? APP_IMAGES.ipoGong : APP_IMAGES.quantDesk}
            alt="Algoritmik Bot ve Halka Arz Masası"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/80 to-[#0B0E11]/45" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-bold tracking-wide text-[#FCD535]">
                {t(
                  'OTOMASYON · HALKA ARZ TAKVİMİ · 0% KOMİSYON DÖNÜŞTÜR',
                  'AUTOMATION · IPO LAUNCHPAD · ZERO-FEE CONVERT'
                )}
              </div>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white mt-0.5">
                {t(
                  'Algoritmik Botlar, Oto-DCA ve BIST Halka Arz Merkezi',
                  'Algorithmic Bots, Auto-DCA & Market IPO Launchpad'
                )}
              </h2>
              <p className="text-xs text-slate-200/90 mt-1 max-w-2xl">
                {t(
                  'Canlı piyasa verileriyle çalışan ızgara (Grid) botları kur, otomatik birikim planı çalıştır, yeni halka arzlara katıl veya spot varlıklarını sıfır komisyonla dönüştür.',
                  'Deploy live-price Grid trading bots, automate daily DCA plans, subscribe to new IPO offerings, or convert spot holdings with zero commission.'
                )}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 shrink-0 font-mono tabular-nums">
              <div className="px-3 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-sm">
                <div className="font-sans text-[10px] text-slate-300">
                  {t('Aktif Grid Botu', 'Active Grid Bots')}
                </div>
                <div className="text-sm font-bold text-white mt-0.5">
                  {activeGridBots.length} ·{' '}
                  <span className="text-[#0ECB81]">
                    +{formatMoney(totalGridProfit, state.currency, state.usdTryRate, true)}
                  </span>
                </div>
              </div>
              <div className="px-3 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-sm">
                <div className="font-sans text-[10px] text-slate-300">
                  {t('Aktif Oto-DCA', 'Active DCA Plans')}
                </div>
                <div className="text-sm font-bold text-white mt-0.5">
                  {state.dcaPlans.filter((p) => p.active).length} {t('Plan', 'Plans')}
                </div>
              </div>
              <div className="px-3 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-sm">
                <div className="font-sans text-[10px] text-slate-300">
                  {t('Halka Arz K/Z', 'IPO Portfolio PnL')}
                </div>
                <div
                  className={`text-sm font-bold mt-0.5 ${
                    totalIpoPnl >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                  }`}
                >
                  {totalIpoPnl >= 0 ? '+' : ''}
                  {formatMoney(totalIpoPnl, state.currency, state.usdTryRate, true)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Clean Segmented Sub-Desk Buttons */}
        <div className="p-3 sm:p-4 grid grid-cols-2 lg:grid-cols-4 gap-2 border-t border-slate-100 dark:border-[#2B3139]">
          {(
            [
              {
                id: 'grid' as const,
                label: t('Grid Al-Sat Botu', 'Grid Trading Bot'),
                meta: t(`${activeGridBots.length} aktif bot`, `${activeGridBots.length} running`),
                icon: Bot,
              },
              {
                id: 'dca' as const,
                label: t('Oto-DCA Birikim', 'Auto-Invest DCA'),
                meta: t(`${state.dcaPlans.length} kayıtlı plan`, `${state.dcaPlans.length} saved`),
                icon: CalendarClock,
              },
              {
                id: 'ipo' as const,
                label: t('Halka Arz Takvimi', 'IPO Launchpad'),
                meta: t(`${MARKET_IPO_OFFERS.length} açık arz`, `${MARKET_IPO_OFFERS.length} offerings`),
                icon: Rocket,
              },
              {
                id: 'swap' as const,
                label: t('0% Anlık Dönüştür', '0% Instant Convert'),
                meta: t(`${heldSymbols.length} spot varlık`, `${heldSymbols.length} spot assets`),
                icon: ArrowLeftRight,
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = desk === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setDesk(item.id)}
                className={`px-3.5 py-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 dark:bg-[#FCD535] border-slate-900 dark:border-[#FCD535] text-white dark:text-[#0B0E11]'
                    : 'bg-slate-50 dark:bg-[#0B0E11] border-slate-200 dark:border-[#2B3139] text-slate-800 dark:text-[#EAECEF] hover:border-amber-400'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-amber-300 dark:text-[#0B0E11]' : 'text-amber-600 dark:text-[#FCD535]'
                  }`}
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{item.label}</div>
                  <div
                    className={`text-[10px] truncate ${
                      active
                        ? 'text-slate-300 dark:text-[#0B0E11]/75'
                        : 'text-slate-500 dark:text-[#848E9C]'
                    }`}
                  >
                    {item.meta}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ============================================================ */}
      {/* DESK 1: ALGORITHMIC GRID TRADING BOT                         */}
      {/* ============================================================ */}
      {desk === 'grid' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left: Bot Creator */}
          <div className="lg:col-span-5 bg-white dark:bg-[#181A20] border border-slate-200 dark:border-[#2B3139] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-[#EAECEF]">
                {t('Yeni Grid Botu Kur', 'Deploy New Grid Bot')}
              </h3>
              <span className="text-xs font-mono text-slate-500 dark:text-[#848E9C] tabular-nums">
                {t('Kasa', 'Cash')}: {formatMoney(state.cashTry, state.currency, state.usdTryRate, true)}
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-[#B7BDC6] mb-1.5">
                  {t('Hedef Enstrüman', 'Target Instrument')}
                </label>
                <select
                  value={gridSymbol}
                  onChange={(e) => setGridSymbol(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-[#0B0E11] border border-slate-200 dark:border-[#2B3139] px-3 py-2.5 text-sm font-semibold text-slate-900 dark:text-[#EAECEF] focus:outline-none focus:border-amber-400"
                >
                  {markets.slice(0, 60).map((m) => (
                    <option key={m.symbol} value={m.symbol}>
                      {m.symbol} — {m.name} ({formatPrice(m.priceTry, state.currency, state.usdTryRate)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-600 dark:text-[#B7BDC6]">
                    {t('Yatırım Sermayesi', 'Bot Capital')}
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-[#EAECEF] tabular-nums">
                    {formatMoney(gridInvestTry, state.currency, state.usdTryRate, true)}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 mb-2">
                  {[25_000, 50_000, 150_000, 500_000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setGridInvestTry(amt)}
                      className={`py-1.5 rounded-lg text-xs font-mono font-bold border cursor-pointer tabular-nums ${
                        gridInvestTry === amt
                          ? 'bg-slate-900 dark:bg-[#FCD535] border-slate-900 dark:border-[#FCD535] text-white dark:text-[#0B0E11]'
                          : 'bg-slate-50 dark:bg-[#0B0E11] border-slate-200 dark:border-[#2B3139] text-slate-700 dark:text-[#EAECEF]'
                      }`}
                    >
                      {formatMoney(amt, state.currency, state.usdTryRate, true)}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min={5000}
                  step={5000}
                  value={gridInvestTry}
                  onChange={(e) => setGridInvestTry(Math.max(5000, Number(e.target.value) || 5000))}
                  className="w-full rounded-xl bg-slate-50 dark:bg-[#0B0E11] border border-slate-200 dark:border-[#2B3139] px-3 py-2 text-sm font-mono text-slate-900 dark:text-[#EAECEF] tabular-nums"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-600 dark:text-[#B7BDC6]">
                      {t('Fiyat Bandı (±%)', 'Price Band (±%)')}
                    </span>
                    <span className="font-mono font-bold text-amber-600 dark:text-[#FCD535]">
                      ±%{gridBandPct}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={25}
                    value={gridBandPct}
                    onChange={(e) => setGridBandPct(Number(e.target.value))}
                    className="w-full accent-amber-500"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-600 dark:text-[#B7BDC6]">
                      {t('Izgara Kademesi', 'Grid Levels')}
                    </span>
                    <span className="font-mono font-bold text-amber-600 dark:text-[#FCD535]">
                      {gridLevels} {t('Kademe', 'Grids')}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={30}
                    value={gridLevels}
                    onChange={(e) => setGridLevels(Number(e.target.value))}
                    className="w-full accent-amber-500"
                  />
                </div>
              </div>

              {/* Interactive Visual SVG Grid Price-Band Ladder */}
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span className="text-[#0ECB81] font-bold">
                    {t('ALIM IZGARALARI', 'BUY GRIDS')} ({Math.floor(gridLevels / 2)})
                  </span>
                  <span className="text-[#FCD535] font-bold">
                    {gridSymbol}: {gridMarket ? formatPrice(gridMarket.priceTry, state.currency, state.usdTryRate) : '-'}
                  </span>
                  <span className="text-[#F6465D] font-bold">
                    {t('SATIM IZGARALARI', 'SELL GRIDS')} ({Math.ceil(gridLevels / 2)})
                  </span>
                </div>
                <svg viewBox="0 0 360 88" className="w-full h-20">
                  <rect x="0" y="6" width="360" height="36" fill="rgba(246,70,93,0.08)" rx="4" />
                  <rect x="0" y="46" width="360" height="36" fill="rgba(14,203,129,0.08)" rx="4" />
                  {Array.from({ length: Math.min(18, gridLevels) }).map((_, i, arr) => {
                    const y = 10 + (i / Math.max(1, arr.length - 1)) * 68;
                    const isSell = y < 44;
                    return (
                      <line
                        key={i}
                        x1="8"
                        y1={y}
                        x2="352"
                        y2={y}
                        stroke={isSell ? 'rgba(246,70,93,0.55)' : 'rgba(14,203,129,0.55)'}
                        strokeWidth="1"
                        strokeDasharray="4 4"
                      />
                    );
                  })}
                  {/* Simulated oscillation wave across grid lines */}
                  <path
                    d="M 12 44 Q 50 22, 86 48 T 162 34 T 238 58 T 308 26 T 348 44"
                    fill="none"
                    stroke="#FCD535"
                    strokeWidth="2.2"
                  />
                  {/* Live spot reference line */}
                  <line x1="0" y1="44" x2="360" y2="44" stroke="#FCD535" strokeWidth="1.2" opacity="0.85" />
                  <circle cx="348" cy="44" r="3.5" fill="#FCD535" />
                </svg>
                <div className="grid grid-cols-3 gap-2 text-xs font-mono tabular-nums pt-1 border-t border-slate-800/80">
                  <div>
                    <div className="font-sans text-[10px] text-slate-400">
                      {t('Alt Bant', 'Lower Price')}
                    </div>
                    <div className="font-bold text-[#0ECB81]">
                      {formatPrice(lowerBound, state.currency, state.usdTryRate)}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="font-sans text-[10px] text-slate-400">
                      {t('Kademe Kârı', 'Profit / Grid')}
                    </div>
                    <div className="font-bold text-[#FCD535]">
                      ~%{estProfitPerGridPct.toFixed(2)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-sans text-[10px] text-slate-400">
                      {t('Üst Bant', 'Upper Price')}
                    </div>
                    <div className="font-bold text-[#F6465D]">
                      {formatPrice(upperBound, state.currency, state.usdTryRate)}
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={state.cashTry < gridInvestTry || !gridMarket}
                onClick={() =>
                  createGridBot({
                    symbol: gridSymbol,
                    investedTry: gridInvestTry,
                    lowerPriceTry: lowerBound,
                    upperPriceTry: upperBound,
                    grids: gridLevels,
                  })
                }
                className="w-full py-3 rounded-xl gold-gradient text-[#0B0E11] font-bold text-sm hover:brightness-105 transition-all cursor-pointer disabled:opacity-40"
              >
                {t('Grid Botunu Canlı Başlat', 'Launch Live Grid Bot')}
              </button>
            </div>
          </div>

          {/* Right: Live Running Bots */}
          <div className="lg:col-span-7 bg-white dark:bg-[#181A20] border border-slate-200 dark:border-[#2B3139] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-base text-slate-900 dark:text-[#EAECEF]">
                  {t('Çalışan & Tamamlanan Grid Botları', 'Active & Completed Grid Bots')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-[#848E9C]">
                  {t(
                    `Toplam bağlı sermaye: ${formatMoney(totalGridCapital, state.currency, state.usdTryRate, true)}`,
                    `Total deployed capital: ${formatMoney(totalGridCapital, state.currency, state.usdTryRate, true)}`
                  )}
                </p>
              </div>
              <span className="text-xs font-mono text-emerald-600 dark:text-[#0ECB81] font-bold tabular-nums">
                {t('Toplam Kâr', 'Total Profit')}: +
                {formatMoney(totalGridProfit, state.currency, state.usdTryRate, true)}
              </span>
            </div>

            {state.gridBots.length === 0 ? (
              <div className="p-8 rounded-xl bg-slate-50 dark:bg-[#0B0E11] border border-dashed border-slate-300 dark:border-[#2B3139] text-center space-y-2">
                <Bot className="w-8 h-8 text-amber-500 mx-auto" />
                <div className="font-display font-bold text-sm text-slate-900 dark:text-[#EAECEF]">
                  {t('Henüz aktif Grid Botun yok', 'No active Grid Bots yet')}
                </div>
                <p className="text-xs text-slate-500 dark:text-[#848E9C] max-w-md mx-auto">
                  {t(
                    'Sol panelden BTC, ETH, SOL veya BIST hisselerinden birini seçip botu başlat. Canlı fiyat kademeleri kestikçe otomatik al-sat kârı birikir.',
                    'Choose BTC, ETH, SOL, or any stock on the left to deploy a bot. Realized spread profit accumulates automatically as live price crosses grid lines.'
                  )}
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[440px] overflow-y-auto pr-1">
                {state.gridBots.map((bot) => {
                  const live = marketMap[bot.symbol];
                  const livePrice = live?.priceTry ?? bot.entryPriceTry;
                  const inRange =
                    livePrice >= bot.lowerPriceTry && livePrice <= bot.upperPriceTry;
                  const roiPct =
                    bot.investedTry > 0 ? (bot.realizedProfitTry / bot.investedTry) * 100 : 0;

                  return (
                    <div
                      key={bot.id}
                      className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0E11] border border-slate-200 dark:border-[#2B3139] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <AssetIcon symbol={bot.symbol} category={live?.category} size="xs" />
                          <button
                            type="button"
                            onClick={() => onSelectSymbol(bot.symbol)}
                            className="font-display font-bold text-sm text-slate-900 dark:text-[#EAECEF] hover:text-amber-500 cursor-pointer"
                          >
                            {bot.symbol}
                          </button>
                          <span className="text-xs text-slate-500 dark:text-[#848E9C]">
                            · {bot.grids} {t('Kademe', 'Grids')} ·{' '}
                            {bot.status === 'active'
                              ? inRange
                                ? t('Bant İçinde Çalışıyor', 'Running In-Range')
                                : t('Bant Dışında Bekliyor', 'Waiting Out-of-Range')
                              : t('Durduruldu', 'Stopped')}
                          </span>
                        </div>
                        <div className="text-[11px] font-mono text-slate-500 dark:text-[#848E9C] tabular-nums">
                          {t('Bant', 'Range')}:{' '}
                          {formatPrice(bot.lowerPriceTry, state.currency, state.usdTryRate)} –{' '}
                          {formatPrice(bot.upperPriceTry, state.currency, state.usdTryRate)} ·{' '}
                          {t('Anlık', 'Mark')}:{' '}
                          {formatPrice(livePrice, state.currency, state.usdTryRate)}
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                        <div className="text-right font-mono tabular-nums">
                          <div className="text-xs font-bold text-emerald-600 dark:text-[#0ECB81]">
                            +{formatMoney(bot.realizedProfitTry, state.currency, state.usdTryRate, true)}{' '}
                            (+{roiPct.toFixed(2)}%)
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-[#848E9C]">
                            {bot.cyclesCompleted} {t('döngü', 'fills')} ·{' '}
                            {formatMoney(bot.investedTry, state.currency, state.usdTryRate, true)}
                          </div>
                        </div>

                        {bot.status === 'active' && (
                          <button
                            type="button"
                            onClick={() => stopGridBot(bot.id)}
                            className="px-3 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <Square className="w-3 h-3" />
                            {t('Durdur & Çek', 'Stop & Claim')}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* DESK 2: AUTO-INVEST RECURRING DCA PLANS                      */}
      {/* ============================================================ */}
      {desk === 'dca' && (
        <div className="space-y-4">
          {/* 1-Click Curated DCA Presets */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {DCA_PRESETS.map((preset) => (
              <div
                key={preset.id}
                className="bg-white dark:bg-[#181A20] border border-slate-200 dark:border-[#2B3139] rounded-2xl p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="text-[11px] font-semibold text-amber-600 dark:text-[#FCD535]">
                    {t('HAZIR OTO-BİRİKİM ŞABLONU · 0% KOMİSYON', 'CURATED AUTO-INVEST · 0% FEE')}
                  </div>
                  <h4 className="font-display font-bold text-sm text-slate-900 dark:text-[#EAECEF] mt-1">
                    {t(preset.titleTr, preset.titleEn)}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-[#848E9C] mt-1">
                    {t(preset.descTr, preset.descEn)}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2 text-xs font-mono tabular-nums text-slate-700 dark:text-[#EAECEF]">
                    {preset.legs.map((leg) => (
                      <span key={leg.symbol}>
                        {leg.symbol}: {formatMoney(leg.amountTry, state.currency, state.usdTryRate, true)}/gün
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    preset.legs.forEach((leg) => createDcaPlan(leg.symbol, leg.amountTry));
                  }}
                  className="w-full py-2.5 rounded-xl bg-slate-900 dark:bg-[#FCD535] text-white dark:text-[#0B0E11] font-bold text-xs hover:opacity-90 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t('Tek Tıkla Planı Kur', 'Activate Preset Plan')}
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Custom DCA Creator */}
            <div className="lg:col-span-5 bg-white dark:bg-[#181A20] border border-slate-200 dark:border-[#2B3139] rounded-2xl p-5 space-y-4">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-[#EAECEF]">
                {t('Özel Günlük DCA Planı Oluştur', 'Create Custom Daily DCA Plan')}
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-[#B7BDC6] mb-1">
                    {t('Biriktirilecek Varlık', 'Asset to Accumulate')}
                  </label>
                  <select
                    value={dcaSymbol}
                    onChange={(e) => setDcaSymbol(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 dark:bg-[#0B0E11] border border-slate-200 dark:border-[#2B3139] px-3 py-2.5 text-sm font-semibold text-slate-900 dark:text-[#EAECEF]"
                  >
                    {markets.slice(0, 80).map((m) => (
                      <option key={m.symbol} value={m.symbol}>
                        {m.symbol} — {m.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-[#B7BDC6] mb-1">
                    {t('Günlük Otomatik Alım Tutarı (₺)', 'Daily Auto-Buy Amount (₺)')}
                  </label>
                  <div className="grid grid-cols-4 gap-1.5 mb-2">
                    {[2_500, 5_000, 15_000, 50_000].map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setDcaDailyTry(v)}
                        className={`py-1.5 rounded-lg text-xs font-mono font-bold border cursor-pointer tabular-nums ${
                          dcaDailyTry === v
                            ? 'bg-slate-900 dark:bg-[#FCD535] border-slate-900 dark:border-[#FCD535] text-white dark:text-[#0B0E11]'
                            : 'bg-slate-50 dark:bg-[#0B0E11] border-slate-200 dark:border-[#2B3139] text-slate-700 dark:text-[#EAECEF]'
                        }`}
                      >
                        {formatMoney(v, state.currency, state.usdTryRate, true)}
                      </button>
                    ))}
                  </div>
                  <input
                    type="number"
                    min={500}
                    step={500}
                    value={dcaDailyTry}
                    onChange={(e) => setDcaDailyTry(Math.max(500, Number(e.target.value) || 500))}
                    className="w-full rounded-xl bg-slate-50 dark:bg-[#0B0E11] border border-slate-200 dark:border-[#2B3139] px-3 py-2 text-sm font-mono text-slate-900 dark:text-[#EAECEF] tabular-nums"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => createDcaPlan(dcaSymbol, dcaDailyTry)}
                  className="w-full py-3 rounded-xl gold-gradient text-[#0B0E11] font-bold text-sm cursor-pointer"
                >
                  {t('Günlük Otomatik Alımı Başlat', 'Start Daily Auto-Invest')}
                </button>
              </div>
            </div>

            {/* Active DCA Plans List */}
            <div className="lg:col-span-7 bg-white dark:bg-[#181A20] border border-slate-200 dark:border-[#2B3139] rounded-2xl p-5 space-y-3">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-[#EAECEF]">
                {t('Kayıtlı Oto-DCA Planlarım', 'My Auto-Invest Plans')} ({state.dcaPlans.length})
              </h3>

              {state.dcaPlans.length === 0 ? (
                <div className="p-8 rounded-xl bg-slate-50 dark:bg-[#0B0E11] border border-dashed border-slate-300 dark:border-[#2B3139] text-center text-xs text-slate-500 dark:text-[#848E9C]">
                  {t(
                    'Henüz otomatik birikim planı kurmadın. Her oyun günü kapanışında kasan yeterli oldukça seçtiğin varlık sıfır komisyonla spot cüzdanına alınır.',
                    'No active DCA plans yet. At each game day close, selected assets are bought automatically into your spot wallet with 0% fees.'
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  {state.dcaPlans.map((plan) => {
                    const m = marketMap[plan.symbol];
                    return (
                      <div
                        key={plan.id}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0E11] border border-slate-200 dark:border-[#2B3139] flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <AssetIcon symbol={plan.symbol} category={m?.category} size="sm" />
                          <div className="min-w-0">
                            <div className="font-display font-bold text-sm text-slate-900 dark:text-[#EAECEF] flex items-center gap-2">
                              <span>{plan.symbol}</span>
                              <span
                                className={`text-[11px] font-semibold ${
                                  plan.active
                                    ? 'text-emerald-600 dark:text-[#0ECB81]'
                                    : 'text-slate-400'
                                }`}
                              >
                                · {plan.active ? t('Aktif', 'Active') : t('Duraklatıldı', 'Paused')}
                              </span>
                            </div>
                            <div className="text-[11px] font-mono text-slate-500 dark:text-[#848E9C] tabular-nums">
                              {formatMoney(plan.dailyAmountTry, state.currency, state.usdTryRate, true)}/
                              {t('gün', 'day')} · {plan.executions} {t('alım', 'buys')} ·{' '}
                              {t('Toplam', 'Total')}:{' '}
                              {formatMoney(plan.totalInvestedTry, state.currency, state.usdTryRate, true)}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleDcaPlan(plan.id)}
                            className="p-2 rounded-lg bg-white dark:bg-[#181A20] border border-slate-200 dark:border-[#2B3139] text-slate-700 dark:text-[#EAECEF] hover:border-amber-400 cursor-pointer"
                            title={plan.active ? t('Duraklat', 'Pause') : t('Devam Et', 'Resume')}
                          >
                            {plan.active ? (
                              <Pause className="w-3.5 h-3.5" />
                            ) : (
                              <Play className="w-3.5 h-3.5 text-emerald-500" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteDcaPlan(plan.id)}
                            className="p-2 rounded-lg bg-white dark:bg-[#181A20] border border-slate-200 dark:border-[#2B3139] text-slate-500 hover:text-rose-500 cursor-pointer"
                            title={t('Sil', 'Delete')}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* DESK 3: BIST & GLOBAL IPO LAUNCHPAD (TALEP TOPLAMA)          */}
      {/* ============================================================ */}
      {desk === 'ipo' && (
        <div className="space-y-4">
          {/* Active Subscribed / Trading IPO Portfolio */}
          {state.marketIpoPositions.length > 0 && (
            <div className="bg-white dark:bg-[#181A20] border border-slate-200 dark:border-[#2B3139] rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display font-bold text-base text-slate-900 dark:text-[#EAECEF] flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-500" />
                  {t('Halka Arz Portföyüm & Canlı Tavan Takibi', 'My IPO Portfolio & Live Performance')}
                </h3>
                <div className="text-xs font-mono tabular-nums font-bold">
                  {t('Toplam Değer', 'Total Value')}:{' '}
                  {formatMoney(totalIpoValue, state.currency, state.usdTryRate, true)}{' '}
                  <span
                    className={
                      totalIpoPnl >= 0
                        ? 'text-emerald-600 dark:text-[#0ECB81]'
                        : 'text-rose-600 dark:text-[#F6465D]'
                    }
                  >
                    ({totalIpoPnl >= 0 ? '+' : ''}
                    {formatMoney(totalIpoPnl, state.currency, state.usdTryRate, true)})
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {state.marketIpoPositions.map((pos) => {
                  const val = pos.shares * pos.currentPriceTry;
                  const pnl = val - pos.investedTry;
                  const pnlPct = pos.investedTry > 0 ? (pnl / pos.investedTry) * 100 : 0;
                  return (
                    <div
                      key={pos.id}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B0E11] border border-slate-200 dark:border-[#2B3139] space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-display font-extrabold text-sm text-slate-900 dark:text-[#EAECEF]">
                            {pos.ticker}{' '}
                            <span className="font-sans font-semibold text-xs text-amber-600 dark:text-[#FCD535]">
                              ·{' '}
                              {pos.status === 'subscribed'
                                ? t('İşlem Günü Bekleniyor', 'Awaiting Listing')
                                : pos.tavanStreak > 0
                                ? `${pos.tavanStreak}. ${t('Tavan Serisi', 'Limit-Up Streak')}`
                                : `${pos.daysTraded}. ${t('İşlem Günü', 'Trading Day')}`}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 dark:text-[#848E9C] truncate">
                            {pos.companyName}
                          </div>
                        </div>
                        <div className="text-right font-mono tabular-nums">
                          <div className="text-sm font-bold text-slate-900 dark:text-[#EAECEF]">
                            {formatPrice(pos.currentPriceTry, state.currency, state.usdTryRate)}
                          </div>
                          <div
                            className={`text-xs font-bold ${
                              pnl >= 0
                                ? 'text-emerald-600 dark:text-[#0ECB81]'
                                : 'text-rose-600 dark:text-[#F6465D]'
                            }`}
                          >
                            {formatPct(pnlPct)}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-[#848E9C] tabular-nums">
                        <span>
                          {pos.shares.toLocaleString('tr-TR')} lot ·{' '}
                          {t('Arz', 'Offer')}: {formatPrice(pos.offerPriceTry, state.currency, state.usdTryRate)}
                        </span>
                        <span className="font-bold text-slate-900 dark:text-[#EAECEF]">
                          {formatMoney(val, state.currency, state.usdTryRate, true)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => sellMarketIpoPosition(pos.id)}
                        className="w-full py-2 rounded-lg bg-slate-900 dark:bg-[#1E2329] border border-slate-800 dark:border-[#3B4452] hover:border-amber-400 text-white text-xs font-bold cursor-pointer"
                      >
                        {pnl >= 0
                          ? t('Kârı Realize Et & Sat', 'Take Profit & Sell')
                          : t('Payları Piyasada Sat', 'Sell Shares at Market')}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Open IPO Offerings Calendar */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {MARKET_IPO_OFFERS.map((offer) => {
              const owned = state.marketIpoPositions.some((p) => p.offerId === offer.offerId);
              const budget = ipoAmountMap[offer.offerId] ?? 25_000;
              const estLots = Math.max(1, Math.floor(budget / offer.offerPriceTry));

              const offerPhoto =
                offer.ticker === 'TKSV'
                  ? APP_IMAGES.companyDefense
                  : offer.ticker === 'ANRN'
                  ? APP_IMAGES.companyEnergy
                  : offer.ticker === 'MRMD'
                  ? APP_IMAGES.miningDatacenter
                  : offer.ticker === 'QROB'
                  ? APP_IMAGES.industryComplex
                  : offer.ticker === 'BSFN'
                  ? APP_IMAGES.bankVault
                  : APP_IMAGES.holdingTower;
              const demandMatch = parseFloat(offer.oversubscriptionHint) || 5.0;
              const demandFillPct = Math.min(100, Math.round((demandMatch / 9.5) * 100));

              return (
                <div
                  key={offer.offerId}
                  className="bg-white dark:bg-[#181A20] border border-slate-200 dark:border-[#2B3139] rounded-2xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="media-hero-dark relative h-28 w-full overflow-hidden border-b border-slate-200 dark:border-[#2B3139]">
                      <img
                        src={offerPhoto}
                        alt={offer.companyName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div className="hero-scrim-vertical absolute inset-0 bg-gradient-to-t from-[#0B0E11]/95 via-[#0B0E11]/35 to-transparent" />
                      <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between text-[10px] font-bold">
                        <span className="px-2 py-0.5 rounded-md bg-[#0B0E11]/85 border border-white/15 text-slate-100">
                          {offer.distribution}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[#0B0E11]/85 border border-[#0ECB81]/45 text-[#0ECB81]">
                          {offer.oversubscriptionHint}
                        </span>
                      </div>
                      <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-display font-extrabold text-lg text-white leading-tight">
                            {offer.ticker}
                          </div>
                          <div className="text-[11px] text-slate-200 truncate">{offer.companyName}</div>
                        </div>
                        <div className="text-right font-mono tabular-nums shrink-0">
                          <div className="text-[9px] font-sans text-slate-300">
                            {t('Arz Fiyatı', 'Offer Price')}
                          </div>
                          <div className="text-sm font-extrabold text-[#FCD535]">
                            {formatPrice(offer.offerPriceTry, state.currency, state.usdTryRate)}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 space-y-2.5">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-semibold text-slate-500 dark:text-[#848E9C]">
                            {t(offer.sectorTr, offer.sectorEn)} · {t('Kurumsal Talep Yoğunluğu', 'Bookbuilding Demand')}
                          </span>
                          <span className="font-mono font-bold text-emerald-600 dark:text-[#0ECB81]">
                            %{demandFillPct}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-100 dark:bg-[#0B0E11] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#FCD535] to-[#0ECB81]"
                            style={{ width: `${demandFillPct}%` }}
                          />
                        </div>
                      </div>

                      <p className="text-xs text-slate-500 dark:text-[#848E9C] leading-relaxed">
                        {t(offer.summaryTr, offer.summaryEn)}
                      </p>

                      <div className="text-[11px] font-mono text-slate-500 dark:text-[#848E9C] tabular-nums">
                        {t('Halka Arz Büyüklüğü', 'Valuation')}:{' '}
                        <strong className="text-slate-900 dark:text-[#EAECEF]">
                          {offer.marketCapMlnTry.toLocaleString('tr-TR')} M₺
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="px-4 pb-4">

                  {owned ? (
                    <div className="py-2.5 px-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/35 text-xs font-bold text-emerald-700 dark:text-[#0ECB81] flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      {t('Talep Girildi · Portföyünde', 'Subscribed · In Portfolio')}
                    </div>
                  ) : (
                    <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-[#2B3139]">
                      <div className="grid grid-cols-4 gap-1.5">
                        {[10_000, 25_000, 75_000, 200_000].map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            onClick={() =>
                              setIpoAmountMap((prev) => ({ ...prev, [offer.offerId]: amt }))
                            }
                            className={`py-1 rounded-lg text-[11px] font-mono font-bold border cursor-pointer tabular-nums ${
                              budget === amt
                                ? 'bg-slate-900 dark:bg-[#FCD535] border-slate-900 dark:border-[#FCD535] text-white dark:text-[#0B0E11]'
                                : 'bg-slate-50 dark:bg-[#0B0E11] border-slate-200 dark:border-[#2B3139] text-slate-700 dark:text-[#EAECEF]'
                            }`}
                          >
                            {formatMoney(amt, state.currency, state.usdTryRate, true)}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        disabled={state.cashTry < budget}
                        onClick={() =>
                          subscribeMarketIpo(
                            {
                              offerId: offer.offerId,
                              ticker: offer.ticker,
                              companyName: offer.companyName,
                              sector: offer.sectorTr,
                              offerPriceTry: offer.offerPriceTry,
                            },
                            budget
                          )
                        }
                        className="w-full py-2.5 rounded-xl gold-gradient text-[#0B0E11] font-bold text-xs cursor-pointer disabled:opacity-40"
                      >
                        {t(
                          `Talep Gir (${estLots.toLocaleString('tr-TR')} Lot)`,
                          `Subscribe (${estLots.toLocaleString('tr-TR')} Shares)`
                        )}
                      </button>
                    </div>
                  )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* DESK 4: 0% COMMISSION INSTANT SPOT CONVERT / SWAP            */}
      {/* ============================================================ */}
      {desk === 'swap' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-6 bg-white dark:bg-[#181A20] border border-slate-200 dark:border-[#2B3139] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-[#EAECEF]">
                {t('0% Komisyon Anlık Spot Dönüştürücü', 'Zero-Fee Instant Spot Convert')}
              </h3>
              <span className="text-xs font-mono text-emerald-600 dark:text-[#0ECB81] font-bold">
                {t('Komisyon: %0.00', 'Fee: 0.00%')}
              </span>
            </div>

            {heldSymbols.length === 0 ? (
              <div className="p-8 rounded-xl bg-slate-50 dark:bg-[#0B0E11] border border-dashed border-slate-300 dark:border-[#2B3139] text-center space-y-2">
                <RefreshCw className="w-7 h-7 text-amber-500 mx-auto" />
                <div className="text-sm font-bold text-slate-900 dark:text-[#EAECEF]">
                  {t('Spot cüzdanında dönüştürülecek varlık yok', 'No spot holdings available to swap')}
                </div>
                <p className="text-xs text-slate-500 dark:text-[#848E9C]">
                  {t(
                    'Önce Vadeli & Spot terminalinden veya Sepetler sekmesinden herhangi bir varlık satın al.',
                    'Purchase any spot asset from the Terminal or Baskets tab first.'
                  )}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* From Asset */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B0E11] border border-slate-200 dark:border-[#2B3139] space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#848E9C]">
                    <span>{t('Dönüştürülecek Varlık (Cüzdanından)', 'From (Your Spot Wallet)')}</span>
                    {fromHolding && fromMarket && (
                      <span className="font-mono tabular-nums">
                        {t('Mevcut', 'Avail')}: {fromHolding.quantity.toFixed(4)} {effectiveSwapFrom}
                      </span>
                    )}
                  </div>
                  <select
                    value={effectiveSwapFrom}
                    onChange={(e) => setSwapFrom(e.target.value)}
                    className="w-full rounded-xl bg-white dark:bg-[#181A20] border border-slate-200 dark:border-[#2B3139] px-3 py-2.5 text-sm font-bold text-slate-900 dark:text-[#EAECEF]"
                  >
                    {heldSymbols.map((h) => {
                      const m = marketMap[h.symbol];
                      return (
                        <option key={h.symbol} value={h.symbol}>
                          {h.symbol} — {m?.name} ({formatMoney(h.quantity * (m?.priceTry ?? 0), state.currency, state.usdTryRate, true)})
                        </option>
                      );
                    })}
                  </select>

                  <div className="grid grid-cols-4 gap-1.5">
                    {[25, 50, 75, 100].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => setSwapFraction(pct)}
                        className={`py-1.5 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                          swapFraction === pct
                            ? 'bg-slate-900 dark:bg-[#FCD535] border-slate-900 dark:border-[#FCD535] text-white dark:text-[#0B0E11]'
                            : 'bg-white dark:bg-[#181A20] border-slate-200 dark:border-[#2B3139] text-slate-700 dark:text-[#EAECEF]'
                        }`}
                      >
                        %{pct}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Exchange Preview */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B0E11] border border-slate-200 dark:border-[#2B3139] space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#848E9C]">
                    <span>{t('Hedef Varlık (Alacağın)', 'To (Estimated Receive)')}</span>
                    <span className="font-mono tabular-nums text-amber-600 dark:text-[#FCD535] font-bold">
                      {swapTo}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between font-mono tabular-nums">
                    <div className="text-xl font-extrabold text-slate-900 dark:text-[#EAECEF]">
                      {swapEstReceiveQty >= 100
                        ? swapEstReceiveQty.toLocaleString('tr-TR', { maximumFractionDigits: 2 })
                        : swapEstReceiveQty.toLocaleString('tr-TR', { maximumFractionDigits: 5 })}{' '}
                      <span className="text-sm text-amber-600 dark:text-[#FCD535]">{swapTo}</span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-[#848E9C]">
                      ≈ {formatMoney(swapValueTry, state.currency, state.usdTryRate, true)}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!effectiveSwapFrom || effectiveSwapFrom === swapTo || swapValueTry < 10}
                  onClick={() => swapSpotAssets(effectiveSwapFrom, swapTo, swapFraction)}
                  className="w-full py-3.5 rounded-xl gold-gradient text-[#0B0E11] font-bold text-sm cursor-pointer disabled:opacity-40"
                >
                  {t(
                    `${effectiveSwapFrom} → ${swapTo} Anında Dönüştür (0% Komisyon)`,
                    `Convert ${effectiveSwapFrom} → ${swapTo} Instantly (0% Fee)`
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Right: Target Asset Picker */}
          <div className="lg:col-span-6 bg-white dark:bg-[#181A20] border border-slate-200 dark:border-[#2B3139] rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-[#EAECEF]">
                {t('Hedef Varlık Seç (254 Enstrüman)', 'Select Target Asset (254 Instruments)')}
              </h3>
              <TrendingUp className="w-4 h-4 text-amber-500" />
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={swapSearch}
                onChange={(e) => setSwapSearch(e.target.value)}
                placeholder={t('Sembol veya isim ara (ETH, GAUTRY, NVDA, THYAO)...', 'Search symbol or name (ETH, GOLD, NVDA)...')}
                className="w-full rounded-xl bg-slate-50 dark:bg-[#0B0E11] border border-slate-200 dark:border-[#2B3139] pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-[#EAECEF] focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="divide-y divide-slate-100 dark:divide-[#2B3139] max-h-[340px] overflow-y-auto rounded-xl border border-slate-200 dark:border-[#2B3139]">
              {filteredSwapTargets.map((m) => {
                const selected = swapTo === m.symbol;
                return (
                  <button
                    key={m.symbol}
                    type="button"
                    onClick={() => setSwapTo(m.symbol)}
                    className={`w-full px-3 py-2.5 flex items-center justify-between text-left text-xs transition-colors cursor-pointer ${
                      selected
                        ? 'bg-amber-50 dark:bg-amber-500/15'
                        : 'bg-white dark:bg-[#0B0E11] hover:bg-slate-50 dark:hover:bg-[#1E2329]'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <AssetIcon symbol={m.symbol} category={m.category} size="xs" />
                      <span className="font-bold text-slate-900 dark:text-[#EAECEF]">{m.symbol}</span>
                      <span className="text-slate-500 dark:text-[#848E9C] truncate">{m.name}</span>
                    </span>
                    <span className="font-mono tabular-nums shrink-0 text-right">
                      <span className="font-bold text-slate-900 dark:text-[#EAECEF] mr-2">
                        {formatPrice(m.priceTry, state.currency, state.usdTryRate)}
                      </span>
                      <span
                        className={
                          m.change24h >= 0
                            ? 'text-emerald-600 dark:text-[#0ECB81] font-semibold'
                            : 'text-rose-600 dark:text-[#F6465D] font-semibold'
                        }
                      >
                        {formatPct(m.change24h)}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
