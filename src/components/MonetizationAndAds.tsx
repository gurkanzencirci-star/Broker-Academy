import React, { useEffect, useState } from 'react';
import {
  Ban,
  Check,
  CreditCard,
  Crown,
  Gift,
  Lock,
  PlayCircle,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { GameEngine } from '../hooks/useGameEngine';

export type PaywallIntent = 'pro_mode' | 'remove_ads' | 'vip';

export function triggerPaywallModal(intent: PaywallIntent = 'pro_mode'): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent<PaywallIntent>('broker-open-paywall', { detail: intent }));
  }
}

interface SponsorCreative {
  id: string;
  brand: string;
  headlineTr: string;
  headlineEn: string;
  bodyTr: string;
  bodyEn: string;
  ctaTr: string;
  ctaEn: string;
  accent: string;
}

const SPONSOR_ADS: SponsorCreative[] = [
  {
    id: 'ad_nord_cloud',
    brand: 'QuantCloud Infrastructure',
    headlineTr: 'Düşük Gecikmeli Borsa Veri Sunucuları — İlk Ay %50 İndirim',
    headlineEn: 'Ultra-Low Latency Market Data Servers — 50% Off First Month',
    bodyTr: 'Algoritmik strateji testleri ve kesintisiz canlı veri akışı için Avrupa lokasyonlu sunucular.',
    bodyEn: 'European edge servers engineered for algorithmic backtests and real-time market feeds.',
    ctaTr: 'İncele',
    ctaEn: 'Explore',
    accent: '#38BDF8',
  },
  {
    id: 'ad_finbook',
    brand: 'FinansYayınları Akademi',
    headlineTr: 'Teknik Analiz & Fiyat Hareketleri (Price Action) E-Kitap Serisi',
    headlineEn: 'Institutional Price Action & Technical Analysis Book Series',
    bodyTr: 'Destek-direnç, hacim profili ve risk yönetimi üzerine 420 sayfalık kapsamlı rehber.',
    bodyEn: '420-page practical handbook covering market structure, order flow, and position sizing.',
    ctaTr: 'Detaylar',
    ctaEn: 'Learn More',
    accent: '#0ECB81',
  },
  {
    id: 'ad_vault_hw',
    brand: 'VaultGuard Hardware',
    headlineTr: 'Soğuk Cüzdan Güvenliği — Dijital Varlıklarınızı Çevrimdışı Koruyun',
    headlineEn: 'Cold Wallet Protection — Secure Your Digital Assets Offline',
    bodyTr: 'Çoklu imza ve biyometrik koruma ile kurumsal düzeyde donanım cüzdan çözümü.',
    bodyEn: 'Multi-signature hardware security module with offline transaction verification.',
    ctaTr: 'Keşfet',
    ctaEn: 'Discover',
    accent: '#F5D37A',
  },
  {
    id: 'ad_pro_promo',
    brand: 'BrokerAcademy PRO',
    headlineTr: '125x Vadeli İşlemler, Quant & Reklamsız Deneyim — Pro Moda Geçin',
    headlineEn: 'Unlock 125x Futures, Quant Suite & Zero Ads — Upgrade to Pro',
    bodyTr: 'Tüm reklamları tek seferde kaldırın ve yalnızca PRO üyelere açık profesyonel terminali açın.',
    bodyEn: 'Remove all ads permanently and unlock the full institutional Pro trading terminal.',
    ctaTr: 'Pro Ol',
    ctaEn: 'Go Pro',
    accent: '#FCD535',
  },
];

/* ============================================================================
   1. LITE / PRO MODE SWITCHER (Pro strictly gated to paid members)
   ============================================================================ */
interface LiteProModeSwitchProps {
  engine: GameEngine;
  compact?: boolean;
  onRequestUpgrade: (intent: PaywallIntent) => void;
}

