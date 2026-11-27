import React, { useState } from 'react';
import {
  Award,
  Ban,
  Check,
  Crown,
  Flame,
  Gem,
  Gift,
  Landmark,
  Lock,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { SubscriptionTier } from '../types';
import { formatMoney } from '../utils/formatters';
import { triggerPaywallModal } from './MonetizationAndAds';

interface PremiumStoreViewProps {
  engine: GameEngine;
}

interface StorePack {
  id: string;
  title: string;
  subtitle: string;
  priceLabel: string;
  oldPriceLabel?: string;
  tag: string;
  bonusCashTry?: number;
  bonusXp?: number;
  repeatable?: boolean;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}

const IAP_PACKS: StorePack[] = [
  {
    id: 'pack_founder_mega',
    title: 'Mega Kurucu Paketi (+5.000.000 ₺ + 2.000 XP)',
    subtitle: 'Tek seferlik dev hoş geldin fırsatı! Holding kurulumu ve VIP başlangıç için en yüksek değer.',
    priceLabel: '₺89,99',
    oldPriceLabel: '₺249,99',
    tag: '%64 İndirim',
    bonusCashTry: 5_000_000,
    bonusXp: 2_000,
    repeatable: false,
    icon: Gift,
    accent: '#FCD535',
  },
  {
    id: 'pack_capital_starter',
    title: 'Hızlı Sermaye Paketi (+1.500.000 ₺)',
    subtitle: 'Demo işlem kasanı anında 1.5 Milyon ₺ artır ve büyük kaldıraçlı pozisyonları test et.',
    priceLabel: '₺49,99',
    tag: 'En Popüler',
    bonusCashTry: 1_500_000,
    bonusXp: 250,
    repeatable: true,
    icon: Zap,
    accent: '#0ECB81',
  },
  {
    id: 'pack_capital_whale',
    title: 'Kurumsal Balina Kasası (+15.000.000 ₺)',
    subtitle: 'Holding genel merkezi, çoklu şirket alımı ve canlı açık artırmalar için kurumsal likidite.',
    priceLabel: '₺199,99',
    oldPriceLabel: '₺299,99',
    tag: 'En İyi Değer',
    bonusCashTry: 15_000_000,
    bonusXp: 900,
    repeatable: true,
    icon: Gem,
    accent: '#FCD535',
  },
  {
    id: 'pack_2x_xp',
    title: 'Kalıcı 2x XP & Akademi Hızlandırıcı',
    subtitle: 'Tüm 120 ders, 200+ grafik antrenmanı ve arenadan ömür boyu 2 kat XP kazan.',
    priceLabel: '₺119,99',
    tag: 'Ömür Boyu',
    bonusXp: 600,
    repeatable: false,
    icon: Flame,
    accent: '#F97316',
  },
  {
    id: 'pack_empire_boost',
    title: 'Holding Gelir Çarpanı (+%35 Pasif Gelir)',
    subtitle: 'Tüm şirketlerin, mining çiftliğinin ve dev projelerin günlük gelirini kalıcı +%35 artır.',
    priceLabel: '₺159,99',
    tag: 'Tycoon Güç',
    bonusXp: 450,
    repeatable: false,
    icon: TrendingUp,
    accent: '#38BDF8',
  },
  {
    id: 'pack_credit_aaa',
    title: 'AAA Kurumsal Kredi & Hazine Paketi',
    subtitle: 'Anında +3.000.000 ₺ işletme nakdi + 750 XP ile banka finansman limitini hızla büyüt.',
    priceLabel: '₺139,99',
    tag: 'Banka & Kredi',
    bonusCashTry: 3_000_000,
    bonusXp: 750,
    repeatable: true,
    icon: Landmark,
    accent: '#0ECB81',
  },
  {
    id: 'pack_vip_signals',
    title: 'Algoritmik VIP Sinyal Lisansı',
    subtitle: 'Yüksek güven skorlu Kripto, BIST 100 ve ABD hisse sinyallerinde kalıcı öncelikli erişim.',
    priceLabel: '₺149,99',
    tag: 'Pro Analiz',
    bonusXp: 350,
    repeatable: false,
    icon: Sparkles,
    accent: '#A78BFA',
  },
  {
    id: 'pack_cert_diploma',
    title: 'BrokerAcademy Elit Sertifika & Unvan',
    subtitle: 'Üye profilinde, canlı sohbette ve forumda "Sertifikalı Pro Broker" prestij rozetini aç.',
    priceLabel: '₺79,99',
    tag: 'Prestij',
    bonusXp: 650,
    repeatable: false,
    icon: Award,
    accent: '#FCD535',
  },
];

const COMPARISON_ROWS: { feature: string; free: string; pro: string; vip: string }[] = [
  { feature: 'Uygulama Modu', free: 'Sadece Lite Mod (Spot)', pro: 'PRO + Lite Mod', vip: 'PRO + Lite Mod' },
  { feature: 'Uygulama İçi Reklamlar', free: 'Reklamlı (₺59,99 ile kaldır)', pro: '%100 Reklamsız', vip: '%100 Reklamsız' },
  { feature: '125x Vadeli, Opsiyon, Bot & Quant', free: 'Kilitli (PRO)', pro: 'Tam Erişim', vip: 'Tam Erişim + Öncelik' },
  { feature: 'Canlı Piyasa & 235+ Parite', free: 'Dahil', pro: 'Dahil', vip: 'Dahil' },
  { feature: 'XP Kazanım Çarpanı', free: '1x Standart', pro: '2x Hızlı', vip: '3x Kurumsal' },
  { feature: 'Holding Pasif Gelir Bonusu', free: 'Standart', pro: '+%25 Kalıcı', vip: '+%50 Kalıcı' },
  { feature: 'Şans Çarkı Bekleme Süresi', free: '10 Dakika', pro: '4 Dakika', vip: '2 Dakika' },
  { feature: 'VIP Sinyal & Kurumsal Rozet', free: '—', pro: 'PRO Altın Rozet', vip: 'VIP Taç & Öncelik' },
];

export const PremiumStoreView: React.FC<PremiumStoreViewProps> = ({ engine }) => {
  const { state, setSubscriptionTier, purchaseStorePack, isAdFree, hasPaidMembership } = engine;
  const [billing, setBilling] = useState<'monthly' | 'annual'>('annual');

  const plans: {
    tier: SubscriptionTier;
    name: string;
    audience: string;
    monthlyPrice: number;
    highlight?: boolean;
    badge?: string;
    features: string[];
  }[] = [
    {
      tier: 'free',
      name: 'Standart (Lite Mod)',
      audience: 'Yeni başlayan yatırımcılar için ücretsiz',
      monthlyPrice: 0,
      features: [
        'Sade Lite Mod arayüzü ile 1x Spot alım-satım',
        '235+ Kripto, BIST 100, ABD Hisse & Forex paritesi + Canlı Yorumlar',
        '120 BrokerAcademy dersi & 200+ Grafik antrenmanı',
        'Uygulama içi sponsor reklamları gösterilir',
        '125x Vadeli, Opsiyon, Grid Bot ve Quant araçları kilitlidir',
      ],
    },
    {
      tier: 'pro',
      name: 'PRO Trader (Pro Mod)',
      audience: 'Aktif işlem, 125x vadeli ve reklamsız deneyim',
      monthlyPrice: 149,
      highlight: true,
      badge: 'EN ÇOK TERCİH EDİLEN',
      features: [
        'PRO Mod tam erişim: 125x USDⓈ-M / COIN-M Vadeli & Scalp',
        'Opsiyonlar, Quant Analiz, Grid Bot, Çoklu Grafik & Backtest',
        '%100 Reklamsız kullanım (tüm banner ve geçiş reklamları kalkar)',
        '2x XP hızlandırıcı + +%25 Holding pasif gelir artışı',
        'Canlı sohbette & profilde Altın PRO Trader rozeti',
      ],
    },
    {
      tier: 'vip',
      name: 'VIP Holding Patronu',
      audience: 'Lig liderleri ve tam kurumsal güç için',
      monthlyPrice: 349,
      badge: 'MAKSİMUM AVANTAJ',
      features: [
        'Tüm PRO Mod araçları + %100 Reklamsız öncelikli deneyim',
        '3x XP çarpanı + +%50 Holding pasif gelir bonusu',
        'Şans Çarkı bekleme süresi sadece 2 dakika',
        'Özel VIP Kurumsal Taç ve liderlik tablosu vurgusu',
        'Tüm algoritmik VIP sinyaller ve yüksek ödüllü lig avantajı',
      ],
    },
  ];

  const megaPack = IAP_PACKS[0];
  const megaOwned = !megaPack.repeatable && state.ownedStoreItems.includes(megaPack.id);

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Commercial VIP Hero Banner */}
      <div className="media-hero-dark relative rounded-2xl overflow-hidden border border-[#FCD535]/35 min-h-[200px] flex items-end">
        <img
          src={APP_IMAGES.vipCard}
          alt="BrokerAcademy VIP Üyelik Kartı"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11] via-[#0B0E11]/88 to-[#0B0E11]/40" />
        <div className="relative z-10 p-6 sm:p-7 w-full flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-2xl">
            <div className="text-xs font-bold tracking-wider text-[#FCD535] flex items-center gap-1.5">
              <Crown className="w-4 h-4" />
              BROKERACADEMY PRO MOD · VIP & REKLAMSIZ MAĞAZA
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white mt-1 text-balance">
              PRO Modun Kilidini Aç veya Reklamları Kalıcı Kaldır
            </h2>
            <p className="text-xs sm:text-sm text-[#B7BDC6] mt-1.5 leading-relaxed">
              PRO ve VIP üyelikle 125x Vadeli, Opsiyon, Grid Bot, Quant Analiz ve %100 reklamsız
              deneyime geç; ya da tek seferlik Reklamsız Paket ile tüm uygulama içi reklamları
              ömür boyu kaldır.
            </p>
          </div>

          <div className="bg-[#181A20]/95 border border-[#2B3139] rounded-xl px-4 py-3 shrink-0 space-y-1">
            <div className="text-[10px] text-[#848E9C] uppercase font-bold">Mevcut Hesabın</div>
            <div className="font-display font-extrabold text-lg text-[#FCD535] flex items-center gap-1.5">
              <Crown className="w-4 h-4" />
              {state.subscriptionTier === 'vip'
                ? 'VIP Holding Patronu'
                : state.subscriptionTier === 'pro'
                ? 'PRO Trader'
                : 'Standart (Lite Mod)'}
            </div>
            <div className="flex items-center gap-2 text-[11px] font-mono">
              <span className={isAdFree ? 'text-[#0ECB81]' : 'text-amber-400'}>
                {isAdFree ? 'Reklamsız ✓' : 'Reklamlı'}
              </span>
              <span className="text-[#475569]">·</span>
              <span className={hasPaidMembership ? 'text-[#FCD535]' : 'text-[#848E9C]'}>
                {hasPaidMembership ? `Mod: ${state.appMode.toUpperCase()}` : 'Lite Mod'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Dedicated Paid Ad-Removal Card */}
      <div className="rounded-2xl bg-[#12161E] border border-[#0ECB81]/45 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-lg">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#0ECB81]/15 border border-[#0ECB81]/40 text-[#0ECB81] flex items-center justify-center shrink-0">
            <Ban className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-[#0ECB81]/15 text-[#0ECB81] text-[10px] font-extrabold uppercase">
                ÖMÜR BOYU · TEK SEFERLİK ÖDEME
              </span>
              {isAdFree && (
                <span className="px-2 py-0.5 rounded bg-[#0ECB81] text-[#0B0E11] text-[10px] font-extrabold">
                  AKTİF ✓
                </span>
              )}
            </div>
            <h3 className="font-display font-extrabold text-lg sm:text-xl text-white">
              Reklamları Kalıcı Olarak Kaldır (Reklamsız Paket)
            </h3>
            <p className="text-xs text-[#9AA4B2] max-w-2xl">
              Üst banner ve sayfa geçiş reklamlarının tamamını tek ödeme ile ömür boyu devre dışı
              bırak. (PRO ve VIP üyeliklerde reklamlar zaten otomatik olarak kaldırılır.)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right font-mono">
            <div className="text-[10px] text-[#848E9C] uppercase">Tek Seferlik</div>
            <div className="text-xl font-extrabold text-[#0ECB81]">₺59,99</div>
          </div>
          <button
            type="button"
            disabled={isAdFree}
            onClick={() => triggerPaywallModal('remove_ads')}
            className={`px-5 py-3 rounded-xl font-extrabold text-xs cursor-pointer transition-all ${
              isAdFree
                ? 'bg-[#0ECB81]/15 border border-[#0ECB81] text-[#0ECB81] cursor-default'
                : 'bg-[#0ECB81] hover:bg-[#0ECB81]/90 text-[#0B0E11] shadow-lg'
            }`}
          >
            {isAdFree ? 'Reklamsız Aktif ✓' : 'Ödeme Yap & Kaldır'}
          </button>
        </div>
      </div>

      {/* Limited-Time Mega Founder Welcome Bundle Spotlight */}
      <div className="rounded-2xl bg-gradient-to-r from-[#26200E] via-[#181A20] to-[#12261F] border-2 border-[#FCD535]/60 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl gold-gradient text-[#0B0E11] flex items-center justify-center shrink-0 shadow-lg">
            <Gift className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-[#F6465D] text-white text-[10px] font-extrabold uppercase">
                SINIRLI FIRSAT · %64 İNDİRİM
              </span>
              <span className="text-xs font-mono text-[#FCD535] font-bold">
                +5.000.000 ₺ Kasa + 2.000 XP
              </span>
            </div>
            <h3 className="font-display font-extrabold text-lg sm:text-xl text-white">
              {megaPack.title}
            </h3>
            <p className="text-xs text-[#B7BDC6] max-w-2xl">{megaPack.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right font-mono">
            <div className="text-xs text-[#848E9C] line-through">{megaPack.oldPriceLabel}</div>
            <div className="text-xl font-extrabold text-[#FCD535]">{megaPack.priceLabel}</div>
          </div>
          <button
            type="button"
            disabled={megaOwned}
            onClick={() =>
              purchaseStorePack({
                id: megaPack.id,
                title: megaPack.title,
                bonusCashTry: megaPack.bonusCashTry,
                bonusXp: megaPack.bonusXp,
                repeatable: megaPack.repeatable,
              })
            }
            className={`px-6 py-3 rounded-xl font-extrabold text-xs cursor-pointer transition-all ${
              megaOwned
                ? 'bg-[#0ECB81]/15 border border-[#0ECB81] text-[#0ECB81] cursor-default'
                : 'gold-gradient text-[#0B0E11] shadow-lg'
            }`}
          >
            {megaOwned ? 'Aktif Edildi ✓' : 'Hemen Aktive Et (Demo)'}
          </button>
        </div>
      </div>

      {/* Billing Switcher + 3 Membership Plans */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-lg text-white">
              PRO & VIP Üyelik Planları
            </h3>
            <p className="text-xs text-[#848E9C]">
              Yıllık planda %35 tasarruf et; simülasyon modunda tek tıkla dene.
            </p>
          </div>

          <div className="inline-flex items-center p-1 rounded-xl bg-[#181A20] border border-[#2B3139] self-start">
            <button
              type="button"
              onClick={() => setBilling('monthly')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                billing === 'monthly' ? 'bg-[#2B3139] text-white' : 'text-[#848E9C]'
              }`}
            >
              Aylık
            </button>
            <button
              type="button"
              onClick={() => setBilling('annual')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer flex items-center gap-1.5 transition-colors ${
                billing === 'annual' ? 'gold-gradient text-[#0B0E11]' : 'text-[#848E9C]'
              }`}
            >
              Yıllık
              <span className="px-1.5 py-0.5 rounded bg-[#0ECB81] text-[#0B0E11] text-[9px] font-extrabold">
                -%35
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {plans.map((plan) => {
            const isCurrent = state.subscriptionTier === plan.tier;
            const displayPrice =
              plan.monthlyPrice === 0
                ? '₺0'
                : billing === 'annual'
                ? `₺${Math.round(plan.monthlyPrice * 0.65)}`
                : `₺${plan.monthlyPrice}`;

            return (
              <div
                key={plan.tier}
                className={`rounded-2xl p-5 border flex flex-col justify-between gap-5 relative ${
                  plan.highlight
                    ? 'bg-[#181A20] border-[#FCD535] shadow-xl'
                    : 'bg-[#181A20] border-[#2B3139]'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-display font-extrabold text-lg text-white">
                        {plan.name}
                      </h4>
                      <p className="text-[11px] text-[#848E9C] mt-0.5">{plan.audience}</p>
                    </div>
                    {plan.badge && (
                      <span className="px-2 py-0.5 rounded bg-[#FCD535]/15 text-[#FCD535] text-[9px] font-extrabold uppercase shrink-0">
                        {plan.badge}
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-1.5 font-mono">
                    <span className="text-3xl font-extrabold text-white">{displayPrice}</span>
                    <span className="text-xs text-[#848E9C]">
                      {plan.monthlyPrice === 0
                        ? 'Sonsuza kadar ücretsiz'
                        : billing === 'annual'
                        ? '/ ay (Yıllık faturalandırma)'
                        : '/ ay'}
                    </span>
                  </div>

                  <ul className="space-y-2.5 text-xs text-[#EAECEF]">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#0ECB81] shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (plan.tier === 'free') {
                      setSubscriptionTier('free');
                    } else if (plan.tier === 'pro') {
                      triggerPaywallModal('pro_mode');
                    } else {
                      triggerPaywallModal('vip');
                    }
                  }}
                  disabled={isCurrent}
                  className={`w-full py-3 rounded-xl font-extrabold text-xs transition-all cursor-pointer disabled:cursor-default flex items-center justify-center gap-1.5 ${
                    isCurrent
                      ? 'bg-[#0ECB81]/15 border border-[#0ECB81]/50 text-[#0ECB81]'
                      : plan.highlight
                      ? 'gold-gradient text-[#0B0E11]'
                      : 'bg-[#0B0E11] border border-[#2B3139] hover:border-[#FCD535] text-white'
                  }`}
                >
                  {!isCurrent && plan.tier !== 'free' && <Lock className="w-3.5 h-3.5" />}
                  <span>
                    {isCurrent
                      ? 'Aktif Planın ✓'
                      : plan.tier === 'free'
                      ? 'Standart (Lite) Plana Dön'
                      : `${plan.name} Satın Al`}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 7 Additional High-Value IAP Packs Grid */}
      <div className="space-y-3">
        <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
          <Gem className="w-5 h-5 text-[#FCD535]" />
          Uygulama İçi Sermaye, Çarpan & Prestij Paketleri
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {IAP_PACKS.slice(1).map((pack) => {
            const Icon = pack.icon;
            const owned = !pack.repeatable && state.ownedStoreItems.includes(pack.id);
            return (
              <div
                key={pack.id}
                className="bg-[#181A20] border border-[#2B3139] hover:border-[#FCD535]/50 rounded-2xl p-4 flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${pack.accent}1A`, color: pack.accent }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span
                      className="px-2 py-0.5 rounded text-[10px] font-bold"
                      style={{ backgroundColor: `${pack.accent}1A`, color: pack.accent }}
                    >
                      {pack.tag}
                    </span>
                  </div>

                  <h4 className="font-display font-bold text-sm text-white leading-snug">
                    {pack.title}
                  </h4>
                  <p className="text-[11px] text-[#848E9C] leading-relaxed">{pack.subtitle}</p>

                  <div className="flex flex-wrap gap-1.5 text-[10px] font-mono">
                    {pack.bonusCashTry && (
                      <span className="px-2 py-0.5 rounded bg-[#0ECB81]/15 text-[#0ECB81] font-bold">
                        +{formatMoney(pack.bonusCashTry, state.currency, state.usdTryRate, true)}
                      </span>
                    )}
                    {pack.bonusXp && (
                      <span className="px-2 py-0.5 rounded bg-[#FCD535]/15 text-[#FCD535] font-bold">
                        +{pack.bonusXp} XP
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#2B3139]">
                  <div className="font-mono">
                    {pack.oldPriceLabel && (
                      <div className="text-[10px] text-[#848E9C] line-through">
                        {pack.oldPriceLabel}
                      </div>
                    )}
                    <div className="text-sm font-extrabold text-white">{pack.priceLabel}</div>
                  </div>
                  <button
                    type="button"
                    disabled={owned}
                    onClick={() =>
                      purchaseStorePack({
                        id: pack.id,
                        title: pack.title,
                        bonusCashTry: pack.bonusCashTry,
                        bonusXp: pack.bonusXp,
                        repeatable: pack.repeatable,
                      })
                    }
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                      owned
                        ? 'bg-[#0ECB81]/15 text-[#0ECB81] border border-[#0ECB81]/40 cursor-default'
                        : 'gold-gradient text-[#0B0E11]'
                    }`}
                  >
                    {owned ? 'Alındı ✓' : 'Aktive Et'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Institutional Plan Comparison Table */}
      <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#0ECB81]" />
            Plan Karşılaştırma Tablosu
          </h3>
          <span className="text-[11px] text-[#848E9C]">PRO & VIP üyeliklerde reklamlar otomatik kalkar</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#2B3139] text-[11px] text-[#848E9C]">
                <th className="text-left py-2.5 px-3">Özellik</th>
                <th className="text-center py-2.5 px-3">Standart (Lite)</th>
                <th className="text-center py-2.5 px-3 text-[#FCD535]">PRO Trader</th>
                <th className="text-center py-2.5 px-3 text-[#0ECB81]">VIP Patron</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2B3139]/60">
              {COMPARISON_ROWS.map((r) => (
                <tr key={r.feature} className="hover:bg-[#1E2329]/40">
                  <td className="py-2.5 px-3 font-semibold text-[#EAECEF]">{r.feature}</td>
                  <td className="py-2.5 px-3 text-center text-[#848E9C]">{r.free}</td>
                  <td className="py-2.5 px-3 text-center font-bold text-[#FCD535]">{r.pro}</td>
                  <td className="py-2.5 px-3 text-center font-bold text-[#0ECB81]">{r.vip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
