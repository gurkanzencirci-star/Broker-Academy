import React, { useMemo } from 'react';
import { Coins } from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { CASHFLOW_VENTURES, getVentureIncomePerMin } from '../data/wealthEngines';
import { GameEngine } from '../hooks/useGameEngine';
import { HoldingSubTab, NavSection, TradeSubTab } from '../types';
import { formatMoney } from '../utils/formatters';
import { emitGameJuice, playArcadeChord } from '../utils/gameJuice';
import { AcademySubTab } from './AcademyHubView';
import { GameSubTab } from './GameArenaView';

interface GlobalEmpireQuickDockProps {
  engine: GameEngine;
  onOpenLauncher: () => void;
  onNavigate: (
    section: NavSection,
    opts?: {
      symbol?: string;
      tradeTab?: TradeSubTab;
      holdingTab?: HoldingSubTab;
      academyTab?: AcademySubTab;
      gameTab?: GameSubTab;
    }
  ) => void;
}

/**
 * Minimalist Context-Aware Cash Harvest Action
 * Appears cleanly only when passive empire / brokerage vaults have collectible cash,
 * keeping the viewport completely uncluttered during normal trading and analysis.
 */
export const GlobalEmpireQuickDock: React.FC<GlobalEmpireQuickDockProps> = ({
  engine,
}) => {
  const { state, collectAllVentures, collectZncFinanceDividends } = engine;
  const { t, maskMoney } = useAppSettings();

  const pendingHarvestTry = useMemo(() => {
    const now = Date.now();
    let total = state.zncFinance?.established
      ? Math.max(0, state.zncFinance.accumulatedFeesTry || 0)
      : 0;
    CASHFLOW_VENTURES.forEach((v) => {
      const owned = state.ownedVentures?.[v.id];
      if (!owned || owned.level <= 0) return;
      const elapsedMin = Math.min(240, Math.max(0, (now - (owned.lastCollectedAt || now)) / 60_000));
      total += getVentureIncomePerMin(v.baseIncomePerMinTry, owned.level) * elapsedMin;
    });
    return Math.floor(total);
  }, [state.ownedVentures, state.zncFinance]);

  if (pendingHarvestTry < 1_000) return null;

  const handleGlobalHarvest = () => {
    if (state.zncFinance?.established && (state.zncFinance.accumulatedFeesTry || 0) > 0) {
      collectZncFinanceDividends();
    }
    collectAllVentures();
    playArcadeChord('vault');
    emitGameJuice(
      `+${formatMoney(pendingHarvestTry, state.currency, state.usdTryRate, true)}`,
      'cash',
      {
        sublabel: t('Tüm Kasalar Anında Toplandı!', 'All Empire Vaults Harvested!'),
        confetti: true,
        playSynth: false,
      }
    );
  };

  return (
    <div className="fixed bottom-[76px] lg:bottom-5 left-3 lg:left-[272px] z-30">
      <button
        type="button"
        onClick={handleGlobalHarvest}
        className="h-10 px-4 rounded-xl gold-gradient text-[#07090D] font-extrabold text-xs flex items-center gap-2 cursor-pointer hover:brightness-105 active:scale-[0.98] transition-all shadow-[0_10px_28px_-6px_rgba(252,213,53,0.55)]"
        title={t('Biriken pasif gelirleri tek tıkla kasana aktar', 'Collect all ready passive revenue in 1 click')}
      >
        <Coins className="w-4 h-4 shrink-0" />
        <span>{t('Gelir Topla', 'Collect')}</span>
        <span className="font-mono tabular-nums font-black">
          +{maskMoney(formatMoney(pendingHarvestTry, state.currency, state.usdTryRate, true))}
        </span>
      </button>
    </div>
  );
};
