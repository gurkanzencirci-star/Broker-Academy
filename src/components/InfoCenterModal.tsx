import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Building2,
  CandlestickChart,
  CheckCircle2,
  ChevronDown,
  Compass,
  Gamepad2,
  GraduationCap,
  HelpCircle,
  Info,
  Landmark,
  LayoutDashboard,
  Mail,
  Scale,
  Send,
  ShieldCheck,
  Sparkles,
  Wifi,
  X,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { FAQ_ITEMS } from '../data/holdingAndBots';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { NavSection } from '../types';
import { BrandLogo } from './BrandLogo';

export type InfoModalTab = 'guide' | 'about' | 'faq' | 'contact' | 'legal';

interface InfoCenterModalProps {
  open: boolean;
  initialTab?: InfoModalTab;
  onClose: () => void;
  onNavigate?: (section: NavSection) => void;
}

interface GuideChapter {
  id: string;
  section: NavSection;
  step: string;
  titleTr: string;
  titleEn: string;
  summaryTr: string;
  summaryEn: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
  highlightsTr: string[];
  highlightsEn: string[];
  tipTr: string;
  tipEn: string;
}

const GUIDE_CHAPTERS: GuideChapter[] = [
  {
    id: 'dashboard',
    section: 'dashboard',
    step: '01',
    titleTr: 'Anasayfa & Yönetici Kokpiti',
    titleEn: 'Dashboard & Executive Cockpit',
    summaryTr:
      'Holding adını anında düzenle, toplam servet eğrini canlı izle ve tek tıkla hızlı emir veya alarm kur.',
    summaryEn:
      'Edit your Holding name inline, monitor live consolidated equity, and place rapid trades or alerts.',
    icon: LayoutDashboard,
    accent: '#F5D37A',
    highlightsTr: [
      'Üst hero alanında Holding İsmi büyük puntoyla görünür; kalem simgesine tıklayıp adını istediğin an değiştirebilirsin.',
      'Sağ konsoldan Spot/Vadeli hızlı emir verebilir, Açık Pozisyonların için paylaşılabilir PnL Karnesi oluşturabilirsin.',
      'Portföy Isı Haritası, Varlık Dağılımı ve 6 Hızlı Erişim kartıyla tüm modüllere saniyeler içinde geçiş yap.',
    ],
    highlightsEn: [
      'Edit your Holding Name directly in the main hero display headline anytime.',
      'Execute instant Spot/Futures trades and generate shareable Position PnL Cards from the right console.',
      'Jump straight into any module via the 6 Quick-Access Cards, Portfolio Heatmap, and Asset Allocation chart.',
    ],
    tipTr: 'İpucu: Her gün “Günlük Ödül” butonunu toplayarak serini ve kasa bonusunu katla.',
    tipEn: 'Tip: Claim the Daily Bonus every day to grow your streak and cash bonus.',
  },
  {
    id: 'trade',
    section: 'trade',
    step: '02',
    titleTr: 'Borsa Terminali, Emir Defteri & 125x Vadeli',
    titleEn: 'Exchange Terminal, Order Book & 125x Futures',
    summaryTr:
      'Canlı mum grafikleri, gerçek zamanlı alış/satış kademeleri, Spot & 125x kaldıraçlı işlemler ve paylaşılabilir PnL karnesi.',
    summaryEn:
      'Live candlesticks, real-time order book depth levels, Spot & 125x Futures, and shareable PnL cards.',
    icon: CandlestickChart,
    accent: '#0ECB81',
    highlightsTr: [
      'Kripto pariteleri WebSocket ile saniyelik güncellenir; BIST 100, ABD hisseleri, döviz ve altın anlık senkronize olur.',
      'Grafiğin hemen yanında canlı Emir Defteri (Alış/Satış kademeleri) yer alır; kademe fiyatına tıklayıp anında emir doldurabilirsin.',
      'Açık Pozisyonlar listesinde her pozisyonun yanındaki “PnL Paylaş” butonuyla yüksek çözünürlüklü karne indir.',
    ],
    highlightsEn: [
      'Crypto pairs stream live via WebSocket while BIST 100, US stocks, FX, and gold refresh continuously.',
      'Live Order Book bid/ask depth sits right beside the chart — click any price level to pre-fill orders.',
      'Click Share PnL on any open position row to export an HD PNG/SVG trade card.',
    ],
    tipTr: 'İpucu: İzole/Çapraz marjin seçip TP/SL (Kâr Al / Zarar Durdur) koyarak likidasyon riskini kontrol et.',
    tipEn: 'Tip: Always set TP/SL levels with Isolated or Cross margin to manage liquidation risk.',
  },
  {
    id: 'holding',
    section: 'holding',
    step: '03',
    titleTr: 'Holding Yönetimi, Halka Arz, Bölünme & Auto-KAP',
    titleEn: 'Holding Management, IPO, Splits & Auto-KAP',
    summaryTr:
      'Departmanlarını büyüt, şirketini halka arz et; halka açıldıktan sonra bedelli/bedelsiz bölünme ve Auto-KAP bildirimi yönet.',
    summaryEn:
      'Scale departments, take your Holding public, and run paid/bonus splits plus Auto-KAP regulatory disclosures.',
    icon: Building2,
    accent: '#38BDF8',
    highlightsTr: [
      'Hazine, Ar-Ge, Enerji ve PR departmanlarını yükseltip profesyonel trader ekibi ve Oto-İK kur.',
      '4 Halka Arz adımını tamamlayıp borsa gongunu çal ve şirketine milyonlarca TL taze sermaye çek.',
      'Halka açık hissende Bedelsiz Bölünme (%50–%200), Bedelli Sermaye Artırımı, Temettü, Geri Alım ve Auto-KAP bildirimlerini yönet.',
    ],
    highlightsEn: [
      'Upgrade Treasury, R&D, Energy, and PR departments while automating your brokerage staff.',
      'Complete the 4 IPO stages to ring the exchange bell and raise institutional capital.',
      'Run Bonus Splits, Paid Rights Issues, Dividends, Share Buybacks, and Auto-KAP disclosures.',
    ],
    tipTr: 'İpucu: Bedelsiz bölünme hisse likiditesini ve bireysel yatırımcı sayısını artırırken, Bedelli kasaya taze nakit getirir.',
    tipEn: 'Tip: Bonus splits boost stock liquidity and investor count; Paid rights issues inject fresh cash into treasury.',
  },
  {
    id: 'zncfinance',
    section: 'zncfinance',
    step: '04',
    titleTr: 'Aracı Kurum Merkezi (Brokerage HQ)',
    titleEn: 'Brokerage HQ Operations',
    summaryTr:
      'Kendi aracı kurumunu kur, Genel Müdür ve 4 direktör ata, borsaya yeni varlık listele veya riskli varlıkları delist et.',
    summaryEn:
      'Establish your brokerage, appoint a General Manager & 4 directors, and manage asset listings or delistings.',
    icon: Landmark,
    accent: '#A855F7',
    highlightsTr: [
      'Genel Müdür ve direktör kadrosu komisyon verimliliğini, regülasyon uyumunu ve günlük kârı otomatik artırır.',
      'Listeleme / Delist Kurulunda yeni coin veya hisseleri tahtaya alabilir, hacmi düşenleri askıya alabilirsin.',
      'Komisyon oranını ve likidite politikasını piyasa koşullarına göre dinamik ayarla.',
    ],
    highlightsEn: [
      'Your appointed General Manager and directors boost fee efficiency, compliance, and daily income.',
      'List new assets onto your exchange board or delist low-liquidity tickers via the Listing Committee.',
      'Tune brokerage commission rates and liquidity policy dynamically.',
    ],
    tipTr: 'İpucu: Yüksek hacimli popüler varlıkları listelemek günlük komisyon gelirini katlar.',
    tipEn: 'Tip: Listing high-volume assets multiplies daily commission revenue.',
  },
  {
    id: 'arena',
    section: 'arena',
    step: '05',
    titleTr: 'Oyun Arenası (Açılır Pencere Modları)',
    titleEn: 'Game Arena (Dedicated Popup Modes)',
    summaryTr:
      '1v1 Düello, 5×5 Kasa Avı, Borsa Crash, Boss Savaşları, Küresel Tycoon ve Müzayede ayrı açılır oyun penceresinde çalışır.',
    summaryEn:
      '1v1 Duels, 5x5 Vault Mines, Market Crash, Boss Battles, Global Tycoon, and Auctions open in a dedicated game window.',
    icon: Gamepad2,
    accent: '#F97316',
    highlightsTr: [
      'Arenada herhangi bir oyun kartına tıkladığında oyun sayfayı uzatmak yerine temiz bir tam odak açılır pencerede (modal) açılır.',
      'Pencere üstündeki hızlı oyun çubuğuyla lobiden çıkmadan oyunlar arası geçiş yapabilir veya ESC ile kapatabilirsin.',
      'Her galibiyet nakit ödül, XP ve kariyer rozetleri kazandırır.',
    ],
    highlightsEn: [
      'Clicking any game card launches a focused popup game theater modal instead of cluttering the page.',
      'Switch games directly from the modal top bar or press ESC anytime to return to the lobby.',
      'Every victory earns cash rewards, XP, and career medals.',
    ],
    tipTr: 'İpucu: Küresel Tycoon’da İstanbul, Dubai, Londra, New York, Tokyo ve Zürih varlıklarıyla pasif gelir ağı kur.',
    tipEn: 'Tip: Build passive income cities across Istanbul, Dubai, London, New York, Tokyo, and Zurich in Global Tycoon.',
  },
  {
    id: 'academy',
    section: 'academy',
    step: '06',
    titleTr: 'Akademi, Ders Yolu & Uluslararası Diploma',
    titleEn: 'Academy, Lesson Path & International Diploma',
    summaryTr:
      'Sıfırdan piyasa uzmanlığına: Ders Yolu, interaktif mum formasyon pratiği, grafik çizim laboratuvarı ve akredite diploma.',
    summaryEn:
      'From beginner to market pro: Lesson Path, interactive candlestick drills, chart lab, and accredited diploma.',
    icon: GraduationCap,
    accent: '#10B981',
    highlightsTr: [
      'Ders Yolundaki modülleri bitirerek XP ve pratik bilgi kazan; Grafik Stüdyosunda gerçek mumlarla formasyon avla.',
      'Sertifika Sınavında ≥%70 başarı yakaladığında QR doğrulamalı, 6.0 ECTS kredili Uluslararası Uzmanlık Diplomanı PNG/SVG indir.',
      'Tüm eğitim ve canlı piyasa akışı %100 ücretsizdir; harici ücretli kota sınırı yoktur.',
    ],
    highlightsEn: [
      'Complete Lesson Path modules and practice live candlestick patterns in the Chart Studio.',
      'Pass the Certification Exam (≥70%) to download your QR-verified 6.0 ECTS Executive Diploma in HD PNG/SVG.',
      'All lessons and live market feeds run 100% free with zero paid API limits.',
    ],
    tipTr: 'İpucu: Diplomanı “Akademik Fildişi” veya “Obsidyen Altın” tasarım temasıyla 2400×1700px baskı kalitesinde indirebilirsin.',
    tipEn: 'Tip: Export your diploma in Academic Ivory or Obsidian Gold at print-ready 2400x1700px resolution.',
  },
];

