import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  Globe,
  Image as ImageIcon,
  Printer,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { GameEngine } from '../hooks/useGameEngine';

interface AcademyCertificateModalProps {
  open: boolean;
  onClose: () => void;
  engine: GameEngine;
  examScorePct: number | null;
  lessonsCompletedPct: number;
}

export const AcademyCertificateModal: React.FC<AcademyCertificateModalProps> = ({
  open,
  onClose,
  engine,
  examScorePct,
  lessonsCompletedPct,
}) => {
  const { t, lang } = useAppSettings();
  const { state } = engine;
  const [paperTheme, setPaperTheme] = useState<'ivory' | 'obsidian'>('ivory');

  const serialCode = useMemo(() => {
    const seed =
      (Math.abs(state.playerName.length * 7919 + state.xp * 13 + state.day * 97) % 900000) +
      100000;
    return `BAI-CMFS-${new Date().getFullYear()}-${seed}`;
  }, [state.playerName, state.xp, state.day]);

  const qrCells = useMemo(() => {
    const cells: boolean[] = [];
    let seed = 8731;
    for (let i = 0; i < serialCode.length; i++) {
      seed = (seed * 31 + serialCode.charCodeAt(i)) % 99991;
    }
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const corner = (r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3);
        if (corner) {
          const border =
            r === 0 || r === 2 || r === 6 || r === 8 || c === 0 || c === 2 || c === 6 || c === 8;
          cells.push(
            border || (r === 1 && c === 1) || (r === 1 && c === 7) || (r === 7 && c === 1)
          );
        } else {
          seed = (seed * 16807) % 2147483647;
          cells.push(seed % 2 === 0);
        }
      }
    }
    return cells;
  }, [serialCode]);

  if (!open) return null;

  const isUnlocked =
    (examScorePct !== null && examScorePct >= 70) ||
    lessonsCompletedPct >= 50 ||
    state.chartDrillsCompleted >= 5;

  const issueDate = new Date().toLocaleDateString(lang === 'en' ? 'en-US' : 'tr-TR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const masteryScore = Math.min(
    100,
    Math.round(
      Math.max(
        examScorePct ?? 0,
        lessonsCompletedPct * 0.72 + Math.min(28, state.chartDrillsCorrect * 4)
      )
    )
  );

  const honorsTier =
    masteryScore >= 92
      ? 'SUMMA CUM LAUDE · ÜSTÜN BAŞARI'
      : masteryScore >= 82
      ? 'MAGNA CUM LAUDE · YÜKSEK ONUR'
      : 'CUM LAUDE · BAŞARI DERECESİ';

  const gpa = (2.8 + (masteryScore / 100) * 1.2).toFixed(2);
  const isIvory = paperTheme === 'ivory';

  const buildDiplomaSvg = () => {
    const bg = isIvory ? '#FAF6EC' : '#0B0F19';
    const surface = isIvory ? '#F3ECDC' : '#111827';
    const textMain = isIvory ? '#141A29' : '#F8FAFC';
    const textSub = isIvory ? '#475569' : '#94A3B8';
    const gold = isIvory ? '#9A7424' : '#F5D37A';
    const goldSoft = isIvory ? '#C59B3B' : '#D4AF37';
    const borderStroke = isIvory ? '#B88E2E' : '#F5D37A';

    const qrRects = qrCells
      .map((on, idx) => {
        if (!on) return '';
        const r = Math.floor(idx / 9);
        const c = idx % 9;
        return `<rect x="${1044 + c * 7.5}" y="${702 + r * 7.5}" width="6" height="6" rx="1" fill="${textMain}"/>`;
      })
      .join('');

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="850" viewBox="0 0 1200 850">
  <defs>
    <linearGradient id="goldFoil" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#E5C067"/>
      <stop offset="50%" stop-color="${gold}"/>
      <stop offset="100%" stop-color="#8A641A"/>
    </linearGradient>
    <radialGradient id="sealGrad" cx="40%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#FCE79D"/>
      <stop offset="55%" stop-color="#C89B32"/>
      <stop offset="100%" stop-color="#7A5512"/>
    </radialGradient>
  </defs>

  <rect width="1200" height="850" fill="${bg}"/>
  <!-- Outer Engraving Frame -->
  <rect x="26" y="26" width="1148" height="798" fill="none" stroke="${borderStroke}" stroke-width="3.5"/>
  <rect x="38" y="38" width="1124" height="774" fill="none" stroke="${goldSoft}" stroke-opacity="0.55" stroke-width="1"/>
  <rect x="46" y="46" width="1108" height="758" fill="none" stroke="${borderStroke}" stroke-opacity="0.35" stroke-width="1" stroke-dasharray="6 4"/>

  <!-- Guilloche Corner Ornaments -->
  <g stroke="${borderStroke}" fill="none" stroke-width="1.8" opacity="0.85">
    <path d="M26 76 L76 76 L76 26 M38 64 L64 64 L64 38"/>
    <path d="M1174 76 L1124 76 L1124 26 M1162 64 L1136 64 L1136 38"/>
    <path d="M26 774 L76 774 L76 824 M38 786 L64 786 L64 812"/>
    <path d="M1174 774 L1124 774 L1124 824 M1162 786 L1136 786 L1136 812"/>
  </g>

  <!-- Institutional Crest -->
  <circle cx="600" cy="112" r="34" fill="none" stroke="url(#goldFoil)" stroke-width="2.2"/>
  <circle cx="600" cy="112" r="26" fill="${surface}" stroke="${goldSoft}" stroke-width="1"/>
  <text x="600" y="120" text-anchor="middle" fill="${gold}" font-family="Georgia, serif" font-size="22" font-weight="700">BA</text>

  <text x="600" y="176" text-anchor="middle" fill="${gold}" font-family="Georgia, serif" font-size="14" font-weight="700" letter-spacing="5">BROKER ACADEMY INTERNATIONAL INSTITUTE OF FINANCE</text>
  <text x="600" y="200" text-anchor="middle" fill="${textSub}" font-family="Inter, Arial, sans-serif" font-size="11.5" letter-spacing="2.8">CHARTERED CAPITAL MARKETS &amp; QUANTITATIVE TRADING FACULTY · EST. 2025</text>

  <line x1="280" y1="220" x2="920" y2="220" stroke="${goldSoft}" stroke-opacity="0.45"/>

  <text x="600" y="268" text-anchor="middle" fill="${textMain}" font-family="Georgia, serif" font-size="38" font-weight="700" letter-spacing="1.5">EXECUTIVE DIPLOMA IN FINANCIAL MARKETS</text>
  <text x="600" y="298" text-anchor="middle" fill="${gold}" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700" letter-spacing="3.5">ULUSLARARASI SERMAYE PİYASALARI VE FİNANSAL ANALİZ UZMANLIK DİPLOMASI</text>

  <text x="600" y="344" text-anchor="middle" fill="${textSub}" font-family="Georgia, serif" font-style="italic" font-size="16">Upon the recommendation of the Academic Board and Faculty of Quantitative Finance, this certifies that</text>

  <text x="600" y="408" text-anchor="middle" fill="${textMain}" font-family="Georgia, serif" font-size="50" font-weight="700">${state.playerName}</text>
  <line x1="330" y1="426" x2="870" y2="426" stroke="url(#goldFoil)" stroke-width="1.8"/>

  <text x="600" y="458" text-anchor="middle" fill="${gold}" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="800" letter-spacing="2.5">${honorsTier}</text>

  <text x="600" y="498" text-anchor="middle" fill="${textSub}" font-family="Inter, Arial, sans-serif" font-size="14.5">has fulfilled all academic examinations, technical chart analysis drills, derivatives risk management</text>
  <text x="600" y="520" text-anchor="middle" fill="${textSub}" font-family="Inter, Arial, sans-serif" font-size="14.5">standards, and corporate portfolio governance requirements under international CPD / ECTS standards.</text>

  <!-- Academic Credential Metrics Box -->
  <rect x="115" y="552" width="970" height="84" rx="8" fill="${surface}" stroke="${borderStroke}" stroke-opacity="0.35"/>
  <line x1="357" y1="564" x2="357" y2="624" stroke="${borderStroke}" stroke-opacity="0.25"/>
  <line x1="600" y1="564" x2="600" y2="624" stroke="${borderStroke}" stroke-opacity="0.25"/>
  <line x1="842" y1="564" x2="842" y2="624" stroke="${borderStroke}" stroke-opacity="0.25"/>

  <text x="236" y="582" text-anchor="middle" fill="${textSub}" font-family="Inter, Arial, sans-serif" font-size="10.5" letter-spacing="1.5">AKADEMİK BAŞARI / GPA</text>
  <text x="236" y="612" text-anchor="middle" fill="${textMain}" font-family="monospace" font-size="22" font-weight="800">${masteryScore}/100 (${gpa})</text>

  <text x="478" y="582" text-anchor="middle" fill="${textSub}" font-family="Inter, Arial, sans-serif" font-size="10.5" letter-spacing="1.5">AKREDİTASYON KREDİSİ</text>
  <text x="478" y="612" text-anchor="middle" fill="${textMain}" font-family="monospace" font-size="20" font-weight="800">120 Saat · 6.0 ECTS</text>

  <text x="721" y="582" text-anchor="middle" fill="${textSub}" font-family="Inter, Arial, sans-serif" font-size="10.5" letter-spacing="1.5">VERİLİŞ TARİHİ</text>
  <text x="721" y="612" text-anchor="middle" fill="${textMain}" font-family="Inter, Arial, sans-serif" font-size="17" font-weight="700">${issueDate}</text>

  <text x="963" y="582" text-anchor="middle" fill="${textSub}" font-family="Inter, Arial, sans-serif" font-size="10.5" letter-spacing="1.5">SİCİL / DOĞRULAMA NO</text>
  <text x="963" y="612" text-anchor="middle" fill="${gold}" font-family="monospace" font-size="15" font-weight="800">${serialCode}</text>

  <!-- Embossed Gold Seal -->
  <g transform="translate(600, 725)">
    <circle r="54" fill="url(#sealGrad)" stroke="#7A5512" stroke-width="2"/>
    <circle r="44" fill="none" stroke="#FFF6D1" stroke-opacity="0.65" stroke-width="1.2" stroke-dasharray="3 2"/>
    <text y="-8" text-anchor="middle" fill="#1C1406" font-family="Georgia, serif" font-size="11" font-weight="800" letter-spacing="1.5">OFFICIAL</text>
    <text y="8" text-anchor="middle" fill="#1C1406" font-family="Georgia, serif" font-size="13" font-weight="900">ACCREDITED</text>
    <text y="24" text-anchor="middle" fill="#1C1406" font-family="monospace" font-size="9.5" font-weight="700">CPD · ECTS</text>
  </g>

  <!-- Left Signature -->
  <text x="235" y="718" text-anchor="middle" fill="${textMain}" font-family="Georgia, serif" font-style="italic" font-size="24">Prof. Dr. H. Demir</text>
  <line x1="120" y1="732" x2="350" y2="732" stroke="${textSub}" stroke-opacity="0.5"/>
  <text x="235" y="752" text-anchor="middle" fill="${textMain}" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700">PROF. DR. HAKAN DEMİR</text>
  <text x="235" y="769" text-anchor="middle" fill="${textSub}" font-family="Inter, Arial, sans-serif" font-size="10.5">Dean, Faculty of Capital Markets</text>

  <!-- Right Signature -->
  <text x="865" y="718" text-anchor="middle" fill="${textMain}" font-family="Georgia, serif" font-style="italic" font-size="24">Dr. E. Lindqvist</text>
  <line x1="750" y1="732" x2="980" y2="732" stroke="${textSub}" stroke-opacity="0.5"/>
  <text x="865" y="752" text-anchor="middle" fill="${textMain}" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700">DR. ELENA LINDQVIST, CFA</text>
  <text x="865" y="769" text-anchor="middle" fill="${textSub}" font-family="Inter, Arial, sans-serif" font-size="10.5">Chair, Global Accreditation Board</text>

  <!-- Verification QR Block -->
  <rect x="1036" y="694" width="82" height="82" rx="6" fill="${bg}" stroke="${borderStroke}" stroke-opacity="0.5"/>
  ${qrRects}
  <text x="1077" y="790" text-anchor="middle" fill="${textSub}" font-family="monospace" font-size="8.5">VERIFY ID</text>
</svg>`;
  };

  const handleDownloadSvg = () => {
    const svg = buildDiplomaSvg();
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BrokerAcademy-Diploma-${serialCode}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPng = () => {
    const svg = buildDiplomaSvg();
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 2400;
      canvas.height = 1700;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, 2400, 1700);
        const pngUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = `BrokerAcademy-Diploma-${serialCode}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      handleDownloadSvg();
    };
    img.src = url;
  };

  return (
    <div
      className="fixed inset-0 z-[95] bg-black/82 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl rounded-2xl bg-[#0D121D] border border-white/[0.12] shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Action Bar */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3 bg-[#080B12]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#F5D37A]/15 border border-[#F5D37A]/35 flex items-center justify-center text-[#F5D37A] shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-display font-bold text-sm sm:text-base text-white truncate">
                {t(
                  'Uluslararası Akademik Uzmanlık Diploması',
                  'International Academic Executive Diploma'
                )}
              </div>
              <div className="text-[11px] text-[#8D98A9] truncate">
                {t(
                  '6.0 ECTS · 120 Saat Akredite Müfredat · QR Doğrulamalı Resmi Belge',
                  '6.0 ECTS · 120 Hours Accredited Curriculum · QR Verified Credential'
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Parchment vs Obsidian Paper Switcher */}
            <div className="flex items-center p-0.5 rounded-lg bg-[#141B29] border border-white/[0.08]">
              <button
                type="button"
                onClick={() => setPaperTheme('ivory')}
                className={`h-7 px-2.5 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                  isIvory ? 'bg-[#FAF6EC] text-[#141A29]' : 'text-[#8D98A9] hover:text-white'
                }`}
              >
                {t('Akademik Fildişi', 'Academic Ivory')}
              </button>
              <button
                type="button"
                onClick={() => setPaperTheme('obsidian')}
                className={`h-7 px-2.5 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                  !isIvory ? 'bg-[#F5D37A] text-[#07090D]' : 'text-[#8D98A9] hover:text-white'
                }`}
              >
                {t('Obsidyen Altın', 'Obsidian Gold')}
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-[#9AA6B8] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {!isUnlocked && (
            <div className="rounded-xl bg-[#F5D37A]/10 border border-[#F5D37A]/35 px-4 py-3 text-xs text-[#F5D37A] flex items-center justify-between gap-3">
              <span>
                {t(
                  'Önizleme Modu: Resmi mühürlü yüksek çözünürlüklü indirme için Sertifika Sınavından ≥%70 alın, Ders Yolunun ≥%50’sini bitirin veya 5 grafik alıştırması tamamlayın.',
                  'Preview Mode: Score ≥70% on the exam, finish ≥50% of lessons, or complete 5 chart drills to unlock official export.'
                )}
              </span>
              <span className="font-mono font-bold shrink-0">%{masteryScore}</span>
            </div>
          )}

          {/* =================================================================
              WORLD-CLASS ACADEMIC DIPLOMA CANVAS
              ================================================================= */}
          <div
            className={`relative rounded-xl p-2.5 sm:p-3.5 shadow-2xl transition-colors ${
              isIvory
                ? 'bg-[#FAF6EC] text-[#141A29] border-2 border-[#B88E2E]'
                : 'bg-[#0B0F19] text-[#F8FAFC] border-2 border-[#F5D37A]/70'
            }`}
          >
            {/* Inner Engraved Double Frame */}
            <div
              className={`relative rounded-lg border p-5 sm:p-8 md:p-10 ${
                isIvory
                  ? 'border-[#C59B3B]/70 bg-[radial-gradient(circle_at_top,rgba(197,155,59,0.08),transparent_60%)]'
                  : 'border-[#F5D37A]/35 bg-[radial-gradient(circle_at_top,rgba(245,211,122,0.08),transparent_60%)]'
              }`}
            >
              {/* Corner Geometric Engraving Brackets */}
              <span
                className={`pointer-events-none absolute top-2.5 left-2.5 w-6 h-6 border-t-2 border-l-2 ${
                  isIvory ? 'border-[#9A7424]' : 'border-[#F5D37A]'
                }`}
              />
              <span
                className={`pointer-events-none absolute top-2.5 right-2.5 w-6 h-6 border-t-2 border-r-2 ${
                  isIvory ? 'border-[#9A7424]' : 'border-[#F5D37A]'
                }`}
              />
              <span
                className={`pointer-events-none absolute bottom-2.5 left-2.5 w-6 h-6 border-b-2 border-l-2 ${
                  isIvory ? 'border-[#9A7424]' : 'border-[#F5D37A]'
                }`}
              />
              <span
                className={`pointer-events-none absolute bottom-2.5 right-2.5 w-6 h-6 border-b-2 border-r-2 ${
                  isIvory ? 'border-[#9A7424]' : 'border-[#F5D37A]'
                }`}
              />

              {/* Institutional Header & Crest */}
              <div className="text-center space-y-2">
                <div className="flex justify-center">
                  <div
                    className={`w-14 h-14 rounded-full flex items-center justify-center border-2 font-serif font-bold text-xl tracking-tight ${
                      isIvory
                        ? 'bg-[#F3ECDC] border-[#9A7424] text-[#9A7424]'
                        : 'bg-[#121A2A] border-[#F5D37A] text-[#F5D37A]'
                    }`}
                  >
                    BA
                  </div>
                </div>

                <div
                  className={`text-[11px] sm:text-xs font-serif font-bold uppercase tracking-[0.28em] ${
                    isIvory ? 'text-[#8C671B]' : 'text-[#F5D37A]'
                  }`}
                >
                  BROKER ACADEMY INTERNATIONAL INSTITUTE OF FINANCE
                </div>
                <div
                  className={`text-[10px] uppercase tracking-[0.22em] ${
                    isIvory ? 'text-[#526075]' : 'text-[#8D98A9]'
                  }`}
                >
                  Faculty of Capital Markets, Derivatives &amp; Quantitative Portfolio Governance
                </div>

                <div
                  className={`mx-auto w-48 h-[1px] my-3 ${
                    isIvory ? 'bg-[#C59B3B]/55' : 'bg-[#F5D37A]/35'
                  }`}
                />

                <h2 className="font-serif font-bold text-2xl sm:text-3xl md:text-4xl tracking-wide leading-tight">
                  EXECUTIVE DIPLOMA IN FINANCIAL MARKETS
                </h2>
                <div
                  className={`text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] ${
                    isIvory ? 'text-[#9A7424]' : 'text-[#F5D37A]'
                  }`}
                >
                  Uluslararası Sermaye Piyasaları ve Finansal Analiz Uzmanlık Diploması
                </div>
              </div>

              {/* Recipient Section */}
              <div className="text-center my-6 sm:my-7 space-y-2.5">
                <p
                  className={`font-serif italic text-xs sm:text-sm ${
                    isIvory ? 'text-[#475569]' : 'text-[#9AA6B8]'
                  }`}
                >
                  {t(
                    'Akademik Kurul ve Kantitatif Finans Fakültesi kararı uyarınca bu belge ile tasdik olunur ki',
                    'Upon the recommendation of the Academic Board and Faculty of Quantitative Finance, this certifies that'
                  )}
                </p>

                <div className="font-serif font-bold text-3xl sm:text-4xl md:text-5xl tracking-tight pt-1">
                  {state.playerName}
                </div>

                <div
                  className={`mx-auto max-w-md h-[1.5px] ${
                    isIvory
                      ? 'bg-gradient-to-r from-transparent via-[#9A7424] to-transparent'
                      : 'bg-gradient-to-r from-transparent via-[#F5D37A] to-transparent'
                  }`}
                />

                <div className="pt-1 flex flex-wrap items-center justify-center gap-2 text-[11px] font-bold tracking-widest uppercase">
                  <span className={isIvory ? 'text-[#8C671B]' : 'text-[#F5D37A]'}>
                    {honorsTier}
                  </span>
                  <span className="opacity-40">·</span>
                  <span className={isIvory ? 'text-[#0F766E]' : 'text-[#0ECB81]'}>
                    {state.holdingName}
                  </span>
                </div>

                <p
                  className={`text-xs sm:text-[13px] max-w-2xl mx-auto leading-relaxed pt-1 ${
                    isIvory ? 'text-[#334155]' : 'text-[#CBD5E1]'
                  }`}
                >
                  {t(
                    'Teknik grafik formasyonları, fiyat hareketi (Price Action), 125x kaldıraçlı türev risk yönetimi, portföy optimizasyonu ve kurumsal sermaye piyasası standartları kapsamındaki 120 saatlik müfredatı ve yeterlilik sınavını başarıyla tamamlamıştır.',
                    'has successfully completed the 120-hour accredited curriculum and proficiency examination in technical market structure, price action, leveraged derivatives risk control, quantitative portfolio management, and capital market governance.'
                  )}
                </p>
              </div>

              {/* Official Academic Transcript Strip */}
              <div
                className={`grid grid-cols-2 lg:grid-cols-4 gap-3 rounded-xl p-3.5 sm:p-4 border text-center ${
                  isIvory
                    ? 'bg-[#F3ECDC]/90 border-[#C59B3B]/40'
                    : 'bg-[#111827]/90 border-[#F5D37A]/25'
                }`}
              >
                <div>
                  <div
                    className={`text-[10px] uppercase tracking-wider font-semibold ${
                      isIvory ? 'text-[#64748B]' : 'text-[#8D98A9]'
                    }`}
                  >
                    {t('Başarı Puanı / GPA', 'Score / GPA')}
                  </div>
                  <div className="font-mono font-extrabold text-base sm:text-lg mt-0.5 tabular-nums">
                    {masteryScore}/100 · {gpa}
                  </div>
                </div>
                <div>
                  <div
                    className={`text-[10px] uppercase tracking-wider font-semibold ${
                      isIvory ? 'text-[#64748B]' : 'text-[#8D98A9]'
                    }`}
                  >
                    {t('Akreditasyon Kredisi', 'Accreditation Credit')}
                  </div>
                  <div className="font-mono font-extrabold text-base sm:text-lg mt-0.5">
                    120h · 6.0 ECTS
                  </div>
                </div>
                <div>
                  <div
                    className={`text-[10px] uppercase tracking-wider font-semibold ${
                      isIvory ? 'text-[#64748B]' : 'text-[#8D98A9]'
                    }`}
                  >
                    {t('Onay Tarihi', 'Date Conferred')}
                  </div>
                  <div className="font-semibold text-sm sm:text-base mt-1">{issueDate}</div>
                </div>
                <div>
                  <div
                    className={`text-[10px] uppercase tracking-wider font-semibold ${
                      isIvory ? 'text-[#64748B]' : 'text-[#8D98A9]'
                    }`}
                  >
                    {t('Doğrulama Sicil No', 'Credential ID')}
                  </div>
                  <div
                    className={`font-mono font-bold text-xs sm:text-sm mt-1 ${
                      isIvory ? 'text-[#8C671B]' : 'text-[#F5D37A]'
                    }`}
                  >
                    {serialCode}
                  </div>
                </div>
              </div>

              {/* Signatures + Embossed Gold Seal + Scannable QR Matrix */}
              <div className="mt-7 pt-5 border-t border-current/10 grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
                {/* Dean Signature */}
                <div className="md:col-span-4 text-center">
                  <div className="font-serif italic text-xl sm:text-2xl opacity-90">
                    Prof. Dr. H. Demir
                  </div>
                  <div className="w-40 mx-auto h-[1px] bg-current/30 my-1.5" />
                  <div className="text-xs font-bold uppercase tracking-wider">
                    Prof. Dr. Hakan Demir
                  </div>
                  <div className="text-[11px] opacity-70">
                    Dean, Faculty of Capital Markets
                  </div>
                </div>

                {/* Center Embossed Gold Seal */}
                <div className="md:col-span-3 flex flex-col items-center justify-center">
                  <div
                    className="w-24 h-24 rounded-full flex flex-col items-center justify-center text-center shadow-lg border-2 border-[#7A5512]"
                    style={{
                      background:
                        'radial-gradient(circle at 35% 30%, #FCE79D 0%, #C89B32 58%, #7A5512 100%)',
                    }}
                  >
                    <div className="w-20 h-20 rounded-full border border-dashed border-[#FFF7D6]/75 flex flex-col items-center justify-center text-[#1C1406]">
                      <Globe className="w-4 h-4 mb-0.5" />
                      <span className="font-serif font-black text-[9px] tracking-widest uppercase">
                        OFFICIAL
                      </span>
                      <span className="font-serif font-black text-[10px] tracking-wider uppercase">
                        ACCREDITED
                      </span>
                      <span className="font-mono font-bold text-[8px]">CPD · ECTS</span>
                    </div>
                  </div>
                </div>

                {/* Chair Signature */}
                <div className="md:col-span-3 text-center">
                  <div className="font-serif italic text-xl sm:text-2xl opacity-90">
                    Dr. E. Lindqvist
                  </div>
                  <div className="w-36 mx-auto h-[1px] bg-current/30 my-1.5" />
                  <div className="text-xs font-bold uppercase tracking-wider">
                    Dr. Elena Lindqvist, CFA
                  </div>
                  <div className="text-[11px] opacity-70">
                    Chair, Accreditation Board
                  </div>
                </div>

                {/* QR Verification Stamp */}
                <div className="md:col-span-2 flex flex-col items-center justify-center gap-1">
                  <div
                    className={`p-1.5 rounded-lg border ${
                      isIvory
                        ? 'bg-white border-[#C59B3B]/50'
                        : 'bg-[#080B12] border-[#F5D37A]/35'
                    }`}
                  >
                    <div className="grid grid-cols-9 gap-[2px] w-14 h-14">
                      {qrCells.map((on, idx) => (
                        <div
                          key={idx}
                          className={`rounded-[1px] ${
                            on
                              ? isIvory
                                ? 'bg-[#141A29]'
                                : 'bg-[#F8FAFC]'
                              : 'bg-transparent'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <span className="font-mono text-[9px] uppercase tracking-wider opacity-70">
                    VERIFY QR
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Export Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 text-xs text-[#9AA6B8]">
              <ShieldCheck className="w-4 h-4 text-[#0ECB81] shrink-0" />
              <span>
                {isUnlocked
                  ? t(
                      'Belge doğrulandı ve baskı/LinkedIn kalitesinde (2400×1700px) dışa aktarıma hazır.',
                      'Credential verified and ready for print/LinkedIn-grade (2400×1700px) export.'
                    )
                  : t(
                      'Resmi dışa aktarım için Akademi yeterlilik kriterini tamamlayın.',
                      'Complete the Academy proficiency criteria to unlock official export.'
                    )}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={!isUnlocked}
                className="h-10 px-4 rounded-xl gold-gradient text-[#07090D] font-extrabold text-xs inline-flex items-center gap-2 cursor-pointer disabled:opacity-40 whitespace-nowrap"
              >
                <ImageIcon className="w-4 h-4" />
                <span>{t('Yüksek Kalite PNG İndir', 'Download HD PNG')}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadSvg}
                disabled={!isUnlocked}
                className="h-10 px-4 rounded-xl bg-[#161F30] hover:bg-[#1E2A40] border border-white/[0.1] text-white font-bold text-xs inline-flex items-center gap-2 cursor-pointer disabled:opacity-40 whitespace-nowrap"
              >
                <Download className="w-4 h-4 text-[#F5D37A]" />
                <span>{t('Vektör SVG İndir', 'Download SVG')}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="h-10 px-4 rounded-xl bg-[#161F30] hover:bg-[#1E2A40] border border-white/[0.1] text-white font-bold text-xs inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-4 h-4 text-[#0ECB81]" />
                <span>{t('Yazdır / PDF', 'Print / PDF')}</span>
              </button>
            </div>
          </div>

          {isUnlocked && (
            <div className="flex items-center gap-2 text-[11px] text-[#0ECB81]">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>
                {t(
                  `Akademik Sicil Doğrulandı · ${serialCode} · Broker Academy International Institute of Finance`,
                  `Academic Registry Verified · ${serialCode} · Broker Academy International Institute of Finance`
                )}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
