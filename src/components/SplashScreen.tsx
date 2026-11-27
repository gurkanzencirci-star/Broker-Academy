import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CandlestickChart,
  CheckCircle2,
  GraduationCap,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { NavSection } from '../types';
import { BrandLogo } from './BrandLogo';
import { TurkeyFlag, UkFlag } from './FlagIcons';

interface SplashScreenProps {
  binanceConnected: boolean;
  marketCount: number;
  onFinish: (targetSection?: NavSection) => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  binanceConnected,
  marketCount,
  onFinish,
}) => {
  const { lang, setLang, t } = useAppSettings();
  const [progress, setProgress] = useState(40);

  useEffect(() => {
    const start = Date.now();
    const duration = 650;
    const timer = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round(40 + (elapsed / duration) * 60));
      setProgress(pct);
      if (pct >= 100) clearInterval(timer);
    }, 30);
    return () => clearInterval(timer);
  }, []);

  const enter = (section: NavSection) => {
    try {
      sessionStorage.setItem('broker_academy_splash_seen', '1');
    } catch {
      // ignore
    }
    onFinish(section);
  };

  return (
    <div className="media-hero-dark fixed inset-0 z-50 bg-[#0B0E11] text-[#EAECEF] flex items-center justify-center overflow-y-auto p-4 sm:p-8">
      {/* Top-Right Direct TR | EN Switcher */}
      <div
        data-no-i18n="true"
        role="group"
        aria-label="Language"
        className="fixed top-4 right-4 sm:top-6 sm:right-6 z-20 inline-flex p-0.5 rounded-xl bg-[#181A20]/95 border border-[#2B3139] shadow-lg"
      >
        <button
          type="button"
          onClick={() => setLang('tr')}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
            lang === 'tr' ? 'gold-gradient text-[#0B0E11]' : 'text-[#848E9C] hover:text-white'
          }`}
        >
          <TurkeyFlag className="w-4 h-3" />
          <span>TR · Türkçe</span>
        </button>
        <button
          type="button"
          onClick={() => setLang('en')}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
            lang === 'en' ? 'gold-gradient text-[#0B0E11]' : 'text-[#848E9C] hover:text-white'
          }`}
        >
          <UkFlag className="w-4 h-3" />
          <span>EN · English</span>
        </button>
      </div>

      {/* Widescreen Institutional Trading Floor Visual */}
      <img
        src={APP_IMAGES.splashFloor}
        alt="Broker Academy & Trading Simulator"
        referrerPolicy="no-referrer"
        className="fixed inset-0 w-full h-full object-cover opacity-30 pointer-events-none"
      />
      <div className="fixed inset-0 hero-scrim bg-gradient-to-r from-[#0B0E11] via-[#0B0E11]/90 to-[#0B0E11]/70 pointer-events-none" />

      {/* Landscape Split Interactive Selector */}
      <div className="relative z-10 w-full max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-7 items-center my-auto pt-10 sm:pt-0">
        {/* Left: Brand Lockup & Instant Entry */}
        <div className="md:col-span-6 space-y-5">
          <div className="space-y-2.5">
            <BrandLogo size="lg" showSubtitle />
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight leading-tight">
              {t(
                'Profesyonel Borsa Okulu & Canlı Trading Simülatörü',
                'Professional Broker Academy & Live Trading Simulator'
              )}
            </h1>
          </div>

          <p className="text-sm text-[#B7BDC6] leading-relaxed">
            {t(
              'Anlık gerçek piyasa verileri ve TradingView küresel borsalarıyla 125x kaldıraçlı Pro işlem terminali, Portföy Likidasyon Simülatörü, 120 derslik Broker Akademi ve Holding Yönetim Kurulu arenası — sağdan bir alan seç veya hemen ana sayfaya gir.',
              'Trade with 125x leverage on live global markets, practice risk management with our liquidation simulator, complete a 120-lesson Broker Academy, and build your corporate holding — choose a workspace or jump straight to the dashboard.'
            )}
          </p>

          {/* Fast Status Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#EAECEF] font-medium flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#0ECB81]" />
                {progress >= 100
                  ? t(
                      `${marketCount}+ Parite ve Canlı Terminal Hazır`,
                      `${marketCount}+ Markets & Live Terminal Ready`
                    )
                  : t('Piyasa veri motoru bağlanıyor...', 'Connecting live market feed...')}
              </span>
              <span className="font-mono font-bold text-[#FCD535] tabular-nums">
                {lang === 'en' ? `${progress}%` : `%${progress}`}
              </span>
            </div>
            <div className="h-1.5 w-full bg-[#1E2329] rounded-full overflow-hidden border border-[#2B3139]">
              <div
                className="h-full gold-gradient transition-all duration-100 rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => enter('trade')}
              className="gold-gradient text-[#0B0E11] font-extrabold text-sm px-6 py-3 rounded-xl flex items-center gap-2 cursor-pointer transition-transform active:scale-95 whitespace-nowrap shadow-lg shadow-[#FCD535]/20"
            >
              <CandlestickChart className="w-4 h-4" />
              {t('Canlı Terminale Gir', 'Open Live Terminal')}
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => enter('dashboard')}
              className="px-5 py-3 rounded-xl bg-[#181A20] border border-[#2B3139] hover:border-[#FCD535] text-sm font-bold text-white cursor-pointer transition-colors whitespace-nowrap"
            >
              {t('Ana Sayfaya Geç', 'Go to Dashboard')}
            </button>
          </div>

          <div className="text-xs text-[#848E9C] font-mono tabular-nums">
            {marketCount}+ {t('Parite', 'Pairs')} ·{' '}
            {binanceConnected
              ? t('Canlı Piyasa Verisi Bağlı', 'Live Market Feed Connected')
              : t('Canlı + Simülasyon Hazır', 'Live + Simulation Ready')}{' '}
            · {t('0 ₺ Maliyet', '$0 Cost')}
          </div>
        </div>

        {/* Right: 3 Fully Clickable Instant World Selector Cards */}
        <div className="md:col-span-6 space-y-3">
          <div className="text-xs font-bold text-[#FCD535] tracking-wider px-1">
            {t('BAŞLAMAK İSTEDİĞİN ALANA TIKLA', 'CHOOSE YOUR STARTING WORKSPACE')}
          </div>

          <button
            type="button"
            onClick={() => enter('trade')}
            className="w-full p-4 rounded-2xl bg-[#181A20]/95 border border-[#2B3139] hover:border-[#0ECB81] hover:bg-[#1E2329] flex items-center justify-between gap-3.5 text-left transition-all cursor-pointer group active:scale-[0.99]"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-[#0ECB81]/15 border border-[#0ECB81]/40 flex items-center justify-center text-[#0ECB81] shrink-0">
                <CandlestickChart className="w-6 h-6" />
              </div>
              <div>
                <div className="text-sm sm:text-base font-bold text-white group-hover:text-[#0ECB81] transition-colors">
                  {t(
                    '01 · Trading Alanı (Pro İşlem Terminali)',
                    '01 · Trading Floor (Pro Exchange Terminal)'
                  )}
                </div>
                <div className="text-xs text-[#848E9C] mt-0.5">
                  {t(
                    'Canlı Mum Grafiği, AL/SAT Sinyalleri, Copy Trade, Kripto, BIST 100, ABD & Forex 125x',
                    'Live Candlestick Charts, Buy/Sell Signals, Copy Trade, Crypto, BIST 100, US Stocks & 125x'
                  )}
                </div>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-[#848E9C] group-hover:text-[#0ECB81] group-hover:translate-x-1 transition-all shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => enter('academy')}
            className="w-full p-4 rounded-2xl bg-[#181A20]/95 border border-[#2B3139] hover:border-[#FCD535] hover:bg-[#1E2329] flex items-center justify-between gap-3.5 text-left transition-all cursor-pointer group active:scale-[0.99]"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-[#FCD535]/15 border border-[#FCD535]/40 flex items-center justify-center text-[#FCD535] shrink-0">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <div className="text-sm sm:text-base font-bold text-white group-hover:text-[#FCD535] transition-colors">
                  {t(
                    '02 · Broker Akademi (0’dan Profesyonele)',
                    '02 · Broker Academy (Zero to Pro)'
                  )}
                </div>
                <div className="text-xs text-[#848E9C] mt-0.5">
                  {t(
                    '12 Seviye, 120 Ders, 240 Sınav Sorusu, Grafik Antrenmanı & 165 Sözlük',
                    '12 Levels, 120 Lessons, 240 Exam Questions, Chart Drills & 165+ Glossary'
                  )}
                </div>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-[#848E9C] group-hover:text-[#FCD535] group-hover:translate-x-1 transition-all shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => enter('game')}
            className="w-full p-4 rounded-2xl bg-[#181A20]/95 border border-[#2B3139] hover:border-[#38BDF8] hover:bg-[#1E2329] flex items-center justify-between gap-3.5 text-left transition-all cursor-pointer group active:scale-[0.99]"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-[#38BDF8]/15 border border-[#38BDF8]/40 flex items-center justify-center text-[#38BDF8] shrink-0">
                <Trophy className="w-6 h-6" />
              </div>
              <div>
                <div className="text-sm sm:text-base font-bold text-white group-hover:text-[#38BDF8] transition-colors">
                  {t('03 · Oyun Arenası, Holding & Oto-İK', '03 · Game Arena, Holding & Auto-HR')}
                </div>
                <div className="text-xs text-[#848E9C] mt-0.5">
                  {t(
                    'Günlük Görevler, Broker Ligi, Holding & Otomatik İK, Küresel Şehirler & 21 Rozet',
                    'Daily Missions, Broker League, Corporate Holding & Auto-HR, Global Cities & Badges'
                  )}
                </div>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-[#848E9C] group-hover:text-[#38BDF8] group-hover:translate-x-1 transition-all shrink-0" />
          </button>

          <div className="pt-1 flex items-center justify-between text-[11px] text-[#848E9C] px-1">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0ECB81]" />
              {t('Anında Geçiş · Mobil & Masaüstü Optimize', 'Instant Switch · Mobile & Desktop Ready')}
            </span>
            <span className="font-mono text-[#FCD535]">v4.0 PRO</span>
          </div>
        </div>
      </div>
    </div>
  );
};
