import { useState } from 'react';
import { AcademyHubView, AcademySubTab } from './components/AcademyHubView';
import { AdminControlPanelView } from './components/AdminControlPanelView';
import { BrokerageCommandView } from './components/BrokerageCommandView';
import { DashboardView } from './components/DashboardView';
import { GameArenaView, GameSubTab } from './components/GameArenaView';
import { HoldingHubView } from './components/HoldingHubView';
import { Layout } from './components/Layout';
import { PremiumStoreView } from './components/PremiumStoreView';
import { ProfileView } from './components/ProfileView';
import { SplashScreen } from './components/SplashScreen';
import { TradeHubView } from './components/TradeHubView';
import { WealthEnginesView } from './components/WealthEnginesView';
import { useAppSettings } from './contexts/AppSettingsContext';
import { useAuth } from './contexts/AuthContext';
import { useGameEngine } from './hooks/useGameEngine';
import { HoldingSubTab, NavSection, TradeSubTab } from './types';

export default function App() {
  useAppSettings();
  const { isMasterAdmin } = useAuth();
  const engine = useGameEngine();
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('broker_academy_splash_seen') !== '1';
    } catch {
      return true;
    }
  });
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [tradeTargetSymbol, setTradeTargetSymbol] = useState<string | undefined>(undefined);
  const [tradeSelectionNonce, setTradeSelectionNonce] = useState<number>(0);
  const [tradeTargetTab, setTradeTargetTab] = useState<TradeSubTab>('terminal');
  const [holdingTargetTab, setHoldingTargetTab] = useState<HoldingSubTab>('overview');
  const [academyTargetTab, setAcademyTargetTab] = useState<AcademySubTab>('learn');
  const [gameTargetTab, setGameTargetTab] = useState<GameSubTab>('rush');

  const handleNavigate = (
    section: NavSection,
    opts?: {
      symbol?: string;
      tradeTab?: TradeSubTab;
      holdingTab?: HoldingSubTab;
      academyTab?: AcademySubTab;
      gameTab?: GameSubTab;
    }
  ) => {
    if (section === 'admin' && !isMasterAdmin) {
      setActiveSection('dashboard');
      return;
    }
    if (opts?.symbol) {
      setTradeTargetSymbol(opts.symbol);
      setTradeSelectionNonce((n) => n + 1);
    }
    if (opts?.tradeTab) setTradeTargetTab(opts.tradeTab);
    if (opts?.holdingTab) setHoldingTargetTab(opts.holdingTab);
    if (opts?.academyTab) setAcademyTargetTab(opts.academyTab);
    if (opts?.gameTab) setGameTargetTab(opts.gameTab);
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (showSplash) {
    return (
      <SplashScreen
        binanceConnected={engine.binanceConnected}
        marketCount={engine.markets.length}
        markets={engine.markets}
        currency={engine.state.currency}
        usdTryRate={engine.state.usdTryRate}
        onFinish={(target, targetSymbol) => {
          setShowSplash(false);
          if (targetSymbol) {
            handleNavigate('trade', { symbol: targetSymbol, tradeTab: 'terminal' });
            return;
          }
          if (target) {
            setActiveSection(target);
            if (target === 'trade') setTradeTargetTab('terminal');
          }
        }}
      />
    );
  }

  return (
    <Layout
      engine={engine}
      activeSection={activeSection}
      onSelectSection={(sec) => {
        if (sec === 'admin' && !isMasterAdmin) {
          setActiveSection('dashboard');
          return;
        }
        setActiveSection(sec);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      onQuickJumpSymbol={(sym) =>
        handleNavigate('trade', { symbol: sym, tradeTab: 'terminal' })
      }
      onNavigate={handleNavigate}
    >
      {activeSection === 'dashboard' && (
        <DashboardView engine={engine} onNavigate={handleNavigate} />
      )}
      {activeSection === 'trade' && (
        <TradeHubView
          engine={engine}
          initialSymbol={tradeTargetSymbol}
          selectionNonce={tradeSelectionNonce}
          initialTab={tradeTargetTab}
          onNavigate={handleNavigate}
        />
      )}
      {activeSection === 'brokerage' && (
        <BrokerageCommandView engine={engine} onNavigate={handleNavigate} />
      )}
      {activeSection === 'holding' && (
        <HoldingHubView engine={engine} initialSubTab={holdingTargetTab} />
      )}
      {activeSection === 'academy' && (
        <AcademyHubView
          engine={engine}
          initialSubTab={academyTargetTab}
          onJumpToSymbol={(sym) =>
            handleNavigate('trade', { symbol: sym, tradeTab: 'terminal' })
          }
        />
      )}
      {activeSection === 'game' && (
        <GameArenaView engine={engine} initialSubTab={gameTargetTab} />
      )}
      {activeSection === 'wealth' && <WealthEnginesView engine={engine} />}
      {activeSection === 'admin' && <AdminControlPanelView engine={engine} />}
      {activeSection === 'store' && <PremiumStoreView engine={engine} />}
      {activeSection === 'profile' && (
        <ProfileView engine={engine} onNavigate={handleNavigate} />
      )}
    </Layout>
  );
}
