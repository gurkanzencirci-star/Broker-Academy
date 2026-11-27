import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Calculator,
  CandlestickChart,
  CheckCircle2,
  Gamepad2,
  GraduationCap,
  Sparkles,
  X,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { NavSection } from '../types';

export const TOUR_STORAGE_KEY = 'broker_academy_tour_done_v1';

interface OnboardingTourModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate?: (section: NavSection) => void;
}

const STEPS = [
  {
    id: 'trade',
    section: 'trade' as NavSection,
    icon: CandlestickChart,
    accent: '#0ECB81',
    titleTr: '1. Canlı Borsa & 125x İşlem Masası',
    titleEn: '1. Live Exchange & 125x Trading Desk',
    descTr:
      'BIST hisseleri yerel TL ile, kripto ve küresel pariteler ise 1:1 gerçek zamanlı fiyatlarla akar. Spot alım-satım, 125x kaldıraçlı vadeli işlem, opsiyon ve grid botları tek terminalde.',
    descEn:
      'BIST stocks trade natively in TRY while crypto & global pairs sync 1:1 live. Spot, 125x futures, options and grid bots in one terminal.',
    tipTr: 'İpucu: Üst bardaki ⌘K arama çubuğuyla herhangi bir hisseye veya coine 1 saniyede atlayabilirsin.',
    tipEn: 'Tip: Press Ctrl/Cmd+K anytime to jump to any stock or crypto pair instantly.',
  },
  {
    id: 'holding',
    section: 'holding' as NavSection,
    icon: Building2,
    accent: '#38BDF8',
    titleTr: '2. Holding İmparatorluğu & ZncFinance',
    titleEn: '2. Holding Empire & ZncFinance',
    descTr:
      'Kendi finans holdingini kur, Otomatik İK ile uzman trader ekibi işe al, küresel şehirlerde ofisler aç ve kendi borsa şirketin ZncFinance’i kurarak BIST halka arzına (IPO) çık.',
    descEn:
      'Build your holding company, hire expert traders via Auto-HR, open global city offices, and take your own exchange public.',
    tipTr: 'İpucu: Çalışanların ve emlak portföyün sen işlem yaparken bile her gün otomatik pasif gelir üretir.',
    tipEn: 'Tip: Your staff and real-estate portfolio generate daily passive yield automatically.',
  },
  {
    id: 'academy',
    section: 'academy' as NavSection,
    icon: GraduationCap,
    accent: '#A855F7',
    titleTr: '3. Ders Yolu & Uzmanlık Sertifikası',
    titleEn: '3. Lesson Path & Expert Certificate',
    descTr:
      'Sıfırdan kurumsal seviyeye kadar interaktif Ders Yolu, canlı mum formasyonu pratiği, grafik çizim laboratuvarı ve bitirdiğinde ismine özel indirilebilir Broker Uzmanlık Sertifikası seni bekliyor.',
    descEn:
      'Interactive Lesson Path from zero to institutional mastery, candlestick drills, chart lab, and a downloadable personalized Certificate.',
    tipTr: 'İpucu: Tamamladığın her ders doğrudan kasa ödülü ve kariyer XP’si kazandırır.',
    tipEn: 'Tip: Every completed lesson grants direct cash bonuses and career XP.',
  },
  {
    id: 'arena',
    section: 'game' as NavSection,
    icon: Gamepad2,
    accent: '#F6465D',
    titleTr: '4. Özelleştirilebilir Oyun Arenası & Lig',
    titleEn: '4. Customizable Game Arena & League',
    descTr:
      'Mum Yıldırımı, 60FPS Hız Rallisi, Boss Savaşı ve Kripto Kasa oyunlarında refleksini test et; Arena temasını ve zorluk çarpanını dilediğin gibi özelleştirip Canlı Broker Ligi’nde zirveye çık.',
    descEn:
      'Test your reflexes in Candle Blitz, 60FPS Rush, Boss Battle & Mines; customize Arena themes & difficulty multipliers to climb the Live Broker League.',
    tipTr: 'İpucu: Zorluk çarpanını artırarak tek elde 1.8x’e kadar yüksek ödül toplayabilirsin.',
    tipEn: 'Tip: Increase Arena difficulty multipliers to earn up to 1.8x bonus payouts.',
  },
  {
    id: 'tools',
    section: 'dashboard' as NavSection,
    icon: Calculator,
    accent: '#FCD535',
    titleTr: '5. Gizlilik Modu, Risk Hesaplayıcı & Karne',
    titleEn: '5. Privacy Mode, Risk Calculator & Report Card',
    descTr:
      'Üst bardaki Göz simgesiyle tek tıkla bakiyelerini gizle, Risk & Likidasyon Hesaplayıcı ile işlem öncesi kasa riskini ölç ve yüksek çözünürlüklü Portföy Karneni indirip paylaş.',
    descEn:
      'Hide balances with 1 click via the top-bar Eye icon, size trades with the Risk & Liquidation Calculator, and download shareable Portfolio Cards.',
    tipTr: 'Tamamen ücretsiz, API kotasız ve çevrimdışı PWA desteğiyle her an yanında.',
    tipEn: '100% free, zero paid API limits, with full offline PWA support.',
  },
];

