import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CandlestickChart,
  GraduationCap,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { CurrencyDisplay, MarketInstrument, NavSection } from '../types';
import { formatInstrumentPrice, formatPct } from '../utils/formatters';
import { BrandLogo } from './BrandLogo';
import { TurkeyFlag, UkFlag } from './FlagIcons';
import { PWAInstallButton } from './PWAInstallControls';

interface SplashScreenProps {
  binanceConnected: boolean;
  marketCount: number;
  markets?: MarketInstrument[];
  currency?: CurrencyDisplay;
  usdTryRate?: number;
  onFinish: (targetSection?: NavSection, targetSymbol?: string) => void;
}

const FEATURED_TICKERS = ['BTC', 'ETH', 'THYAO', 'GAUTRY'] as const;

export const SplashScreen: React.FC<SplashScreenProps> = ({
  binanceConnected,
  marketCount,
  markets = [],
  currency = 'TRY',
  usdTryRate = 38.5,
  onFinish,
}) => {
  const { lang, setLang, t } = useAppSettings();
  const [progress, setProgress] = useState(32);

  useEffect(() => {
    const start = Date.now();
    const duration = 700;
    const timer = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round(32 + (elapsed / duration) * 68));
      setProgress(pct);
      if (pct >= 100) window.clearInterval(timer);
    }, 28);
    return () => window.clearInterval(timer);
  }, []);

  const liveTickers = useMemo(() => {
    const map = new Map(markets.map((m) => [m.symbol, m]));
    return FEATURED_TICKERS.map((sym) => map.get(sym)).filter(
      (x): x is MarketInstrument => Boolean(x)
    );
  }, [markets]);

  const enter = (section: NavSection, symbol?: string) => {
    try {
      sessionStorage.setItem('broker_academy_splash_seen', '1');
    } catch {
      // ignore storage errors
    }
    onFinish(section, symbol);
  };

  const portals: {
    num: string;
    section: NavSection;
    titleTr: string;
    titleEn: string;
    descTr: string;
    descEn: string;
    accent: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      num: '01',
      section: 'trade',
      titleTr: 'Pro İşlem Terminali',
      titleEn: 'Pro Trading Terminal',
      descTr: 'Canlı kripto, BIST 100, ABD hisseleri, 125x kaldıraç ve anlık parite analizi',
      descEn: 'Live crypto, BIST 100, US equities, 125x futures & live pair analysis',
      accent: 'group-hover:text-[#0ECB81]',
      icon: CandlestickChart,
    },
    {
      num: '02',
      section: 'academy',
      titleTr: 'BrokerAcademy Okulu',
      titleEn: 'BrokerAcademy School',
      descTr: '12 seviye müfredat, 120 ders, grafik okuma sınavları ve 165+ finans terimi',
      descEn: '12 levels, 120 structured lessons, chart drills & 165+ trading glossary',
      accent: 'group-hover:text-[#F5D37A]',
      icon: GraduationCap,
    },
    {
      num: '03',
      section: 'holding',
      titleTr: 'Holding & Otomatik İK',
      titleEn: 'Corporate Holding & Auto-HR',
      descTr: 'Şirket kurulumu, departman bütçeleri, otonom işe alım ve performans primleri',
      descEn: 'Corporate management, autonomous hiring/firing rules & team analytics',
      accent: 'group-hover:text-[#38BDF8]',
      icon: Building2,
    },
    {
      num: '04',
      section: 'game',
      titleTr: 'Oyun Arenası & Lig',
      titleEn: 'Broker Arena & League',
      descTr: 'Günlük trading görevleri, rekabetçi broker ligi ve kariyer rütbeleri',
      descEn: 'Daily trading missions, competitive broker league & career ranks',
      accent: 'group-hover:text-[#A78BFA]',
      icon: Trophy,
    },
  ];

  return (
    <div className="media-hero-dark fixed inset-0 z-50 bg-[#07090D] text-[#EDF0F5] overflow-y-auto flex flex-col">
      {/* Full-Bleed Architectural Dusk Trading Penthouse Backdrop */}
      <img
        src={APP_IMAGES.splashFloor}
        alt="BrokerAcademy"
        referrerPolicy="no-referrer"
        className="fixed inset-0 w-full h-full object-cover object-center opacity-50 pointer-events-none select-none"
      />
      <div className="fixed inset-0 bg-gradient-to-r from-[#07090D] via-[#07090D]/88 to-[#07090D]/40 pointer-events-none" />
      <div className="fixed inset-0 bg-gradient-to-t from-[#07090D] via-transparent to-[#07090D]/70 pointer-events-none" />

      {/* Minimal Top Navigation Chrome */}
      <header className="relative z-20 w-full max-w-7xl mx-auto px-5 sm:px-8 pt-5 sm:pt-7 flex items-center justify-between gap-3">
        <BrandLogo size="md" showSubtitle={false} />

        <div className="flex items-center gap-2">
          <PWAInstallButton variant="header" />

          <div
            data-no-i18n="true"
            role="group"
            aria-label="Language"
            className="inline-flex p-0.5 rounded-lg bg-[#0D1119]/90 border border-white/10 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setLang('tr')}
              className={`px-2.5 py-1.5 rounded-md text-[11px] font-mono font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                lang === 'tr' ? 'bg-[#F5D37A] text-[#07090D]' : 'text-[#848E9C] hover:text-white'
              }`}
            >
              <TurkeyFlag className="w-3.5 h-2.5" />
              <span>TR</span>
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2.5 py-1.5 rounded-md text-[11px] font-mono font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                lang === 'en' ? 'bg-[#F5D37A] text-[#07090D]' : 'text-[#848E9C] hover:text-white'
              }`}
            >
              <UkFlag className="w-3.5 h-2.5" />
              <span>EN</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Asymmetric Editorial Split Viewport */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-5 sm:px-8 py-8 sm:py-10 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column (7 cols): Signature Emblem + Headline + Live Tickers + Primary CTA */}
          <div className="lg:col-span-7 space-y-6">
            {/* Sculpted Brand Icon Medallion + Editorial Kicker */}
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden bg-[#090C11] border border-[#E8C26A]/55 shadow-2xl shadow-black/70 shrink-0">
                <img
                  src={APP_IMAGES.icon}
                  alt="BrokerAcademy Icon"
                  className="w-full h-full object-cover scale-[1.06]"
                />
              </div>
              <div className="space-y-1">
                <div className="text-[11px] font-mono font-semibold tracking-[0.18em] uppercase text-[#F5D37A]">
                  BrokerAcademy
                </div>
                <div className="text-xs text-[#9CA3AF]">
                  {t(
                    '1:1 Gerçek Piyasa Verisi · Sıfır Riskli Demo Terminal',
                    '1:1 Live Market Data · Zero-Risk Pro Demo Desk'
                  )}
                </div>
              </div>
            </div>

            {/* Monumental Editorial Display Headline */}
            <h1 className="font-display font-extrabold text-[36px] sm:text-[48px] lg:text-[56px] tracking-[-0.03em] leading-[1.04] text-white">
              {t('Küresel Piyasalar.', 'Global Markets.')}
              <br />
              <span className="bg-gradient-to-r from-[#FFF0B5] via-[#F5D37A] to-[#D4A23E] bg-clip-text text-transparent">
                {t('Tek Terminalde.', 'One Terminal.')}
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[#B7BDC6] max-w-xl leading-relaxed">
              {t(
                'Canlı küresel kripto pariteleri, BIST 100 hisseleri, ABD borsaları ve emtialarda 125x kaldıraç pratiği yapın; 120 derslik akademi ve otonom holding yönetimiyle finansal reflekslerinizi geliştirin.',
                'Practice 125x futures and spot execution across live global crypto, BIST 100, US equities, and commodities—paired with a 120-lesson academy and autonomous holding suite.'
              )}
            </p>

            {/* Live Market Ticker Strip (Direct 1-Tap Launch Into Any Asset) */}
            {liveTickers.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 max-w-2xl">
                {liveTickers.map((inst) => {
                  const up = inst.change24h >= 0;
                  return (
                    <button
                      key={inst.symbol}
                      type="button"
                      onClick={() => enter('trade', inst.symbol)}
                      className="px-3 py-2.5 rounded-xl bg-[#0D1119]/80 hover:bg-[#141A26] border border-white/10 hover:border-[#F5D37A]/50 text-left transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-mono font-bold text-white group-hover:text-[#F5D37A] transition-colors">
                          {inst.symbol}
                        </span>
                        <span
                          className={`text-[10px] font-mono font-bold tabular-nums ${
                            up ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                          }`}
                        >
                          {formatPct(inst.change24h)}
                        </span>
                      </div>
                      <div className="mt-1 text-xs font-mono font-semibold text-[#EAECEF] tabular-nums truncate">
                        {formatInstrumentPrice(inst.priceTry, inst, currency, usdTryRate)}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Primary & Secondary Action Row */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => enter('trade')}
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#FDE08D] via-[#F5D37A] to-[#DFA83C] hover:brightness-105 active:scale-[0.98] text-[#07090D] font-extrabold text-sm inline-flex items-center gap-2 transition-all cursor-pointer shadow-xl shadow-[#F5D37A]/15 whitespace-nowrap"
              >
                <CandlestickChart className="w-4 h-4" />
                <span>{t('Canlı Terminale Başla', 'Launch Live Terminal')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => enter('dashboard')}
                className="px-5 py-3.5 rounded-xl bg-[#0D1119]/85 hover:bg-[#151B27] border border-white/15 hover:border-[#F5D37A]/50 text-sm font-bold text-[#EDF0F5] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{t('Genel Bakışa Geç', 'Open Dashboard')}</span>
                <ArrowUpRight className="w-4 h-4 text-[#848E9C]" />
              </button>
            </div>

            {/* Subtle Readiness Progress & Institutional Metadata */}
            <div className="max-w-md space-y-2 pt-1">
              <div className="h-[2px] w-full bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#0ECB81] via-[#F5D37A] to-[#F5D37A] transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono text-[#848E9C] tabular-nums">
                <span>
                  {marketCount}+ {t('Parite', 'Markets')}
                </span>
                <span>·</span>
                <span className={binanceConnected ? 'text-[#0ECB81]' : 'text-[#F5D37A]'}>
                  {binanceConnected
                    ? t('Canlı Veri Akışı Aktif', 'Live Feed Active')
                    : t('Terminal Hazır', 'Terminal Ready')}
                </span>
                <span>·</span>
                <span>{t('Ücretsiz Demo', 'Free Demo')}</span>
              </div>
            </div>
          </div>

          {/* Right Column (5 cols): Architectural Obsidian Glass Workspace Deck */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-[#0B0F17]/82 backdrop-blur-xl border border-white/10 overflow-hidden shadow-2xl shadow-black/60">
              <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold tracking-[0.14em] uppercase text-[#F5D37A]">
                  {t('Çalışma Alanları', 'Workspaces')}
                </span>
                <span className="text-[11px] font-mono text-[#848E9C] tabular-nums">
                  {progress >= 100 ? t('Hazır', 'Ready') : `${progress}%`}
                </span>
              </div>

              <div className="divide-y divide-white/[0.07]">
                {portals.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.section}
                      type="button"
                      onClick={() => enter(item.section)}
                      className="w-full px-5 py-4 hover:bg-white/[0.04] flex items-center justify-between gap-4 text-left transition-colors cursor-pointer group"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <span className="font-mono text-[11px] font-bold text-[#6B7280] pt-1 shrink-0 tabular-nums">
                          {item.num}
                        </span>
                        <div className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#D1D5DB] group-hover:border-[#F5D37A]/40 shrink-0 mt-0.5 transition-colors">
                          <Icon className={`w-4 h-4 transition-colors ${item.accent}`} />
                        </div>
                        <div className="min-w-0">
                          <div
                            className={`text-sm font-display font-bold text-white transition-colors ${item.accent}`}
                          >
                            {lang === 'en' ? item.titleEn : item.titleTr}
                          </div>
                          <p className="text-xs text-[#848E9C] mt-0.5 leading-snug">
                            {lang === 'en' ? item.descEn : item.descTr}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#6B7280] group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0" />
                    </button>
                  );
                })}
              </div>

              <div className="px-5 py-3 bg-white/[0.02] border-t border-white/10 flex items-center justify-between text-[11px] text-[#848E9C]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0ECB81]" />
                  {t('Gerçek veri, %100 sanal bakiye', 'Live data, 100% virtual balance')}
                </span>
                <span className="font-mono text-[#F5D37A] font-semibold">BrokerAcademy</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
