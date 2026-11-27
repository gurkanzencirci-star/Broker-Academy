import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Briefcase,
  Calculator,
  CalendarClock,
  CandlestickChart,
  Copy,
  Cpu,
  FlaskConical,
  GraduationCap,
  Grid2x2,
  Landmark,
  Layers,
  PieChart,
  Radar,
  Rocket,
  Search,
  ShieldCheck,
  Trophy,
  X,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { ACADEMY_MODULES } from '../data/academy';
import { GLOSSARY_TERMS } from '../data/glossary';
import { GameEngine } from '../hooks/useGameEngine';
import { HoldingSubTab, NavSection, TradeSubTab } from '../types';
import { formatInstrumentPrice, formatPct } from '../utils/formatters';
import { AcademySubTab } from './AcademyHubView';
import { AssetIcon } from './AssetIcon';
import { GameSubTab } from './GameArenaView';

interface CommandPaletteModalProps {
  open: boolean;
  engine: GameEngine;
  onClose: () => void;
  onNavigate: (
    section: NavSection,
    opts?: {
      symbol?: string;
      tradeTab?: TradeSubTab;
      holdingTab?: HoldingSubTab;
      academyTab?: AcademySubTab;
      gameTab?: GameSubTab;
    }
  ) => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  open,
  engine,
  onClose,
  onNavigate,
}) => {
  const { state, markets } = engine;
  const { t } = useAppSettings();
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const q = query.trim().toLowerCase();

  useEffect(() => {
    setActiveIdx(0);
  }, [q]);

  const matchedMarkets = useMemo(() => {
    if (!q) return markets.slice(0, 6);
    return markets
      .filter(
        (m) =>
          m.symbol.toLowerCase().includes(q) ||
          m.name.toLowerCase().includes(q) ||
          m.sector.toLowerCase().includes(q)
      )
      .slice(0, 7);
  }, [markets, q]);

  const matchedGlossary = useMemo(() => {
    if (!q) return [];
    return GLOSSARY_TERMS.filter(
      (g) =>
        g.term.toLowerCase().includes(q) ||
        (g.english?.toLowerCase().includes(q) ?? false) ||
        g.definition.toLowerCase().includes(q)
    ).slice(0, 4);
  }, [q]);

  const matchedLessons = useMemo(() => {
    if (!q) return [];
    return ACADEMY_MODULES.filter(
      (m) => m.title.toLowerCase().includes(q) || m.subtitle.toLowerCase().includes(q)
    ).slice(0, 3);
  }, [q]);

  const quickActions = useMemo(
    () => [
      {
        label: t(
          'Aracı Kurum Genel Merkezi (Genel Müdür, Ekip, Listeleme & Delist)',
          'Brokerage Command HQ (GM, Directors, Listing & Delist Committee)'
        ),
        icon: Landmark,
        run: () => onNavigate('brokerage'),
      },
      {
        label: t(
          'Pro İşlem Terminali & TradingView Tüm Borsalar (125x)',
          'Pro Futures & Spot Terminal (125x Live)'
        ),
        icon: CandlestickChart,
        run: () => onNavigate('trade', { tradeTab: 'terminal' }),
      },
      {
        label: t(
          'Opsiyon & Varant Masası (Canlı Call / Put · Black-Scholes Greeks)',
          'Options & Warrants Desk (Live Call / Put · Black-Scholes Greeks)'
        ),
        icon: Layers,
        run: () => onNavigate('trade', { tradeTab: 'options' }),
      },
      {
        label: t(
          'Quant & Türev Analiz Masası (Korelasyon, Pivot, Stres Testi)',
          'Quant & Derivatives Suite (Correlation, Pivots, Stress Test)'
        ),
        icon: Cpu,
        run: () => onNavigate('trade', { tradeTab: 'quant' }),
      },
      {
        label: t(
          'Grid Botu, Oto-DCA, Halka Arz Takvimi & 0% Dönüştür',
          'Grid Bots, Auto-DCA, IPO Launchpad & 0% Convert'
        ),
        icon: Bot,
        run: () => onNavigate('trade', { tradeTab: 'bots' }),
      },
      {
        label: t(
          'Şirketi Halka Arza Hazırla & BIST Gong Töreni (IPO)',
          'Prepare Holding IPO & BIST Gong Ceremony'
        ),
        icon: Rocket,
        run: () => onNavigate('holding', { holdingTab: 'ipo' }),
      },
      {
        label: t(
          'Otomatik İK Merkezi (Otomatik İşe Alım, Kovma, Değişim & Prim)',
          'Autonomous HR Center (Auto-Hire, Auto-Fire, Auto-Replace & Bonus)'
        ),
        icon: ShieldCheck,
        run: () => onNavigate('holding', { holdingTab: 'operations' }),
      },
      {
        label: t(
          'Canlı Broker Ligi & Sezon Liderlik Tablosu',
          'Competitive Broker League & Live Leaderboard'
        ),
        icon: Trophy,
        run: () => onNavigate('game', { gameTab: 'league' }),
      },
      {
        label: t(
          'Gelişmiş Portföy & Hedge-Fund Metrikleri (Sharpe / Sortino)',
          'Advanced Portfolio & Hedge-Fund Metrics (Sharpe / Sortino)'
        ),
        icon: PieChart,
        run: () => onNavigate('trade', { tradeTab: 'portfolio' }),
      },
      {
        label: t(
          'Çoklu Grafik Düzeni (2’li / 4’lü Canlı Ekran)',
          'Multi-Chart Grid (2x / 4x Live View)'
        ),
        icon: Grid2x2,
        run: () => onNavigate('trade', { tradeTab: 'multichart' }),
      },
      {
        label: t(
          'Canlı Piyasa Tarayıcı & RSI/Trend Radarı',
          'Live Market Scanner & Technical Radar'
        ),
        icon: Radar,
        run: () => onNavigate('trade', { tradeTab: 'scanner' }),
      },
      {
        label: t(
          'Strateji Backtest Laboratuvarı (EMA / RSI / MACD)',
          'Strategy Backtest Lab (EMA / RSI / MACD)'
        ),
        icon: FlaskConical,
        run: () => onNavigate('trade', { tradeTab: 'backtest' }),
      },
      {
        label: t(
          'Banka Kredisi Çek & Vadeli Staking Kasaları',
          'Corporate Loans & Fixed-Yield Staking Vaults'
        ),
        icon: Landmark,
        run: () => onNavigate('holding', { holdingTab: 'banking' }),
      },
      {
        label: t('Copy Trade & Canlı Analist Masası', 'Copy Trade & Live Leaders'),
        icon: Copy,
        run: () => onNavigate('trade', { tradeTab: 'copytrade' }),
      },
      {
        label: t('125x Risk ve Likidasyon Hesaplayıcı', '125x Risk & Liquidation Calculator'),
        icon: Calculator,
        run: () => onNavigate('trade', { tradeTab: 'calculator' }),
      },
      {
        label: t(
          'Holding Yönetim Paneli, Departmanlar & Bilanço',
          'Holding Overview, Departments & Balance Sheet'
        ),
        icon: Briefcase,
        run: () => onNavigate('holding', { holdingTab: 'overview' }),
      },
      {
        label: t(
          'Makro Ekonomik Takvim (TCMB, FED, TÜFE)',
          'Macro Economic Calendar (CBRT, FED, CPI)'
        ),
        icon: CalendarClock,
        run: () => onNavigate('academy', { academyTab: 'calendar' }),
      },
      {
        label: t('Broker Akademi (120 Ders & Sertifikalar)', 'Broker Academy (120 Lessons)'),
        icon: GraduationCap,
        run: () => onNavigate('academy', { academyTab: 'learn' }),
      },
    ],
    [onNavigate, t]
  );

  const filteredActions = useMemo(() => {
    if (!q) return quickActions;
    return quickActions.filter((a) => a.label.toLowerCase().includes(q));
  }, [quickActions, q]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start justify-center p-4 pt-14 sm:pt-20"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#181A20] border border-[#2B3139] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[78vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Bar */}
        <div className="px-4 py-3.5 border-b border-[#2B3139] bg-[#0B0E11] flex items-center gap-3">
          <Search className="w-5 h-5 text-[#FCD535] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (matchedMarkets.length === 0) return;
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIdx((prev) => (prev + 1) % matchedMarkets.length);
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIdx((prev) => (prev - 1 + matchedMarkets.length) % matchedMarkets.length);
              } else if (e.key === 'Enter') {
                e.preventDefault();
                const chosen = matchedMarkets[activeIdx] || matchedMarkets[0];
                if (chosen) {
                  onNavigate('trade', { symbol: chosen.symbol, tradeTab: 'terminal' });
                  onClose();
                }
              }
            }}
            placeholder={`${markets.length}+ parite, TradingView, Portföy Riski, 120 ders veya terim ara (ör. BTC, THYAO, XAUUSD, Likidasyon)...`}
            className="flex-1 bg-transparent text-sm text-white placeholder-[#848E9C] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg bg-[#181A20] border border-[#2B3139] text-[#848E9C] hover:text-white flex items-center justify-center cursor-pointer"
            aria-label="Kapat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
          {/* Matched Markets */}
          {matchedMarkets.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold tracking-wider text-[#848E9C] px-2 flex items-center justify-between">
                <span>CANLI PARİTELER ({matchedMarkets.length})</span>
                <span className="font-mono text-[10px] text-[#FCD535]/80">↑↓ Seç · Enter Aç</span>
              </div>
              {matchedMarkets.map((m, idx) => {
                const up = m.change24h >= 0;
                const isSelected = idx === activeIdx;
                return (
                  <button
                    type="button"
                    key={m.symbol}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => {
                      onNavigate('trade', { symbol: m.symbol, tradeTab: 'terminal' });
                      onClose();
                    }}
                    className={`w-full px-3 py-2.5 rounded-xl bg-[#0B0E11] border flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#FCD535] bg-[#1E2329]/70'
                        : 'border-[#2B3139] hover:border-[#FCD535]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <AssetIcon symbol={m.symbol} category={m.category} size="sm" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white flex items-center gap-1.5">
                          <span>{m.symbol}</span>
                          <span className="text-[10px] font-mono text-[#848E9C]">
                            {m.maxLeverage}x
                          </span>
                        </div>
                        <div className="text-[11px] text-[#848E9C] truncate">{m.name}</div>
                      </div>
                    </div>
                    <div className="text-right font-mono tabular-nums shrink-0">
                      <div className="text-xs font-bold text-white">
                        {formatInstrumentPrice(m.priceTry, m, state.currency, state.usdTryRate)}
                      </div>
                      <div
                        className={`text-[11px] font-bold ${
                          up ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                        }`}
                      >
                        {formatPct(m.change24h)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Quick Actions */}
          {filteredActions.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold tracking-wider text-[#848E9C] px-2">
                HIZLI GEÇİŞLER
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {filteredActions.map((act) => {
                  const Icon = act.icon;
                  return (
                    <button
                      key={act.label}
                      onClick={() => {
                        act.run();
                        onClose();
                      }}
                      className="px-3 py-2.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] hover:border-[#FCD535] flex items-center justify-between gap-2 text-left text-xs font-semibold text-[#EAECEF] hover:text-[#FCD535] cursor-pointer transition-colors"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <Icon className="w-4 h-4 text-[#FCD535] shrink-0" />
                        <span className="truncate">{act.label}</span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Glossary Matches */}
          {matchedGlossary.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold tracking-wider text-[#848E9C] px-2">
                FİNANS SÖZLÜĞÜ
              </div>
              {matchedGlossary.map((g) => (
                <div
                  key={g.id}
                  className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#FCD535] flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" />
                      {g.term}
                    </span>
                    <span className="text-[10px] text-[#848E9C]">{g.category}</span>
                  </div>
                  <p className="text-xs text-[#B7BDC6] leading-relaxed">{g.definition}</p>
                </div>
              ))}
            </div>
          )}

          {/* Academy Lesson Matches */}
          {matchedLessons.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold tracking-wider text-[#848E9C] px-2">
                AKADEMİ DERSLERİ
              </div>
              {matchedLessons.map((les) => (
                <button
                  key={les.id}
                  onClick={() => {
                    onNavigate('academy', { academyTab: 'learn' });
                    onClose();
                  }}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] hover:border-[#FCD535] flex items-center justify-between gap-2 text-left cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">{les.title}</div>
                    <div className="text-[11px] text-[#848E9C] truncate">{les.subtitle}</div>
                  </div>
                  <span className="text-[10px] font-mono text-[#0ECB81] shrink-0">
                    {les.level}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="px-4 py-2 border-t border-[#2B3139] bg-[#0B0E11] flex items-center justify-between text-[10px] text-[#848E9C]">
          <span>İpucu: Herhangi bir ekranda Ctrl + K ile anında arama açabilirsin</span>
          <span className="font-mono text-[#FCD535]">ESC Kapat</span>
        </div>
      </div>
    </div>
  );
};