export const LiteProModeSwitch: React.FC<LiteProModeSwitchProps> = ({
  engine,
  compact = false,
  onRequestUpgrade,
}) => {
  const { state, hasPaidMembership, setAppMode } = engine;
  const { t } = useAppSettings();
  const isProActive = hasPaidMembership && state.appMode === 'pro';

  const handleSelectMode = (mode: 'lite' | 'pro') => {
    if (mode === 'pro' && !hasPaidMembership) {
      onRequestUpgrade('pro_mode');
      return;
    }
    setAppMode(mode);
  };

  return (
    <div
      data-no-i18n="true"
      role="group"
      aria-label={t('Uygulama Modu', 'App Mode')}
      className={`inline-flex items-center p-0.5 rounded-lg bg-[#090C11] border border-white/[0.08] shrink-0 ${
        compact ? '' : 'w-full grid grid-cols-2 gap-0.5'
      }`}
    >
      <button
        type="button"
        onClick={() => handleSelectMode('lite')}
        className={`${
          compact ? 'h-7 px-2.5 text-[11px]' : 'h-7 px-2.5 text-[11px]'
        } rounded-md font-mono font-bold transition-all cursor-pointer inline-flex items-center justify-center gap-1 whitespace-nowrap ${
          !isProActive
            ? 'bg-[#1D2432] text-white shadow-xs'
            : 'text-[#848E9C] hover:text-white'
        }`}
      >
        <span>Lite</span>
      </button>

      <button
        type="button"
        onClick={() => handleSelectMode('pro')}
        className={`${
          compact ? 'h-7 px-2.5 text-[11px]' : 'h-7 px-2.5 text-[11px]'
        } rounded-md font-mono font-bold transition-all cursor-pointer inline-flex items-center justify-center gap-1 whitespace-nowrap ${
          isProActive
            ? 'bg-gradient-to-r from-[#FDE08D] to-[#DFA83C] text-[#07090D] shadow-xs'
            : 'text-[#F5D37A] hover:bg-white/[0.05]'
        }`}
        title={
          hasPaidMembership
            ? t('PRO Mod: Tüm gelişmiş araçlar aktif', 'PRO Mode: Full institutional desk')
            : t('PRO Mod sadece ücretli üyeler içindir', 'PRO Mode requires paid membership')
        }
      >
        {hasPaidMembership ? (
          <Crown className="w-3 h-3 shrink-0" />
        ) : (
          <Lock className="w-2.5 h-2.5 shrink-0" />
        )}
        <span>PRO</span>
      </button>
    </div>
  );
};

/* ============================================================================
   2. IN-APP SPONSORED BANNER AD (Hidden automatically once paid/ad-free)
   ============================================================================ */
interface InAppBannerAdProps {
  isAdFree: boolean;
  onRemoveAds: () => void;
  onWatchRewardedAd: () => void;
}

