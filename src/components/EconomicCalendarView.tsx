import React, { useMemo, useState } from 'react';
import { ArrowUpRight, CalendarClock, Flame, Globe2, Landmark } from 'lucide-react';
import { APP_IMAGES } from '../data/signalsAndBaskets';

interface EconomicEvent {
  id: string;
  region: 'TR' | 'US' | 'EU' | 'GLOBAL';
  regionLabel: string;
  timeLabel: string;
  dayOffsetLabel: string;
  title: string;
  impact: 'Yüksek' | 'Orta' | 'Düşük';
  forecast: string;
  previous: string;
  analysisNote: string;
  relatedSymbols: string[];
}

const MACRO_EVENTS: EconomicEvent[] = [
  {
    id: 'ev_tcmb',
    region: 'TR',
    regionLabel: 'Türkiye · TCMB',
    timeLabel: '14:00 TSİ',
    dayOffsetLabel: 'Bu Hafta · Perşembe',
    title: 'TCMB Para Politikası Kurulu (PPK) Faiz Kararı',
    impact: 'Yüksek',
    forecast: '%45,00',
    previous: '%45,00',
    analysisNote:
      'Sürpriz faiz adımları veya şahin/güvercin karar metni BIST Bankacılık endeksi ve USD/TRY üzerinde anlık yüksek volatilite yaratır.',
    relatedSymbols: ['USDTRY', 'AKBNK', 'GARAN', 'THYAO'],
  },
  {
    id: 'ev_fed',
    region: 'US',
    regionLabel: 'ABD · FED',
    timeLabel: '21:00 TSİ',
    dayOffsetLabel: 'Önümüzdeki Çarşamba',
    title: 'FED FOMC Faiz Kararı ve Powell Basın Toplantısı',
    impact: 'Yüksek',
    forecast: '%4,50',
    previous: '%4,50',
    analysisNote:
      'Küresel likidite yönünü belirleyen en kritik veri. Güvercin ton Bitcoin, Nasdaq teknoloji hisseleri ve Ons Altın için güçlü ralli tetikleyicidir.',
    relatedSymbols: ['BTC', 'ETH', 'XAUUSD', 'NVDA'],
  },
  {
    id: 'ev_uscpi',
    region: 'US',
    regionLabel: 'ABD · BLS',
    timeLabel: '15:30 TSİ',
    dayOffsetLabel: 'Salı',
    title: 'ABD Yıllık Tüketici Fiyat Endeksi (TÜFE / CPI)',
    impact: 'Yüksek',
    forecast: '%2,8',
    previous: '%2,9',
    analysisNote:
      'Beklentinin altında gelen enflasyon verisi riskli varlıklarda (kripto ve ABD hisseleri) sert alış, yüksek veri ise dolar endeksinde güçlenme getirir.',
    relatedSymbols: ['BTC', 'SOL', 'AAPL', 'EURUSD'],
  },
  {
    id: 'ev_tuik',
    region: 'TR',
    regionLabel: 'Türkiye · TÜİK',
    timeLabel: '10:00 TSİ',
    dayOffsetLabel: 'Ayın 3. Günü',
    title: 'Türkiye Aylık & Yıllık Enflasyon (TÜFE) Verisi',
    impact: 'Yüksek',
    forecast: '%2,40',
    previous: '%2,65',
    analysisNote:
      'Dezenflasyon patikasına uyumlu veri BIST 100 genelinde yabancı girişini ve gram altın/döviz dengesini doğrudan etkiler.',
    relatedSymbols: ['GAUTRY', 'THYAO', 'ASELS', 'BIMAS'],
  },
  {
    id: 'ev_nfp',
    region: 'US',
    regionLabel: 'ABD · İşgücü',
    timeLabel: '15:30 TSİ',
    dayOffsetLabel: 'Cuma',
    title: 'ABD Tarım Dışı İstihdam (Non-Farm Payrolls)',
    impact: 'Yüksek',
    forecast: '185K',
    previous: '198K',
    analysisNote:
      'İlk 15 dakikada hem yukarı hem aşağı sert likidite fitilleri (whipsaw) oluşur; yüksek kaldıraçlı pozisyonlarda stop-loss yönetimi kritiktir.',
    relatedSymbols: ['XAUUSD', 'EURUSD', 'BTC', 'TSLA'],
  },
  {
    id: 'ev_ecb',
    region: 'EU',
    regionLabel: 'Euro Bölgesi · ECB',
    timeLabel: '15:15 TSİ',
    dayOffsetLabel: 'Perşembe',
    title: 'Avrupa Merkez Bankası (ECB) Faiz Oranı Kararı',
    impact: 'Orta',
    forecast: '%2,75',
    previous: '%3,00',
    analysisNote:
      'EUR/USD paritesi ile Avrupa ihracat ağırlıklı BIST sanayi ve otomotiv şirketlerinin marj beklentilerini etkiler.',
    relatedSymbols: ['EURUSD', 'FROTO', 'TOASO', 'SISE'],
  },
  {
    id: 'ev_oil',
    region: 'GLOBAL',
    regionLabel: 'Küresel · Enerji',
    timeLabel: '17:30 TSİ',
    dayOffsetLabel: 'Her Çarşamba',
    title: 'ABD Haftalık Ham Petrol Stokları (EIA)',
    impact: 'Orta',
    forecast: '-1,4M Varil',
    previous: '+0,8M Varil',
    analysisNote:
      'Stoklarda beklenmedik düşüş Brent petrol fiyatlarını destekler; havacılık ve rafineri hisselerinde ayrışma yaratır.',
    relatedSymbols: ['BRENT', 'TUPRS', 'THYAO'],
  },
  {
    id: 'ev_eth_etf',
    region: 'GLOBAL',
    regionLabel: 'Küresel · Kripto',
    timeLabel: '23:00 TSİ',
    dayOffsetLabel: 'Günlük Kapanış',
    title: 'Kurumsal Spot Kripto ETF Günlük Net Giriş Raporu',
    impact: 'Orta',
    forecast: '+$320M',
    previous: '+$245M',
    analysisNote:
      'Üst üste pozitif kurumsal ETF akışı, Bitcoin hakimiyeti üzerinden majör altcoinlerde orta vadeli trend kırılımını hızlandırır.',
    relatedSymbols: ['BTC', 'ETH', 'SOL', 'BNB'],
  },
];