export const OnboardingTourModal: React.FC<OnboardingTourModalProps> = ({
  open,
  onClose,
  onNavigate,
}) => {
  const { t } = useAppSettings();
  const [stepIdx, setStepIdx] = useState(0);

  if (!open) return null;

  const step = STEPS[stepIdx];
  const Icon = step.icon;
  const isLast = stepIdx === STEPS.length - 1;

  const finishTour = (goToSection?: NavSection) => {
    try {
      window.localStorage.setItem(TOUR_STORAGE_KEY, '1');
    } catch {
      // ignore
    }
    if (goToSection && onNavigate) {
      onNavigate(goToSection);
    }
    setStepIdx(0);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
      onClick={() => finishTour()}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-[#0D111A] border border-white/15 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Accent Strip */}
        <div
          className="h-1.5 w-full transition-colors duration-300"
          style={{ backgroundColor: step.accent }}
        />

        <div className="p-6 space-y-5">
          {/* Header Row */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                className="w-12 h-12 rounded-2xl flex items-center justify-center border shrink-0"
                style={{
                  color: step.accent,
                  borderColor: `${step.accent}55`,
                  backgroundColor: `${step.accent}18`,
                }}
              >
                <Icon className="w-6 h-6" />
              </span>
              <div>
                <div className="text-xs font-mono font-bold text-[#FCD535] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  {t(`HIZLI BAŞLANGIÇ TURU · ${stepIdx + 1}/${STEPS.length}`, `QUICK TOUR · ${stepIdx + 1}/${STEPS.length}`)}
                </div>
                <h2 className="font-display font-extrabold text-lg text-white mt-0.5">
                  {t(step.titleTr, step.titleEn)}
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={() => finishTour()}
              className="w-8 h-8 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 flex items-center justify-center cursor-pointer"
              aria-label="Kapat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Description */}
          <p className="text-sm leading-relaxed text-slate-200">
            {t(step.descTr, step.descEn)}
          </p>

          {/* Highlighted Tip Box */}
          <div className="rounded-xl bg-[#121927] border border-white/[0.08] px-4 py-3 text-xs text-slate-300 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: step.accent }} />
            <span>{t(step.tipTr, step.tipEn)}</span>
          </div>

          {/* Step Dots */}
          <div className="flex items-center justify-center gap-2">
            {STEPS.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStepIdx(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === stepIdx ? 'w-8 bg-[#FCD535]' : 'w-2 bg-white/20 hover:bg-white/40'
                }`}
                aria-label={`Adım ${idx + 1}`}
              />
            ))}
          </div>

          {/* Footer Controls */}
          <div className="flex items-center justify-between gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => finishTour()}
              className="px-3.5 py-2.5 rounded-xl bg-transparent hover:bg-white/[0.06] text-xs font-bold text-slate-400 hover:text-white cursor-pointer"
            >
              {t('Turu Atla', 'Skip Tour')}
            </button>

            <div className="flex items-center gap-2">
              {stepIdx > 0 && (
                <button
                  type="button"
                  onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                  className="px-4 py-2.5 rounded-xl bg-[#161E2E] hover:bg-[#1E283D] border border-white/10 text-xs font-bold text-white cursor-pointer"
                >
                  {t('Geri', 'Back')}
                </button>
              )}

              {isLast ? (
                <button
                  type="button"
                  onClick={() => finishTour('trade')}
                  className="px-5 py-2.5 rounded-xl gold-gradient text-[#07090D] font-extrabold text-xs flex items-center gap-1.5 cursor-pointer hover:brightness-105"
                >
                  <span>{t('Borsaya Başla', 'Start Trading')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setStepIdx((i) => Math.min(STEPS.length - 1, i + 1))}
                  className="px-5 py-2.5 rounded-xl gold-gradient text-[#07090D] font-extrabold text-xs flex items-center gap-1.5 cursor-pointer hover:brightness-105"
                >
                  <span>{t('Devam Et', 'Next')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