export const InAppBannerAd: React.FC<InAppBannerAdProps> = ({
  isAdFree,
  onRemoveAds,
  onWatchRewardedAd,
}) => {
  const { lang, t } = useAppSettings();
  const [adIdx, setAdIdx] = useState(() => Math.floor(Math.random() * SPONSOR_ADS.length));

  useEffect(() => {
    if (isAdFree) return;
    const timer = window.setInterval(() => {
      setAdIdx((prev) => (prev + 1) % SPONSOR_ADS.length);
    }, 28_000);
    return () => window.clearInterval(timer);
  }, [isAdFree]);

  if (isAdFree) return null;

  const ad = SPONSOR_ADS[adIdx];

  return (
    <div className="mt-6 rounded-xl bg-[#0D1118] border border-white/[0.07] px-3.5 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="px-1.5 py-0.5 rounded bg-white/[0.06] text-[#848E9C] text-[9px] font-mono font-bold tracking-wider uppercase shrink-0">
          {t('SPONSOR', 'AD')}
        </span>
        <span className="text-[11px] font-bold shrink-0" style={{ color: ad.accent }}>
          {ad.brand}
        </span>
        <span className="text-white/15 hidden sm:inline">·</span>
        <span className="text-[11px] font-medium text-[#C8D0DC] truncate">
          {lang === 'en' ? ad.headlineEn : ad.headlineTr}
        </span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
        <button
          type="button"
          onClick={onWatchRewardedAd}
          className="h-7 px-2.5 rounded-lg bg-[#0ECB81]/10 hover:bg-[#0ECB81]/18 border border-[#0ECB81]/25 text-[11px] font-semibold text-[#0ECB81] inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
          title={t('5 saniyelik sponsorlu reklam izle ve +50.000 ₺ demo kasa kazan', 'Watch a 5s sponsored ad for +50K demo bonus')}
        >
          <PlayCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{t('+50K ₺ İzle', 'Watch +50K')}</span>
        </button>

        <button
          type="button"
          onClick={onRemoveAds}
          className="h-7 px-2.5 rounded-lg bg-[#F5D37A]/10 hover:bg-[#F5D37A]/18 border border-[#F5D37A]/30 text-[11px] font-semibold text-[#F5D37A] inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
        >
          <Ban className="w-3 h-3 shrink-0" />
          <span>{t('Reklamları Kaldır', 'Remove Ads')}</span>
        </button>
      </div>
    </div>
  );
};

/* ============================================================================
   3. FULL-SCREEN INTERSTITIAL / REWARDED AD MODAL (5s countdown + Remove Ads CTA)
   ============================================================================ */
interface InAppInterstitialAdProps {
  open: boolean;
  rewarded?: boolean;
  onClose: (completedRewarded: boolean) => void;
  onRemoveAds: () => void;
}

export const InAppInterstitialAd: React.FC<InAppInterstitialAdProps> = ({
  open,
  rewarded = false,
  onClose,
  onRemoveAds,
}) => {
  const { lang, t } = useAppSettings();
  const [secondsLeft, setSecondsLeft] = useState(5);
  const [creativeIdx, setCreativeIdx] = useState(0);

  useEffect(() => {
    if (!open) return;
    setSecondsLeft(5);
    setCreativeIdx(Math.floor(Math.random() * SPONSOR_ADS.length));

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [open]);

  if (!open) return null;

  const ad = SPONSOR_ADS[creativeIdx];
  const canClose = secondsLeft === 0;

  return (
    <div className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl bg-[#12161E] border border-[#2B3139] shadow-2xl overflow-hidden">
        {/* Top Ad Header */}
        <div className="px-4 py-3 bg-[#0A0D12] border-b border-[#232A36] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[11px] font-mono text-[#848E9C]">
            <span className="px-1.5 py-0.5 rounded bg-[#232A36] text-[#F5D37A] font-bold">
              {rewarded ? t('ÖDÜLLÜ REKLAM', 'REWARDED AD') : t('SPONSORLU REKLAM', 'SPONSORED AD')}
            </span>
            <span>· {ad.brand}</span>
          </div>

          <button
            type="button"
            disabled={!canClose}
            onClick={() => onClose(rewarded && canClose)}
            className={`px-3 py-1 rounded-lg text-xs font-mono font-bold inline-flex items-center gap-1 transition-colors ${
              canClose
                ? 'bg-[#1E2532] hover:bg-[#2B3444] text-white cursor-pointer'
                : 'bg-[#181C24] text-[#848E9C] cursor-not-allowed'
            }`}
          >
            {canClose ? (
              <>
                <span>{rewarded ? t('Ödülü Al & Kapat', 'Claim & Close') : t('Kapat', 'Close')}</span>
                <X className="w-3.5 h-3.5" />
              </>
            ) : (
              <span>{t(`${secondsLeft} sn`, `${secondsLeft}s`)}</span>
            )}
          </button>
        </div>

        {/* Ad Content Body */}
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center border shrink-0"
              style={{
                backgroundColor: `${ad.accent}18`,
                borderColor: `${ad.accent}44`,
                color: ad.accent,
              }}
            >
              {rewarded ? <Gift className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider" style={{ color: ad.accent }}>
                {ad.brand}
              </div>
              <h3 className="font-display font-extrabold text-lg text-white leading-snug mt-0.5">
                {lang === 'en' ? ad.headlineEn : ad.headlineTr}
              </h3>
            </div>
          </div>

          <p className="text-sm text-[#B7BDC6] leading-relaxed">
            {lang === 'en' ? ad.bodyEn : ad.bodyTr}
          </p>

          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="h-1.5 w-full rounded-full bg-[#0A0D12] overflow-hidden border border-[#232A36]">
              <div
                className="h-full bg-gradient-to-r from-[#0ECB81] to-[#F5D37A] transition-all duration-700"
                style={{ width: `${((5 - secondsLeft) / 5) * 100}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#848E9C]">
              <span>
                {rewarded
                  ? canClose
                    ? t('+50.000 ₺ + 50 XP ödülünüz hazır!', '+50,000 TRY + 50 XP reward ready!')
                    : t('Ödül için reklamın bitmesini bekleyin...', 'Wait for timer to unlock reward...')
                  : t('Reklamlar ücretsiz kullanıcıları destekler', 'Ads support free access to BrokerAcademy')}
              </span>
              <span className="font-mono tabular-nums">{5 - secondsLeft}/5s</span>
            </div>
          </div>

          {/* Direct Paid Ad-Removal CTA */}
          <div className="pt-2 border-t border-[#232A36] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose(false);
                onRemoveAds();
              }}
              className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#FDE08D] via-[#F5D37A] to-[#DFA83C] text-[#07090D] font-extrabold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer hover:brightness-105 transition-all"
            >
              <Ban className="w-3.5 h-3.5" />
              <span>{t('Ödeme Yap & Reklamları Kaldır (₺59,99)', 'Pay & Remove All Ads (₺59.99)')}</span>
            </button>

            {canClose && (
              <button
                type="button"
                onClick={() => onClose(rewarded)}
                className="py-2.5 px-4 rounded-xl bg-[#1A202B] hover:bg-[#232B3A] border border-[#2B3139] text-xs font-bold text-white cursor-pointer"
              >
                {rewarded ? t('+50.000 ₺ Al', 'Claim +50K') : t('Devam Et', 'Continue')}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   4. UNIFIED PAID CHECKOUT MODAL (PRO Mode Membership + Paid Ad Removal)
   ============================================================================ */
interface PaywallCheckoutModalProps {
  open: boolean;
  initialIntent: PaywallIntent;
  engine: GameEngine;
  onClose: () => void;
}

type CheckoutPlanId = 'remove_ads' | 'pro' | 'vip';
type PaymentMethodId = 'google_play' | 'card' | 'apple_pay';

export const PaywallCheckoutModal: React.FC<PaywallCheckoutModalProps> = ({
  open,
  initialIntent,
  engine,
  onClose,
}) => {
  const { setSubscriptionTier, purchaseAdRemoval, isAdFree, state } = engine;
  const { t } = useAppSettings();

  const [selectedPlan, setSelectedPlan] = useState<CheckoutPlanId>(
    initialIntent === 'remove_ads' ? 'remove_ads' : initialIntent === 'vip' ? 'vip' : 'pro'
  );
  const [billing, setBilling] = useState<'monthly' | 'annual'>('annual');
  const [payMethod, setPayMethod] = useState<PaymentMethodId>('google_play');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSelectedPlan(
      initialIntent === 'remove_ads' ? 'remove_ads' : initialIntent === 'vip' ? 'vip' : 'pro'
    );
    setProcessing(false);
  }, [open, initialIntent]);

  if (!open) return null;

  const planCatalog: Record<
    CheckoutPlanId,
    {
      titleTr: string;
      titleEn: string;
      badgeTr: string;
      badgeEn: string;
      priceTry: number;
      periodTr: string;
      periodEn: string;
      perksTr: string[];
      perksEn: string[];
    }
  > = {
    remove_ads: {
      titleTr: 'Reklamsız Paket',
      titleEn: 'Ad-Free Pass',
      badgeTr: 'TEK SEFERLİK',
      badgeEn: 'ONE-TIME',
      priceTry: 59.99,
      periodTr: 'Ömür boyu tek ödeme',
      periodEn: 'One-time lifetime unlock',
      perksTr: [
        'Tüm banner ve geçiş reklamlarını kalıcı olarak kaldırır',
        'Kesintisiz ve daha hızlı Lite Mod deneyimi',
        'Tekrarlayan aylık ücret yoktur',
      ],
      perksEn: [
        'Permanently removes all banner and interstitial ads',
        'Clean, distraction-free Lite Mode experience',
        'No recurring monthly subscription',
      ],
    },
    pro: {
      titleTr: 'BrokerAcademy PRO',
      titleEn: 'BrokerAcademy PRO',
      badgeTr: 'EN POPÜLER',
      badgeEn: 'MOST POPULAR',
      priceTry: billing === 'annual' ? 99 : 149,
      periodTr: billing === 'annual' ? '/ ay (Yıllık faturalandırma)' : '/ ay',
      periodEn: billing === 'annual' ? '/ mo (Billed annually)' : '/ month',
      perksTr: [
        'PRO Mod kilidini açar (125x Vadeli, Opsiyon, Quant, Grid Botlar)',
        '%100 Reklamsız deneyim dahildir (ek ödeme gerekmez)',
        '2x XP hızlandırıcı + +%25 Holding pasif gelir bonusu',
        'Multi-Chart 4x, Backtest Lab ve Copy Trade tam erişim',
      ],
      perksEn: [
        'Unlocks PRO Mode (125x Futures, Options, Quant, Grid Bots)',
        '100% Ad-Free experience included automatically',
        '2x XP boost + +25% permanent Holding passive income',
        'Full Multi-Chart 4x, Backtest Lab & Copy Trade access',
      ],
    },
    vip: {
      titleTr: 'BrokerAcademy VIP',
      titleEn: 'BrokerAcademy VIP',
      badgeTr: 'KURUMSAL',
      badgeEn: 'ELITE',
      priceTry: billing === 'annual' ? 229 : 349,
      periodTr: billing === 'annual' ? '/ ay (Yıllık faturalandırma)' : '/ ay',
      periodEn: billing === 'annual' ? '/ mo (Billed annually)' : '/ month',
      perksTr: [
        'Tüm PRO Mod özellikleri + %100 Reklamsız deneyim',
        '3x XP çarpanı + +%50 Holding pasif gelir artışı',
        'Özel VIP Kurumsal Taç ve öncelikli algoritmik sinyaller',
      ],
      perksEn: [
        'All PRO Mode tools + 100% Ad-Free experience',
        '3x XP multiplier + +50% permanent Holding income boost',
        'Exclusive VIP Crown & priority algorithmic signals',
      ],
    },
  };

  const activePlan = planCatalog[selectedPlan];
  const alreadyOwned =
    (selectedPlan === 'remove_ads' && isAdFree) ||
    (selectedPlan === 'pro' && (state.subscriptionTier === 'pro' || state.subscriptionTier === 'vip')) ||
    (selectedPlan === 'vip' && state.subscriptionTier === 'vip');

  const handleConfirmPayment = () => {
    if (alreadyOwned || processing) return;
    setProcessing(true);
    window.setTimeout(() => {
      if (selectedPlan === 'remove_ads') {
        purchaseAdRemoval();
      } else {
        setSubscriptionTier(selectedPlan);
      }
      setProcessing(false);
      onClose();
    }, 550);
  };

  return (
    <div
      className="fixed inset-0 z-[75] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-[#12161E] border border-[#2B3139] shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-[#0A0D12] border-b border-[#232A36] flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FDE08D] to-[#DFA83C] text-[#07090D] flex items-center justify-center shrink-0">
              {selectedPlan === 'remove_ads' ? (
                <Ban className="w-5 h-5" />
              ) : (
                <Crown className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="font-display font-extrabold text-base sm:text-lg text-white">
                {initialIntent === 'pro_mode'
                  ? t('PRO Mod Sadece Ücretli Üyelere Özeldir', 'PRO Mode Is Exclusive to Paid Members')
                  : initialIntent === 'remove_ads'
                  ? t('Reklamları Kalıcı Olarak Kaldır', 'Remove Ads Permanently')
                  : t('BrokerAcademy Üyelik & Ödeme', 'BrokerAcademy Membership & Checkout')}
              </h3>
              <p className="text-xs text-[#848E9C] mt-0.5">
                {t(
                  'İster yalnızca reklamları kaldırın, ister PRO üyelikle tüm profesyonel araçları açın.',
                  'Remove ads with a one-time pass or unlock full PRO Mode & ad-free trading.'
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#848E9C] hover:text-white hover:bg-[#1E2532] cursor-pointer shrink-0"
            aria-label={t('Kapat', 'Close')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Plan Selector Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {(['remove_ads', 'pro', 'vip'] as const).map((id) => {
              const p = planCatalog[id];
              const active = selectedPlan === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelectedPlan(id)}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                    active
                      ? 'bg-[#191F2B] border-[#F5D37A] ring-1 ring-[#F5D37A]/40'
                      : 'bg-[#0C1017] border-[#232A36] hover:border-[#3A4354]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-mono font-bold text-[#F5D37A]">
                      {t(p.badgeTr, p.badgeEn)}
                    </span>
                    {active && <Check className="w-3.5 h-3.5 text-[#0ECB81]" />}
                  </div>
                  <div>
                    <div className="text-sm font-display font-extrabold text-white">
                      {t(p.titleTr, p.titleEn)}
                    </div>
                    <div className="mt-1 font-mono text-lg font-extrabold text-[#F5D37A] tabular-nums">
                      ₺{p.priceTry.toFixed(id === 'remove_ads' ? 2 : 0).replace('.', ',')}
                    </div>
                    <div className="text-[10px] text-[#848E9C]">
                      {t(p.periodTr, p.periodEn)}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Billing Period Switcher (Only for PRO/VIP) */}
          {selectedPlan !== 'remove_ads' && (
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#0C1017] border border-[#232A36]">
              <span className="text-xs font-semibold text-[#D1D5DB]">
                {t('Faturalandırma Dönemi', 'Billing Cycle')}
              </span>
              <div className="inline-flex p-0.5 rounded-lg bg-[#181C24] border border-[#232A36]">
                <button
                  type="button"
                  onClick={() => setBilling('monthly')}
                  className={`px-3 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                    billing === 'monthly' ? 'bg-[#2B3139] text-white' : 'text-[#848E9C]'
                  }`}
                >
                  {t('Aylık', 'Monthly')}
                </button>
                <button
                  type="button"
                  onClick={() => setBilling('annual')}
                  className={`px-3 py-1 rounded-md text-[11px] font-bold cursor-pointer inline-flex items-center gap-1 ${
                    billing === 'annual' ? 'bg-[#F5D37A] text-[#07090D]' : 'text-[#848E9C]'
                  }`}
                >
                  <span>{t('Yıllık', 'Annual')}</span>
                  <span className="text-[9px] font-mono font-extrabold">-%34</span>
                </button>
              </div>
            </div>
          )}

          {/* Included Benefits */}
          <div className="rounded-xl bg-[#0C1017] border border-[#232A36] p-4 space-y-2">
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#848E9C]">
              {t('Paket Kapsamı', 'Included Benefits')}
            </div>
            <ul className="space-y-2 text-xs text-[#EAECEF]">
              {(t('tr', 'en') === 'en' ? activePlan.perksEn : activePlan.perksTr).map((perk) => (
                <li key={perk} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#0ECB81] shrink-0 mt-0.5" />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-2">
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#848E9C]">
              {t('Ödeme Yöntemi', 'Payment Method')}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'google_play', label: 'Google Play', icon: Smartphone },
                  { id: 'card', label: t('Kart / iyzico', 'Card / Stripe'), icon: CreditCard },
                  { id: 'apple_pay', label: 'Apple Pay', icon: Zap },
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                const active = payMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPayMethod(m.id)}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#191F2B] border-[#F5D37A] text-white'
                        : 'bg-[#0C1017] border-[#232A36] text-[#848E9C] hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Checkout Submit Row */}
          <div className="pt-2 border-t border-[#232A36] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs text-[#848E9C]">
                {t('Ödenecek Tutar', 'Total Due')}:{' '}
                <strong className="font-mono text-base text-white tabular-nums">
                  ₺{activePlan.priceTry.toFixed(selectedPlan === 'remove_ads' ? 2 : 0).replace('.', ',')}
                </strong>
              </div>
              <div className="text-[10px] text-[#848E9C] flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0ECB81]" />
                {t(
                  'Güvenli mağaza ödeme altyapısı · Anında aktivasyon',
                  'Secure store billing flow · Instant activation'
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={alreadyOwned || processing}
              onClick={handleConfirmPayment}
              className={`px-6 py-3 rounded-xl font-extrabold text-xs inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap ${
                alreadyOwned
                  ? 'bg-[#0ECB81]/15 border border-[#0ECB81]/40 text-[#0ECB81] cursor-default'
                  : 'bg-gradient-to-r from-[#FDE08D] via-[#F5D37A] to-[#DFA83C] hover:brightness-105 text-[#07090D] cursor-pointer shadow-lg shadow-[#F5D37A]/15'
              }`}
            >
              {alreadyOwned
                ? t('Bu Ayrıcalık Zaten Aktif ✓', 'Already Active ✓')
                : processing
                ? t('Ödeme Onaylanıyor...', 'Processing Payment...')
                : t('Ödemeyi Onayla & Aktive Et', 'Confirm Payment & Activate')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
