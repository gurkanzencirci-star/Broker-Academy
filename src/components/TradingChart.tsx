import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Crosshair,
  Layers,
  Minus,
  PenLine,
  Plus,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { CandleData, CurrencyDisplay } from '../types';
import {
  computeBollingerBands,
  computeEMA,
  computeIchimoku,
  computeMACD,
  computeRSI,
  computeSMA,
  computeStochRSI,
  computeSuperTrend,
  computeSupportResistanceZones,
  computeTradeZoneAnalysis,
  computeVWAP,
  detectChartSignals,
  formatPrice,
} from '../utils/formatters';

interface TradingChartProps {
  symbol: string;
  candles: CandleData[];
  currency: CurrencyDisplay;
  usdTryRate: number;
  avgCostTry?: number;
  liquidationPriceTry?: number;
  takeProfitTry?: number;
  stopLossTry?: number;
  height?: number;
  onApplyAutoLevels?: (levels: {
    side: 'LONG' | 'SHORT';
    slTry: number;
    tpTry: number;
  }) => void;
}

export const TradingChart: React.FC<TradingChartProps> = ({
  symbol,
  candles,
  currency,
  usdTryRate,
  avgCostTry,
  liquidationPriceTry,
  takeProfitTry,
  stopLossTry,
  height = 390,
  onApplyAutoLevels,
}) => {
  const { isDark, t } = useAppSettings();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [chartType, setChartType] = useState<'candle' | 'area'>('candle');
  const [showEma, setShowEma] = useState(true);
  const [showSma, setShowSma] = useState(false);
  const [showVwap, setShowVwap] = useState(true);
  const [showBB, setShowBB] = useState(false);
  const [showSuperTrend, setShowSuperTrend] = useState(true);
  const [showIchimoku, setShowIchimoku] = useState(false);
  const [showSRZones, setShowSRZones] = useState(true);
  const [showBuySellZones, setShowBuySellZones] = useState(true);
  const [showSlTpZones, setShowSlTpZones] = useState(true);
  const [showSignals, setShowSignals] = useState(true);
  const [showVol, setShowVol] = useState(true);
  const [showRsi, setShowRsi] = useState(true);
  const [showMacd, setShowMacd] = useState(false);
  const [showStochRsi, setShowStochRsi] = useState(false);

  const [visibleCount, setVisibleCount] = useState<number>(68);
  const [hoverPos, setHoverPos] = useState<{ idx: number; y: number } | null>(null);
  const [width, setWidth] = useState(720);

  // Manual Horizontal S/R drawing tool
  const [drawMode, setDrawMode] = useState(false);
  const [drawnLevels, setDrawnLevels] = useState<number[]>([]);
  const priceBoundsRef = useRef<{ minP: number; maxP: number; padTop: number; plotH: number }>({
    minP: 0,
    maxP: 1,
    padTop: 18,
    plotH: 200,
  });

  const isLightTheme = !isDark;

  useEffect(() => {
    setDrawnLevels([]);
  }, [symbol]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 120) {
          setWidth(Math.floor(entry.contentRect.width));
        }
      }
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const displayedCandles = useMemo(
    () => (candles.length > visibleCount ? candles.slice(-visibleCount) : candles),
    [candles, visibleCount]
  );

  const ema9Full = useMemo(() => computeEMA(candles, 9), [candles]);
  const ema21Full = useMemo(() => computeEMA(candles, 21), [candles]);
  const sma50Full = useMemo(() => computeSMA(candles, 50), [candles]);
  const vwapFull = useMemo(() => computeVWAP(candles), [candles]);
  const bbFull = useMemo(() => computeBollingerBands(candles, 20, 2), [candles]);
  const stFull = useMemo(() => computeSuperTrend(candles, 10, 3), [candles]);
  const ichiFull = useMemo(() => computeIchimoku(candles), [candles]);
  const rsiFull = useMemo(() => computeRSI(candles, 14), [candles]);
  const macdFull = useMemo(() => computeMACD(candles, 12, 26, 9), [candles]);
  const stochFull = useMemo(() => computeStochRSI(candles, 14, 3, 3), [candles]);

  const srZones = useMemo(() => computeSupportResistanceZones(candles), [candles]);
  const zoneAnalysis = useMemo(() => computeTradeZoneAnalysis(candles), [candles]);

  const offset = Math.max(0, candles.length - displayedCandles.length);
  const ema9 = useMemo(() => ema9Full.slice(offset), [ema9Full, offset]);
  const ema21 = useMemo(() => ema21Full.slice(offset), [ema21Full, offset]);
  const sma50 = useMemo(() => sma50Full.slice(offset), [sma50Full, offset]);
  const vwap = useMemo(() => vwapFull.slice(offset), [vwapFull, offset]);
  const bb = useMemo(
    () => ({
      upper: bbFull.upper.slice(offset),
      middle: bbFull.middle.slice(offset),
      lower: bbFull.lower.slice(offset),
    }),
    [bbFull, offset]
  );
  const st = useMemo(
    () => ({
      values: stFull.values.slice(offset),
      trend: stFull.trend.slice(offset),
    }),
    [stFull, offset]
  );
  const ichi = useMemo(
    () => ({
      tenkan: ichiFull.tenkan.slice(offset),
      kijun: ichiFull.kijun.slice(offset),
      spanA: ichiFull.spanA.slice(offset),
      spanB: ichiFull.spanB.slice(offset),
    }),
    [ichiFull, offset]
  );
  const rsi = useMemo(() => rsiFull.slice(offset), [rsiFull, offset]);
  const macd = useMemo(
    () => ({
      macd: macdFull.macd.slice(offset),
      signal: macdFull.signal.slice(offset),
      histogram: macdFull.histogram.slice(offset),
    }),
    [macdFull, offset]
  );
  const stoch = useMemo(
    () => ({
      k: stochFull.k.slice(offset),
      d: stochFull.d.slice(offset),
    }),
    [stochFull, offset]
  );

  const signals = useMemo(
    () => detectChartSignals(displayedCandles, ema9, ema21, rsi),
    [displayedCandles, ema9, ema21, rsi]
  );

  const techSummary = useMemo(() => {
    if (!zoneAnalysis) {
      return {
        label: t('NÖTR', 'NEUTRAL'),
        color: 'text-[#FCD535] bg-[#FCD535]/12 border-[#FCD535]/35',
      };
    }
    if (zoneAnalysis.direction === 'LONG' && zoneAnalysis.confidence >= 76) {
      return {
        label: t('GÜÇLÜ AL', 'STRONG BUY'),
        color: 'text-[#0ECB81] bg-[#0ECB81]/15 border-[#0ECB81]/45',
      };
    }
    if (zoneAnalysis.direction === 'LONG') {
      return {
        label: t('AL', 'BUY'),
        color: 'text-[#0ECB81] bg-[#0ECB81]/10 border-[#0ECB81]/30',
      };
    }
    if (zoneAnalysis.direction === 'SHORT' && zoneAnalysis.confidence >= 76) {
      return {
        label: t('GÜÇLÜ SAT', 'STRONG SELL'),
        color: 'text-[#F6465D] bg-[#F6465D]/15 border-[#F6465D]/45',
      };
    }
    if (zoneAnalysis.direction === 'SHORT') {
      return {
        label: t('SAT', 'SELL'),
        color: 'text-[#F6465D] bg-[#F6465D]/10 border-[#F6465D]/30',
      };
    }
    return {
      label: t('NÖTR', 'NEUTRAL'),
      color: 'text-[#FCD535] bg-[#FCD535]/12 border-[#FCD535]/35',
    };
  }, [zoneAnalysis, t]);

  const hoveredCandle =
    hoverPos !== null && displayedCandles[hoverPos.idx]
      ? displayedCandles[hoverPos.idx]
      : displayedCandles[displayedCandles.length - 1];
  const hoveredRsi = hoverPos !== null ? rsi[hoverPos.idx] : rsi[rsi.length - 1];

  useEffect(() => {
    const canvas = canvasRef.current;
    const activeCandles = displayedCandles;
    if (!canvas || activeCandles.length === 0) return;

    const dpr = window.devicePixelRatio || 1;
    const rsiBlockH = showRsi ? 80 : 0;
    const macdBlockH = showMacd ? 82 : 0;
    const stochBlockH = showStochRsi ? 78 : 0;
    const totalH = height + rsiBlockH + macdBlockH + stochBlockH;

    canvas.width = width * dpr;
    canvas.height = totalH * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${totalH}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    const palette = isLightTheme
      ? {
          bg: '#FFFFFF',
          grid: 'rgba(203, 213, 225, 0.72)',
          axisSep: '#E2E8F0',
          axisText: '#475569',
          up: '#059669',
          down: '#DC2626',
          areaEnd: 'rgba(255, 255, 255, 0.0)',
          levelPillBg: '#FFFFFF',
          crosshairLine: 'rgba(180, 83, 9, 0.5)',
          crosshairPillBg: '#0F172A',
          crosshairPillText: '#FCD535',
          timePillBg: '#1E293B',
          timePillText: '#FFFFFF',
          livePillText: '#FFFFFF',
          subBorder: '#E2E8F0',
          ema9: '#D97706',
          ema21: '#7C3AED',
        }
      : {
          bg: '#0B0E11',
          grid: 'rgba(43, 49, 57, 0.55)',
          axisSep: '#1E2329',
          axisText: '#848E9C',
          up: '#0ECB81',
          down: '#F6465D',
          areaEnd: 'rgba(11, 14, 17, 0.0)',
          levelPillBg: '#181A20',
          crosshairLine: 'rgba(252, 213, 53, 0.42)',
          crosshairPillBg: '#2B3139',
          crosshairPillText: '#FCD535',
          timePillBg: '#2B3139',
          timePillText: '#EAECEF',
          livePillText: '#0B0E11',
          subBorder: '#2B3139',
          ema9: '#FCD535',
          ema21: '#A78BFA',
        };

    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, width, totalH);

    const padLeft = 10;
    const padRight = 92;
    const padTop = 24;
    const mainBottom = height - 26;
    const plotW = Math.max(40, width - padLeft - padRight);
    const plotH = Math.max(60, mainBottom - padTop);

    let minP = Infinity;
    let maxP = -Infinity;
    let maxVol = 0;

    for (let i = 0; i < activeCandles.length; i++) {
      const c = activeCandles[i];
      if (c.low < minP) minP = c.low;
      if (c.high > maxP) maxP = c.high;
      if (c.volume > maxVol) maxVol = c.volume;
      if (showBB) {
        const u = bb.upper[i];
        const l = bb.lower[i];
        if (u && u > maxP) maxP = u;
        if (l && l < minP) minP = l;
      }
      if (showSuperTrend) {
        const sv = st.values[i];
        if (sv && sv > maxP) maxP = sv;
        if (sv && sv < minP) minP = sv;
      }
    }

    if (showSlTpZones && zoneAnalysis) {
      minP = Math.min(minP, zoneAnalysis.stopLossZone.low, zoneAnalysis.buyZone.low);
      maxP = Math.max(maxP, zoneAnalysis.stopLossZone.high, zoneAnalysis.sellZone.high, zoneAnalysis.takeProfit1);
    }

    if (avgCostTry && avgCostTry > minP * 0.75 && avgCostTry < maxP * 1.25) {
      minP = Math.min(minP, avgCostTry);
      maxP = Math.max(maxP, avgCostTry);
    }

    const range = Math.max(maxP - minP, maxP * 0.002);
    minP -= range * 0.09;
    maxP += range * 0.09;

    priceBoundsRef.current = { minP, maxP, padTop, plotH };

    const yForPrice = (price: number) =>
      padTop + ((maxP - price) / (maxP - minP)) * plotH;

    const stepX = plotW / Math.max(1, activeCandles.length);
    const xForIdx = (i: number) => padLeft + (i + 0.5) * stepX;

    // Grid & Right Price Scale
    ctx.strokeStyle = palette.grid;
    ctx.lineWidth = 1;
    ctx.font = '10.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = palette.axisText;
    ctx.textAlign = 'left';

    const gridRows = 5;
    for (let g = 0; g <= gridRows; g++) {
      const ratio = g / gridRows;
      const y = padTop + ratio * plotH;
      const pVal = maxP - ratio * (maxP - minP);
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(width - padRight, y);
      ctx.stroke();

      ctx.fillText(formatPrice(pVal, currency, usdTryRate), width - padRight + 6, y + 3.5);
    }

    ctx.strokeStyle = palette.axisSep;
    ctx.beginPath();
    ctx.moveTo(width - padRight, 0);
    ctx.lineTo(width - padRight, totalH);
    ctx.stroke();

    // Helper to draw shaded horizontal zone bands cleanly
    const drawHorizontalBand = (
      lowP: number,
      highP: number,
      fillRgba: string,
      borderColor: string,
      badgeText: string,
      alignRight = false
    ) => {
      if (highP < minP || lowP > maxP) return;
      const yTop = Math.max(padTop, yForPrice(highP));
      const yBot = Math.min(mainBottom, yForPrice(lowP));
      const bandH = Math.max(6, yBot - yTop);

      ctx.save();
      ctx.fillStyle = fillRgba;
      ctx.fillRect(padLeft, yTop, plotW, bandH);

      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(padLeft, yTop);
      ctx.lineTo(width - padRight, yTop);
      ctx.moveTo(padLeft, yBot);
      ctx.lineTo(width - padRight, yBot);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '700 9.5px "IBM Plex Sans", sans-serif';
      const tw = ctx.measureText(badgeText).width + 10;
      const bx = alignRight ? width - padRight - tw - 6 : padLeft + 6;
      const by = Math.max(padTop + 2, Math.min(mainBottom - 16, yTop + bandH / 2 - 7.5));

      ctx.fillStyle = palette.levelPillBg;
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(bx, by, tw, 15, 3);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = borderColor;
      ctx.fillText(badgeText, bx + 5, by + 10.5);
      ctx.restore();
    };

    // 1) Auto Support & Resistance Zones
    if (showSRZones) {
      srZones.resistances.forEach((z, idx) => {
        drawHorizontalBand(
          z.low,
          z.high,
          isLightTheme ? 'rgba(220, 38, 38, 0.08)' : 'rgba(246, 70, 93, 0.12)',
          palette.down,
          `${t('DİRENÇ', 'RES')} R${idx + 1} · ${formatPrice(z.mid, currency, usdTryRate)}`,
          true
        );
      });
      srZones.supports.forEach((z, idx) => {
        drawHorizontalBand(
          z.low,
          z.high,
          isLightTheme ? 'rgba(5, 150, 105, 0.08)' : 'rgba(14, 203, 129, 0.12)',
          palette.up,
          `${t('DESTEK', 'SUP')} S${idx + 1} · ${formatPrice(z.mid, currency, usdTryRate)}`,
          true
        );
      });
    }

    // 2) Drawn Buy (Demand) & Sell (Supply) Zones
    if (showBuySellZones && zoneAnalysis) {
      drawHorizontalBand(
        zoneAnalysis.buyZone.low,
        zoneAnalysis.buyZone.high,
        isLightTheme ? 'rgba(16, 185, 129, 0.14)' : 'rgba(14, 203, 129, 0.18)',
        '#0ECB81',
        `${t('ALIM BÖLGESİ', 'BUY ZONE')} · ${formatPrice(zoneAnalysis.buyZone.high, currency, usdTryRate)}`,
        false
      );
      drawHorizontalBand(
        zoneAnalysis.sellZone.low,
        zoneAnalysis.sellZone.high,
        isLightTheme ? 'rgba(239, 68, 68, 0.13)' : 'rgba(246, 70, 93, 0.17)',
        '#F6465D',
        `${t('SATIM BÖLGESİ', 'SELL ZONE')} · ${formatPrice(zoneAnalysis.sellZone.low, currency, usdTryRate)}`,
        false
      );
    }

    // 3) Stop-Loss & Take-Profit Target Zones
    if (showSlTpZones && zoneAnalysis) {
      drawHorizontalBand(
        zoneAnalysis.stopLossZone.low,
        zoneAnalysis.stopLossZone.high,
        isLightTheme ? 'rgba(234, 88, 12, 0.16)' : 'rgba(249, 115, 22, 0.22)',
        '#F97316',
        `${t('STOP-LOSS BÖLGESİ', 'STOP-LOSS ZONE')} · ${formatPrice(zoneAnalysis.stopLossZone.trigger, currency, usdTryRate)}`,
        false
      );

      // TP1 line
      const tp1Y = yForPrice(zoneAnalysis.takeProfit1);
      if (tp1Y >= padTop && tp1Y <= mainBottom) {
        ctx.save();
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 1.25;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(padLeft, tp1Y);
        ctx.lineTo(width - padRight, tp1Y);
        ctx.stroke();
        ctx.setLineDash([]);

        const tpLbl = `TP1 (R:R 1:${zoneAnalysis.riskReward}) · ${formatPrice(zoneAnalysis.takeProfit1, currency, usdTryRate)}`;
        ctx.font = '700 9.5px "IBM Plex Sans", sans-serif';
        const tw = ctx.measureText(tpLbl).width + 10;
        const bx = padLeft + 6;
        ctx.fillStyle = palette.levelPillBg;
        ctx.strokeStyle = '#38BDF8';
        ctx.beginPath();
        ctx.roundRect(bx, tp1Y - 8, tw, 16, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0284C7';
        if (!isLightTheme) ctx.fillStyle = '#38BDF8';
        ctx.fillText(tpLbl, bx + 5, tp1Y + 3);
        ctx.restore();
      }
    }

    // Ichimoku Kumo Cloud
    if (showIchimoku) {
      for (let i = 1; i < activeCandles.length; i++) {
        const a0 = ichi.spanA[i - 1];
        const b0 = ichi.spanB[i - 1];
        const a1 = ichi.spanA[i];
        const b1 = ichi.spanB[i];
        if (a0 === null || b0 === null || a1 === null || b1 === null) continue;
        ctx.beginPath();
        ctx.moveTo(xForIdx(i - 1), yForPrice(a0));
        ctx.lineTo(xForIdx(i), yForPrice(a1));
        ctx.lineTo(xForIdx(i), yForPrice(b1));
        ctx.lineTo(xForIdx(i - 1), yForPrice(b0));
        ctx.closePath();
        ctx.fillStyle =
          a1 >= b1 ? 'rgba(14, 203, 129, 0.12)' : 'rgba(246, 70, 93, 0.12)';
        ctx.fill();
      }
    }

    // Volume Bars
    if (showVol) {
      const volMaxH = plotH * 0.16;
      for (let i = 0; i < activeCandles.length; i++) {
        const c = activeCandles[i];
        const vh = maxVol > 0 ? (c.volume / maxVol) * volMaxH : 0;
        const x = xForIdx(i);
        const barW = Math.max(2, stepX * 0.65);
        ctx.fillStyle =
          c.close >= c.open ? 'rgba(14, 203, 129, 0.16)' : 'rgba(246, 70, 93, 0.16)';
        ctx.fillRect(x - barW / 2, mainBottom - vh, barW, vh);
      }
    }

    // X-axis Time Labels
    ctx.fillStyle = palette.axisText;
    ctx.font = '10px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    const timeStep = Math.max(1, Math.floor(activeCandles.length / 5));
    for (let i = 0; i < activeCandles.length; i += timeStep) {
      const dt = new Date(activeCandles[i].time);
      const lbl = `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`;
      ctx.fillText(lbl, xForIdx(i), mainBottom + 15);
    }
    ctx.textAlign = 'left';

    const drawLineSeries = (
      series: (number | null)[],
      color: string,
      lineW = 1.4,
      dash: number[] = []
    ) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = lineW;
      ctx.setLineDash(dash);
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < series.length; i++) {
        const v = series[i];
        if (v === null) continue;
        const x = xForIdx(i);
        const y = yForPrice(v);
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    };

    // Bollinger Bands
    if (showBB) {
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < activeCandles.length; i++) {
        const u = bb.upper[i];
        if (u === null) continue;
        const x = xForIdx(i);
        const y = yForPrice(u);
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else ctx.lineTo(x, y);
      }
      for (let i = activeCandles.length - 1; i >= 0; i--) {
        const l = bb.lower[i];
        if (l === null) continue;
        ctx.lineTo(xForIdx(i), yForPrice(l));
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.06)';
      ctx.fill();

      drawLineSeries(bb.upper, 'rgba(56, 189, 248, 0.6)', 1.2);
      drawLineSeries(bb.middle, 'rgba(56, 189, 248, 0.35)', 1.1, [3, 3]);
      drawLineSeries(bb.lower, 'rgba(56, 189, 248, 0.6)', 1.2);
    }

    // Candles or Area Chart
    if (chartType === 'candle') {
      const candleW = Math.max(2.5, Math.min(14, stepX * 0.68));
      for (let i = 0; i < activeCandles.length; i++) {
        const c = activeCandles[i];
        const x = xForIdx(i);
        const yOpen = yForPrice(c.open);
        const yClose = yForPrice(c.close);
        const yHigh = yForPrice(c.high);
        const yLow = yForPrice(c.low);
        const up = c.close >= c.open;
        const color = up ? palette.up : palette.down;

        ctx.strokeStyle = color;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, yHigh);
        ctx.lineTo(x, yLow);
        ctx.stroke();

        ctx.fillStyle = color;
        const bodyTop = Math.min(yOpen, yClose);
        const bodyH = Math.max(1.5, Math.abs(yClose - yOpen));
        ctx.fillRect(x - candleW / 2, bodyTop, candleW, bodyH);
      }
    } else {
      const last = activeCandles[activeCandles.length - 1];
      const first = activeCandles[0];
      const isUp = last.close >= first.close;
      const lineColor = isUp ? palette.up : palette.down;

      const grad = ctx.createLinearGradient(0, padTop, 0, mainBottom);
      grad.addColorStop(0, isUp ? 'rgba(14, 203, 129, 0.25)' : 'rgba(246, 70, 93, 0.25)');
      grad.addColorStop(1, palette.areaEnd);

      ctx.beginPath();
      for (let i = 0; i < activeCandles.length; i++) {
        const x = xForIdx(i);
        const y = yForPrice(activeCandles[i].close);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineTo(xForIdx(activeCandles.length - 1), mainBottom);
      ctx.lineTo(xForIdx(0), mainBottom);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.beginPath();
      for (let i = 0; i < activeCandles.length; i++) {
        const x = xForIdx(i);
        const y = yForPrice(activeCandles[i].close);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Indicator Line Overlays
    if (showEma) {
      drawLineSeries(ema9, palette.ema9, 1.4);
      drawLineSeries(ema21, palette.ema21, 1.4);
    }
    if (showSma) {
      drawLineSeries(sma50, '#2DD4BF', 1.5);
    }
    if (showVwap) {
      drawLineSeries(vwap, '#F97316', 1.35, [5, 3]);
    }
    if (showIchimoku) {
      drawLineSeries(ichi.tenkan, '#38BDF8', 1.15);
      drawLineSeries(ichi.kijun, '#EF4444', 1.15);
    }

    // SuperTrend Trail
    if (showSuperTrend) {
      ctx.save();
      ctx.lineWidth = 1.9;
      for (let i = 1; i < st.values.length; i++) {
        const v0 = st.values[i - 1];
        const v1 = st.values[i];
        const tr = st.trend[i];
        const prevTr = st.trend[i - 1];
        if (v0 === null || v1 === null || tr === null || prevTr !== tr) continue;
        ctx.strokeStyle = tr === 1 ? palette.up : palette.down;
        ctx.beginPath();
        ctx.moveTo(xForIdx(i - 1), yForPrice(v0));
        ctx.lineTo(xForIdx(i), yForPrice(v1));
        ctx.stroke();
      }
      ctx.restore();
    }

    // On-Chart AL / SAT Signal Badges
    if (showSignals && signals.length > 0) {
      ctx.save();
      ctx.font = '700 9.5px "IBM Plex Sans", sans-serif';
      ctx.textAlign = 'center';
      for (const sig of signals) {
        const c = activeCandles[sig.index];
        if (!c) continue;
        const x = xForIdx(sig.index);
        if (sig.side === 'BUY') {
          const baseY = Math.min(mainBottom - 16, yForPrice(c.low) + 12);
          ctx.fillStyle = '#0ECB81';
          ctx.beginPath();
          ctx.moveTo(x, baseY - 6);
          ctx.lineTo(x - 4.5, baseY);
          ctx.lineTo(x + 4.5, baseY);
          ctx.closePath();
          ctx.fill();

          ctx.beginPath();
          ctx.roundRect(x - 14, baseY + 1, 28, 14, 3);
          ctx.fill();
          ctx.fillStyle = '#0B0E11';
          ctx.fillText(t('AL', 'BUY'), x, baseY + 11);
        } else {
          const baseY = Math.max(padTop + 16, yForPrice(c.high) - 12);
          ctx.fillStyle = '#F6465D';
          ctx.beginPath();
          ctx.moveTo(x, baseY + 6);
          ctx.lineTo(x - 4.5, baseY);
          ctx.lineTo(x + 4.5, baseY);
          ctx.closePath();
          ctx.fill();

          ctx.beginPath();
          ctx.roundRect(x - 16, baseY - 15, 32, 14, 3);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(t('SAT', 'SELL'), x, baseY - 5);
        }
      }
      ctx.restore();
    }

    // Horizontal Position & Manual S/R Lines
    const drawLevelLine = (
      price: number | undefined,
      label: string,
      color: string,
      solid = false
    ) => {
      if (!price || price < minP || price > maxP) return;
      const y = yForPrice(price);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = solid ? 1.5 : 1.25;
      if (!solid) ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(width - padRight, y);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '600 10px "IBM Plex Sans", sans-serif';
      const tw = ctx.measureText(label).width + 12;
      ctx.fillStyle = palette.levelPillBg;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(padLeft + 6, y - 9.5, tw, 18, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.fillText(label, padLeft + 12, y + 2.5);
      ctx.restore();
    };

    drawLevelLine(avgCostTry, t('Maliyetin', 'Entry'), palette.ema9);
    drawLevelLine(liquidationPriceTry, t('Likidasyon', 'Liq Price'), palette.down);
    drawLevelLine(takeProfitTry, 'Take-Profit', palette.up);
    drawLevelLine(stopLossTry, 'Stop-Loss', '#EA580C');

    drawnLevels.forEach((lvl, i) => {
      drawLevelLine(
        lvl,
        `D/D #${i + 1} · ${formatPrice(lvl, currency, usdTryRate)}`,
        '#0284C7',
        true
      );
    });

    // Live Last Price Line + Right Axis Pill
    const lastCandle = activeCandles[activeCandles.length - 1];
    const lastY = yForPrice(lastCandle.close);
    const isLastUp = lastCandle.close >= lastCandle.open;
    const liveColor = isLastUp ? palette.up : palette.down;

    ctx.save();
    ctx.strokeStyle = isLastUp ? 'rgba(14, 203, 129, 0.5)' : 'rgba(246, 70, 93, 0.5)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padLeft, lastY);
    ctx.lineTo(width - padRight, lastY);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = liveColor;
    ctx.beginPath();
    ctx.roundRect(width - padRight + 2, lastY - 9, padRight - 5, 18, 3);
    ctx.fill();
    ctx.fillStyle = palette.livePillText;
    ctx.font = '700 10px "IBM Plex Mono", monospace';
    ctx.fillText(
      formatPrice(lastCandle.close, currency, usdTryRate),
      width - padRight + 6,
      lastY + 3.5
    );

    // Interactive Crosshair
    if (hoverPos !== null && activeCandles[hoverPos.idx]) {
      const cx = xForIdx(hoverPos.idx);
      const clampedY = Math.min(mainBottom, Math.max(padTop, hoverPos.y));
      const hoverPrice = maxP - ((clampedY - padTop) / plotH) * (maxP - minP);

      ctx.save();
      ctx.strokeStyle = palette.crosshairLine;
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, padTop);
      ctx.lineTo(cx, totalH - 10);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(padLeft, clampedY);
      ctx.lineTo(width - padRight, clampedY);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = palette.crosshairPillBg;
      ctx.beginPath();
      ctx.roundRect(width - padRight + 2, clampedY - 9, padRight - 5, 18, 3);
      ctx.fill();
      ctx.fillStyle = palette.crosshairPillText;
      ctx.font = '600 10px "IBM Plex Mono", monospace';
      ctx.fillText(
        formatPrice(hoverPrice, currency, usdTryRate),
        width - padRight + 6,
        clampedY + 3.5
      );

      const dt = new Date(activeCandles[hoverPos.idx].time);
      const timeStr = `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`;
      ctx.fillStyle = palette.timePillBg;
      ctx.beginPath();
      ctx.roundRect(cx - 24, mainBottom + 3, 48, 16, 3);
      ctx.fill();
      ctx.fillStyle = palette.timePillText;
      ctx.textAlign = 'center';
      ctx.fillText(timeStr, cx, mainBottom + 14.5);
      ctx.textAlign = 'left';
    }

    // RSI(14) Sub-Panel
    let nextPanelY = height;
    if (showRsi) {
      const rsiTop = nextPanelY + 8;
      const rsiH = 62;
      ctx.strokeStyle = palette.subBorder;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, nextPanelY - 2);
      ctx.lineTo(width, nextPanelY - 2);
      ctx.stroke();

      const y70 = rsiTop + (1 - 0.7) * rsiH;
      const y30 = rsiTop + (1 - 0.3) * rsiH;
      ctx.fillStyle = 'rgba(124, 58, 237, 0.06)';
      ctx.fillRect(padLeft, y70, plotW, y30 - y70);

      ctx.strokeStyle = 'rgba(100, 116, 139, 0.28)';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(padLeft, y70);
      ctx.lineTo(width - padRight, y70);
      ctx.moveTo(padLeft, y30);
      ctx.lineTo(width - padRight, y30);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = palette.axisText;
      ctx.font = '10px "IBM Plex Mono", monospace';
      ctx.fillText('70', width - padRight + 8, y70 + 3);
      ctx.fillText('30', width - padRight + 8, y30 + 3);
      ctx.fillText('RSI(14)', padLeft + 4, rsiTop + 10);

      ctx.beginPath();
      ctx.strokeStyle = palette.ema21;
      ctx.lineWidth = 1.5;
      let started = false;
      for (let i = 0; i < rsi.length; i++) {
        const rv = rsi[i];
        if (rv === null) continue;
        const x = xForIdx(i);
        const y = rsiTop + (1 - rv / 100) * rsiH;
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else ctx.lineTo(x, y);
      }
      ctx.stroke();
      nextPanelY += rsiBlockH;
    }

    // MACD (12,26,9) Sub-Panel
    if (showMacd) {
      const mTop = nextPanelY + 8;
      const mH = 64;
      const midY = mTop + mH / 2;

      ctx.strokeStyle = palette.subBorder;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, nextPanelY - 2);
      ctx.lineTo(width, nextPanelY - 2);
      ctx.stroke();

      let maxAbs = 1e-8;
      for (let i = 0; i < activeCandles.length; i++) {
        const mv = macd.macd[i];
        const sv = macd.signal[i];
        const hv = macd.histogram[i];
        if (mv !== null) maxAbs = Math.max(maxAbs, Math.abs(mv));
        if (sv !== null) maxAbs = Math.max(maxAbs, Math.abs(sv));
        if (hv !== null) maxAbs = Math.max(maxAbs, Math.abs(hv));
      }

      const yMacd = (v: number) => midY - (v / maxAbs) * (mH * 0.44);

      ctx.strokeStyle = 'rgba(132, 142, 156, 0.25)';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(padLeft, midY);
      ctx.lineTo(width - padRight, midY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = palette.axisText;
      ctx.font = '10px "IBM Plex Mono", monospace';
      ctx.fillText('MACD(12,26,9)', padLeft + 4, mTop + 8);
      ctx.fillText('0', width - padRight + 8, midY + 3);

      const barW = Math.max(2, stepX * 0.58);
      for (let i = 0; i < macd.histogram.length; i++) {
        const hv = macd.histogram[i];
        if (hv === null) continue;
        const x = xForIdx(i);
        const y = yMacd(hv);
        ctx.fillStyle = hv >= 0 ? 'rgba(14, 203, 129, 0.55)' : 'rgba(246, 70, 93, 0.55)';
        ctx.fillRect(x - barW / 2, Math.min(midY, y), barW, Math.max(1, Math.abs(y - midY)));
      }

      const drawSubLine = (arr: (number | null)[], col: string, mapY: (v: number) => number) => {
        ctx.beginPath();
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.4;
        let started = false;
        for (let i = 0; i < arr.length; i++) {
          const v = arr[i];
          if (v === null) continue;
          const x = xForIdx(i);
          const y = mapY(v);
          if (!started) {
            ctx.moveTo(x, y);
            started = true;
          } else ctx.lineTo(x, y);
        }
        ctx.stroke();
      };

      drawSubLine(macd.macd, '#0284C7', yMacd);
      drawSubLine(macd.signal, '#EA580C', yMacd);
      nextPanelY += macdBlockH;
    }

    // StochRSI(14,3,3) Sub-Panel
    if (showStochRsi) {
      const sTop = nextPanelY + 8;
      const sH = 60;
      ctx.strokeStyle = palette.subBorder;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, nextPanelY - 2);
      ctx.lineTo(width, nextPanelY - 2);
      ctx.stroke();

      const y80 = sTop + (1 - 0.8) * sH;
      const y20 = sTop + (1 - 0.2) * sH;
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.28)';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(padLeft, y80);
      ctx.lineTo(width - padRight, y80);
      ctx.moveTo(padLeft, y20);
      ctx.lineTo(width - padRight, y20);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = palette.axisText;
      ctx.font = '10px "IBM Plex Mono", monospace';
      ctx.fillText('80', width - padRight + 8, y80 + 3);
      ctx.fillText('20', width - padRight + 8, y20 + 3);
      ctx.fillText('StochRSI(14)', padLeft + 4, sTop + 10);

      const drawStochLine = (arr: (number | null)[], col: string) => {
        ctx.beginPath();
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.4;
        let started = false;
        for (let i = 0; i < arr.length; i++) {
          const v = arr[i];
          if (v === null) continue;
          const x = xForIdx(i);
          const y = sTop + (1 - v / 100) * sH;
          if (!started) {
            ctx.moveTo(x, y);
            started = true;
          } else ctx.lineTo(x, y);
        }
        ctx.stroke();
      };

      drawStochLine(stoch.k, '#0EA5E9');
      drawStochLine(stoch.d, '#F97316');
    }
  }, [
    displayedCandles,
    width,
    height,
    isLightTheme,
    chartType,
    showEma,
    showSma,
    showVwap,
    showBB,
    showSuperTrend,
    showIchimoku,
    showSRZones,
    showBuySellZones,
    showSlTpZones,
    showSignals,
    showRsi,
    showMacd,
    showStochRsi,
    showVol,
    hoverPos,
    currency,
    usdTryRate,
    avgCostTry,
    liquidationPriceTry,
    takeProfitTry,
    stopLossTry,
    drawnLevels,
    ema9,
    ema21,
    sma50,
    vwap,
    bb,
    st,
    ichi,
    rsi,
    macd,
    stoch,
    signals,
    srZones,
    zoneAnalysis,
    t,
  ]);

  const updateHoverFromClientCoords = (
    canvas: HTMLCanvasElement,
    clientX: number,
    clientY: number
  ) => {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const padLeft = 10;
    const padRight = 92;
    const plotW = Math.max(40, width - padLeft - padRight);
    const ratio = (x - padLeft) / plotW;
    if (ratio < 0 || ratio > 1) {
      setHoverPos(null);
      return;
    }
    const idx = Math.min(
      displayedCandles.length - 1,
      Math.max(0, Math.floor(ratio * displayedCandles.length))
    );
    setHoverPos({ idx, y });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    updateHoverFromClientCoords(e.currentTarget, e.clientX, e.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    updateHoverFromClientCoords(e.currentTarget, touch.clientX, touch.clientY);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!drawMode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const { minP, maxP, padTop, plotH } = priceBoundsRef.current;
    if (y < padTop || y > padTop + plotH) return;
    const clickedPrice = maxP - ((y - padTop) / plotH) * (maxP - minP);
    if (Number.isFinite(clickedPrice) && clickedPrice > 0) {
      setDrawnLevels((prev) => [...prev.slice(-5), clickedPrice]);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    if (Math.abs(e.deltaY) < 4) return;
    setVisibleCount((prev) => {
      const next = e.deltaY > 0 ? prev + 8 : prev - 8;
      return Math.min(90, Math.max(24, next));
    });
  };

  return (
    <div className="rounded-xl bg-[#0B0E11] border border-[#2B3139] overflow-hidden">
      {/* Pro Chart Top Bar */}
      <div className="px-3 py-2 bg-[#181A20] border-b border-[#2B3139] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono tabular-nums text-[#848E9C]">
          <span className="font-sans font-bold text-[#FCD535]">{symbol}</span>
          <span
            className={`font-sans text-[10px] font-extrabold px-2 py-0.5 rounded-md border ${techSummary.color}`}
          >
            {t('Teknik', 'Tech')}: {techSummary.label}
          </span>
          {hoveredCandle && (
            <>
              <span>
                O: <strong className="text-[#EAECEF]">{formatPrice(hoveredCandle.open, currency, usdTryRate)}</strong>
              </span>
              <span>
                H: <strong className="text-[#0ECB81]">{formatPrice(hoveredCandle.high, currency, usdTryRate)}</strong>
              </span>
              <span>
                L: <strong className="text-[#F6465D]">{formatPrice(hoveredCandle.low, currency, usdTryRate)}</strong>
              </span>
              <span>
                C: <strong className="text-white">{formatPrice(hoveredCandle.close, currency, usdTryRate)}</strong>
              </span>
              {showRsi && hoveredRsi !== null && hoveredRsi !== undefined && (
                <span>
                  RSI: <strong className="text-[#A78BFA]">{hoveredRsi.toFixed(1)}</strong>
                </span>
              )}
            </>
          )}
        </div>

        {/* Chart Tools, Auto Zones & Technical Indicators */}
        <div className="flex items-center gap-1 flex-wrap">
          <div className="flex items-center bg-[#0B0E11] rounded-lg p-0.5 border border-[#2B3139]">
            <button
              type="button"
              onClick={() => setChartType('candle')}
              className={`px-2 py-1 text-[10.5px] font-semibold rounded cursor-pointer ${
                chartType === 'candle'
                  ? 'bg-[#2B3139] text-[#FCD535]'
                  : 'text-[#848E9C] hover:text-white'
              }`}
            >
              {t('Mum', 'Candle')}
            </button>
            <button
              type="button"
              onClick={() => setChartType('area')}
              className={`px-2 py-1 text-[10.5px] font-semibold rounded cursor-pointer ${
                chartType === 'area'
                  ? 'bg-[#2B3139] text-[#FCD535]'
                  : 'text-[#848E9C] hover:text-white'
              }`}
            >
              {t('Alan', 'Area')}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowSRZones((v) => !v)}
            className={`px-2 py-1 text-[10.5px] font-bold rounded-lg border flex items-center gap-1 cursor-pointer ${
              showSRZones
                ? 'bg-sky-500/15 border-sky-400/60 text-sky-400'
                : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C]'
            }`}
            title={t('Otomatik Destek & Direnç Bölgeleri', 'Auto Support & Resistance Zones')}
          >
            <Layers className="w-3 h-3" />
            {t('Destek/Direnç', 'S/R Zones')}
          </button>

          <button
            type="button"
            onClick={() => setShowBuySellZones((v) => !v)}
            className={`px-2 py-1 text-[10.5px] font-bold rounded-lg border flex items-center gap-1 cursor-pointer ${
              showBuySellZones
                ? 'bg-[#0ECB81]/15 border-[#0ECB81]/60 text-[#0ECB81]'
                : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C]'
            }`}
            title={t('Alım / Satım Talep-Arz Bölgeleri', 'Buy & Sell Demand/Supply Zones')}
          >
            <Sparkles className="w-3 h-3" />
            {t('Al/Sat Bölge', 'Buy/Sell')}
          </button>

          <button
            type="button"
            onClick={() => setShowSlTpZones((v) => !v)}
            className={`px-2 py-1 text-[10.5px] font-bold rounded-lg border flex items-center gap-1 cursor-pointer ${
              showSlTpZones
                ? 'bg-orange-500/15 border-orange-400/60 text-orange-400'
                : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C]'
            }`}
            title={t('Stop-Loss & Take-Profit Bölgesi', 'Stop-Loss & Take-Profit Zone')}
          >
            <ShieldAlert className="w-3 h-3" />
            SL/TP
          </button>

          <button
            type="button"
            onClick={() => setShowSuperTrend((v) => !v)}
            className={`px-2 py-1 text-[10.5px] font-semibold rounded-lg border cursor-pointer ${
              showSuperTrend
                ? 'bg-[#2B3139] border-[#0ECB81]/60 text-[#0ECB81]'
                : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C]'
            }`}
          >
            SuperTrend
          </button>

          <button
            type="button"
            onClick={() => setShowIchimoku((v) => !v)}
            className={`px-2 py-1 text-[10.5px] font-semibold rounded-lg border cursor-pointer ${
              showIchimoku
                ? 'bg-[#2B3139] border-cyan-400/60 text-cyan-400'
                : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C]'
            }`}
          >
            Ichimoku
          </button>

          <button
            type="button"
            onClick={() => setShowEma((v) => !v)}
            className={`px-2 py-1 text-[10.5px] font-semibold rounded-lg border cursor-pointer ${
              showEma
                ? 'bg-[#2B3139] border-[#FCD535]/60 text-[#FCD535]'
                : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C]'
            }`}
          >
            EMA
          </button>

          <button
            type="button"
            onClick={() => setShowSma((v) => !v)}
            className={`px-2 py-1 text-[10.5px] font-semibold rounded-lg border cursor-pointer ${
              showSma
                ? 'bg-[#2B3139] border-[#2DD4BF]/60 text-[#2DD4BF]'
                : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C]'
            }`}
          >
            SMA50
          </button>

          <button
            type="button"
            onClick={() => setShowVwap((v) => !v)}
            className={`px-2 py-1 text-[10.5px] font-semibold rounded-lg border cursor-pointer ${
              showVwap
                ? 'bg-[#2B3139] border-[#F97316]/60 text-[#F97316]'
                : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C]'
            }`}
          >
            VWAP
          </button>

          <button
            type="button"
            onClick={() => setShowBB((v) => !v)}
            className={`px-2 py-1 text-[10.5px] font-semibold rounded-lg border cursor-pointer ${
              showBB
                ? 'bg-[#2B3139] border-[#38BDF8]/60 text-[#38BDF8]'
                : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C]'
            }`}
          >
            BOLL
          </button>

          <button
            type="button"
            onClick={() => setShowSignals((v) => !v)}
            className={`px-2 py-1 text-[10.5px] font-semibold rounded-lg border cursor-pointer ${
              showSignals
                ? 'bg-[#2B3139] border-[#0ECB81]/50 text-[#0ECB81]'
                : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C]'
            }`}
          >
            {t('Oklar', 'Arrows')}
          </button>

          <button
            type="button"
            onClick={() => setShowVol((v) => !v)}
            className={`px-2 py-1 text-[10.5px] font-semibold rounded-lg border cursor-pointer ${
              showVol
                ? 'bg-[#2B3139] border-[#0ECB81]/40 text-[#0ECB81]'
                : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C]'
            }`}
          >
            VOL
          </button>

          <button
            type="button"
            onClick={() => setShowRsi((v) => !v)}
            className={`px-2 py-1 text-[10.5px] font-semibold rounded-lg border cursor-pointer ${
              showRsi
                ? 'bg-[#2B3139] border-[#A78BFA]/60 text-[#A78BFA]'
                : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C]'
            }`}
          >
            RSI
          </button>

          <button
            type="button"
            onClick={() => setShowMacd((v) => !v)}
            className={`px-2 py-1 text-[10.5px] font-semibold rounded-lg border cursor-pointer ${
              showMacd
                ? 'bg-[#2B3139] border-[#38BDF8]/60 text-[#38BDF8]'
                : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C]'
            }`}
          >
            MACD
          </button>

          <button
            type="button"
            onClick={() => setShowStochRsi((v) => !v)}
            className={`px-2 py-1 text-[10.5px] font-semibold rounded-lg border cursor-pointer ${
              showStochRsi
                ? 'bg-[#2B3139] border-sky-400/60 text-sky-400'
                : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C]'
            }`}
          >
            StochRSI
          </button>

          <button
            type="button"
            onClick={() => setDrawMode((v) => !v)}
            className={`px-2 py-1 text-[10.5px] font-semibold rounded-lg border flex items-center gap-1 cursor-pointer ${
              drawMode
                ? 'bg-[#38BDF8]/20 border-[#38BDF8] text-[#38BDF8]'
                : 'bg-[#0B0E11] border-[#2B3139] text-[#EAECEF] hover:border-[#38BDF8]/60'
            }`}
            title={t('Grafiğe tıklayarak yatay çizgi ekle', 'Click chart to draw horizontal S/R line')}
          >
            <PenLine className="w-3 h-3" />
            {t('Çiz', 'Draw')}
          </button>

          {drawnLevels.length > 0 && (
            <button
              type="button"
              onClick={() => setDrawnLevels([])}
              className="px-2 py-1 text-[10.5px] font-semibold rounded-lg border bg-[#0B0E11] border-[#F6465D]/40 text-[#F6465D] flex items-center gap-1 cursor-pointer"
              title={t('Çizilen seviyeleri temizle', 'Clear drawn lines')}
            >
              <Trash2 className="w-3 h-3" />
            </button>
          )}

          <div className="flex items-center bg-[#0B0E11] rounded-lg border border-[#2B3139]">
            <button
              type="button"
              onClick={() => setVisibleCount((v) => Math.max(24, v - 12))}
              className="p-1 text-[#848E9C] hover:text-white cursor-pointer"
              title={t('Yakınlaştır', 'Zoom in')}
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setVisibleCount((v) => Math.min(90, v + 12))}
              className="p-1 text-[#848E9C] hover:text-white cursor-pointer border-l border-[#2B3139]"
              title={t('Uzaklaştır', 'Zoom out')}
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Live Algorithmic Zones Summary Strip (Buy Zone, Sell Zone, Stop-Loss Zone, TP1) */}
      {zoneAnalysis && (
        <div className="px-3 py-1.5 bg-[#12151A] border-b border-[#2B3139] flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-mono tabular-nums">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1 text-[#0ECB81]">
              <span className="w-2 h-2 rounded-full bg-[#0ECB81]" />
              <strong className="font-sans">{t('Alım Bölgesi', 'Buy Zone')}:</strong>{' '}
              {formatPrice(zoneAnalysis.buyZone.low, currency, usdTryRate)} –{' '}
              {formatPrice(zoneAnalysis.buyZone.high, currency, usdTryRate)}
            </span>
            <span className="inline-flex items-center gap-1 text-[#F6465D]">
              <span className="w-2 h-2 rounded-full bg-[#F6465D]" />
              <strong className="font-sans">{t('Satım Bölgesi', 'Sell Zone')}:</strong>{' '}
              {formatPrice(zoneAnalysis.sellZone.low, currency, usdTryRate)} –{' '}
              {formatPrice(zoneAnalysis.sellZone.high, currency, usdTryRate)}
            </span>
            <span className="inline-flex items-center gap-1 text-orange-400">
              <span className="w-2 h-2 rounded-full bg-orange-500" />
              <strong className="font-sans">Stop-Loss:</strong>{' '}
              {formatPrice(zoneAnalysis.stopLossZone.trigger, currency, usdTryRate)}
            </span>
            <span className="inline-flex items-center gap-1 text-sky-400">
              <strong className="font-sans">TP1:</strong>{' '}
              {formatPrice(zoneAnalysis.takeProfit1, currency, usdTryRate)} (1:{zoneAnalysis.riskReward})
            </span>
          </div>

          {onApplyAutoLevels && (
            <button
              type="button"
              onClick={() =>
                onApplyAutoLevels({
                  side: zoneAnalysis.direction === 'SHORT' ? 'SHORT' : 'LONG',
                  slTry: zoneAnalysis.stopLossZone.trigger,
                  tpTry: zoneAnalysis.takeProfit1,
                })
              }
              className="px-2 py-0.5 rounded-md bg-[#FCD535]/15 hover:bg-[#FCD535]/25 border border-[#FCD535]/50 text-[#FCD535] font-sans font-bold text-[10px] flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Crosshair className="w-3 h-3" />
              {t('SL/TP Emire Aktar', 'Load SL/TP')}
            </button>
          )}
        </div>
      )}

      {drawMode && (
        <div className="px-3 py-1 bg-[#112233] border-b border-[#38BDF8]/30 text-[11px] text-[#38BDF8] flex items-center justify-between">
          <span>
            {t(
              'Çizim Modu Aktif: Grafikte herhangi bir fiyat seviyesine tıklayarak Destek/Direnç çizgisi yerleştir.',
              'Draw Mode Active: Click any price level on the chart to place a horizontal Support/Resistance line.'
            )}
          </span>
          <button
            type="button"
            onClick={() => setDrawMode(false)}
            className="font-bold underline cursor-pointer"
          >
            {t('Bitir', 'Done')}
          </button>
        </div>
      )}

      {/* Interactive Canvas */}
      <div ref={containerRef} className="w-full relative select-none">
        <canvas
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverPos(null)}
          onTouchStart={handleTouchMove}
          onTouchMove={handleTouchMove}
          onTouchEnd={() => setHoverPos(null)}
          onClick={handleCanvasClick}
          onWheel={handleWheel}
          className={`block touch-pan-y ${drawMode ? 'cursor-cell' : 'cursor-crosshair'}`}
        />
      </div>
    </div>
  );
};
