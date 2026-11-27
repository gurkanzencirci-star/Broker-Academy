import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Calculator,
  CheckCircle2,
  Shield,
  Target,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { GameEngine } from '../hooks/useGameEngine';
import { MarginMode, PositionSide } from '../types';
import {
  calculateLiquidationMetrics,
  formatInstrumentPrice,
  formatMoney,
  formatPct,
} from '../utils/formatters';
import { AssetIcon } from './AssetIcon';

interface ProRiskCalculatorModalProps {
  open: boolean;
  engine: GameEngine;
  initialSymbol?: string;
  onClose: () => void;
  onJumpToSymbol?: (symbol: string) => void;
}

const LEVERAGE_PRESETS = [1, 3, 5, 10, 20, 50, 100, 125];
const RISK_PCT_PRESETS = [1, 2, 3, 5];

export const ProRiskCalculatorModal: React.FC<ProRiskCalculatorModalProps> = ({
  open,
  engine,
  initialSymbol = 'BTC',
  onClose,
  onJumpToSymbol,
}) => {
  const { t } = useAppSettings();
  const { state, markets, marketMap } = engine;

  const [symbol, setSymbol] = useState(initialSymbol);
  const [side, setSide] = useState<PositionSide>('LONG');
  const [marginMode, setMarginMode] = useState<MarginMode>('isolated');
  const [leverage, setLeverage] = useState<number>(10);
  const [marginTry, setMarginTry] = useState<number>(() =>
    Math.max(1_000, Math.round(Math.min(50_000, state.cashTry * 0.1) / 500) * 500)
  );
  const [tpPct, setTpPct] = useState<number>(4);
  const [slPct, setSlPct] = useState<number>(2);

  useEffect(() => {
    if (open && initialSymbol && marketMap[initialSymbol]) {
      setSymbol(initialSymbol);
    }
  }, [open, initialSymbol, marketMap]);

  const instrument = marketMap[symbol] ?? markets[0];
  const entryPrice = instrument?.priceTry ?? 1;

  const targetTpPrice = useMemo(() => {
    const mult = side === 'LONG' ? 1 + tpPct / 100 : Math.max(0.01, 1 - tpPct / 100);
    return entryPrice * mult;
  }, [entryPrice, side, tpPct]);

  const targetSlPrice = useMemo(() => {
    const mult = side === 'LONG' ? Math.max(0.01, 1 - slPct / 100) : 1 + slPct / 100;
    return entryPrice * mult;
  }, [entryPrice, side, slPct]);

  const calc = useMemo(() => {
    return calculateLiquidationMetrics({
      side,
      entryPrice,
      leverage,
      margin: Math.max(100, marginTry),
      marginMode,
      walletBalance: Math.max(marginTry, state.cashTry),
      takeProfit: targetTpPrice,
      stopLoss: targetSlPrice,
    });
  }, [side, entryPrice, leverage, marginTry, marginMode, state.cashTry, targetTpPrice, targetSlPrice]);

  if (!open || !instrument) return null;

  const tpPnlVal = calc.tpPnl ?? 0;
  const tpRoeVal = calc.tpRoePct ?? 0;
  const slPnlVal = calc.slPnl ?? 0;
  const accountRiskPct =
    state.cashTry > 0 ? Math.abs((slPnlVal / state.cashTry) * 100) : 0;
  const rrRatio = calc.riskRewardRatio ?? 0;
  const isHealthyRR = rrRatio >= 1.8;
  const isDangerLiq = calc.distanceToLiqPct < 2.2;

  const applyAccountRiskRule = (pct: number) => {
    // Size margin so that hitting Stop-Loss risks approximately pct% of available cash
    const maxLossBudget = Math.max(500, (state.cashTry * pct) / 100);
    const lossPerMarginUnit = Math.max(0.01, (slPct / 100) * leverage);
    const idealMargin = Math.min(state.cashTry, Math.max(500, Math.round(maxLossBudget / lossPerMarginUnit / 100) * 100));
    setMarginTry(idealMargin);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-2xl bg-[#0D111A] border border-white/12 shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-white/[0.08] bg-[#101622] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl gold-gradient text-[#07090D] flex items-center justify-center shrink-0">
              <Calculator className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display font-extrabold text-lg text-white truncate">
                {t('Kurumsal Pozisyon, Risk & Likidasyon Hesaplayıcı', 'Institutional Position, Risk & Liquidation Calculator')}
              </h2>
              <p className="text-xs text-[#9AA5B6] truncate">
                {t(
                  'İşlem açmadan önce kesin likidasyon fiyatını, K/Z oranını ve kasa riskini hesapla',
                  'Calculate exact liquidation price, R:R ratio and account risk before placing an order'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 hover:text-white flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Kapat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 max-h-[82vh] overflow-y-auto">
          {/* LEFT 6 COLS: Inputs */}
          <div className="lg:col-span-6 space-y-4">
            {/* Instrument Picker */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-300">
                {t('Enstrüman Seçimi', 'Instrument')}
              </label>
              <div className="flex items-center gap-2.5 bg-[#090D14] border border-white/10 rounded-xl px-3 py-2">
                <AssetIcon symbol={instrument.symbol} category={instrument.category} size="sm" />
                <select
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value)}
                  className="flex-1 bg-transparent text-sm font-bold text-white focus:outline-none cursor-pointer"
                >
                  {markets.slice(0, 60).map((m) => (
                    <option key={m.symbol} value={m.symbol} className="bg-[#0D111A] text-white">
                      {m.symbol} — {m.name} ({formatInstrumentPrice(m.priceTry, m, state.currency, state.usdTryRate)})
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center justify-between text-xs font-mono text-[#9AA5B6] px-1">
                <span>
                  {t('Anlık Fiyat', 'Live Price')}:{' '}
                  <strong className="text-white">
                    {formatInstrumentPrice(entryPrice, instrument, state.currency, state.usdTryRate)}
                  </strong>
                </span>
                <span className={instrument.change24h >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'}>
                  24s {formatPct(instrument.change24h)}
                </span>
              </div>
            </div>

            {/* Side & Margin Mode */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#090D14] border border-white/10">
                <button
                  type="button"
                  onClick={() => setSide('LONG')}
                  className={`py-2 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1 cursor-pointer transition-all ${
                    side === 'LONG'
                      ? 'bg-[#0ECB81] text-[#07140E]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  LONG
                </button>
                <button
                  type="button"
                  onClick={() => setSide('SHORT')}
                  className={`py-2 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1 cursor-pointer transition-all ${
                    side === 'SHORT'
                      ? 'bg-[#F6465D] text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <TrendingDown className="w-3.5 h-3.5" />
                  SHORT
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#090D14] border border-white/10">
                <button
                  type="button"
                  onClick={() => setMarginMode('isolated')}
                  className={`py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                    marginMode === 'isolated'
                      ? 'bg-[#1D273A] text-[#FCD535] border border-[#FCD535]/40'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {t('İzole', 'Isolated')}
                </button>
                <button
                  type="button"
                  onClick={() => setMarginMode('cross')}
                  className={`py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                    marginMode === 'cross'
                      ? 'bg-[#1D273A] text-[#FCD535] border border-[#FCD535]/40'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {t('Çapraz', 'Cross')}
                </button>
              </div>
            </div>

            {/* Margin Input + Account Risk Presets */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-bold text-slate-300">
                  {t('Teminat Tutarı (₺)', 'Margin (₺)')}
                </label>
                <span className="font-mono text-[#9AA5B6]">
                  {t('Kasa', 'Cash')}: {formatMoney(state.cashTry, state.currency, state.usdTryRate, true)}
                </span>
              </div>
              <input
                type="number"
                min={100}
                step={500}
                value={marginTry}
                onChange={(e) => setMarginTry(Math.max(100, Number(e.target.value) || 0))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090D14] border border-white/10 text-white font-mono font-bold text-sm focus:border-[#FCD535]/60 focus:outline-none"
              />
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="text-[11px] text-[#9AA5B6] mr-1">
                  {t('Kasa Riski Kuralı:', 'Risk Rule:')}
                </span>
                {RISK_PCT_PRESETS.map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => applyAccountRiskRule(pct)}
                    className="px-2 py-1 rounded-lg bg-[#141B29] hover:bg-[#1E283D] border border-white/10 text-[11px] font-mono font-bold text-[#FCD535] cursor-pointer"
                  >
                    %{pct} {t('Risk', 'Risk')}
                  </button>
                ))}
              </div>
            </div>

            {/* Leverage Slider & Presets */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label className="font-bold text-slate-300">{t('Kaldıraç', 'Leverage')}</label>
                <span className="font-mono font-extrabold text-sm text-[#FCD535]">{leverage}x</span>
              </div>
              <input
                type="range"
                min={1}
                max={125}
                value={leverage}
                onChange={(e) => setLeverage(Number(e.target.value))}
                className="w-full accent-[#FCD535] cursor-pointer"
              />
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-1">
                {LEVERAGE_PRESETS.map((lv) => (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => setLeverage(lv)}
                    className={`py-1 rounded-lg font-mono text-[11px] font-bold border cursor-pointer transition-colors ${
                      leverage === lv
                        ? 'bg-[#FCD535] text-[#07090D] border-[#FCD535]'
                        : 'bg-[#0A0E16] text-slate-300 border-white/10 hover:border-white/25'
                    }`}
                  >
                    {lv}x
                  </button>
                ))}
              </div>
            </div>

            {/* TP & SL Percentage Controls */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#0ECB81] flex items-center justify-between">
                  <span>{t('Kâr Al (TP %)', 'Take Profit %')}</span>
                  <span className="font-mono">+{tpPct}%</span>
                </label>
                <input
                  type="range"
                  min={0.5}
                  max={40}
                  step={0.5}
                  value={tpPct}
                  onChange={(e) => setTpPct(Number(e.target.value))}
                  className="w-full accent-[#0ECB81] cursor-pointer"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#F6465D] flex items-center justify-between">
                  <span>{t('Zarar Durdur (SL %)', 'Stop Loss %')}</span>
                  <span className="font-mono">-{slPct}%</span>
                </label>
                <input
                  type="range"
                  min={0.25}
                  max={25}
                  step={0.25}
                  value={slPct}
                  onChange={(e) => setSlPct(Number(e.target.value))}
                  className="w-full accent-[#F6465D] cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* RIGHT 6 COLS: Live Calculated Output */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-3.5">
            {/* Primary Liquidation Highlight */}
            <div
              className={`rounded-2xl p-4 border ${
                isDangerLiq
                  ? 'bg-[#F6465D]/12 border-[#F6465D]/45'
                  : 'bg-[#101624] border-white/10'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-300 flex items-center gap-1.5">
                  <AlertTriangle
                    className={`w-4 h-4 ${isDangerLiq ? 'text-[#F6465D]' : 'text-[#FCD535]'}`}
                  />
                  {t('Tahmini Likidasyon Fiyatı', 'Estimated Liquidation Price')}
                </span>
                <span
                  className={`font-mono font-bold ${
                    isDangerLiq ? 'text-[#F6465D]' : 'text-[#FCD535]'
                  }`}
                >
                  {t('Mesafe', 'Distance')}: %{calc.distanceToLiqPct.toFixed(2)}
                </span>
              </div>
              <div className="font-mono font-extrabold text-2xl text-white tabular-nums mt-1.5">
                {calc.liquidationPrice > 0
                  ? formatInstrumentPrice(calc.liquidationPrice, instrument, state.currency, state.usdTryRate)
                  : t('Likidasyon Yok (1x)', 'No Liquidation (1x)')}
              </div>
              <div className="text-xs text-[#9AA5B6] mt-1">
                {t('Pozisyon Hacmi', 'Notional Size')}:{' '}
                <strong className="text-white font-mono">
                  {formatMoney(calc.positionSizeNotional, state.currency, state.usdTryRate, true)}
                </strong>{' '}
                · {t('Adet', 'Qty')}:{' '}
                <strong className="text-white font-mono">
                  {calc.quantity < 1 ? calc.quantity.toFixed(5) : calc.quantity.toFixed(2)} {instrument.symbol}
                </strong>
              </div>
            </div>

            {/* TP / SL / R:R Cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#0B1714] border border-[#0ECB81]/30 p-3.5">
                <div className="text-xs font-bold text-[#0ECB81] flex items-center gap-1">
                  <Target className="w-3.5 h-3.5" />
                  {t('Hedef Kâr (TP)', 'Target Profit')}
                </div>
                <div className="font-mono font-extrabold text-lg text-[#0ECB81] tabular-nums mt-1">
                  +{formatMoney(tpPnlVal, state.currency, state.usdTryRate, true)}
                </div>
                <div className="text-[11px] font-mono text-emerald-200/80 mt-0.5">
                  ROE: +{tpRoeVal.toFixed(1)}% · @
                  {formatInstrumentPrice(targetTpPrice, instrument, state.currency, state.usdTryRate)}
                </div>
              </div>

              <div className="rounded-xl bg-[#1A0D12] border border-[#F6465D]/30 p-3.5">
                <div className="text-xs font-bold text-[#F6465D] flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5" />
                  {t('Maks. Zarar (SL)', 'Max Stop Loss')}
                </div>
                <div className="font-mono font-extrabold text-lg text-[#F6465D] tabular-nums mt-1">
                  {formatMoney(slPnlVal, state.currency, state.usdTryRate, true)}
                </div>
                <div className="text-[11px] font-mono text-rose-200/80 mt-0.5">
                  {t('Kasa Riski', 'Account Risk')}: %{accountRiskPct.toFixed(2)} · @
                  {formatInstrumentPrice(targetSlPrice, instrument, state.currency, state.usdTryRate)}
                </div>
              </div>
            </div>

            {/* Risk / Reward Verdict */}
            <div className="rounded-xl bg-[#0A0E16] border border-white/[0.08] p-3.5 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs text-[#9AA5B6]">
                  {t('Risk / Ödül Oranı (R:R)', 'Risk / Reward Ratio (R:R)')}
                </div>
                <div className="font-mono font-extrabold text-xl text-white mt-0.5">
                  1 : {rrRatio.toFixed(2)}
                </div>
              </div>
              <div
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border ${
                  isHealthyRR
                    ? 'bg-[#0ECB81]/15 text-[#0ECB81] border-[#0ECB81]/40'
                    : 'bg-amber-500/15 text-[#FCD535] border-amber-400/40'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isHealthyRR
                  ? t('Kurumsal Standart (≥ 1:1.8)', 'Institutional Grade')
                  : t('R:R Oranını Yükselt', 'Improve R:R')}
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex items-center gap-2.5 pt-1">
              {onJumpToSymbol && (
                <button
                  type="button"
                  onClick={() => {
                    onJumpToSymbol(instrument.symbol);
                    onClose();
                  }}
                  className="flex-1 py-3 px-4 rounded-xl gold-gradient text-[#07090D] font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer hover:brightness-105 transition-all"
                >
                  <span>{t(`${instrument.symbol} Terminaline Aktar`, `Open ${instrument.symbol} in Terminal`)}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="py-3 px-4 rounded-xl bg-[#161E2E] hover:bg-[#1E283D] border border-white/10 text-sm font-bold text-slate-200 cursor-pointer"
              >
                {t('Kapat', 'Close')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
