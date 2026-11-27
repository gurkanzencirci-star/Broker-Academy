import React, { useMemo, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { ArrowUpRight, PieChart as PieIcon } from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { GameEngine } from '../hooks/useGameEngine';
import { NavSection, TradeSubTab } from '../types';
import { formatMoney } from '../utils/formatters';

interface AssetAllocationPieCardProps {
  engine: GameEngine;
  onNavigate: (section: NavSection, opts?: { symbol?: string; tradeTab?: TradeSubTab }) => void;
}

interface AllocationSlice {
  id: string;
  name: string;
  valueTry: number;
  color: string;
  symbol?: string;
  hint?: string;
}

const SYMBOL_PALETTE = [
  '#F5D37A',
  '#0ECB81',
  '#38BDF8',
  '#A78BFA',
  '#FB923C',
  '#F472B6',
  '#2DD4BF',
  '#60A5FA',
  '#94A3B8',
];

export const AssetAllocationPieCard: React.FC<AssetAllocationPieCardProps> = ({
  engine,
  onNavigate,
}) => {
  const { state, marketMap, empireValueTry, leveragedMetrics, netWorthTry } = engine;
  const { t } = useAppSettings();

  const [viewMode, setViewMode] = useState<'macro' | 'holdings'>('macro');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const macroSlices = useMemo<AllocationSlice[]>(() => {
    let cryptoTry = 0;
    let bistTry = 0;
    let globalTry = 0;
    let commodityTry = 0;

    for (const h of Object.values(state.holdings)) {
      if (!h || h.quantity <= 0) continue;
      const inst = marketMap[h.symbol];
      if (!inst) continue;
      const val = h.quantity * inst.priceTry;
      if (inst.category === 'crypto') cryptoTry += val;
      else if (inst.category === 'bist') bistTry += val;
      else if (inst.category === 'global') globalTry += val;
      else commodityTry += val;
    }

    const futuresEquityTry = Math.max(
      0,
      leveragedMetrics.totalMargin + leveragedMetrics.totalUnrealizedPnl
    );
    const vaultTry = state.vaultDeposits.reduce(
      (sum, v) => sum + v.principalTry + v.accruedYieldTry,
      0
    );
    const holdingNetTry = Math.max(0, empireValueTry - vaultTry);

    const raw: AllocationSlice[] = [
      {
        id: 'cash',
        name: t('Likit Nakit Kasa', 'Liquid Cash'),
        valueTry: Math.max(0, state.cashTry),
        color: '#F5D37A',
        hint: t('Anında işleme hazır bakiye', 'Immediately deployable balance'),
      },
      {
        id: 'crypto',
        name: t('Kripto Varlıklar', 'Crypto Assets'),
        valueTry: cryptoTry,
        color: '#38BDF8',
        hint: t('Spot BTC, ETH ve altcoinler', 'Spot BTC, ETH & altcoins'),
      },
      {
        id: 'bist',
        name: t('BIST 100 Hisseleri', 'BIST 100 Equities'),
        valueTry: bistTry,
        color: '#0ECB81',
        hint: t('Borsa İstanbul yerel TL paylar', 'Borsa Istanbul TRY shares'),
      },
      {
        id: 'global',
        name: t('ABD & Küresel Hisse', 'US & Global Stocks'),
        valueTry: globalTry,
        color: '#A78BFA',
        hint: t('Nasdaq / NYSE hisseleri', 'Nasdaq / NYSE equities'),
      },
      {
        id: 'commodity',
        name: t('Altın, Döviz & Fon', 'Gold, FX & Funds'),
        valueTry: commodityTry,
        color: '#FB923C',
        hint: t('Emtia ve döviz korunması', 'Commodities & FX hedges'),
      },
      {
        id: 'futures',
        name: t('Vadeli Marjin', 'Futures Equity'),
        valueTry: futuresEquityTry,
        color: '#F472B6',
        hint: t('Açık kaldıraçlı teminat & uPNL', 'Active margin & uPNL'),
      },
      {
        id: 'vault',
        name: t('Banka Kasaları', 'Bank Vaults'),
        valueTry: vaultTry,
        color: '#2DD4BF',
        hint: t('Faiz getirili mevduat kasaları', 'Yield-bearing vault deposits'),
      },
      {
        id: 'holding',
        name: t('Holding & Şirketler', 'Holding & Ventures'),
        valueTry: holdingNetTry,
        color: '#60A5FA',
        hint: t('Şirketler, ofis, girişim & ZncFinance', 'Companies, office & ZncFinance'),
      },
    ];

    return raw.filter((s) => s.valueTry >= 1).sort((a, b) => b.valueTry - a.valueTry);
  }, [state.cashTry, state.holdings, state.vaultDeposits, marketMap, leveragedMetrics, empireValueTry, t]);

  const holdingSlices = useMemo<AllocationSlice[]>(() => {
    const bySymbol = new Map<string, number>();

    for (const h of Object.values(state.holdings)) {
      if (!h || h.quantity <= 0) continue;
      const inst = marketMap[h.symbol];
      if (!inst) continue;
      const val = h.quantity * inst.priceTry;
      bySymbol.set(h.symbol, (bySymbol.get(h.symbol) ?? 0) + val);
    }

    for (const pos of state.positions) {
      const inst = marketMap[pos.symbol];
      const cur = inst ? inst.priceTry : pos.entryPriceTry;
      const delta =
        pos.side === 'LONG'
          ? (cur - pos.entryPriceTry) / Math.max(1e-9, pos.entryPriceTry)
          : (pos.entryPriceTry - cur) / Math.max(1e-9, pos.entryPriceTry);
      const eq = Math.max(0, pos.marginTry + pos.notionalTry * delta);
      if (eq > 0) {
        bySymbol.set(pos.symbol, (bySymbol.get(pos.symbol) ?? 0) + eq);
      }
    }

    const sorted = Array.from(bySymbol.entries())
      .map(([symbol, valueTry]) => ({
        symbol,
        name: marketMap[symbol]?.name ?? symbol,
        valueTry,
      }))
      .filter((x) => x.valueTry >= 1)
      .sort((a, b) => b.valueTry - a.valueTry);

    const top = sorted.slice(0, 7);
    const rest = sorted.slice(7);
    const out: AllocationSlice[] = top.map((item, idx) => ({
      id: `sym_${item.symbol}`,
      symbol: item.symbol,
      name: `${item.symbol} · ${item.name}`,
      valueTry: item.valueTry,
      color: SYMBOL_PALETTE[idx % SYMBOL_PALETTE.length],
    }));

    if (rest.length > 0) {
      out.push({
        id: 'sym_other',
        name: t(`Diğer (${rest.length} varlık)`, `Other (${rest.length} assets)`),
        valueTry: rest.reduce((s, x) => s + x.valueTry, 0),
        color: '#64748B',
      });
    }

    return out;
  }, [state.holdings, state.positions, marketMap, t]);

  const activeSlices = viewMode === 'holdings' && holdingSlices.length > 0 ? holdingSlices : macroSlices;
  const totalSliceValue = useMemo(
    () => Math.max(1, activeSlices.reduce((sum, s) => sum + s.valueTry, 0)),
    [activeSlices]
  );

  const focusedSlice =
    activeIndex !== null && activeSlices[activeIndex] ? activeSlices[activeIndex] : null;

  return (
    <div className="rounded-2xl bg-[#0F141E] border border-white/[0.08] overflow-hidden flex flex-col justify-between">
      {/* Header */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-white/[0.07] bg-[#0B0F17] flex flex-wrap items-center justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <PieIcon className="w-4 h-4 text-[#F5D37A] shrink-0" />
            <h3 className="font-display font-bold text-sm sm:text-[15px] text-white truncate">
              {t('Varlık Dağılımı', 'Asset Allocation')}
            </h3>
          </div>
          <div className="text-[11px] text-[#7D8899] mt-0.5">
            {t(
              'İnteraktif pasta grafiği · Dilimlere dokunarak inceleyin',
              'Interactive pie chart · Hover or click any slice'
            )}
          </div>
        </div>

        <div className="inline-flex items-center p-0.5 rounded-lg bg-[#090C12] border border-white/[0.07] shrink-0">
          <button
            type="button"
            onClick={() => {
              setViewMode('macro');
              setActiveIndex(null);
            }}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'macro'
                ? 'bg-[#1D2536] text-[#F5D37A]'
                : 'text-[#848E9C] hover:text-white'
            }`}
          >
            {t('Genel Servet', 'Total Wealth')}
          </button>
          <button
            type="button"
            onClick={() => {
              setViewMode('holdings');
              setActiveIndex(null);
            }}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'holdings'
                ? 'bg-[#1D2536] text-[#F5D37A]'
                : 'text-[#848E9C] hover:text-white'
            }`}
          >
            {t('Portföy Payları', 'By Symbol')}
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        {viewMode === 'holdings' && holdingSlices.length === 0 ? (
          <div className="flex-1 min-h-[270px] rounded-xl bg-[#0A0E16] border border-dashed border-white/[0.12] p-6 flex flex-col items-center justify-center text-center gap-3">
            <p className="text-xs text-[#9AA5B6] max-w-xs leading-relaxed">
              {t(
                'Henüz spot veya vadeli açık enstrümanınız yok. Genel Servet görünümünde nakit ve holding dağılımınızı görebilir veya terminalden ilk işleminizi açabilirsiniz.',
                'You have no spot or futures holdings yet. View your Total Wealth breakdown or place your first trade in the terminal.'
              )}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setViewMode('macro')}
                className="px-3 py-1.5 rounded-lg bg-[#1C2434] text-[#F5D37A] text-xs font-semibold cursor-pointer"
              >
                {t('Genel Serveti Göster', 'Show Total Wealth')}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('trade', { tradeTab: 'terminal' })}
                className="px-3 py-1.5 rounded-lg gold-gradient text-[#07090D] text-xs font-extrabold cursor-pointer"
              >
                {t('Terminale Git', 'Open Terminal')}
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center flex-1">
            {/* Recharts Interactive Donut Pie */}
            <div className="md:col-span-6 relative h-[230px] sm:h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={activeSlices}
                    dataKey="valueTry"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius="58%"
                    outerRadius="86%"
                    paddingAngle={2}
                    stroke="#0F141E"
                    strokeWidth={2}
                    onMouseEnter={(_, idx) => setActiveIndex(idx)}
                    onMouseLeave={() => setActiveIndex(null)}
                    onClick={(_data, idx) => {
                      const entry = activeSlices[idx];
                      if (entry?.symbol) {
                        onNavigate('trade', { symbol: entry.symbol, tradeTab: 'terminal' });
                      }
                    }}
                    isAnimationActive={false}
                  >
                    {activeSlices.map((slice, idx) => (
                      <Cell
                        key={slice.id}
                        fill={slice.color}
                        fillOpacity={activeIndex === null || activeIndex === idx ? 1 : 0.38}
                        style={{
                          cursor: slice.symbol ? 'pointer' : 'default',
                          transition: 'fill-opacity 160ms ease',
                        }}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || !payload.length) return null;
                      const item = payload[0].payload as AllocationSlice;
                      const pct = (item.valueTry / totalSliceValue) * 100;
                      return (
                        <div className="rounded-xl bg-[#090D16]/95 border border-white/15 px-3 py-2 shadow-xl backdrop-blur-md">
                          <div className="flex items-center gap-2 text-xs font-bold text-white">
                            <span
                              className="w-2.5 h-2.5 rounded-sm shrink-0"
                              style={{ backgroundColor: item.color }}
                            />
                            <span>{item.name}</span>
                          </div>
                          <div className="font-mono text-xs font-extrabold text-[#F5D37A] tabular-nums mt-1">
                            {formatMoney(item.valueTry, state.currency, state.usdTryRate, true)}{' '}
                            <span className="text-[#9AA5B6] font-semibold">
                              (%{pct.toFixed(1)})
                            </span>
                          </div>
                          {item.hint && (
                            <div className="text-[10px] text-[#7D8899] mt-0.5">{item.hint}</div>
                          )}
                        </div>
                      );
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              {/* Center Dynamic Readout */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6">
                <span className="text-[10px] font-medium text-[#7D8899] truncate max-w-[130px]">
                  {focusedSlice
                    ? focusedSlice.symbol || focusedSlice.name
                    : viewMode === 'holdings'
                    ? t('Portföy Toplamı', 'Holdings Total')
                    : t('Toplam Varlık', 'Total Assets')}
                </span>
                <span className="font-mono font-extrabold text-sm sm:text-base text-white tabular-nums mt-0.5 truncate max-w-[140px]">
                  {formatMoney(
                    focusedSlice ? focusedSlice.valueTry : totalSliceValue,
                    state.currency,
                    state.usdTryRate,
                    true
                  )}
                </span>
                <span className="font-mono text-[11px] font-bold text-[#F5D37A] tabular-nums mt-0.5">
                  {focusedSlice
                    ? `%${((focusedSlice.valueTry / totalSliceValue) * 100).toFixed(1)}`
                    : `${activeSlices.length} ${t('Kalem', 'Slices')}`}
                </span>
              </div>
            </div>

            {/* Interactive Tabular Breakdown Legend */}
            <div className="md:col-span-6 space-y-1.5 max-h-[250px] overflow-y-auto pr-0.5">
              {activeSlices.map((slice, idx) => {
                const pct = (slice.valueTry / totalSliceValue) * 100;
                const isFocused = activeIndex === idx;
                return (
                  <button
                    key={slice.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onMouseLeave={() => setActiveIndex(null)}
                    onClick={() => {
                      if (slice.symbol) {
                        onNavigate('trade', { symbol: slice.symbol, tradeTab: 'terminal' });
                      } else if (slice.id === 'holding' || slice.id === 'vault') {
                        onNavigate('holding');
                      } else if (slice.id !== 'cash') {
                        onNavigate('trade', { tradeTab: 'portfolio' });
                      }
                    }}
                    className={`w-full rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-left border transition-colors cursor-pointer ${
                      isFocused
                        ? 'bg-[#172032] border-[#F5D37A]/45'
                        : 'bg-[#0A0E16] border-white/[0.06] hover:border-white/[0.15]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: slice.color }}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate">
                          {slice.name}
                        </div>
                        <div className="h-1 w-20 rounded-full bg-white/[0.07] overflow-hidden mt-1">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.max(4, Math.min(100, pct))}%`,
                              backgroundColor: slice.color,
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="text-right font-mono tabular-nums shrink-0">
                      <div className="text-xs font-bold text-white">
                        {formatMoney(slice.valueTry, state.currency, state.usdTryRate, true)}
                      </div>
                      <div className="text-[10px] font-semibold" style={{ color: slice.color }}>
                        %{pct.toFixed(1)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer Summary Row */}
        <div className="pt-2.5 border-t border-white/[0.07] flex items-center justify-between gap-2 text-[11px]">
          <span className="text-[#7D8899] font-mono tabular-nums">
            {t('Net Servet', 'Net Worth')}:{' '}
            <strong className="text-white">
              {formatMoney(netWorthTry, state.currency, state.usdTryRate, true)}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => onNavigate('trade', { tradeTab: 'portfolio' })}
            className="font-semibold text-[#F5D37A] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>{t('Detaylı Portföy Raporu', 'Full Portfolio Report')}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
