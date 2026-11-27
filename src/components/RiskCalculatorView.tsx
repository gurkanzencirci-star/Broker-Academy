import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { MarginMode, PositionSide } from '../types';
import {
  calculateLiquidationMetrics,
  formatMoney,
  formatPrice,
} from '../utils/formatters';

interface RiskCalculatorViewProps {
  engine: GameEngine;
  onJumpToTrade?: (symbol: string) => void;
}

const LEVERAGE_PRESETS = [1, 3, 5, 10, 20, 50, 75, 100, 125];

export const RiskCalculatorView: React.FC<RiskCalculatorViewProps> = ({
  engine,
  onJumpToTrade,
}) => {
  const { markets, state, recordCalculatorUse } = engine;
  const currencyRate = state.currency === 'USD' ? Math.max(1, state.usdTryRate) : 1;
  const currencySymbol = state.currency === 'USD' ? '$' : '₺';

  const initialMarket = markets.find((m) => m.symbol === 'BTC') ?? markets[0];
  const initialDisplayPrice = (initialMarket?.priceTry ?? 3_500_000) / currencyRate;
  const formatInputVal = (val: number) =>
    val < 1 ? val.toFixed(6) : val.toFixed(2);

  const [selectedSymbol, setSelectedSymbol] = useState(initialMarket?.symbol ?? 'BTC');
  const [side, setSide] = useState<PositionSide>('LONG');
  const [marginMode, setMarginMode] = useState<MarginMode>('isolated');
  const [leverage, setLeverage] = useState<number>(20);
  const [entryPrice, setEntryPrice] = useState<string>(() =>
    formatInputVal(initialDisplayPrice)
  );
  const [marginInput, setMarginInput] = useState<string>(() =>
    String(Math.round(50_000 / currencyRate))
  );
  const [tpInput, setTpInput] = useState<string>(() =>
    formatInputVal(initialDisplayPrice * 1.08)
  );
  const [slInput, setSlInput] = useState<string>(() =>
    formatInputVal(initialDisplayPrice * 0.965)
  );
  const [accountRiskPct, setAccountRiskPct] = useState<number>(2);
  const [simulatedCount, setSimulatedCount] = useState(0);

  const selectedMarket = useMemo(
    () => markets.find((m) => m.symbol === selectedSymbol) ?? markets[0],
    [markets, selectedSymbol]
  );

  // Convert displayed inputs cleanly if user toggles TRY <-> USD
  const prevCurrencyRef = useRef(state.currency);
  useEffect(() => {
    if (prevCurrencyRef.current === state.currency) return;
    const prevRate = prevCurrencyRef.current === 'USD' ? Math.max(1, state.usdTryRate) : 1;
    const nextRate = state.currency === 'USD' ? Math.max(1, state.usdTryRate) : 1;
    const factor = prevRate / nextRate;

    const convertStr = (raw: string, roundInt = false) => {
      const n = parseFloat(raw);
      if (!Number.isFinite(n) || n <= 0) return raw;
      const converted = n * factor;
      return roundInt ? String(Math.max(1, Math.round(converted))) : formatInputVal(converted);
    };

    setEntryPrice((v) => convertStr(v));
    setMarginInput((v) => convertStr(v, true));
    setTpInput((v) => convertStr(v));
    setSlInput((v) => convertStr(v));
    prevCurrencyRef.current = state.currency;
  }, [state.currency, state.usdTryRate]);

  const handleSelectInstrument = (sym: string) => {
    setSelectedSymbol(sym);
    const m = markets.find((x) => x.symbol === sym);
    if (!m) return;
    const p = m.priceTry / currencyRate;
    setEntryPrice(formatInputVal(p));
    if (side === 'LONG') {
      setTpInput(formatInputVal(p * 1.08));
      setSlInput(formatInputVal(p * 0.965));
    } else {
      setTpInput(formatInputVal(p * 0.92));
      setSlInput(formatInputVal(p * 1.035));
    }
  };

  const handleToggleSide = (nextSide: PositionSide) => {
    setSide(nextSide);
    const ep = parseFloat(entryPrice) || selectedMarket.priceTry / currencyRate;
    if (nextSide === 'LONG') {
      setTpInput(formatInputVal(ep * 1.08));
      setSlInput(formatInputVal(ep * 0.965));
    } else {
      setTpInput(formatInputVal(ep * 0.92));
      setSlInput(formatInputVal(ep * 1.035));
    }
  };

  // Convert display inputs back to TRY for canonical calculation engine
  const parsedEntry = Math.max(
    0.000001,
    (parseFloat(entryPrice) || selectedMarket.priceTry / currencyRate) * currencyRate
  );
  const parsedMargin = Math.max(
    100,
    (parseFloat(marginInput) || 10_000 / currencyRate) * currencyRate
  );
  const parsedTp =
    parseFloat(tpInput) > 0 ? parseFloat(tpInput) * currencyRate : undefined;
  const parsedSl =
    parseFloat(slInput) > 0 ? parseFloat(slInput) * currencyRate : undefined;

  const result = useMemo(
    () =>
      calculateLiquidationMetrics({
        side,
        entryPrice: parsedEntry,
        leverage,
        margin: parsedMargin,
        marginMode,
        walletBalance: Math.max(parsedMargin, state.cashTry),
        takeProfit: parsedTp,
        stopLoss: parsedSl,
      }),
    [side, parsedEntry, leverage, parsedMargin, marginMode, state.cashTry, parsedTp, parsedSl]
  );

  // Optimal position size for user's % risk rule
  const maxRiskBudgetTry = (state.cashTry * accountRiskPct) / 100;
  const slDistancePct = parsedSl
    ? Math.abs((parsedEntry - parsedSl) / parsedEntry) * 100
    : 0;
  const recommendedNotional =
    slDistancePct > 0.05 ? maxRiskBudgetTry / (slDistancePct / 100) : 0;
  const recommendedMargin = recommendedNotional / leverage;

  // Scenario Price Stress-Test Table
  const scenarioSteps = [-10, -5, -2.5, -1, 0, 1, 2.5, 5, 10, 20];

  const handleRunSimulationRecord = () => {
    setSimulatedCount((c) => c + 1);
    recordCalculatorUse();
  };

  const riskBarWidth = Math.min(100, Math.max(4, (leverage / 125) * 100));

  // Visual Price Zone Ruler geometry (Liquidation · SL · Entry · TP)
  const priceZoneRuler = useMemo(() => {
    const pts = [result.liquidationPrice, parsedEntry];
    if (parsedSl) pts.push(parsedSl);
    if (parsedTp) pts.push(parsedTp);
    const minV = Math.min(...pts) * 0.992;
    const maxV = Math.max(...pts) * 1.008;
    const span = Math.max(1e-6, maxV - minV);
    const pct = (v: number) => Math.max(4, Math.min(96, ((v - minV) / span) * 100));
    return {
      liqPct: pct(result.liquidationPrice),
      slPct: parsedSl ? pct(parsedSl) : null,
      entryPct: pct(parsedEntry),
      tpPct: parsedTp ? pct(parsedTp) : null,
    };
  }, [result.liquidationPrice, parsedEntry, parsedSl, parsedTp]);

  return (
    <div className="space-y-6">
      {/* Photographic Quantitative Risk & Liquidation Lab Hero */}
      <div className="media-hero-dark relative rounded-2xl overflow-hidden border border-[#2B3139] min-h-[168px] flex items-end shadow-lg">
        <img
          src={APP_IMAGES.backtestLab}
          alt="125x Risk ve Likidasyon Simülatörü"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/84 to-[#0B0E11]/45" />
        <div className="relative z-10 w-full p-5 sm:p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-[#FCD535] uppercase tracking-wider">
                1x–125x Kaldıraç &amp; Likidasyon Matematik Motoru
              </div>
              <h2 className="text-xl sm:text-2xl font-display font-extrabold text-white mt-1">
                Gelişmiş Risk, Likidasyon ve TP/SL Senaryo Hesaplayıcı
              </h2>
              <p className="text-xs sm:text-sm text-[#EAECEF]/85 mt-1 max-w-3xl">
                Pozisyon açmadan önce zorunlu tasfiye (likidasyon) sınırını, risk/ödül oranını ve
                fiyat şok senaryolarını görsel cetvel üzerinde anlık test et.
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                onClick={handleRunSimulationRecord}
                className="gold-gradient text-[#08131C] font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl flex items-center gap-2 transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <Calculator className="w-4 h-4" />
                Senaryoyu Kaydet (+XP)
              </button>
              {onJumpToTrade && (
                <button
                  onClick={() => onJumpToTrade(selectedSymbol)}
                  className="px-4 py-2.5 rounded-xl bg-[#0B0E11]/85 border border-white/20 hover:border-[#FCD535] text-xs sm:text-sm font-semibold text-white flex items-center gap-2 cursor-pointer whitespace-nowrap backdrop-blur-md"
                >
                  Borsada İşlem Aç
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Live Visual Price Zone Ruler */}
          <div className="p-3 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-md space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
              <span className="text-[#F6465D] font-bold">
                Likidasyon: {formatPrice(result.liquidationPrice, state.currency, state.usdTryRate)}
              </span>
              {parsedSl && (
                <span className="text-[#FB923C] font-bold">
                  SL: {formatPrice(parsedSl, state.currency, state.usdTryRate)}
                </span>
              )}
              <span className="text-[#FCD535] font-bold">
                Giriş ({leverage}x {side}): {formatPrice(parsedEntry, state.currency, state.usdTryRate)}
              </span>
              {parsedTp && (
                <span className="text-[#0ECB81] font-bold">
                  TP: {formatPrice(parsedTp, state.currency, state.usdTryRate)}
                </span>
              )}
            </div>
            <div className="relative h-2.5 rounded-full bg-[#1E2329] overflow-hidden">
              <div
                className="absolute inset-y-0 bg-gradient-to-r from-[#F6465D] via-[#FCD535] to-[#0ECB81] opacity-75"
                style={{ left: '0%', width: '100%' }}
              />
              <div
                className="absolute top-0 bottom-0 w-1.5 bg-[#F6465D] shadow"
                style={{ left: `calc(${priceZoneRuler.liqPct}% - 3px)` }}
                title="Likidasyon"
              />
              {priceZoneRuler.slPct !== null && (
                <div
                  className="absolute top-0 bottom-0 w-1.5 bg-[#FB923C] shadow"
                  style={{ left: `calc(${priceZoneRuler.slPct}% - 3px)` }}
                  title="Stop-Loss"
                />
              )}
              <div
                className="absolute top-0 bottom-0 w-2 bg-white rounded-sm shadow"
                style={{ left: `calc(${priceZoneRuler.entryPct}% - 4px)` }}
                title="Giriş Fiyatı"
              />
              {priceZoneRuler.tpPct !== null && (
                <div
                  className="absolute top-0 bottom-0 w-1.5 bg-[#0ECB81] shadow"
                  style={{ left: `calc(${priceZoneRuler.tpPct}% - 3px)` }}
                  title="Take-Profit"
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Calculator Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Inputs Panel */}
        <div className="xl:col-span-5 surface-panel rounded-2xl p-5 space-y-5">
          {/* Pair Selector */}
          <div>
            <label className="block text-xs font-medium text-[#9DB3C5] mb-1.5">
              Referans Parite Seç (Canlı Fiyatı Çek)
            </label>
            <div className="flex gap-2">
              <select
                value={selectedSymbol}
                onChange={(e) => handleSelectInstrument(e.target.value)}
                className="flex-1 bg-[#0B1722] border border-[#213B4E] rounded-xl px-3.5 py-2.5 text-sm text-[#F1F5F9] focus:outline-none focus:border-[#F8D57E]"
              >
                {markets.slice(0, 60).map((m) => (
                  <option key={m.symbol} value={m.symbol}>
                    {m.symbol} — {m.name} (
                    {formatPrice(m.priceTry, state.currency, state.usdTryRate)})
                  </option>
                ))}
              </select>
              <button
                onClick={() => handleSelectInstrument(selectedSymbol)}
                className="px-3 py-2 rounded-xl bg-[#162C3E] border border-[#26455E] text-xs font-medium text-[#F8D57E] hover:bg-[#1D384F] cursor-pointer whitespace-nowrap"
              >
                Güncel Fiyat
              </button>
            </div>
          </div>

          {/* Side & Margin Mode */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex bg-[#0B1722] p-1 rounded-xl border border-[#1E3648]">
              <button
                onClick={() => handleToggleSide('LONG')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  side === 'LONG'
                    ? 'bg-[#2EE59D] text-[#08131C]'
                    : 'text-[#8BA3B8] hover:text-[#F1F5F9]'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                LONG
              </button>
              <button
                onClick={() => handleToggleSide('SHORT')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  side === 'SHORT'
                    ? 'bg-[#F25C66] text-white'
                    : 'text-[#8BA3B8] hover:text-[#F1F5F9]'
                }`}
              >
                <TrendingDown className="w-3.5 h-3.5" />
                SHORT
              </button>
            </div>

            <div className="flex bg-[#0B1722] p-1 rounded-xl border border-[#1E3648]">
              <button
                onClick={() => setMarginMode('isolated')}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  marginMode === 'isolated'
                    ? 'bg-[#1D3549] text-[#F8D57E]'
                    : 'text-[#8BA3B8] hover:text-[#F1F5F9]'
                }`}
              >
                İzole
              </button>
              <button
                onClick={() => setMarginMode('cross')}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  marginMode === 'cross'
                    ? 'bg-[#1D3549] text-[#F8D57E]'
                    : 'text-[#8BA3B8] hover:text-[#F1F5F9]'
                }`}
              >
                Çapraz
              </button>
            </div>
          </div>

          {/* Leverage Slider 1x - 125x */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#9DB3C5]">Kaldıraç Oranı</span>
              <span className="font-mono font-bold text-lg text-[#F8D57E] tabular-nums">
                {leverage}x
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={125}
              value={leverage}
              onChange={(e) => setLeverage(Number(e.target.value))}
              className="w-full accent-[#F8D57E] cursor-pointer"
            />
            <div className="flex flex-wrap gap-1.5">
              {LEVERAGE_PRESETS.map((lev) => (
                <button
                  key={lev}
                  onClick={() => setLeverage(lev)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-medium transition-colors cursor-pointer ${
                    leverage === lev
                      ? 'bg-[#F8D57E] text-[#08131C] font-bold'
                      : 'bg-[#0B1722] border border-[#1E3648] text-[#9DB3C5] hover:text-white'
                  }`}
                >
                  {lev}x
                </button>
              ))}
            </div>
          </div>

          {/* Entry Price & Margin Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#9DB3C5] mb-1.5">
                Giriş Fiyatı ({currencySymbol})
              </label>
              <input
                type="number"
                step="any"
                value={entryPrice}
                onChange={(e) => setEntryPrice(e.target.value)}
                className="w-full bg-[#0B1722] border border-[#213B4E] rounded-xl px-3.5 py-2.5 font-mono text-sm text-[#F8FAFC] tabular-nums focus:outline-none focus:border-[#F8D57E]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9DB3C5] mb-1.5">
                Teminat / Marjin ({currencySymbol})
              </label>
              <input
                type="number"
                step="any"
                value={marginInput}
                onChange={(e) => setMarginInput(e.target.value)}
                className="w-full bg-[#0B1722] border border-[#213B4E] rounded-xl px-3.5 py-2.5 font-mono text-sm text-[#F8FAFC] tabular-nums focus:outline-none focus:border-[#F8D57E]"
              />
            </div>
          </div>

          {/* TP / SL Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#2EE59D] mb-1.5">
                Take-Profit (Kâr Al Fiyatı {currencySymbol})
              </label>
              <input
                type="number"
                step="any"
                value={tpInput}
                onChange={(e) => setTpInput(e.target.value)}
                placeholder="Opsiyonel"
                className="w-full bg-[#0B1722] border border-[#2EE59D]/35 rounded-xl px-3.5 py-2.5 font-mono text-sm text-[#2EE59D] tabular-nums focus:outline-none focus:border-[#2EE59D]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#FB923C] mb-1.5">
                Stop-Loss (Zarar Durdur {currencySymbol})
              </label>
              <input
                type="number"
                step="any"
                value={slInput}
                onChange={(e) => setSlInput(e.target.value)}
                placeholder="Opsiyonel"
                className="w-full bg-[#0B1722] border border-[#FB923C]/35 rounded-xl px-3.5 py-2.5 font-mono text-sm text-[#FB923C] tabular-nums focus:outline-none focus:border-[#FB923C]"
              />
            </div>
          </div>

          {/* Position Sizing 1%-2% Rule Helper */}
          <div className="pt-3 border-t border-[#1E3648] space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#9DB3C5]">Kasa Risk Bütçesi (%1-%5 Kuralı)</span>
              <span className="font-mono font-semibold text-[#F8D57E] tabular-nums">
                %{accountRiskPct} · {formatMoney(maxRiskBudgetTry, state.currency, state.usdTryRate, true)}
              </span>
            </div>
            <input
              type="range"
              min={0.5}
              max={10}
              step={0.5}
              value={accountRiskPct}
              onChange={(e) => setAccountRiskPct(Number(e.target.value))}
              className="w-full accent-[#2EE59D] cursor-pointer"
            />
            {slDistancePct > 0.05 && (
              <div className="text-xs text-[#9DB3C5] flex items-center justify-between">
                <span>Stop-Loss mesafesine göre önerilen güvenli teminat:</span>
                <button
                  onClick={() =>
                    setMarginInput(
                      String(Math.max(1, Math.round(recommendedMargin / currencyRate)))
                    )
                  }
                  className="font-mono font-semibold text-[#2EE59D] hover:underline cursor-pointer tabular-nums"
                >
                  {formatMoney(recommendedMargin, state.currency, state.usdTryRate, true)} (Uygula)
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Output & Analytics Panel */}
        <div className="xl:col-span-7 space-y-5">
          {/* Primary Liquidation Readout Card */}
          <div className="surface-panel rounded-2xl p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-[#9DB3C5]">
                  Tahmini Zorunlu Tasfiye (Likidasyon) Fiyatı
                </div>
                <div className="mt-1 font-mono text-3xl lg:text-4xl font-bold text-[#F25C66] tabular-nums">
                  {formatPrice(result.liquidationPrice, state.currency, state.usdTryRate)}
                </div>
                <div className="mt-1.5 text-xs text-[#A9BED0] flex flex-wrap items-center gap-2">
                  <span>
                    Girişten Uzaklık:{' '}
                    <strong className="font-mono text-[#F8FAFC] tabular-nums">
                      %{result.distanceToLiqPct.toFixed(2)}
                    </strong>
                  </span>
                  <span>·</span>
                  <span>
                    Sürdürme Oranı (MMR):{' '}
                    <strong className="font-mono text-[#F8FAFC] tabular-nums">
                      %{(result.maintenanceMarginRate * 100).toFixed(2)}
                    </strong>
                  </span>
                  <span>·</span>
                  <span>
                    Risk Sınıfı:{' '}
                    <strong
                      className={
                        result.riskLevel === 'Kritik'
                          ? 'text-[#F25C66]'
                          : result.riskLevel === 'Yüksek'
                          ? 'text-[#FB923C]'
                          : result.riskLevel === 'Orta'
                          ? 'text-[#F8D57E]'
                          : 'text-[#2EE59D]'
                      }
                    >
                      {result.riskLevel}
                    </strong>
                  </span>
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs text-[#9DB3C5]">Toplam Pozisyon Hacmi</div>
                <div className="font-mono text-xl font-bold text-[#F8FAFC] tabular-nums mt-0.5">
                  {formatMoney(result.positionSizeNotional, state.currency, state.usdTryRate, true)}
                </div>
                <div className="text-xs font-mono text-[#8BA3B8] tabular-nums mt-0.5">
                  {result.quantity.toFixed(4)} {selectedSymbol} · Komisyon ~
                  {formatMoney(result.estimatedFee, state.currency, state.usdTryRate, true)}
                </div>
              </div>
            </div>

            {/* Leverage Stress Meter Bar */}
            <div className="mt-5">
              <div className="flex justify-between text-[11px] text-[#8BA3B8] mb-1.5">
                <span>Güvenli (1x–5x)</span>
                <span>Dengeli (10x–20x)</span>
                <span>Agresif (50x)</span>
                <span>Kritik Likidasyon Riski (100x–125x)</span>
              </div>
              <div className="h-2.5 w-full bg-[#09151F] rounded-full overflow-hidden border border-[#1B3142]">
                <div
                  className="h-full rounded-full transition-all duration-200"
                  style={{
                    width: `${riskBarWidth}%`,
                    background:
                      leverage >= 50
                        ? 'linear-gradient(90deg, #F8D57E, #F25C66)'
                        : leverage >= 15
                        ? 'linear-gradient(90deg, #2EE59D, #F8D57E)'
                        : '#2EE59D',
                  }}
                />
              </div>
            </div>

            {/* Warning if SL is beyond Liquidation */}
            {result.isSlAfterLiq && (
              <div className="mt-4 p-3.5 rounded-xl bg-[#2F161E] border border-[#F25C66]/40 flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-[#F25C66] shrink-0 mt-0.5" />
                <div className="text-xs text-[#FCA5A5] leading-relaxed">
                  <strong>Kritik Uyarı:</strong> Belirlediğin Stop-Loss fiyatı likidasyon fiyatının
                  gerisinde kalıyor! Fiyat Stop-Loss emrine ulaşamadan önce pozisyonun zorunlu tasfiye
                  (likidasyon) olacaktır. Kaldıracı düşür veya Stop-Loss&apos;u giriş fiyatına yaklaştır.
                </div>
              </div>
            )}

            {/* TP / SL Simulation Results */}
            <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3 pt-4 border-t border-[#1E3648]">
              <div className="p-3.5 rounded-xl bg-[#0D1E2A] border border-[#1E3648]">
                <div className="text-xs text-[#9DB3C5] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2EE59D]" />
                  Take-Profit (Kâr Al)
                </div>
                <div className="mt-1.5 font-mono text-lg font-bold text-[#2EE59D] tabular-nums">
                  {result.tpPnl !== undefined
                    ? `${result.tpPnl >= 0 ? '+' : ''}${formatMoney(
                        result.tpPnl,
                        state.currency,
                        state.usdTryRate,
                        true
                      )}`
                    : 'Belirtilmedi'}
                </div>
                <div className="text-xs font-mono text-[#8BA3B8] tabular-nums mt-0.5">
                  {result.tpRoePct !== undefined
                    ? `ROE: ${result.tpRoePct >= 0 ? '+' : ''}%${result.tpRoePct.toFixed(1)}`
                    : '—'}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0D1E2A] border border-[#1E3648]">
                <div className="text-xs text-[#9DB3C5] flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#FB923C]" />
                  Stop-Loss (Zarar Durdur)
                </div>
                <div className="mt-1.5 font-mono text-lg font-bold text-[#F25C66] tabular-nums">
                  {result.slPnl !== undefined
                    ? formatMoney(result.slPnl, state.currency, state.usdTryRate, true)
                    : 'Belirtilmedi'}
                </div>
                <div className="text-xs font-mono text-[#8BA3B8] tabular-nums mt-0.5">
                  {result.slRoePct !== undefined
                    ? `ROE: %${result.slRoePct.toFixed(1)}`
                    : '—'}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0D1E2A] border border-[#1E3648]">
                <div className="text-xs text-[#9DB3C5]">Risk / Ödül Oranı (R:R)</div>
                <div className="mt-1.5 font-mono text-lg font-bold text-[#F8D57E] tabular-nums">
                  {result.riskRewardRatio !== undefined
                    ? `1 : ${result.riskRewardRatio.toFixed(2)}`
                    : '—'}
                </div>
                <div className="text-xs text-[#8BA3B8] mt-0.5">
                  {result.riskRewardRatio !== undefined
                    ? result.riskRewardRatio >= 2
                      ? 'Profesyonel kurulum (≥ 1:2)'
                      : result.riskRewardRatio >= 1
                      ? 'Orta düzey oran'
                      : 'Düşük R:R — hedefi gözden geçir'
                    : 'TP ve SL giriniz'}
                </div>
              </div>
            </div>
          </div>

          {/* Price Change Stress-Test Scenario Table */}
          <div className="surface-panel rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-base font-display font-semibold text-[#F8FAFC]">
                  Fiyat Hareketi Stres Testi Matrisi
                </h3>
                <p className="text-xs text-[#8BA3B8]">
                  Fiyat giriş seviyesinden farklı yüzdelerde hareket ederse pozisyonun ne durumda olur?
                </p>
              </div>
              {simulatedCount > 0 && (
                <span className="text-xs text-[#2EE59D] font-mono tabular-nums">
                  Kaydedilen simülasyon: {state.calculatorRuns}
                </span>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#1E3648] text-[11px] font-semibold text-[#8BA3B8]">
                    <th className="py-2 pr-3">Fiyat Değişimi</th>
                    <th className="py-2 px-3 text-right">Simüle Fiyat</th>
                    <th className="py-2 px-3 text-right">Tahmini K/Z</th>
                    <th className="py-2 px-3 text-right">ROE (%)</th>
                    <th className="py-2 pl-3 text-right">Durum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#182C3C] text-xs font-mono tabular-nums">
                  {scenarioSteps.map((pct) => {
                    const simPrice = parsedEntry * (1 + pct / 100);
                    const isLiq =
                      side === 'LONG'
                        ? simPrice <= result.liquidationPrice
                        : simPrice >= result.liquidationPrice;
                    const diff =
                      side === 'LONG' ? simPrice - parsedEntry : parsedEntry - simPrice;
                    const pnl = isLiq ? -parsedMargin : diff * result.quantity;
                    const roe = isLiq ? -100 : (pnl / parsedMargin) * 100;

                    return (
                      <tr key={pct} className="hover:bg-[#152A3B]/60 transition-colors">
                        <td
                          className={`py-2.5 pr-3 font-semibold ${
                            pct > 0
                              ? 'text-[#2EE59D]'
                              : pct < 0
                              ? 'text-[#F25C66]'
                              : 'text-[#CBD5E1]'
                          }`}
                        >
                          {pct > 0 ? `+${pct}%` : `${pct}%`}
                        </td>
                        <td className="py-2.5 px-3 text-right text-[#E2EDF5]">
                          {formatPrice(simPrice, state.currency, state.usdTryRate)}
                        </td>
                        <td
                          className={`py-2.5 px-3 text-right font-semibold ${
                            isLiq
                              ? 'text-[#F25C66]'
                              : pnl > 0
                              ? 'text-[#2EE59D]'
                              : pnl < 0
                              ? 'text-[#F25C66]'
                              : 'text-[#8BA3B8]'
                          }`}
                        >
                          {pnl > 0 ? '+' : ''}
                          {formatMoney(pnl, state.currency, state.usdTryRate, true)}
                        </td>
                        <td
                          className={`py-2.5 px-3 text-right ${
                            roe > 0
                              ? 'text-[#2EE59D]'
                              : roe < 0
                              ? 'text-[#F25C66]'
                              : 'text-[#8BA3B8]'
                          }`}
                        >
                          {roe > 0 ? '+' : ''}%{roe.toFixed(1)}
                        </td>
                        <td className="py-2.5 pl-3 text-right font-sans">
                          {isLiq ? (
                            <span className="text-[#F25C66] font-semibold">Likide Olur</span>
                          ) : pct === 0 ? (
                            <span className="text-[#8BA3B8]">Giriş</span>
                          ) : pnl > 0 ? (
                            <span className="text-[#2EE59D]">Kârda</span>
                          ) : (
                            <span className="text-[#FB923C]">Zararda</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