interface EconomicCalendarViewProps {
  onJumpToSymbol?: (symbol: string) => void;
}

export const EconomicCalendarView: React.FC<EconomicCalendarViewProps> = ({
  onJumpToSymbol,
}) => {
  const [regionFilter, setRegionFilter] = useState<'ALL' | 'TR' | 'US' | 'EU' | 'GLOBAL'>('ALL');
  const [impactFilter, setImpactFilter] = useState<'ALL' | 'Yüksek' | 'Orta'>('ALL');

  const filtered = useMemo(
    () =>
      MACRO_EVENTS.filter((e) => {
        if (regionFilter !== 'ALL' && e.region !== regionFilter) return false;
        if (impactFilter !== 'ALL' && e.impact !== impactFilter) return false;
        return true;
      }),
    [regionFilter, impactFilter]
  );

  return (
    <div className="space-y-4 animate-page-enter">
      {/* Visual Central Bank & Macro Calendar Hero + Filters */}
      <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl overflow-hidden">
        <div className="media-hero-dark relative min-h-[150px] flex flex-col justify-end p-5">
          <img
            src={APP_IMAGES.macroCentralBank}
            alt="Küresel Merkez Bankaları ve Makro Ekonomi Merkezi"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/82 to-[#0B0E11]/45" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-[#FCD535] tracking-wider flex items-center gap-1.5">
                <CalendarClock className="w-4 h-4" />
                MAKRO EKONOMİK TAKVİM &amp; MERKEZ BANKASI AJANDASI
              </div>
              <h3 className="font-display font-extrabold text-xl sm:text-2xl text-white mt-1">
                Piyasaları Hareketlendiren Kritik Veri ve Kararlar
              </h3>
              <p className="text-xs text-slate-200/90 mt-1 max-w-2xl">
                TCMB, FED, ECB, enflasyon ve istihdam verilerini takip et; etkilenen paritelerin
                grafiğine tek tıkla geç.
              </p>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs tabular-nums shrink-0">
              <div className="px-3 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-sm">
                <div className="font-sans text-[10px] text-slate-300">Yüksek Etki</div>
                <div className="text-sm font-extrabold text-[#F6465D]">
                  {MACRO_EVENTS.filter((e) => e.impact === 'Yüksek').length} Karar
                </div>
              </div>
              <div className="px-3 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-sm">
                <div className="font-sans text-[10px] text-slate-300">Toplam Veri</div>
                <div className="text-sm font-extrabold text-[#FCD535]">
                  {MACRO_EVENTS.length} Gündem
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-3.5 sm:px-5 border-t border-[#2B3139] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 bg-[#0B0E11] border border-[#2B3139] p-1 rounded-xl">
            {(
              [
                { id: 'ALL', label: 'Tümü' },
                { id: 'TR', label: 'Türkiye' },
                { id: 'US', label: 'ABD' },
                { id: 'EU', label: 'Avrupa' },
                { id: 'GLOBAL', label: 'Küresel' },
              ] as const
            ).map((r) => (
              <button
                key={r.id}
                onClick={() => setRegionFilter(r.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  regionFilter === r.id
                    ? 'gold-gradient text-[#0B0E11]'
                    : 'text-[#EAECEF] hover:bg-[#1E2329]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setImpactFilter((v) => (v === 'Yüksek' ? 'ALL' : 'Yüksek'))}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              impactFilter === 'Yüksek'
                ? 'bg-[#F6465D]/15 border-[#F6465D] text-[#F6465D]'
                : 'bg-[#0B0E11] border-[#2B3139] text-[#EAECEF]'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            Sadece Yüksek Etki
          </button>
        </div>
      </div>

      {/* Events List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((ev) => {
          const isHigh = ev.impact === 'Yüksek';
          return (
            <div
              key={ev.id}
              className="bg-[#181A20] border border-[#2B3139] hover:border-[#474D57] rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs">
                    {ev.region === 'TR' ? (
                      <Landmark className="w-4 h-4 text-[#FCD535] shrink-0" />
                    ) : (
                      <Globe2 className="w-4 h-4 text-[#38BDF8] shrink-0" />
                    )}
                    <span className="font-bold text-[#FCD535]">{ev.regionLabel}</span>
                    <span className="text-[#848E9C]">·</span>
                    <span className="font-mono text-[#EAECEF]">
                      {ev.dayOffsetLabel} ({ev.timeLabel})
                    </span>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border shrink-0 ${
                      isHigh
                        ? 'bg-[#F6465D]/15 border-[#F6465D]/40 text-[#F6465D]'
                        : 'bg-[#FCD535]/15 border-[#FCD535]/40 text-[#FCD535]'
                    }`}
                  >
                    {ev.impact} Etki
                  </span>
                </div>

                <h4 className="font-display font-bold text-base text-white">{ev.title}</h4>

                <div className="grid grid-cols-2 gap-2.5 p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139] font-mono tabular-nums text-xs">
                  <div>
                    <div className="text-[10px] font-sans text-[#848E9C]">Piyasa Beklentisi</div>
                    <div className="font-bold text-[#FCD535] mt-0.5">{ev.forecast}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-sans text-[#848E9C]">Önceki Açıklanan</div>
                    <div className="font-bold text-white mt-0.5">{ev.previous}</div>
                  </div>
                </div>

                <p className="text-xs text-[#B7BDC6] leading-relaxed">{ev.analysisNote}</p>
              </div>

              <div className="pt-3 border-t border-[#2B3139] flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-[#848E9C]">Etkilenen Pariteler:</span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {ev.relatedSymbols.map((sym) => (
                    <button
                      key={sym}
                      onClick={() => onJumpToSymbol?.(sym)}
                      className="px-2.5 py-1 rounded-lg bg-[#0B0E11] border border-[#2B3139] hover:border-[#FCD535] text-[11px] font-mono font-bold text-[#EAECEF] hover:text-[#FCD535] flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      {sym}
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
