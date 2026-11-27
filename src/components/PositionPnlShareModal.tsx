import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Image as ImageIcon,
  Share2,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { CurrencyDisplay, LeveragedPosition, MarketInstrument } from '../types';
import {
  formatInstrumentPrice,
  formatMoney,
  formatPct,
  getInstrumentPairLabel,
} from '../utils/formatters';

interface PositionPnlShareModalProps {
  position: LeveragedPosition | null;
  instrument?: MarketInstrument;
  markPriceTry: number;
  pnlTry: number;
  roePct: number;
  currency: CurrencyDisplay;
  usdTryRate: number;
  playerName: string;
  holdingName: string;
  onClose: () => void;
}

export const PositionPnlShareModal: React.FC<PositionPnlShareModalProps> = ({
  position,
  instrument,
  markPriceTry,
  pnlTry,
  roePct,
  currency,
  usdTryRate,
  playerName,
  holdingName,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [themeVariant, setThemeVariant] = useState<'obsidian' | 'gold' | 'emerald'>('obsidian');
  const [showPnlAmount, setShowPnlAmount] = useState(true);
  const cardSerial = useMemo(
    () =>
      position
        ? `BA-${position.symbol.slice(0, 4)}-${position.id.slice(-5).toUpperCase()}`
        : 'BA-PNL-0001',
    [position]
  );

  // Deterministic crisp QR verification matrix
  const qrCells = useMemo(() => {
    const cells: boolean[] = [];
    let seed = 4219;
    for (let i = 0; i < cardSerial.length; i++) {
      seed = (seed * 33 + cardSerial.charCodeAt(i)) % 99991;
    }
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const corner =
          (r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3);
        if (corner) {
          const border =
            r === 0 || r === 2 || r === 6 || r === 8 || c === 0 || c === 2 || c === 6 || c === 8;
          cells.push(border || (r === 1 && c === 1) || (r === 1 && c === 7) || (r === 7 && c === 1));
        } else {
          seed = (seed * 16807) % 2147483647;
          cells.push(seed % 2 === 0);
        }
      }
    }
    return cells;
  }, [cardSerial]);

  const svgRef = useRef<SVGSVGElement | null>(null);

  if (!position) return null;

  const isProfit = pnlTry >= 0;
  const isLong = position.side === 'LONG';
  const pairLabel = instrument
    ? getInstrumentPairLabel(instrument, 'futures', currency)
    : `${position.symbol}/USDT`;
  const entryFormatted = instrument
    ? formatInstrumentPrice(position.entryPriceTry, instrument, currency, usdTryRate)
    : formatMoney(position.entryPriceTry, currency, usdTryRate);
  const markFormatted = instrument
    ? formatInstrumentPrice(markPriceTry, instrument, currency, usdTryRate)
    : formatMoney(markPriceTry, currency, usdTryRate);
  const pnlFormatted = `${isProfit ? '+' : ''}${formatMoney(pnlTry, currency, usdTryRate, true)}`;
  const roeFormatted = `${roePct >= 0 ? '+' : ''}${roePct.toFixed(2)}%`;
  const accentColor = isProfit ? '#0ECB81' : '#F6465D';
  const sideColor = isLong ? '#0ECB81' : '#F6465D';
  const dateStr = new Date().toLocaleString('tr-TR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const bgGradient =
    themeVariant === 'gold'
      ? { from: '#1A1407', via: '#0F0D09', to: '#080A0F', border: '#F5D37A' }
      : themeVariant === 'emerald'
      ? { from: '#071B15', via: '#0A131A', to: '#080A0F', border: '#0ECB81' }
      : { from: '#0E1422', via: '#0A0E17', to: '#070A10', border: '#F5D37A' };

  const buildStandaloneSvg = () => {
    const qrRects = qrCells
      .map((on, idx) => {
        if (!on) return '';
        const r = Math.floor(idx / 9);
        const c = idx % 9;
        return `<rect x="${676 + c * 7}" y="${330 + r * 7}" width="5.5" height="5.5" rx="1" fill="#EAECEF"/>`;
      })
      .join('');

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bgGradient.from}"/>
      <stop offset="55%" stop-color="${bgGradient.via}"/>
      <stop offset="100%" stop-color="${bgGradient.to}"/>
    </linearGradient>
    <linearGradient id="goldBar" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#F5D37A"/>
      <stop offset="55%" stop-color="${accentColor}"/>
      <stop offset="100%" stop-color="transparent"/>
    </linearGradient>
  </defs>
  <rect width="800" height="450" rx="22" fill="url(#bg)"/>
  <rect x="1.5" y="1.5" width="797" height="447" rx="21" fill="none" stroke="${bgGradient.border}" stroke-opacity="0.35" stroke-width="1.5"/>
  <rect x="0" y="0" width="800" height="4" fill="url(#goldBar)"/>
  <g opacity="0.08" stroke="#FFFFFF" stroke-width="1">
    <line x1="0" y1="90" x2="800" y2="90"/>
    <line x1="0" y1="180" x2="800" y2="180"/>
    <line x1="0" y1="270" x2="800" y2="270"/>
    <line x1="0" y1="360" x2="800" y2="360"/>
    <line x1="560" y1="0" x2="560" y2="450"/>
  </g>
  <text x="44" y="54" fill="#F5D37A" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="800" letter-spacing="2.2">BROKER ACADEMY · PERPETUAL PNL KARNESİ</text>
  <text x="756" y="54" text-anchor="end" fill="#848E9C" font-family="monospace" font-size="12">${dateStr}</text>

  <rect x="44" y="84" width="84" height="30" rx="8" fill="${sideColor}" fill-opacity="0.18" stroke="${sideColor}" stroke-opacity="0.5"/>
  <text x="86" y="104" text-anchor="middle" fill="${sideColor}" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="800">${position.side}</text>

  <rect x="138" y="84" width="66" height="30" rx="8" fill="#F5D37A" fill-opacity="0.14" stroke="#F5D37A" stroke-opacity="0.45"/>
  <text x="171" y="104" text-anchor="middle" fill="#F5D37A" font-family="monospace" font-size="13" font-weight="800">${position.leverage}x</text>

  <text x="220" y="106" fill="#FFFFFF" font-family="Inter, Arial, sans-serif" font-size="24" font-weight="800">${pairLabel}</text>
  <text x="44" y="138" fill="#8D98A9" font-family="Inter, Arial, sans-serif" font-size="13">${position.marginMode === 'cross' ? 'Çapraz Marjin (Cross)' : 'İzole Marjin (Isolated)'} · Doğrulanmış Pozisyon</text>

  <text x="44" y="232" fill="${accentColor}" font-family="monospace" font-size="72" font-weight="900">${roeFormatted}</text>
  ${
    showPnlAmount
      ? `<text x="44" y="272" fill="#EAECEF" font-family="monospace" font-size="22" font-weight="700">Anlık K/Z: ${pnlFormatted}</text>`
      : `<text x="44" y="272" fill="#8D98A9" font-family="Inter, Arial, sans-serif" font-size="15" font-weight="600">Tutar gizli · Yalnızca ROE yüzdesi paylaşılıyor</text>`
  }

  <line x1="44" y1="304" x2="620" y2="304" stroke="#FFFFFF" stroke-opacity="0.1"/>
  <text x="44" y="334" fill="#848E9C" font-family="Inter, Arial, sans-serif" font-size="12">GİRİŞ FİYATI</text>
  <text x="44" y="358" fill="#FFFFFF" font-family="monospace" font-size="19" font-weight="700">${entryFormatted}</text>

  <text x="245" y="334" fill="#848E9C" font-family="Inter, Arial, sans-serif" font-size="12">ANLIK FİYAT (MARK)</text>
  <text x="245" y="358" fill="#F5D37A" font-family="monospace" font-size="19" font-weight="700">${markFormatted}</text>

  <text x="450" y="334" fill="#848E9C" font-family="Inter, Arial, sans-serif" font-size="12">TRADER / HOLDİNG</text>
  <text x="450" y="358" fill="#EAECEF" font-family="Inter, Arial, sans-serif" font-size="15" font-weight="700">${playerName.slice(0, 18)}</text>
  <text x="450" y="378" fill="#8D98A9" font-family="Inter, Arial, sans-serif" font-size="12">${holdingName.slice(0, 26)}</text>

  <rect x="666" y="320" width="84" height="84" rx="10" fill="#0B0E14" stroke="#FFFFFF" stroke-opacity="0.16"/>
  ${qrRects}
  <text x="708" y="422" text-anchor="middle" fill="#848E9C" font-family="monospace" font-size="10">${cardSerial}</text>
  <text x="44" y="422" fill="#64748B" font-family="Inter, Arial, sans-serif" font-size="11">Broker Academy Pro Trading Terminal · Gerçek Zamanlı Pozisyon Karnesi</text>
</svg>`;
  };

  const handleDownloadPng = () => {
    const svgStr = buildStandaloneSvg();
    const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1600;
      canvas.height = 900;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, 1600, 900);
        const pngUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = `pnl-karne-${position.symbol.toLowerCase()}-${position.leverage}x.png`;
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

  const handleDownloadSvg = () => {
    const svgStr = buildStandaloneSvg();
    const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pnl-karne-${position.symbol.toLowerCase()}-${position.leverage}x.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopySummary = async () => {
    const text = [
      `📊 ${pairLabel} | ${position.side} ${position.leverage}x`,
      `ROE: ${roeFormatted}${showPnlAmount ? ` (${pnlFormatted})` : ''}`,
      `Giriş: ${entryFormatted} → Anlık: ${markFormatted}`,
      `Trader: ${playerName} · ${holdingName}`,
      `Doğrulama: ${cardSerial} · Broker Academy`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[95] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-[#0D121C] border border-white/[0.12] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-white/[0.08] flex items-center justify-between gap-3 bg-[#090D15]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#F5D37A]/15 border border-[#F5D37A]/35 flex items-center justify-center text-[#F5D37A]">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm sm:text-base text-white">
                Paylaşılabilir Pozisyon PnL Karnesi
              </h3>
              <p className="text-[11px] text-[#8D98A9]">
                Yüksek çözünürlüklü PNG / SVG indir veya istatistik özetini kopyala
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] flex items-center justify-center text-[#9AA6B8] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Shareable Card Preview */}
        <div className="p-4 sm:p-5 space-y-4">
          <div
            className="relative rounded-2xl overflow-hidden border p-5 sm:p-6"
            style={{
              background: `linear-gradient(135deg, ${bgGradient.from} 0%, ${bgGradient.via} 55%, ${bgGradient.to} 100%)`,
              borderColor: `${bgGradient.border}55`,
            }}
          >
            <div
              className="absolute top-0 inset-x-0 h-[3px]"
              style={{
                background: `linear-gradient(90deg, #F5D37A, ${accentColor}, transparent)`,
              }}
            />

            {/* Subtle architectural grid lines */}
            <svg
              ref={svgRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.06]"
              viewBox="0 0 600 320"
              preserveAspectRatio="none"
            >
              <line x1="0" y1="80" x2="600" y2="80" stroke="#fff" />
              <line x1="0" y1="160" x2="600" y2="160" stroke="#fff" />
              <line x1="0" y1="240" x2="600" y2="240" stroke="#fff" />
              <line x1="420" y1="0" x2="420" y2="320" stroke="#fff" />
            </svg>

            <div className="relative z-10 space-y-5">
              {/* Brand Row */}
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-display font-extrabold tracking-widest uppercase text-[#F5D37A] inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  BROKER ACADEMY · PNL KARNESİ
                </span>
                <span className="font-mono text-[#8D98A9] tabular-nums">{dateStr}</span>
              </div>

              {/* Position Header */}
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-2.5 py-1 rounded-lg text-xs font-extrabold inline-flex items-center gap-1 border ${
                    isLong
                      ? 'bg-[#0ECB81]/15 text-[#0ECB81] border-[#0ECB81]/40'
                      : 'bg-[#F6465D]/15 text-[#F6465D] border-[#F6465D]/40'
                  }`}
                >
                  {isLong ? (
                    <TrendingUp className="w-3.5 h-3.5" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5" />
                  )}
                  {position.side}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[#F5D37A]/15 border border-[#F5D37A]/35 text-[#F5D37A] font-mono text-xs font-extrabold">
                  {position.leverage}x
                </span>
                <span className="font-display font-extrabold text-xl sm:text-2xl text-white">
                  {pairLabel}
                </span>
                <span className="text-xs text-[#8D98A9]">
                  · {position.marginMode === 'cross' ? 'Çapraz' : 'İzole'}
                </span>
              </div>

              {/* Hero ROE & PnL */}
              <div className="py-1">
                <div
                  className={`font-mono font-black text-4xl sm:text-6xl leading-none tracking-tight tabular-nums ${
                    isProfit ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                  }`}
                >
                  {formatPct(roePct)}
                </div>
                {showPnlAmount ? (
                  <div className="mt-2 font-mono font-bold text-base sm:text-lg text-white tabular-nums">
                    Anlık K/Z:{' '}
                    <span className={isProfit ? 'text-[#0ECB81]' : 'text-[#F6465D]'}>
                      {pnlFormatted}
                    </span>
                  </div>
                ) : (
                  <div className="mt-2 text-xs text-[#8D98A9]">
                    Tutar gizlendi · Yalnızca getiri oranı (ROE%) gösteriliyor
                  </div>
                )}
              </div>

              {/* Footer Metrics + QR Stamp */}
              <div className="pt-4 border-t border-white/[0.1] flex flex-wrap items-end justify-between gap-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-2.5 text-xs">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-[#848E9C]">
                      Giriş Fiyatı
                    </div>
                    <div className="font-mono font-bold text-sm sm:text-base text-white tabular-nums mt-0.5">
                      {entryFormatted}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-[#848E9C]">
                      Anlık Fiyat
                    </div>
                    <div className="font-mono font-bold text-sm sm:text-base text-[#F5D37A] tabular-nums mt-0.5">
                      {markFormatted}
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <div className="text-[10px] uppercase tracking-wider text-[#848E9C]">
                      Trader / Holding
                    </div>
                    <div className="font-semibold text-xs sm:text-sm text-white truncate mt-0.5">
                      {playerName}
                    </div>
                    <div className="text-[11px] text-[#8D98A9] truncate">{holdingName}</div>
                  </div>
                </div>

                {/* Compact Verification QR */}
                <div className="flex flex-col items-center gap-1 shrink-0">
                  <div className="p-1.5 rounded-lg bg-[#080B11] border border-white/[0.12]">
                    <div className="grid grid-cols-9 gap-[2px] w-14 h-14">
                      {qrCells.map((on, i) => (
                        <div
                          key={i}
                          className={`rounded-[1px] ${on ? 'bg-[#EAECEF]' : 'bg-transparent'}`}
                        />
                      ))}
                    </div>
                  </div>
                  <span className="font-mono text-[9px] text-[#848E9C]">{cardSerial}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Customization Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-[#8D98A9] mr-1">Tema:</span>
              {(
                [
                  { id: 'obsidian', label: 'Obsidyen' },
                  { id: 'gold', label: 'Altın' },
                  { id: 'emerald', label: 'Zümrüt' },
                ] as const
              ).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setThemeVariant(v.id)}
                  className={`h-8 px-3 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    themeVariant === v.id
                      ? 'bg-[#F5D37A] text-[#07090D]'
                      : 'bg-white/[0.05] text-[#C8D0DC] hover:bg-white/[0.1]'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-[#C8D0DC] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showPnlAmount}
                onChange={(e) => setShowPnlAmount(e.target.checked)}
                className="accent-[#F5D37A] w-3.5 h-3.5"
              />
              <span>Net K/Z Tutarını Göster</span>
            </label>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="h-10 px-4 rounded-xl gold-gradient text-[#07090D] font-extrabold text-xs inline-flex items-center justify-center gap-2 cursor-pointer hover:brightness-105 whitespace-nowrap"
            >
              <ImageIcon className="w-4 h-4" />
              <span>PNG Kart İndir</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="h-10 px-4 rounded-xl bg-[#161F30] hover:bg-[#1E2A40] border border-white/[0.1] text-white font-bold text-xs inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4 text-[#F5D37A]" />
              <span>Vektör SVG İndir</span>
            </button>
            <button
              type="button"
              onClick={handleCopySummary}
              className="h-10 px-4 rounded-xl bg-[#161F30] hover:bg-[#1E2A40] border border-white/[0.1] text-white font-bold text-xs inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#0ECB81]" />
                  <span className="text-[#0ECB81]">Kopyalandı!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#0ECB81]" />
                  <span>Özeti Kopyala</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
