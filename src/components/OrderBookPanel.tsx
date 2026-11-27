import React, { useMemo, useState } from 'react';
import { CurrencyDisplay, MarketInstrument } from '../types';
import { formatMoney, formatPrice, getEffectiveInstrumentCurrency } from '../utils/formatters';
import { useAppSettings } from '../contexts/AppSettingsContext';

interface OrderBookPanelProps {
  instrument: MarketInstrument;
  currency: CurrencyDisplay;
  usdTryRate: number;
  onSelectPrice: (priceTry: number) => void;
}

export const OrderBookPanel: React.FC<OrderBookPanelProps> = ({
  instrument,
  currency: rawCurrency,
  usdTryRate,
  onSelectPrice,
}) => {
  const currency = getEffectiveInstrumentCurrency(instrument, rawCurrency);
  const { t, lang } = useAppSettings();
  const [tab, setTab] = useState<'book' | 'depth' | 'trades'>('book');
  const [hoverDepth, setHoverDepth] = useState<{
    side: 'bid' | 'ask';
    price: number;
    cumQty: number;
    cumNotional: number;
  } | null>(null);

  const {
    asks,
    bids,
    spreadPct,
    bidPressurePct,
    recentTrades,
    depthBids,
    depthAsks,
    maxCumQty,
    totalBidNotional,
    totalAskNotional,
  } = useMemo(() => {
    const p = instrument.priceTry;
    const step = Math.max(p * 0.00045, p * instrument.volatility * 0.025);
    const seedBase = Math.round(p * 100) % 997;

    const genSize = (i: number, salt: number) => {
      const pseudo = Math.abs(Math.sin((seedBase + i * 31 + salt) * 0.73));
      const baseNotional = instrument.volume24h * 0.00018 * (0.25 + pseudo * 1.9);
      return baseNotional / Math.max(0.0001, p);
    };

    const askRows = Array.from({ length: 8 }, (_, idx) => {
      const level = 8 - idx;
      const price = p + step * level;
      const qty = genSize(level, 17);
      return { price, qty, total: price * qty };
    });

    const bidRows = Array.from({ length: 8 }, (_, idx) => {
      const level = idx + 1;
      const price = Math.max(0.000001, p - step * level);
      const qty = genSize(level, 53);
      return { price, qty, total: price * qty };
    });

    const maxQty = Math.max(
      ...askRows.map((a) => a.qty),
      ...bidRows.map((b) => b.qty),
      0.0001
    );

    // Cumulative depth curves (12 levels per side for crisp stepped market depth)
    let cumBidQty = 0;
    let cumBidNotional = 0;
    const dBids = Array.from({ length: 12 }, (_, idx) => {
      const level = idx + 1;
      const price = Math.max(0.000001, p - step * level * 0.9);
      const qty = genSize(level, 53) * (1 + idx * 0.14);
      cumBidQty += qty;
      cumBidNotional += qty * price;
      return { price, qty, cumQty: cumBidQty, cumNotional: cumBidNotional };
    });

    let cumAskQty = 0;
    let cumAskNotional = 0;
    const dAsks = Array.from({ length: 12 }, (_, idx) => {
      const level = idx + 1;
      const price = p + step * level * 0.9;
      const qty = genSize(level, 17) * (1 + idx * 0.14);
      cumAskQty += qty;
      cumAskNotional += qty * price;
      return { price, qty, cumQty: cumAskQty, cumNotional: cumAskNotional };
    });

    const bestAsk = askRows[askRows.length - 1]?.price ?? p;
    const bestBid = bidRows[0]?.price ?? p;
    const spPct = p > 0 ? ((bestAsk - bestBid) / p) * 100 : 0.05;

    const now = Date.now();
    const locale = lang === 'en' ? 'en-US' : 'tr-TR';
    const trades = Array.from({ length: 16 }, (_, idx) => {
      const isBuy = (seedBase + idx * 19) % 3 !== 0;
      const delta = ((idx % 4) - 1.5) * step * 0.4;
      const tp = Math.max(0.000001, p + delta);
      const qty = genSize(idx + 1, 91) * 0.65;
      return {
        id: `${idx}_${seedBase}`,
        price: tp,
        qty,
        isBuy,
        time: new Date(now - idx * 3200).toLocaleTimeString(locale, {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
      };
    });

    const totalBidVol = bidRows.reduce((s, r) => s + r.qty, 0);
    const totalAskVol = askRows.reduce((s, r) => s + r.qty, 0);
    const bidPressurePct = Math.round(
      (totalBidVol / Math.max(0.0001, totalBidVol + totalAskVol)) * 100
    );

    return {
      asks: askRows.map((r) => ({ ...r, depthPct: Math.min(100, (r.qty / maxQty) * 100) })),
      bids: bidRows.map((r) => ({ ...r, depthPct: Math.min(100, (r.qty / maxQty) * 100) })),
      spreadPct: spPct,
      bidPressurePct,
      recentTrades: trades,
      depthBids: dBids,
      depthAsks: dAsks,
      maxCumQty: Math.max(cumBidQty, cumAskQty, 0.0001),
      totalBidNotional: cumBidNotional,
      totalAskNotional: cumAskNotional,
    };
  }, [instrument.priceTry, instrument.volatility, instrument.volume24h, lang]);

  const fmtQty = (q: number) => {
    if (q >= 1000) return `${(q / 1000).toFixed(1)}K`;
    if (q >= 10) return q.toFixed(1);
    if (q >= 1) return q.toFixed(2);
    return q.toFixed(4);
  };

  // Build SVG path strings for cumulative depth chart
  const depthSvg = useMemo(() => {
    const W = 280;
    const H = 190;
    const padB = 18;
    const chartH = H - padB - 10;
    const midX = W / 2;

    // Bids go from left (furthest bid) to center (best bid)
    const bidsReversed = [...depthBids].reverse();
    const bidPts = bidsReversed.map((b, idx) => {
      const x = (idx / Math.max(1, bidsReversed.length - 1)) * (midX - 6);
      const y = 10 + chartH * (1 - b.cumQty / maxCumQty);
      return { x, y, item: b };
    });

    // Asks go from center (best ask) to right (furthest ask)
    const askPts = depthAsks.map((a, idx) => {
      const x = midX + 6 + (idx / Math.max(1, depthAsks.length - 1)) * (W - midX - 6);
      const y = 10 + chartH * (1 - a.cumQty / maxCumQty);
      return { x, y, item: a };
    });

    const buildStepLine = (pts: { x: number; y: number }[]) => {
      if (pts.length === 0) return '';
      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        d += ` L ${pts[i].x.toFixed(1)} ${pts[i - 1].y.toFixed(1)} L ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}`;
      }
      return d;
    };

    const baseY = (H - padB).toFixed(1);
    const bidLine = buildStepLine(bidPts);
    const bidArea =
      bidPts.length > 0
        ? `${bidLine} L ${bidPts[bidPts.length - 1].x.toFixed(1)} ${baseY} L ${bidPts[0].x.toFixed(1)} ${baseY} Z`
        : '';

    const askLine = buildStepLine(askPts);
    const askArea =
      askPts.length > 0
        ? `${askLine} L ${askPts[askPts.length - 1].x.toFixed(1)} ${baseY} L ${askPts[0].x.toFixed(1)} ${baseY} Z`
        : '';

    return { W, H, midX, baseY: Number(baseY), bidPts, askPts, bidLine, bidArea, askLine, askArea };
  }, [depthBids, depthAsks, maxCumQty]);

  return (
    <div className="bg-[#0C111B] border border-white/[0.08] rounded-2xl flex flex-col overflow-hidden h-full shadow-[0_12px_32px_rgba(0,0,0,0.35)]">
      {/* Header Tabs */}
      <div className="px-3 pt-2.5 pb-2 bg-[#080C14] border-b border-white/[0.07] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => setTab('book')}
            className={`pb-1 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'book'
                ? 'border-[#FCD535] text-white'
                : 'border-transparent text-[#8D98A9] hover:text-white'
            }`}
          >
            {t('Emir Defteri', 'Order Book')}
          </button>
          <button
            type="button"
            onClick={() => setTab('depth')}
            className={`pb-1 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'depth'
                ? 'border-[#FCD535] text-white'
                : 'border-transparent text-[#8D98A9] hover:text-white'
            }`}
          >
            {t('Derinlik', 'Depth')}
          </button>
          <button
            type="button"
            onClick={() => setTab('trades')}
            className={`pb-1 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'trades'
                ? 'border-[#FCD535] text-white'
                : 'border-transparent text-[#8D98A9] hover:text-white'
            }`}
          >
            {t('İşlemler', 'Trades')}
          </button>
        </div>
        <span className="text-[10px] font-mono text-[#7D8899] tabular-nums shrink-0">
          {t('Makas', 'Spread')} %{spreadPct.toFixed(3)}
        </span>
      </div>

      {tab === 'book' ? (
        <div className="flex-1 flex flex-col justify-between p-2 text-[11px] font-mono tabular-nums">
          <div className="flex items-center justify-between text-[10px] text-[#848E9C] px-1.5 pb-1">
            <span>
              {t('Fiyat', 'Price')} ({currency === 'USD' ? '$' : '₺'})
            </span>
            <span>
              {t('Miktar', 'Size')} ({instrument.symbol})
            </span>
          </div>

          {/* Asks (Sellers) */}
          <div className="space-y-0.5">
            {asks.map((row, idx) => (
              <button
                type="button"
                key={`ask_${idx}`}
                onClick={() => onSelectPrice(row.price)}
                title={t('Limit fiyat olarak seç', 'Select as limit price')}
                className="relative w-full flex items-center justify-between px-1.5 py-0.5 rounded hover:bg-[#2B3139]/70 transition-colors cursor-pointer overflow-hidden"
              >
                <span
                  className="absolute right-0 top-0 bottom-0 bg-[#F6465D]/14 pointer-events-none"
                  style={{ width: `${row.depthPct}%` }}
                />
                <span className="relative z-10 text-[#F6465D] font-medium">
                  {formatPrice(row.price, currency, usdTryRate)}
                </span>
                <span className="relative z-10 text-[#EAECEF]">{fmtQty(row.qty)}</span>
              </button>
            ))}
          </div>

          {/* Spread / Last Mark Price */}
          <div className="my-1.5 py-1.5 px-2.5 rounded-xl bg-[#080C14] border border-white/[0.08] flex items-center justify-between">
            <span
              className={`text-sm font-extrabold ${
                instrument.change24h >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
              }`}
            >
              {formatPrice(instrument.priceTry, currency, usdTryRate)}
            </span>
            <span className="text-[10px] text-[#7D8899]">
              {t('Tıkla → Limit', 'Click → Limit')}
            </span>
          </div>

          {/* Bids (Buyers) */}
          <div className="space-y-0.5">
            {bids.map((row, idx) => (
              <button
                type="button"
                key={`bid_${idx}`}
                onClick={() => onSelectPrice(row.price)}
                title={t('Limit fiyat olarak seç', 'Select as limit price')}
                className="relative w-full flex items-center justify-between px-1.5 py-0.5 rounded hover:bg-[#2B3139]/70 transition-colors cursor-pointer overflow-hidden"
              >
                <span
                  className="absolute right-0 top-0 bottom-0 bg-[#0ECB81]/14 pointer-events-none"
                  style={{ width: `${row.depthPct}%` }}
                />
                <span className="relative z-10 text-[#0ECB81] font-medium">
                  {formatPrice(row.price, currency, usdTryRate)}
                </span>
                <span className="relative z-10 text-[#EAECEF]">{fmtQty(row.qty)}</span>
              </button>
            ))}
          </div>

          {/* Institutional Bid / Ask Liquidity Pressure Bar */}
          <div className="mt-2 pt-2 border-t border-white/[0.07] space-y-1">
            <div className="flex items-center justify-between text-[10px] font-bold">
              <span className="text-[#0ECB81]">
                {t('Alıcı', 'Bid')} %{bidPressurePct}
              </span>
              <span className="text-[#F6465D]">
                {t('Satıcı', 'Ask')} %{100 - bidPressurePct}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full overflow-hidden flex bg-white/[0.06]">
              <div
                className="h-full bg-[#0ECB81] transition-all duration-300"
                style={{ width: `${bidPressurePct}%` }}
              />
              <div
                className="h-full bg-[#F6465D] transition-all duration-300"
                style={{ width: `${100 - bidPressurePct}%` }}
              />
            </div>
          </div>
        </div>
      ) : tab === 'depth' ? (
        <div className="flex-1 flex flex-col justify-between p-2.5 text-[11px] font-mono tabular-nums">
          <div className="flex items-center justify-between text-[10px] mb-1">
            <div>
              <span className="text-[#848E9C]">{t('Alış Duvarı:', 'Bid Wall:')} </span>
              <span className="text-[#0ECB81] font-bold">
                {formatMoney(totalBidNotional, currency, usdTryRate, true)}
              </span>
            </div>
            <div>
              <span className="text-[#848E9C]">{t('Satış Duvarı:', 'Ask Wall:')} </span>
              <span className="text-[#F6465D] font-bold">
                {formatMoney(totalAskNotional, currency, usdTryRate, true)}
              </span>
            </div>
          </div>

          {/* Interactive Cumulative Depth SVG */}
          <div className="relative rounded-xl bg-[#080C14] border border-white/[0.07] p-1.5">
            <svg
              viewBox={`0 0 ${depthSvg.W} ${depthSvg.H}`}
              className="w-full h-[195px] select-none"
              onMouseLeave={() => setHoverDepth(null)}
            >
              {/* Horizontal reference gridlines */}
              {[0.25, 0.5, 0.75].map((ratio) => {
                const y = 10 + (depthSvg.baseY - 10) * ratio;
                return (
                  <line
                    key={ratio}
                    x1={0}
                    x2={depthSvg.W}
                    y1={y}
                    y2={y}
                    stroke="#2B3139"
                    strokeDasharray="2 3"
                    strokeWidth={0.8}
                  />
                );
              })}

              {/* Mid-Price vertical axis */}
              <line
                x1={depthSvg.midX}
                x2={depthSvg.midX}
                y1={8}
                y2={depthSvg.baseY}
                stroke="#FCD535"
                strokeDasharray="3 3"
                strokeWidth={1}
                opacity={0.7}
              />

              {/* Bid Area & Line */}
              <path d={depthSvg.bidArea} fill="rgba(14,203,129,0.2)" />
              <path d={depthSvg.bidLine} fill="none" stroke="#0ECB81" strokeWidth={1.8} />

              {/* Ask Area & Line */}
              <path d={depthSvg.askArea} fill="rgba(246,70,93,0.2)" />
              <path d={depthSvg.askLine} fill="none" stroke="#F6465D" strokeWidth={1.8} />

              {/* Interactive Hover Nodes */}
              {depthSvg.bidPts.map((pt, idx) => (
                <circle
                  key={`bp_${idx}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={4}
                  fill="transparent"
                  className="cursor-pointer hover:fill-[#0ECB81]"
                  onMouseEnter={() =>
                    setHoverDepth({
                      side: 'bid',
                      price: pt.item.price,
                      cumQty: pt.item.cumQty,
                      cumNotional: pt.item.cumNotional,
                    })
                  }
                  onClick={() => onSelectPrice(pt.item.price)}
                />
              ))}
              {depthSvg.askPts.map((pt, idx) => (
                <circle
                  key={`ap_${idx}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={4}
                  fill="transparent"
                  className="cursor-pointer hover:fill-[#F6465D]"
                  onMouseEnter={() =>
                    setHoverDepth({
                      side: 'ask',
                      price: pt.item.price,
                      cumQty: pt.item.cumQty,
                      cumNotional: pt.item.cumNotional,
                    })
                  }
                  onClick={() => onSelectPrice(pt.item.price)}
                />
              ))}

              {/* X-axis price bounds */}
              <text x={4} y={depthSvg.H - 4} fill="#848E9C" fontSize="8">
                {formatPrice(depthBids[depthBids.length - 1]?.price ?? instrument.priceTry, currency, usdTryRate)}
              </text>
              <text x={depthSvg.midX} y={depthSvg.H - 4} textAnchor="middle" fill="#FCD535" fontSize="8" fontWeight="bold">
                {formatPrice(instrument.priceTry, currency, usdTryRate)}
              </text>
              <text x={depthSvg.W - 4} y={depthSvg.H - 4} textAnchor="end" fill="#848E9C" fontSize="8">
                {formatPrice(depthAsks[depthAsks.length - 1]?.price ?? instrument.priceTry, currency, usdTryRate)}
              </text>
            </svg>
          </div>

          {/* Hover Inspection / Order-Flow Imbalance Summary */}
          <div className="mt-2 p-2 rounded-xl bg-[#080C14] border border-white/[0.07] space-y-1 text-[10px]">
            {hoverDepth ? (
              <>
                <div className="flex items-center justify-between">
                  <span className={hoverDepth.side === 'bid' ? 'text-[#0ECB81] font-bold' : 'text-[#F6465D] font-bold'}>
                    {hoverDepth.side === 'bid'
                      ? t('Kümülatif Alış Kademesi', 'Cumulative Bid Level')
                      : t('Kümülatif Satış Kademesi', 'Cumulative Ask Level')}
                  </span>
                  <span className="text-[#EAECEF] font-bold">
                    {formatPrice(hoverDepth.price, currency, usdTryRate)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#848E9C]">
                  <span>{t('Toplam Miktar:', 'Cum. Size:')} {fmtQty(hoverDepth.cumQty)}</span>
                  <span className="text-[#FCD535] font-semibold">
                    {formatMoney(hoverDepth.cumNotional, currency, usdTryRate, true)}
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-[#848E9C]">{t('Emir Akışı Dengesi', 'Order-Flow Imbalance')}</span>
                  <span className={bidPressurePct >= 50 ? 'text-[#0ECB81] font-bold' : 'text-[#F6465D] font-bold'}>
                    {bidPressurePct >= 55
                      ? t('Alıcı Baskın', 'Bid Dominant')
                      : bidPressurePct <= 45
                        ? t('Satıcı Baskın', 'Ask Dominant')
                        : t('Dengeli Likidite', 'Balanced Liquidity')}
                  </span>
                </div>
                <div className="text-[#848E9C]">
                  {t('Kademe üzerine gel veya tıkla → Limit fiyat', 'Hover or click curve node → Limit price')}
                </div>
              </>
            )}
          </div>

          {/* Bid / Ask Pressure */}
          <div className="mt-2 pt-2 border-t border-[#2B3139] space-y-1">
            <div className="flex items-center justify-between text-[10px] font-bold">
              <span className="text-[#0ECB81]">{t('Alıcı', 'Bid')} %{bidPressurePct}</span>
              <span className="text-[#F6465D]">{t('Satıcı', 'Ask')} %{100 - bidPressurePct}</span>
            </div>
            <div className="h-1.5 w-full rounded-full overflow-hidden flex bg-[#2B3139]">
              <div className="h-full bg-[#0ECB81]" style={{ width: `${bidPressurePct}%` }} />
              <div className="h-full bg-[#F6465D]" style={{ width: `${100 - bidPressurePct}%` }} />
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 p-2 text-[11px] font-mono tabular-nums overflow-y-auto max-h-[370px]">
          <div className="flex items-center justify-between text-[10px] text-[#848E9C] px-1.5 pb-1">
            <span>{t('Fiyat', 'Price')}</span>
            <span>{t('Miktar', 'Size')}</span>
            <span>{t('Saat', 'Time')}</span>
          </div>
          <div className="space-y-0.5">
            {recentTrades.map((tr) => (
              <button
                type="button"
                key={tr.id}
                onClick={() => onSelectPrice(tr.price)}
                className="w-full flex items-center justify-between px-1.5 py-0.5 rounded hover:bg-[#2B3139]/60 cursor-pointer"
              >
                <span className={tr.isBuy ? 'text-[#0ECB81]' : 'text-[#F6465D]'}>
                  {formatPrice(tr.price, currency, usdTryRate)}
                </span>
                <span className="text-[#EAECEF]">{fmtQty(tr.qty)}</span>
                <span className="text-[#848E9C]">{tr.time}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
