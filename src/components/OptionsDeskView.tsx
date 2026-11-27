import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Clock,
  Layers,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { formatMoney, formatPct, formatPrice } from '../utils/formatters';
import {
  OptionType,
  estimateImpliedVolPct,
  evaluateOptionContract,
  priceBlackScholes,
} from '../utils/optionsPricing';
import { AssetIcon } from './AssetIcon';

interface OptionsDeskViewProps {
  engine: GameEngine;
  initialSymbol?: string;
  onJumpToSymbol?: (symbol: string) => void;
}

const OPTION_UNDERLYINGS = [
  'BTC',
  'ETH',
  'SOL',
  'THYAO',
  'ASELS',
  'NVDA',
  'AAPL',
  'GAUTRY',
  'BIST100',
  'USDTRY',
];

const STRIKE_OFFSETS = [-0.1, -0.05, -0.025, 0, 0.025, 0.05, 0.1];
const EXPIRY_OPTIONS = [1, 3, 7, 14, 30] as const;
const BUDGET_PRESETS = [10_000, 25_000, 50_000, 100_000];

export const OptionsDeskView: React.FC<OptionsDeskViewProps> = ({
  engine,
  initialSymbol = 'BTC',
  onJumpToSymbol,
}) => {
  const {
    state,
    markets,
    marketMap,
    optionsPortfolioValueTry,
    buyOptionContract,
    closeOptionContract,
  } = engine;
  const { t } = useAppSettings();

  const defaultSym = OPTION_UNDERLYINGS.includes(initialSymbol) ? initialSymbol : 'BTC';
  const [symbol, setSymbol] = useState<string>(defaultSym);
  const [optionType, setOptionType] = useState<OptionType>('CALL');
  const [expiryDays, setExpiryDays] = useState<number>(7);
  const [strikeIdx, setStrikeIdx] = useState<number>(3); // ATM default
  const [premiumBudgetTry, setPremiumBudgetTry] = useState<number>(25_000);

  const instrument = marketMap[symbol] ?? markets[0];
  const spotTry = instrument?.priceTry ?? 100;
  const ivPct = useMemo(
    () => (instrument ? estimateImpliedVolPct(instrument) : 45),
    [instrument]
  );

  // Build 7-strike dual Call/Put live chain around spot price
  const chainRows = useMemo(() => {
    return STRIKE_OFFSETS.map((offset, idx) => {
      const rawStrike = spotTry * (1 + offset);
      // Clean rounding relative to asset price scale
      const strike =
        rawStrike >= 100_000
          ? Math.round(rawStrike / 500) * 500
          : rawStrike >= 1_000
          ? Math.round(rawStrike / 10) * 10
          : rawStrike >= 50
          ? Math.round(rawStrike * 2) / 2
          : Number(rawStrike.toFixed(2));

      const call = priceBlackScholes({
        type: 'CALL',
        spot: spotTry,
        strike,
        daysToExpiry: expiryDays,
        ivPct,
      });
      const put = priceBlackScholes({
        type: 'PUT',
        spot: spotTry,
        strike,
        daysToExpiry: expiryDays,
        ivPct,
      });

      return { idx, offset, strike, call, put };
    });
  }, [spotTry, expiryDays, ivPct]);

  const activeRow = chainRows[strikeIdx] ?? chainRows[3];
  const activePricing = optionType === 'CALL' ? activeRow.call : activeRow.put;

  const contractQty = Math.max(0.001, premiumBudgetTry / Math.max(1e-6, activePricing.price));
  const notionalExposureTry = contractQty * spotTry;
  const effectiveLeverage = notionalExposureTry / Math.max(1, premiumBudgetTry);
  const breakevenTry =
    optionType === 'CALL'
      ? activeRow.strike + activePricing.price
      : Math.max(0, activeRow.strike - activePricing.price);
  const breakevenDistPct = ((breakevenTry - spotTry) / Math.max(1e-6, spotTry)) * 100;

  // Live Interactive SVG Payoff Diagram at Expiry (-22% to +22% spot range)
  const payoffSvg = useMemo(() => {
    const W = 540;
    const H = 190;
    const padX = 22;
    const padY = 20;
    const steps = 44;
    const minS = spotTry * 0.78;
    const maxS = spotTry * 1.22;

    const samples = Array.from({ length: steps + 1 }, (_, i) => {
      const s = minS + ((maxS - minS) * i) / steps;
      const intrinsicUnit =
        optionType === 'CALL'
          ? Math.max(0, s - activeRow.strike)
          : Math.max(0, activeRow.strike - s);
      const netPnl = intrinsicUnit * contractQty - premiumBudgetTry;
      return { s, netPnl };
    });

    const minPnl = Math.min(-premiumBudgetTry * 1.25, ...samples.map((p) => p.netPnl));
    const maxPnl = Math.max(premiumBudgetTry * 1.4, ...samples.map((p) => p.netPnl));
    const pnlSpan = Math.max(1, maxPnl - minPnl);

    const toX = (s: number) => padX + ((s - minS) / Math.max(1e-6, maxS - minS)) * (W - padX * 2);
    const toY = (pnl: number) => H - padY - ((pnl - minPnl) / pnlSpan) * (H - padY * 2);

    const zeroY = toY(0);
    const spotX = toX(spotTry);
    const strikeX = toX(activeRow.strike);
    const beX = toX(Math.min(maxS, Math.max(minS, breakevenTry)));

    const linePath = samples
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(pt.s).toFixed(1)} ${toY(pt.netPnl).toFixed(1)}`)
      .join(' ');

    // Profit area (above zero line) and Loss area (below zero line)
    const profitPts = samples.map((pt) => ({
      x: toX(pt.s),
      y: Math.min(zeroY, toY(pt.netPnl)),
    }));
    const profitArea =
      `M ${profitPts[0].x.toFixed(1)} ${zeroY.toFixed(1)} ` +
      profitPts.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') +
      ` L ${profitPts[profitPts.length - 1].x.toFixed(1)} ${zeroY.toFixed(1)} Z`;

    const lossPts = samples.map((pt) => ({
      x: toX(pt.s),
      y: Math.max(zeroY, toY(pt.netPnl)),
    }));
    const lossArea =
      `M ${lossPts[0].x.toFixed(1)} ${zeroY.toFixed(1)} ` +
      lossPts.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') +
      ` L ${lossPts[lossPts.length - 1].x.toFixed(1)} ${zeroY.toFixed(1)} Z`;

    return { W, H, padX, padY, zeroY, spotX, strikeX, beX, linePath, profitArea, lossArea, minS, maxS };
  }, [spotTry, optionType, activeRow.strike, contractQty, premiumBudgetTry, breakevenTry]);

  const evaluatedContracts = useMemo(() => {
    return (state.optionContracts ?? []).map((opt) => {
      const m = marketMap[opt.symbol];
      const liveSpot = m ? m.priceTry : opt.spotAtEntryTry;
      const res = evaluateOptionContract(opt, liveSpot, state.day);
      return { opt, liveSpot, ...res };
    });
  }, [state.optionContracts, state.day, marketMap]);

  const totalOptionPnlTry = evaluatedContracts.reduce((s, c) => s + c.pnlTry, 0);

  const handleBuyOption = () => {
    if (!instrument) return;
    buyOptionContract({
      symbol: instrument.symbol,
      type: optionType,
      strikePriceTry: activeRow.strike,
      unitPremiumTry: activePricing.price,
      contracts: contractQty,
      impliedVolPct: ivPct,
      expiryDays,
    });
  };

  return (
    <div className="space-y-5 animate-page-enter">
      {/* Institutional Options & Derivatives Desk Photographic Hero */}
      <div className="media-hero-dark relative rounded-2xl overflow-hidden border border-[#2B3139] min-h-[176px] flex items-end shadow-lg">
        <img
          src={APP_IMAGES.optionsDesk}
          alt="Opsiyon ve Varant İşlem Masası"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-52"
        />
        <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/84 to-[#0B0E11]/45" />

        <div className="relative z-10 w-full p-5 sm:p-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#FCD535] flex items-center gap-1.5">
              <Layers className="w-4 h-4" />
              {t(
                'Black-Scholes Canlı Opsiyon & BIST Varant Masası',
                'Live Black-Scholes Options & Warrants Desk'
              )}
            </div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white mt-1">
              {t(
                'Sınırlı Risk, Yüksek Kaldıraçlı Alım (Call) & Satım (Put) Kontratları',
                'Defined-Risk Call & Put Contracts with Live Greeks'
              )}
            </h2>
            <p className="text-xs text-[#EAECEF]/85 mt-1">
              {t(
                'Likidasyon riski olmadan sadece ödediğin prim kadar riske gir. Gerçek spot fiyatlarla canlı Delta, Gamma, Theta ve Vega hesaplaması.',
                'Trade with zero liquidation risk — max loss is strictly capped at premium paid, priced live via Black-Scholes.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 font-mono tabular-nums shrink-0">
            <div className="px-3 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-md">
              <div className="font-sans text-[10px] text-[#B7BDC6]">
                {t('Zımni Volatilite', 'Implied Vol (IV)')}
              </div>
              <div className="text-sm font-extrabold text-[#FCD535]">%{ivPct}</div>
            </div>
            <div className="px-3 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-md">
              <div className="font-sans text-[10px] text-[#B7BDC6]">
                {t('Açık Kontrat', 'Open Contracts')}
              </div>
              <div className="text-sm font-extrabold text-white">
                {evaluatedContracts.length} ·{' '}
                {formatMoney(optionsPortfolioValueTry, state.currency, state.usdTryRate, true)}
              </div>
            </div>
            <div className="px-3 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-md">
              <div className="font-sans text-[10px] text-[#B7BDC6]">
                {t('Canlı Opsiyon K/Z', 'Live Option PnL')}
              </div>
              <div
                className={`text-sm font-extrabold ${
                  totalOptionPnlTry >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                }`}
              >
                {totalOptionPnlTry >= 0 ? '+' : ''}
                {formatMoney(totalOptionPnlTry, state.currency, state.usdTryRate, true)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Underlying Asset Strip + Expiry Selector */}
      <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          {OPTION_UNDERLYINGS.map((sym) => {
            const m = marketMap[sym];
            if (!m) return null;
            const active = sym === symbol;
            return (
              <button
                key={sym}
                type="button"
                onClick={() => {
                  setSymbol(sym);
                  setStrikeIdx(3);
                }}
                className={`px-3 py-2 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer shrink-0 ${
                  active
                    ? 'gold-gradient text-[#0B0E11] border-[#FCD535]'
                    : 'bg-[#0B0E11] border-[#2B3139] text-[#EAECEF] hover:border-[#FCD535]/60'
                }`}
              >
                <AssetIcon symbol={sym} category={m.category} size="xs" />
                <div className="leading-tight font-mono tabular-nums">
                  <div className="font-sans text-xs font-extrabold">{sym}</div>
                  <div
                    className={`text-[10px] font-bold ${
                      active
                        ? 'text-[#0B0E11]/80'
                        : m.change24h >= 0
                        ? 'text-[#0ECB81]'
                        : 'text-[#F6465D]'
                    }`}
                  >
                    {formatPct(m.change24h)}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Clock className="w-3.5 h-3.5 text-[#FCD535]" />
          <span className="text-[11px] font-semibold text-[#848E9C] mr-1">
            {t('Vade:', 'Expiry:')}
          </span>
          {EXPIRY_OPTIONS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setExpiryDays(d)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                expiryDays === d
                  ? 'bg-[#FCD535] text-[#0B0E11]'
                  : 'bg-[#0B0E11] border border-[#2B3139] text-[#EAECEF] hover:border-[#FCD535]/50'
              }`}
            >
              {d}G
            </button>
          ))}
        </div>
      </div>

      {/* Main 12-Col Options Chain + Payoff & Order Ticket */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left 7 Cols: Live Call / Put Options Chain Matrix */}
        <div className="xl:col-span-7 bg-[#181A20] border border-[#2B3139] rounded-2xl p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <AssetIcon symbol={instrument.symbol} category={instrument.category} size="sm" />
              <div>
                <h3 className="font-display font-bold text-base text-white">
                  {instrument.symbol} · {instrument.name} Opsiyon Zinciri ({expiryDays} Gün)
                </h3>
                <div className="text-xs text-[#848E9C] font-mono tabular-nums">
                  {t('Canlı Spot:', 'Live Spot:')}{' '}
                  <strong className="text-[#FCD535]">
                    {formatPrice(spotTry, state.currency, state.usdTryRate)}
                  </strong>{' '}
                  · IV %{ivPct}
                </div>
              </div>
            </div>
            {onJumpToSymbol && (
              <button
                type="button"
                onClick={() => onJumpToSymbol(instrument.symbol)}
                className="px-3 py-1.5 rounded-lg bg-[#0B0E11] border border-[#2B3139] hover:border-[#FCD535] text-xs font-semibold text-[#FCD535] flex items-center gap-1 cursor-pointer"
              >
                {t('Grafiği Aç', 'Open Chart')}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono tabular-nums border-collapse">
              <thead>
                <tr className="border-b border-[#2B3139] text-[10px] font-sans text-[#848E9C]">
                  <th className="py-2 px-2 text-left text-[#0ECB81]">CALL Δ</th>
                  <th className="py-2 px-2 text-right text-[#0ECB81]">CALL PRİM</th>
                  <th className="py-2 px-3 text-center text-[#FCD535]">STRIKE (KULLANIM)</th>
                  <th className="py-2 px-2 text-left text-[#F6465D]">PUT PRİM</th>
                  <th className="py-2 px-2 text-right text-[#F6465D]">PUT Δ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2B3139]/60">
                {chainRows.map((row) => {
                  const isAtm = row.idx === 3;
                  const callSelected = strikeIdx === row.idx && optionType === 'CALL';
                  const putSelected = strikeIdx === row.idx && optionType === 'PUT';

                  return (
                    <tr
                      key={row.idx}
                      className={isAtm ? 'bg-[#FCD535]/6' : 'hover:bg-[#1E2329]/50'}
                    >
                      {/* Call Delta */}
                      <td className="py-2 px-2 text-left">
                        <button
                          type="button"
                          onClick={() => {
                            setStrikeIdx(row.idx);
                            setOptionType('CALL');
                          }}
                          className={`w-full text-left px-2 py-1 rounded-lg cursor-pointer transition-colors ${
                            callSelected
                              ? 'bg-[#0ECB81] text-[#0B0E11] font-extrabold'
                              : 'text-[#0ECB81] hover:bg-[#0ECB81]/15'
                          }`}
                        >
                          +{row.call.delta.toFixed(2)}
                        </button>
                      </td>

                      {/* Call Premium */}
                      <td className="py-2 px-2 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setStrikeIdx(row.idx);
                            setOptionType('CALL');
                          }}
                          className={`w-full text-right px-2 py-1 rounded-lg cursor-pointer transition-colors ${
                            callSelected
                              ? 'bg-[#0ECB81]/20 border border-[#0ECB81] text-white font-bold'
                              : 'text-[#EAECEF] hover:bg-[#0ECB81]/10'
                          }`}
                        >
                          <div>{formatPrice(row.call.price, state.currency, state.usdTryRate)}</div>
                          <div className="text-[9px] text-[#848E9C]">{row.call.moneyness}</div>
                        </button>
                      </td>

                      {/* Center Strike */}
                      <td className="py-2 px-3 text-center">
                        <div className="font-extrabold text-white">
                          {formatPrice(row.strike, state.currency, state.usdTryRate)}
                        </div>
                        <div className="text-[10px] text-[#FCD535]">
                          {isAtm
                            ? 'ATM (Başabaş)'
                            : `${row.offset > 0 ? '+' : ''}${(row.offset * 100).toFixed(1)}%`}
                        </div>
                      </td>

                      {/* Put Premium */}
                      <td className="py-2 px-2 text-left">
                        <button
                          type="button"
                          onClick={() => {
                            setStrikeIdx(row.idx);
                            setOptionType('PUT');
                          }}
                          className={`w-full text-left px-2 py-1 rounded-lg cursor-pointer transition-colors ${
                            putSelected
                              ? 'bg-[#F6465D]/20 border border-[#F6465D] text-white font-bold'
                              : 'text-[#EAECEF] hover:bg-[#F6465D]/10'
                          }`}
                        >
                          <div>{formatPrice(row.put.price, state.currency, state.usdTryRate)}</div>
                          <div className="text-[9px] text-[#848E9C]">{row.put.moneyness}</div>
                        </button>
                      </td>

                      {/* Put Delta */}
                      <td className="py-2 px-2 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setStrikeIdx(row.idx);
                            setOptionType('PUT');
                          }}
                          className={`w-full text-right px-2 py-1 rounded-lg cursor-pointer transition-colors ${
                            putSelected
                              ? 'bg-[#F6465D] text-white font-extrabold'
                              : 'text-[#F6465D] hover:bg-[#F6465D]/15'
                          }`}
                        >
                          {row.put.delta.toFixed(2)}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Live SVG Payoff Curve at Expiry */}
          <div className="pt-2 border-t border-[#2B3139] space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-white flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-[#FCD535]" />
                {t('Vade Sonu Kâr / Zarar Eğrisi (Payoff Diagram)', 'Expiration Payoff Diagram')}
              </span>
              <span className="font-mono text-[11px] text-[#848E9C] tabular-nums">
                Başabaş (Breakeven):{' '}
                <strong className="text-[#FCD535]">
                  {formatPrice(breakevenTry, state.currency, state.usdTryRate)}
                </strong>{' '}
                ({breakevenDistPct >= 0 ? '+' : ''}
                {breakevenDistPct.toFixed(1)}%)
              </span>
            </div>

            <div className="rounded-xl bg-[#0B0E11] border border-[#2B3139] p-2">
              <svg viewBox={`0 0 ${payoffSvg.W} ${payoffSvg.H}`} className="w-full h-[185px]">
                {/* Zero PnL axis */}
                <line
                  x1={payoffSvg.padX}
                  x2={payoffSvg.W - payoffSvg.padX}
                  y1={payoffSvg.zeroY}
                  y2={payoffSvg.zeroY}
                  stroke="#474D57"
                  strokeWidth={1}
                />
                {/* Shaded Profit & Loss zones */}
                <path d={payoffSvg.profitArea} fill="rgba(14,203,129,0.22)" />
                <path d={payoffSvg.lossArea} fill="rgba(246,70,93,0.18)" />
                {/* Payoff Curve */}
                <path
                  d={payoffSvg.linePath}
                  fill="none"
                  stroke={optionType === 'CALL' ? '#0ECB81' : '#F6465D'}
                  strokeWidth={2.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Spot Price vertical line */}
                <line
                  x1={payoffSvg.spotX}
                  x2={payoffSvg.spotX}
                  y1={payoffSvg.padY}
                  y2={payoffSvg.H - payoffSvg.padY}
                  stroke="#FCD535"
                  strokeDasharray="3 3"
                  strokeWidth={1.3}
                />
                {/* Strike vertical line */}
                <line
                  x1={payoffSvg.strikeX}
                  x2={payoffSvg.strikeX}
                  y1={payoffSvg.padY}
                  y2={payoffSvg.H - payoffSvg.padY}
                  stroke="#38BDF8"
                  strokeDasharray="2 3"
                  strokeWidth={1}
                />
                {/* Breakeven marker dot */}
                <circle
                  cx={payoffSvg.beX}
                  cy={payoffSvg.zeroY}
                  r={4.5}
                  fill="#FCD535"
                  stroke="#0B0E11"
                  strokeWidth={1.5}
                />
                {/* Labels */}
                <text x={payoffSvg.padX} y={14} fill="#0ECB81" fontSize="9.5" fontWeight="700">
                  KÂR BÖLGESİ (+PnL)
                </text>
                <text
                  x={payoffSvg.W - payoffSvg.padX}
                  y={14}
                  textAnchor="end"
                  fill="#F6465D"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  MAX RİSK: -{formatMoney(premiumBudgetTry, state.currency, state.usdTryRate, true)}
                </text>
                <text
                  x={payoffSvg.spotX}
                  y={payoffSvg.H - 5}
                  textAnchor="middle"
                  fill="#FCD535"
                  fontSize="9"
                  fontWeight="700"
                >
                  Spot ({formatPrice(spotTry, state.currency, state.usdTryRate)})
                </text>
                <text x={payoffSvg.padX} y={payoffSvg.H - 5} fill="#848E9C" fontSize="8.5">
                  -22%
                </text>
                <text
                  x={payoffSvg.W - payoffSvg.padX}
                  y={payoffSvg.H - 5}
                  textAnchor="end"
                  fill="#848E9C"
                  fontSize="8.5"
                >
                  +22%
                </text>
              </svg>
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Institutional Order Ticket + Greeks Telemetry */}
        <div className="xl:col-span-5 bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#FCD535]">
                {instrument.symbol} · {expiryDays}G {optionType} KONTRATI
              </div>
              <h3 className="font-display font-extrabold text-lg text-white">
                Strike: {formatPrice(activeRow.strike, state.currency, state.usdTryRate)}
              </h3>
            </div>
            <span
              className={`px-2.5 py-1 rounded-lg font-mono text-xs font-extrabold ${
                activePricing.moneyness === 'ITM'
                  ? 'bg-[#0ECB81]/15 text-[#0ECB81]'
                  : activePricing.moneyness === 'ATM'
                  ? 'bg-[#FCD535]/15 text-[#FCD535]'
                  : 'bg-[#1E2329] text-[#B7BDC6]'
              }`}
            >
              {activePricing.moneyness}
            </span>
          </div>

          {/* Call vs Put Switch */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setOptionType('CALL')}
              className={`py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                optionType === 'CALL'
                  ? 'bg-[#0ECB81] text-[#0B0E11] shadow-md'
                  : 'bg-[#0B0E11] border border-[#2B3139] text-[#848E9C] hover:text-white'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              CALL (Yükseliş Hakkı)
            </button>
            <button
              type="button"
              onClick={() => setOptionType('PUT')}
              className={`py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                optionType === 'PUT'
                  ? 'bg-[#F6465D] text-white shadow-md'
                  : 'bg-[#0B0E11] border border-[#2B3139] text-[#848E9C] hover:text-white'
              }`}
            >
              <TrendingDown className="w-4 h-4" />
              PUT (Düşüş / Korunma)
            </button>
          </div>

          {/* 4 Live Black-Scholes Greeks */}
          <div className="grid grid-cols-4 gap-2 font-mono tabular-nums text-center">
            <div className="p-2.5 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
              <div className="font-sans text-[10px] text-[#848E9C]">Delta (Δ)</div>
              <div className="text-xs font-extrabold text-[#0ECB81] mt-0.5">
                {activePricing.delta.toFixed(2)}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
              <div className="font-sans text-[10px] text-[#848E9C]">Gamma (Γ)</div>
              <div className="text-xs font-extrabold text-[#38BDF8] mt-0.5">
                {(activePricing.gamma * spotTry).toFixed(2)}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
              <div className="font-sans text-[10px] text-[#848E9C]">Theta (Θ/g)</div>
              <div className="text-xs font-extrabold text-[#F6465D] mt-0.5">
                {((activePricing.thetaDaily / Math.max(1e-6, activePricing.price)) * 100).toFixed(1)}%
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
              <div className="font-sans text-[10px] text-[#848E9C]">Efektif Kald.</div>
              <div className="text-xs font-extrabold text-[#FCD535] mt-0.5">
                {effectiveLeverage.toFixed(1)}x
              </div>
            </div>
          </div>

          {/* Premium Budget Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#848E9C] font-semibold">
                {t('Ödenecek Opsiyon Primi (Maksimum Risk)', 'Option Premium Budget (Max Risk)')}
              </span>
              <span className="font-mono text-[#EAECEF] tabular-nums">
                Kasa: {formatMoney(state.cashTry, state.currency, state.usdTryRate, true)}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {BUDGET_PRESETS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setPremiumBudgetTry(amt)}
                  className={`py-2 rounded-xl font-mono text-xs font-bold cursor-pointer ${
                    premiumBudgetTry === amt
                      ? 'gold-gradient text-[#0B0E11]'
                      : 'bg-[#0B0E11] border border-[#2B3139] text-[#EAECEF] hover:border-[#FCD535]/50'
                  }`}
                >
                  {formatMoney(amt, state.currency, state.usdTryRate, true)}
                </button>
              ))}
            </div>
          </div>

          {/* Summary Breakdown */}
          <div className="p-3.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] space-y-2 text-xs font-mono tabular-nums">
            <div className="flex items-center justify-between">
              <span className="font-sans text-[#848E9C]">Birim Opsiyon Primi</span>
              <span className="font-bold text-white">
                {formatPrice(activePricing.price, state.currency, state.usdTryRate)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-sans text-[#848E9C]">Kontrol Edilen Dayanak Hacmi</span>
              <span className="font-bold text-[#FCD535]">
                {formatMoney(notionalExposureTry, state.currency, state.usdTryRate, true)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-sans text-[#848E9C]">Başabaş Noktası (Breakeven)</span>
              <span className="font-bold text-[#0ECB81]">
                {formatPrice(breakevenTry, state.currency, state.usdTryRate)}
              </span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[#2B3139]">
              <span className="font-sans text-[#848E9C] flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0ECB81]" />
                Likidasyon Riski
              </span>
              <span className="font-sans font-bold text-[#0ECB81]">
                YOK (Max Kayıp = Prim)
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={state.cashTry < premiumBudgetTry * 1.002}
            onClick={handleBuyOption}
            className={`w-full py-3.5 rounded-xl font-extrabold text-sm cursor-pointer transition-all disabled:opacity-40 ${
              optionType === 'CALL'
                ? 'bg-[#0ECB81] text-[#0B0E11] hover:brightness-105'
                : 'bg-[#F6465D] text-white hover:brightness-105'
            }`}
          >
            {optionType === 'CALL' ? 'CALL Opsiyonu Satın Al' : 'PUT Opsiyonu Satın Al'} ·{' '}
            {formatMoney(premiumBudgetTry, state.currency, state.usdTryRate, true)}
          </button>
        </div>
      </div>

      {/* Active Options Portfolio Table */}
      <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-bold text-base text-white">
              Açık Opsiyon &amp; Varant Portföyün ({evaluatedContracts.length})
            </h3>
            <p className="text-xs text-[#848E9C]">
              Tüm kontratlar canlı piyasa fiyatına göre Black-Scholes modeliyle anlık değerlenir; istediğin an kârla veya zararla kapatabilirsin.
            </p>
          </div>
          <div className="text-right font-mono tabular-nums">
            <div className="text-[10px] text-[#848E9C] uppercase">Toplam Opsiyon Değeri</div>
            <div className="text-sm font-extrabold text-[#FCD535]">
              {formatMoney(optionsPortfolioValueTry, state.currency, state.usdTryRate, true)}
            </div>
          </div>
        </div>

        {evaluatedContracts.length === 0 ? (
          <div className="p-6 rounded-xl bg-[#0B0E11] border border-dashed border-[#2B3139] text-center text-xs text-[#848E9C]">
            Henüz açık opsiyon kontratın yok. Yukarıdaki opsiyon zincirinden bir Call veya Put kullanım fiyatı (Strike) seçerek ilk likidasyonsuz türev işlemini açabilirsin.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono tabular-nums border-collapse">
              <thead>
                <tr className="border-b border-[#2B3139] text-[10px] font-sans text-[#848E9C]">
                  <th className="py-2 px-2 text-left">Kontrat</th>
                  <th className="py-2 px-2 text-right">Strike / Spot</th>
                  <th className="py-2 px-2 text-right">Ödenen Prim</th>
                  <th className="py-2 px-2 text-right">Güncel Değer</th>
                  <th className="py-2 px-2 text-right">Canlı K/Z (ROE)</th>
                  <th className="py-2 px-2 text-center">Delta / Vade</th>
                  <th className="py-2 px-2 text-right">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2B3139]/60">
                {evaluatedContracts.map((item) => {
                  const isProfit = item.pnlTry >= 0;
                  return (
                    <tr key={item.opt.id} className="hover:bg-[#1E2329]/50">
                      <td className="py-2.5 px-2">
                        <div className="flex items-center gap-2">
                          <AssetIcon
                            symbol={item.opt.symbol}
                            category={marketMap[item.opt.symbol]?.category}
                            size="xs"
                          />
                          <div>
                            <div className="font-sans font-bold text-white flex items-center gap-1.5">
                              <span>{item.opt.symbol}</span>
                              <span
                                className={
                                  item.opt.type === 'CALL'
                                    ? 'text-[#0ECB81] text-[10px] font-extrabold'
                                    : 'text-[#F6465D] text-[10px] font-extrabold'
                                }
                              >
                                {item.opt.type}
                              </span>
                            </div>
                            <div className="font-sans text-[10px] text-[#848E9C]">
                              IV %{item.opt.impliedVolPct} · {item.greeks.moneyness}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-right">
                        <div className="text-white font-bold">
                          {formatPrice(item.opt.strikePriceTry, state.currency, state.usdTryRate)}
                        </div>
                        <div className="text-[10px] text-[#848E9C]">
                          Spot: {formatPrice(item.liveSpot, state.currency, state.usdTryRate)}
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-right text-[#EAECEF]">
                        {formatMoney(item.opt.premiumPaidTry, state.currency, state.usdTryRate, true)}
                      </td>
                      <td className="py-2.5 px-2 text-right font-bold text-white">
                        {formatMoney(item.currentValueTry, state.currency, state.usdTryRate, true)}
                      </td>
                      <td className="py-2.5 px-2 text-right">
                        <div
                          className={`font-extrabold ${
                            isProfit ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                          }`}
                        >
                          {isProfit ? '+' : ''}
                          {formatMoney(item.pnlTry, state.currency, state.usdTryRate, true)}
                        </div>
                        <div
                          className={`text-[10px] font-bold ${
                            isProfit ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                          }`}
                        >
                          {isProfit ? '+' : ''}%{item.roePct.toFixed(1)}
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-center text-[#B7BDC6]">
                        <div>Δ {item.greeks.delta.toFixed(2)}</div>
                        <div className="text-[10px] text-[#848E9C]">
                          {item.daysLeft.toFixed(1)}G kaldı
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-right">
                        <button
                          type="button"
                          onClick={() => closeOptionContract(item.opt.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#1E2329] border border-[#FCD535]/50 hover:bg-[#FCD535] hover:text-[#0B0E11] text-[#FCD535] font-sans font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Kapat
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
