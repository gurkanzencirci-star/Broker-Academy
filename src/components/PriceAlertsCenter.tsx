import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bell,
  BellRing,
  CheckCircle2,
  Plus,
  Search,
  Trash2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { GameEngine } from '../hooks/useGameEngine';
import { NavSection, TradeSubTab } from '../types';
import {
  formatInstrumentPrice,
  formatPct,
  getEffectiveInstrumentCurrency,
} from '../utils/formatters';
import { AssetIcon } from './AssetIcon';

interface PriceAlertsCenterProps {
  engine: GameEngine;
  defaultSymbol?: string;
  compact?: boolean;
  onNavigate?: (section: NavSection, opts?: { symbol?: string; tradeTab?: TradeSubTab }) => void;
}

export const PriceAlertsCenter: React.FC<PriceAlertsCenterProps> = ({
  engine,
  defaultSymbol = 'BTC',
  compact = false,
  onNavigate,
}) => {
  const {
    state,
    markets,
    marketMap,
    addPriceAlert,
    removePriceAlert,
    clearTriggeredPriceAlerts,
  } = engine;
  const { t } = useAppSettings();

  const [selectedSymbol, setSelectedSymbol] = useState<string>(defaultSymbol);
  const [symbolSearch, setSymbolSearch] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [condition, setCondition] = useState<'above' | 'below'>('above');
  const [targetInput, setTargetInput] = useState<string>('');
  const [noteInput, setNoteInput] = useState<string>('');
  const [activeListTab, setActiveListTab] = useState<'active' | 'history'>('active');
  const [browserPerm, setBrowserPerm] = useState<string>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return window.Notification.permission;
    }
    return 'unsupported';
  });

  const activeInst = marketMap[selectedSymbol] ?? markets[0];
  const quoteCurrency = activeInst
    ? getEffectiveInstrumentCurrency(activeInst, state.currency)
    : state.currency;
  const fxRate = Math.max(1, state.usdTryRate);
  const toDisp = (tryVal: number) => (quoteCurrency === 'USD' ? tryVal / fxRate : tryVal);
  const toTry = (dispVal: number) => (quoteCurrency === 'USD' ? dispVal * fxRate : dispVal);

  const fmtInput = (tryVal: number) => {
    const v = toDisp(tryVal);
    if (v >= 1000) return v.toFixed(1);
    if (v >= 10) return v.toFixed(2);
    return v.toPrecision(4);
  };

  const applyPctPreset = (pctOffset: number) => {
    if (!activeInst) return;
    const targetTry = activeInst.priceTry * (1 + pctOffset / 100);
    setCondition(pctOffset >= 0 ? 'above' : 'below');
    setTargetInput(fmtInput(targetTry));
  };

  const filteredSymbols = useMemo(() => {
    const q = symbolSearch.trim().toLowerCase();
    if (!q) {
      const picks = ['BTC', 'ETH', 'SOL', 'THYAO', 'ASELS', 'GARAN', 'NVDA', 'AAPL', 'GAUTRY', 'USDTRY'];
      return picks
        .map((s) => marketMap[s])
        .filter((x): x is NonNullable<typeof x> => Boolean(x));
    }
    return markets
      .filter(
        (m) =>
          m.symbol.toLowerCase().includes(q) ||
          m.name.toLowerCase().includes(q) ||
          m.sector.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [markets, marketMap, symbolSearch]);

  const handleCreateAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeInst) return;
    const rawNum = parseFloat(targetInput.replace(',', '.'));
    if (!Number.isFinite(rawNum) || rawNum <= 0) return;
    const targetTry = toTry(rawNum);
    const ok = addPriceAlert(activeInst.symbol, targetTry, noteInput, condition);
    if (ok) {
      setTargetInput('');
      setNoteInput('');
    }
  };

  const handleRequestBrowserPush = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const perm = await window.Notification.requestPermission();
      setBrowserPerm(perm);
    } catch {
      // Ignore restricted notification requests
    }
  };

  const triggeredHistory = state.triggeredPriceAlerts ?? [];

  return (
    <div className="space-y-3.5">
      {/* Header Row */}
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <BellRing className="w-4 h-4 text-[#F5D37A]" />
              <h3 className="font-display font-bold text-sm sm:text-[15px] text-white">
                {t('Canlı Fiyat Alarm Sistemi', 'Real-Time Price Alerts')}
              </h3>
            </div>
            <p className="text-[11px] text-[#7D8899] mt-0.5">
              {t(
                'Hedef fiyat kırıldığında sesli ve anlık bildirim alın',
                'Receive instant sound and push alerts when target prices trigger'
              )}
            </p>
          </div>

          {browserPerm === 'default' && (
            <button
              type="button"
              onClick={handleRequestBrowserPush}
              className="px-2.5 py-1.5 rounded-lg bg-[#161D2B] hover:bg-[#1E273A] border border-[#F5D37A]/35 text-[11px] font-semibold text-[#F5D37A] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>{t('Tarayıcı Bildirimini Aç', 'Enable Browser Push')}</span>
            </button>
          )}
        </div>
      )}

      {/* Create Price Alert Form */}
      <form
        onSubmit={handleCreateAlert}
        className="rounded-xl bg-[#0A0E16] border border-white/[0.08] p-3.5 space-y-3"
      >
        {/* Symbol Selector + Live Price */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setPickerOpen((v) => !v)}
            className="w-full rounded-xl bg-[#111723] hover:bg-[#151D2C] border border-white/[0.08] px-3 py-2 flex items-center justify-between gap-2 cursor-pointer transition-colors"
          >
            {activeInst && (
              <>
                <div className="flex items-center gap-2 min-w-0">
                  <AssetIcon symbol={activeInst.symbol} category={activeInst.category} size="xs" />
                  <span className="font-mono font-bold text-xs text-white">{activeInst.symbol}</span>
                  <span className="text-[11px] text-[#7D8899] truncate">{activeInst.name}</span>
                </div>
                <div className="flex items-center gap-2 font-mono text-xs tabular-nums shrink-0">
                  <span className="font-bold text-white">
                    {formatInstrumentPrice(
                      activeInst.priceTry,
                      activeInst,
                      state.currency,
                      state.usdTryRate
                    )}
                  </span>
                  <span
                    className={`text-[10px] font-bold ${
                      activeInst.change24h >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                    }`}
                  >
                    {formatPct(activeInst.change24h)}
                  </span>
                </div>
              </>
            )}
          </button>

          {pickerOpen && (
            <div className="absolute left-0 right-0 top-full mt-1.5 z-30 rounded-xl bg-[#0D121D] border border-white/15 shadow-2xl p-2 space-y-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#647082] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={symbolSearch}
                  onChange={(e) => setSymbolSearch(e.target.value)}
                  placeholder={t('Sembol veya hisse ara...', 'Search symbol...')}
                  className="w-full h-8 pl-8 pr-2.5 rounded-lg bg-[#080B12] border border-white/[0.08] text-xs text-white focus:border-[#F5D37A]/60 focus:outline-none"
                />
              </div>
              <div className="max-h-44 overflow-y-auto divide-y divide-white/[0.05]">
                {filteredSymbols.map((m) => (
                  <button
                    key={m.symbol}
                    type="button"
                    onClick={() => {
                      setSelectedSymbol(m.symbol);
                      setTargetInput(fmtInput(m.priceTry * (condition === 'above' ? 1.03 : 0.97)));
                      setPickerOpen(false);
                      setSymbolSearch('');
                    }}
                    className="w-full px-2.5 py-1.5 hover:bg-white/[0.05] flex items-center justify-between gap-2 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <AssetIcon symbol={m.symbol} category={m.category} size="xs" />
                      <span className="font-mono font-bold text-xs text-white">{m.symbol}</span>
                      <span className="text-[10px] text-[#7D8899] truncate">{m.name}</span>
                    </div>
                    <span className="font-mono text-[11px] text-[#C8D0DC] tabular-nums shrink-0">
                      {formatInstrumentPrice(m.priceTry, m, state.currency, state.usdTryRate)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Trigger Condition Toggle */}
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setCondition('above')}
            className={`py-1.5 px-2.5 rounded-lg text-[11px] font-bold inline-flex items-center justify-center gap-1.5 border transition-colors cursor-pointer ${
              condition === 'above'
                ? 'bg-[#0ECB81]/15 border-[#0ECB81]/50 text-[#0ECB81]'
                : 'bg-[#111723] border-white/[0.07] text-[#848E9C] hover:text-white'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{t('Üzerine Çıkınca (≥)', 'Rises Above (≥)')}</span>
          </button>
          <button
            type="button"
            onClick={() => setCondition('below')}
            className={`py-1.5 px-2.5 rounded-lg text-[11px] font-bold inline-flex items-center justify-center gap-1.5 border transition-colors cursor-pointer ${
              condition === 'below'
                ? 'bg-[#F6465D]/15 border-[#F6465D]/50 text-[#F6465D]'
                : 'bg-[#111723] border-white/[0.07] text-[#848E9C] hover:text-white'
            }`}
          >
            <TrendingDown className="w-3.5 h-3.5" />
            <span>{t('Altına İnince (≤)', 'Drops Below (≤)')}</span>
          </button>
        </div>

        {/* Target Price Input + Quick % Presets */}
        <div className="space-y-2">
          <div className="relative">
            <input
              type="number"
              step="any"
              value={targetInput}
              onChange={(e) => setTargetInput(e.target.value)}
              placeholder={
                activeInst
                  ? `${t('Hedef fiyat', 'Target price')} (${fmtInput(
                      activeInst.priceTry * (condition === 'above' ? 1.03 : 0.97)
                    )})`
                  : t('Hedef fiyat...', 'Target price...')
              }
              className="w-full h-9 pl-3 pr-12 rounded-lg bg-[#111723] border border-white/[0.08] font-mono font-bold text-xs text-white tabular-nums focus:border-[#F5D37A]/60 focus:outline-none"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono font-bold text-[#7D8899]">
              {quoteCurrency}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-1">
            {[-5, -2, 2, 5, 10].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => applyPctPreset(pct)}
                className={`py-1 rounded-md font-mono text-[10px] font-bold border transition-colors cursor-pointer ${
                  pct > 0
                    ? 'bg-[#0ECB81]/8 hover:bg-[#0ECB81]/18 border-[#0ECB81]/25 text-[#0ECB81]'
                    : 'bg-[#F6465D]/8 hover:bg-[#F6465D]/18 border-[#F6465D]/25 text-[#F6465D]'
                }`}
              >
                {pct > 0 ? `+${pct}%` : `${pct}%`}
              </button>
            ))}
          </div>
        </div>

        {/* Optional Note + Submit */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            maxLength={60}
            placeholder={t('Alarm notu (örn: Direnç kırılımı)', 'Optional note (e.g. Breakout)')}
            className="flex-1 h-9 px-3 rounded-lg bg-[#111723] border border-white/[0.08] text-xs text-white placeholder:text-[#647082] focus:border-[#F5D37A]/60 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!targetInput || Number(targetInput) <= 0}
            className="h-9 px-3.5 rounded-lg gold-gradient text-[#07090D] font-extrabold text-xs inline-flex items-center gap-1 cursor-pointer disabled:opacity-45 shrink-0 hover:brightness-105 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t('Alarm Kur', 'Set Alert')}</span>
          </button>
        </div>
      </form>

      {/* Active vs Triggered Switcher */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center p-0.5 rounded-lg bg-[#0A0E16] border border-white/[0.07]">
          <button
            type="button"
            onClick={() => setActiveListTab('active')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
              activeListTab === 'active'
                ? 'bg-[#1D2536] text-[#F5D37A]'
                : 'text-[#848E9C] hover:text-white'
            }`}
          >
            {t('Aktif Alarmlar', 'Active')} ({state.priceAlerts.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveListTab('history')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
              activeListTab === 'history'
                ? 'bg-[#1D2536] text-[#0ECB81]'
                : 'text-[#848E9C] hover:text-white'
            }`}
          >
            {t('Tetiklenenler', 'Triggered')} ({triggeredHistory.length})
          </button>
        </div>

        {activeListTab === 'history' && triggeredHistory.length > 0 && (
          <button
            type="button"
            onClick={clearTriggeredPriceAlerts}
            className="text-[11px] font-semibold text-[#848E9C] hover:text-[#F6465D] cursor-pointer transition-colors"
          >
            {t('Geçmişi Temizle', 'Clear History')}
          </button>
        )}
      </div>

      {/* Active Alerts List with Live Proximity Distance */}
      {activeListTab === 'active' ? (
        <div className="space-y-2 max-h-[250px] overflow-y-auto pr-0.5">
          {state.priceAlerts.length === 0 ? (
            <div className="rounded-xl bg-[#0A0E16] border border-white/[0.06] py-7 px-4 text-center text-xs text-[#7D8899]">
              {t(
                'Henüz aktif fiyat alarmı yok. Yukarıdan hedef seviye ekleyerek anlık bildirim alabilirsiniz.',
                'No active price alerts yet. Set a target price above to get instant alerts.'
              )}
            </div>
          ) : (
            state.priceAlerts.map((al) => {
              const inst = marketMap[al.symbol];
              const curPrice = inst?.priceTry ?? al.targetPriceTry;
              const diffPct =
                curPrice > 0 ? ((al.targetPriceTry - curPrice) / curPrice) * 100 : 0;
              const absDiffPct = Math.abs(diffPct);
              const proximityPct = Math.max(8, Math.min(98, 100 - absDiffPct * 8));
              const isAbove = al.condition === 'above';

              return (
                <div
                  key={al.id}
                  className="rounded-xl bg-[#0A0E16] border border-white/[0.07] p-3 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="font-mono font-extrabold text-white">{al.symbol}</span>
                        <span
                          className={`font-mono text-[10px] font-bold inline-flex items-center gap-0.5 ${
                            isAbove ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                          }`}
                        >
                          {isAbove ? (
                            <TrendingUp className="w-3 h-3" />
                          ) : (
                            <TrendingDown className="w-3 h-3" />
                          )}
                          {isAbove ? '≥' : '≤'}{' '}
                          {inst
                            ? formatInstrumentPrice(
                                al.targetPriceTry,
                                inst,
                                state.currency,
                                state.usdTryRate
                              )
                            : al.targetPriceTry.toFixed(2)}
                        </span>
                      </div>
                      <div className="text-[10px] font-mono text-[#7D8899] tabular-nums mt-0.5">
                        {t('Anlık', 'Now')}:{' '}
                        {inst
                          ? formatInstrumentPrice(
                              curPrice,
                              inst,
                              state.currency,
                              state.usdTryRate
                            )
                          : '-'}{' '}
                        ·{' '}
                        <span className="text-[#F5D37A] font-semibold">
                          {absDiffPct.toFixed(2)}% {t('kaldı', 'away')}
                        </span>
                      </div>
                      {al.note && (
                        <div className="text-[10px] text-[#9AA5B6] truncate mt-0.5">{al.note}</div>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {onNavigate && (
                        <button
                          type="button"
                          onClick={() =>
                            onNavigate('trade', { symbol: al.symbol, tradeTab: 'terminal' })
                          }
                          className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] text-[#9AA5B6] hover:text-[#F5D37A] cursor-pointer transition-colors"
                          title={t('Grafikte Aç', 'Open Chart')}
                        >
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removePriceAlert(al.id)}
                        className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-[#F6465D]/15 text-[#9AA5B6] hover:text-[#F6465D] cursor-pointer transition-colors"
                        title={t('Alarmı Sil', 'Remove Alert')}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Proximity Meter */}
                  <div className="h-1 w-full rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${proximityPct}%`,
                        backgroundColor: isAbove ? '#0ECB81' : '#F6465D',
                      }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="space-y-2 max-h-[250px] overflow-y-auto pr-0.5">
          {triggeredHistory.length === 0 ? (
            <div className="rounded-xl bg-[#0A0E16] border border-white/[0.06] py-7 px-4 text-center text-xs text-[#7D8899]">
              {t('Henüz tetiklenen fiyat alarmı bulunmuyor.', 'No triggered price alerts yet.')}
            </div>
          ) : (
            triggeredHistory.map((hit) => {
              const inst = marketMap[hit.symbol];
              return (
                <div
                  key={hit.id}
                  className="rounded-xl bg-[#0A0E16] border border-[#0ECB81]/25 p-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0ECB81] shrink-0" />
                      <span className="font-mono font-bold text-white">{hit.symbol}</span>
                      <span className="text-[#7D8899] font-mono text-[10px]">
                        {hit.condition === 'above' ? '≥' : '≤'}{' '}
                        {inst
                          ? formatInstrumentPrice(
                              hit.targetPriceTry,
                              inst,
                              state.currency,
                              state.usdTryRate
                            )
                          : hit.targetPriceTry.toFixed(2)}
                      </span>
                    </div>
                    {hit.note && (
                      <div className="text-[10px] text-[#9AA5B6] truncate mt-0.5">{hit.note}</div>
                    )}
                  </div>
                  <div className="text-right font-mono text-[10px] text-[#7D8899] tabular-nums shrink-0">
                    {new Date(hit.triggeredAt).toLocaleTimeString('tr-TR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