const EN_FAQ_ITEMS = [
  {
    q: 'Does Broker Academy use real money?',
    a: 'No. All spot trades, 125x leveraged futures, options, and holding investments run strictly on virtual simulator funds for zero-risk education and entertainment.',
  },
  {
    q: 'Are market prices updated in real time?',
    a: 'Yes. Crypto pairs stream live second-by-second via public WebSocket feeds, while BIST 100 stocks, US equities, FX rates, and precious metals refresh continuously without paid API keys.',
  },
  {
    q: 'How do Holding Bonus/Rights Splits and Auto-KAP work?',
    a: 'Once your Holding completes its IPO, you can execute Bonus Splits (Bedelsiz), Paid Rights Issues (Bedelli), Dividends, Buybacks, and automated or manual KAP disclosures from the Holding > IPO panel.',
  },
  {
    q: 'How do I share my open position PnL card?',
    a: 'Click the Share PnL button next to any open position in the Exchange Terminal or Dashboard console to customize and download an HD PNG/SVG card.',
  },
  {
    q: 'How is my progress saved?',
    a: 'Your entire portfolio, academy diploma progress, and holding empire save locally in your browser automatically, and you can also sync to the cloud by signing in with Google from your Profile.',
  },
];

export const InfoCenterModal: React.FC<InfoCenterModalProps> = ({
  open,
  initialTab = 'guide',
  onClose,
  onNavigate,
}) => {
  const { lang, t } = useAppSettings();
  const [tab, setTab] = useState<InfoModalTab>(initialTab);
  const [activeGuideId, setActiveGuideId] = useState<string>('dashboard');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactTopic, setContactTopic] = useState('general');
  const [contactMsg, setContactMsg] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
    }
  }, [open, initialTab]);

  if (!open) return null;

  const faqList = lang === 'en' ? EN_FAQ_ITEMS : FAQ_ITEMS;
  const activeChapter =
    GUIDE_CHAPTERS.find((c) => c.id === activeGuideId) ?? GUIDE_CHAPTERS[0];

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMsg.trim()) return;
    setContactSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-[95] bg-black/78 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-2xl bg-[#0D121D] border border-white/[0.12] shadow-2xl overflow-hidden my-auto flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-white/[0.08] flex items-center justify-between gap-3 bg-[#080B12] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo size="sm" showSubtitle={false} />
            <div className="hidden sm:block h-5 w-px bg-white/[0.1]" />
            <div className="min-w-0">
              <div className="font-display font-bold text-sm sm:text-base text-white truncate">
                {t('Kullanım Rehberi & Bilgi Merkezi', 'User Guide & Knowledge Center')}
              </div>
              <div className="text-[11px] text-[#8D98A9] truncate">
                {t(
                  'Platformun tüm modüllerini adım adım keşfet · %100 Ücretsiz Canlı Veri',
                  'Step-by-step guide to every platform module · 100% Free Live Data'
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-[#9AA6B8] hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 sm:px-6 py-2.5 border-b border-white/[0.08] bg-[#0A0E16] flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          {(
            [
              { id: 'guide', labelTr: 'Nasıl Kullanılır?', labelEn: 'User Guide', icon: Compass },
              { id: 'about', labelTr: 'Hakkımızda', labelEn: 'About', icon: Info },
              { id: 'faq', labelTr: 'S.S.S.', labelEn: 'FAQ', icon: HelpCircle },
              { id: 'contact', labelTr: 'İletişim', labelEn: 'Contact', icon: Mail },
              { id: 'legal', labelTr: 'Yasal & Gizlilik', labelEn: 'Legal', icon: Scale },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`h-9 px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'gold-gradient text-[#07090D]'
                    : 'bg-[#121927] text-[#B7C0CE] hover:bg-[#192235] hover:text-white border border-white/[0.06]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{t(item.labelTr, item.labelEn)}</span>
              </button>
            );
          })}
        </div>

        {/* Body Content */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-5">
          {/* TAB 1: INTERACTIVE STEP-BY-STEP USER GUIDE */}
          {tab === 'guide' && (
            <div className="space-y-5">
              {/* Visual Hero Banner */}
              <div className="relative rounded-2xl overflow-hidden border border-white/[0.1] min-h-[155px] flex items-end">
                <img
                  src={APP_IMAGES.guidePlatformDesk}
                  alt={t('Broker Academy Kullanım Rehberi', 'Broker Academy User Guide')}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-55"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#070A10]/95 via-[#070A10]/80 to-[#070A10]/35" />
                <div className="relative z-10 p-5 w-full flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-widest text-[#F5D37A] inline-flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" />
                      {t('ADIM ADIM PLATFORM KILAVUZU', 'INTERACTIVE PLATFORM HANDBOOK')}
                    </div>
                    <h3 className="font-display font-extrabold text-xl sm:text-2xl text-white mt-1">
                      {t(
                        '6 Adımda Broker Academy Uzmanı Ol',
                        'Master Broker Academy in 6 Steps'
                      )}
                    </h3>
                    <p className="text-xs text-[#C8D0DC] mt-1 max-w-xl">
                      {t(
                        'Anasayfadan 125x vadeli terminale, halka arz ve KAP yönetiminden oyun arenasına kadar her özelliği tek ekrandan öğren.',
                        'Learn every feature from the executive dashboard and 125x terminal to IPO/KAP management and the popup Game Arena.'
                      )}
                    </p>
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-[#0ECB81]/15 border border-[#0ECB81]/35 text-[#0ECB81] text-xs font-bold inline-flex items-center gap-1.5">
                    <Wifi className="w-3.5 h-3.5" />
                    <span>{t('Canlı Veri · 0 ₺ Risk', 'Live Data · Zero Risk')}</span>
                  </div>
                </div>
              </div>

              {/* Interactive Chapter Selector Grid + Detail Viewer */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-5 space-y-2">
                  {GUIDE_CHAPTERS.map((ch) => {
                    const Icon = ch.icon;
                    const active = ch.id === activeChapter.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setActiveGuideId(ch.id)}
                        className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-3 ${
                          active
                            ? 'bg-[#151E30] border-[#F5D37A]/55 text-white shadow-md'
                            : 'bg-[#0A0E16] border-white/[0.06] text-[#9AA6B8] hover:border-white/[0.15] hover:text-white'
                        }`}
                      >
                        <div
                          className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 font-mono font-extrabold text-xs border"
                          style={{
                            backgroundColor: `${ch.accent}18`,
                            borderColor: `${ch.accent}45`,
                            color: ch.accent,
                          }}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-[10px] font-mono font-bold text-[#7D8899]">
                            {t(`BÖLÜM ${ch.step}`, `CHAPTER ${ch.step}`)}
                          </div>
                          <div className="font-bold text-xs sm:text-[13px] truncate">
                            {t(ch.titleTr, ch.titleEn)}
                          </div>
                        </div>
                        <ArrowRight
                          className={`w-4 h-4 shrink-0 transition-transform ${
                            active ? 'text-[#F5D37A] translate-x-0.5' : 'opacity-30'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Selected Chapter Deep Dive */}
                <div className="lg:col-span-7 rounded-2xl bg-[#0A0E16] border border-white/[0.08] p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span
                          className="text-[11px] font-mono font-extrabold uppercase tracking-wider"
                          style={{ color: activeChapter.accent }}
                        >
                          {t(`ADIM ${activeChapter.step} / 06`, `STEP ${activeChapter.step} / 06`)}
                        </span>
                        <h4 className="font-display font-extrabold text-lg sm:text-xl text-white mt-0.5">
                          {t(activeChapter.titleTr, activeChapter.titleEn)}
                        </h4>
                        <p className="text-xs sm:text-sm text-[#9AA6B8] mt-1 leading-relaxed">
                          {t(activeChapter.summaryTr, activeChapter.summaryEn)}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {(lang === 'en'
                        ? activeChapter.highlightsEn
                        : activeChapter.highlightsTr
                      ).map((line, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-[#111826] border border-white/[0.06] flex items-start gap-2.5 text-xs sm:text-[13px] text-[#E2E8F0] leading-relaxed"
                        >
                          <CheckCircle2
                            className="w-4 h-4 shrink-0 mt-0.5"
                            style={{ color: activeChapter.accent }}
                          />
                          <span>{line}</span>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-xl bg-[#F5D37A]/10 border border-[#F5D37A]/30 px-3.5 py-3 text-xs text-[#F5D37A] flex items-start gap-2">
                      <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{t(activeChapter.tipTr, activeChapter.tipEn)}</span>
                    </div>
                  </div>

                  {/* Quick Jump + Next Chapter Controls */}
                  <div className="pt-3 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const idx = GUIDE_CHAPTERS.findIndex((c) => c.id === activeChapter.id);
                        const next = GUIDE_CHAPTERS[(idx + 1) % GUIDE_CHAPTERS.length];
                        setActiveGuideId(next.id);
                      }}
                      className="h-9 px-3.5 rounded-xl bg-[#141D2E] hover:bg-[#1C2840] border border-white/[0.08] text-xs font-bold text-white cursor-pointer whitespace-nowrap"
                    >
                      {t('Sonraki Bölüm →', 'Next Chapter →')}
                    </button>

                    {onNavigate && (
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate(activeChapter.section);
                          onClose();
                        }}
                        className="h-9 px-4 rounded-xl gold-gradient text-[#07090D] font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <span>{t('Bu Bölüme Git', 'Open This Module')}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ABOUT */}
          {tab === 'about' && (
            <div className="space-y-4 text-sm text-[#CBD5E1] leading-relaxed">
              <div className="rounded-2xl bg-[#0A0E16] border border-white/[0.08] p-5 space-y-3">
                <div className="flex items-center gap-2 text-[#F5D37A] font-display font-bold text-lg">
                  <ShieldCheck className="w-5 h-5" />
                  <span>{t('Broker Academy Nedir?', 'What is Broker Academy?')}</span>
                </div>
                <p>
                  {t(
                    'Broker Academy; gerçek zamanlı küresel kripto, Borsa İstanbul (BIST 100), ABD hisseleri, döviz, altın ve TEFAS fon verilerini sıfır riskli profesyonel bir al-sat, aracı kurum yönetimi, kurumsal holding halka arzı ve finans akademisi deneyimiyle birleştiren yeni nesil eğitim simülatörüdür.',
                    'Broker Academy is a next-generation zero-risk financial training simulator combining real-time crypto, BIST 100, US stocks, FX, metals, and funds with brokerage management, corporate IPO governance, and accredited financial education.'
                  )}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="p-3.5 rounded-xl bg-[#111826] border border-white/[0.06]">
                    <div className="font-mono font-extrabold text-lg text-[#0ECB81]">%100 Ücretsiz</div>
                    <div className="text-xs text-[#9AA6B8] mt-0.5">
                      {t('Canlı piyasa verileri ve yapay kota olmadan kesintisiz kullanım', 'Live market feeds with zero paid API quota barriers')}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#111826] border border-white/[0.06]">
                    <div className="font-mono font-extrabold text-lg text-[#F5D37A]">125x Terminal</div>
                    <div className="text-xs text-[#9AA6B8] mt-0.5">
                      {t('Canlı emir defteri, kademeler, TP/SL ve paylaşılabilir PnL karnesi', 'Live order book depth, TP/SL, and shareable PnL cards')}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#111826] border border-white/[0.06]">
                    <div className="font-mono font-extrabold text-lg text-[#38BDF8]">Holding &amp; KAP</div>
                    <div className="text-xs text-[#9AA6B8] mt-0.5">
                      {t('Halka arz, bedelli/bedelsiz bölünme ve Auto-KAP bildirim motoru', 'IPO launch, paid/bonus splits, and Auto-KAP disclosure engine')}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: FAQ */}
          {tab === 'faq' && (
            <div className="space-y-2.5">
              {faqList.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={idx}
                    className="rounded-xl bg-[#0A0E16] border border-white/[0.08] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 cursor-pointer hover:bg-white/[0.02]"
                    >
                      <span className="font-semibold text-sm text-white">{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#8D98A9] shrink-0 transition-transform ${
                          isOpen ? 'rotate-180 text-[#F5D37A]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 text-xs sm:text-sm text-[#B7C0CE] leading-relaxed border-t border-white/[0.06] pt-3">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 4: CONTACT */}
          {tab === 'contact' && (
            <div className="rounded-2xl bg-[#0A0E16] border border-white/[0.08] p-5">
              {contactSubmitted ? (
                <div className="py-8 text-center space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-[#0ECB81] mx-auto" />
                  <h4 className="font-display font-bold text-lg text-white">
                    {t('Mesajınız İletildi', 'Message Received')}
                  </h4>
                  <p className="text-xs text-[#9AA6B8] max-w-md mx-auto">
                    {t(
                      'Destek ve ürün geliştirme ekibimiz talebinizi kayda aldı. En kısa sürede geri dönüş sağlanacaktır.',
                      'Our support team has recorded your inquiry and will respond shortly.'
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setContactSubmitted(false);
                      setContactMsg('');
                    }}
                    className="h-9 px-4 rounded-xl bg-[#161F30] text-xs font-bold text-white cursor-pointer"
                  >
                    {t('Yeni Mesaj Gönder', 'Send Another Message')}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-[#9AA6B8] mb-1">
                        {t('Ad Soyad', 'Full Name')}
                      </label>
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        className="w-full h-10 px-3.5 rounded-xl bg-[#111826] border border-white/[0.08] text-sm text-white focus:border-[#F5D37A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#9AA6B8] mb-1">
                        {t('E-Posta', 'Email')}
                      </label>
                      <input
                        type="email"
                        required
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        className="w-full h-10 px-3.5 rounded-xl bg-[#111826] border border-white/[0.08] text-sm text-white focus:border-[#F5D37A] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-[#9AA6B8] mb-1">
                      {t('Konu', 'Topic')}
                    </label>
                    <select
                      value={contactTopic}
                      onChange={(e) => setContactTopic(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-xl bg-[#111826] border border-white/[0.08] text-sm text-white focus:border-[#F5D37A] focus:outline-none"
                    >
                      <option value="general">{t('Genel Destek', 'General Support')}</option>
                      <option value="feedback">{t('Özellik Önerisi', 'Feature Suggestion')}</option>
                      <option value="academy">{t('Akademi & Sertifika', 'Academy & Certificate')}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#9AA6B8] mb-1">
                      {t('Mesajınız', 'Message')}
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={contactMsg}
                      onChange={(e) => setContactMsg(e.target.value)}
                      className="w-full p-3.5 rounded-xl bg-[#111826] border border-white/[0.08] text-sm text-white focus:border-[#F5D37A] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-10 px-5 rounded-xl gold-gradient text-[#07090D] font-extrabold text-xs inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>{t('Gönder', 'Submit')}</span>
                  </button>
                </form>
              )}
            </div>
          )}

          {/* TAB 5: LEGAL */}
          {tab === 'legal' && (
            <div className="rounded-2xl bg-[#0A0E16] border border-white/[0.08] p-5 space-y-3 text-xs sm:text-sm text-[#B7C0CE] leading-relaxed">
              <h4 className="font-display font-bold text-base text-white">
                {t('Yasal Uyarı, Simülasyon Beyanı ve Gizlilik', 'Legal Disclaimer, Simulation Notice & Privacy')}
              </h4>
              <p>
                {t(
                  'Broker Academy tamamen eğitim, finansal okuryazarlık ve strateji simülasyonu amacıyla tasarlanmıştır. Platform içindeki hiçbir veri, teknik sinyal, grafik analizi, KAP simülasyonu veya ders içeriği SPK kapsamında yatırım danışmanlığı veya al-sat tavsiyesi niteliği taşımaz.',
                  'Broker Academy is strictly an educational financial simulator. No prices, technical signals, simulated disclosures, or academic lessons constitute licensed financial or investment advice.'
                )}
              </p>
              <p>
                {t(
                  'Tüm bakiyeler, kaldıraçlı pozisyonlar, halka arz gelirleri ve holding varlıkları sanal oyun içi birimlerdir; gerçek para yatırılmaz veya çekilmez. Yerel veriler tarayıcınızda güvenle saklanır.',
                  'All balances, leveraged positions, IPO proceeds, and holding assets are virtual simulator units; no real money is deposited or withdrawn.'
                )}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
