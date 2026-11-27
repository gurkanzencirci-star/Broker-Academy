import React, { useMemo, useState } from 'react';
import {
  Award,
  Building2,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Share2,
  TrendingUp,
  X,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { GameEngine } from '../hooks/useGameEngine';
import { formatMoney, formatPct } from '../utils/formatters';

interface PortfolioReportCardModalProps {
  open: boolean;
  engine: GameEngine;
  onClose: () => void;
}

export const PortfolioReportCardModal: React.FC<PortfolioReportCardModalProps> = ({
  open,
  engine,
  onClose,
}) => {
  const { t, privacyMode } = useAppSettings();
  const { state, marketMap, netWorthTry, levelInfo, dailyPassiveIncomeTry } = engine;

  const [hideBalances, setHideBalances] = useState<boolean>(privacyMode);
  const [copied, setCopied] = useState(false);

  const report = useMemo(() => {
    const startVal = state.netWorthHistory[0]?.netWorthTry || 500_000;
    const roiPct = startVal > 0 ? ((netWorthTry - startVal) / startVal) * 100 : 0;

    const closed = state.trades.filter((tr) => tr.realizedPnlTry !== 0);
    const wins = closed.filter((tr) => tr.realizedPnlTry > 0).length;
    const winRate = closed.length > 0 ? Math.round((wins / closed.length) * 100) : 0;

    const holdings = Object.entries(state.holdings)
      .map(([sym, h]) => {
        const m = marketMap[sym];
        const valueTry = (h?.quantity ?? 0) * (m?.priceTry ?? h?.avgCostTry ?? 0);
        const pnlPct =
          h && h.avgCostTry > 0 && m
            ? ((m.priceTry - h.avgCostTry) / h.avgCostTry) * 100
            : 0;
        return { symbol: sym, valueTry, pnlPct };
      })
      .filter((x) => x.valueTry > 10)
      .sort((a, b) => b.valueTry - a.valueTry)
      .slice(0, 3);

    return {
      roiPct,
      winRate,
      totalTrades: state.trades.length,
      holdings,
    };
  }, [state.netWorthHistory, state.trades, state.holdings, marketMap, netWorthTry]);

  if (!open) return null;

  const netWorthLabel = hideBalances
    ? '••••••'
    : formatMoney(netWorthTry, state.currency, state.usdTryRate, true);
  const passiveLabel = hideBalances
    ? '••••••'
    : `+${formatMoney(dailyPassiveIncomeTry, state.currency, state.usdTryRate, true)}/gün`;

  const escapeXml = (s: string) =>
    s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const handleDownloadSvg = () => {
    const topRows =
      report.holdings.length > 0
        ? report.holdings
            .map(
              (h, i) => `
          <rect x="${48 + i * 246}" y="352" width="230" height="66" rx="12" fill="#111827" stroke="#263144" />
          <text x="${64 + i * 246}" y="378" fill="#FCD535" font-size="16" font-weight="800" font-family="monospace">${escapeXml(h.symbol)}</text>
          <text x="${64 + i * 246}" y="402" fill="${h.pnlPct >= 0 ? '#0ECB81' : '#F6465D'}" font-size="14" font-weight="700" font-family="monospace">${escapeXml(formatPct(h.pnlPct))}</text>
        `
            )
            .join('')
        : `<text x="48" y="390" fill="#94A3B8" font-size="14" font-family="sans-serif">Aktif Spot &amp; Vadeli Portföy Hazır</text>`;

    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="820" height="470" viewBox="0 0 820 470">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#070A11" />
      <stop offset="55%" stop-color="#0F172A" />
      <stop offset="100%" stop-color="#111827" />
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#FCD535" />
      <stop offset="100%" stop-color="#F59E0B" />
    </linearGradient>
  </defs>
  <rect width="820" height="470" rx="24" fill="url(#bg)" stroke="#293448" stroke-width="2" />
  <rect x="0" y="0" width="820" height="6" fill="url(#gold)" />
  <text x="48" y="62" fill="#FCD535" font-size="14" font-weight="800" letter-spacing="2" font-family="sans-serif">BROKERACADEMY · KURUMSAL PORTFÖY KARNESİ</text>
  <text x="48" y="98" fill="#FFFFFF" font-size="28" font-weight="800" font-family="sans-serif">${escapeXml(state.playerName)} · ${escapeXml(state.holdingName)}</text>
  <text x="48" y="124" fill="#94A3B8" font-size="14" font-family="sans-serif">Seviye ${levelInfo.level} · ${escapeXml(levelInfo.title)} · Gün ${state.day}</text>

  <rect x="48" y="152" width="350" height="118" rx="16" fill="#0B111E" stroke="#FCD535" stroke-opacity="0.4" />
  <text x="68" y="182" fill="#94A3B8" font-size="13" font-weight="600" font-family="sans-serif">TOPLAM KONSOLİDE SERVET</text>
  <text x="68" y="226" fill="#FFFFFF" font-size="34" font-weight="800" font-family="monospace">${escapeXml(netWorthLabel)}</text>
  <text x="68" y="252" fill="${report.roiPct >= 0 ? '#0ECB81' : '#F6465D'}" font-size="15" font-weight="700" font-family="monospace">ROI: ${escapeXml(formatPct(report.roiPct))}</text>

  <rect x="418" y="152" width="170" height="118" rx="16" fill="#0B111E" stroke="#263144" />
  <text x="438" y="182" fill="#94A3B8" font-size="13" font-weight="600" font-family="sans-serif">KAZANMA ORANI</text>
  <text x="438" y="226" fill="#0ECB81" font-size="32" font-weight="800" font-family="monospace">%${report.winRate}</text>
  <text x="438" y="252" fill="#94A3B8" font-size="13" font-family="sans-serif">${report.totalTrades} İşlem</text>

  <rect x="604" y="152" width="168" height="118" rx="16" fill="#0B111E" stroke="#263144" />
  <text x="624" y="182" fill="#94A3B8" font-size="13" font-weight="600" font-family="sans-serif">GÜNLÜK PASİF</text>
  <text x="624" y="222" fill="#FCD535" font-size="20" font-weight="800" font-family="monospace">${escapeXml(passiveLabel)}</text>
  <text x="624" y="252" fill="#94A3B8" font-size="13" font-family="sans-serif">${state.employees.length} Personel</text>

  <text x="48" y="330" fill="#CBD5E1" font-size="14" font-weight="700" font-family="sans-serif">ÖNE ÇIKAN VARLIKLAR</text>
  ${topRows}
</svg>`;

    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BrokerAcademy-Karne-Gun-${state.day}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopySummary = async () => {
    const lines = [
      `📊 BrokerAcademy Portföy Karnesi — Gün ${state.day}`,
      `👤 ${state.playerName} | 🏢 ${state.holdingName} (Seviye ${levelInfo.level} · ${levelInfo.title})`,
      `💰 Net Servet: ${netWorthLabel} (ROI: ${formatPct(report.roiPct)})`,
      `🎯 Kazanma Oranı: %${report.winRate} (${report.totalTrades} işlem) | Pasif Gelir: ${passiveLabel}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-[#0D111A] border border-white/12 shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/[0.08] bg-[#101622] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl gold-gradient text-[#07090D] flex items-center justify-center">
              <Share2 className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-display font-extrabold text-base sm:text-lg text-white">
                {t('Paylaşılabilir Portföy & P&L Karnesi', 'Shareable Portfolio & P&L Card')}
              </h2>
              <p className="text-xs text-[#9AA5B6]">
                {t('Yüksek çözünürlüklü kartı indir veya arkadaşlarınla paylaş', 'Download high-res card or copy summary')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setHideBalances((v) => !v)}
              className="px-3 py-1.5 rounded-xl bg-[#161E2E] hover:bg-[#1E293D] border border-white/10 text-xs font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer"
            >
              {hideBalances ? <EyeOff className="w-3.5 h-3.5 text-[#FCD535]" /> : <Eye className="w-3.5 h-3.5 text-[#0ECB81]" />}
              <span>{hideBalances ? t('Tutarlar Gizli', 'Hidden') : t('Tutarlar Açık', 'Visible')}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Visual Report Card Preview */}
        <div className="p-5 space-y-4">
          <div className="relative rounded-2xl overflow-hidden border border-[#FCD535]/35 bg-gradient-to-br from-[#080B13] via-[#101829] to-[#0B1220] p-5 sm:p-6 shadow-xl">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#FCD535] via-[#0ECB81] to-[#38BDF8]" />

            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono font-bold tracking-widest text-[#FCD535]">
                  BROKERACADEMY · {t(`GÜN ${state.day} KARNESİ`, `DAY ${state.day} STATEMENT`)}
                </div>
                <h3 className="font-display font-extrabold text-xl sm:text-2xl text-white mt-1">
                  {state.playerName}
                </h3>
                <div className="flex items-center gap-2 text-xs text-slate-300 mt-0.5">
                  <Building2 className="w-3.5 h-3.5 text-[#FCD535]" />
                  <span>{state.holdingName}</span>
                  <span>·</span>
                  <span>
                    {t('Seviye', 'Level')} {levelInfo.level} ({levelInfo.title})
                  </span>
                </div>
              </div>
              <span className="px-3 py-1.5 rounded-xl bg-[#FCD535]/15 border border-[#FCD535]/40 text-xs font-extrabold text-[#FCD535] flex items-center gap-1.5">
                <Award className="w-4 h-4" />
                {report.roiPct >= 0 ? `+${report.roiPct.toFixed(1)}% ROI` : `${report.roiPct.toFixed(1)}% ROI`}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
              <div className="rounded-xl bg-[#090E19]/90 border border-white/10 p-3.5">
                <div className="text-xs text-[#9AA5B6]">{t('Net Servet', 'Net Worth')}</div>
                <div className="font-mono font-extrabold text-2xl text-white tabular-nums mt-1">
                  {netWorthLabel}
                </div>
              </div>
              <div className="rounded-xl bg-[#090E19]/90 border border-white/10 p-3.5">
                <div className="text-xs text-[#9AA5B6]">{t('Kazanma Oranı', 'Win Rate')}</div>
                <div className="font-mono font-extrabold text-2xl text-[#0ECB81] tabular-nums mt-1">
                  %{report.winRate}
                </div>
                <div className="text-[11px] text-slate-400">
                  {report.totalTrades} {t('tamamlanan işlem', 'executed trades')}
                </div>
              </div>
              <div className="rounded-xl bg-[#090E19]/90 border border-white/10 p-3.5">
                <div className="text-xs text-[#9AA5B6]">{t('Günlük Pasif Gelir', 'Daily Passive Yield')}</div>
                <div className="font-mono font-extrabold text-lg text-[#FCD535] tabular-nums mt-1.5">
                  {passiveLabel}
                </div>
              </div>
            </div>

            {report.holdings.length > 0 && (
              <div className="mt-4 pt-4 border-t border-white/[0.08]">
                <div className="text-xs font-bold text-slate-300 mb-2 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-[#0ECB81]" />
                  {t('En Büyük 3 Varlık', 'Top 3 Holdings')}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {report.holdings.map((h) => (
                    <div
                      key={h.symbol}
                      className="rounded-xl bg-[#0A101D] border border-white/[0.07] px-3 py-2 flex items-center justify-between gap-2"
                    >
                      <span className="font-mono font-extrabold text-xs text-white">{h.symbol}</span>
                      <span
                        className={`font-mono font-bold text-xs ${
                          h.pnlPct >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                        }`}
                      >
                        {formatPct(h.pnlPct)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="flex-1 py-3 px-4 rounded-xl gold-gradient text-[#07090D] font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer hover:brightness-105"
            >
              <Download className="w-4 h-4" />
              <span>{t('Yüksek Çözünürlüklü Karne İndir (SVG)', 'Download High-Res Card (SVG)')}</span>
            </button>
            <button
              type="button"
              onClick={handleCopySummary}
              className="py-3 px-4 rounded-xl bg-[#161E2E] hover:bg-[#1F2A40] border border-white/10 text-sm font-bold text-white flex items-center gap-2 cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-[#0ECB81]" /> : <Copy className="w-4 h-4 text-[#FCD535]" />}
              <span>{copied ? t('Kopyalandı!', 'Copied!') : t('Özeti Kopyala', 'Copy Summary')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
