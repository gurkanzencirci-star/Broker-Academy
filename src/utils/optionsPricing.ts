import { MarketInstrument, OptionContract } from '../types';

export type OptionType = 'CALL' | 'PUT';

export interface BlackScholesOutput {
  price: number;
  intrinsic: number;
  timeValue: number;
  delta: number;
  gamma: number;
  thetaDaily: number;
  vega: number;
  moneyness: 'ITM' | 'ATM' | 'OTM';
}

// High-precision Abramowitz & Stegun approximation for standard normal CDF
function normCdf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * ax);
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const erf = 1 - (((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t) * Math.exp(-ax * ax);
  return 0.5 * (1 + sign * erf);
}

function normPdf(x: number): number {
  return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
}

export function estimateImpliedVolPct(inst: MarketInstrument): number {
  const baseAnnual =
    inst.category === 'crypto'
      ? 62
      : inst.category === 'bist'
      ? 38
      : inst.category === 'global'
      ? 34
      : inst.category === 'commodity'
      ? 24
      : 18;
  const momentumAdj = Math.min(28, Math.abs(inst.change24h) * 2.4);
  const volAdj = Math.min(24, inst.volatility * 550);
  return Math.round(Math.max(14, Math.min(135, baseAnnual + momentumAdj * 0.45 + volAdj * 0.35)));
}

export function priceBlackScholes(params: {
  type: OptionType;
  spot: number;
  strike: number;
  daysToExpiry: number;
  ivPct: number;
  riskFreeRate?: number;
}): BlackScholesOutput {
  const S = Math.max(1e-6, params.spot);
  const K = Math.max(1e-6, params.strike);
  const T = Math.max(1 / 365, params.daysToExpiry / 365);
  const sigma = Math.max(0.08, params.ivPct / 100);
  const r = params.riskFreeRate ?? 0.05;

  const sqrtT = Math.sqrt(T);
  const d1 = (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * sqrtT);
  const d2 = d1 - sigma * sqrtT;

  const Nd1 = normCdf(d1);
  const Nd2 = normCdf(d2);
  const Nnd1 = normCdf(-d1);
  const Nnd2 = normCdf(-d2);
  const pdfD1 = normPdf(d1);
  const discK = K * Math.exp(-r * T);

  const callPrice = Math.max(0, S * Nd1 - discK * Nd2);
  const putPrice = Math.max(0, discK * Nnd2 - S * Nnd1);
  const rawPrice = params.type === 'CALL' ? callPrice : putPrice;

  const intrinsic =
    params.type === 'CALL' ? Math.max(0, S - K) : Math.max(0, K - S);
  const minFloor = S * 0.0004;
  const price = Math.max(intrinsic, rawPrice, minFloor);
  const timeValue = Math.max(0, price - intrinsic);

  const delta = params.type === 'CALL' ? Nd1 : Nd1 - 1;
  const gamma = pdfD1 / (S * sigma * sqrtT);
  const thetaAnnual =
    params.type === 'CALL'
      ? -(S * pdfD1 * sigma) / (2 * sqrtT) - r * discK * Nd2
      : -(S * pdfD1 * sigma) / (2 * sqrtT) + r * discK * Nnd2;
  const thetaDaily = thetaAnnual / 365;
  const vega = (S * pdfD1 * sqrtT) / 100;

  const diffPct = Math.abs(S - K) / S;
  let moneyness: 'ITM' | 'ATM' | 'OTM' = 'OTM';
  if (diffPct <= 0.012) {
    moneyness = 'ATM';
  } else if ((params.type === 'CALL' && S > K) || (params.type === 'PUT' && S < K)) {
    moneyness = 'ITM';
  }

  return {
    price,
    intrinsic,
    timeValue,
    delta,
    gamma,
    thetaDaily,
    vega,
    moneyness,
  };
}

export function evaluateOptionContract(
  contract: OptionContract,
  currentSpotTry: number,
  currentDay: number
): {
  currentUnitPremiumTry: number;
  currentValueTry: number;
  pnlTry: number;
  roePct: number;
  daysLeft: number;
  greeks: BlackScholesOutput;
} {
  const daysElapsed = Math.max(0, currentDay - contract.openedDay);
  const daysLeft = Math.max(0.25, contract.expiryDays - daysElapsed);
  const greeks = priceBlackScholes({
    type: contract.type,
    spot: currentSpotTry,
    strike: contract.strikePriceTry,
    daysToExpiry: daysLeft,
    ivPct: contract.impliedVolPct,
  });
  const currentUnitPremiumTry = greeks.price;
  const currentValueTry = currentUnitPremiumTry * contract.contracts;
  const pnlTry = currentValueTry - contract.premiumPaidTry;
  const roePct =
    contract.premiumPaidTry > 0 ? (pnlTry / contract.premiumPaidTry) * 100 : 0;

  return {
    currentUnitPremiumTry,
    currentValueTry,
    pnlTry,
    roePct,
    daysLeft,
    greeks,
  };
}
