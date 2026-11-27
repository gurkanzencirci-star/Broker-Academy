import React, { useMemo, useState } from 'react';
import { hierarchy, treemap, treemapSquarify } from 'd3';
import {
  ArrowUpRight,
  Layers,
  LayoutGrid,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { GameEngine } from '../hooks/useGameEngine';
import { MarketCategory, NavSection, TradeSubTab } from '../types';
import { formatInstrumentPrice, formatMoney, formatPct } from '../utils/formatters';

interface PortfolioHeatmapCardProps {
  engine: GameEngine;
  onNavigate: (section: NavSection, opts?: { symbol?: string; tradeTab?: TradeSubTab }) => void;
}

interface HeatmapLeafNode {
  id: string;
  symbol: string;
  name: string;
  category: MarketCategory;
  kind: 'SPOT' | 'LONG' | 'SHORT' | 'WATCH';
  leverage?: number;
  marketValueTry: number;
  costBasisTry: number;
  pnlTry: number;
  roiPct: number;
  change24h: number;
  priceTry: number;
}

interface TreeDatum {
  name: string;
  value?: number;
  leaf?: HeatmapLeafNode;
  children?: TreeDatum[];
}

function getHeatColors(pct: number): { bg: string; border: string; text: string; badge: string } {
  if (pct >= 8) {
    return {
      bg: 'linear-gradient(145deg, #065F46 0%, #047857 100%)',
      border: 'rgba(16, 185, 129, 0.55)',
      text: '#ECFDF5',
      badge: '#6EE7B7',
    };
  }
  if (pct >= 2.5) {
    return {
      bg: 'linear-gradient(145deg, #0B4A38 0%, #0E6249 100%)',
      border: 'rgba(14, 203, 129, 0.42)',
      text: '#D1FAE5',
      badge: '#34D399',
    };
  }
  if (pct > 0.15) {
    return {
      bg: 'linear-gradient(145deg, #0D332A 0%, #114436 100%)',
      border: 'rgba(14, 203, 129, 0.28)',
      text: '#D1FAE5',
      badge: '#0ECB81',
    };
  }
  if (pct >= -0.15) {
    return {
      bg: 'linear-gradient(145deg, #171E2B 0%, #1F293B 100%)',
      border: 'rgba(148, 163, 184, 0.25)',
      text: '#E2E8F0',
      badge: '#94A3B8',
    };
  }
  if (pct > -2.5) {
    return {
      bg: 'linear-gradient(145deg, #3B1722 0%, #4E1C2A 100%)',
      border: 'rgba(246, 70, 93, 0.3)',
      text: '#FFE4E6',
      badge: '#FB7185',
    };
  }
  if (pct > -8) {
    return {
      bg: 'linear-gradient(145deg, #5C1625 0%, #7A1C30 100%)',
      border: 'rgba(246, 70, 93, 0.45)',
      text: '#FFE4E6',
      badge: '#FDA4AF',
    };
  }
  return {
    bg: 'linear-gradient(145deg, #7F1D1D 0%, #991B1B 100%)',
    border: 'rgba(248, 113, 113, 0.6)',
    text: '#FEF2F2',
    badge: '#FECACA',
  };
}

export const PortfolioHeatmapCard: React.FC<PortfolioHeatmapCardProps> = ({
  engine,
  onNavigate,
}) => {
  const { state, marketMap, markets, buyBasket } = engine;
  const { t } = useAppSettings();
  const [colorMode, setColorMode] = useState<'roi' | 'change24h'>('roi');
  const [previewWatchlist, setPreviewWatchlist] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const holdingsLeaves = useMemo<HeatmapLeafNode[]>(() => {
    const items: HeatmapLeafNode[] = [];

    for (const h of Object.values(state.holdings)) {
      if (!h || h.quantity <= 0) continue;
      const inst = marketMap[h.symbol];
      if (!inst) continue;
      const marketValueTry = h.quantity * inst.priceTry;
      if (marketValueTry < 1) continue;
      const costBasisTry = Math.max(1, h.totalInvestedTry || h.quantity * h.avgCostTry);
      const pnlTry = marketValueTry - costBasisTry;
      const roiPct = (pnlTry / costBasisTry) * 100;
      items.push({
        id: `spot_${h.symbol}`,
        symbol: h.symbol,
        name: inst.name,
        category: inst.category,
        kind: 'SPOT',
        marketValueTry,
        costBasisTry,
        pnlTry,
        roiPct,
        change24h: inst.change24h,
        priceTry: inst.priceTry,
      });
    }

    for (const pos of state.positions) {
      const inst = marketMap[pos.symbol];
      if (!inst) continue;
      const priceDelta =
        pos.side === 'LONG'
          ? (inst.priceTry - pos.entryPriceTry) / Math.max(1e-9, pos.entryPriceTry)
          : (pos.entryPriceTry - inst.priceTry) / Math.max(1e-9, pos.entryPriceTry);
      const pnlTry = pos.notionalTry * priceDelta;
      const roePct = pos.marginTry > 0 ? (pnlTry / pos.marginTry) * 100 : 0;
      const equityTry = Math.max(100, pos.marginTry + pnlTry);
      items.push({
        id: `pos_${pos.id}`,
        symbol: pos.symbol,
        name: inst.name,
        category: inst.category,
        kind: pos.side,
        leverage: pos.leverage,
        marketValueTry: equityTry,
        costBasisTry: pos.marginTry,
        pnlTry,
        roiPct: roePct,
        change24h: inst.change24h,
        priceTry: inst.priceTry,
      });
    }

    return items.sort((a, b) => b.marketValueTry - a.marketValueTry);
  }, [state.holdings, state.positions, marketMap]);

  const watchlistLeaves = useMemo<HeatmapLeafNode[]>(() => {
    const syms =
      state.watchlist.length >= 4
        ? state.watchlist.slice(0, 10)
        : ['BTC', 'ETH', 'SOL', 'THYAO', 'ASELS', 'NVDA', 'GAUTRY', 'USDTRY'];
    return syms
      .map((s) => marketMap[s])
      .filter((m): m is NonNullable<typeof m> => Boolean(m))
      .map((m) => ({
        id: `watch_${m.symbol}`,
        symbol: m.symbol,
        name: m.name,
        category: m.category,
        kind: 'WATCH' as const,
        marketValueTry: Math.max(10_000, Math.sqrt(Math.max(1, m.volume24h))),
        costBasisTry: m.basePriceTry,
        pnlTry: m.priceTry - m.basePriceTry,
        roiPct: m.change24h,
        change24h: m.change24h,
        priceTry: m.priceTry,
      }));
  }, [state.watchlist, marketMap]);

  const isShowingWatchlist = holdingsLeaves.length === 0 && previewWatchlist;
  const activeLeaves = isShowingWatchlist ? watchlistLeaves : holdingsLeaves;

  const totalValueTry = useMemo(
    () => activeLeaves.reduce((acc, item) => acc + item.marketValueTry, 0),
    [activeLeaves]
  );

  const totalPnlTry = useMemo(
    () => holdingsLeaves.reduce((acc, item) => acc + item.pnlTry, 0),
    [holdingsLeaves]
  );

  // Compute squarified treemap layout in normalized 100x100 percentage coordinates
  const laidOutBoxes = useMemo(() => {
    if (activeLeaves.length === 0) return [];
    const rootData: TreeDatum = {
      name: 'portfolio',
      children: activeLeaves.map((leaf) => ({
        name: leaf.id,
        value: Math.max(1, leaf.marketValueTry),
        leaf,
      })),
    };
    const root = hierarchy<TreeDatum>(rootData)
      .sum((d) => d.value ?? 0)
      .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));

    const layoutRoot = treemap<TreeDatum>()
      .tile(treemapSquarify.ratio(1.35))
      .size([100, 100])
      .paddingInner(1.1)
      .paddingOuter(0.5)(root);

    return layoutRoot.leaves().map((node) => {
      const leaf = node.data.leaf!;
      return {
        leaf,
        x0: node.x0,
        y0: node.y0,
        width: Math.max(0, node.x1 - node.x0),
        height: Math.max(0, node.y1 - node.y0),
        weightPct: totalValueTry > 0 ? (leaf.marketValueTry / totalValueTry) * 100 : 0,
      };
    });
  }, [activeLeaves, totalValueTry]);

  const hoveredBox =
    laidOutBoxes.find((b) => b.leaf.id === hoveredId) ?? laidOutBoxes[0] ?? null;

  const handleSeedStarterPortfolio = () => {
    const budget = Math.min(state.cashTry * 0.4, 40_000);
    if (budget < 4_000) {
      onNavigate('trade', { tradeTab: 'terminal' });
      return;
    }
    const starterAlloc = [
      { symbol: 'BTC', amountTry: budget * 0.35 },
      { symbol: 'THYAO', amountTry: budget * 0.25 },
      { symbol: 'NVDA', amountTry: budget * 0.2 },
      { symbol: 'GAUTRY', amountTry: budget * 0.2 },
    ].filter((a) => Boolean(marketMap[a.symbol] ?? markets.find((m) => m.symbol === a.symbol)));
    if (starterAlloc.length > 0) {
      buyBasket(starterAlloc, t('Başlangıç Portföyü', 'Starter Portfolio'));
      setPreviewWatchlist(false);
    }
  };

  return (
    <div className="rounded-2xl bg-[#0F141E] border border-white/[0.08] overflow-hidden flex flex-col justify-between">
      {/* Header Bar */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-white/[0.07] bg-[#0B0F17] flex flex-wrap items-center justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <LayoutGrid className="w-4 h-4 text-[#F5D37A] shrink-0" />
            <h3 className="font-display font-bold text-sm sm:text-[15px] text-white truncate">
              {t('Portföy Isı Haritası', 'Portfolio Heatmap')}
            </h3>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-[#7D8899] mt-0.5">
            <span>
              {holdingsLeaves.length > 0
                ? t(
                    `${holdingsLeaves.length} aktif varlık · Piyasa değerine göre ölçekli`,
                    `${holdingsLeaves.length} active holdings · Scaled by market value`
                  )
                : isShowingWatchlist
                ? t('İzleme listesi önizlemesi (hacim ölçekli)', 'Watchlist preview (volume scaled)')
                : t('Blok boyutu = Piyasa Değeri · Renk = Performans %', 'Block size = Market Value · Color = Performance %')}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {holdingsLeaves.length > 0 && (
            <div className="inline-flex items-center p-0.5 rounded-lg bg-[#090C12] border border-white/[0.07]">
              <button
                type="button"
                onClick={() => setColorMode('roi')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  colorMode === 'roi'
                    ? 'bg-[#1D2536] text-[#F5D37A]'
                    : 'text-[#848E9C] hover:text-white'
                }`}
              >
                {t('Pozisyon %', 'Position %')}
              </button>
              <button
                type="button"
                onClick={() => setColorMode('change24h')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  colorMode === 'change24h'
                    ? 'bg-[#1D2536] text-[#F5D37A]'
                    : 'text-[#848E9C] hover:text-white'
                }`}
              >
                {t('24s Değişim', '24h Change')}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col gap-3.5">
        {activeLeaves.length === 0 ? (
          <div className="flex-1 min-h-[270px] rounded-xl bg-[#0A0E16] border border-dashed border-white/[0.12] p-6 flex flex-col items-center justify-center text-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#151C2B] border border-[#F5D37A]/30 text-[#F5D37A] flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <div className="space-y-1 max-w-sm">
              <div className="font-display font-bold text-sm text-white">
                {t('Portföy Isı Haritası İçin Varlık Ekleyin', 'Add Holdings to Populate Your Heatmap')}
              </div>
              <p className="text-xs text-[#848E9C] leading-relaxed">
                {t(
                  'Spot varlık veya vadeli pozisyon açtığınızda her enstrüman piyasa değerine göre ölçekli ve kâr/zarar performansına göre renklendirilmiş blok olarak burada belirir.',
                  'Once you buy spot assets or open positions, each holding renders here as a colored block sized by market value and shaded by return.'
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleSeedStarterPortfolio}
                className="px-3.5 py-2 rounded-xl gold-gradient text-[#07090D] font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer hover:brightness-105 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t('Tek Tıkla 4’lü Portföy Kur', 'Quick-Buy 4-Asset Portfolio')}</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewWatchlist(true)}
                className="px-3.5 py-2 rounded-xl bg-[#161D2B] hover:bg-[#1D2638] border border-white/[0.1] text-xs font-semibold text-[#C8D0DC] hover:text-white cursor-pointer transition-colors"
              >
                {t('İzleme Listesini Önizle', 'Preview Watchlist')}
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Live Hover Telemetry Bar (Fixed Height, Zero Jitter) */}
            {hoveredBox && (
              <div className="rounded-xl bg-[#0A0E16] border border-white/[0.07] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono font-extrabold text-white">
                    {hoveredBox.leaf.symbol}
                  </span>
                  <span className="text-[#7D8899] truncate">{hoveredBox.leaf.name}</span>
                  <span className="text-white/20" aria-hidden="true">·</span>
                  <span className="font-mono text-[11px] text-[#F5D37A] font-semibold">
                    {hoveredBox.leaf.kind === 'SPOT'
                      ? 'SPOT'
                      : hoveredBox.leaf.kind === 'WATCH'
                      ? t('İZLEME', 'WATCH')
                      : `${hoveredBox.leaf.kind} ${hoveredBox.leaf.leverage ?? 1}x`}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums text-[11px]">
                  {!isShowingWatchlist && (
                    <>
                      <span className="text-[#C8D0DC]">
                        {t('Değer', 'Value')}:{' '}
                        <strong className="text-white">
                          {formatMoney(
                            hoveredBox.leaf.marketValueTry,
                            state.currency,
                            state.usdTryRate,
                            true
                          )}
                        </strong>
                      </span>
                      <span className="text-[#9AA5B6]">
                        {t('Ağırlık', 'Weight')}:{' '}
                        <strong className="text-[#F5D37A]">
                          %{hoveredBox.weightPct.toFixed(1)}
                        </strong>
                      </span>
                    </>
                  )}
                  <span className="text-[#9AA5B6]">
                    {t('Fiyat', 'Price')}:{' '}
                    <strong className="text-white">
                      {formatInstrumentPrice(
                        hoveredBox.leaf.priceTry,
                        marketMap[hoveredBox.leaf.symbol] ?? {
                          symbol: hoveredBox.leaf.symbol,
                          category: hoveredBox.leaf.category,
                        },
                        state.currency,
                        state.usdTryRate
                      )}
                    </strong>
                  </span>
                  <span
                    className={`font-bold inline-flex items-center gap-0.5 ${
                      (colorMode === 'roi' ? hoveredBox.leaf.roiPct : hoveredBox.leaf.change24h) >= 0
                        ? 'text-[#0ECB81]'
                        : 'text-[#F6465D]'
                    }`}
                  >
                    {(colorMode === 'roi' ? hoveredBox.leaf.roiPct : hoveredBox.leaf.change24h) >=
                    0 ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingDown className="w-3 h-3" />
                    )}
                    {formatPct(
                      colorMode === 'roi' ? hoveredBox.leaf.roiPct : hoveredBox.leaf.change24h
                    )}
                  </span>
                </div>
              </div>
            )}

            {/* D3 Squarified Treemap Canvas */}
            <div className="relative w-full h-[270px] sm:h-[290px] rounded-xl bg-[#070B12] border border-white/[0.06] overflow-hidden select-none">
              {laidOutBoxes.map((box) => {
                const perfPct =
                  colorMode === 'roi' && !isShowingWatchlist
                    ? box.leaf.roiPct
                    : box.leaf.change24h;
                const palette = getHeatColors(perfPct);
                const isHovered = hoveredBox?.leaf.id === box.leaf.id;
                const isLarge = box.width >= 24 && box.height >= 28;
                const isMedium = box.width >= 15 && box.height >= 18;
                const isPositive = perfPct >= 0;

                return (
                  <button
                    key={box.leaf.id}
                    type="button"
                    onMouseEnter={() => setHoveredId(box.leaf.id)}
                    onFocus={() => setHoveredId(box.leaf.id)}
                    onClick={() =>
                      onNavigate('trade', { symbol: box.leaf.symbol, tradeTab: 'terminal' })
                    }
                    style={{
                      left: `${box.x0}%`,
                      top: `${box.y0}%`,
                      width: `${box.width}%`,
                      height: `${box.height}%`,
                      background: palette.bg,
                      borderColor: isHovered ? '#F5D37A' : palette.border,
                    }}
                    className="absolute rounded-lg border p-2 text-left flex flex-col justify-between overflow-hidden transition-[border-color,filter] duration-150 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D37A] cursor-pointer"
                    title={`${box.leaf.symbol} (${box.leaf.name}) · ${formatPct(perfPct)}`}
                  >
                    <div className="flex items-start justify-between gap-1 min-w-0 w-full">
                      <div className="min-w-0">
                        <div
                          className={`font-mono font-extrabold tracking-tight truncate leading-none ${
                            isLarge ? 'text-sm sm:text-base' : isMedium ? 'text-xs' : 'text-[10px]'
                          }`}
                          style={{ color: palette.text }}
                        >
                          {box.leaf.symbol}
                        </div>
                        {isLarge && (
                          <div className="text-[10px] text-white/75 truncate mt-1">
                            {box.leaf.kind === 'SPOT'
                              ? 'SPOT'
                              : box.leaf.kind === 'WATCH'
                              ? box.leaf.name
                              : `${box.leaf.kind} ${box.leaf.leverage}x`}
                          </div>
                        )}
                      </div>
                      {isLarge && (
                        <span className="font-mono text-[10px] font-bold text-white/80 tabular-nums shrink-0">
                          %{box.weightPct.toFixed(0)}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 w-full">
                      <div
                        className={`font-mono font-extrabold tabular-nums inline-flex items-center gap-0.5 leading-none ${
                          isLarge ? 'text-xs sm:text-sm' : 'text-[10px]'
                        }`}
                        style={{ color: palette.badge }}
                      >
                        {isMedium &&
                          (isPositive ? (
                            <TrendingUp className="w-3 h-3 shrink-0" />
                          ) : (
                            <TrendingDown className="w-3 h-3 shrink-0" />
                          ))}
                        <span>{formatPct(perfPct)}</span>
                      </div>
                      {isLarge && !isShowingWatchlist && (
                        <div className="font-mono text-[11px] font-semibold text-white/85 tabular-nums truncate mt-0.5">
                          {formatMoney(
                            box.leaf.marketValueTry,
                            state.currency,
                            state.usdTryRate,
                            true
                          )}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Color Scale Legend & Net Return Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#848E9C] pt-0.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] tabular-nums">
                <span className="text-[#F6465D] font-bold">-8%</span>
                <span className="w-4 h-2 rounded-sm bg-[#991B1B]" />
                <span className="w-4 h-2 rounded-sm bg-[#4E1C2A]" />
                <span className="w-4 h-2 rounded-sm bg-[#1F293B]" />
                <span className="w-4 h-2 rounded-sm bg-[#0E6249]" />
                <span className="w-4 h-2 rounded-sm bg-[#047857]" />
                <span className="text-[#0ECB81] font-bold">+8%</span>
              </div>

              {isShowingWatchlist ? (
                <button
                  type="button"
                  onClick={handleSeedStarterPortfolio}
                  className="text-xs font-bold text-[#F5D37A] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>{t('Gerçek Portföy Oluştur', 'Build Real Portfolio')}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <div className="font-mono tabular-nums flex items-center gap-2">
                  <span>{t('Açık K/Z', 'Total P&L')}:</span>
                  <strong className={totalPnlTry >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'}>
                    {totalPnlTry >= 0 ? '+' : ''}
                    {formatMoney(totalPnlTry, state.currency, state.usdTryRate, true)}
                  </strong>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
