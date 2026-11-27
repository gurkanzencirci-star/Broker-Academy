import React, { useMemo, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Building,
  Calculator,
  CheckCircle2,
  CreditCard,
  Landmark,
  Lock,
  PiggyBank,
  ShieldCheck,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { BANK_LOAN_OFFERS } from '../data/holdingBanking';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { formatMoney } from '../utils/formatters';

interface BankingVaultViewProps {
  engine: GameEngine;
}

const VAULT_OFFERS = [
  {
    id: 'vault_tl_mevduat',
    name: 'TL Kurumsal Vadeli Mevduat',
    aprPct: 46.0,
    risk: 'Düşük Risk',
    accent: '#0ECB81',
    desc: 'Günlük bileşik faiz işler, istediğin an ana para + getiriyi vadesiz kasana çekebilirsin.',
  },
  {
    id: 'vault_usdt_earn',
    name: 'Sabit Getiri Kasa (USDT Earn)',
    aprPct: 14.5,
    risk: 'Düşük Risk',
    accent: '#38BDF8',
    desc: 'Piyasa dalgalanmasından bağımsız istikrarlı kurumsal sabit getiri kasası.',
  },
  {
    id: 'vault_gold_katilim',
    name: 'Fiziki Altın Katılım Kasası',
    aprPct: 9.2,
    risk: 'Çok Düşük Risk',
    accent: '#FCD535',
    desc: 'Defansif servet koruması ve düzenli günlük katılım payı getirisi.',
  },
  {
    id: 'vault_eth_staking',
    name: 'Kurumsal Kripto Staking Havuzu',
    aprPct: 24.0,
    risk: 'Orta Risk',
    accent: '#A78BFA',
    desc: 'Yüksek blok ödülü paylaşımı ile günlük pasif nakit akışı sağlar.',
  },
];

export const BankingVaultView: React.FC<BankingVaultViewProps> = ({ engine }) => {
  const {
    state,
    totalVaultBalanceTry,
    totalLoanDebtTry,
    dailyLoanInstallmentTry,
    dailyVaultYieldTry,
    maxLoanLimitTry,
    treasuryRateDiscountPct,
    depositToVault,
    withdrawFromVault,
    takeInstitutionalLoan,
    repayLoan,
    payLoanInstallment,
    toggleLoanAutoPay,
  } = engine;

  const [bankingTab, setBankingTab] = useState<'loans' | 'vaults' | 'fire'>('loans');
  const [selectedBankId, setSelectedBankId] = useState<string>(BANK_LOAN_OFFERS[0].id);
  const [selectedTerm, setSelectedTerm] = useState<number>(BANK_LOAN_OFFERS[0].defaultTermDays);
  const [loanAmount, setLoanAmount] = useState<string>('150000');
  const [autoPayNewLoan, setAutoPayNewLoan] = useState<boolean>(true);
  const [depositAmount, setDepositAmount] = useState<string>('50000');

  // Interactive Compound Interest / Financial Freedom (FIRE) Simulator
  const [fireInitial, setFireInitial] = useState<number>(100_000);
  const [fireMonthly, setFireMonthly] = useState<number>(15_000);
  const [fireAnnualPct, setFireAnnualPct] = useState<number>(28);
  const [fireYears, setFireYears] = useState<number>(10);

  const selectedBank =
    BANK_LOAN_OFFERS.find((b) => b.id === selectedBankId) ?? BANK_LOAN_OFFERS[0];

  const availableCredit = Math.max(0, maxLoanLimitTry - totalLoanDebtTry);
  const bankMaxLoanTry = Math.floor(availableCredit * selectedBank.maxShareOfLimit);
  const isBankEligible = state.creditScore >= selectedBank.minCreditScore;

  const discountFactor = 1 - treasuryRateDiscountPct / 100;
  const effectiveDailyRatePct = Number(
    Math.max(0.05, selectedBank.dailyInterestRatePct * discountFactor).toFixed(3)
  );
  const effectiveFeePct = Number((selectedBank.originationFeePct * discountFactor).toFixed(2));

  const parsedLoan = Math.max(0, parseFloat(loanAmount) || 0);
  const parsedDeposit = Math.max(0, parseFloat(depositAmount) || 0);

  const loanPreview = useMemo(() => {
    const amt = Math.max(0, parsedLoan);
    const feeTry = Math.round(amt * (effectiveFeePct / 100));
    const netToCashTry = Math.max(0, amt - feeTry);
    const r = effectiveDailyRatePct / 100;
    const n = Math.max(5, selectedTerm);
    const dailyInstallmentTry =
      amt > 0 && r > 0
        ? Math.round((amt * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1))
        : Math.round(amt / n);
    const totalRepaymentTry = dailyInstallmentTry * n;
    const totalInterestTry = Math.max(0, totalRepaymentTry - amt);
    return {
      feeTry,
      netToCashTry,
      dailyInstallmentTry,
      totalRepaymentTry,
      totalInterestTry,
    };
  }, [parsedLoan, effectiveFeePct, effectiveDailyRatePct, selectedTerm]);

  const creditTierLabel =
    state.creditScore >= 900
      ? 'AAA · Elit Holding'
      : state.creditScore >= 800
      ? 'AA · Güvenilir Kurum'
      : state.creditScore >= 700
      ? 'A · Standart Holding'
      : 'B · Temkinli Profil';

  const fireProjection = useMemo(() => {
    const r = fireAnnualPct / 100 / 12;
    const months = fireYears * 12;
    const points: { year: number; total: number; principal: number }[] = [
      { year: 0, total: fireInitial, principal: fireInitial },
    ];
    let balance = fireInitial;
    let contrib = fireInitial;

    for (let m = 1; m <= months; m++) {
      balance = balance * (1 + r) + fireMonthly;
      contrib += fireMonthly;
      if (m % 12 === 0) {
        points.push({ year: m / 12, total: balance, principal: contrib });
      }
    }

    const finalPoint = points[points.length - 1];
    const totalInterest = Math.max(0, finalPoint.total - finalPoint.principal);
    const monthlyPassiveAtEnd = (finalPoint.total * (fireAnnualPct / 100)) / 12;

    const W = 620;
    const H = 160;
    const maxVal = Math.max(1, finalPoint.total);
    const totalLine = points
      .map((p, i) => {
        const x = (i / Math.max(1, points.length - 1)) * W;
        const y = H - 12 - (p.total / maxVal) * (H - 24);
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
    const principalLine = points
      .map((p, i) => {
        const x = (i / Math.max(1, points.length - 1)) * W;
        const y = H - 12 - (p.principal / maxVal) * (H - 24);
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');

    return {
      finalTotal: finalPoint.total,
      finalPrincipal: finalPoint.principal,
      totalInterest,
      monthlyPassiveAtEnd,
      totalArea: `${totalLine} L ${W} ${H} L 0 ${H} Z`,
      totalLine,
      principalLine,
    };
  }, [fireInitial, fireMonthly, fireAnnualPct, fireYears]);

  const handleSelectBank = (bankId: string) => {
    const bank = BANK_LOAN_OFFERS.find((b) => b.id === bankId);
    if (!bank) return;
    setSelectedBankId(bank.id);
    if (!bank.availableTerms.includes(selectedTerm)) {
      setSelectedTerm(bank.defaultTermDays);
    }
    const maxForBank = Math.floor(availableCredit * bank.maxShareOfLimit);
    if (parsedLoan > maxForBank && maxForBank >= 10_000) {
      setLoanAmount(String(maxForBank));
    }
  };

  const handleApplyLoan = () => {
    const ok = takeInstitutionalLoan(parsedLoan, {
      bankId: selectedBank.id,
      bankName: selectedBank.bankName,
      loanType: selectedBank.loanType,
      dailyInterestRatePct: selectedBank.dailyInterestRatePct,
      termDays: selectedTerm,
      minCreditScore: selectedBank.minCreditScore,
      originationFeePct: selectedBank.originationFeePct,
      autoPayEnabled: autoPayNewLoan,
    });
    if (ok) {
      const nextAvail = Math.max(0, availableCredit - parsedLoan);
      setLoanAmount(String(Math.min(100_000, Math.floor(nextAvail))));
    }
  };

  const creditUsagePct =
    maxLoanLimitTry > 0 ? Math.min(100, Math.round((totalLoanDebtTry / maxLoanLimitTry) * 100)) : 0;

  return (
    <div className="space-y-5 animate-page-enter">
      {/* Institutional Private Vault & Treasury Hero Banner */}
      <div className="media-hero-dark relative rounded-2xl overflow-hidden border border-[#2B3139] min-h-[160px] flex flex-col justify-end p-5">
        <img
          src={APP_IMAGES.bankVault}
          alt="Kurumsal Hazine ve Altın Kasası"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/80 to-[#0B0E11]/45" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-bold tracking-wider uppercase text-[#FCD535]">
              KURUMSAL HAZİNE · ÖZEL BANKACILIK · BİLEŞİK GETİRİ KASALARI
            </div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white">
              Holding Finansman, Kredi Limiti &amp; Sabit Getiri Kasası
            </h2>
            <p className="text-xs text-slate-200/90 max-w-xl">
              Kredi notuna özel düşük faizli sendikasyon kredileri çek, atıl nakdini günlük bileşik getiri kasalarına yatır.
            </p>
          </div>
          <div className="w-full lg:w-72 p-3 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-sm space-y-1.5 font-mono tabular-nums">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-sans text-slate-300">Kredi Notu: <strong className="text-[#FCD535]">{state.creditScore}</strong> ({creditTierLabel.split('·')[0].trim()})</span>
              <span className="text-[#0ECB81] font-bold">%{creditUsagePct} Kullanım</span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0ECB81] via-[#FCD535] to-[#F6465D]"
                style={{ width: `${Math.max(4, creditUsagePct)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-300">
              <span>Kullanılabilir: {formatMoney(availableCredit, state.currency, state.usdTryRate, true)}</span>
              <span>Kasa: {formatMoney(totalVaultBalanceTry, state.currency, state.usdTryRate, true)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Top 4 Institutional Banking KPI Ledger */}
      <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 lg:divide-x lg:divide-[#2B3139]/70">
          <div className="lg:pr-4">
            <div className="text-[11px] font-medium text-[#848E9C] flex items-center gap-1.5">
              <Landmark className="w-3.5 h-3.5 text-[#FCD535]" />
              Kullanılabilir Kredi Limiti
            </div>
            <div className="font-mono font-extrabold text-xl text-white tabular-nums mt-1">
              {formatMoney(availableCredit, state.currency, state.usdTryRate, true)}
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <div className="flex-1 h-1.5 bg-[#0B0E11] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${creditUsagePct}%`,
                    backgroundColor: creditUsagePct > 75 ? '#F6465D' : '#FCD535',
                  }}
                />
              </div>
              <span className="text-[10px] font-mono text-[#848E9C] tabular-nums">
                %{creditUsagePct} dolu
              </span>
            </div>
          </div>

          <div className="lg:px-4">
            <div className="text-[11px] font-medium text-[#848E9C] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0ECB81]" />
              Kurumsal Kredi Notu
            </div>
            <div className="font-mono font-extrabold text-xl text-[#FCD535] tabular-nums mt-1">
              {state.creditScore} <span className="text-xs font-normal text-[#848E9C]">/ 999</span>
            </div>
            <div className="text-[11px] text-[#B7BDC6] mt-0.5 flex items-center gap-1.5">
              <span>{creditTierLabel}</span>
              {treasuryRateDiscountPct > 0 && (
                <span className="text-[#0ECB81] font-mono font-semibold">
                  · -%{treasuryRateDiscountPct} Faiz
                </span>
              )}
            </div>
          </div>

          <div className="lg:px-4">
            <div className="text-[11px] font-medium text-[#848E9C] flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-[#F6465D]" />
              Aktif Banka Borcu
            </div>
            <div className="font-mono font-extrabold text-xl text-[#F6465D] tabular-nums mt-1">
              {formatMoney(totalLoanDebtTry, state.currency, state.usdTryRate, true)}
            </div>
            <div className="text-[11px] font-mono text-[#848E9C] tabular-nums mt-0.5">
              Günlük Taksit:{' '}
              <span className="text-[#EAECEF]">
                {formatMoney(dailyLoanInstallmentTry, state.currency, state.usdTryRate, true)}
              </span>
            </div>
          </div>

          <div className="lg:pl-4">
            <div className="text-[11px] font-medium text-[#848E9C] flex items-center gap-1.5">
              <PiggyBank className="w-3.5 h-3.5 text-[#38BDF8]" />
              Vadeli Mevduat & Staking
            </div>
            <div className="font-mono font-extrabold text-xl text-[#0ECB81] tabular-nums mt-1">
              {formatMoney(totalVaultBalanceTry, state.currency, state.usdTryRate, true)}
            </div>
            <div className="text-[11px] font-mono text-[#0ECB81] tabular-nums mt-0.5">
              +{formatMoney(dailyVaultYieldTry, state.currency, state.usdTryRate, true)} / gün getiri
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Square Icon Button Grid */}
      <div className="grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => setBankingTab('loans')}
          className={`square-nav-tile text-xs font-bold ${
            bankingTab === 'loans'
              ? 'gold-gradient text-[#0B0E11] border-[#FCD535] shadow-md'
              : 'bg-[#181A20] border-[#2B3139] text-[#EAECEF] hover:border-[#FCD535]/60'
          }`}
        >
          <span
            className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              bankingTab === 'loans' ? 'bg-[#0B0E11]/15 text-[#0B0E11]' : 'bg-[#0B0E11] text-[#FCD535]'
            }`}
          >
            <Landmark className="w-4 h-4 shrink-0" />
          </span>
          <span>Banka Kredisi Çek</span>
          {state.activeLoans.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-md bg-[#0B0E11]/20 text-[10px] font-mono">
              {state.activeLoans.length} aktif
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setBankingTab('vaults')}
          className={`square-nav-tile text-xs font-bold ${
            bankingTab === 'vaults'
              ? 'gold-gradient text-[#0B0E11] border-[#FCD535] shadow-md'
              : 'bg-[#181A20] border-[#2B3139] text-[#EAECEF] hover:border-[#FCD535]/60'
          }`}
        >
          <span
            className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              bankingTab === 'vaults' ? 'bg-[#0B0E11]/15 text-[#0B0E11]' : 'bg-[#0B0E11] text-[#0ECB81]'
            }`}
          >
            <PiggyBank className="w-4 h-4 shrink-0" />
          </span>
          <span>Vadeli Mevduat ({state.vaultDeposits.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setBankingTab('fire')}
          className={`square-nav-tile text-xs font-bold ${
            bankingTab === 'fire'
              ? 'gold-gradient text-[#0B0E11] border-[#FCD535] shadow-md'
              : 'bg-[#181A20] border-[#2B3139] text-[#EAECEF] hover:border-[#FCD535]/60'
          }`}
        >
          <span
            className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              bankingTab === 'fire' ? 'bg-[#0B0E11]/15 text-[#0B0E11]' : 'bg-[#0B0E11] text-[#38BDF8]'
            }`}
          >
            <Calculator className="w-4 h-4 shrink-0" />
          </span>
          <span>Bileşik Getiri Simülatörü</span>
        </button>
      </div>

      {/* TAB 1: INSTITUTIONAL BANK LOANS (BANKA KREDİSİ ÇEKME) */}
      {bankingTab === 'loans' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Left 7 Cols: 4 Institutional Bank Offers */}
            <div className="xl:col-span-7 bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                    <Building className="w-4 h-4 text-[#FCD535]" />
                    Anlaşmalı Kurumsal Bankalar & Kredi Paketleri
                  </h3>
                  <p className="text-xs text-[#848E9C] mt-0.5">
                    Holding büyümesi, şirket alımı, mining veya trading sermayesi için en uygun bankayı seç.
                  </p>
                </div>
                <span className="text-[11px] font-mono text-[#848E9C]">
                  Hazine İndirimi:{' '}
                  <strong className="text-[#0ECB81]">-%{treasuryRateDiscountPct}</strong>
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {BANK_LOAN_OFFERS.map((bank) => {
                  const selected = bank.id === selectedBank.id;
                  const eligible = state.creditScore >= bank.minCreditScore;
                  const effRate = Math.max(0.05, bank.dailyInterestRatePct * discountFactor);
                  const maxBankAmt = Math.floor(availableCredit * bank.maxShareOfLimit);

                  return (
                    <button
                      key={bank.id}
                      type="button"
                      onClick={() => handleSelectBank(bank.id)}
                      className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                        selected
                          ? 'bg-[#1E2329] border-[#FCD535]'
                          : 'bg-[#0B0E11] border-[#2B3139] hover:border-[#474D57]'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className="w-9 h-9 rounded-lg font-mono font-extrabold text-xs flex items-center justify-center shrink-0 text-[#0B0E11]"
                              style={{ backgroundColor: bank.accent }}
                            >
                              {bank.bankCode}
                            </div>
                            <div className="min-w-0">
                              <div className="font-display font-bold text-sm text-white truncate">
                                {bank.bankName}
                              </div>
                              <div className="text-[11px] text-[#848E9C] truncate">
                                {bank.loanType}
                              </div>
                            </div>
                          </div>
                          {eligible ? (
                            <span className="text-[10px] font-semibold text-[#0ECB81] flex items-center gap-1 shrink-0">
                              <CheckCircle2 className="w-3 h-3" />
                              Uygun
                            </span>
                          ) : (
                            <span className="text-[10px] font-semibold text-[#F6465D] flex items-center gap-1 shrink-0">
                              <Lock className="w-3 h-3" />
                              {bank.minCreditScore}+
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-[#848E9C] leading-snug">{bank.tagline}</p>

                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#2B3139]/70 font-mono tabular-nums">
                          <div>
                            <div className="font-sans text-[10px] text-[#848E9C]">Günlük Faiz</div>
                            <div className="text-sm font-bold text-[#FCD535] flex items-center gap-1.5">
                              <span>%{effRate.toFixed(2)}</span>
                              {treasuryRateDiscountPct > 0 && (
                                <span className="text-[10px] text-[#5E6673] line-through">
                                  %{bank.dailyInterestRatePct.toFixed(2)}
                                </span>
                              )}
                            </div>
                          </div>
                          <div>
                            <div className="font-sans text-[10px] text-[#848E9C]">Banka Limiti</div>
                            <div className="text-sm font-bold text-white">
                              {formatMoney(maxBankAmt, state.currency, state.usdTryRate, true)}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] text-[#B7BDC6] pt-2 border-t border-[#2B3139]/50">
                        <span>Vade: {bank.availableTerms.join(' / ')} Gün</span>
                        <span>Min Not: {bank.minCreditScore}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right 5 Cols: Interactive Loan Application & Repayment Schedule Desk */}
            <div className="xl:col-span-5 bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#2B3139]">
                <div>
                  <div className="text-[11px] font-bold tracking-wider uppercase text-[#FCD535]">
                    {selectedBank.bankName}
                  </div>
                  <h3 className="font-display font-bold text-base text-white mt-0.5">
                    {selectedBank.loanType}
                  </h3>
                </div>
                <span className="font-mono text-xs font-bold text-[#0ECB81] tabular-nums">
                  %{effectiveDailyRatePct.toFixed(2)}/gün
                </span>
              </div>

              {/* Amount Input + Slider */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#848E9C]">Talep Edilen Kredi Tutarı</span>
                  <span className="font-mono text-[#B7BDC6] tabular-nums">
                    Maks: {formatMoney(bankMaxLoanTry, state.currency, state.usdTryRate, true)}
                  </span>
                </div>
                <input
                  type="number"
                  min={10_000}
                  max={Math.max(10_000, bankMaxLoanTry)}
                  step={10_000}
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(e.target.value)}
                  className="w-full bg-[#0B0E11] border border-[#2B3139] rounded-xl px-3.5 py-2.5 font-mono text-base font-bold text-white focus:outline-none focus:border-[#FCD535] tabular-nums"
                />
                <input
                  type="range"
                  min={10_000}
                  max={Math.max(10_000, bankMaxLoanTry)}
                  step={10_000}
                  value={Math.min(Math.max(10_000, parsedLoan), Math.max(10_000, bankMaxLoanTry))}
                  onChange={(e) => setLoanAmount(e.target.value)}
                  disabled={bankMaxLoanTry < 10_000}
                  className="w-full accent-[#FCD535] cursor-pointer"
                />
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { label: '%25', pct: 0.25 },
                    { label: '%50', pct: 0.5 },
                    { label: '%75', pct: 0.75 },
                    { label: 'Maks', pct: 1 },
                  ].map((q) => (
                    <button
                      key={q.label}
                      type="button"
                      onClick={() =>
                        setLoanAmount(String(Math.max(10_000, Math.floor(bankMaxLoanTry * q.pct))))
                      }
                      disabled={bankMaxLoanTry < 10_000}
                      className="py-1.5 rounded-lg bg-[#0B0E11] border border-[#2B3139] hover:border-[#FCD535] text-[11px] font-mono font-semibold text-[#EAECEF] cursor-pointer disabled:opacity-40"
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Term Selection */}
              <div className="space-y-1.5">
                <div className="text-xs text-[#848E9C]">Geri Ödeme Vadesi (Oyun Günü)</div>
                <div className="grid grid-cols-3 gap-2">
                  {selectedBank.availableTerms.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setSelectedTerm(term)}
                      className={`py-2 rounded-xl text-xs font-mono font-bold border transition-colors cursor-pointer ${
                        selectedTerm === term
                          ? 'bg-[#2B3139] border-[#FCD535] text-[#FCD535]'
                          : 'bg-[#0B0E11] border-[#2B3139] text-[#B7BDC6] hover:text-white'
                      }`}
                    >
                      {term} Gün
                    </button>
                  ))}
                </div>
              </div>

              {/* Auto-Pay Option */}
              <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139] cursor-pointer">
                <div>
                  <div className="text-xs font-semibold text-white">
                    Otomatik Günlük Taksit Tahsilatı
                  </div>
                  <div className="text-[11px] text-[#848E9C]">
                    Her oyun gününde taksit otomatik ödenir ve kredi notun yükselir.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={autoPayNewLoan}
                  onChange={(e) => setAutoPayNewLoan(e.target.checked)}
                  className="w-4 h-4 accent-[#FCD535] cursor-pointer shrink-0"
                />
              </label>

              {/* Amortization Breakdown */}
              <div className="p-3.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] space-y-2 text-xs font-mono tabular-nums">
                <div className="flex items-center justify-between">
                  <span className="font-sans text-[#848E9C]">
                    Dosya Masrafı (%{effectiveFeePct.toFixed(2)})
                  </span>
                  <span className="text-[#F6465D]">
                    -{formatMoney(loanPreview.feeTry, state.currency, state.usdTryRate, true)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-sans text-[#848E9C]">Kasana Net Aktarılacak</span>
                  <span className="text-[#0ECB81] font-bold">
                    +{formatMoney(loanPreview.netToCashTry, state.currency, state.usdTryRate, true)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#2B3139]/70">
                  <span className="font-sans text-[#848E9C]">Günlük Taksit ({selectedTerm} gün)</span>
                  <span className="text-white font-bold">
                    {formatMoney(
                      loanPreview.dailyInstallmentTry,
                      state.currency,
                      state.usdTryRate,
                      true
                    )}
                    /gün
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-sans text-[#848E9C]">Toplam Faiz / Geri Ödeme</span>
                  <span className="text-[#B7BDC6]">
                    {formatMoney(
                      loanPreview.totalInterestTry,
                      state.currency,
                      state.usdTryRate,
                      true
                    )}{' '}
                    /{' '}
                    <strong className="text-[#FCD535]">
                      {formatMoney(
                        loanPreview.totalRepaymentTry,
                        state.currency,
                        state.usdTryRate,
                        true
                      )}
                    </strong>
                  </span>
                </div>
              </div>

              {!isBankEligible && (
                <div className="p-3 rounded-xl bg-[#2A151B] border border-[#F6465D]/40 text-xs text-[#FCA5A5]">
                  Bu banka için minimum <strong>{selectedBank.minCreditScore}</strong> kredi notu
                  gereklidir (Mevcut notun: {state.creditScore}). Mevcut kredilerini kapatarak veya
                  Hazine Departmanını yükselterek kredi notunu artırabilirsin.
                </div>
              )}

              <button
                type="button"
                onClick={handleApplyLoan}
                disabled={
                  !isBankEligible || parsedLoan < 10_000 || parsedLoan > bankMaxLoanTry
                }
                className="w-full py-3 rounded-xl gold-gradient text-[#0B0E11] font-extrabold text-sm cursor-pointer disabled:opacity-40 transition-opacity"
              >
                Krediyi Onayla ve Kasaya Çek
              </button>
            </div>
          </div>

          {/* Active Loan Contracts Management Table */}
          <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-[#FCD535]" />
                  Aktif Banka Kredi Sözleşmeleri ({state.activeLoans.length})
                </h3>
                <p className="text-xs text-[#848E9C]">
                  Taksitlerini düzenli öde veya nakit fazlasıyla krediyi erken kapatıp kredi notunu yükselt.
                </p>
              </div>
              {totalLoanDebtTry > 0 && (
                <span className="text-xs font-mono font-bold text-[#F6465D] tabular-nums">
                  Toplam Kalan Borç:{' '}
                  {formatMoney(totalLoanDebtTry, state.currency, state.usdTryRate, true)}
                </span>
              )}
            </div>

            {state.activeLoans.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#848E9C] bg-[#0B0E11] rounded-xl border border-[#2B3139]">
                Aktif banka kredin bulunmuyor — bilançon tamamen borçsuz! Yukarıdan kurumsal banka
                seçip anında finansman çekebilirsin.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                {state.activeLoans.map((ln) => {
                  const totalTarget = Math.max(1, ln.principalTry);
                  const repaidPct = Math.min(
                    100,
                    Math.max(
                      0,
                      Math.round(((ln.paidTry ?? 0) / (ln.remainingTry + (ln.paidTry ?? 0))) * 100)
                    )
                  );
                  const installment =
                    ln.dailyInstallmentTry ??
                    Math.max(1000, Math.round(ln.remainingTry / Math.max(1, ln.daysRemaining ?? 30)));
                  const autoPay = ln.autoPayEnabled !== false;

                  return (
                    <div
                      key={ln.id}
                      className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B3139] space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold text-white">
                            {ln.bankName ?? 'Kurumsal Banka Kredisi'}
                          </div>
                          <div className="text-[11px] text-[#848E9C]">
                            {ln.loanType ?? 'İşletme Kredisi'} · Günlük %{ln.dailyInterestRatePct.toFixed(2)}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleLoanAutoPay(ln.id)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                            autoPay
                              ? 'bg-[#0ECB81]/15 border-[#0ECB81]/40 text-[#0ECB81]'
                              : 'bg-[#181A20] border-[#2B3139] text-[#848E9C]'
                          }`}
                        >
                          {autoPay ? 'Oto Taksit: Açık' : 'Oto Taksit: Kapalı'}
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-2 font-mono tabular-nums text-xs">
                        <div>
                          <div className="font-sans text-[10px] text-[#848E9C]">Kalan Borç</div>
                          <div className="font-bold text-[#F6465D]">
                            {formatMoney(ln.remainingTry, state.currency, state.usdTryRate, true)}
                          </div>
                        </div>
                        <div>
                          <div className="font-sans text-[10px] text-[#848E9C]">Günlük Taksit</div>
                          <div className="font-bold text-white">
                            {formatMoney(installment, state.currency, state.usdTryRate, true)}
                          </div>
                        </div>
                        <div>
                          <div className="font-sans text-[10px] text-[#848E9C]">Kalan Vade</div>
                          <div className="font-bold text-[#FCD535]">
                            {ln.daysRemaining ?? 30} / {ln.termDays ?? 30} Gün
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] font-mono text-[#848E9C] tabular-nums">
                          <span>
                            Anapara: {formatMoney(totalTarget, state.currency, state.usdTryRate, true)}
                          </span>
                          <span>Ödenen: %{repaidPct}</span>
                        </div>
                        <div className="h-1.5 bg-[#181A20] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#0ECB81] rounded-full transition-all"
                            style={{ width: `${Math.max(4, repaidPct)}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => payLoanInstallment(ln.id)}
                          disabled={state.cashTry < 100}
                          className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#181A20] border border-[#2B3139] hover:border-[#FCD535] text-[11px] font-bold text-[#EAECEF] cursor-pointer disabled:opacity-40"
                        >
                          1 Taksit Öde
                        </button>
                        <button
                          type="button"
                          onClick={() => repayLoan(ln.id, ln.remainingTry * 0.5)}
                          disabled={state.cashTry < 100}
                          className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#181A20] border border-[#2B3139] hover:border-[#FCD535] text-[11px] font-bold text-[#FCD535] cursor-pointer disabled:opacity-40"
                        >
                          %50 Ara Ödeme
                        </button>
                        <button
                          type="button"
                          onClick={() => repayLoan(ln.id, ln.remainingTry)}
                          disabled={state.cashTry < ln.remainingTry}
                          className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#0ECB81] hover:bg-[#12DF8F] text-[#0B0E11] text-[11px] font-extrabold cursor-pointer disabled:opacity-40"
                        >
                          Erken Kapat (+18)
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: VAULT DEPOSITS & STAKING */}
      {bankingTab === 'vaults' && (
        <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-bold text-base text-white">
                Vadeli Mevduat & Kurumsal Staking Kasaları
              </h3>
              <p className="text-xs text-[#848E9C]">
                Boşta duran nakdini pasif getiri kasalarına yatır; her oyun gününde bileşik getiri biriksin.
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={1000}
                step={10000}
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                className="w-32 bg-[#0B0E11] border border-[#2B3139] rounded-xl px-3 py-1.5 font-mono text-xs text-white focus:outline-none focus:border-[#FCD535]"
              />
              <button
                onClick={() => setDepositAmount(String(Math.floor(state.cashTry * 0.25)))}
                className="px-2 py-1.5 rounded-lg bg-[#0B0E11] border border-[#2B3139] text-[10px] font-bold text-[#FCD535] cursor-pointer"
              >
                %25
              </button>
              <button
                onClick={() => setDepositAmount(String(Math.floor(state.cashTry * 0.5)))}
                className="px-2 py-1.5 rounded-lg bg-[#0B0E11] border border-[#2B3139] text-[10px] font-bold text-[#FCD535] cursor-pointer"
              >
                %50
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {VAULT_OFFERS.map((v) => (
              <div
                key={v.id}
                className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B3139] flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white">{v.name}</span>
                    <span
                      className="font-mono text-xs font-extrabold px-2 py-0.5 rounded"
                      style={{ backgroundColor: `${v.accent}20`, color: v.accent }}
                    >
                      %{v.aprPct.toFixed(1)} APY
                    </span>
                  </div>
                  <p className="text-[11px] text-[#848E9C] mt-1.5 leading-snug">{v.desc}</p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#2B3139]/70">
                  <span className="text-[10px] font-semibold text-[#B7BDC6]">{v.risk}</span>
                  <button
                    onClick={() => depositToVault(v.id, v.name, v.aprPct, parsedDeposit)}
                    disabled={parsedDeposit < 1000 || state.cashTry < parsedDeposit}
                    className="px-3 py-1.5 rounded-lg gold-gradient text-[#0B0E11] font-bold text-xs flex items-center gap-1 cursor-pointer disabled:opacity-40"
                  >
                    <ArrowDownToLine className="w-3.5 h-3.5" />
                    Kasaya Yatır
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#2B3139] space-y-2">
            <div className="text-xs font-bold text-[#EAECEF]">
              Aktif Kasaların ({state.vaultDeposits.length})
            </div>
            {state.vaultDeposits.length === 0 ? (
              <div className="py-5 text-center text-xs text-[#848E9C] bg-[#0B0E11] rounded-xl border border-[#2B3139]">
                Henüz aktif vadeli mevduat veya staking kasan bulunmuyor.
              </div>
            ) : (
              <div className="space-y-2">
                {state.vaultDeposits.map((d) => (
                  <div
                    key={d.id}
                    className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B3139] flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-2">
                        <span>{d.name}</span>
                        <span className="text-[10px] font-mono text-[#0ECB81]">%{d.aprPct} APY</span>
                      </div>
                      <div className="text-[11px] font-mono text-[#848E9C] tabular-nums mt-0.5">
                        Anapara: {formatMoney(d.principalTry, state.currency, state.usdTryRate, true)} ·
                        Biriken Getiri:{' '}
                        <strong className="text-[#0ECB81]">
                          +{formatMoney(d.accruedYieldTry, state.currency, state.usdTryRate, true)}
                        </strong>
                      </div>
                    </div>
                    <button
                      onClick={() => withdrawFromVault(d.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#0ECB81]/15 hover:bg-[#0ECB81] text-[#0ECB81] hover:text-[#0B0E11] text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <ArrowUpFromLine className="w-3.5 h-3.5" />
                      Boz & Çek
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: COMPOUND INTEREST & FIRE SIMULATOR */}
      {bankingTab === 'fire' && (
        <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-[#FCD535] flex items-center gap-1.5">
                <Calculator className="w-4 h-4" />
                FİNANSAL OKURYAZARLIK — BİLEŞİK GETİRİ & ÖZGÜRLÜK SİMÜLATÖRÜ
              </div>
              <h4 className="font-display font-bold text-base text-white mt-0.5">
                Düzenli Tasarruf + Bileşik Faizin Uzun Vadeli Gücünü Gör
              </h4>
            </div>
            <span className="text-xs font-semibold text-[#0ECB81] flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              Hedef Aylık Pasif Gelir:{' '}
              <strong className="font-mono">
                {formatMoney(fireProjection.monthlyPassiveAtEnd, state.currency, state.usdTryRate, true)}/ay
              </strong>
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-5 space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#848E9C]">Başlangıç Sermayesi</span>
                  <span className="font-mono font-bold text-white">
                    {formatMoney(fireInitial, state.currency, state.usdTryRate, true)}
                  </span>
                </div>
                <input
                  type="range"
                  min={10_000}
                  max={2_000_000}
                  step={10_000}
                  value={fireInitial}
                  onChange={(e) => setFireInitial(Number(e.target.value))}
                  className="w-full accent-[#FCD535] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#848E9C]">Aylık Düzenli Ek Yatırım</span>
                  <span className="font-mono font-bold text-white">
                    {formatMoney(fireMonthly, state.currency, state.usdTryRate, true)}
                  </span>
                </div>
                <input
                  type="range"
                  min={1_000}
                  max={200_000}
                  step={1_000}
                  value={fireMonthly}
                  onChange={(e) => setFireMonthly(Number(e.target.value))}
                  className="w-full accent-[#FCD535] cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[#848E9C]">Yıllık Getiri</span>
                    <span className="font-mono font-bold text-[#0ECB81]">%{fireAnnualPct}</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={60}
                    value={fireAnnualPct}
                    onChange={(e) => setFireAnnualPct(Number(e.target.value))}
                    className="w-full accent-[#0ECB81] cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[#848E9C]">Yatırım Süresi</span>
                    <span className="font-mono font-bold text-[#38BDF8]">{fireYears} Yıl</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={30}
                    value={fireYears}
                    onChange={(e) => setFireYears(Number(e.target.value))}
                    className="w-full accent-[#38BDF8] cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-[#0B0E11] border border-[#2B3139] rounded-xl p-4 space-y-3">
              <div className="grid grid-cols-3 gap-2 font-mono tabular-nums">
                <div>
                  <div className="font-sans text-[10px] text-[#848E9C]">TOPLAM ANAPARA</div>
                  <div className="text-sm font-bold text-[#B7BDC6]">
                    {formatMoney(fireProjection.finalPrincipal, state.currency, state.usdTryRate, true)}
                  </div>
                </div>
                <div>
                  <div className="font-sans text-[10px] text-[#848E9C]">BİLEŞİK GETİRİ</div>
                  <div className="text-sm font-bold text-[#0ECB81]">
                    +{formatMoney(fireProjection.totalInterest, state.currency, state.usdTryRate, true)}
                  </div>
                </div>
                <div>
                  <div className="font-sans text-[10px] text-[#FCD535]">TOPLAM SERVET</div>
                  <div className="text-sm font-extrabold text-[#FCD535]">
                    {formatMoney(fireProjection.finalTotal, state.currency, state.usdTryRate, true)}
                  </div>
                </div>
              </div>

              <svg viewBox="0 0 620 160" className="w-full h-36 overflow-visible">
                <defs>
                  <linearGradient id="fireGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0ECB81" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#0ECB81" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path d={fireProjection.totalArea} fill="url(#fireGrad)" />
                <path
                  d={fireProjection.principalLine}
                  fill="none"
                  stroke="#848E9C"
                  strokeWidth="1.8"
                  strokeDasharray="4 4"
                />
                <path
                  d={fireProjection.totalLine}
                  fill="none"
                  stroke="#0ECB81"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
              <div className="flex items-center justify-between text-[10px] text-[#848E9C]">
                <span>Kesikli Çizgi: Yatırılan Anapara</span>
                <span className="text-[#0ECB81]">Yeşil Eğri: Bileşik Getiri Dahil Toplam Servet</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
