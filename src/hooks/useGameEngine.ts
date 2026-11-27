import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { INITIAL_FORUM_POSTS } from '../data/community';
import {
  CONSULTING_TEMPLATES,
  COPY_TRADER_BOTS,
  EMPLOYEE_CANDIDATES,
  MINING_RIGS,
} from '../data/holdingAndBots';
import {
  HOLDING_DEPARTMENTS,
  getDepartmentUpgradeCost,
} from '../data/holdingBanking';
import {
  GLOBAL_CITY_ASSETS,
  HOLDING_MEETING_TEMPLATES,
  VC_STARTUP_CATALOG,
  generateCorporateMissionBatch,
  getGlobalCityAssetCost,
} from '../data/holdingExpansion';
import { DEFAULT_USD_TRY, INITIAL_MARKETS } from '../data/markets';
import {
  BADGE_DEFINITIONS,
  COMPANY_ASSETS,
  LUXURY_ITEMS,
  OFFICE_TIERS,
} from '../data/tycoon';
import {
  CASHFLOW_VENTURES,
  getVentureIncomePerMin,
  getVentureUpgradeCost,
} from '../data/wealthEngines';
import {
  fetchAllBinanceUsdtInstruments,
  fetchAllLiveQuotes,
  fetchBinanceTickers,
  fetchRealBinanceWhaleTrades,
  fetchSingleLiveQuote,
  subscribeLiveCryptoStream,
} from '../services/binanceService';
import { generateLiveSignals } from '../data/signalsAndBaskets';
import { REAL_ESTATE_PROJECTS } from '../data/gameArena';
import {
  BROKERAGE_DIRECTORS,
  BROKERAGE_MANAGERS,
  LISTING_CANDIDATE_POOL,
  ZNC_DESKS,
  ZNC_ESTABLISH_COST_TRY,
  ZNC_LICENSE_TIERS,
  calculateZncFinanceMetrics,
  createInitialZncFinanceState,
  getDirectorUpgradeCost,
  getZncDeskUpgradeCost,
  hydrateZncFinanceState,
} from '../data/zncFinance';
import {
  PRESTIGE_REQUIREMENT_TRY,
  SKILL_TREE_NODES,
  calculateSkillBonuses,
} from '../data/skillTreeAndBosses';
import { emitGameJuice } from '../utils/gameJuice';
import {
  ActiveCopyTrade,
  ActiveLoan,
  AdminConfig,
  BadgeDefinition,
  BotTradeFeedItem,
  BrokerageActivityLog,
  BrokerageAssetStatus,
  BrokerageDirectorRole,
  BrokerageListedAsset,
  BrokerageManagerId,
  BrokeragePolicyStance,
  ConsultingContract,
  CorporateMission,
  CurrencyDisplay,
  DcaPlan,
  ForumPost,
  GridBot,
  HiredEmployee,
  HoldingDeptId,
  HoldingIpoState,
  HoldingMeetingRecord,
  HrActionLog,
  HrAutomationSettings,
  HrHiringStrategy,
  InboxEmail,
  IpoExchange,
  IpoStepId,
  IpoUnderwriterTier,
  JournalEntry,
  KapDisclosureItem,
  LeveragedPosition,
  SplitActionRecord,
  LiveFlashCatalyst,
  LoanRequestOptions,
  MarketCategory,
  MarketIpoPosition,
  MarginMode,
  MarketInstrument,
  MarketNotification,
  NotificationPreferences,
  OptionContract,
  OwnedProject,
  PendingOrder,
  PlayerState,
  PositionSide,
  PriceAlert,
  RealWhaleTrade,
  SpotHolding,
  SubscriptionTier,
  TradeRecord,
  VaultDeposit,
  VcInvestment,
  ZncDeskId,
  ZncFinanceState,
} from '../types';
import {
  calculateLevelFromXp,
  calculateLiquidationMetrics,
  formatMoney,
  formatPrice,
  playFeedbackTone,
} from '../utils/formatters';
import { evaluateOptionContract } from '../utils/optionsPricing';

const STORAGE_KEY = 'finans_imparatorlugu_state_v1';

export interface ToastMessage {
  id: string;
  title: string;
  detail?: string;
  symbol?: string;
  senderName?: string;
  category?: 'mail' | 'znc' | 'trade' | 'whale' | 'system';
  timestamp?: number;
  tone: 'success' | 'error' | 'gold' | 'info';
}

export const DEFAULT_NOTIFICATION_PREFS: NotificationPreferences = {
  whatsappStyle: true,
  allowExecutiveMail: true,
  allowZncFinanceReports: true,
  allowTradeAlerts: true,
  allowWhaleAlerts: true,
  popupDurationSec: 7,
  showPreviewText: true,
  customSenderTitle: 'ZncFinance & Holding',
};

function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function createInitialState(): PlayerState {
  const now = Date.now();
  return {
    playerName: 'Yatırımcı Patron',
    inviteCode: generateInviteCode(),
    cashTry: 500_000,
    xp: 120,
    day: 1,
    creditScore: 780,
    usdTryRate: DEFAULT_USD_TRY,
    officeLevel: 1,
    holdings: {
      BTC: {
        symbol: 'BTC',
        quantity: 0.025,
        avgCostTry: 3_620_000,
        totalInvestedTry: 90_500,
      },
      THYAO: {
        symbol: 'THYAO',
        quantity: 160,
        avgCostTry: 306.0,
        totalInvestedTry: 48_960,
      },
    },
    positions: [],
    pendingOrders: [],
    priceAlerts: [],
    watchlist: ['BTC', 'ETH', 'SOL', 'THYAO', 'ASELS', 'GAUTRY'],
    trades: [
      {
        id: 'init_1',
        symbol: 'BTC',
        name: 'Bitcoin',
        category: 'crypto',
        type: 'SPOT_BUY',
        quantity: 0.025,
        priceTry: 3_620_000,
        notionalTry: 90_500,
        feeTry: 90.5,
        leverage: 1,
        realizedPnlTry: 0,
        timestamp: now - 3_600_000 * 4,
        note: 'Başlangıç portföyü',
      },
      {
        id: 'init_2',
        symbol: 'THYAO',
        name: 'Türk Hava Yolları',
        category: 'bist',
        type: 'SPOT_BUY',
        quantity: 160,
        priceTry: 306.0,
        notionalTry: 48_960,
        feeTry: 48.96,
        leverage: 1,
        realizedPnlTry: 0,
        timestamp: now - 3_600_000 * 2,
        note: 'Başlangıç BIST pozisyonu',
      },
    ],
    ownedCompanies: {},
    ownedLuxury: {},
    completedModules: [],
    viewedGlossaryIds: [],
    claimedBadges: [],
    calculatorRuns: 0,
    maxLeverageUsed: 1,
    lastWheelSpinAt: 0,
    netWorthHistory: [
      { day: 1, timestamp: now - 7_200_000, netWorthTry: 615_000, cashTry: 500_000 },
      { day: 1, timestamp: now - 3_600_000, netWorthTry: 632_000, cashTry: 500_000 },
      { day: 1, timestamp: now, netWorthTry: 642_000, cashTry: 500_000 },
    ],
    forumPosts: INITIAL_FORUM_POSTS,
    soundEnabled: true,
    notificationsEnabled: true,
    currency: 'TRY',
    dataFeedMode: 'binance',
    subscriptionTier: 'free',
    appMode: 'lite',
    adsRemoved: false,
    ownedStoreItems: [],
    dailyStreak: 1,
    lastDailyCheckIn: 0,
    claimedMissionIds: [],
    chartDrillsCompleted: 0,
    chartDrillsCorrect: 0,
    holdingName: 'Atlas Kapital Holding A.Ş.',
    holdingDepartments: {
      treasury: 0,
      rd: 0,
      energy: 0,
      pr: 0,
    },
    ipo: {
      status: 'preparing',
      ticker: 'ATLS',
      exchange: 'BIST Yıldız Pazar',
      floatPct: 25,
      underwriterTier: null,
      completedSteps: [],
      demandMultiple: 0,
      ipoPriceTry: 0,
      currentPriceTry: 0,
      totalShares: 10_000_000,
      founderSharesPct: 100,
      raisedCashTry: 0,
      listedAtDay: null,
      priceHistory: [],
      totalDividendsPaidTry: 0,
      lastDividendDay: 0,
      publicInvestorsCount: 0,
      analystRating: 'AL',
      paidInCapitalTry: 10_000_000,
      autoKapEnabled: true,
      lastSplitDay: 0,
      kapAnnouncements: [],
      splitHistory: [],
    },
    employees: [],
    ownedMiningRigs: {},
    consultingContracts: CONSULTING_TEMPLATES.slice(0, 2).map((tpl, idx) => ({
      ...tpl,
      id: `cons_init_${idx + 1}`,
      status: 'offer',
      assignedEmployeeId: null,
      daysRemaining: tpl.durationDays,
      accumulatedPnlTry: 0,
    })),
    inboxEmails: [
      {
        id: 'mail_welcome_assistant',
        senderName: 'Selin Kaya',
        senderRole: 'Kıdemli Yönetici Asistanı',
        subject: 'Günaydın Efendim — Broker Academy Holding Rapor Sistemi Hazır',
        category: 'balance',
        body: 'Hoş geldiniz! Holding yönetiminiz boyunca günlük bilanço, kasa/portföy durumu, maaşlı çalışanlarınızın kâr-zarar performansı, mining gelirleri ve yeni danışmanlık tekliflerini düzenli olarak gelen kutunuza ileteceğim. İstediğiniz an tek tıkla anlık bilanço raporu talep edebilirsiniz.',
        metrics: [
          { label: 'Başlangıç Kasası', value: '500.000 ₺', positive: true },
          { label: 'Aktif Danışmanlık Teklifi', value: '2 Yeni Teklif', positive: true },
          { label: 'Aktif Çalışan', value: '0 Trader' },
        ],
        timestamp: now - 60_000,
        read: false,
      },
    ],
    activeCopyTrades: [],
    vaultDeposits: [],
    activeLoans: [],
    journalEntries: [],
    ownedProjects: [],
    claimedPassLevels: [],
    arenaWins: 0,
    arenaLosses: 0,
    arenaStreak: 0,
    resolvedEventIds: [],
    gridBots: [],
    dcaPlans: [],
    marketIpoPositions: [],
    claimedLeagueTiers: [],
    optionContracts: [],
    academyHearts: 5,
    academyComboXp: 0,
    hrSettings: {
      autoHireEnabled: true,
      autoFireUnderperformers: true,
      autoBonusTopPerformers: true,
      autoReplaceFired: true,
      targetTeamSize: 4,
      minWinRateThreshold: 55,
      maxConsecutiveLosses: 2,
      reserveCashTry: 100_000,
      hiringStrategy: 'balanced_roi',
    },
    hrLogs: [],
    holdingMeetings: [],
    corporateMissions: generateCorporateMissionBatch(12, 0),
    activeBuffs: {
      moraleBoostDays: 0,
      winRateBoostPct: 0,
      dealBonusPct: 0,
    },
    globalCityAssets: {},
    vcInvestments: [],
    ownedVentures: {},
    flashDealsClaimed: 0,
    comboStreak: 1,
    adminConfig: {
      commissionRatePct: 0.06,
      maxLeverageOverride: 125,
      passiveIncomeMultiplier: 1,
      xpMultiplier: 1,
      announcementBanner: '',
      usdTryOverride: null,
      customPriceOverrides: {},
      modulesEnabled: {
        copyTrade: true,
        options: true,
        bots: true,
        whaleAlerts: true,
      },
    },
    zncFinance: createInitialZncFinanceState(),
    notificationPrefs: { ...DEFAULT_NOTIFICATION_PREFS },
  };
}

function loadSavedState(): PlayerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<PlayerState>;
    const base = createInitialState();
    return {
      ...base,
      ...parsed,
      notificationsEnabled:
        typeof parsed.notificationsEnabled === 'boolean' ? parsed.notificationsEnabled : true,
      pendingOrders: Array.isArray(parsed.pendingOrders) ? parsed.pendingOrders : [],
      priceAlerts: Array.isArray(parsed.priceAlerts) ? parsed.priceAlerts : [],
      ownedStoreItems: Array.isArray(parsed.ownedStoreItems) ? parsed.ownedStoreItems : [],
      claimedMissionIds: Array.isArray(parsed.claimedMissionIds) ? parsed.claimedMissionIds : [],
      holdingName:
        typeof parsed.holdingName === 'string' && parsed.holdingName.trim().length > 0
          ? parsed.holdingName
          : base.holdingName,
      holdingDepartments:
        parsed.holdingDepartments && typeof parsed.holdingDepartments === 'object'
          ? {
              treasury: Number(parsed.holdingDepartments.treasury) || 0,
              rd: Number(parsed.holdingDepartments.rd) || 0,
              energy: Number(parsed.holdingDepartments.energy) || 0,
              pr: Number(parsed.holdingDepartments.pr) || 0,
            }
          : base.holdingDepartments,
      ownedVentures:
        parsed.ownedVentures && typeof parsed.ownedVentures === 'object'
          ? parsed.ownedVentures
          : {},
      flashDealsClaimed:
        typeof parsed.flashDealsClaimed === 'number' && Number.isFinite(parsed.flashDealsClaimed)
          ? parsed.flashDealsClaimed
          : 0,
      comboStreak:
        typeof parsed.comboStreak === 'number' && Number.isFinite(parsed.comboStreak)
          ? Math.max(1, parsed.comboStreak)
          : 1,
      adminConfig:
        parsed.adminConfig && typeof parsed.adminConfig === 'object'
          ? {
              ...base.adminConfig,
              ...parsed.adminConfig,
              customPriceOverrides:
                parsed.adminConfig.customPriceOverrides &&
                typeof parsed.adminConfig.customPriceOverrides === 'object'
                  ? parsed.adminConfig.customPriceOverrides
                  : {},
              modulesEnabled: {
                ...base.adminConfig.modulesEnabled,
                ...(parsed.adminConfig.modulesEnabled ?? {}),
              },
            }
          : base.adminConfig,
      dataFeedMode: 'binance',
      zncFinance: hydrateZncFinanceState(parsed.zncFinance),
      notificationPrefs:
        parsed.notificationPrefs && typeof parsed.notificationPrefs === 'object'
          ? {
              ...DEFAULT_NOTIFICATION_PREFS,
              ...parsed.notificationPrefs,
            }
          : { ...DEFAULT_NOTIFICATION_PREFS },
      ipo:
        parsed.ipo && typeof parsed.ipo === 'object'
          ? {
              ...base.ipo,
              ...parsed.ipo,
              completedSteps: Array.isArray(parsed.ipo.completedSteps)
                ? parsed.ipo.completedSteps
                : [],
              priceHistory: Array.isArray(parsed.ipo.priceHistory)
                ? parsed.ipo.priceHistory
                : [],
              paidInCapitalTry:
                typeof parsed.ipo.paidInCapitalTry === 'number' && parsed.ipo.paidInCapitalTry > 0
                  ? parsed.ipo.paidInCapitalTry
                  : parsed.ipo.totalShares || base.ipo.totalShares,
              autoKapEnabled:
                typeof parsed.ipo.autoKapEnabled === 'boolean' ? parsed.ipo.autoKapEnabled : true,
              kapAnnouncements: Array.isArray(parsed.ipo.kapAnnouncements)
                ? parsed.ipo.kapAnnouncements
                : [],
              splitHistory: Array.isArray(parsed.ipo.splitHistory)
                ? parsed.ipo.splitHistory
                : [],
            }
          : base.ipo,
      employees: Array.isArray(parsed.employees) ? parsed.employees : [],
      ownedMiningRigs:
        parsed.ownedMiningRigs && typeof parsed.ownedMiningRigs === 'object'
          ? parsed.ownedMiningRigs
          : {},
      consultingContracts:
        Array.isArray(parsed.consultingContracts) && parsed.consultingContracts.length > 0
          ? parsed.consultingContracts
          : base.consultingContracts,
      inboxEmails:
        Array.isArray(parsed.inboxEmails) && parsed.inboxEmails.length > 0
          ? parsed.inboxEmails
          : base.inboxEmails,
      activeCopyTrades: Array.isArray(parsed.activeCopyTrades) ? parsed.activeCopyTrades : [],
      vaultDeposits: Array.isArray(parsed.vaultDeposits) ? parsed.vaultDeposits : [],
      activeLoans: Array.isArray(parsed.activeLoans) ? parsed.activeLoans : [],
      journalEntries: Array.isArray(parsed.journalEntries) ? parsed.journalEntries : [],
      ownedProjects: Array.isArray(parsed.ownedProjects) ? parsed.ownedProjects : [],
      claimedPassLevels: Array.isArray(parsed.claimedPassLevels) ? parsed.claimedPassLevels : [],
      arenaWins: typeof parsed.arenaWins === 'number' ? parsed.arenaWins : 0,
      arenaLosses: typeof parsed.arenaLosses === 'number' ? parsed.arenaLosses : 0,
      arenaStreak: typeof parsed.arenaStreak === 'number' ? parsed.arenaStreak : 0,
      resolvedEventIds: Array.isArray(parsed.resolvedEventIds) ? parsed.resolvedEventIds : [],
      gridBots: Array.isArray(parsed.gridBots) ? parsed.gridBots : [],
      dcaPlans: Array.isArray(parsed.dcaPlans) ? parsed.dcaPlans : [],
      marketIpoPositions: Array.isArray(parsed.marketIpoPositions) ? parsed.marketIpoPositions : [],
      claimedLeagueTiers: Array.isArray(parsed.claimedLeagueTiers) ? parsed.claimedLeagueTiers : [],
      optionContracts: Array.isArray(parsed.optionContracts) ? parsed.optionContracts : [],
      academyHearts:
        typeof parsed.academyHearts === 'number'
          ? Math.max(0, Math.min(5, parsed.academyHearts))
          : 5,
      academyComboXp: typeof parsed.academyComboXp === 'number' ? parsed.academyComboXp : 0,
      hrSettings:
        parsed.hrSettings && typeof parsed.hrSettings === 'object'
          ? {
              autoHireEnabled:
                typeof parsed.hrSettings.autoHireEnabled === 'boolean'
                  ? parsed.hrSettings.autoHireEnabled
                  : true,
              autoFireUnderperformers:
                typeof parsed.hrSettings.autoFireUnderperformers === 'boolean'
                  ? parsed.hrSettings.autoFireUnderperformers
                  : true,
              autoBonusTopPerformers:
                typeof parsed.hrSettings.autoBonusTopPerformers === 'boolean'
                  ? parsed.hrSettings.autoBonusTopPerformers
                  : true,
              autoReplaceFired:
                typeof parsed.hrSettings.autoReplaceFired === 'boolean'
                  ? parsed.hrSettings.autoReplaceFired
                  : true,
              targetTeamSize:
                typeof parsed.hrSettings.targetTeamSize === 'number'
                  ? Math.max(1, Math.min(EMPLOYEE_CANDIDATES.length, Math.round(parsed.hrSettings.targetTeamSize)))
                  : 4,
              minWinRateThreshold:
                typeof parsed.hrSettings.minWinRateThreshold === 'number'
                  ? Math.max(40, Math.min(75, Math.round(parsed.hrSettings.minWinRateThreshold)))
                  : 55,
              maxConsecutiveLosses:
                typeof parsed.hrSettings.maxConsecutiveLosses === 'number'
                  ? Math.max(1, Math.min(4, Math.round(parsed.hrSettings.maxConsecutiveLosses)))
                  : 2,
              reserveCashTry:
                typeof parsed.hrSettings.reserveCashTry === 'number'
                  ? Math.max(0, parsed.hrSettings.reserveCashTry)
                  : 100_000,
              hiringStrategy:
                parsed.hrSettings.hiringStrategy === 'best_winrate' ||
                parsed.hrSettings.hiringStrategy === 'lowest_cost' ||
                parsed.hrSettings.hiringStrategy === 'balanced_roi'
                  ? parsed.hrSettings.hiringStrategy
                  : 'balanced_roi',
            }
          : base.hrSettings,
      hrLogs: Array.isArray(parsed.hrLogs) ? parsed.hrLogs.slice(0, 50) : [],
      holdingMeetings: Array.isArray(parsed.holdingMeetings) ? parsed.holdingMeetings : [],
      corporateMissions:
        Array.isArray(parsed.corporateMissions) && parsed.corporateMissions.length > 0
          ? parsed.corporateMissions
          : base.corporateMissions,
      activeBuffs:
        parsed.activeBuffs && typeof parsed.activeBuffs === 'object'
          ? {
              moraleBoostDays: Number(parsed.activeBuffs.moraleBoostDays) || 0,
              winRateBoostPct: Number(parsed.activeBuffs.winRateBoostPct) || 0,
              dealBonusPct: Number(parsed.activeBuffs.dealBonusPct) || 0,
            }
          : base.activeBuffs,
      globalCityAssets:
        parsed.globalCityAssets && typeof parsed.globalCityAssets === 'object'
          ? parsed.globalCityAssets
          : {},
      vcInvestments: Array.isArray(parsed.vcInvestments) ? parsed.vcInvestments : [],
      subscriptionTier:
        parsed.subscriptionTier === 'pro' || parsed.subscriptionTier === 'vip'
          ? parsed.subscriptionTier
          : 'free',
      appMode:
        (parsed.subscriptionTier === 'pro' || parsed.subscriptionTier === 'vip') &&
        parsed.appMode === 'pro'
          ? 'pro'
          : 'lite',
      adsRemoved:
        parsed.adsRemoved === true ||
        parsed.subscriptionTier === 'pro' ||
        parsed.subscriptionTier === 'vip' ||
        (Array.isArray(parsed.ownedStoreItems) &&
          parsed.ownedStoreItems.includes('pack_remove_ads')),
      dailyStreak: typeof parsed.dailyStreak === 'number' ? parsed.dailyStreak : 1,
      lastDailyCheckIn:
        typeof parsed.lastDailyCheckIn === 'number' ? parsed.lastDailyCheckIn : 0,
      chartDrillsCompleted:
        typeof parsed.chartDrillsCompleted === 'number' ? parsed.chartDrillsCompleted : 0,
      chartDrillsCorrect:
        typeof parsed.chartDrillsCorrect === 'number' ? parsed.chartDrillsCorrect : 0,
      watchlist:
        Array.isArray(parsed.watchlist) && parsed.watchlist.length > 0
          ? parsed.watchlist
          : base.watchlist,
      forumPosts:
        Array.isArray(parsed.forumPosts) && parsed.forumPosts.length > 0
          ? parsed.forumPosts
          : base.forumPosts,
    };
  } catch {
    return createInitialState();
  }
}

export function getCompanyUpgradeCost(baseCost: number, currentLevel: number): number {
  return Math.round(baseCost * Math.pow(1.42, currentLevel));
}

export function useGameEngine() {
  const [state, setState] = useState<PlayerState>(loadSavedState);
  const [markets, setMarkets] = useState<MarketInstrument[]>(INITIAL_MARKETS);
  const [binanceConnected, setBinanceConnected] = useState(false);
  const [dayProgressPct, setDayProgressPct] = useState(0);
  const [daySecondsRemaining, setDaySecondsRemaining] = useState(60);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [whaleAlertsEnabled, setWhaleAlertsEnabled] = useState(true);
  const [liveWhaleTrades, setLiveWhaleTrades] = useState<RealWhaleTrade[]>([]);
  const [latestExecutiveBanner, setLatestExecutiveBanner] = useState<InboxEmail | null>(null);
  const seenWhaleIdsRef = useRef<Set<string>>(new Set());
  const lastSeenMailIdRef = useRef<string | null>(state.inboxEmails[0]?.id ?? null);
  const executiveBannerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [notifications, setNotifications] = useState<MarketNotification[]>([]);

  const [botFeed, setBotFeed] = useState<BotTradeFeedItem[]>(() => [
    {
      id: 'bf_init_1',
      traderId: 'bot_ahmet',
      traderName: 'Ahmet Karahan',
      avatarBg: '#FCD535',
      symbol: 'BTC',
      side: 'LONG',
      leverage: 10,
      actionText: '10x BTC LONG pozisyonunu +%4,8 kârla kapattı',
      pnlPct: 4.8,
      timestamp: Date.now() - 40_000,
    },
    {
      id: 'bf_init_2',
      traderId: 'bot_merve',
      traderName: 'Merve Aydın',
      avatarBg: '#0ECB81',
      symbol: 'THYAO',
      side: 'SPOT',
      leverage: 1,
      actionText: 'THYAO destek bölgesinden kademeli spot alım yaptı',
      pnlPct: 2.3,
      timestamp: Date.now() - 95_000,
    },
    {
      id: 'bf_init_3',
      traderId: 'bot_oguzhan',
      traderName: 'Oğuzhan Tekin',
      avatarBg: '#38BDF8',
      symbol: 'SOL',
      side: 'LONG',
      leverage: 20,
      actionText: '20x SOL momentum kırılımında işlem açtı',
      pnlPct: 6.1,
      timestamp: Date.now() - 150_000,
    },
  ]);

  const stateRef = useRef(state);
  stateRef.current = state;

  const marketsRef = useRef(markets);
  marketsRef.current = markets;

  const whaleAlertsRef = useRef(whaleAlertsEnabled);
  whaleAlertsRef.current = whaleAlertsEnabled;

  const pushNotification = useCallback(
    (entry: Omit<MarketNotification, 'id' | 'timestamp' | 'read'>) => {
      if (!stateRef.current.notificationsEnabled) return;
      const item: MarketNotification = {
        ...entry,
        id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        timestamp: Date.now(),
        read: false,
      };
      setNotifications((prev) => [item, ...prev].slice(0, 40));
    },
    []
  );

  const pushToast = useCallback(
    (
      title: string,
      detail?: string,
      tone: ToastMessage['tone'] = 'info',
      symbol?: string,
      opts?: { senderName?: string; category?: ToastMessage['category']; force?: boolean }
    ) => {
      if (!stateRef.current.notificationsEnabled && !opts?.force) return;
      const prefs = stateRef.current.notificationPrefs ?? DEFAULT_NOTIFICATION_PREFS;
      const cat = opts?.category ?? (symbol ? 'trade' : 'system');
      if (!opts?.force) {
        if (cat === 'trade' && !prefs.allowTradeAlerts && tone !== 'error') return;
        if (cat === 'whale' && !prefs.allowWhaleAlerts) return;
        if (cat === 'znc' && !prefs.allowZncFinanceReports) return;
        if (cat === 'mail' && !prefs.allowExecutiveMail) return;
      }
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const defaultSender =
        cat === 'znc'
          ? 'ZncFinance Borsa A.Ş.'
          : cat === 'mail'
            ? 'Selin Kaya · Yönetici'
            : cat === 'whale'
              ? 'Balina & Piyasa Radarı'
              : symbol
                ? `${symbol} İşlem Masası`
                : prefs.customSenderTitle || 'BrokerAcademy';
      const durationMs = Math.max(3000, (prefs.popupDurationSec || 7) * 1000);
      setToasts((prev) => [
        ...prev.slice(-3),
        {
          id,
          title,
          detail,
          tone,
          symbol,
          senderName: opts?.senderName || defaultSender,
          category: cat,
          timestamp: Date.now(),
        },
      ]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, durationMs);
    },
    []
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => (n.read ? n : { ...n, read: true })));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const toggleWhaleAlerts = useCallback(() => {
    setWhaleAlertsEnabled((v) => !v);
  }, []);

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const unreadEmailsCount = useMemo(
    () => state.inboxEmails.filter((e) => !e.read).length,
    [state.inboxEmails]
  );

  const dismissExecutiveBanner = useCallback(() => {
    if (executiveBannerTimerRef.current) {
      clearTimeout(executiveBannerTimerRef.current);
      executiveBannerTimerRef.current = null;
    }
    setLatestExecutiveBanner(null);
  }, []);

  // WhatsApp-style push banner whenever a brand-new company executive message arrives
  useEffect(() => {
    const newest = state.inboxEmails[0];
    if (!newest) return;
    if (lastSeenMailIdRef.current === newest.id) return;
    lastSeenMailIdRef.current = newest.id;

    const prefs = stateRef.current.notificationPrefs ?? DEFAULT_NOTIFICATION_PREFS;
    const isZncReport = newest.senderName.includes('ZncFinance');
    const allowed = isZncReport ? prefs.allowZncFinanceReports : prefs.allowExecutiveMail;
    if (!newest.read && stateRef.current.notificationsEnabled && allowed) {
      setLatestExecutiveBanner(newest);
      if (executiveBannerTimerRef.current) {
        clearTimeout(executiveBannerTimerRef.current);
      }
      const durationMs = Math.max(4000, (prefs.popupDurationSec || 7) * 1000);
      executiveBannerTimerRef.current = setTimeout(() => {
        setLatestExecutiveBanner((cur) => (cur?.id === newest.id ? null : cur));
      }, durationMs);
    }
  }, [state.inboxEmails]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // Fast map for market lookup
  const marketMap = useMemo(() => {
    const map: Record<string, MarketInstrument> = {};
    for (const m of markets) map[m.symbol] = m;
    return map;
  }, [markets]);

  // Derived Financial & Empire Metrics
  const currentOffice = useMemo(() => {
    return (
      OFFICE_TIERS.find((o) => o.level === state.officeLevel) ?? OFFICE_TIERS[0]
    );
  }, [state.officeLevel]);

  const spotPortfolioValueTry = useMemo(() => {
    let total = 0;
    for (const h of Object.values(state.holdings)) {
      const m = marketMap[h.symbol];
      if (m) total += h.quantity * m.priceTry;
    }
    return total;
  }, [state.holdings, marketMap]);

  const leveragedMetrics = useMemo(() => {
    let totalMargin = 0;
    let totalUnrealizedPnl = 0;
    for (const pos of state.positions) {
      const m = marketMap[pos.symbol];
      const price = m ? m.priceTry : pos.entryPriceTry;
      const diff =
        pos.side === 'LONG' ? price - pos.entryPriceTry : pos.entryPriceTry - price;
      totalMargin += pos.marginTry;
      totalUnrealizedPnl += diff * pos.quantity;
    }
    return { totalMargin, totalUnrealizedPnl };
  }, [state.positions, marketMap]);

  const miningMetrics = useMemo(() => {
    const energyLvl = state.holdingDepartments?.energy ?? 0;
    const powerMultiplier = Math.max(0.25, 1 - energyLvl * 0.15);
    let dailyGrossTry = 0;
    let dailyPowerTry = 0;
    let dailyNetTry = 0;
    let totalHashrateTh = 0;
    let totalCostValueTry = 0;
    for (const rig of MINING_RIGS) {
      const cnt = state.ownedMiningRigs[rig.id] ?? 0;
      if (cnt > 0) {
        const gross = rig.dailyGrossTry * cnt;
        const power = Math.round(rig.dailyPowerCostTry * powerMultiplier) * cnt;
        dailyGrossTry += gross;
        dailyPowerTry += power;
        dailyNetTry += gross - power;
        totalHashrateTh += rig.hashrateTh * cnt;
        totalCostValueTry += rig.costTry * cnt * 0.85;
      }
    }
    return { dailyGrossTry, dailyPowerTry, dailyNetTry, totalHashrateTh, totalCostValueTry };
  }, [state.ownedMiningRigs, state.holdingDepartments]);

  const copyTradeMetrics = useMemo(() => {
    let totalAllocated = 0;
    let totalPnl = 0;
    for (const ct of state.activeCopyTrades) {
      totalAllocated += ct.allocatedTry;
      totalPnl += ct.currentPnlTry;
    }
    return { totalAllocated, totalPnl };
  }, [state.activeCopyTrades]);

  const skillBonuses = useMemo(
    () => calculateSkillBonuses(state.skillLevels, state.prestigeLevel ?? 0),
    [state.skillLevels, state.prestigeLevel]
  );

  const zncMetrics = useMemo(() => {
    const base = calculateZncFinanceMetrics(state.zncFinance);
    const scaledRev = Math.round(base.estimatedDailyRevenueTry * skillBonuses.zncRevenueMult);
    return {
      ...base,
      estimatedDailyRevenueTry: scaledRev,
      estimatedNetDailyProfitTry: Math.max(0, scaledRev - base.dailyTeamPayrollTry),
      companyValuationTry: Math.round(base.companyValuationTry * skillBonuses.zncRevenueMult),
    };
  }, [state.zncFinance, skillBonuses.zncRevenueMult]);

  const empireValueTry = useMemo(() => {
    let val = miningMetrics.totalCostValueTry + zncMetrics.companyValuationTry;
    for (const tier of OFFICE_TIERS) {
      if (tier.level <= state.officeLevel) val += tier.costTry;
    }
    for (const dept of HOLDING_DEPARTMENTS) {
      const lvl = state.holdingDepartments?.[dept.id] ?? 0;
      for (let i = 0; i < lvl; i++) {
        val += getDepartmentUpgradeCost(dept.baseCostTry, i);
      }
    }
    for (const comp of COMPANY_ASSETS) {
      const lvl = state.ownedCompanies[comp.id] ?? 0;
      for (let i = 0; i < lvl; i++) {
        val += getCompanyUpgradeCost(comp.baseCostTry, i);
      }
    }
    for (const lux of LUXURY_ITEMS) {
      const cnt = state.ownedLuxury[lux.id] ?? 0;
      val += cnt * lux.costTry * lux.resaleRatio;
    }
    for (const proj of state.ownedProjects) {
      val += proj.totalInvestedTry;
    }
    for (const gc of GLOBAL_CITY_ASSETS) {
      const lvl = state.globalCityAssets?.[gc.id] ?? 0;
      for (let i = 0; i < lvl; i++) {
        val += getGlobalCityAssetCost(gc.baseCostTry, i);
      }
    }
    for (const vc of state.vcInvestments ?? []) {
      val += vc.currentValueTry;
    }
    for (const venture of CASHFLOW_VENTURES) {
      const st = state.ownedVentures?.[venture.id];
      if (st && st.level > 0) {
        for (let i = 0; i < st.level; i++) {
          val += getVentureUpgradeCost(venture.baseCostTry, i);
        }
      }
    }
    return val;
  }, [
    miningMetrics.totalCostValueTry,
    zncMetrics.companyValuationTry,
    state.officeLevel,
    state.holdingDepartments,
    state.ownedCompanies,
    state.ownedLuxury,
    state.ownedProjects,
    state.globalCityAssets,
    state.vcInvestments,
    state.ownedVentures,
  ]);

  const bankingMetrics = useMemo(() => {
    const treasuryLvl = state.holdingDepartments?.treasury ?? 0;
    const limitMult = 1 + treasuryLvl * 0.15;
    const treasuryRateDiscountPct = Math.min(40, treasuryLvl * 8);

    let totalVault = 0;
    let dailyYield = 0;
    for (const d of state.vaultDeposits) {
      const bal = d.principalTry + d.accruedYieldTry;
      totalVault += bal;
      dailyYield += bal * (d.aprPct / 100 / 365);
    }
    let totalDebt = 0;
    let dailyLoanInstallment = 0;
    for (const ln of state.activeLoans) {
      totalDebt += ln.remainingTry;
      if (ln.autoPayEnabled !== false) {
        const inst =
          ln.dailyInstallmentTry ??
          Math.max(1000, Math.round(ln.remainingTry / Math.max(1, ln.daysRemaining ?? 30)));
        dailyLoanInstallment += Math.min(ln.remainingTry, inst);
      }
    }
    const baseLimit = Math.max(
      300_000,
      (state.creditScore / 700) * 750_000 + empireValueTry * 0.5
    );
    const maxLoanLimit = Math.round(baseLimit * limitMult);
    return {
      totalVaultBalanceTry: totalVault,
      dailyVaultYieldTry: Math.round(dailyYield),
      totalLoanDebtTry: totalDebt,
      dailyLoanInstallmentTry: Math.round(dailyLoanInstallment),
      maxLoanLimitTry: maxLoanLimit,
      treasuryRateDiscountPct,
    };
  }, [
    state.vaultDeposits,
    state.activeLoans,
    state.creditScore,
    state.holdingDepartments,
    empireValueTry,
  ]);

  const earningsBreakdown = useMemo(() => {
    const prLvl = state.holdingDepartments?.pr ?? 0;
    const prMult = 1 + prLvl * 0.1;

    let companiesDailyRaw = 0;
    for (const comp of COMPANY_ASSETS) {
      const lvl = state.ownedCompanies[comp.id] ?? 0;
      if (lvl > 0) companiesDailyRaw += comp.dailyIncomeTry * lvl;
    }
    let projectsDailyRaw = 0;
    for (const proj of state.ownedProjects) {
      if (proj.status === 'active') projectsDailyRaw += proj.dailyYieldTry;
    }
    let luxuryDailyRaw = 0;
    for (const lux of LUXURY_ITEMS) {
      const cnt = state.ownedLuxury[lux.id] ?? 0;
      if (cnt > 0) luxuryDailyRaw += lux.dailyYieldTry * cnt;
    }
    for (const gc of GLOBAL_CITY_ASSETS) {
      const lvl = state.globalCityAssets?.[gc.id] ?? 0;
      if (lvl > 0) projectsDailyRaw += gc.dailyYieldTry * lvl;
    }
    for (const venture of CASHFLOW_VENTURES) {
      const st = state.ownedVentures?.[venture.id];
      if (st && st.level > 0) {
        // Equivalent daily passive run-rate contribution (20 active minutes per simulated day)
        companiesDailyRaw += getVentureIncomePerMin(venture.baseIncomePerMinTry, st.level) * 20;
      }
    }
    let consultingDailyRaw = 0;
    for (const contract of state.consultingContracts) {
      if (contract.status === 'active') consultingDailyRaw += contract.managementFeeDailyTry;
    }

    const officeMult = 1 + currentOffice.passiveBoostPct / 100;
    const tierBoost =
      state.subscriptionTier === 'vip' ? 1.5 : state.subscriptionTier === 'pro' ? 1.25 : 1;
    const packBoost = state.ownedStoreItems.includes('pack_empire_boost') ? 1.35 : 1;
    const ipoPrestigeBoost = state.ipo?.status === 'listed' ? 1.12 : 1;
    const adminPassiveMult = Math.max(0.1, state.adminConfig?.passiveIncomeMultiplier ?? 1);
    const globalMult =
      officeMult * tierBoost * packBoost * ipoPrestigeBoost * adminPassiveMult;

    const projectsDailyTry = Math.round(projectsDailyRaw * prMult * globalMult);
    const companiesDailyTry = Math.round((companiesDailyRaw + projectsDailyRaw) * prMult * globalMult);
    const luxuryAndClubsDailyTry = Math.round(luxuryDailyRaw * globalMult);
    const consultingDailyTry = Math.round(consultingDailyRaw * prMult * globalMult);
    const miningDailyNetTry = Math.round(miningMetrics.dailyNetTry * globalMult);
    const miningDailyGrossTry = Math.round(miningMetrics.dailyGrossTry * globalMult);
    const miningDailyPowerTry = Math.round(miningMetrics.dailyPowerTry * globalMult);
    const vaultDailyYieldTry = Math.round(bankingMetrics.dailyVaultYieldTry);
    const zncFinanceDailyTry = Math.round(zncMetrics.estimatedDailyRevenueTry * globalMult);

    const employeesLastDailyPnlTry = state.employees.reduce((s, e) => s + e.lastTradePnlTry, 0);
    const employeesTotalPnlTry = state.employees.reduce((s, e) => s + e.totalPnlTry, 0);
    const employeesDailySalaryTry = state.employees.reduce((s, e) => s + e.dailySalaryTry, 0);

    const tradingRealizedPnlTry = state.trades.reduce((s, t) => s + (t.realizedPnlTry || 0), 0);
    let spotUnrealizedPnlTry = 0;
    for (const h of Object.values(state.holdings)) {
      const m = marketMap[h.symbol];
      if (m) spotUnrealizedPnlTry += h.quantity * m.priceTry - h.totalInvestedTry;
    }
    const tradingUnrealizedPnlTry = spotUnrealizedPnlTry + leveragedMetrics.totalUnrealizedPnl;

    const dailyPassiveTotalTry =
      companiesDailyTry +
      luxuryAndClubsDailyTry +
      consultingDailyTry +
      miningDailyNetTry +
      vaultDailyYieldTry +
      zncFinanceDailyTry;

    const dailyTotalRevenueTry =
      dailyPassiveTotalTry + Math.max(0, employeesLastDailyPnlTry);
    const dailyTotalExpenseTry =
      employeesDailySalaryTry +
      bankingMetrics.dailyLoanInstallmentTry +
      Math.max(0, -employeesLastDailyPnlTry);
    const dailyNetCashflowTry =
      dailyPassiveTotalTry +
      employeesLastDailyPnlTry -
      employeesDailySalaryTry -
      bankingMetrics.dailyLoanInstallmentTry;

    return {
      companiesDailyTry,
      projectsDailyTry,
      luxuryAndClubsDailyTry,
      consultingDailyTry,
      miningDailyGrossTry,
      miningDailyPowerTry,
      miningDailyNetTry,
      vaultDailyYieldTry,
      zncFinanceDailyTry,
      employeesLastDailyPnlTry,
      employeesTotalPnlTry,
      employeesDailySalaryTry,
      dailyLoanInstallmentTry: bankingMetrics.dailyLoanInstallmentTry,
      copyTradePnlTry: copyTradeMetrics.totalPnl,
      tradingRealizedPnlTry,
      tradingUnrealizedPnlTry,
      dailyPassiveTotalTry,
      dailyTotalRevenueTry,
      dailyTotalExpenseTry,
      dailyNetCashflowTry,
    };
  }, [
    state.holdingDepartments,
    state.ipo?.status,
    state.ownedCompanies,
    state.ownedProjects,
    state.globalCityAssets,
    state.ownedLuxury,
    state.ownedVentures,
    state.adminConfig?.passiveIncomeMultiplier,
    state.consultingContracts,
    state.subscriptionTier,
    state.ownedStoreItems,
    state.employees,
    state.trades,
    state.holdings,
    currentOffice.passiveBoostPct,
    miningMetrics,
    zncMetrics.estimatedDailyRevenueTry,
    bankingMetrics.dailyVaultYieldTry,
    bankingMetrics.dailyLoanInstallmentTry,
    copyTradeMetrics.totalPnl,
    leveragedMetrics.totalUnrealizedPnl,
    marketMap,
  ]);

  const dailyPassiveIncomeTry = earningsBreakdown.dailyPassiveTotalTry;

  const automationAndIpoValueTry = useMemo(() => {
    const botsVal = state.gridBots
      .filter((b) => b.status === 'active')
      .reduce((sum, b) => sum + b.investedTry + b.realizedProfitTry, 0);
    const ipoVal = state.marketIpoPositions.reduce(
      (sum, p) => sum + p.shares * p.currentPriceTry,
      0
    );
    return botsVal + ipoVal;
  }, [state.gridBots, state.marketIpoPositions]);

  const optionsPortfolioValueTry = useMemo(() => {
    return (state.optionContracts ?? []).reduce((sum, opt) => {
      const m = marketMap[opt.symbol];
      const spot = m ? m.priceTry : opt.spotAtEntryTry;
      const evalRes = evaluateOptionContract(opt, spot, state.day);
      return sum + Math.max(0, evalRes.currentValueTry);
    }, 0);
  }, [state.optionContracts, state.day, marketMap]);

  const netWorthTry = useMemo(() => {
    return (
      state.cashTry +
      spotPortfolioValueTry +
      leveragedMetrics.totalMargin +
      leveragedMetrics.totalUnrealizedPnl +
      copyTradeMetrics.totalAllocated +
      copyTradeMetrics.totalPnl +
      bankingMetrics.totalVaultBalanceTry -
      bankingMetrics.totalLoanDebtTry +
      automationAndIpoValueTry +
      optionsPortfolioValueTry +
      empireValueTry
    );
  }, [
    state.cashTry,
    spotPortfolioValueTry,
    leveragedMetrics.totalMargin,
    leveragedMetrics.totalUnrealizedPnl,
    copyTradeMetrics.totalAllocated,
    copyTradeMetrics.totalPnl,
    bankingMetrics.totalVaultBalanceTry,
    bankingMetrics.totalLoanDebtTry,
    automationAndIpoValueTry,
    optionsPortfolioValueTry,
    empireValueTry,
  ]);

  const { lang } = useAppSettings();
  const levelInfo = useMemo(() => calculateLevelFromXp(state.xp, lang), [state.xp, lang]);
  const availableSkillPoints = useMemo(() => {
    const earned =
      levelInfo.level + (state.bonusSkillPoints ?? 0) + (state.prestigeLevel ?? 0) * 3;
    return Math.max(0, earned - skillBonuses.totalSpentSp);
  }, [levelInfo.level, state.bonusSkillPoints, state.prestigeLevel, skillBonuses.totalSpentSp]);

  // Automatic Level-Up Celebration Confetti & Audio Fanfare
  const prevLevelRef = useRef<number>(levelInfo.level);
  useEffect(() => {
    if (levelInfo.level > prevLevelRef.current) {
      emitGameJuice(`SEVİYE ${levelInfo.level} — ${levelInfo.title.toUpperCase()}`, 'levelup', {
        sublabel: '+1 Yetenek Puanı (SP) Kazanıldı!',
        confetti: true,
        playSynth: stateRef.current.soundEnabled,
      });
    }
    prevLevelRef.current = levelInfo.level;
  }, [levelInfo.level, levelInfo.title]);

  // 1:1 Real-Time Global Market Sync (Binance Crypto + Yahoo Finance BIST 100, US Stocks, FX, Commodities, Indices)
  useEffect(() => {
    if (state.dataFeedMode !== 'binance') {
      setBinanceConnected(false);
      return;
    }

    let cancelled = false;
    const cryptoBinanceSymbols = INITIAL_MARKETS.filter((m) => m.binanceSymbol).map(
      (m) => m.binanceSymbol as string
    );

    const syncAllRealMarkets = async () => {
      // 1) Try full multi-exchange server aggregator (/api/live-quotes)
      const allData = await fetchAllLiveQuotes();
      if (cancelled) return;

      if (allData && allData.syncedCount > 0) {
        setBinanceConnected(true);
        const adminCfg = stateRef.current.adminConfig;
        const usdOverride = adminCfg?.usdTryOverride;
        const liveUsdTry =
          usdOverride && usdOverride > 1
            ? usdOverride
            : allData.usdTry || stateRef.current.usdTryRate;
        setState((prev) =>
          Math.abs(prev.usdTryRate - liveUsdTry) > 0.0005
            ? { ...prev, usdTryRate: liveUsdTry }
            : prev
        );

        const qMap = allData.quotes;
        const priceOverrides = adminCfg?.customPriceOverrides ?? {};
        // Derive benchmark changes for TEFAS funds from real synced benchmarks
        const fundBenchMap: Record<string, string> = {
          PPF: 'USDTRY',
          ALF: 'GAUTRY',
          GMF: 'XAGTRY',
          HSF: 'BIST100',
          TEK: 'NDX100',
          YBF: 'NDX100',
          EBF: 'USDTRY',
          KPF: 'BTC',
          KRF: 'BIST100',
          ENF: 'BRENT',
        };

        setMarkets((prev) =>
          prev.map((m) => {
            // Respect explicit Master Admin price override
            const adminPrice = priceOverrides[m.symbol];
            if (typeof adminPrice === 'number' && adminPrice > 0) {
              return {
                ...m,
                priceTry: adminPrice,
                high24h: Math.max(m.high24h, adminPrice),
                low24h: Math.min(m.low24h, adminPrice),
                sparkline: [...m.sparkline.slice(1), adminPrice],
                isLiveSynced: true,
              };
            }
            const liveQ = qMap[m.symbol];
            if (liveQ && Number.isFinite(liveQ.priceTry) && liveQ.priceTry > 0) {
              return {
                ...m,
                priceTry: liveQ.priceTry,
                change24h: liveQ.change24h,
                high24h: Math.max(liveQ.high24h, liveQ.priceTry),
                low24h: Math.min(liveQ.low24h, liveQ.priceTry),
                volume24h: liveQ.volume24h > 0 ? liveQ.volume24h : m.volume24h,
                sparkline: [...m.sparkline.slice(1), liveQ.priceTry],
                isLiveSynced: true,
              };
            }

            // Link TEFAS funds mathematically to live benchmark daily return
            const benchSym = fundBenchMap[m.symbol];
            if (benchSym && qMap[benchSym]) {
              const rawBenchChg = qMap[benchSym].change24h;
              const bChg =
                m.symbol === 'PPF'
                  ? +(0.13 + Math.max(-0.03, Math.min(0.05, rawBenchChg * 0.04))).toFixed(2)
                  : rawBenchChg;
              const derivedPrice = m.basePriceTry * (1 + bChg / 100);
              return {
                ...m,
                priceTry: derivedPrice,
                change24h: bChg,
                high24h: Math.max(m.high24h, derivedPrice),
                low24h: Math.min(m.low24h, derivedPrice),
                sparkline: [...m.sparkline.slice(1), derivedPrice],
                isLiveSynced: true,
              };
            }

            return m;
          })
        );
        return;
      }

      // 2) Graceful fallback to direct browser Binance fetch if server route unavailable
      const result = await fetchBinanceTickers(cryptoBinanceSymbols);
      if (cancelled) return;
      if (!result) {
        setBinanceConnected(false);
        return;
      }

      setBinanceConnected(true);
      const adminCfg = stateRef.current.adminConfig;
      const usdOverride = adminCfg?.usdTryOverride;
      const priceOverrides = adminCfg?.customPriceOverrides ?? {};
      const liveUsdTry =
        usdOverride && usdOverride > 1
          ? usdOverride
          : result.usdtTry ?? stateRef.current.usdTryRate;

      if (result.usdtTry || (usdOverride && usdOverride > 1)) {
        setState((prev) => ({ ...prev, usdTryRate: liveUsdTry }));
      }

      setMarkets((prev) =>
        prev.map((m) => {
          const adminPrice = priceOverrides[m.symbol];
          if (typeof adminPrice === 'number' && adminPrice > 0) {
            return {
              ...m,
              priceTry: adminPrice,
              sparkline: [...m.sparkline.slice(1), adminPrice],
              isLiveSynced: true,
            };
          }
          if (m.symbol === 'USDTRY' && (result.usdtTry || (usdOverride && usdOverride > 1))) {
            return {
              ...m,
              priceTry: liveUsdTry,
              sparkline: [...m.sparkline.slice(1), liveUsdTry],
              isLiveSynced: true,
            };
          }
          if (!m.binanceSymbol) return m;
          const tk = result.tickers[m.binanceSymbol];
          if (!tk) return m;
          const lastUsd = parseFloat(tk.lastPrice);
          if (!Number.isFinite(lastUsd) || lastUsd <= 0) return m;
          const priceTry = lastUsd * liveUsdTry;
          return {
            ...m,
            priceTry,
            change24h: parseFloat(tk.priceChangePercent) || m.change24h,
            high24h: (parseFloat(tk.highPrice) || lastUsd) * liveUsdTry,
            low24h: (parseFloat(tk.lowPrice) || lastUsd) * liveUsdTry,
            volume24h: (parseFloat(tk.quoteVolume) || 1_000_000) * liveUsdTry,
            sparkline: [...m.sparkline.slice(1), priceTry],
            isLiveSynced: true,
          };
        })
      );
    };

    syncAllRealMarkets();
    const timer = setInterval(syncAllRealMarkets, 6_000);

    // Real-time 1-second public multi-stream WebSocket for all crypto pairs + live USDTTRY
    let pendingTicks: Record<
      string,
      { lastUsd: number; highUsd: number; lowUsd: number; quoteVolumeUsd: number; change24h: number }
    > = {};
    let pendingUsdTry: number | undefined;
    let flushTimer: ReturnType<typeof setTimeout> | null = null;

    const flushWsTicks = () => {
      flushTimer = null;
      if (cancelled) return;
      const batch = pendingTicks;
      const wsUsd = pendingUsdTry;
      pendingTicks = {};
      pendingUsdTry = undefined;

      const adminCfg = stateRef.current.adminConfig;
      const usdOverride = adminCfg?.usdTryOverride;
      const priceOverrides = adminCfg?.customPriceOverrides ?? {};
      const liveUsdTry =
        usdOverride && usdOverride > 1
          ? usdOverride
          : wsUsd ?? stateRef.current.usdTryRate;

      if (wsUsd && !(usdOverride && usdOverride > 1)) {
        setState((prev) =>
          Math.abs(prev.usdTryRate - liveUsdTry) > 0.0005
            ? { ...prev, usdTryRate: liveUsdTry }
            : prev
        );
      }

      if (Object.keys(batch).length === 0 && !wsUsd) return;

      setMarkets((prev) => {
        let changed = false;
        const next = prev.map((m) => {
          if (typeof priceOverrides[m.symbol] === 'number' && priceOverrides[m.symbol] > 0) {
            return m;
          }
          if (m.symbol === 'USDTRY' && wsUsd && !(usdOverride && usdOverride > 1)) {
            changed = true;
            return {
              ...m,
              priceTry: liveUsdTry,
              high24h: Math.max(m.high24h, liveUsdTry),
              low24h: Math.min(m.low24h, liveUsdTry),
              isLiveSynced: true,
            };
          }
          const tk = batch[m.symbol];
          if (!tk) return m;
          const priceTry = tk.lastUsd * liveUsdTry;
          if (!Number.isFinite(priceTry) || priceTry <= 0) return m;
          if (Math.abs(priceTry - m.priceTry) < 1e-9 && Math.abs(tk.change24h - m.change24h) < 0.01) {
            return m;
          }
          changed = true;
          return {
            ...m,
            priceTry,
            change24h: tk.change24h,
            high24h: Math.max(tk.highUsd * liveUsdTry, priceTry),
            low24h: Math.min(tk.lowUsd * liveUsdTry, priceTry),
            volume24h: tk.quoteVolumeUsd > 0 ? tk.quoteVolumeUsd * liveUsdTry : m.volume24h,
            sparkline: [...m.sparkline.slice(1), priceTry],
            isLiveSynced: true,
          };
        });
        return changed ? next : prev;
      });
    };

    const unsubWs = subscribeLiveCryptoStream(
      ({ ticks, usdtTry }) => {
        if (cancelled) return;
        for (const [sym, val] of Object.entries(ticks)) {
          pendingTicks[sym] = val;
        }
        if (usdtTry) pendingUsdTry = usdtTry;
        if (!flushTimer) {
          flushTimer = setTimeout(flushWsTicks, 650);
        }
      },
      (connected) => {
        if (!cancelled && connected) setBinanceConnected(true);
      }
    );

    return () => {
      cancelled = true;
      clearInterval(timer);
      if (flushTimer) clearTimeout(flushTimer);
      unsubWs();
    };
  }, [state.dataFeedMode]);

  const refreshSymbolQuote = useCallback(async (symbol: string) => {
    if (stateRef.current.dataFeedMode !== 'binance') return;
    const q = await fetchSingleLiveQuote(symbol);
    if (!q || !Number.isFinite(q.priceTry) || q.priceTry <= 0) return;
    const priceOverrides = stateRef.current.adminConfig?.customPriceOverrides ?? {};
    if (typeof priceOverrides[q.symbol] === 'number' && priceOverrides[q.symbol] > 0) return;
    setMarkets((prev) =>
      prev.map((m) =>
        m.symbol === q.symbol
          ? {
              ...m,
              priceTry: q.priceTry,
              change24h: q.change24h,
              high24h: Math.max(q.high24h, q.priceTry),
              low24h: Math.min(q.low24h, q.priceTry),
              volume24h: q.volume24h > 0 ? q.volume24h : m.volume24h,
              sparkline: [...m.sparkline.slice(1), q.priceTry],
              isLiveSynced: true,
            }
          : m
      )
    );
  }, []);

  // Auto-load the complete live Binance USDT pair universe (350+ authentic Binance pairs) once on boot
  useEffect(() => {
    let cancelled = false;
    const hydrateFullBinanceUniverse = async () => {
      const existing = new Set(marketsRef.current.map((m) => m.symbol));
      const res = await fetchAllBinanceUsdtInstruments(stateRef.current.usdTryRate, existing);
      if (cancelled || !res) return;
      const effectiveRate = stateRef.current.adminConfig?.usdTryOverride ?? res.usdtTry ?? stateRef.current.usdTryRate;
      const overrides = stateRef.current.adminConfig?.customPriceOverrides ?? {};

      setMarkets((prev) => {
        const updated = prev.map((m) => {
          if (overrides[m.symbol] && overrides[m.symbol] > 0) {
            return { ...m, priceTry: overrides[m.symbol] };
          }
          if (!m.binanceSymbol) return m;
          const tk = res.liveMap[m.binanceSymbol];
          if (!tk) return m;
          const lastUsd = parseFloat(tk.lastPrice);
          if (!Number.isFinite(lastUsd) || lastUsd <= 0) return m;
          const priceTry = lastUsd * effectiveRate;
          return {
            ...m,
            priceTry,
            change24h: parseFloat(tk.priceChangePercent) || m.change24h,
            high24h: (parseFloat(tk.highPrice) || lastUsd) * effectiveRate,
            low24h: (parseFloat(tk.lowPrice) || lastUsd) * effectiveRate,
            volume24h: (parseFloat(tk.quoteVolume) || 1_000_000) * effectiveRate,
            isLiveSynced: true,
          };
        });
        const existingSet = new Set(updated.map((x) => x.symbol));
        const additions = res.newInstruments.filter((ni) => !existingSet.has(ni.symbol));
        return additions.length > 0 ? [...updated, ...additions] : updated;
      });
    };

    const bootTimer = setTimeout(hydrateFullBinanceUniverse, 1800);
    return () => {
      cancelled = true;
      clearTimeout(bootTimer);
    };
  }, []);

  // Automatic TP / SL / Liquidation engine (every 2s) — ZERO artificial drift on real live-synced tickers!
  useEffect(() => {
    const tickInterval = setInterval(() => {
      const mode = stateRef.current.dataFeedMode;
      setMarkets((prev) =>
        prev.map((m) => {
          // Keep live-synced instruments 1:1 authentic to real exchange feeds (no fake drift!)
          if (mode === 'binance' && m.isLiveSynced) {
            return m;
          }
          const stepVol = m.volatility * 0.065;
          const rawDrift = (Math.random() - 0.498) * 2 * stepVol;
          const drift = Math.max(-0.0018, Math.min(0.0018, rawDrift));
          const nextPrice = Math.max(m.basePriceTry * 0.08, m.priceTry * (1 + drift));
          const pctDelta = ((nextPrice - m.priceTry) / m.priceTry) * 100;
          const nextChange = m.change24h + pctDelta * 0.45;
          return {
            ...m,
            priceTry: nextPrice,
            change24h: Math.max(-65, Math.min(250, nextChange)),
            high24h: Math.max(m.high24h, nextPrice),
            low24h: Math.min(m.low24h, nextPrice),
            sparkline: [...m.sparkline.slice(1), nextPrice],
          };
        })
      );

      // Evaluate leveraged positions, pending limit orders, and price alerts
      const curState = stateRef.current;
      const curMarkets = marketsRef.current;
      const mLookup: Record<string, MarketInstrument> = {};
      for (const m of curMarkets) mLookup[m.symbol] = m;

      // 1) Price Alerts Check
      if (curState.priceAlerts.length > 0) {
        const triggeredAlerts: { alert: PriceAlert; triggeredPriceTry: number }[] = [];
        for (const al of curState.priceAlerts) {
          const m = mLookup[al.symbol];
          if (!m) continue;
          const hit =
            al.condition === 'above'
              ? m.priceTry >= al.targetPriceTry
              : m.priceTry <= al.targetPriceTry;
          if (hit) triggeredAlerts.push({ alert: al, triggeredPriceTry: m.priceTry });
        }
        if (triggeredAlerts.length > 0) {
          const hitIds = new Set(triggeredAlerts.map((x) => x.alert.id));
          const nowTs = Date.now();
          const newTriggeredRecords = triggeredAlerts.map(({ alert: al, triggeredPriceTry }) => ({
            id: `trig_${al.id}_${nowTs}`,
            symbol: al.symbol,
            targetPriceTry: al.targetPriceTry,
            triggeredPriceTry,
            condition: al.condition,
            note: al.note,
            triggeredAt: nowTs,
          }));
          setState((prev) => ({
            ...prev,
            priceAlerts: prev.priceAlerts.filter((a) => !hitIds.has(a.id)),
            triggeredPriceAlerts: [
              ...newTriggeredRecords,
              ...(prev.triggeredPriceAlerts ?? []),
            ].slice(0, 25),
          }));
          for (const { alert: al, triggeredPriceTry } of triggeredAlerts) {
            const noteSuffix = al.note ? ` · Not: ${al.note}` : '';
            const detail = `Hedef (${formatMoney(
              al.targetPriceTry,
              curState.currency,
              curState.usdTryRate
            )}) ${al.condition === 'above' ? 'aşıldı' : 'altına indi'} · Anlık: ${formatMoney(
              triggeredPriceTry,
              curState.currency,
              curState.usdTryRate
            )}${noteSuffix}`;
            playFeedbackTone('profit', curState.soundEnabled);
            pushToast(`Fiyat Alarmı Tetiklendi: ${al.symbol}`, detail, 'gold', al.symbol);
            pushNotification({
              type: 'alert',
              title: `Fiyat Alarmı: ${al.symbol}`,
              detail,
              symbol: al.symbol,
            });
            if (
              curState.notificationsEnabled &&
              typeof window !== 'undefined' &&
              'Notification' in window &&
              window.Notification.permission === 'granted'
            ) {
              try {
                new window.Notification(`Fiyat Alarmı: ${al.symbol}`, {
                  body: detail,
                  icon: '/pwa-192x192.png',
                });
              } catch {
                // Ignore browser notification restrictions inside iframes
              }
            }
          }
        }
      }

      // 2) Pending Limit & OCO Conditional Orders Check
      if (curState.pendingOrders.length > 0) {
        const readyOrders: PendingOrder[] = [];
        const triggeredOcoGroups = new Set<string>();
        for (const ord of curState.pendingOrders) {
          if (ord.ocoGroupId && triggeredOcoGroups.has(ord.ocoGroupId)) continue;
          const m = mLookup[ord.symbol];
          if (!m) continue;
          const p = m.priceTry;
          const shouldFill = ord.triggerCondition
            ? ord.triggerCondition === 'lte'
              ? p <= ord.limitPriceTry
              : p >= ord.limitPriceTry
            : ord.side === 'BUY' || ord.side === 'LONG'
            ? p <= ord.limitPriceTry
            : p >= ord.limitPriceTry;
          if (shouldFill) {
            readyOrders.push(ord);
            if (ord.ocoGroupId) triggeredOcoGroups.add(ord.ocoGroupId);
          }
        }

        if (readyOrders.length > 0) {
          const filledIds = new Set(readyOrders.map((o) => o.id));
          const executedNotices: string[] = [];

          setState((prev) => {
            let nextCash = prev.cashTry;
            const nextHoldings = { ...prev.holdings };
            let nextPositions = [...prev.positions];
            const addedTrades: TradeRecord[] = [];
            let xpAdd = 0;

            const office =
              OFFICE_TIERS.find((o) => o.level === prev.officeLevel) ?? OFFICE_TIERS[0];
            const spotFeeRate = 0.001 * (1 - office.feeDiscountPct / 100);
            const futFeeRate = 0.0005 * (1 - office.feeDiscountPct / 100);

            for (const ord of readyOrders) {
              const m = mLookup[ord.symbol];
              if (!m) continue;
              const execPrice = m.priceTry;

              if (ord.mode === 'spot' && ord.side === 'BUY') {
                const fee = ord.amountTry * spotFeeRate;
                if (nextCash < ord.amountTry + fee) continue;
                nextCash -= ord.amountTry + fee;
                const qty = ord.amountTry / execPrice;
                const existing = nextHoldings[ord.symbol];
                const newQty = (existing?.quantity ?? 0) + qty;
                const newInv = (existing?.totalInvestedTry ?? 0) + ord.amountTry;
                nextHoldings[ord.symbol] = {
                  symbol: ord.symbol,
                  quantity: newQty,
                  avgCostTry: newInv / newQty,
                  totalInvestedTry: newInv,
                };
                xpAdd += 30;
                addedTrades.push({
                  id: `tr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                  symbol: ord.symbol,
                  name: m.name,
                  category: m.category,
                  type: 'SPOT_BUY',
                  quantity: qty,
                  priceTry: execPrice,
                  notionalTry: ord.amountTry,
                  feeTry: fee,
                  leverage: 1,
                  realizedPnlTry: 0,
                  timestamp: Date.now(),
                  note: 'Limit Alım Gerçekleşti',
                });
                executedNotices.push(`${ord.symbol} Limit Alım`);
              } else if (ord.mode === 'spot' && ord.side === 'SELL') {
                const existing = nextHoldings[ord.symbol];
                if (!existing || existing.quantity <= 0) continue;
                const ratio = Math.min(1, Math.max(0.01, (ord.sellFractionPct ?? 100) / 100));
                const sellQty = existing.quantity * ratio;
                const gross = sellQty * execPrice;
                const fee = gross * spotFeeRate;
                const net = gross - fee;
                const costBasis = existing.avgCostTry * sellQty;
                const pnl = net - costBasis;
                nextCash += net;
                const remQty = existing.quantity - sellQty;
                if (ratio >= 0.999 || remQty <= 1e-10) {
                  delete nextHoldings[ord.symbol];
                } else {
                  nextHoldings[ord.symbol] = {
                    ...existing,
                    quantity: remQty,
                    totalInvestedTry: existing.avgCostTry * remQty,
                  };
                }
                xpAdd += 35;
                addedTrades.push({
                  id: `tr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                  symbol: ord.symbol,
                  name: m.name,
                  category: m.category,
                  type: 'SPOT_SELL',
                  quantity: sellQty,
                  priceTry: execPrice,
                  notionalTry: gross,
                  feeTry: fee,
                  leverage: 1,
                  realizedPnlTry: pnl,
                  roePct: costBasis > 0 ? (pnl / costBasis) * 100 : 0,
                  timestamp: Date.now(),
                  note: 'Limit Satış Gerçekleşti',
                });
                executedNotices.push(`${ord.symbol} Limit Satış`);
              } else if (ord.mode === 'futures' && (ord.side === 'LONG' || ord.side === 'SHORT')) {
                const notional = ord.amountTry * ord.leverage;
                const fee = notional * futFeeRate;
                if (nextCash < ord.amountTry + fee) continue;
                nextCash -= ord.amountTry + fee;
                const calc = calculateLiquidationMetrics({
                  side: ord.side,
                  entryPrice: execPrice,
                  leverage: ord.leverage,
                  margin: ord.amountTry,
                  marginMode: ord.marginMode,
                  walletBalance: nextCash + ord.amountTry,
                  takeProfit: ord.takeProfitTry,
                  stopLoss: ord.stopLossTry,
                });
                nextPositions = [
                  {
                    id: `pos_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                    symbol: ord.symbol,
                    side: ord.side,
                    leverage: ord.leverage,
                    marginMode: ord.marginMode,
                    marginTry: ord.amountTry,
                    notionalTry: notional,
                    quantity: calc.quantity,
                    entryPriceTry: execPrice,
                    liquidationPriceTry: calc.liquidationPrice,
                    takeProfitTry: ord.takeProfitTry,
                    stopLossTry: ord.stopLossTry,
                    openedAt: Date.now(),
                  },
                  ...nextPositions,
                ];
                xpAdd += 40;
                addedTrades.push({
                  id: `tr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                  symbol: ord.symbol,
                  name: m.name,
                  category: m.category,
                  type: ord.side === 'LONG' ? 'LONG_OPEN' : 'SHORT_OPEN',
                  quantity: calc.quantity,
                  priceTry: execPrice,
                  notionalTry: notional,
                  feeTry: fee,
                  leverage: ord.leverage,
                  realizedPnlTry: 0,
                  timestamp: Date.now(),
                  note: `Limit ${ord.leverage}x ${ord.side} Gerçekleşti`,
                });
                executedNotices.push(`${ord.symbol} Limit ${ord.leverage}x ${ord.side}`);
              }
            }

            return {
              ...prev,
              cashTry: nextCash,
              xp: prev.xp + xpAdd,
              holdings: nextHoldings,
              positions: nextPositions,
              pendingOrders: prev.pendingOrders.filter(
                (o) =>
                  !filledIds.has(o.id) &&
                  !(o.ocoGroupId && triggeredOcoGroups.has(o.ocoGroupId))
              ),
              trades: [...addedTrades, ...prev.trades].slice(0, 300),
            };
          });

          if (executedNotices.length > 0) {
            playFeedbackTone('win', curState.soundEnabled);
            pushToast(
              triggeredOcoGroups.size > 0
                ? 'OCO Koşullu Emir Gerçekleşti'
                : 'Limit Emir Gerçekleşti',
              triggeredOcoGroups.size > 0
                ? `${executedNotices.join(' · ')} (Karşı OCO bacağı otomatik iptal edildi)`
                : executedNotices.join(' · '),
              'success'
            );
          }
        }
      }

      // 3) Leveraged Positions TP / SL / Liquidation Check
      if (curState.positions.length === 0) return;

      const closedEvents: {
        pos: LeveragedPosition;
        reason: 'LIQUIDATION' | 'TP' | 'SL';
        execPrice: number;
        pnl: number;
      }[] = [];

      const trailingUpdates: Record<string, { peak: number; sl: number }> = {};

      for (const pos of curState.positions) {
        const m = mLookup[pos.symbol];
        if (!m) continue;
        const p = m.priceTry;

        // Automatic Trailing Stop-Loss ratcheting on favorable price movement
        let effectiveSl = pos.stopLossTry;
        if (pos.trailingStopPct && pos.trailingStopPct > 0) {
          const prevPeak = pos.trailingPeakPriceTry ?? pos.entryPriceTry;
          if (pos.side === 'LONG' && p > prevPeak) {
            const candidateSl = p * (1 - pos.trailingStopPct / 100);
            const nextSl =
              effectiveSl !== undefined ? Math.max(effectiveSl, candidateSl) : candidateSl;
            effectiveSl = nextSl;
            trailingUpdates[pos.id] = { peak: p, sl: nextSl };
          } else if (pos.side === 'SHORT' && p < prevPeak) {
            const candidateSl = p * (1 + pos.trailingStopPct / 100);
            const nextSl =
              effectiveSl !== undefined ? Math.min(effectiveSl, candidateSl) : candidateSl;
            effectiveSl = nextSl;
            trailingUpdates[pos.id] = { peak: p, sl: nextSl };
          }
        }

        // 5-second realistic mark-price protection on newly opened positions so 125x never liquidates on open tick
        const posAgeMs = Date.now() - pos.openedAt;
        const isLiq =
          posAgeMs >= 5000 &&
          (pos.side === 'LONG'
            ? p <= pos.liquidationPriceTry
            : p >= pos.liquidationPriceTry);

        if (isLiq) {
          closedEvents.push({
            pos,
            reason: 'LIQUIDATION',
            execPrice: pos.liquidationPriceTry,
            pnl: -pos.marginTry,
          });
          continue;
        }

        const isTp =
          pos.takeProfitTry !== undefined &&
          (pos.side === 'LONG' ? p >= pos.takeProfitTry : p <= pos.takeProfitTry);

        if (isTp && pos.takeProfitTry) {
          const diff =
            pos.side === 'LONG'
              ? pos.takeProfitTry - pos.entryPriceTry
              : pos.entryPriceTry - pos.takeProfitTry;
          const pnl = diff * pos.quantity;
          closedEvents.push({
            pos,
            reason: 'TP',
            execPrice: pos.takeProfitTry,
            pnl,
          });
          continue;
        }

        const isSl =
          effectiveSl !== undefined &&
          (pos.side === 'LONG' ? p <= effectiveSl : p >= effectiveSl);

        if (isSl && effectiveSl) {
          const diff =
            pos.side === 'LONG'
              ? effectiveSl - pos.entryPriceTry
              : pos.entryPriceTry - effectiveSl;
          const pnl = diff * pos.quantity;
          closedEvents.push({
            pos,
            reason: 'SL',
            execPrice: effectiveSl,
            pnl,
          });
        }
      }

      if (Object.keys(trailingUpdates).length > 0 && closedEvents.length === 0) {
        setState((prev) => ({
          ...prev,
          positions: prev.positions.map((p) => {
            const upd = trailingUpdates[p.id];
            if (!upd) return p;
            return {
              ...p,
              trailingPeakPriceTry: upd.peak,
              stopLossTry: upd.sl,
            };
          }),
        }));
      }

      if (closedEvents.length > 0) {
        const closedIds = new Set(closedEvents.map((e) => e.pos.id));
        setState((prev) => {
          let cashDelta = 0;
          let xpDelta = 0;
          const newTrades: TradeRecord[] = [];

          for (const ev of closedEvents) {
            const m = mLookup[ev.pos.symbol];
            const fee = ev.pos.notionalTry * 0.0005;
            if (ev.reason === 'LIQUIDATION') {
              cashDelta += 0;
              newTrades.push({
                id: `tr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                symbol: ev.pos.symbol,
                name: m?.name ?? ev.pos.symbol,
                category: m?.category ?? 'crypto',
                type: 'LIQUIDATION',
                quantity: ev.pos.quantity,
                priceTry: ev.execPrice,
                notionalTry: ev.pos.notionalTry,
                feeTry: fee,
                leverage: ev.pos.leverage,
                realizedPnlTry: -ev.pos.marginTry,
                roePct: -100,
                timestamp: Date.now(),
                note: `${ev.pos.leverage}x ${ev.pos.side} Zorunlu Likidasyon`,
              });
            } else {
              const returned = Math.max(0, ev.pos.marginTry + ev.pnl - fee);
              cashDelta += returned;
              if (ev.pnl > 0) xpDelta += 45;
              newTrades.push({
                id: `tr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                symbol: ev.pos.symbol,
                name: m?.name ?? ev.pos.symbol,
                category: m?.category ?? 'crypto',
                type: ev.pos.side === 'LONG' ? 'LONG_CLOSE' : 'SHORT_CLOSE',
                quantity: ev.pos.quantity,
                priceTry: ev.execPrice,
                notionalTry: ev.pos.notionalTry,
                feeTry: fee,
                leverage: ev.pos.leverage,
                realizedPnlTry: ev.pnl - fee,
                roePct: ((ev.pnl - fee) / ev.pos.marginTry) * 100,
                timestamp: Date.now(),
                note: ev.reason === 'TP' ? 'Take-Profit Tetiklendi' : 'Stop-Loss Tetiklendi',
              });
            }
          }

          return {
            ...prev,
            cashTry: prev.cashTry + cashDelta,
            xp: prev.xp + xpDelta,
            positions: prev.positions
              .filter((p) => !closedIds.has(p.id))
              .map((p) => {
                const upd = trailingUpdates[p.id];
                return upd
                  ? { ...p, trailingPeakPriceTry: upd.peak, stopLossTry: upd.sl }
                  : p;
              }),
            trades: [...newTrades, ...prev.trades].slice(0, 300),
          };
        });

        for (const ev of closedEvents) {
          if (ev.reason === 'LIQUIDATION') {
            const detail = `${formatMoney(-ev.pos.marginTry, curState.currency, curState.usdTryRate, true)} teminat zorunlu tasfiye edildi.`;
            playFeedbackTone('liquidation', curState.soundEnabled);
            pushToast(
              `Tasfiye (Likidasyon)! ${ev.pos.symbol} ${ev.pos.leverage}x ${ev.pos.side}`,
              detail,
              'error',
              ev.pos.symbol
            );
            pushNotification({
              type: 'liquidation',
              title: `Likidasyon: ${ev.pos.symbol} ${ev.pos.leverage}x ${ev.pos.side}`,
              detail,
              symbol: ev.pos.symbol,
            });
          } else if (ev.reason === 'TP') {
            const detail = `Net kâr: +${formatMoney(ev.pnl, curState.currency, curState.usdTryRate, true)}`;
            playFeedbackTone('profit', curState.soundEnabled);
            pushToast(
              `Take-Profit Gerçekleşti · ${ev.pos.symbol}`,
              detail,
              'success',
              ev.pos.symbol
            );
            pushNotification({
              type: 'profit',
              title: `Take-Profit Kârı: ${ev.pos.symbol}`,
              detail,
              symbol: ev.pos.symbol,
            });
          } else {
            const detail = `Stop-Loss sonucu: ${formatMoney(ev.pnl, curState.currency, curState.usdTryRate, true)}`;
            playFeedbackTone(ev.pnl >= 0 ? 'profit' : 'loss', curState.soundEnabled);
            pushToast(
              `Stop-Loss Tetiklendi · ${ev.pos.symbol}`,
              detail,
              ev.pnl >= 0 ? 'success' : 'error',
              ev.pos.symbol
            );
            pushNotification({
              type: ev.pnl >= 0 ? 'profit' : 'loss',
              title: `Stop-Loss: ${ev.pos.symbol}`,
              detail,
              symbol: ev.pos.symbol,
            });
          }
        }
      }

      // Evaluate Active Grid Trading Bots against live market price crossings
      const activeBots = curState.gridBots.filter((b) => b.status === 'active');
      if (activeBots.length > 0) {
        const botUpdates: Record<
          string,
          { lastGridIndex: number; profitAdd: number; cyclesAdd: number }
        > = {};
        for (const bot of activeBots) {
          const m = mLookup[bot.symbol];
          if (!m || m.priceTry <= 0) continue;
          const p = m.priceTry;
          if (p < bot.lowerPriceTry || p > bot.upperPriceTry) continue;
          const bandWidth = Math.max(0.0001, bot.upperPriceTry - bot.lowerPriceTry);
          const step = bandWidth / Math.max(2, bot.grids);
          const idx = Math.min(
            bot.grids,
            Math.max(0, Math.floor((p - bot.lowerPriceTry) / step))
          );
          const crossed = Math.abs(idx - bot.lastGridIndex);
          if (crossed > 0) {
            const perGridCapital = bot.investedTry / Math.max(2, bot.grids);
            const gridSpreadPct = step / Math.max(0.0001, p);
            const profitAdd = perGridCapital * gridSpreadPct * crossed * 0.88;
            botUpdates[bot.id] = {
              lastGridIndex: idx,
              profitAdd,
              cyclesAdd: crossed,
            };
          }
        }
        if (Object.keys(botUpdates).length > 0) {
          setState((prev) => ({
            ...prev,
            gridBots: prev.gridBots.map((b) => {
              const u = botUpdates[b.id];
              if (!u) return b;
              return {
                ...b,
                lastGridIndex: u.lastGridIndex,
                realizedProfitTry: b.realizedProfitTry + u.profitAdd,
                cyclesCompleted: b.cyclesCompleted + u.cyclesAdd,
              };
            }),
          }));
        }
      }
    }, 2000);

    return () => clearInterval(tickInterval);
  }, [pushToast, pushNotification]);

  // Real Live Binance Whale & Institutional Block Trade Radar (Public Binance aggTrades API)
  useEffect(() => {
    let cancelled = false;
    let isInitialFetch = true;

    const formatQtyCompact = (q: number) => {
      if (q >= 1000) return q.toLocaleString('tr-TR', { maximumFractionDigits: 1 });
      if (q >= 10) return q.toLocaleString('tr-TR', { maximumFractionDigits: 2 });
      return q.toLocaleString('tr-TR', { maximumFractionDigits: 4 });
    };

    const pollRealWhaleTrades = async () => {
      const curState = stateRef.current;
      const freshTrades = await fetchRealBinanceWhaleTrades(curState.usdTryRate);
      if (cancelled || freshTrades.length === 0) return;

      setLiveWhaleTrades((prev) => {
        const mergedMap = new Map<string, RealWhaleTrade>();
        for (const t of freshTrades) mergedMap.set(t.id, t);
        for (const t of prev) {
          if (!mergedMap.has(t.id)) mergedMap.set(t.id, t);
        }
        return Array.from(mergedMap.values())
          .sort((a, b) => b.timestamp - a.timestamp)
          .slice(0, 28);
      });

      if (isInitialFetch) {
        isInitialFetch = false;
        freshTrades.forEach((t) => seenWhaleIdsRef.current.add(t.id));
        const seedNotifs: MarketNotification[] = freshTrades.slice(0, 3).map((t) => {
          const isBuy = t.side === 'BUY';
          const usdStr = `$${Math.round(t.notionalUsd).toLocaleString('tr-TR')}`;
          const tryStr = formatMoney(t.notionalTry, curState.currency, curState.usdTryRate, true);
          return {
            id: `whale_${t.id}`,
            type: 'whale',
            title: `${isBuy ? 'Balina Alımı' : 'Balina Satışı'}: ${t.symbol} · ${usdStr}`,
            detail: `${formatQtyCompact(t.quantity)} ${t.symbol} (${tryStr}) · Blok #${t.aggTradeId}`,
            symbol: t.symbol,
            timestamp: t.timestamp,
            read: false,
          };
        });
        setNotifications((prev) => {
          const existingIds = new Set(prev.map((n) => n.id));
          const additions = seedNotifs.filter((n) => !existingIds.has(n.id));
          return [...additions, ...prev].slice(0, 40);
        });
        return;
      }

      const brandNew = freshTrades.filter((t) => !seenWhaleIdsRef.current.has(t.id));
      brandNew.forEach((t) => seenWhaleIdsRef.current.add(t.id));

      // Keep seen set bounded
      if (seenWhaleIdsRef.current.size > 400) {
        const recentIds = freshTrades.map((t) => t.id);
        seenWhaleIdsRef.current = new Set(recentIds);
      }

      const topAlert = brandNew[0];
      if (!topAlert) return;

      for (const t of brandNew.slice(0, 2)) {
        const isBuy = t.side === 'BUY';
        const usdStr = `$${Math.round(t.notionalUsd).toLocaleString('tr-TR')}`;
        const tryStr = formatMoney(t.notionalTry, curState.currency, curState.usdTryRate, true);
        const title = `${isBuy ? 'Balina Alımı' : 'Balina Satışı'}: ${t.symbol} · ${usdStr}`;
        const detail = `${formatQtyCompact(t.quantity)} ${t.symbol} (${tryStr}) · Blok #${t.aggTradeId}`;

        pushNotification({ type: 'whale', title, detail, symbol: t.symbol });
        if (whaleAlertsRef.current && t.id === topAlert.id) {
          playFeedbackTone('whale', curState.soundEnabled);
          pushToast(
            `${isBuy ? 'Alım' : 'Satış'} · ${t.symbol} ${usdStr}`,
            detail,
            isBuy ? 'success' : 'gold',
            t.symbol
          );
        }
      }
    };

    pollRealWhaleTrades();
    const radarTimer = setInterval(pollRealWhaleTrades, 15_000);
    return () => {
      cancelled = true;
      clearInterval(radarTimer);
    };
  }, [pushNotification, pushToast]);

  // Real-Time Technical Position Signal Notification Scanner (Live Data Driven)
  useEffect(() => {
    const lastNotifiedBySymbol = new Map<string, number>();

    const scanRealPositionSignals = () => {
      const curState = stateRef.current;
      const curMarkets = marketsRef.current;
      if (!curState.notificationsEnabled || curMarkets.length === 0) return;

      const synced = curMarkets.filter((m) => m.isLiveSynced);
      const pool = synced.length >= 6 ? synced : curMarkets;
      const liveSignals = generateLiveSignals(pool);

      const now = Date.now();
      const candidate = liveSignals.find(
        (sig) =>
          sig.strength !== 'NÖTR' &&
          sig.confidencePct >= 66 &&
          now - (lastNotifiedBySymbol.get(sig.symbol) ?? 0) > 120_000
      );

      if (!candidate) return;
      lastNotifiedBySymbol.set(candidate.symbol, now);

      const entryStr = formatPrice(candidate.entryPriceTry, curState.currency, curState.usdTryRate);
      const slStr = formatPrice(candidate.slTry, curState.currency, curState.usdTryRate);
      const tpStr = formatPrice(candidate.tp1Try, curState.currency, curState.usdTryRate);
      const isLong = candidate.recommendedSide === 'LONG';

      const title = `${isLong ? 'LONG' : 'SHORT'} Pozisyon Sinyali: ${candidate.symbol} (${candidate.strength})`;
      const detail = `Giriş: ${entryStr} · SL: ${slStr} · TP1: ${tpStr} · RSI: ${candidate.rsiEstimate} · %${candidate.confidencePct} Güven`;

      pushNotification({
        type: 'alert',
        title,
        detail,
        symbol: candidate.symbol,
      });

      playFeedbackTone(isLong ? 'buy' : 'sell', curState.soundEnabled);
      pushToast(
        `${isLong ? 'LONG' : 'SHORT'} Sinyal · ${candidate.symbol}`,
        detail,
        isLong ? 'success' : 'gold',
        candidate.symbol
      );
    };

    const initialDelay = setTimeout(scanRealPositionSignals, 7_500);
    const scannerTimer = setInterval(scanRealPositionSignals, 32_000);
    return () => {
      clearTimeout(initialDelay);
      clearInterval(scannerTimer);
    };
  }, [pushNotification, pushToast]);

  // Human-Named Live Bot Trader Feed & Automatic Copy-Trade Execution (Every 15s)
  useEffect(() => {
    const botTimer = setInterval(() => {
      const curMarkets = marketsRef.current;
      if (curMarkets.length === 0) return;

      const bot = COPY_TRADER_BOTS[Math.floor(Math.random() * COPY_TRADER_BOTS.length)];
      const sym = bot.favoriteSymbols[Math.floor(Math.random() * bot.favoriteSymbols.length)];
      const inst = curMarkets.find((m) => m.symbol === sym) ?? curMarkets[0];
      const isWin = Math.random() * 100 < bot.winRatePct;
      const movePct = isWin
        ? +(1.1 + Math.random() * (bot.riskScore * 1.15)).toFixed(2)
        : -(0.7 + Math.random() * (bot.riskScore * 0.65)).toFixed(2);
      const side: 'LONG' | 'SHORT' | 'SPOT' =
        inst.category === 'bist' && Math.random() < 0.5
          ? 'SPOT'
          : inst.change24h >= 0
          ? 'LONG'
          : 'SHORT';
      const lev = side === 'SPOT' ? 1 : [3, 5, 10, 15, 20][Math.min(4, Math.floor(bot.riskScore / 2))];

      const actionText = isWin
        ? `${lev > 1 ? `${lev}x ` : ''}${inst.symbol} ${side} işlemini +%${movePct} kârla kapattı`
        : `${lev > 1 ? `${lev}x ` : ''}${inst.symbol} ${side} işleminde %${movePct} stop oldu`;

      const item: BotTradeFeedItem = {
        id: `bf_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        traderId: bot.id,
        traderName: bot.name,
        avatarBg: bot.avatarBg,
        symbol: inst.symbol,
        side,
        leverage: lev,
        actionText,
        pnlPct: movePct,
        timestamp: Date.now(),
      };
      setBotFeed((prev) => [item, ...prev].slice(0, 24));

      // Mirror proportional PnL to any user actively Copy-Trading this bot
      const curCopies = stateRef.current.activeCopyTrades;
      if (curCopies.some((c) => c.traderId === bot.id)) {
        setState((prev) => ({
          ...prev,
          activeCopyTrades: prev.activeCopyTrades.map((c) => {
            if (c.traderId !== bot.id) return c;
            const delta = Math.round(c.allocatedTry * (movePct / 100) * 0.45);
            return {
              ...c,
              currentPnlTry: Math.max(-c.allocatedTry * 0.85, c.currentPnlTry + delta),
              tradesCopied: c.tradesCopied + 1,
            };
          }),
        }));
      }
    }, 15_000);

    return () => clearInterval(botTimer);
  }, []);

  // Game Day Progression, Mining, Auto-Trading Employees, Consulting & Assistant Daily Balance Sheet Mail (1 Game Day = 60s / 1 min)
  useEffect(() => {
    const stepMs = 250;
    let elapsed = 0;
    const dayDurationMs = 60_000;

    const timer = setInterval(() => {
      elapsed += stepMs;
      const pct = Math.min(100, (elapsed / dayDurationMs) * 100);
      const secRem = Math.max(0, Math.ceil((dayDurationMs - elapsed) / 1000));
      setDayProgressPct(pct);
      setDaySecondsRemaining(secRem);

      if (elapsed >= dayDurationMs) {
        elapsed = 0;
        setDayProgressPct(0);
        setDaySecondsRemaining(60);

        setState((prev) => {
          const curMarkets = marketsRef.current;
          const mMap: Record<string, MarketInstrument> = {};
          for (const m of curMarkets) mMap[m.symbol] = m;

          // 1. Mining Net Daily Income (with Solar & Energy Dept power savings)
          const energyLvl = prev.holdingDepartments?.energy ?? 0;
          const powerMult = Math.max(0.25, 1 - energyLvl * 0.15);
          const prLvl = prev.holdingDepartments?.pr ?? 0;
          const prMult = 1 + prLvl * 0.1;
          const rdLvl = prev.holdingDepartments?.rd ?? 0;
          const rdBoost = 1 + rdLvl * 0.06;

          let miningNet = 0;
          let miningVal = 0;
          for (const rig of MINING_RIGS) {
            const cnt = prev.ownedMiningRigs[rig.id] ?? 0;
            if (cnt > 0) {
              const effPower = Math.round(rig.dailyPowerCostTry * powerMult);
              miningNet += (rig.dailyGrossTry - effPower) * cnt;
              miningVal += rig.costTry * cnt * 0.85;
            }
          }

          // 2. Classic Empire & Real-Estate / Auction Projects Passive Income
          const updatedProjects: OwnedProject[] = (prev.ownedProjects ?? []).map((proj) => {
            if (proj.status === 'active') return proj;
            const rem = Math.max(0, proj.daysRemaining - 1);
            return {
              ...proj,
              daysRemaining: rem,
              status: rem <= 0 ? 'active' : 'building',
            };
          });

          let base = miningNet;
          for (const comp of COMPANY_ASSETS) {
            const lvl = prev.ownedCompanies[comp.id] ?? 0;
            if (lvl > 0) base += comp.dailyIncomeTry * lvl * prMult;
          }
          for (const proj of updatedProjects) {
            if (proj.status === 'active') base += proj.dailyYieldTry * prMult;
          }
          for (const lux of LUXURY_ITEMS) {
            const cnt = prev.ownedLuxury[lux.id] ?? 0;
            if (cnt > 0) base += lux.dailyYieldTry * cnt;
          }
          // Add Global City Megaprojects passive yield
          for (const gc of GLOBAL_CITY_ASSETS) {
            const lvl = prev.globalCityAssets?.[gc.id] ?? 0;
            if (lvl > 0) base += gc.dailyYieldTry * lvl;
          }
          const office =
            OFFICE_TIERS.find((o) => o.level === prev.officeLevel) ?? OFFICE_TIERS[0];
          const passiveIncome = Math.round(base * (1 + office.passiveBoostPct / 100));

          // 3. Salaried Auto-Trading Employees + Full Auto-HR Engine (Auto-Bonus, Auto-Fire, Auto-Replace & Auto-Hire)
          const hrCfg: HrAutomationSettings = {
            autoHireEnabled: prev.hrSettings?.autoHireEnabled ?? true,
            autoFireUnderperformers: prev.hrSettings?.autoFireUnderperformers ?? true,
            autoBonusTopPerformers: prev.hrSettings?.autoBonusTopPerformers ?? true,
            autoReplaceFired: prev.hrSettings?.autoReplaceFired ?? true,
            targetTeamSize: prev.hrSettings?.targetTeamSize ?? 4,
            minWinRateThreshold: prev.hrSettings?.minWinRateThreshold ?? 55,
            maxConsecutiveLosses: prev.hrSettings?.maxConsecutiveLosses ?? 2,
            reserveCashTry: prev.hrSettings?.reserveCashTry ?? 100_000,
            hiringStrategy: prev.hrSettings?.hiringStrategy ?? 'balanced_roi',
          };
          let totalSalaries = 0;
          let totalEmployeePnl = 0;
          let autoHrBonusCost = 0;
          let autoHrSetupRecovery = 0;
          let autoHrHireCost = 0;
          let autoHrXpGain = 0;
          const hrLogNotes: string[] = [];
          const newHrLogs: HrActionLog[] = [];
          const nextDayPreview = prev.day + 1;
          const meetingWinBoost =
            (prev.activeBuffs?.moraleBoostDays ?? 0) > 0
              ? prev.activeBuffs?.winRateBoostPct ?? 0
              : 0;
          const rawUpdatedEmployees: HiredEmployee[] = prev.employees.map((emp) => {
            totalSalaries += emp.dailySalaryTry;
            const pool =
              emp.specialty === 'all'
                ? curMarkets.slice(0, 30)
                : curMarkets.filter((m) => m.category === emp.specialty);
            const pick =
              pool.length > 0
                ? pool[Math.floor(Math.random() * pool.length)]
                : curMarkets[0];
            const effectiveWinRate = Math.min(
              94,
              Math.max(
                36,
                emp.winRate + (emp.morale - 65) * 0.18 + rdLvl * 1.5 + meetingWinBoost
              )
            );
            const isWin = Math.random() * 100 < effectiveWinRate;
            const pctMove = isWin
              ? (0.014 + Math.random() * 0.048) * rdBoost
              : -(0.01 + Math.random() * 0.032);
            const tradePnl = Math.round(emp.allocatedCapitalTry * pctMove);
            totalEmployeePnl += tradePnl;
            const bonusEarned = tradePnl > 0 ? Math.round(tradePnl * 0.14) : 0;
            const sideLbl = Math.random() > 0.45 ? 'LONG' : 'SHORT';
            const nextConsecLosses = tradePnl > 0 ? 0 : (emp.consecutiveLosses ?? 0) + 1;
            let nextPendingBonus = tradePnl > 0 ? emp.pendingBonusTry + bonusEarned : 0;
            let nextBonusesPaid = emp.bonusesPaidTry;
            let nextMorale = Math.max(25, Math.min(100, emp.morale + (tradePnl > 0 ? 1 : -2)));
            let nextWinRate = emp.winRate;

            // Auto-HR Step 1: Automatic Performance Bonus for Profitable Staff
            if (hrCfg.autoBonusTopPerformers && tradePnl > 0 && nextPendingBonus > 0) {
              autoHrBonusCost += nextPendingBonus;
              nextBonusesPaid += nextPendingBonus;
              hrLogNotes.push(`${emp.name} otomatik prim aldı (+${formatMoney(nextPendingBonus, prev.currency, prev.usdTryRate, true)})`);
              newHrLogs.push({
                id: `hrlog_bonus_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                type: 'bonus',
                employeeName: emp.name,
                role: emp.role,
                reasonTr: `Kârlı gün sonrası otomatik performans primi ödendi (+%0.5 başarı)`,
                reasonEn: `Automatic performance bonus awarded after profitable session (+0.5% win-rate)`,
                cashDeltaTry: -nextPendingBonus,
                day: nextDayPreview,
                timestamp: Date.now(),
              });
              nextPendingBonus = 0;
              nextMorale = Math.min(100, nextMorale + 5);
              nextWinRate = Math.min(89, nextWinRate + 0.5);
            }

            return {
              ...emp,
              totalPnlTry: emp.totalPnlTry + tradePnl,
              lastTradePnlTry: tradePnl,
              lastTradeSummary: `${pick?.symbol ?? 'BTC'} ${sideLbl} (${
                tradePnl >= 0 ? '+' : ''
              }${(pctMove * 100).toFixed(1)}%)`,
              tradesExecuted: emp.tradesExecuted + 1,
              winningTrades: emp.winningTrades + (tradePnl > 0 ? 1 : 0),
              pendingBonusTry: nextPendingBonus,
              bonusesPaidTry: nextBonusesPaid,
              morale: nextMorale,
              winRate: Number(nextWinRate.toFixed(1)),
              consecutiveLosses: nextConsecLosses,
            };
          });

          // Auto-HR Step 2: Automatic Termination of Underperforming Staff
          const updatedEmployees: HiredEmployee[] = [];
          const firedCandidateIds = new Set<string>();
          let firedCountThisDay = 0;
          for (const emp of rawUpdatedEmployees) {
            const realizedWr =
              emp.tradesExecuted >= 3 ? (emp.winningTrades / emp.tradesExecuted) * 100 : 100;
            const hitLossStreak = (emp.consecutiveLosses ?? 0) >= hrCfg.maxConsecutiveLosses;
            const hitLowMorale = emp.morale < 38;
            const hitLowWinRate =
              emp.tradesExecuted >= 3 && realizedWr < hrCfg.minWinRateThreshold && emp.totalPnlTry < 0;
            const isUnderperforming = hitLossStreak || hitLowMorale || hitLowWinRate;

            if (hrCfg.autoFireUnderperformers && isUnderperforming) {
              const candRef = EMPLOYEE_CANDIDATES.find((c) => c.id === emp.candidateId);
              const recovery = Math.round((candRef?.hireCostTry ?? 65_000) * 0.35);
              autoHrSetupRecovery += recovery;
              firedCandidateIds.add(emp.candidateId);
              firedCountThisDay += 1;
              const reasonTr = hitLossStreak
                ? `Üst üste ${emp.consecutiveLosses} gün zarar nedeniyle otomatik kovuldu`
                : hitLowMorale
                ? `Düşük moral (%${emp.morale}) nedeniyle sözleşmesi feshedildi`
                : `Başarı oranı (%${Math.round(realizedWr)}) eşik (%${hrCfg.minWinRateThreshold}) altında kaldı`;
              const reasonEn = hitLossStreak
                ? `Auto-fired after ${emp.consecutiveLosses} consecutive losing days`
                : hitLowMorale
                ? `Auto-fired due to critically low morale (${emp.morale}%)`
                : `Auto-fired: win-rate (${Math.round(realizedWr)}%) fell below ${hrCfg.minWinRateThreshold}%`;
              hrLogNotes.push(`${emp.name}: ${reasonTr}`);
              newHrLogs.push({
                id: `hrlog_fire_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                type: 'fire',
                employeeName: emp.name,
                role: emp.role,
                reasonTr,
                reasonEn,
                cashDeltaTry: recovery,
                day: nextDayPreview,
                timestamp: Date.now(),
              });
            } else {
              updatedEmployees.push(emp);
            }
          }

          // Auto-HR Step 3: Automatic Hiring & Auto-Replacement up to targetTeamSize
          const shouldAutoHire =
            hrCfg.autoHireEnabled || (hrCfg.autoReplaceFired && firedCountThisDay > 0);
          if (shouldAutoHire && updatedEmployees.length < hrCfg.targetTeamSize) {
            const slotsNeeded = Math.min(
              2,
              hrCfg.targetTeamSize - updatedEmployees.length
            );
            let availableCashForHiring = Math.max(
              0,
              prev.cashTry + passiveIncome + totalEmployeePnl - totalSalaries - autoHrBonusCost + autoHrSetupRecovery - hrCfg.reserveCashTry
            );
            const activeCandIds = new Set(updatedEmployees.map((e) => e.candidateId));
            const eligible = EMPLOYEE_CANDIDATES.filter(
              (c) => !activeCandIds.has(c.id) && !firedCandidateIds.has(c.id)
            ).sort((a, b) => {
              if (hrCfg.hiringStrategy === 'best_winrate') {
                return b.baseWinRate - a.baseWinRate || a.hireCostTry - b.hireCostTry;
              }
              if (hrCfg.hiringStrategy === 'lowest_cost') {
                return a.hireCostTry - b.hireCostTry || b.baseWinRate - a.baseWinRate;
              }
              const scoreA = a.baseWinRate / Math.sqrt(Math.max(1, a.hireCostTry));
              const scoreB = b.baseWinRate / Math.sqrt(Math.max(1, b.hireCostTry));
              return scoreB - scoreA;
            });

            let hiredThisPass = 0;
            for (const cand of eligible) {
              if (hiredThisPass >= slotsNeeded) break;
              if (cand.hireCostTry > availableCashForHiring) continue;
              availableCashForHiring -= cand.hireCostTry;
              autoHrHireCost += cand.hireCostTry;
              autoHrXpGain += Math.round(120 * (prev.adminConfig?.xpMultiplier ?? 1));
              const isReplacement = firedCountThisDay > 0 && hiredThisPass < firedCountThisDay;
              const newEmp: HiredEmployee = {
                id: `emp_auto_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                candidateId: cand.id,
                name: cand.name,
                role: cand.role,
                specialty: cand.specialty,
                dailySalaryTry: cand.dailySalaryTry,
                winRate: cand.baseWinRate,
                morale: 82,
                avatarColor: cand.avatarColor,
                allocatedCapitalTry: Math.max(150_000, cand.hireCostTry * 2),
                totalPnlTry: 0,
                lastTradePnlTry: 0,
                lastTradeSummary: 'Otomatik İK tarafından masaya atandı',
                tradesExecuted: 0,
                winningTrades: 0,
                pendingBonusTry: 0,
                bonusesPaidTry: 0,
                consecutiveLosses: 0,
                hiredAt: Date.now(),
              };
              updatedEmployees.push(newEmp);
              activeCandIds.add(cand.id);
              hiredThisPass += 1;
              const reasonTr = isReplacement
                ? `Kovulan personelin yerine otomatik olarak işe alındı (%${cand.baseWinRate} başarı)`
                : `Hedef kadro (${hrCfg.targetTeamSize}) kapsamında otomatik işe alındı (%${cand.baseWinRate} başarı)`;
              const reasonEn = isReplacement
                ? `Auto-hired as replacement for terminated staff (${cand.baseWinRate}% win-rate)`
                : `Auto-recruited toward target headcount (${hrCfg.targetTeamSize}) (${cand.baseWinRate}% win-rate)`;
              hrLogNotes.push(`${cand.name} otomatik işe alındı`);
              newHrLogs.push({
                id: `hrlog_hire_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                type: isReplacement ? 'replace' : 'hire',
                employeeName: cand.name,
                role: cand.role,
                reasonTr,
                reasonEn,
                cashDeltaTry: -cand.hireCostTry,
                day: nextDayPreview,
                timestamp: Date.now(),
              });
            }
          }

          totalEmployeePnl =
            totalEmployeePnl - autoHrBonusCost + autoHrSetupRecovery - autoHrHireCost;

          // 4. Active Consulting Contracts managed by assigned employees
          let consultingDailyIncome = 0;
          const updatedContracts: ConsultingContract[] = prev.consultingContracts.map((c) => {
            if (c.status !== 'active') return c;
            consultingDailyIncome += c.managementFeeDailyTry;
            const assigned = updatedEmployees.find((e) => e.id === c.assignedEmployeeId);
            const winChance = assigned ? Math.min(86, assigned.winRate + 4) : 60;
            const dailyDelta =
              Math.random() * 100 < winChance
                ? Math.round(c.aumTry * (0.004 + Math.random() * 0.014))
                : -Math.round(c.aumTry * (0.002 + Math.random() * 0.007));
            const nextPnl = c.accumulatedPnlTry + dailyDelta;
            const nextDays = c.daysRemaining - 1;
            if (nextDays <= 0) {
              if (nextPnl > 0) {
                consultingDailyIncome += Math.round(nextPnl * (c.performanceSharePct / 100));
              }
              return {
                ...c,
                daysRemaining: 0,
                accumulatedPnlTry: nextPnl,
                status: 'completed',
              };
            }
            return {
              ...c,
              daysRemaining: nextDays,
              accumulatedPnlTry: nextPnl,
            };
          });

          // Refresh a new consulting offer periodically if fewer than 2 offers exist
          const offerCount = updatedContracts.filter((c) => c.status === 'offer').length;
          if (offerCount < 2 && (prev.day + 1) % 2 === 0) {
            const tpl =
              CONSULTING_TEMPLATES[Math.floor(Math.random() * CONSULTING_TEMPLATES.length)];
            updatedContracts.unshift({
              ...tpl,
              id: `cons_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
              status: 'offer',
              assignedEmployeeId: null,
              daysRemaining: tpl.durationDays,
              accumulatedPnlTry: 0,
            });
          }

          const nextDay = prev.day + 1;

          // Estimate net worth for history point
          let spotVal = 0;
          for (const h of Object.values(prev.holdings)) {
            const m = mMap[h.symbol];
            if (m) spotVal += h.quantity * m.priceTry;
          }
          let posEquity = 0;
          for (const pos of prev.positions) {
            const m = mMap[pos.symbol];
            const p = m ? m.priceTry : pos.entryPriceTry;
            const diff =
              pos.side === 'LONG' ? p - pos.entryPriceTry : pos.entryPriceTry - p;
            posEquity += pos.marginTry + diff * pos.quantity;
          }
          let copyEquity = 0;
          for (const ct of prev.activeCopyTrades) {
            copyEquity += ct.allocatedTry + ct.currentPnlTry;
          }
          let empVal = miningVal;
          for (const t of OFFICE_TIERS) {
            if (t.level <= prev.officeLevel) empVal += t.costTry;
          }
          for (const c of COMPANY_ASSETS) {
            const lvl = prev.ownedCompanies[c.id] ?? 0;
            for (let i = 0; i < lvl; i++) empVal += getCompanyUpgradeCost(c.baseCostTry, i);
          }
          for (const l of LUXURY_ITEMS) {
            empVal += (prev.ownedLuxury[l.id] ?? 0) * l.costTry * l.resaleRatio;
          }

          for (const dept of HOLDING_DEPARTMENTS) {
            const lvl = prev.holdingDepartments?.[dept.id] ?? 0;
            for (let i = 0; i < lvl; i++) empVal += getDepartmentUpgradeCost(dept.baseCostTry, i);
          }
          for (const proj of updatedProjects) {
            empVal += proj.totalInvestedTry;
          }

          // Compound Vault Deposits & Process Bank Loans (interest + auto-installments)
          const updatedVaults = prev.vaultDeposits.map((v) => {
            const bal = v.principalTry + v.accruedYieldTry;
            const dayYield = bal * (v.aprPct / 100 / 365);
            return { ...v, accruedYieldTry: v.accruedYieldTry + dayYield };
          });

          const preLoanCash = Math.max(
            0,
            prev.cashTry + passiveIncome + totalEmployeePnl + consultingDailyIncome - totalSalaries
          );
          let availableForInstallments = preLoanCash;
          let totalInstallmentsPaid = 0;
          let creditScoreBonusFromLoans = 0;

          const updatedLoans: ActiveLoan[] = [];
          for (const ln of prev.activeLoans) {
            const withInterest = ln.remainingTry * (1 + ln.dailyInterestRatePct / 100);
            const autoPay = ln.autoPayEnabled !== false;
            const scheduled =
              ln.dailyInstallmentTry ??
              Math.max(1000, Math.round(withInterest / Math.max(1, ln.daysRemaining ?? 30)));

            let paidToday = 0;
            if (autoPay && availableForInstallments > 0) {
              paidToday = Math.min(withInterest, scheduled, availableForInstallments);
              availableForInstallments -= paidToday;
              totalInstallmentsPaid += paidToday;
            }
            const nextRemaining = withInterest - paidToday;
            const nextDaysRem = Math.max(0, (ln.daysRemaining ?? 30) - 1);

            if (nextRemaining <= 10) {
              creditScoreBonusFromLoans += 12;
            } else {
              if (paidToday >= scheduled * 0.95) creditScoreBonusFromLoans += 1;
              updatedLoans.push({
                ...ln,
                remainingTry: nextRemaining,
                daysRemaining: nextDaysRem,
                paidTry: (ln.paidTry ?? 0) + paidToday,
              });
            }
          }

          const vaultsTotal = updatedVaults.reduce(
            (s, v) => s + v.principalTry + v.accruedYieldTry,
            0
          );
          const loansTotal = updatedLoans.reduce((s, ln) => s + ln.remainingTry, 0);

          // 4b. ZncFinance Borsa A.Ş. Deep Brokerage, Autonomous GM & Listing Governance Engine
          let nextZncFinance: ZncFinanceState = hydrateZncFinanceState(prev.zncFinance);
          let zncDirectCashTry = 0;
          let zncDailyTotalRevTry = 0;
          if (nextZncFinance.established) {
            const zCalc = calculateZncFinanceMetrics(nextZncFinance);
            const marketSwing = 0.88 + Math.random() * 0.28;
            const todayVol = Math.round(zCalc.estimatedDailyVolumeTry * marketSwing);
            const todayGrossRev = Math.round(zCalc.estimatedDailyRevenueTry * marketSwing);
            const todayNetRev = Math.max(0, todayGrossRev - zCalc.dailyTeamPayrollTry);
            zncDailyTotalRevTry = todayNetRev;
            zncDirectCashTry = Math.round(todayNetRev * 0.65);
            const toDividendVault = todayNetRev - zncDirectCashTry;

            let updatedAssets = [...(nextZncFinance.listedAssets ?? [])];
            let updatedQueue = [...(nextZncFinance.listingQueue ?? [])];
            const newLogs: BrokerageActivityLog[] = [];
            let nextCompliance = nextZncFinance.complianceScore ?? 82;
            let nextRep = nextZncFinance.reputationScore ?? 72;
            let autoListingFeeBonus = 0;

            const complianceDirLvl = nextZncFinance.directors?.compliance ?? 0;
            const listingDirLvl = nextZncFinance.directors?.listing ?? 0;
            const gm = zCalc.managerDef;

            // Compliance drift from risky listed assets vs Compliance Director & GM
            const activeRisky = updatedAssets.filter((a) => a.status === 'active' && a.riskScore >= 65);
            const complianceDelta =
              complianceDirLvl * 2 +
              (gm?.complianceBonusPerDay ?? 0) -
              activeRisky.length * 3 -
              (nextZncFinance.withdrawalsPaused ? 5 : 0);
            nextCompliance = Math.max(20, Math.min(100, nextCompliance + complianceDelta));

            // Autonomous General Manager daily operations when appointed & Auto-Pilot enabled
            if (gm && nextZncFinance.autoManageEnabled !== false) {
              const stance = nextZncFinance.policyStance ?? 'balanced';

              // 1) Auto-delist or monitor toxic assets to protect SPK compliance
              const toxicAsset = updatedAssets.find(
                (a) =>
                  a.status !== 'delisted' &&
                  a.riskScore >= (stance === 'conservative' ? 65 : stance === 'balanced' ? 75 : 88)
              );
              if (toxicAsset) {
                if (toxicAsset.status === 'active') {
                  updatedAssets = updatedAssets.map((a) =>
                    a.id === toxicAsset.id ? { ...a, status: 'monitoring' } : a
                  );
                  nextCompliance = Math.min(100, nextCompliance + 3);
                  newLogs.push({
                    id: `log_gm_mon_${nextDay}_${toxicAsset.symbol}`,
                    day: nextDay,
                    actor: gm.name,
                    role: 'Genel Müdür (Otonom)',
                    actionTr: `${toxicAsset.symbol} yüksek risk (${toxicAsset.riskScore}) tespit edildiği için İzleme Listesine (ST) alındı.`,
                    actionEn: `Placed ${toxicAsset.symbol} on Monitoring (ST) due to high risk score (${toxicAsset.riskScore}).`,
                    tone: 'warning',
                    timestamp: Date.now(),
                  });
                } else if (toxicAsset.status === 'monitoring') {
                  updatedAssets = updatedAssets.map((a) =>
                    a.id === toxicAsset.id ? { ...a, status: 'delisted' } : a
                  );
                  nextCompliance = Math.min(100, nextCompliance + 6);
                  nextRep = Math.min(100, nextRep + 3);
                  newLogs.push({
                    id: `log_gm_delist_${nextDay}_${toxicAsset.symbol}`,
                    day: nextDay,
                    actor: gm.name,
                    role: 'Genel Müdür (Otonom)',
                    actionTr: `${toxicAsset.symbol} varlığı SPK güvenliği için otomatik DELİST edildi (+6 Uyum, +3 İtibar).`,
                    actionEn: `Automatically DELISTED ${toxicAsset.symbol} to safeguard compliance (+6 Compliance, +3 Rep).`,
                    tone: 'danger',
                    timestamp: Date.now(),
                  });
                }
              }

              // 2) Auto-process listing queue (approve blue-chips if slots free, reject scams)
              const activeCount = updatedAssets.filter((a) => a.status !== 'delisted').length;
              const scamApp = updatedQueue.find((app) => app.riskScore >= 80);
              if (scamApp && stance !== 'aggressive') {
                updatedQueue = updatedQueue.filter((app) => app.id !== scamApp.id);
                nextCompliance = Math.min(100, nextCompliance + 2);
                newLogs.push({
                  id: `log_gm_rej_${nextDay}_${scamApp.symbol}`,
                  day: nextDay,
                  actor: gm.name,
                  role: 'Genel Müdür · Listeleme Komitesi',
                  actionTr: `Şüpheli ${scamApp.symbol} listeleme başvurusu (Risk ${scamApp.riskScore}) otomatik reddedildi.`,
                  actionEn: `Auto-rejected high-risk ${scamApp.symbol} listing application (Risk ${scamApp.riskScore}).`,
                  tone: 'info',
                  timestamp: Date.now(),
                });
              } else if (activeCount < zCalc.maxAssetSlots) {
                const qualityApp = updatedQueue.find(
                  (app) => app.auditScore >= (stance === 'aggressive' ? 75 : 88) && app.riskScore <= 35
                );
                if (qualityApp) {
                  const feeEarned = Math.round(
                    qualityApp.listingFeeTry * (gm.listingFeeMult ?? 1) * (1 + listingDirLvl * 0.12)
                  );
                  autoListingFeeBonus += feeEarned;
                  updatedQueue = updatedQueue.filter((app) => app.id !== qualityApp.id);
                  updatedAssets.unshift({
                    id: `la_auto_${qualityApp.symbol}_${nextDay}`,
                    symbol: qualityApp.symbol,
                    name: qualityApp.name,
                    category: qualityApp.category,
                    dailyVolumeTry: qualityApp.estDailyVolumeTry,
                    liquidityScore: Math.min(98, qualityApp.auditScore),
                    riskScore: qualityApp.riskScore,
                    status: 'active',
                    listedDay: nextDay,
                  });
                  nextRep = Math.min(100, nextRep + 2);
                  newLogs.push({
                    id: `log_gm_list_${nextDay}_${qualityApp.symbol}`,
                    day: nextDay,
                    actor: gm.name,
                    role: 'Genel Müdür · Listeleme Komitesi',
                    actionTr: `${qualityApp.symbol} (${qualityApp.name}) borsada otomatik listelendi (+${formatMoney(feeEarned, prev.currency, prev.usdTryRate, true)}).`,
                    actionEn: `Auto-listed ${qualityApp.symbol} on your exchange (+${formatMoney(feeEarned, prev.currency, prev.usdTryRate, true)} fee).`,
                    tone: 'success',
                    timestamp: Date.now(),
                  });
                }
              }
            }

            // Refill listing application queue gently when below 4 items
            if (updatedQueue.length < 4) {
              const existingSyms = new Set([
                ...updatedAssets.map((a) => a.symbol),
                ...updatedQueue.map((q) => q.symbol),
              ]);
              const fresh = LISTING_CANDIDATE_POOL.filter((c) => !existingSyms.has(c.symbol));
              if (fresh.length > 0) {
                const picked = fresh[nextDay % fresh.length];
                updatedQueue.push({
                  ...picked,
                  id: `${picked.id}_${nextDay}`,
                });
              }
            }

            zncDirectCashTry += autoListingFeeBonus;

            const nextTraders = Math.min(
              zCalc.licenseDef.traderCap,
              nextZncFinance.activeTraders + zCalc.estimatedTraderGrowthPerDay
            );
            const repDrift =
              (nextZncFinance.takerFeeBps ?? nextZncFinance.commissionBps) <= 22 ? 1 : -1;
            nextZncFinance = {
              ...nextZncFinance,
              activeTraders: nextTraders,
              dailyVolumeTry: todayVol,
              accumulatedFeesTry: nextZncFinance.accumulatedFeesTry + toDividendVault,
              totalEarnedTry: nextZncFinance.totalEarnedTry + todayNetRev + autoListingFeeBonus,
              reputationScore: Math.max(35, Math.min(100, nextRep + repDrift)),
              complianceScore: nextCompliance,
              listedAssets: updatedAssets,
              listingQueue: updatedQueue,
              activityLog: [...newLogs, ...(nextZncFinance.activityLog ?? [])].slice(0, 35),
              revenueHistory: [...(nextZncFinance.revenueHistory ?? []), todayNetRev].slice(-20),
            };
          }

          const dailyNetDelta =
            passiveIncome +
            zncDirectCashTry +
            totalEmployeePnl +
            consultingDailyIncome -
            totalSalaries -
            totalInstallmentsPaid;
          let workingCash = Math.max(0, prev.cashTry + dailyNetDelta);

          // 4c. Execute Active Recurring DCA (Auto-Invest) Plans daily
          const nextHoldings: Record<string, SpotHolding> = { ...prev.holdings };
          const dcaTrades: TradeRecord[] = [];
          const nextDcaPlans: DcaPlan[] = prev.dcaPlans.map((plan) => {
            if (!plan.active || plan.dailyAmountTry < 100 || workingCash < plan.dailyAmountTry) {
              return plan;
            }
            const m = mMap[plan.symbol];
            if (!m || m.priceTry <= 0) return plan;
            const buyQty = plan.dailyAmountTry / m.priceTry;
            workingCash -= plan.dailyAmountTry;
            const existing = nextHoldings[plan.symbol];
            const newQty = (existing?.quantity ?? 0) + buyQty;
            const newInv = (existing?.totalInvestedTry ?? 0) + plan.dailyAmountTry;
            nextHoldings[plan.symbol] = {
              symbol: plan.symbol,
              quantity: newQty,
              avgCostTry: newInv / Math.max(1e-12, newQty),
              totalInvestedTry: newInv,
            };
            dcaTrades.push({
              id: `dca_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              symbol: m.symbol,
              name: m.name,
              category: m.category,
              type: 'SPOT_BUY',
              quantity: buyQty,
              priceTry: m.priceTry,
              notionalTry: plan.dailyAmountTry,
              feeTry: 0,
              leverage: 1,
              realizedPnlTry: 0,
              timestamp: Date.now(),
              note: `Oto-DCA Planı (#${plan.executions + 1})`,
            });
            return {
              ...plan,
              totalInvestedTry: plan.totalInvestedTry + plan.dailyAmountTry,
              executions: plan.executions + 1,
            };
          });

          // 4d. Advance Market IPO Subscriptions (BIST Tavan Serisi & Live BIST100 Beta)
          const bistChgDaily =
            marketsRef.current.find((m) => m.symbol === 'BIST100')?.change24h ?? 0;
          const nextMarketIpos: MarketIpoPosition[] = prev.marketIpoPositions.map((pos) => {
            if (pos.status === 'subscribed') {
              const firstDayMove = Math.random() < 0.82 ? 0.099 : 0.045 + Math.random() * 0.04;
              const nextP = Number((pos.offerPriceTry * (1 + firstDayMove)).toFixed(2));
              return {
                ...pos,
                status: 'trading',
                daysTraded: 1,
                currentPriceTry: nextP,
                tavanStreak: firstDayMove >= 0.095 ? 1 : 0,
              };
            }
            const days = pos.daysTraded + 1;
            let dayMove = 0;
            if (days <= 4 && Math.random() < (days === 2 ? 0.72 : days === 3 ? 0.56 : 0.38)) {
              dayMove = 0.099;
            } else {
              const beta = (bistChgDaily / 100) * 0.55;
              const swing = (Math.random() - 0.48) * 0.11;
              dayMove = Math.max(-0.098, Math.min(0.099, beta + swing));
            }
            const nextP = Math.max(1, Number((pos.currentPriceTry * (1 + dayMove)).toFixed(2)));
            return {
              ...pos,
              daysTraded: days,
              currentPriceTry: nextP,
              tavanStreak: dayMove >= 0.095 ? pos.tavanStreak + 1 : 0,
            };
          });

          const newCash = workingCash;
          const nextCreditScore = Math.min(999, prev.creditScore + creditScoreBonusFromLoans);
          const botsAndIpoVal =
            prev.gridBots
              .filter((b) => b.status === 'active')
              .reduce((s, b) => s + b.investedTry + b.realizedProfitTry, 0) +
            nextMarketIpos.reduce((s, p) => s + p.shares * p.currentPriceTry, 0);
          let updatedSpotVal = 0;
          for (const h of Object.values(nextHoldings)) {
            const m = mMap[h.symbol];
            if (m) updatedSpotVal += h.quantity * m.priceTry;
          }
          const totalNetWorth =
            newCash +
            updatedSpotVal +
            posEquity +
            copyEquity +
            vaultsTotal -
            loansTotal +
            botsAndIpoVal +
            empVal;

          const snapshot = {
            day: nextDay,
            timestamp: Date.now(),
            netWorthTry: totalNetWorth,
            cashTry: newCash,
          };

          // 5. Assistant Selin Kaya automatically sends a Daily Balance Sheet Report email every 3 game days
          let nextEmails = prev.inboxEmails;
          if (nextDay % 3 === 0) {
            const profitStaff = updatedEmployees.filter((e) => e.lastTradePnlTry > 0).length;
            const lossStaff = updatedEmployees.filter((e) => e.lastTradePnlTry <= 0).length;
            const reportMail: InboxEmail = {
              id: `mail_bal_${nextDay}_${Date.now()}`,
              senderName: 'Selin Kaya',
              senderRole: 'Kıdemli Yönetici Asistanı',
              subject: `Gün ${nextDay} Holding Bilanço & Operasyon Raporu`,
              category: 'balance',
              body: `Sayın ${prev.playerName}, Gün ${nextDay} kapanış bilançonuz hazırlandı. ${
                updatedEmployees.length > 0
                  ? `Ekibinizdeki ${profitStaff} trader günü kârla kapattı (${lossStaff} çalışan zarar etti; yalnızca kâr ettirenlere prim onayı açıldı).`
                  : 'Henüz maaşlı trader istihdam etmediniz; Holding Yönetimi sekmesinden uzman trader işe alarak otomatik işlem başlatabilirsiniz.'
              } Mining ve şirket gelirleriniz kasanıza işlenmiştir.`,
              metrics: [
                {
                  label: 'Toplam Net Servet',
                  value: formatMoney(totalNetWorth, prev.currency, prev.usdTryRate, true),
                  positive: true,
                },
                {
                  label: 'Günlük Net Nakit Akışı',
                  value: `${dailyNetDelta >= 0 ? '+' : ''}${formatMoney(
                    dailyNetDelta,
                    prev.currency,
                    prev.usdTryRate,
                    true
                  )}`,
                  positive: dailyNetDelta >= 0,
                },
                {
                  label: 'Çalışan İşlem K/Z',
                  value: `${totalEmployeePnl >= 0 ? '+' : ''}${formatMoney(
                    totalEmployeePnl,
                    prev.currency,
                    prev.usdTryRate,
                    true
                  )}`,
                  positive: totalEmployeePnl >= 0,
                },
                {
                  label: 'Mining Net Gelir',
                  value: `+${formatMoney(miningNet, prev.currency, prev.usdTryRate, true)}`,
                  positive: true,
                },
                {
                  label: 'Danışmanlık Geliri',
                  value: `+${formatMoney(
                    consultingDailyIncome,
                    prev.currency,
                    prev.usdTryRate,
                    true
                  )}`,
                  positive: true,
                },
                {
                  label: 'Günlük Maaş Gideri',
                  value: `-${formatMoney(totalSalaries, prev.currency, prev.usdTryRate, true)}`,
                  positive: false,
                },
              ],
              timestamp: Date.now(),
              read: false,
            };
            nextEmails = [reportMail, ...prev.inboxEmails].slice(0, 30);
          } else if (nextZncFinance.established && nextDay % 2 === 0 && zncDailyTotalRevTry > 0) {
            const zncMail: InboxEmail = {
              id: `mail_znc_${nextDay}_${Date.now()}`,
              senderName: 'ZncFinance Borsa A.Ş.',
              senderRole: 'Borsa Operasyon & Takas Merkezi',
              subject: `Gün ${nextDay} Komisyon & Hacim Kapanış Raporu`,
              category: 'balance',
              body: `ZncFinance Borsa A.Ş. bugün ${nextZncFinance.activeTraders.toLocaleString('tr-TR')} aktif yatırımcı üzerinden ${formatMoney(nextZncFinance.dailyVolumeTry, prev.currency, prev.usdTryRate, true)} hacim işledi. Toplam ${formatMoney(zncDailyTotalRevTry, prev.currency, prev.usdTryRate, true)} komisyon geliri üretildi (%65 nakit kasaya, %35 temettü havuzuna aktarıldı).`,
              metrics: [
                {
                  label: 'Günlük Borsa Geliri',
                  value: `+${formatMoney(zncDailyTotalRevTry, prev.currency, prev.usdTryRate, true)}`,
                  positive: true,
                },
                {
                  label: 'Aktif Yatırımcı',
                  value: `${nextZncFinance.activeTraders.toLocaleString('tr-TR')} kişi`,
                  positive: true,
                },
                {
                  label: 'Biriken Temettü',
                  value: formatMoney(nextZncFinance.accumulatedFeesTry, prev.currency, prev.usdTryRate, true),
                  positive: true,
                },
              ],
              timestamp: Date.now(),
              read: false,
            };
            nextEmails = [zncMail, ...nextEmails].slice(0, 30);
          }

          // 4b. Listed Holding Public Stock Price Daily Update (Driven by Live BIST100 + Fundamentals)
          let nextIpo = prev.ipo;
          if (prev.ipo?.status === 'listed' && prev.ipo.currentPriceTry > 0) {
            const bistChg =
              marketsRef.current.find((m) => m.symbol === 'BIST100')?.change24h ?? 0;
            const fundamentalBias =
              (dailyNetDelta > 0 ? 0.008 : -0.006) +
              (nextCreditScore >= 850 ? 0.006 : nextCreditScore < 650 ? -0.005 : 0) +
              (prev.holdingDepartments?.pr ?? 0) * 0.002;
            const marketLink = (bistChg / 100) * 0.45;
            const randomSwing = (Math.random() - 0.46) * 0.048;
            // BIST realistic daily ±10% circuit breaker (Tavan / Taban)
            const dayPctMove = Math.max(-0.098, Math.min(0.099, fundamentalBias + marketLink + randomSwing));
            const nextSharePrice = Math.max(
              1.0,
              Number((prev.ipo.currentPriceTry * (1 + dayPctMove)).toFixed(2))
            );
            const vsIpoPct =
              prev.ipo.ipoPriceTry > 0
                ? ((nextSharePrice - prev.ipo.ipoPriceTry) / prev.ipo.ipoPriceTry) * 100
                : 0;
            const nextRating: HoldingIpoState['analystRating'] =
              vsIpoPct >= 18
                ? 'GÜÇLÜ AL'
                : vsIpoPct >= -2
                  ? 'AL'
                  : vsIpoPct >= -15
                    ? 'TUT'
                    : 'NÖTR';
            nextIpo = {
              ...prev.ipo,
              currentPriceTry: nextSharePrice,
              analystRating: nextRating,
              priceHistory: [
                ...prev.ipo.priceHistory,
                { day: nextDay, priceTry: nextSharePrice },
              ].slice(-40),
            };
          }

          // 4c. Advance Corporate Missions assigned to employees & VC Startup Valuations
          const updatedCorporateMissions: CorporateMission[] = (prev.corporateMissions ?? []).map(
            (m) => {
              if (m.status !== 'active') return m;
              // If assigned employee was auto-fired, revert mission to open
              if (m.assignedEmployeeId && !updatedEmployees.some((e) => e.id === m.assignedEmployeeId)) {
                return { ...m, assignedEmployeeId: null, status: 'open' };
              }
              const nextLeft = Math.max(0, m.daysLeft - 1);
              return {
                ...m,
                daysLeft: nextLeft,
                status: nextLeft === 0 ? 'ready' : 'active',
              };
            }
          );

          const updatedVcInvestments: VcInvestment[] = (prev.vcInvestments ?? []).map((inv) => {
            const swing =
              Math.random() * 100 < inv.successChancePct
                ? 1 + (0.04 + Math.random() * 0.14)
                : 1 - (0.02 + Math.random() * 0.06);
            const cap = inv.investedTry * inv.potentialMultiple;
            const nextVal = Math.max(
              Math.round(inv.investedTry * 0.35),
              Math.min(Math.round(cap), Math.round(inv.currentValueTry * swing))
            );
            return { ...inv, currentValueTry: nextVal };
          });

          const nextBuffs = {
            moraleBoostDays: Math.max(0, (prev.activeBuffs?.moraleBoostDays ?? 0) - 1),
            winRateBoostPct:
              (prev.activeBuffs?.moraleBoostDays ?? 0) > 1
                ? prev.activeBuffs?.winRateBoostPct ?? 0
                : 0,
            dealBonusPct:
              (prev.activeBuffs?.moraleBoostDays ?? 0) > 1
                ? prev.activeBuffs?.dealBonusPct ?? 0
                : 0,
          };

          if (hrLogNotes.length > 0) {
            const hrMail: InboxEmail = {
              id: `mail_autohr_${nextDay}_${Date.now()}`,
              senderName: 'Selin Kaya · İK Direktörü',
              senderRole: 'Otomatik İK Sistemi',
              subject: `Gün ${nextDay} Otomatik İK İşlem Özeti (${hrLogNotes.length} Aksiyon)`,
              category: 'hr',
              body: hrLogNotes.join(' · '),
              timestamp: Date.now(),
              read: false,
            };
            nextEmails = [hrMail, ...nextEmails].slice(0, 30);
          }

          return {
            ...prev,
            day: nextDay,
            cashTry: newCash,
            xp: prev.xp + autoHrXpGain,
            holdings: nextHoldings,
            trades: dcaTrades.length > 0 ? [...dcaTrades, ...prev.trades].slice(0, 300) : prev.trades,
            dcaPlans: nextDcaPlans,
            marketIpoPositions: nextMarketIpos,
            creditScore: nextCreditScore,
            vaultDeposits: updatedVaults,
            activeLoans: updatedLoans,
            employees: updatedEmployees,
            hrLogs:
              newHrLogs.length > 0
                ? [...newHrLogs, ...(prev.hrLogs ?? [])].slice(0, 50)
                : prev.hrLogs ?? [],
            ownedProjects: updatedProjects,
            consultingContracts: updatedContracts.slice(0, 12),
            corporateMissions: updatedCorporateMissions,
            vcInvestments: updatedVcInvestments,
            activeBuffs: nextBuffs,
            inboxEmails: nextEmails,
            ipo: nextIpo,
            zncFinance: nextZncFinance,
            netWorthHistory: [...prev.netWorthHistory, snapshot].slice(-80),
          };
        });
      }
    }, stepMs);

    return () => clearInterval(timer);
  }, []);

  // --- Trading Actions ---
  const getEffectiveSpotFeeRate = useCallback(() => {
    const adminPct = stateRef.current.adminConfig?.commissionRatePct ?? 0.06;
    const baseRate = Math.max(0, adminPct) / 100;
    return baseRate * (1 - currentOffice.feeDiscountPct / 100);
  }, [currentOffice.feeDiscountPct]);

  const buySpot = useCallback(
    (symbol: string, amountTry: number) => {
      const m = marketMap[symbol];
      if (!m || amountTry <= 0) return false;
      const feeRate = getEffectiveSpotFeeRate();
      const feeTry = amountTry * feeRate;
      const totalCost = amountTry + feeTry;

      if (totalCost > stateRef.current.cashTry) {
        pushToast('Yetersiz Kasa Bakiyesi', 'İşlem tutarı ve komisyon için kasanız yeterli değil.', 'error');
        return false;
      }

      const qty = amountTry / m.priceTry;
      setState((prev) => {
        const existing = prev.holdings[symbol];
        const newQty = (existing?.quantity ?? 0) + qty;
        const newInvested = (existing?.totalInvestedTry ?? 0) + amountTry;
        const avgCost = newInvested / newQty;

        const record: TradeRecord = {
          id: `tr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          symbol,
          name: m.name,
          category: m.category,
          type: 'SPOT_BUY',
          quantity: qty,
          priceTry: m.priceTry,
          notionalTry: amountTry,
          feeTry,
          leverage: 1,
          realizedPnlTry: 0,
          timestamp: Date.now(),
        };

        return {
          ...prev,
          cashTry: prev.cashTry - totalCost,
          xp: prev.xp + Math.round(25 * (prev.adminConfig?.xpMultiplier ?? 1)),
          holdings: {
            ...prev.holdings,
            [symbol]: {
              symbol,
              quantity: newQty,
              avgCostTry: avgCost,
              totalInvestedTry: newInvested,
            },
          },
          trades: [record, ...prev.trades].slice(0, 300),
        };
      });

      playFeedbackTone('buy', stateRef.current.soundEnabled);
      const detail = `${formatMoney(amountTry, stateRef.current.currency, stateRef.current.usdTryRate, true)} tutarında alım yapıldı (+25 XP).`;
      pushToast(`${symbol} Spot Alım Gerçekleşti`, detail, 'success', symbol);
      pushNotification({
        type: 'trade',
        title: `Spot Alım: ${symbol}`,
        detail,
        symbol,
      });
      return true;
    },
    [marketMap, getEffectiveSpotFeeRate, pushToast, pushNotification]
  );

  const sellSpot = useCallback(
    (symbol: string, fractionPct: number) => {
      const m = marketMap[symbol];
      const existing = stateRef.current.holdings[symbol];
      if (!m || !existing || existing.quantity <= 0) return false;

      const ratio = Math.min(1, Math.max(0.01, fractionPct / 100));
      const sellQty = existing.quantity * ratio;
      const grossTry = sellQty * m.priceTry;
      const feeTry = grossTry * getEffectiveSpotFeeRate();
      const netProceeds = grossTry - feeTry;
      const costBasis = existing.avgCostTry * sellQty;
      const realizedPnl = netProceeds - costBasis;

      setState((prev) => {
        const nextHoldings = { ...prev.holdings };
        const remQty = existing.quantity - sellQty;
        if (ratio >= 0.999 || remQty <= 1e-10) {
          delete nextHoldings[symbol];
        } else {
          nextHoldings[symbol] = {
            ...existing,
            quantity: remQty,
            totalInvestedTry: existing.avgCostTry * remQty,
          };
        }

        const record: TradeRecord = {
          id: `tr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          symbol,
          name: m.name,
          category: m.category,
          type: 'SPOT_SELL',
          quantity: sellQty,
          priceTry: m.priceTry,
          notionalTry: grossTry,
          feeTry,
          leverage: 1,
          realizedPnlTry: realizedPnl,
          roePct: costBasis > 0 ? (realizedPnl / costBasis) * 100 : 0,
          timestamp: Date.now(),
        };

        return {
          ...prev,
          cashTry: prev.cashTry + netProceeds,
          xp: prev.xp + Math.round((realizedPnl > 0 ? 45 : 20) * (prev.adminConfig?.xpMultiplier ?? 1)),
          holdings: nextHoldings,
          trades: [record, ...prev.trades].slice(0, 300),
        };
      });

      playFeedbackTone(realizedPnl >= 0 ? 'profit' : 'loss', stateRef.current.soundEnabled);
      const detail = `Gerçekleşen K/Z: ${realizedPnl >= 0 ? '+' : ''}${formatMoney(realizedPnl, stateRef.current.currency, stateRef.current.usdTryRate, true)}`;
      pushToast(
        `${symbol} Spot Satış Tamamlandı`,
        detail,
        realizedPnl >= 0 ? 'success' : 'error',
        symbol
      );
      pushNotification({
        type: realizedPnl >= 0 ? 'profit' : 'loss',
        title: `Spot Satış: ${symbol}`,
        detail,
        symbol,
      });
      return true;
    },
    [marketMap, getEffectiveSpotFeeRate, pushToast, pushNotification]
  );

  const buyBasket = useCallback(
    (allocations: { symbol: string; amountTry: number }[], basketName: string) => {
      const valid = allocations.filter((a) => marketMap[a.symbol] && a.amountTry > 0);
      if (valid.length === 0) return false;

      const feeRate = getEffectiveSpotFeeRate();
      const totalNet = valid.reduce((acc, a) => acc + a.amountTry, 0);
      const totalFees = totalNet * feeRate;
      const grandTotal = totalNet + totalFees;

      if (grandTotal > stateRef.current.cashTry) {
        pushToast(
          'Yetersiz Kasa Bakiyesi',
          `${basketName} sepeti için kasanızda yeterli bakiye yok.`,
          'error'
        );
        return false;
      }

      setState((prev) => {
        const nextHoldings = { ...prev.holdings };
        const newRecords: TradeRecord[] = [];
        const ts = Date.now();

        for (const item of valid) {
          const m = marketMap[item.symbol];
          const qty = item.amountTry / m.priceTry;
          const existing = nextHoldings[item.symbol];
          const newQty = (existing?.quantity ?? 0) + qty;
          const newInvested = (existing?.totalInvestedTry ?? 0) + item.amountTry;

          nextHoldings[item.symbol] = {
            symbol: item.symbol,
            quantity: newQty,
            avgCostTry: newInvested / newQty,
            totalInvestedTry: newInvested,
          };

          newRecords.push({
            id: `tr_${ts}_${item.symbol}_${Math.random().toString(36).slice(2, 5)}`,
            symbol: item.symbol,
            name: m.name,
            category: m.category,
            type: 'SPOT_BUY',
            quantity: qty,
            priceTry: m.priceTry,
            notionalTry: item.amountTry,
            feeTry: item.amountTry * feeRate,
            leverage: 1,
            realizedPnlTry: 0,
            timestamp: ts,
            note: `Sepet: ${basketName}`,
          });
        }

        return {
          ...prev,
          cashTry: prev.cashTry - grandTotal,
          xp: prev.xp + Math.round(65 * (prev.adminConfig?.xpMultiplier ?? 1)),
          holdings: nextHoldings,
          trades: [...newRecords, ...prev.trades].slice(0, 300),
        };
      });

      playFeedbackTone('win', stateRef.current.soundEnabled);
      pushToast(
        `${basketName} Sepeti Oluşturuldu!`,
        `${valid.length} farklı varlığa toplam ${formatMoney(
          totalNet,
          stateRef.current.currency,
          stateRef.current.usdTryRate,
          true
        )} yatırım yapıldı (+65 XP).`,
        'gold'
      );
      return true;
    },
    [marketMap, getEffectiveSpotFeeRate, pushToast]
  );

  const openLeveragedPosition = useCallback(
    (params: {
      symbol: string;
      side: PositionSide;
      leverage: number;
      marginTry: number;
      marginMode: MarginMode;
      contractType?: 'usdm' | 'coinm';
      takeProfitTry?: number;
      stopLossTry?: number;
      trailingStopPct?: number;
    }) => {
      const m = marketMap[params.symbol];
      if (!m) return false;
      const adminMaxLev = stateRef.current.adminConfig?.maxLeverageOverride ?? 125;
      const effectiveMaxLev = Math.max(m.maxLeverage, adminMaxLev);
      const safeLev = Math.min(effectiveMaxLev, Math.max(1, params.leverage));
      const adminFeePct = stateRef.current.adminConfig?.commissionRatePct ?? 0.06;
      const feeRate = Math.max(0, adminFeePct / 100) * 0.75 * (1 - currentOffice.feeDiscountPct / 100);
      const notionalTry = params.marginTry * safeLev;
      const feeTry = notionalTry * feeRate;
      const contractType = params.contractType ?? 'usdm';

      if (params.marginTry <= 0 || params.marginTry + feeTry > stateRef.current.cashTry) {
        pushToast('Yetersiz Teminat', 'Pozisyon marjini ve komisyonu için yeterli kasa yok.', 'error');
        return false;
      }

      const cleanTrailPct =
        params.trailingStopPct && params.trailingStopPct > 0
          ? Math.min(25, Math.max(0.2, params.trailingStopPct))
          : undefined;
      const effectiveStopLossTry =
        params.stopLossTry ??
        (cleanTrailPct
          ? params.side === 'LONG'
            ? m.priceTry * (1 - cleanTrailPct / 100)
            : m.priceTry * (1 + cleanTrailPct / 100)
          : undefined);

      const calc = calculateLiquidationMetrics({
        side: params.side,
        entryPrice: m.priceTry,
        leverage: safeLev,
        margin: params.marginTry,
        marginMode: params.marginMode,
        walletBalance: stateRef.current.cashTry - feeTry,
        takeProfit: params.takeProfitTry,
        stopLoss: effectiveStopLossTry,
      });

      const usdUnitSize = params.symbol === 'BTC' ? 100 : 10;
      const notionalUsd = notionalTry / Math.max(1, stateRef.current.usdTryRate);
      const contractsCount =
        contractType === 'coinm' ? Math.max(1, Math.round(notionalUsd / usdUnitSize)) : undefined;

      const pos: LeveragedPosition = {
        id: `pos_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        symbol: params.symbol,
        side: params.side,
        leverage: safeLev,
        marginMode: params.marginMode,
        contractType,
        contractsCount,
        marginTry: params.marginTry,
        notionalTry,
        quantity: calc.quantity,
        entryPriceTry: m.priceTry,
        liquidationPriceTry: calc.liquidationPrice,
        takeProfitTry: params.takeProfitTry,
        stopLossTry: effectiveStopLossTry,
        trailingStopPct: cleanTrailPct,
        trailingPeakPriceTry: cleanTrailPct ? m.priceTry : undefined,
        openedAt: Date.now(),
      };

      const contractLabel = contractType === 'coinm' ? 'COIN-M' : 'USDⓈ-M';
      const pairTitle =
        contractType === 'coinm' ? `${params.symbol}USD CM` : `${params.symbol}USDT`;

      const record: TradeRecord = {
        id: `tr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        symbol: params.symbol,
        name: m.name,
        category: m.category,
        type: params.side === 'LONG' ? 'LONG_OPEN' : 'SHORT_OPEN',
        quantity: calc.quantity,
        priceTry: m.priceTry,
        notionalTry,
        feeTry,
        leverage: safeLev,
        realizedPnlTry: 0,
        timestamp: Date.now(),
        note: `${contractLabel} · ${params.marginMode === 'isolated' ? 'İzole' : 'Çapraz'} Marjin`,
      };

      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry - params.marginTry - feeTry,
        xp: prev.xp + Math.round(35 * (prev.adminConfig?.xpMultiplier ?? 1)),
        maxLeverageUsed: Math.max(prev.maxLeverageUsed, safeLev),
        positions: [pos, ...prev.positions],
        trades: [record, ...prev.trades].slice(0, 300),
      }));

      playFeedbackTone(params.side === 'LONG' ? 'buy' : 'sell', stateRef.current.soundEnabled);
      const detail =
        contractType === 'coinm' && contractsCount
          ? `${contractsCount} Kontrat (${formatMoney(notionalTry, stateRef.current.currency, stateRef.current.usdTryRate, true)})`
          : `Pozisyon Hacmi: ${formatMoney(notionalTry, stateRef.current.currency, stateRef.current.usdTryRate, true)}`;
      pushToast(
        `${pairTitle} ${safeLev}x ${params.side} Açıldı`,
        detail,
        'gold',
        params.symbol
      );
      pushNotification({
        type: 'trade',
        title: `${pairTitle} ${safeLev}x ${params.side} Açıldı`,
        detail,
        symbol: params.symbol,
      });
      return true;
    },
    [marketMap, currentOffice.feeDiscountPct, pushToast, pushNotification]
  );

  const closeLeveragedPosition = useCallback(
    (positionId: string) => {
      const pos = stateRef.current.positions.find((p) => p.id === positionId);
      if (!pos) return;
      const m = marketMap[pos.symbol];
      const exitPrice = m ? m.priceTry : pos.entryPriceTry;
      const diff =
        pos.side === 'LONG'
          ? exitPrice - pos.entryPriceTry
          : pos.entryPriceTry - exitPrice;
      const rawPnl = diff * pos.quantity;
      const feeTry = pos.notionalTry * 0.0005 * (1 - currentOffice.feeDiscountPct / 100);
      const netPnl = rawPnl - feeTry;
      const cashDelta =
        pos.marginMode === 'cross'
          ? pos.marginTry + netPnl
          : Math.max(0, pos.marginTry + netPnl);
      const roePct = (netPnl / pos.marginTry) * 100;

      const record: TradeRecord = {
        id: `tr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        symbol: pos.symbol,
        name: m?.name ?? pos.symbol,
        category: m?.category ?? 'crypto',
        type: pos.side === 'LONG' ? 'LONG_CLOSE' : 'SHORT_CLOSE',
        quantity: pos.quantity,
        priceTry: exitPrice,
        notionalTry: pos.notionalTry,
        feeTry,
        leverage: pos.leverage,
        realizedPnlTry: netPnl,
        roePct,
        timestamp: Date.now(),
        note: 'Manuel Kapanış',
      };

      setState((prev) => ({
        ...prev,
        cashTry: Math.max(0, prev.cashTry + cashDelta),
        xp: prev.xp + (netPnl > 0 ? 60 : 20),
        positions: prev.positions.filter((p) => p.id !== positionId),
        trades: [record, ...prev.trades].slice(0, 300),
      }));

      playFeedbackTone(netPnl >= 0 ? 'profit' : 'loss', stateRef.current.soundEnabled);
      const detail = `Net K/Z: ${netPnl >= 0 ? '+' : ''}${formatMoney(netPnl, stateRef.current.currency, stateRef.current.usdTryRate, true)} (${roePct >= 0 ? '+' : ''}%${roePct.toFixed(1)})`;
      pushToast(
        `${pos.symbol} ${pos.leverage}x ${pos.side} Kapatıldı`,
        detail,
        netPnl >= 0 ? 'success' : 'error',
        pos.symbol
      );
      pushNotification({
        type: netPnl >= 0 ? 'profit' : 'loss',
        title: `${pos.symbol} ${pos.leverage}x ${pos.side} Kapandı`,
        detail,
        symbol: pos.symbol,
      });
    },
    [marketMap, currentOffice.feeDiscountPct, pushToast, pushNotification]
  );

  const closePartialPosition = useCallback(
    (positionId: string, fractionPct = 50) => {
      const pos = stateRef.current.positions.find((p) => p.id === positionId);
      if (!pos) return;
      if (fractionPct >= 99) {
        closeLeveragedPosition(positionId);
        return;
      }
      const ratio = Math.min(0.9, Math.max(0.1, fractionPct / 100));
      const m = marketMap[pos.symbol];
      const exitPrice = m ? m.priceTry : pos.entryPriceTry;
      const closeQty = pos.quantity * ratio;
      const closeMargin = pos.marginTry * ratio;
      const closeNotional = pos.notionalTry * ratio;
      const diff =
        pos.side === 'LONG' ? exitPrice - pos.entryPriceTry : pos.entryPriceTry - exitPrice;
      const rawPnl = diff * closeQty;
      const feeTry = closeNotional * 0.0005 * (1 - currentOffice.feeDiscountPct / 100);
      const netPnl = rawPnl - feeTry;
      const cashDelta =
        pos.marginMode === 'cross'
          ? closeMargin + netPnl
          : Math.max(0, closeMargin + netPnl);
      const roePct = (netPnl / closeMargin) * 100;

      const record: TradeRecord = {
        id: `tr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        symbol: pos.symbol,
        name: m?.name ?? pos.symbol,
        category: m?.category ?? 'crypto',
        type: pos.side === 'LONG' ? 'LONG_CLOSE' : 'SHORT_CLOSE',
        quantity: closeQty,
        priceTry: exitPrice,
        notionalTry: closeNotional,
        feeTry,
        leverage: pos.leverage,
        realizedPnlTry: netPnl,
        roePct,
        timestamp: Date.now(),
        note: `Kısmi Kapanış (%${fractionPct})`,
      };

      setState((prev) => ({
        ...prev,
        cashTry: Math.max(0, prev.cashTry + cashDelta),
        xp: prev.xp + (netPnl > 0 ? 35 : 10),
        positions: prev.positions.map((p) =>
          p.id === positionId
            ? {
                ...p,
                quantity: p.quantity - closeQty,
                marginTry: p.marginTry - closeMargin,
                notionalTry: p.notionalTry - closeNotional,
              }
            : p
        ),
        trades: [record, ...prev.trades].slice(0, 300),
      }));

      playFeedbackTone(netPnl >= 0 ? 'profit' : 'loss', stateRef.current.soundEnabled);
      const detail = `Gerçekleşen K/Z: ${netPnl >= 0 ? '+' : ''}${formatMoney(netPnl, stateRef.current.currency, stateRef.current.usdTryRate, true)}`;
      pushToast(
        `${pos.symbol} %${fractionPct} Kısmi Kapatıldı`,
        detail,
        netPnl >= 0 ? 'success' : 'error',
        pos.symbol
      );
      pushNotification({
        type: netPnl >= 0 ? 'profit' : 'loss',
        title: `${pos.symbol} %${fractionPct} Kısmi Kapanış`,
        detail,
        symbol: pos.symbol,
      });
    },
    [closeLeveragedPosition, marketMap, currentOffice.feeDiscountPct, pushToast, pushNotification]
  );

  const closeAllPositions = useCallback(() => {
    const all = [...stateRef.current.positions];
    if (all.length === 0) return;
    all.forEach((p) => closeLeveragedPosition(p.id));
  }, [closeLeveragedPosition]);

  const updatePositionTpSl = useCallback(
    (
      positionId: string,
      takeProfitTry?: number,
      stopLossTry?: number,
      trailingStopPct?: number
    ) => {
      setState((prev) => ({
        ...prev,
        positions: prev.positions.map((p) => {
          if (p.id !== positionId) return p;
          const m = marketMap[p.symbol];
          const liveP = m ? m.priceTry : p.entryPriceTry;
          const cleanTrail =
            trailingStopPct && trailingStopPct > 0
              ? Math.min(25, Math.max(0.2, trailingStopPct))
              : undefined;
          const resolvedSl =
            stopLossTry ??
            (cleanTrail
              ? p.side === 'LONG'
                ? liveP * (1 - cleanTrail / 100)
                : liveP * (1 + cleanTrail / 100)
              : undefined);
          return {
            ...p,
            takeProfitTry,
            stopLossTry: resolvedSl,
            trailingStopPct: cleanTrail,
            trailingPeakPriceTry: cleanTrail ? liveP : undefined,
          };
        }),
      }));
      pushToast(
        'TP / SL Güncellendi',
        trailingStopPct && trailingStopPct > 0
          ? `İzleyen Stop (%${trailingStopPct}) ve hedef seviyeleri aktif edildi.`
          : 'Açık pozisyon hedef ve stop seviyeleri kaydedildi.',
        'info'
      );
    },
    [marketMap, pushToast]
  );

  const reverseLeveragedPosition = useCallback(
    (positionId: string) => {
      const pos = stateRef.current.positions.find((p) => p.id === positionId);
      if (!pos) return false;
      const m = marketMap[pos.symbol];
      if (!m) return false;

      const exitPrice = m.priceTry;
      const diff =
        pos.side === 'LONG'
          ? exitPrice - pos.entryPriceTry
          : pos.entryPriceTry - exitPrice;
      const rawPnl = diff * pos.quantity;
      const feeRate = 0.0005 * (1 - currentOffice.feeDiscountPct / 100);
      const closeFee = pos.notionalTry * feeRate;
      const netPnl = rawPnl - closeFee;
      const returnedCash = Math.max(0, pos.marginTry + netPnl);
      const roePct = (netPnl / pos.marginTry) * 100;

      const nextSide: PositionSide = pos.side === 'LONG' ? 'SHORT' : 'LONG';
      const availableAfterClose = stateRef.current.cashTry + returnedCash;
      const maxAffordableMargin = availableAfterClose / (1 + pos.leverage * feeRate * 1.02);
      const nextMargin = Math.min(pos.marginTry, maxAffordableMargin * 0.99);

      if (nextMargin <= 50) {
        closeLeveragedPosition(positionId);
        return false;
      }

      const nextNotional = nextMargin * pos.leverage;
      const openFee = nextNotional * feeRate;
      const calc = calculateLiquidationMetrics({
        side: nextSide,
        entryPrice: exitPrice,
        leverage: pos.leverage,
        margin: nextMargin,
        marginMode: pos.marginMode,
        walletBalance: availableAfterClose - openFee,
      });

      const reversedPos: LeveragedPosition = {
        id: `pos_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        symbol: pos.symbol,
        side: nextSide,
        leverage: pos.leverage,
        marginMode: pos.marginMode,
        contractType: pos.contractType,
        contractsCount: pos.contractsCount,
        marginTry: nextMargin,
        notionalTry: nextNotional,
        quantity: calc.quantity,
        entryPriceTry: exitPrice,
        liquidationPriceTry: calc.liquidationPrice,
        openedAt: Date.now(),
      };

      const closeRecord: TradeRecord = {
        id: `tr_${Date.now()}_rc`,
        symbol: pos.symbol,
        name: m.name,
        category: m.category,
        type: pos.side === 'LONG' ? 'LONG_CLOSE' : 'SHORT_CLOSE',
        quantity: pos.quantity,
        priceTry: exitPrice,
        notionalTry: pos.notionalTry,
        feeTry: closeFee,
        leverage: pos.leverage,
        realizedPnlTry: netPnl,
        roePct,
        timestamp: Date.now(),
        note: `Tersine Çevir (${pos.side} → ${nextSide})`,
      };

      const openRecord: TradeRecord = {
        id: `tr_${Date.now() + 1}_ro`,
        symbol: pos.symbol,
        name: m.name,
        category: m.category,
        type: nextSide === 'LONG' ? 'LONG_OPEN' : 'SHORT_OPEN',
        quantity: calc.quantity,
        priceTry: exitPrice,
        notionalTry: nextNotional,
        feeTry: openFee,
        leverage: pos.leverage,
        realizedPnlTry: 0,
        timestamp: Date.now() + 1,
        note: `1-Tık Tersine Pozisyon`,
      };

      setState((prev) => ({
        ...prev,
        cashTry: Math.max(0, prev.cashTry + returnedCash - nextMargin - openFee),
        xp: prev.xp + 45,
        positions: [reversedPos, ...prev.positions.filter((p) => p.id !== positionId)],
        trades: [openRecord, closeRecord, ...prev.trades].slice(0, 300),
      }));

      playFeedbackTone(nextSide === 'LONG' ? 'buy' : 'sell', stateRef.current.soundEnabled);
      pushToast(
        `${pos.symbol} Tersine Çevrildi: ${pos.leverage}x ${nextSide}`,
        `Önceki K/Z: ${netPnl >= 0 ? '+' : ''}${formatMoney(netPnl, stateRef.current.currency, stateRef.current.usdTryRate, true)}`,
        'gold',
        pos.symbol
      );
      return true;
    },
    [marketMap, currentOffice.feeDiscountPct, closeLeveragedPosition, pushToast]
  );

  const addMarginToPosition = useCallback(
    (positionId: string, addMarginTry: number) => {
      const pos = stateRef.current.positions.find((p) => p.id === positionId);
      if (!pos || addMarginTry <= 0) return false;
      if (addMarginTry > stateRef.current.cashTry) {
        pushToast('Yetersiz Nakit', 'Teminat eklemek için nakit bakiyen yetersiz.', 'error');
        return false;
      }

      const newMarginTry = pos.marginTry + addMarginTry;
      const effectiveLev = Math.max(1, pos.notionalTry / newMarginTry);
      const calc = calculateLiquidationMetrics({
        side: pos.side,
        entryPrice: pos.entryPriceTry,
        leverage: effectiveLev,
        margin: newMarginTry,
        marginMode: pos.marginMode,
        walletBalance: stateRef.current.cashTry - addMarginTry,
        takeProfit: pos.takeProfitTry,
        stopLoss: pos.stopLossTry,
      });

      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry - addMarginTry,
        positions: prev.positions.map((p) =>
          p.id === positionId
            ? {
                ...p,
                marginTry: newMarginTry,
                liquidationPriceTry: calc.liquidationPrice,
              }
            : p
        ),
      }));

      playFeedbackTone('buy', stateRef.current.soundEnabled);
      pushToast(
        `${pos.symbol} Teminat Eklendi`,
        `+${formatMoney(addMarginTry, stateRef.current.currency, stateRef.current.usdTryRate, true)} eklendi. Yeni likidasyon fiyatı güncellendi.`,
        'success',
        pos.symbol
      );
      return true;
    },
    [pushToast]
  );

  const placeLimitOrder = useCallback(
    (order: Omit<PendingOrder, 'id' | 'createdAt'>) => {
      const m = marketMap[order.symbol];
      if (!m || order.limitPriceTry <= 0) return false;
      if (order.side !== 'SELL' && order.amountTry <= 0) return false;

      const created: PendingOrder = {
        ...order,
        id: `ord_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        createdAt: Date.now(),
      };
      setState((prev) => ({
        ...prev,
        pendingOrders: [created, ...prev.pendingOrders].slice(0, 40),
      }));
      playFeedbackTone('buy', stateRef.current.soundEnabled);
      pushToast(
        `Limit Emir Oluşturuldu: ${order.symbol}`,
        `Hedef fiyat ${formatMoney(
          order.limitPriceTry,
          stateRef.current.currency,
          stateRef.current.usdTryRate
        )} seviyesinde otomatik tetiklenecek.`,
        'gold'
      );
      return true;
    },
    [marketMap, pushToast]
  );

  const placeOcoOrder = useCallback(
    (params: {
      symbol: string;
      mode: 'spot' | 'futures';
      side: 'BUY' | 'SELL' | 'LONG' | 'SHORT';
      upperPriceTry: number;
      lowerPriceTry: number;
      amountTry: number;
      sellFractionPct?: number;
      leverage: number;
      marginMode: MarginMode;
    }) => {
      const m = marketMap[params.symbol];
      if (!m) return false;
      if (params.upperPriceTry <= 0 || params.lowerPriceTry <= 0) {
        pushToast('Geçersiz OCO Fiyatı', 'Üst ve alt hedef fiyatları sıfırdan büyük olmalıdır.', 'error');
        return false;
      }
      if (params.upperPriceTry <= params.lowerPriceTry) {
        pushToast(
          'Hatalı OCO Aralığı',
          'Üst hedef fiyatı alt stop/dip fiyatından yüksek olmalıdır.',
          'error'
        );
        return false;
      }
      if (params.side !== 'SELL' && params.amountTry <= 0) return false;

      const ocoGroupId = `oco_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const now = Date.now();
      const isSellOrShort = params.side === 'SELL' || params.side === 'SHORT';

      const upperLeg: PendingOrder = {
        id: `${ocoGroupId}_hi`,
        symbol: params.symbol,
        mode: params.mode,
        side: params.side,
        limitPriceTry: params.upperPriceTry,
        amountTry: params.amountTry,
        sellFractionPct: params.sellFractionPct,
        leverage: params.leverage,
        marginMode: params.marginMode,
        triggerCondition: 'gte',
        ocoGroupId,
        ocoRole: isSellOrShort ? 'TAKE_PROFIT' : 'BREAKOUT',
        createdAt: now,
      };

      const lowerLeg: PendingOrder = {
        id: `${ocoGroupId}_lo`,
        symbol: params.symbol,
        mode: params.mode,
        side: params.side,
        limitPriceTry: params.lowerPriceTry,
        amountTry: params.amountTry,
        sellFractionPct: params.sellFractionPct,
        leverage: params.leverage,
        marginMode: params.marginMode,
        triggerCondition: 'lte',
        ocoGroupId,
        ocoRole: isSellOrShort ? 'STOP_LOSS' : 'DIP_BUY',
        createdAt: now,
      };

      setState((prev) => ({
        ...prev,
        pendingOrders: [upperLeg, lowerLeg, ...prev.pendingOrders].slice(0, 40),
      }));
      playFeedbackTone('buy', stateRef.current.soundEnabled);
      pushToast(
        `OCO Çift Emir Kuruldu: ${params.symbol}`,
        `Üst ≥ ${formatMoney(
          params.upperPriceTry,
          stateRef.current.currency,
          stateRef.current.usdTryRate
        )} veya Alt ≤ ${formatMoney(
          params.lowerPriceTry,
          stateRef.current.currency,
          stateRef.current.usdTryRate
        )} tetiklendiğinde diğeri otomatik iptal olur.`,
        'gold',
        params.symbol
      );
      return true;
    },
    [marketMap, pushToast]
  );

  const cancelPendingOrder = useCallback(
    (orderId: string) => {
      let wasOco = false;
      setState((prev) => {
        const target = prev.pendingOrders.find((o) => o.id === orderId);
        if (target?.ocoGroupId) {
          wasOco = true;
          return {
            ...prev,
            pendingOrders: prev.pendingOrders.filter((o) => o.ocoGroupId !== target.ocoGroupId),
          };
        }
        return {
          ...prev,
          pendingOrders: prev.pendingOrders.filter((o) => o.id !== orderId),
        };
      });
      pushToast(
        wasOco ? 'OCO Emir Çifti İptal Edildi' : 'Limit Emir İptal Edildi',
        wasOco
          ? 'İlişkili her iki OCO bacağı listeden kaldırıldı.'
          : 'Bekleyen emir listeden kaldırıldı.',
        'info'
      );
    },
    [pushToast]
  );

  const cancelAllPendingOrders = useCallback(() => {
    const count = stateRef.current.pendingOrders.length;
    if (count === 0) return;
    setState((prev) => ({
      ...prev,
      pendingOrders: [],
    }));
    pushToast(
      'Tüm Bekleyen Emirler İptal Edildi',
      `${count} adet bekleyen limit/OCO emri temizlendi.`,
      'info'
    );
  }, [pushToast]);

  const toggleWatchlist = useCallback((symbol: string) => {
    setState((prev) => {
      const exists = prev.watchlist.includes(symbol);
      return {
        ...prev,
        watchlist: exists
          ? prev.watchlist.filter((s) => s !== symbol)
          : [symbol, ...prev.watchlist],
      };
    });
  }, []);

  const addPriceAlert = useCallback(
    (
      symbol: string,
      targetPriceTry: number,
      note?: string,
      explicitCondition?: 'above' | 'below'
    ) => {
      const m = marketMap[symbol];
      if (!m || targetPriceTry <= 0) return false;
      const condition: 'above' | 'below' =
        explicitCondition ?? (targetPriceTry >= m.priceTry ? 'above' : 'below');
      const alert: PriceAlert = {
        id: `al_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        symbol,
        targetPriceTry,
        condition,
        note: note?.trim() || undefined,
        createdAt: Date.now(),
      };
      setState((prev) => ({
        ...prev,
        priceAlerts: [alert, ...prev.priceAlerts].slice(0, 30),
      }));
      playFeedbackTone('buy', stateRef.current.soundEnabled);
      pushToast(
        `Fiyat Alarmı Kuruldu: ${symbol}`,
        `Fiyat ${formatMoney(
          targetPriceTry,
          stateRef.current.currency,
          stateRef.current.usdTryRate
        )} ${condition === 'above' ? 'üzerine çıkınca' : 'altına inince'} anlık bildirim alacaksın.`,
        'info',
        symbol
      );
      return true;
    },
    [marketMap, pushToast]
  );

  const removePriceAlert = useCallback((alertId: string) => {
    setState((prev) => ({
      ...prev,
      priceAlerts: prev.priceAlerts.filter((a) => a.id !== alertId),
    }));
  }, []);

  const clearTriggeredPriceAlerts = useCallback(() => {
    setState((prev) => ({
      ...prev,
      triggeredPriceAlerts: [],
    }));
  }, []);

  // --- Tycoon Empire Actions ---
  const upgradeOffice = useCallback(() => {
    const nextTier = OFFICE_TIERS.find((o) => o.level === stateRef.current.officeLevel + 1);
    if (!nextTier) return false;
    if (stateRef.current.cashTry < nextTier.costTry) {
      pushToast('Yetersiz Kasa', `${nextTier.name} için ${formatMoney(nextTier.costTry, stateRef.current.currency, stateRef.current.usdTryRate, true)} gerekiyor.`, 'error');
      return false;
    }

    setState((prev) => ({
      ...prev,
      cashTry: prev.cashTry - nextTier.costTry,
      officeLevel: nextTier.level,
      creditScore: Math.min(1000, prev.creditScore + 45),
      xp: prev.xp + 300 * nextTier.level,
    }));

    playFeedbackTone('win', stateRef.current.soundEnabled);
    pushToast(
      `Ofis Yükseltildi: ${nextTier.name}`,
      `Komisyon indirimi %${nextTier.feeDiscountPct} · Pasif gelir +%${nextTier.passiveBoostPct}`,
      'gold'
    );
    return true;
  }, [pushToast]);

  const buyOrUpgradeCompany = useCallback(
    (companyId: string) => {
      const comp = COMPANY_ASSETS.find((c) => c.id === companyId);
      if (!comp) return false;
      const curLvl = stateRef.current.ownedCompanies[companyId] ?? 0;
      if (curLvl >= comp.maxLevel) return false;
      const cost = getCompanyUpgradeCost(comp.baseCostTry, curLvl);
      if (stateRef.current.cashTry < cost) {
        pushToast('Yetersiz Kasa', `${comp.name} yatırımı için daha fazla sermaye gerekiyor.`, 'error');
        return false;
      }

      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry - cost,
        xp: prev.xp + 120,
        ownedCompanies: {
          ...prev.ownedCompanies,
          [companyId]: curLvl + 1,
        },
      }));

      playFeedbackTone('win', stateRef.current.soundEnabled);
      pushToast(
        curLvl === 0 ? `Şirket Kuruldu: ${comp.name}` : `${comp.name} Seviye ${curLvl + 1}`,
        `Günlük pasif gelir +${formatMoney(comp.dailyIncomeTry, stateRef.current.currency, stateRef.current.usdTryRate, true)} arttı.`,
        'gold'
      );
      return true;
    },
    [pushToast]
  );

  const buyLuxuryItem = useCallback(
    (itemId: string) => {
      const item = LUXURY_ITEMS.find((l) => l.id === itemId);
      if (!item) return false;
      if (stateRef.current.cashTry < item.costTry) {
        pushToast('Yetersiz Kasa', `${item.brand} ${item.name} için bakiyeniz yetersiz.`, 'error');
        return false;
      }

      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry - item.costTry,
        xp: prev.xp + 180,
        ownedLuxury: {
          ...prev.ownedLuxury,
          [itemId]: (prev.ownedLuxury[itemId] ?? 0) + 1,
        },
      }));

      playFeedbackTone('win', stateRef.current.soundEnabled);
      pushToast(`Koleksiyona Eklendi`, `${item.brand} ${item.name} satın alındı (+${item.prestige} Prestij).`, 'gold');
      return true;
    },
    [pushToast]
  );

  const sellLuxuryItem = useCallback(
    (itemId: string) => {
      const item = LUXURY_ITEMS.find((l) => l.id === itemId);
      const count = stateRef.current.ownedLuxury[itemId] ?? 0;
      if (!item || count <= 0) return false;
      const refund = Math.round(item.costTry * item.resaleRatio);

      setState((prev) => {
        const nextLux = { ...prev.ownedLuxury };
        if (count <= 1) delete nextLux[itemId];
        else nextLux[itemId] = count - 1;
        return {
          ...prev,
          cashTry: prev.cashTry + refund,
          ownedLuxury: nextLux,
        };
      });

      playFeedbackTone('sell', stateRef.current.soundEnabled);
      pushToast(
        `${item.name} Satıldı`,
        `${formatMoney(refund, stateRef.current.currency, stateRef.current.usdTryRate, true)} kasanıza aktarıldı.`,
        'info'
      );
      return true;
    },
    [pushToast]
  );

  // --- Academy, Glossary, Calculator, Community & Gamification ---
  const completeAcademyModule = useCallback(
    (moduleId: string, rewardTry: number, rewardXp: number) => {
      if (stateRef.current.completedModules.includes(moduleId)) {
        pushToast('Modül Zaten Tamamlandı', 'Bilgini tazeledin!', 'info');
        return;
      }
      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry + rewardTry,
        xp: prev.xp + rewardXp,
        completedModules: [...prev.completedModules, moduleId],
      }));
      playFeedbackTone('win', stateRef.current.soundEnabled);
      pushToast(
        'Eğitim Modülü Tamamlandı!',
        `+${formatMoney(rewardTry, stateRef.current.currency, stateRef.current.usdTryRate, true)} ve +${rewardXp} XP kazandın.`,
        'gold'
      );
    },
    [pushToast]
  );

  const markGlossaryViewed = useCallback((termId: string) => {
    setState((prev) => {
      if (prev.viewedGlossaryIds.includes(termId)) return prev;
      return {
        ...prev,
        xp: prev.xp + 5,
        viewedGlossaryIds: [...prev.viewedGlossaryIds, termId],
      };
    });
  }, []);

  const recordCalculatorUse = useCallback(() => {
    setState((prev) => ({
      ...prev,
      calculatorRuns: prev.calculatorRuns + 1,
      xp: prev.xp + (prev.calculatorRuns < 10 ? 15 : 2),
    }));
  }, []);

  const addForumPost = useCallback(
    (payload: {
      title: string;
      content: string;
      category: ForumPost['category'];
      attachedTrade?: ForumPost['attachedTrade'];
    }) => {
      const lvl = calculateLevelFromXp(stateRef.current.xp);
      const post: ForumPost = {
        id: `post_${Date.now()}`,
        author: stateRef.current.playerName,
        rankTitle: lvl.title,
        level: lvl.level,
        category: payload.category,
        title: payload.title,
        content: payload.content,
        attachedTrade: payload.attachedTrade,
        likes: 1,
        likedByMe: true,
        createdAt: Date.now(),
        comments: [],
      };
      setState((prev) => ({
        ...prev,
        xp: prev.xp + 50,
        forumPosts: [post, ...prev.forumPosts],
      }));
      playFeedbackTone('win', stateRef.current.soundEnabled);
      pushToast('Analizin Toplulukta Yayınlandı', '+50 XP kazandın.', 'success');
    },
    [pushToast]
  );

  const toggleLikePost = useCallback((postId: string) => {
    setState((prev) => ({
      ...prev,
      forumPosts: prev.forumPosts.map((p) => {
        if (p.id !== postId) return p;
        const nextLiked = !p.likedByMe;
        return {
          ...p,
          likedByMe: nextLiked,
          likes: p.likes + (nextLiked ? 1 : -1),
        };
      }),
    }));
  }, []);

  const addForumComment = useCallback((postId: string, text: string) => {
    if (!text.trim()) return;
    const lvl = calculateLevelFromXp(stateRef.current.xp);
    setState((prev) => ({
      ...prev,
      xp: prev.xp + 15,
      forumPosts: prev.forumPosts.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: `c_${Date.now()}`,
                  author: prev.playerName,
                  rankTitle: lvl.title,
                  text: text.trim(),
                  createdAt: Date.now(),
                },
              ],
            }
          : p
      ),
    }));
  }, []);

  // Compute badge metric progress
  const badgeMetrics = useMemo(() => {
    const winningTrades = state.trades.filter((t) => t.realizedPnlTry > 0).length;
    const totalProfitTry = state.trades.reduce(
      (acc, t) => acc + (t.realizedPnlTry > 0 ? t.realizedPnlTry : 0),
      0
    );
    const companiesOwned = Object.values(state.ownedCompanies).filter((l) => l > 0).length;
    const luxuryOwned = Object.values(state.ownedLuxury).reduce((a, b) => a + b, 0);
    const myPosts = state.forumPosts.filter((p) => p.author === state.playerName).length;
    const liquidationsSurvived = state.trades.filter((t) => t.type === 'LIQUIDATION').length;

    return {
      totalTrades: state.trades.length,
      winningTrades,
      maxLeverageUsed: state.maxLeverageUsed,
      netWorthTry,
      completedLessons: state.completedModules.length,
      glossaryViewed: state.viewedGlossaryIds.length,
      companiesOwned,
      luxuryOwned,
      employeesHired: state.employees.length,
      officeLevel: state.officeLevel,
      forumPosts: myPosts,
      liquidationsSurvived,
      totalProfitTry,
      calculatorUsed: state.calculatorRuns,
    };
  }, [state, netWorthTry]);

  const claimableBadgesCount = useMemo(() => {
    return BADGE_DEFINITIONS.filter((b) => {
      if (state.claimedBadges.includes(b.id)) return false;
      return badgeMetrics[b.metricKey] >= b.targetValue;
    }).length;
  }, [badgeMetrics, state.claimedBadges]);

  const claimBadge = useCallback(
    (badge: BadgeDefinition) => {
      if (stateRef.current.claimedBadges.includes(badge.id)) return;
      if (badgeMetrics[badge.metricKey] < badge.targetValue) return;

      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry + badge.rewardTry,
        xp: prev.xp + badge.rewardXp,
        claimedBadges: [...prev.claimedBadges, badge.id],
      }));
      playFeedbackTone('win', stateRef.current.soundEnabled);
      pushToast(
        `Rozet Ödülü Alındı: ${badge.title}`,
        `+${formatMoney(badge.rewardTry, stateRef.current.currency, stateRef.current.usdTryRate, true)} · +${badge.rewardXp} XP`,
        'gold'
      );
    },
    [badgeMetrics, pushToast]
  );

  const spinDailyWheel = useCallback(
    (prizeTry: number, prizeXp: number, label: string) => {
      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry + prizeTry,
        xp: prev.xp + prizeXp,
        lastWheelSpinAt: Date.now(),
      }));
      playFeedbackTone('win', stateRef.current.soundEnabled);
      pushToast(`Şans Çarkı Ödülü: ${label}`, `Kasanıza anında aktarıldı!`, 'gold');
    },
    [pushToast]
  );

  const claimFreeGrant = useCallback(() => {
    const grant = Math.max(currentOffice.dailyBonusTry, Math.round(netWorthTry * 0.03));
    setState((prev) => ({
      ...prev,
      cashTry: prev.cashTry + grant,
      xp: prev.xp + 25,
    }));
    playFeedbackTone('win', stateRef.current.soundEnabled);
    pushToast(
      'Sermaye Takviyesi Alındı',
      `+${formatMoney(grant, stateRef.current.currency, stateRef.current.usdTryRate, true)} demo kasanıza eklendi.`,
      'gold'
    );
  }, [currentOffice.dailyBonusTry, netWorthTry, pushToast]);

  const toggleCurrency = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currency: prev.currency === 'TRY' ? 'USD' : 'TRY',
    }));
  }, []);

  const toggleSound = useCallback(() => {
    setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const toggleNotifications = useCallback(() => {
    setState((prev) => ({ ...prev, notificationsEnabled: !prev.notificationsEnabled }));
  }, []);

  const setDataFeedMode = useCallback((mode: 'binance' | 'simulation') => {
    setState((prev) => ({ ...prev, dataFeedMode: mode }));
  }, []);

  const updatePlayerName = useCallback((name: string) => {
    if (!name.trim()) return;
    setState((prev) => ({ ...prev, playerName: name.trim().slice(0, 28) }));
  }, []);

  // --- Holding Operations: Salaried Employees, Mining, Consulting, Assistant Mail & Copy Trade ---
  const hireEmployee = useCallback(
    (candidateId: string) => {
      const cand = EMPLOYEE_CANDIDATES.find((c) => c.id === candidateId);
      if (!cand) return false;
      if (stateRef.current.employees.some((e) => e.candidateId === candidateId)) {
        pushToast('Zaten Ekibinizde', `${cand.name} holdinginizde aktif olarak çalışıyor.`, 'info');
        return false;
      }
      if (stateRef.current.cashTry < cand.hireCostTry) {
        pushToast('Yetersiz Kasa', 'İşe alım ve masa kurulum ücreti için kasanız yeterli değil.', 'error');
        return false;
      }
      const newEmp: HiredEmployee = {
        id: `emp_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        candidateId: cand.id,
        name: cand.name,
        role: cand.role,
        specialty: cand.specialty,
        dailySalaryTry: cand.dailySalaryTry,
        winRate: cand.baseWinRate,
        morale: 80,
        avatarColor: cand.avatarColor,
        allocatedCapitalTry: Math.max(150_000, cand.hireCostTry * 2),
        totalPnlTry: 0,
        lastTradePnlTry: 0,
        lastTradeSummary: 'Piyasa taraması başlatıldı',
        tradesExecuted: 0,
        winningTrades: 0,
        pendingBonusTry: 0,
        bonusesPaidTry: 0,
        hiredAt: Date.now(),
      };
      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry - cand.hireCostTry,
        xp: prev.xp + 120,
        employees: [...prev.employees, newEmp],
      }));
      playFeedbackTone('win', stateRef.current.soundEnabled);
      pushToast(
        `${cand.name} İşe Alındı!`,
        `Otomatik işlem masası kuruldu · Günlük maaş ${formatMoney(cand.dailySalaryTry, stateRef.current.currency, stateRef.current.usdTryRate, true)}`,
        'success'
      );
      return true;
    },
    [pushToast]
  );

  const payEmployeeBonus = useCallback(
    (empId: string) => {
      const emp = stateRef.current.employees.find((e) => e.id === empId);
      if (!emp || emp.pendingBonusTry <= 0) {
        pushToast('Prim Hakkı Yok', 'Sadece kâr getiren çalışanlara performans primi ödenebilir.', 'info');
        return false;
      }
      if (stateRef.current.cashTry < emp.pendingBonusTry) {
        pushToast('Yetersiz Kasa', 'Prim ödemesi için nakit kasanız yeterli değil.', 'error');
        return false;
      }
      const bonus = emp.pendingBonusTry;
      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry - bonus,
        xp: prev.xp + 45,
        employees: prev.employees.map((e) =>
          e.id !== empId
            ? e
            : {
                ...e,
                pendingBonusTry: 0,
                bonusesPaidTry: e.bonusesPaidTry + bonus,
                morale: Math.min(100, e.morale + 14),
                winRate: Math.min(86, e.winRate + 2),
              }
        ),
      }));
      playFeedbackTone('profit', stateRef.current.soundEnabled);
      pushToast(
        `Prim Ödendi: ${emp.name}`,
        `${formatMoney(bonus, stateRef.current.currency, stateRef.current.usdTryRate, true)} prim verildi · Başarı oranı ve motivasyon arttı!`,
        'gold'
      );
      return true;
    },
    [pushToast]
  );

  const fireEmployee = useCallback(
    (empId: string) => {
      const emp = stateRef.current.employees.find((e) => e.id === empId);
      if (!emp) return;
      setState((prev) => ({
        ...prev,
        employees: prev.employees.filter((e) => e.id !== empId),
        consultingContracts: prev.consultingContracts.map((c) =>
          c.assignedEmployeeId === empId ? { ...c, assignedEmployeeId: null } : c
        ),
      }));
      playFeedbackTone('sell', stateRef.current.soundEnabled);
      pushToast(`${emp.name} ile Yollar Ayrıldı`, 'Günlük maaş giderinden çıkarıldı.', 'info');
    },
    [pushToast]
  );

  const adjustEmployeeCapital = useCallback((empId: string, deltaTry: number) => {
    setState((prev) => ({
      ...prev,
      employees: prev.employees.map((e) =>
        e.id !== empId
          ? e
          : {
              ...e,
              allocatedCapitalTry: Math.max(100_000, Math.min(10_000_000, e.allocatedCapitalTry + deltaTry)),
            }
      ),
    }));
  }, []);

  const buyMiningRig = useCallback(
    (rigId: string) => {
      const rig = MINING_RIGS.find((r) => r.id === rigId);
      if (!rig) return false;
      if (stateRef.current.cashTry < rig.costTry) {
        pushToast('Yetersiz Kasa', `${rig.name} satın almak için nakit kasanız yeterli değil.`, 'error');
        return false;
      }
      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry - rig.costTry,
        xp: prev.xp + 90,
        ownedMiningRigs: {
          ...prev.ownedMiningRigs,
          [rigId]: (prev.ownedMiningRigs[rigId] ?? 0) + 1,
        },
      }));
      playFeedbackTone('profit', stateRef.current.soundEnabled);
      pushToast(
        `${rig.name} Devreye Alındı!`,
        `+${rig.hashrateTh} TH/s güç · Net +${formatMoney(
          rig.dailyGrossTry - rig.dailyPowerCostTry,
          stateRef.current.currency,
          stateRef.current.usdTryRate,
          true
        )}/gün`,
        'success'
      );
      return true;
    },
    [pushToast]
  );

  const acceptConsultingOffer = useCallback(
    (contractId: string, employeeId: string) => {
      const emp = stateRef.current.employees.find((e) => e.id === employeeId);
      if (!emp) {
        pushToast('Önce Trader İşe Alın', 'Müşteri portföyünü yönetmesi için en az 1 maaşlı çalışan seçmelisiniz.', 'error');
        return false;
      }
      const contract = stateRef.current.consultingContracts.find((c) => c.id === contractId);
      if (!contract || contract.status !== 'offer') return false;
      setState((prev) => ({
        ...prev,
        xp: prev.xp + 110,
        consultingContracts: prev.consultingContracts.map((c) =>
          c.id !== contractId
            ? c
            : { ...c, status: 'active', assignedEmployeeId: employeeId }
        ),
      }));
      playFeedbackTone('win', stateRef.current.soundEnabled);
      pushToast(
        `Danışmanlık Sözleşmesi İmzalandı`,
        `${contract.clientName} portföyü ${emp.name} yönetimine atandı.`,
        'gold'
      );
      return true;
    },
    [pushToast]
  );

  const refreshConsultingOffers = useCallback(() => {
    const tpl = CONSULTING_TEMPLATES[Math.floor(Math.random() * CONSULTING_TEMPLATES.length)];
    const offer: ConsultingContract = {
      ...tpl,
      id: `cons_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      status: 'offer',
      assignedEmployeeId: null,
      daysRemaining: tpl.durationDays,
      accumulatedPnlTry: 0,
    };
    setState((prev) => ({
      ...prev,
      consultingContracts: [offer, ...prev.consultingContracts].slice(0, 12),
    }));
    playFeedbackTone('click', stateRef.current.soundEnabled);
    pushToast('Yeni Müşteri Teklifi Geldi', `${tpl.clientName} (${formatMoney(tpl.aumTry, stateRef.current.currency, stateRef.current.usdTryRate, true)} fon)`, 'info');
  }, [pushToast]);

  const requestBalanceSheetEmail = useCallback(() => {
    const cur = stateRef.current;
    const totalSalaries = cur.employees.reduce((s, e) => s + e.dailySalaryTry, 0);
    const totalEmpPnl = cur.employees.reduce((s, e) => s + e.totalPnlTry, 0);
    const mail: InboxEmail = {
      id: `mail_req_${Date.now()}`,
      senderName: 'Selin Kaya',
      senderRole: 'Kıdemli Yönetici Asistanı',
      subject: `Anlık Holding Bilanço Özeti · Gün ${cur.day}`,
      category: 'balance',
      body: `Sayın ${cur.playerName}, talebiniz üzerine anlık bilanço ve varlık dağılımı tablosunu hazırladım. Aktif ${cur.employees.length} çalışanınız, ${Object.values(cur.ownedMiningRigs).reduce((a, b) => a + b, 0)} adet mining üniteniz ve ${cur.activeCopyTrades.length} aktif Copy Trade hesabınız izlenmektedir.`,
      metrics: [
        {
          label: 'Toplam Net Servet',
          value: formatMoney(netWorthTry, cur.currency, cur.usdTryRate, true),
          positive: true,
        },
        {
          label: 'Likit Nakit Kasa',
          value: formatMoney(cur.cashTry, cur.currency, cur.usdTryRate, true),
          positive: true,
        },
        {
          label: 'Spot + Vadeli Portföy',
          value: formatMoney(
            spotPortfolioValueTry + leveragedMetrics.totalMargin + leveragedMetrics.totalUnrealizedPnl,
            cur.currency,
            cur.usdTryRate,
            true
          ),
          positive: leveragedMetrics.totalUnrealizedPnl >= 0,
        },
        {
          label: 'Günlük Pasif + Mining',
          value: `+${formatMoney(dailyPassiveIncomeTry, cur.currency, cur.usdTryRate, true)}`,
          positive: true,
        },
        {
          label: 'Kümülatif Çalışan K/Z',
          value: `${totalEmpPnl >= 0 ? '+' : ''}${formatMoney(totalEmpPnl, cur.currency, cur.usdTryRate, true)}`,
          positive: totalEmpPnl >= 0,
        },
        {
          label: 'Günlük Maaş Yükü',
          value: `-${formatMoney(totalSalaries, cur.currency, cur.usdTryRate, true)}`,
          positive: false,
        },
      ],
      timestamp: Date.now(),
      read: false,
    };
    setState((prev) => ({
      ...prev,
      inboxEmails: [mail, ...prev.inboxEmails].slice(0, 30),
    }));
    playFeedbackTone('profit', cur.soundEnabled);
  }, [
    dailyPassiveIncomeTry,
    leveragedMetrics.totalMargin,
    leveragedMetrics.totalUnrealizedPnl,
    netWorthTry,
    spotPortfolioValueTry,
  ]);

  const markEmailRead = useCallback((emailId: string) => {
    setState((prev) => ({
      ...prev,
      inboxEmails: prev.inboxEmails.map((m) => (m.id === emailId ? { ...m, read: true } : m)),
    }));
  }, []);

  const markAllEmailsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      inboxEmails: prev.inboxEmails.map((m) => (m.read ? m : { ...m, read: true })),
    }));
    dismissExecutiveBanner();
  }, [dismissExecutiveBanner]);

  const sendExecutiveQuickReply = useCallback(
    (topic: 'cashflow' | 'credit' | 'staff' | 'approve') => {
      const cur = stateRef.current;
      let subject = '';
      let body = '';
      let category: InboxEmail['category'] = 'balance';
      let metrics: InboxEmail['metrics'] = [];

      if (topic === 'cashflow') {
        subject = `Nakit Akışı & Günlük Gelir Dökümü · Gün ${cur.day}`;
        body = `Efendim, ${cur.holdingName} için günlük gelir-gider dengeniz aşağıdadır. Pasif gelir kaynaklarınız ve kasa likiditeniz anlık olarak güncellenmiştir.`;
        metrics = [
          {
            label: 'Günlük Net Nakit Akışı',
            value: `${earningsBreakdown.dailyNetCashflowTry >= 0 ? '+' : ''}${formatMoney(
              earningsBreakdown.dailyNetCashflowTry,
              cur.currency,
              cur.usdTryRate,
              true
            )}`,
            positive: earningsBreakdown.dailyNetCashflowTry >= 0,
          },
          {
            label: 'Günlük Toplam Gelir',
            value: `+${formatMoney(
              earningsBreakdown.dailyTotalRevenueTry,
              cur.currency,
              cur.usdTryRate,
              true
            )}`,
            positive: true,
          },
          {
            label: 'Günlük Toplam Gider',
            value: `-${formatMoney(
              earningsBreakdown.dailyTotalExpenseTry,
              cur.currency,
              cur.usdTryRate,
              true
            )}`,
            positive: false,
          },
          {
            label: 'Likit Kasa',
            value: formatMoney(cur.cashTry, cur.currency, cur.usdTryRate, true),
            positive: true,
          },
        ];
      } else if (topic === 'credit') {
        category = 'balance';
        subject = `Banka Kredi Limiti & Hazine Durumu`;
        body = `Kredi notunuz ${cur.creditScore}/999 seviyesinde. Mevcut kredi limitiniz ve hazine kasası bakiyenizle yeni yatırımlar için hazır durumdasınız.`;
        metrics = [
          { label: 'Kredi Notu', value: `${cur.creditScore} / 999`, positive: cur.creditScore >= 700 },
          {
            label: 'Maksimum Kredi Limiti',
            value: formatMoney(bankingMetrics.maxLoanLimitTry, cur.currency, cur.usdTryRate, true),
            positive: true,
          },
          {
            label: 'Aktif Borç Bakiyesi',
            value: formatMoney(bankingMetrics.totalLoanDebtTry, cur.currency, cur.usdTryRate, true),
            positive: bankingMetrics.totalLoanDebtTry === 0,
          },
          {
            label: 'Mevduat Kasası',
            value: formatMoney(bankingMetrics.totalVaultBalanceTry, cur.currency, cur.usdTryRate, true),
            positive: true,
          },
        ];
      } else if (topic === 'staff') {
        category = 'hr';
        const totalEmpPnl = cur.employees.reduce((s, e) => s + e.totalPnlTry, 0);
        const totalSalaries = cur.employees.reduce((s, e) => s + e.dailySalaryTry, 0);
        subject = `Ekip & Danışmanlık Performans Özeti`;
        body =
          cur.employees.length > 0
            ? `Bünyenizde ${cur.employees.length} profesyonel trader görev yapıyor. Kâr üreten çalışanların prim onaylarını Holding > İK panelinden gerçekleştirebilirsiniz.`
            : `Şu anda aktif maaşlı trader bulunmuyor. Holding > İK sekmesinden ekip kurarak otomatik işlem geliri başlatabilirsiniz.`;
        metrics = [
          { label: 'Aktif Çalışan', value: `${cur.employees.length} Kişi`, positive: cur.employees.length > 0 },
          {
            label: 'Toplam Ekip K/Z',
            value: `${totalEmpPnl >= 0 ? '+' : ''}${formatMoney(totalEmpPnl, cur.currency, cur.usdTryRate, true)}`,
            positive: totalEmpPnl >= 0,
          },
          {
            label: 'Günlük Maaş Gideri',
            value: `-${formatMoney(totalSalaries, cur.currency, cur.usdTryRate, true)}`,
            positive: false,
          },
          {
            label: 'Aktif Sözleşme',
            value: `${cur.consultingContracts.filter((c) => c.status === 'active').length} Adet`,
            positive: true,
          },
        ];
      } else {
        category = 'consulting';
        subject = `Talimatınız Kayda Alındı`;
        body = `Anlaşıldı Sayın ${cur.playerName}. Rapor onayınız yönetim kurulu arşivine işlendi. Bir sonraki önemli gelişmede size anında mesaj göndereceğim.`;
        metrics = [
          {
            label: 'Net Servet',
            value: formatMoney(netWorthTry, cur.currency, cur.usdTryRate, true),
            positive: true,
          },
          { label: 'Operasyon Günü', value: `Gün ${cur.day}`, positive: true },
        ];
      }

      const replyMail: InboxEmail = {
        id: `mail_reply_${Date.now()}`,
        senderName: 'Selin Kaya',
        senderRole: 'Kıdemli Yönetici Asistanı',
        subject,
        category,
        body,
        metrics,
        timestamp: Date.now(),
        read: false,
      };
      setState((prev) => ({
        ...prev,
        inboxEmails: [replyMail, ...prev.inboxEmails].slice(0, 30),
      }));
      playFeedbackTone('profit', cur.soundEnabled);
    },
    [bankingMetrics, earningsBreakdown, netWorthTry]
  );

  const deleteEmail = useCallback((emailId: string) => {
    setState((prev) => ({
      ...prev,
      inboxEmails: prev.inboxEmails.filter((m) => m.id !== emailId),
    }));
  }, []);

  const startCopyTrade = useCallback(
    (traderId: string, amountTry: number) => {
      const bot = COPY_TRADER_BOTS.find((b) => b.id === traderId);
      if (!bot || amountTry < 5_000) return false;
      if (stateRef.current.activeCopyTrades.some((c) => c.traderId === traderId)) {
        pushToast('Zaten Kopyalanıyor', `${bot.name} işlemlerini zaten aktif olarak kopyalıyorsunuz.`, 'info');
        return false;
      }
      if (stateRef.current.cashTry < amountTry) {
        pushToast('Yetersiz Kasa', 'Copy Trade bütçesi için nakit kasanız yeterli değil.', 'error');
        return false;
      }
      const entry: ActiveCopyTrade = {
        traderId: bot.id,
        traderName: bot.name,
        allocatedTry: amountTry,
        currentPnlTry: 0,
        tradesCopied: 0,
        startedAt: Date.now(),
      };
      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry - amountTry,
        xp: prev.xp + 60,
        activeCopyTrades: [...prev.activeCopyTrades, entry],
      }));
      playFeedbackTone('buy', stateRef.current.soundEnabled);
      pushToast(
        `Copy Trade Başlatıldı: ${bot.name}`,
        `${formatMoney(amountTry, stateRef.current.currency, stateRef.current.usdTryRate, true)} sermaye otomatik eşleştirildi.`,
        'success'
      );
      return true;
    },
    [pushToast]
  );

  const stopCopyTrade = useCallback(
    (traderId: string) => {
      const existing = stateRef.current.activeCopyTrades.find((c) => c.traderId === traderId);
      if (!existing) return;
      const payout = Math.max(0, existing.allocatedTry + existing.currentPnlTry);
      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry + payout,
        activeCopyTrades: prev.activeCopyTrades.filter((c) => c.traderId !== traderId),
      }));
      playFeedbackTone(existing.currentPnlTry >= 0 ? 'profit' : 'loss', stateRef.current.soundEnabled);
      pushToast(
        `Copy Trade Durduruldu: ${existing.traderName}`,
        `Kasaya aktarılan: ${formatMoney(payout, stateRef.current.currency, stateRef.current.usdTryRate, true)} (K/Z: ${
          existing.currentPnlTry >= 0 ? '+' : ''
        }${formatMoney(existing.currentPnlTry, stateRef.current.currency, stateRef.current.usdTryRate, true)})`,
        existing.currentPnlTry >= 0 ? 'success' : 'error'
      );
    },
    [pushToast]
  );

  const setSubscriptionTier = useCallback(
    (tier: SubscriptionTier) => {
      setState((prev) => {
        const isPaid = tier === 'pro' || tier === 'vip';
        const hasAdRemovalPack = prev.ownedStoreItems.includes('pack_remove_ads');
        return {
          ...prev,
          subscriptionTier: tier,
          appMode: isPaid ? 'pro' : 'lite',
          adsRemoved: isPaid || hasAdRemovalPack,
          xp: prev.xp + (tier === 'vip' ? 250 : tier === 'pro' ? 120 : 0),
        };
      });
      playFeedbackTone('win', stateRef.current.soundEnabled);
      const label =
        tier === 'vip'
          ? 'VIP Üyelik & Pro Mod Aktif'
          : tier === 'pro'
          ? 'BrokerAcademy PRO & Pro Mod Aktif'
          : 'Standart (Lite) Plana Geçildi';
      pushToast(
        label,
        tier === 'free'
          ? 'Lite moda geçildi. Pro Mod yalnızca ücretli üyeler içindir.'
          : 'Pro Mod ve reklamsız deneyim hesabınıza anında tanımlandı.',
        'gold'
      );
    },
    [pushToast]
  );

  const setAppMode = useCallback(
    (mode: 'lite' | 'pro'): boolean => {
      const tier = stateRef.current.subscriptionTier;
      const isPaid = tier === 'pro' || tier === 'vip';
      if (mode === 'pro' && !isPaid) {
        pushToast(
          'Pro Mod Ücretli Üyelere Özeldir',
          'Pro Modu açmak için BrokerAcademy PRO veya VIP üyeliğine geçin.',
          'info'
        );
        return false;
      }
      setState((prev) => ({
        ...prev,
        appMode: mode,
      }));
      playFeedbackTone('click', stateRef.current.soundEnabled);
      pushToast(
        mode === 'pro' ? 'PRO Mod Aktif' : 'Lite Mod Aktif',
        mode === 'pro'
          ? '125x Vadeli, Opsiyon, Quant ve tüm gelişmiş terminal araçları açık.'
          : 'Sadeleştirilmiş hızlı arayüze geçildi.',
        'info'
      );
      return true;
    },
    [pushToast]
  );

  const purchaseAdRemoval = useCallback(() => {
    setState((prev) => ({
      ...prev,
      adsRemoved: true,
      ownedStoreItems: prev.ownedStoreItems.includes('pack_remove_ads')
        ? prev.ownedStoreItems
        : [...prev.ownedStoreItems, 'pack_remove_ads'],
    }));
    playFeedbackTone('win', stateRef.current.soundEnabled);
    pushToast(
      'Reklamlar Kalıcı Olarak Kaldırıldı',
      'Ödemeniz onaylandı. Artık uygulamayı %100 reklamsız kullanabilirsiniz.',
      'gold'
    );
  }, [pushToast]);

  const claimRewardedAdBonus = useCallback(() => {
    setState((prev) => ({
      ...prev,
      cashTry: prev.cashTry + 50_000,
      xp: prev.xp + 50,
    }));
    playFeedbackTone('profit', stateRef.current.soundEnabled);
    pushToast(
      '+50.000 ₺ Sponsor Ödülü Eklendi',
      'Ödüllü reklamı tamamladınız (+50 XP).',
      'success'
    );
  }, [pushToast]);

  const purchaseStorePack = useCallback(
    (pack: {
      id: string;
      title: string;
      bonusCashTry?: number;
      bonusXp?: number;
      repeatable?: boolean;
    }) => {
      if (!pack.repeatable && stateRef.current.ownedStoreItems.includes(pack.id)) {
        pushToast('Paket Zaten Aktif', 'Bu kalıcı ayrıcalık hesabınızda zaten açık.', 'info');
        return;
      }
      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry + (pack.bonusCashTry ?? 0),
        xp: prev.xp + (pack.bonusXp ?? 0),
        ownedStoreItems: prev.ownedStoreItems.includes(pack.id)
          ? prev.ownedStoreItems
          : [...prev.ownedStoreItems, pack.id],
      }));
      playFeedbackTone('win', stateRef.current.soundEnabled);
      pushToast(
        `${pack.title} Tanımlandı`,
        'Demo mağaza aktivasyonu başarıyla tamamlandı.',
        'gold'
      );
    },
    [pushToast]
  );

  const claimDailyCheckIn = useCallback(() => {
    const now = Date.now();
    const cooldownMs = 60_000 * 60 * 12; // 12h cycle for smooth replayability
    if (now - stateRef.current.lastDailyCheckIn < cooldownMs) {
      pushToast('Günlük Ödül Zaten Alındı', 'Bir sonraki seri ödülü için 12 saat sonra tekrar uğra.', 'info');
      return;
    }
    const nextStreak = stateRef.current.dailyStreak + 1;
    const xpMult =
      stateRef.current.subscriptionTier === 'vip'
        ? 3
        : stateRef.current.subscriptionTier === 'pro' ||
          stateRef.current.ownedStoreItems.includes('pack_2x_xp')
        ? 2
        : 1;
    const rewardTry = 35_000 + Math.min(nextStreak, 14) * 15_000;
    const rewardXp = 120 * xpMult;

    setState((prev) => ({
      ...prev,
      dailyStreak: nextStreak,
      lastDailyCheckIn: now,
      cashTry: prev.cashTry + rewardTry,
      xp: prev.xp + rewardXp,
    }));
    playFeedbackTone('win', stateRef.current.soundEnabled);
    pushToast(
      `Günlük Giriş Serisi: ${nextStreak}. Gün!`,
      `+${formatMoney(rewardTry, stateRef.current.currency, stateRef.current.usdTryRate, true)} · +${rewardXp} XP`,
      'gold'
    );
  }, [pushToast]);

  const claimDailyMission = useCallback(
    (missionId: string, title: string, rewardTry: number, rewardXp: number) => {
      if (stateRef.current.claimedMissionIds.includes(missionId)) return;
      const xpMult =
        stateRef.current.subscriptionTier === 'vip'
          ? 3
          : stateRef.current.subscriptionTier === 'pro' ||
            stateRef.current.ownedStoreItems.includes('pack_2x_xp')
          ? 2
          : 1;
      const finalXp = rewardXp * xpMult;
      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry + rewardTry,
        xp: prev.xp + finalXp,
        claimedMissionIds: [...prev.claimedMissionIds, missionId],
      }));
      playFeedbackTone('win', stateRef.current.soundEnabled);
      pushToast(
        `Görev Tamamlandı: ${title}`,
        `+${formatMoney(rewardTry, stateRef.current.currency, stateRef.current.usdTryRate, true)} · +${finalXp} XP`,
        'gold'
      );
    },
    [pushToast]
  );

  const recordChartDrillResult = useCallback(
    (correct: boolean) => {
      const xpMult =
        stateRef.current.subscriptionTier === 'vip'
          ? 3
          : stateRef.current.subscriptionTier === 'pro' ||
            stateRef.current.ownedStoreItems.includes('pack_2x_xp')
          ? 2
          : 1;
      const xpGain = (correct ? 65 : 15) * xpMult;
      const cashGain = correct ? 25_000 : 0;
      setState((prev) => ({
        ...prev,
        chartDrillsCompleted: prev.chartDrillsCompleted + 1,
        chartDrillsCorrect: prev.chartDrillsCorrect + (correct ? 1 : 0),
        xp: prev.xp + xpGain,
        cashTry: prev.cashTry + cashGain,
      }));
      playFeedbackTone(correct ? 'win' : 'alert', stateRef.current.soundEnabled);
    },
    []
  );

  const resetProgress = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
    localStorage.removeItem(STORAGE_KEY);
    pushToast('Simülasyon Sıfırlandı', 'Yeni başlangıç sermayesi ile temiz bir sayfa açıldı.', 'info');
  }, [pushToast]);

  const exportBackupJson = useCallback(() => {
    try {
      const payload = JSON.stringify(stateRef.current, null, 2);
      const blob = new Blob([payload], { type: 'application/json;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `broker-academy-yedek-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      pushToast('Hesap Yedeklendi', 'Simülasyon ilerlemen JSON dosyası olarak indirildi.', 'success');
    } catch {
      pushToast('Yedekleme Hatası', 'Yedek dosyası oluşturulamadı.', 'error');
    }
  }, [pushToast]);

  const importBackupJson = useCallback(
    (jsonText: string) => {
      try {
        const parsed = JSON.parse(jsonText) as Partial<PlayerState>;
        if (!parsed || typeof parsed.cashTry !== 'number' || typeof parsed.playerName !== 'string') {
          pushToast('Geçersiz Yedek Dosyası', 'Lütfen geçerli bir Broker Academy yedek dosyası seç.', 'error');
          return false;
        }
        const merged: PlayerState = {
          ...createInitialState(),
          ...parsed,
          holdings: parsed.holdings ?? {},
          positions: Array.isArray(parsed.positions) ? parsed.positions : [],
          pendingOrders: Array.isArray(parsed.pendingOrders) ? parsed.pendingOrders : [],
          priceAlerts: Array.isArray(parsed.priceAlerts) ? parsed.priceAlerts : [],
          trades: Array.isArray(parsed.trades) ? parsed.trades : [],
          employees: Array.isArray(parsed.employees) ? parsed.employees : [],
          ownedMiningRigs: parsed.ownedMiningRigs ?? {},
          consultingContracts: Array.isArray(parsed.consultingContracts) ? parsed.consultingContracts : [],
          inboxEmails: Array.isArray(parsed.inboxEmails) ? parsed.inboxEmails : [],
          activeCopyTrades: Array.isArray(parsed.activeCopyTrades) ? parsed.activeCopyTrades : [],
          vaultDeposits: Array.isArray(parsed.vaultDeposits) ? parsed.vaultDeposits : [],
          activeLoans: Array.isArray(parsed.activeLoans) ? parsed.activeLoans : [],
          journalEntries: Array.isArray(parsed.journalEntries) ? parsed.journalEntries : [],
          ownedProjects: Array.isArray(parsed.ownedProjects) ? parsed.ownedProjects : [],
          claimedPassLevels: Array.isArray(parsed.claimedPassLevels) ? parsed.claimedPassLevels : [],
          arenaWins: typeof parsed.arenaWins === 'number' ? parsed.arenaWins : 0,
          arenaLosses: typeof parsed.arenaLosses === 'number' ? parsed.arenaLosses : 0,
          arenaStreak: typeof parsed.arenaStreak === 'number' ? parsed.arenaStreak : 0,
          resolvedEventIds: Array.isArray(parsed.resolvedEventIds) ? parsed.resolvedEventIds : [],
        };
        setState(merged);
        playFeedbackTone('win', merged.soundEnabled);
        pushToast('Yedek Yüklendi', `${merged.playerName} profili başarıyla geri yüklendi.`, 'gold');
        return true;
      } catch {
        pushToast('Okuma Hatası', 'JSON yedek dosyası okunamadı.', 'error');
        return false;
      }
    },
    [pushToast]
  );

  // --- Banking Vaults, Institutional Credit & Trading Journal Actions ---
  const depositToVault = useCallback(
    (vaultId: string, name: string, aprPct: number, amountTry: number) => {
      if (amountTry < 1000) {
        pushToast('Minimum Tutar', 'Kasa yatırımı en az 1.000 ₺ olmalıdır.', 'error');
        return false;
      }
      if (stateRef.current.cashTry < amountTry) {
        pushToast('Yetersiz Kasa', 'Vadeli kasa için yeterli likit nakit yok.', 'error');
        return false;
      }
      const dep: VaultDeposit = {
        id: `vlt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        vaultId,
        name,
        aprPct,
        principalTry: amountTry,
        accruedYieldTry: 0,
        depositedAt: Date.now(),
      };
      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry - amountTry,
        xp: prev.xp + 25,
        vaultDeposits: [dep, ...prev.vaultDeposits],
      }));
      playFeedbackTone('buy', stateRef.current.soundEnabled);
      pushToast(
        `Kasa Yatırımı Açıldı: ${name}`,
        `${formatMoney(amountTry, stateRef.current.currency, stateRef.current.usdTryRate, true)} yıllık %${aprPct} bileşik getiriyle çalışmaya başladı.`,
        'success'
      );
      return true;
    },
    [pushToast]
  );

  const withdrawFromVault = useCallback(
    (depositId: string) => {
      const target = stateRef.current.vaultDeposits.find((v) => v.id === depositId);
      if (!target) return false;
      const totalReturn = target.principalTry + target.accruedYieldTry;
      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry + totalReturn,
        vaultDeposits: prev.vaultDeposits.filter((v) => v.id !== depositId),
      }));
      playFeedbackTone('profit', stateRef.current.soundEnabled);
      pushToast(
        'Kasa Bozumu Tamamlandı',
        `Anapara + biriken getiri (${formatMoney(
          totalReturn,
          stateRef.current.currency,
          stateRef.current.usdTryRate,
          true
        )}) nakit kasana aktarıldı.`,
        'gold'
      );
      return true;
    },
    [pushToast]
  );

  const takeInstitutionalLoan = useCallback(
    (amountTry: number, options?: Partial<LoanRequestOptions>) => {
      const avail = Math.max(0, bankingMetrics.maxLoanLimitTry - bankingMetrics.totalLoanDebtTry);
      const minScore = options?.minCreditScore ?? 550;
      if (stateRef.current.creditScore < minScore) {
        pushToast(
          'Kredi Notu Yetersiz',
          `Bu banka paketi için en az ${minScore} kredi notu gerekiyor (Mevcut: ${stateRef.current.creditScore}).`,
          'error'
        );
        return false;
      }
      if (amountTry < 10_000 || amountTry > avail) {
        pushToast('Kredi Limiti Aşıldı', 'Talep edilen tutar kullanılabilir kredi limitin dışında.', 'error');
        return false;
      }

      const discountFactor = 1 - bankingMetrics.treasuryRateDiscountPct / 100;
      const baseRate = options?.dailyInterestRatePct ?? 0.15;
      const effectiveRate = Number(Math.max(0.05, baseRate * discountFactor).toFixed(3));
      const termDays = Math.max(5, Math.min(180, options?.termDays ?? 30));
      const feePct = (options?.originationFeePct ?? 0.5) * discountFactor;
      const originationFeeTry = Math.round(amountTry * (feePct / 100));
      const netDisbursedTry = Math.max(0, amountTry - originationFeeTry);

      // Standard amortization daily payment approximation
      const r = effectiveRate / 100;
      const dailyInstallmentTry =
        r > 0
          ? Math.round((amountTry * r * Math.pow(1 + r, termDays)) / (Math.pow(1 + r, termDays) - 1))
          : Math.round(amountTry / termDays);

      const bankName = options?.bankName ?? 'Anadolu Ticaret Bankası';
      const loanType = options?.loanType ?? 'Kurumsal İşletme Sermayesi Kredisi';

      const loan: ActiveLoan = {
        id: `ln_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        bankId: options?.bankId ?? 'anadolu_ticaret',
        bankName,
        loanType,
        principalTry: amountTry,
        remainingTry: amountTry,
        dailyInterestRatePct: effectiveRate,
        termDays,
        daysRemaining: termDays,
        dailyInstallmentTry,
        paidTry: 0,
        originationFeeTry,
        autoPayEnabled: options?.autoPayEnabled ?? true,
        takenAt: Date.now(),
      };

      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry + netDisbursedTry,
        activeLoans: [loan, ...prev.activeLoans],
      }));
      playFeedbackTone('buy', stateRef.current.soundEnabled);
      pushToast(
        `${bankName} — Kredi Onaylandı`,
        `Net ${formatMoney(netDisbursedTry, stateRef.current.currency, stateRef.current.usdTryRate, true)} kasana aktarıldı (${termDays} gün vade · %${effectiveRate.toFixed(2)}/gün).`,
        'gold'
      );
      return true;
    },
    [
      bankingMetrics.maxLoanLimitTry,
      bankingMetrics.totalLoanDebtTry,
      bankingMetrics.treasuryRateDiscountPct,
      pushToast,
    ]
  );

  const repayLoan = useCallback(
    (loanId: string, amountTry: number) => {
      const target = stateRef.current.activeLoans.find((l) => l.id === loanId);
      if (!target) return false;
      const pay = Math.min(amountTry, target.remainingTry, stateRef.current.cashTry);
      if (pay <= 0) {
        pushToast('Yetersiz Kasa', 'Kredi ödemesi için yeterli nakit yok.', 'error');
        return false;
      }
      const isFull = target.remainingTry - pay <= 10;
      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry - pay,
        creditScore: Math.min(999, prev.creditScore + (isFull ? 18 : 6)),
        xp: prev.xp + (isFull ? 60 : 20),
        activeLoans: isFull
          ? prev.activeLoans.filter((l) => l.id !== loanId)
          : prev.activeLoans.map((l) =>
              l.id === loanId
                ? {
                    ...l,
                    remainingTry: l.remainingTry - pay,
                    paidTry: (l.paidTry ?? 0) + pay,
                  }
                : l
            ),
      }));
      playFeedbackTone('win', stateRef.current.soundEnabled);
      pushToast(
        isFull ? 'Kredi Tamamen Kapatıldı (+18 Kredi Notu)' : 'Kısmi Kredi Ödemesi Yapıldı',
        `${formatMoney(pay, stateRef.current.currency, stateRef.current.usdTryRate, true)} borç ödendi.`,
        'success'
      );
      return true;
    },
    [pushToast]
  );

  const payLoanInstallment = useCallback(
    (loanId: string) => {
      const target = stateRef.current.activeLoans.find((l) => l.id === loanId);
      if (!target) return false;
      const installment =
        target.dailyInstallmentTry ??
        Math.max(1000, Math.round(target.remainingTry / Math.max(1, target.daysRemaining ?? 30)));
      return repayLoan(loanId, Math.min(target.remainingTry, installment));
    },
    [repayLoan]
  );

  const toggleLoanAutoPay = useCallback((loanId: string) => {
    setState((prev) => ({
      ...prev,
      activeLoans: prev.activeLoans.map((l) =>
        l.id === loanId ? { ...l, autoPayEnabled: l.autoPayEnabled === false } : l
      ),
    }));
  }, []);

  const updateHoldingName = useCallback(
    (name: string) => {
      const clean = name.trim();
      if (!clean) return;
      setState((prev) => ({ ...prev, holdingName: clean.slice(0, 42) }));
      pushToast('Holding Unvanı Güncellendi', clean.slice(0, 42), 'gold');
    },
    [pushToast]
  );

  const upgradeHoldingDepartment = useCallback(
    (deptId: HoldingDeptId) => {
      const def = HOLDING_DEPARTMENTS.find((d) => d.id === deptId);
      if (!def) return false;
      const curLvl = stateRef.current.holdingDepartments?.[deptId] ?? 0;
      if (curLvl >= def.maxLevel) {
        pushToast('Maksimum Seviye', `${def.name} zaten en üst seviyede.`, 'info');
        return false;
      }
      const cost = getDepartmentUpgradeCost(def.baseCostTry, curLvl);
      if (stateRef.current.cashTry < cost) {
        pushToast(
          'Yetersiz Kasa',
          `${def.name} yükseltmesi için ${formatMoney(
            cost,
            stateRef.current.currency,
            stateRef.current.usdTryRate,
            true
          )} gerekiyor.`,
          'error'
        );
        return false;
      }
      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry - cost,
        xp: prev.xp + 120,
        creditScore: Math.min(999, prev.creditScore + (deptId === 'treasury' ? 22 : 10)),
        holdingDepartments: {
          ...prev.holdingDepartments,
          [deptId]: curLvl + 1,
        },
      }));
      playFeedbackTone('win', stateRef.current.soundEnabled);
      pushToast(
        `${def.name} · Sv.${curLvl + 1}`,
        `${def.effectPerLevelLabel} bonusu holdingine tanımlandı!`,
        'gold'
      );
      return true;
    },
    [pushToast]
  );

  // --- Holding IPO (Şirketi Halka Arza Hazırlama & BIST Gong) ---
  const ipoMetrics = useMemo(() => {
    const ipo = state.ipo;
    const completed = ipo.completedSteps ?? [];
    const prLvl = state.holdingDepartments?.pr ?? 0;
    const bistLiveChg = marketMap['BIST100']?.change24h ?? 0;

    const underwriterFeePct =
      ipo.underwriterTier === 'global'
        ? 4.5
        : ipo.underwriterTier === 'consortium'
          ? 3.5
          : 2.5;
    const underwriterMultipleBonus =
      ipo.underwriterTier === 'global'
        ? 1.15
        : ipo.underwriterTier === 'consortium'
          ? 0.55
          : ipo.underwriterTier === 'local'
            ? 0.2
            : 0;
    const exchangeMultipleBonus =
      ipo.exchange === 'NASDAQ Dual'
        ? 0.85
        : ipo.exchange === 'BIST Yıldız Pazar'
          ? 0.35
          : 0.1;

    const valuationMultiple = Number(
      (
        4.2 +
        completed.length * 0.45 +
        prLvl * 0.3 +
        (state.creditScore >= 800 ? 0.65 : state.creditScore >= 700 ? 0.3 : 0) +
        underwriterMultipleBonus +
        exchangeMultipleBonus +
        Math.max(-0.35, Math.min(0.45, bistLiveChg * 0.08))
      ).toFixed(2)
    );

    const annualizedOperatingProfit = Math.max(
      180_000,
      earningsBreakdown.dailyTotalRevenueTry * 45
    );
    const assetFloor = Math.max(650_000, empireValueTry * 1.45 + state.cashTry * 0.45);
    const preMoneyValuationTry = Math.round(
      Math.max(assetFloor, annualizedOperatingProfit * valuationMultiple)
    );
    const floatFraction = Math.min(0.49, Math.max(0.15, (ipo.floatPct || 25) / 100));
    const grossProceedsTry = Math.round(preMoneyValuationTry * floatFraction);
    const underwriterFeeTry = Math.round(grossProceedsTry * (underwriterFeePct / 100));
    const netProceedsTry = Math.max(0, grossProceedsTry - underwriterFeeTry);
    const totalShares = ipo.totalShares || 10_000_000;
    const estimatedOfferPriceTry = Number(
      Math.max(1.5, preMoneyValuationTry / totalShares).toFixed(2)
    );

    const debtToAssetPct =
      netWorthTry + bankingMetrics.totalLoanDebtTry > 0
        ? (bankingMetrics.totalLoanDebtTry / (netWorthTry + bankingMetrics.totalLoanDebtTry)) * 100
        : 0;

    const netWorthOk = netWorthTry >= 500_000;
    const creditOk = state.creditScore >= 650;
    const debtOk = debtToAssetPct <= 65;
    const allStepsDone =
      completed.includes('audit') &&
      completed.includes('underwriter') &&
      completed.includes('prospectus') &&
      completed.includes('roadshow');

    const readinessPct = Math.min(
      100,
      Math.round(
        (completed.length / 4) * 70 +
          (netWorthOk ? 10 : 0) +
          (creditOk ? 10 : 0) +
          (debtOk ? 10 : 0)
      )
    );

    const canLaunchIpo =
      ipo.status !== 'listed' && netWorthOk && creditOk && debtOk && allStepsDone;

    const liveMarketCapTry =
      ipo.status === 'listed'
        ? Math.round(ipo.currentPriceTry * totalShares)
        : preMoneyValuationTry;
    const founderEquityValueTry = Math.round(
      liveMarketCapTry * ((ipo.founderSharesPct ?? 100) / 100)
    );
    const performanceSinceIpoPct =
      ipo.status === 'listed' && ipo.ipoPriceTry > 0
        ? ((ipo.currentPriceTry - ipo.ipoPriceTry) / ipo.ipoPriceTry) * 100
        : 0;

    return {
      valuationMultiple,
      preMoneyValuationTry,
      grossProceedsTry,
      underwriterFeePct,
      underwriterFeeTry,
      netProceedsTry,
      estimatedOfferPriceTry,
      readinessPct,
      netWorthOk,
      creditOk,
      debtOk,
      allStepsDone,
      canLaunchIpo,
      liveMarketCapTry,
      founderEquityValueTry,
      performanceSinceIpoPct,
    };
  }, [
    state.ipo,
    state.holdingDepartments,
    state.creditScore,
    state.cashTry,
    marketMap,
    earningsBreakdown.dailyTotalRevenueTry,
    empireValueTry,
    netWorthTry,
    bankingMetrics.totalLoanDebtTry,
  ]);

  const updateIpoConfig = useCallback(
    (patch: { ticker?: string; exchange?: IpoExchange; floatPct?: number }) => {
      if (stateRef.current.ipo.status === 'listed') return;
      setState((prev) => {
        const cleanTicker =
          patch.ticker !== undefined
            ? patch.ticker
                .toUpperCase()
                .replace(/[^A-Z]/g, '')
                .slice(0, 5) || prev.ipo.ticker
            : prev.ipo.ticker;
        const cleanFloat =
          patch.floatPct !== undefined
            ? Math.min(49, Math.max(15, Math.round(patch.floatPct)))
            : prev.ipo.floatPct;
        return {
          ...prev,
          ipo: {
            ...prev.ipo,
            ticker: cleanTicker,
            exchange: patch.exchange ?? prev.ipo.exchange,
            floatPct: cleanFloat,
          },
        };
      });
    },
    []
  );

  const completeIpoStep = useCallback(
    (step: IpoStepId, underwriterTier?: IpoUnderwriterTier) => {
      const cur = stateRef.current;
      if (cur.ipo.status === 'listed') return false;
      if (cur.ipo.completedSteps.includes(step) && step !== 'underwriter') {
        pushToast('Aşama Tamamlandı', 'Bu halka arz hazırlık aşaması zaten onaylı.', 'info');
        return false;
      }

      const stepMeta: Record<
        IpoStepId,
        { title: string; cost: number; xp: number; credit: number; prereq?: IpoStepId }
      > = {
        audit: {
          title: 'Bağımsız UFRS / IFRS Denetimi',
          cost: 120_000,
          xp: 220,
          credit: 15,
        },
        underwriter: {
          title: 'Konsorsiyum Lideri Yetkilendirmesi',
          cost:
            underwriterTier === 'global'
              ? 240_000
              : underwriterTier === 'consortium'
                ? 150_000
                : 85_000,
          xp: 240,
          credit: 12,
          prereq: 'audit',
        },
        prospectus: {
          title: 'SPK İzahname & Fiyat Tespit Onayı',
          cost: 180_000,
          xp: 320,
          credit: 20,
          prereq: 'underwriter',
        },
        roadshow: {
          title: 'Kurumsal Roadshow & Talep Toplama',
          cost: 210_000,
          xp: 400,
          credit: 22,
          prereq: 'prospectus',
        },
      };

      const cfg = stepMeta[step];
      if (cfg.prereq && !cur.ipo.completedSteps.includes(cfg.prereq)) {
        pushToast(
          'Önceki Aşama Gerekli',
          'Halka arz mevzuatı gereği önceki hazırlık aşamasını tamamlamalısın.',
          'error'
        );
        return false;
      }

      if (cur.cashTry < cfg.cost) {
        pushToast(
          'Yetersiz Hazine Bakiyesi',
          `${cfg.title} için ${formatMoney(cfg.cost, cur.currency, cur.usdTryRate, true)} gerekiyor.`,
          'error'
        );
        return false;
      }

      const nextCompleted = cur.ipo.completedSteps.includes(step)
        ? cur.ipo.completedSteps
        : [...cur.ipo.completedSteps, step];
      const selectedTier =
        step === 'underwriter' ? (underwriterTier ?? 'consortium') : cur.ipo.underwriterTier;

      // Compute realistic oversubscription demand multiple on Roadshow completion
      let demandMultiple = cur.ipo.demandMultiple;
      let publicInvestorsCount = cur.ipo.publicInvestorsCount;
      if (step === 'roadshow') {
        const tierBoost =
          selectedTier === 'global' ? 2.6 : selectedTier === 'consortium' ? 1.5 : 0.7;
        const prBoost = (cur.holdingDepartments?.pr ?? 0) * 0.45;
        const scoreBoost = Math.max(0, (cur.creditScore - 650) / 150);
        demandMultiple = Number(
          Math.min(9.4, Math.max(1.4, 1.8 + tierBoost + prBoost + scoreBoost + Math.random() * 1.1)).toFixed(2)
        );
        publicInvestorsCount = Math.round(85_000 + demandMultiple * 54_000);
      }

      const nextStatus = nextCompleted.length >= 4 ? 'ready' : 'preparing';

      const mail: InboxEmail = {
        id: `mail_ipo_${step}_${Date.now()}`,
        senderName: 'Selin Kaya',
        senderRole: 'Yatırımcı İlişkileri & Halka Arz Koordinatörü',
        subject: `Halka Arz Onayı: ${cfg.title} Tamamlandı`,
        category: 'balance',
        body:
          step === 'roadshow'
            ? `${cur.holdingName} (${cur.ipo.ticker}) talep toplama süreci rekor ilgiyle tamamlandı! Kurumsal ve bireysel yatırımcılardan ${demandMultiple.toFixed(2)} kat talep (${publicInvestorsCount.toLocaleString('tr-TR')} yatırımcı) toplandı. Borsa gongunu çalmaya hazırsınız.`
            : `${cur.holdingName} için ${cfg.title} başarıyla onaylandı. Kurumsal kredi notunuz +${cfg.credit} puan yükseldi ve şirket değerleme çarpanınız arttı.`,
        metrics: [
          {
            label: 'Hazırlık Maliyeti',
            value: `-${formatMoney(cfg.cost, cur.currency, cur.usdTryRate, true)}`,
            positive: false,
          },
          { label: 'Tamamlanan Aşama', value: `${nextCompleted.length} / 4`, positive: true },
          ...(step === 'roadshow'
            ? [{ label: 'Talep Çarpanı', value: `${demandMultiple.toFixed(2)}x Talep`, positive: true }]
            : []),
        ],
        timestamp: Date.now(),
        read: false,
      };

      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry - cfg.cost,
        xp: prev.xp + cfg.xp,
        creditScore: Math.min(999, prev.creditScore + cfg.credit),
        inboxEmails: [mail, ...prev.inboxEmails].slice(0, 30),
        ipo: {
          ...prev.ipo,
          status: nextStatus,
          underwriterTier: selectedTier,
          completedSteps: nextCompleted,
          demandMultiple,
          publicInvestorsCount,
        },
      }));

      playFeedbackTone('win', cur.soundEnabled);
      pushToast(
        `${cfg.title} Onaylandı`,
        step === 'roadshow'
          ? `${demandMultiple.toFixed(2)}x yatırımcı talebi toplandı! Artık Borsa Gongunu çalabilirsin.`
          : `+${cfg.xp} XP · +${cfg.credit} Kredi Notu kazanıldı.`,
        'gold'
      );
      return true;
    },
    [pushToast]
  );

  const launchHoldingIpo = useCallback(() => {
    const cur = stateRef.current;
    if (!ipoMetrics.canLaunchIpo) {
      pushToast(
        'Halka Arz Koşulları Eksik',
        'Borsa gongunu çalmak için 4 hazırlık aşaması ve SPK kriterleri tamamlanmalıdır.',
        'error'
      );
      return false;
    }

    const offerPrice = ipoMetrics.estimatedOfferPriceTry;
    // Strong oversubscription creates an immediate Day-1 opening pop (realistic BIST IPO debut!)
    const debutBoost = Math.min(0.099, 0.025 + Math.max(0, cur.ipo.demandMultiple - 1.5) * 0.012);
    const openingPrice = Number((offerPrice * (1 + debutBoost)).toFixed(2));
    const netProceeds = ipoMetrics.netProceedsTry;
    const founderPct = 100 - cur.ipo.floatPct;

    const gongMail: InboxEmail = {
      id: `mail_ipo_gong_${Date.now()}`,
      senderName: 'Borsa İstanbul & KAP Bildirim Sistemi',
      senderRole: 'Gong Töreni Resmi Kaydı',
      subject: `🎉 ${cur.holdingName} (${cur.ipo.ticker}) Borsada İşleme Başladı!`,
      category: 'market',
      body: `Tebrikler! ${cur.holdingName}, ${cur.ipo.exchange} bünyesinde ${cur.ipo.ticker} koduyla halka arz edildi. %${cur.ipo.floatPct} halka açıklık oranıyla net ${formatMoney(netProceeds, cur.currency, cur.usdTryRate, true)} nakit sermaye holding hazinesine aktarıldı. Halka arz statüsü tüm holding gelirlerine kalıcı +%12 kurumsal prestij bonusu kazandırdı!`,
      metrics: [
        { label: 'Borsa Kodu', value: `${cur.ipo.ticker} (${cur.ipo.exchange})`, positive: true },
        {
          label: 'Net Halka Arz Geliri',
          value: `+${formatMoney(netProceeds, cur.currency, cur.usdTryRate, true)}`,
          positive: true,
        },
        { label: 'Arz / Açılış Fiyatı', value: `${offerPrice.toFixed(2)} ₺ → ${openingPrice.toFixed(2)} ₺`, positive: true },
      ],
      timestamp: Date.now(),
      read: false,
    };

    setState((prev) => ({
      ...prev,
      cashTry: prev.cashTry + netProceeds,
      xp: prev.xp + 1200,
      creditScore: Math.min(999, prev.creditScore + 45),
      inboxEmails: [gongMail, ...prev.inboxEmails].slice(0, 30),
      ipo: {
        ...prev.ipo,
        status: 'listed',
        ipoPriceTry: offerPrice,
        currentPriceTry: openingPrice,
        founderSharesPct: founderPct,
        raisedCashTry: netProceeds,
        listedAtDay: prev.day,
        priceHistory: [
          { day: Math.max(1, prev.day - 1), priceTry: offerPrice },
          { day: prev.day, priceTry: openingPrice },
        ],
        analystRating: 'GÜÇLÜ AL',
      },
    }));

    playFeedbackTone('win', cur.soundEnabled);
    pushToast(
      `🔔 GONG ÇALDI: ${cur.ipo.ticker} Halka Arz Edildi!`,
      `+${formatMoney(netProceeds, cur.currency, cur.usdTryRate, true)} net sermaye hazineye aktarıldı (+1200 XP).`,
      'gold'
    );
    pushNotification({
      type: 'system',
      title: `${cur.ipo.ticker} Borsada İşlem Görmeye Başladı`,
      detail: `Net Halka Arz Geliri: +${formatMoney(netProceeds, cur.currency, cur.usdTryRate, true)}`,
    });
    return true;
  }, [ipoMetrics, pushToast, pushNotification]);

  const distributeIpoDividend = useCallback(
    (payoutPctOfCash: number) => {
      const cur = stateRef.current;
      if (cur.ipo.status !== 'listed') return false;
      if (cur.ipo.lastDividendDay === cur.day) {
        pushToast('Temettü Dağıtıldı', 'Bu iş gününde zaten KAP temettü dağıtımı yaptın.', 'info');
        return false;
      }
      const totalPool = Math.round(cur.cashTry * (payoutPctOfCash / 100));
      const publicFloatRatio = Math.max(0.05, (100 - cur.ipo.founderSharesPct) / 100);
      const paidToPublic = Math.round(totalPool * publicFloatRatio);
      if (paidToPublic < 10_000 || paidToPublic > cur.cashTry) {
        pushToast('Yetersiz Kasa', 'Temettü dağıtımı için kasada yeterli nakit yok.', 'error');
        return false;
      }

      const boostPct = Math.min(0.085, 0.025 + (payoutPctOfCash / 100) * 0.45);
      const nextPrice = Number((cur.ipo.currentPriceTry * (1 + boostPct)).toFixed(2));

      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry - paidToPublic,
        xp: prev.xp + 250,
        creditScore: Math.min(999, prev.creditScore + 15),
        ipo: {
          ...prev.ipo,
          currentPriceTry: nextPrice,
          totalDividendsPaidTry: prev.ipo.totalDividendsPaidTry + paidToPublic,
          lastDividendDay: prev.day,
          analystRating: 'GÜÇLÜ AL',
          priceHistory: [
            ...prev.ipo.priceHistory,
            { day: prev.day, priceTry: nextPrice },
          ].slice(-40),
        },
      }));

      playFeedbackTone('profit', cur.soundEnabled);
      pushToast(
        `KAP: ${cur.ipo.ticker} Temettü Dağıttı`,
        `Halka açık ortaklara ${formatMoney(paidToPublic, cur.currency, cur.usdTryRate, true)} ödendi · Hisse +%${(boostPct * 100).toFixed(1)} yükseldi!`,
        'gold'
      );
      return true;
    },
    [pushToast]
  );

  const executeShareBuyback = useCallback(
    (spendTry: number) => {
      const cur = stateRef.current;
      if (cur.ipo.status !== 'listed') return false;
      if (spendTry < 25_000 || spendTry > cur.cashTry) {
        pushToast('Yetersiz Nakit', 'Hisse geri alımı için yeterli kasa bakiyen yok.', 'error');
        return false;
      }
      const mcap = Math.max(1, cur.ipo.currentPriceTry * cur.ipo.totalShares);
      const maxBuyablePct = Math.max(0, 95 - cur.ipo.founderSharesPct);
      if (maxBuyablePct < 0.2) {
        pushToast('Asgari Halka Açıklık', 'Borsa kotasyonu için en az %5 halka açıklık korunmalıdır.', 'info');
        return false;
      }
      const boughtPct = Math.min(maxBuyablePct, (spendTry / mcap) * 100);
      const priceSupport = Math.min(0.07, 0.02 + boughtPct * 0.008);
      const nextPrice = Number((cur.ipo.currentPriceTry * (1 + priceSupport)).toFixed(2));

      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry - spendTry,
        xp: prev.xp + 180,
        creditScore: Math.min(999, prev.creditScore + 8),
        ipo: {
          ...prev.ipo,
          founderSharesPct: Number((prev.ipo.founderSharesPct + boughtPct).toFixed(2)),
          floatPct: Number((100 - (prev.ipo.founderSharesPct + boughtPct)).toFixed(2)),
          currentPriceTry: nextPrice,
          priceHistory: [
            ...prev.ipo.priceHistory,
            { day: prev.day, priceTry: nextPrice },
          ].slice(-40),
        },
      }));

      playFeedbackTone('buy', cur.soundEnabled);
      pushToast(
        `KAP: ${cur.ipo.ticker} Geri Alım Programı`,
        `%${boughtPct.toFixed(2)} pay geri alındı · Hisse +%${(priceSupport * 100).toFixed(1)} desteklendi.`,
        'success'
      );
      return true;
    },
    [pushToast]
  );

  const executeSecondaryOffering = useCallback(
    (sellPct: number) => {
      const cur = stateRef.current;
      if (cur.ipo.status !== 'listed') return false;
      const safeSell = Math.min(10, Math.max(2, sellPct));
      if (cur.ipo.founderSharesPct - safeSell < 51) {
        pushToast(
          'Çoğunluk Kontrolü Korunmalı',
          'Yönetim hakimiyetini kaybetmemek için kurucu payı %51 altına düşürülemez.',
          'error'
        );
        return false;
      }
      const mcap = cur.ipo.currentPriceTry * cur.ipo.totalShares;
      const grossRaised = Math.round(mcap * (safeSell / 100));
      const netRaised = Math.round(grossRaised * 0.965);
      const dilutionDrop = Math.min(0.06, 0.015 + safeSell * 0.004);
      const nextPrice = Number(Math.max(1, cur.ipo.currentPriceTry * (1 - dilutionDrop)).toFixed(2));

      const kapEntry: KapDisclosureItem = {
        id: `kap_spo_${Date.now()}`,
        day: cur.day,
        timestamp: Date.now(),
        category: 'SERMAYE',
        title: `${cur.ipo.ticker} İkincil Halka Arz (%${safeSell} Blok Satış)`,
        summary: `Kurumsal fonlara %${safeSell} pay satışı tamamlandı. Şirket kasasına +${formatMoney(
          netRaised,
          cur.currency,
          cur.usdTryRate,
          true
        )} net sermaye girişi sağlandı.`,
        impactPct: Number((-dilutionDrop * 100).toFixed(2)),
        autoGenerated: true,
      };

      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry + netRaised,
        xp: prev.xp + 150,
        ipo: {
          ...prev.ipo,
          founderSharesPct: Number((prev.ipo.founderSharesPct - safeSell).toFixed(2)),
          floatPct: Number((100 - (prev.ipo.founderSharesPct - safeSell)).toFixed(2)),
          raisedCashTry: prev.ipo.raisedCashTry + netRaised,
          currentPriceTry: nextPrice,
          kapAnnouncements: [kapEntry, ...(prev.ipo.kapAnnouncements ?? [])].slice(0, 40),
          priceHistory: [
            ...prev.ipo.priceHistory,
            { day: prev.day, priceTry: nextPrice },
          ].slice(-40),
        },
      }));

      playFeedbackTone('profit', cur.soundEnabled);
      pushToast(
        `KAP: İkincil Arz (%${safeSell} Blok Satış)`,
        `Kurumsal fonlara satıştan +${formatMoney(netRaised, cur.currency, cur.usdTryRate, true)} nakit hazineye eklendi.`,
        'gold'
      );
      return true;
    },
    [pushToast]
  );

  // --- Holding Listed Stock Corporate Actions: Bedelsiz Split, Bedelli Rights Issue, Auto-KAP & Manual KAP ---
  const executeBonusSplit = useCallback(
    (ratioPct: number) => {
      const cur = stateRef.current;
      if (cur.ipo.status !== 'listed') return false;
      const safeRatio = Math.max(25, Math.min(500, Math.round(ratioPct)));
      if ((cur.ipo.lastSplitDay ?? 0) === cur.day) {
        pushToast(
          'SPK Günlük Limit',
          'Aynı işlem gününde yalnızca 1 kez sermaye artırımı (bedelli/bedelsiz) onaylanır.',
          'info'
        );
        return false;
      }

      const mult = 1 + safeRatio / 100;
      const sharesBefore = Math.max(1_000_000, cur.ipo.totalShares);
      const sharesAfter = Math.round(sharesBefore * mult);
      const priceBefore = cur.ipo.currentPriceTry;
      // Bedelsiz bölünme hisse fiyatını oransal böler + yatırımcı likidite coşkusu ile +%3.5..+%8.5 prim üretir
      const sentimentRally = Math.min(0.085, 0.032 + (safeRatio / 100) * 0.022);
      const priceAfter = Number(Math.max(0.5, (priceBefore / mult) * (1 + sentimentRally)).toFixed(2));
      const newPaidIn = Math.round((cur.ipo.paidInCapitalTry ?? sharesBefore) * mult);

      const splitRecord: SplitActionRecord = {
        id: `spl_bon_${Date.now()}`,
        day: cur.day,
        type: 'bedelsiz',
        ratioPct: safeRatio,
        priceBeforeTry: priceBefore,
        priceAfterTry: priceAfter,
        sharesBefore,
        sharesAfter,
        raisedCashTry: 0,
      };

      const kapEntry: KapDisclosureItem = {
        id: `kap_bon_${Date.now()}`,
        day: cur.day,
        timestamp: Date.now(),
        category: 'SERMAYE',
        title: `${cur.ipo.ticker} %${safeRatio} Bedelsiz Sermaye Artırımı Onaylandı`,
        summary: `İç kaynaklardan %${safeRatio} bedelsiz bölünme tamamlandı. Ödenmiş sermaye ${newPaidIn.toLocaleString(
          'tr-TR'
        )} TL'ye yükseldi. Düzeltilmiş tahta fiyatı ${priceAfter.toFixed(2)} ₺ (+%${(
          sentimentRally * 100
        ).toFixed(1)} likidite primi).`,
        impactPct: Number((sentimentRally * 100).toFixed(2)),
        autoGenerated: true,
      };

      setState((prev) => ({
        ...prev,
        xp: prev.xp + 320,
        creditScore: Math.min(999, prev.creditScore + 12),
        ipo: {
          ...prev.ipo,
          totalShares: sharesAfter,
          paidInCapitalTry: newPaidIn,
          currentPriceTry: priceAfter,
          lastSplitDay: prev.day,
          publicInvestorsCount: prev.ipo.publicInvestorsCount + Math.round(1200 + safeRatio * 18),
          analystRating: 'GÜÇLÜ AL',
          splitHistory: [splitRecord, ...(prev.ipo.splitHistory ?? [])].slice(0, 20),
          kapAnnouncements: [kapEntry, ...(prev.ipo.kapAnnouncements ?? [])].slice(0, 40),
          priceHistory: [...prev.ipo.priceHistory, { day: prev.day, priceTry: priceAfter }].slice(-40),
        },
      }));

      playFeedbackTone('win', cur.soundEnabled);
      pushToast(
        `KAP: %${safeRatio} Bedelsiz Bölünme!`,
        `Yeni toplam pay: ${(sharesAfter / 1_000_000).toFixed(1)}M · Likidite primi +%${(
          sentimentRally * 100
        ).toFixed(1)} (+320 XP)`,
        'gold'
      );
      return true;
    },
    [pushToast]
  );

  const executeRightsIssue = useCallback(
    (ratioPct: number) => {
      const cur = stateRef.current;
      if (cur.ipo.status !== 'listed') return false;
      const safeRatio = Math.max(25, Math.min(300, Math.round(ratioPct)));
      if ((cur.ipo.lastSplitDay ?? 0) === cur.day) {
        pushToast(
          'SPK Günlük Limit',
          'Aynı işlem gününde yalnızca 1 kez sermaye artırımı (bedelli/bedelsiz) onaylanır.',
          'info'
        );
        return false;
      }

      const mult = 1 + safeRatio / 100;
      const sharesBefore = Math.max(1_000_000, cur.ipo.totalShares);
      const sharesAfter = Math.round(sharesBefore * mult);
      const priceBefore = cur.ipo.currentPriceTry;
      const mcap = priceBefore * sharesBefore;
      const publicFloatFrac = Math.max(0.05, cur.ipo.floatPct / 100);
      // Halka açık ortakların rüçhan hakkı katılımından şirkete nakit girişi (1 TL nominal / iskontolu katılım)
      const netCashRaised = Math.round(
        Math.min(mcap * 0.45, mcap * publicFloatFrac * (safeRatio / 100) * 0.52)
      );
      const dilutionFactor = Math.max(0.88, 1 - (safeRatio / 100) * 0.045);
      const priceAfter = Number(Math.max(1, (priceBefore / mult) * dilutionFactor).toFixed(2));
      const newPaidIn = Math.round((cur.ipo.paidInCapitalTry ?? sharesBefore) * mult);

      const splitRecord: SplitActionRecord = {
        id: `spl_rig_${Date.now()}`,
        day: cur.day,
        type: 'bedelli',
        ratioPct: safeRatio,
        priceBeforeTry: priceBefore,
        priceAfterTry: priceAfter,
        sharesBefore,
        sharesAfter,
        raisedCashTry: netCashRaised,
      };

      const kapEntry: KapDisclosureItem = {
        id: `kap_rig_${Date.now()}`,
        day: cur.day,
        timestamp: Date.now(),
        category: 'SERMAYE',
        title: `${cur.ipo.ticker} %${safeRatio} Bedelli Sermaye Artırımı Tamamlandı`,
        summary: `Rüçhan hakkı kullanımı sonrası şirket hazinesine +${formatMoney(
          netCashRaised,
          cur.currency,
          cur.usdTryRate,
          true
        )} taze fon girişi gerçekleşti. Yeni ödenmiş sermaye ${newPaidIn.toLocaleString('tr-TR')} TL.`,
        impactPct: Number(((dilutionFactor - 1) * 100).toFixed(2)),
        autoGenerated: true,
      };

      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry + netCashRaised,
        xp: prev.xp + 280,
        ipo: {
          ...prev.ipo,
          totalShares: sharesAfter,
          paidInCapitalTry: newPaidIn,
          raisedCashTry: prev.ipo.raisedCashTry + netCashRaised,
          currentPriceTry: priceAfter,
          lastSplitDay: prev.day,
          splitHistory: [splitRecord, ...(prev.ipo.splitHistory ?? [])].slice(0, 20),
          kapAnnouncements: [kapEntry, ...(prev.ipo.kapAnnouncements ?? [])].slice(0, 40),
          priceHistory: [...prev.ipo.priceHistory, { day: prev.day, priceTry: priceAfter }].slice(-40),
        },
      }));

      playFeedbackTone('profit', cur.soundEnabled);
      pushToast(
        `KAP: %${safeRatio} Bedelli Sermaye Artırımı`,
        `Hazineye +${formatMoney(netCashRaised, cur.currency, cur.usdTryRate, true)} nakit fon aktarıldı (+280 XP).`,
        'success'
      );
      return true;
    },
    [pushToast]
  );

  const toggleAutoKap = useCallback(() => {
    setState((prev) => {
      const next = !(prev.ipo.autoKapEnabled ?? true);
      return {
        ...prev,
        ipo: {
          ...prev.ipo,
          autoKapEnabled: next,
        },
      };
    });
    const willEnable = !(stateRef.current.ipo.autoKapEnabled ?? true);
    pushToast(
      willEnable ? 'Auto-KAP Bildirimi Aktif' : 'Auto-KAP Duraklatıldı',
      willEnable
        ? 'Özel durum, bilanço ve kurumsal aksiyonlar otomatik olarak KAP akışına iletilecek.'
        : 'Otomatik KAP akışı kapatıldı; dilediğinde manuel bildirim yayımlayabilirsin.',
      'info'
    );
  }, [pushToast]);

  const publishManualKap = useCallback(
    (
      category: KapDisclosureItem['category'],
      title: string,
      summary: string
    ) => {
      const cur = stateRef.current;
      if (cur.ipo.status !== 'listed') return false;
      const cleanTitle = title.trim();
      const cleanSummary = summary.trim();
      if (cleanTitle.length < 4) return false;

      // Positive investor sentiment bump on transparent disclosures
      const impactPct =
        category === 'BİLANÇO'
          ? 2.4
          : category === 'TEMETTÜ'
          ? 3.1
          : category === 'GERİ ALIM'
          ? 2.8
          : 1.6;
      const nextPrice = Number((cur.ipo.currentPriceTry * (1 + impactPct / 100)).toFixed(2));

      const kapEntry: KapDisclosureItem = {
        id: `kap_man_${Date.now()}`,
        day: cur.day,
        timestamp: Date.now(),
        category,
        title: `${cur.ipo.ticker} · ${cleanTitle}`,
        summary: cleanSummary || 'Yönetim Kurulu kararı uyarınca kamuya duyurulur.',
        impactPct,
        autoGenerated: false,
      };

      setState((prev) => ({
        ...prev,
        xp: prev.xp + 90,
        ipo: {
          ...prev.ipo,
          currentPriceTry: nextPrice,
          publicInvestorsCount: prev.ipo.publicInvestorsCount + 180,
          kapAnnouncements: [kapEntry, ...(prev.ipo.kapAnnouncements ?? [])].slice(0, 40),
          priceHistory: [...prev.ipo.priceHistory, { day: prev.day, priceTry: nextPrice }].slice(-40),
        },
      }));

      playFeedbackTone('buy', cur.soundEnabled);
      pushToast(
        `KAP Bildirimi Yayımlandı`,
        `${cleanTitle} · Tahta tepkisi +%${impactPct.toFixed(1)}`,
        'gold'
      );
      return true;
    },
    [pushToast]
  );

  const addJournalEntry = useCallback(
    (entry: Omit<JournalEntry, 'id' | 'createdAt'>) => {
      const created: JournalEntry = {
        ...entry,
        id: `jrn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        createdAt: Date.now(),
      };
      setState((prev) => ({
        ...prev,
        xp: prev.xp + 25,
        journalEntries: [created, ...prev.journalEntries].slice(0, 80),
      }));
      playFeedbackTone('buy', stateRef.current.soundEnabled);
      pushToast('İşlem Günlüğüne Kaydedildi (+25 XP)', `${entry.symbol} · ${entry.strategyTag}`, 'info');
      return true;
    },
    [pushToast]
  );

  const deleteJournalEntry = useCallback((entryId: string) => {
    setState((prev) => ({
      ...prev,
      journalEntries: prev.journalEntries.filter((j) => j.id !== entryId),
    }));
  }, []);

  // --- Game Arena Actions: Live Auctions, Real-Estate Construction, 1v1 Broker Duels, CEO Events & Season Pass ---
  const winAuctionLot = useCallback(
    (lot: {
      templateId: string;
      name: string;
      category: string;
      location: string;
      bidPriceTry: number;
      dailyYieldTry: number;
      xpReward: number;
    }) => {
      if (stateRef.current.cashTry < lot.bidPriceTry) {
        pushToast(
          'İhale Ödemesi Yetersiz',
          `${lot.name} için kasada ${formatMoney(
            lot.bidPriceTry,
            stateRef.current.currency,
            stateRef.current.usdTryRate,
            true
          )} bulunmalıdır.`,
          'error'
        );
        return false;
      }
      const acquired: OwnedProject = {
        id: `auc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        templateId: lot.templateId,
        name: lot.name,
        category: lot.category,
        location: lot.location,
        source: 'auction',
        buildDaysTotal: 0,
        daysRemaining: 0,
        dailyYieldTry: lot.dailyYieldTry,
        totalInvestedTry: lot.bidPriceTry,
        status: 'active',
        acquiredAt: Date.now(),
      };
      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry - lot.bidPriceTry,
        xp: prev.xp + lot.xpReward,
        creditScore: Math.min(999, prev.creditScore + 8),
        ownedProjects: [acquired, ...prev.ownedProjects],
      }));
      playFeedbackTone('win', stateRef.current.soundEnabled);
      pushToast(
        `İhale Kazanıldı: ${lot.name}`,
        `+${formatMoney(lot.dailyYieldTry, stateRef.current.currency, stateRef.current.usdTryRate, true)}/gün gelir hemen aktif oldu (+${lot.xpReward} XP).`,
        'gold'
      );
      return true;
    },
    [pushToast]
  );

  const startRealEstateProject = useCallback(
    (templateId: string) => {
      const tpl = REAL_ESTATE_PROJECTS.find((p) => p.id === templateId);
      if (!tpl) return false;
      if (stateRef.current.cashTry < tpl.costTry) {
        pushToast(
          'Yetersiz Proje Sermayesi',
          `${tpl.name} için ${formatMoney(
            tpl.costTry,
            stateRef.current.currency,
            stateRef.current.usdTryRate,
            true
          )} gerekiyor.`,
          'error'
        );
        return false;
      }
      const proj: OwnedProject = {
        id: `prj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        templateId: tpl.id,
        name: tpl.name,
        category: tpl.category,
        location: tpl.location,
        source: 'construction',
        buildDaysTotal: tpl.buildDays,
        daysRemaining: tpl.buildDays,
        dailyYieldTry: tpl.dailyYieldTry,
        totalInvestedTry: tpl.costTry,
        status: 'building',
        acquiredAt: Date.now(),
      };
      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry - tpl.costTry,
        xp: prev.xp + tpl.xpReward,
        creditScore: Math.min(999, prev.creditScore + 10),
        ownedProjects: [proj, ...prev.ownedProjects],
      }));
      playFeedbackTone('buy', stateRef.current.soundEnabled);
      pushToast(
        `Proje Temeli Atıldı: ${tpl.name}`,
        `${tpl.buildDays} oyun günü sonra +${formatMoney(
          tpl.dailyYieldTry,
          stateRef.current.currency,
          stateRef.current.usdTryRate,
          true
        )}/gün pasif gelir üretecek.`,
        'gold'
      );
      return true;
    },
    [pushToast]
  );

  const settleBrokerDuel = useCallback(
    (params: {
      won: boolean;
      stakeTry: number;
      symbol: string;
      rivalName: string;
      payoutMultiplier?: number;
    }) => {
      const mult = params.payoutMultiplier ?? 1.85;
      const netProfit = Math.round(params.stakeTry * (mult - 1));
      const cashDelta = params.won ? netProfit : -params.stakeTry;
      const xpGain = params.won ? 95 : 25;

      setState((prev) => ({
        ...prev,
        cashTry: Math.max(0, prev.cashTry + cashDelta),
        xp: prev.xp + xpGain,
        arenaWins: prev.arenaWins + (params.won ? 1 : 0),
        arenaLosses: prev.arenaLosses + (params.won ? 0 : 1),
        arenaStreak: params.won ? prev.arenaStreak + 1 : 0,
      }));
      playFeedbackTone(params.won ? 'win' : 'loss', stateRef.current.soundEnabled);
      pushToast(
        params.won
          ? `1v1 Düello Galibiyeti · ${params.symbol}`
          : `1v1 Düello Kaybı · ${params.symbol}`,
        params.won
          ? `${params.rivalName} karşısında +${formatMoney(
              netProfit,
              stateRef.current.currency,
              stateRef.current.usdTryRate,
              true
            )} net ödül ve +${xpGain} XP kazandın!`
          : `${params.rivalName} raundu aldı (${formatMoney(
              -params.stakeTry,
              stateRef.current.currency,
              stateRef.current.usdTryRate,
              true
            )}). +${xpGain} XP teselli puanı.`,
        params.won ? 'success' : 'error',
        params.symbol
      );
    },
    [pushToast]
  );

  const resolveCeoEvent = useCallback(
    (params: {
      eventId: string;
      choiceLabel: string;
      cashDeltaTry: number;
      xpDelta: number;
      creditDelta: number;
      won: boolean;
      note: string;
    }) => {
      setState((prev) => ({
        ...prev,
        cashTry: Math.max(0, prev.cashTry + params.cashDeltaTry),
        xp: prev.xp + params.xpDelta,
        creditScore: Math.max(300, Math.min(999, prev.creditScore + params.creditDelta)),
        resolvedEventIds: prev.resolvedEventIds.includes(params.eventId)
          ? prev.resolvedEventIds
          : [...prev.resolvedEventIds, params.eventId].slice(-40),
      }));
      playFeedbackTone(params.won ? 'profit' : 'loss', stateRef.current.soundEnabled);
      pushToast(
        params.won ? 'CEO Kararı Kâr Üretti' : 'CEO Kararı Maliyet Yazdı',
        `${params.note} (${params.cashDeltaTry >= 0 ? '+' : ''}${formatMoney(
          params.cashDeltaTry,
          stateRef.current.currency,
          stateRef.current.usdTryRate,
          true
        )} · +${params.xpDelta} XP)`,
        params.won ? 'gold' : 'info'
      );
    },
    [pushToast]
  );

  const claimSeasonPassReward = useCallback(
    (level: number, cashRewardTry: number, xpBonus: number, title: string) => {
      if (stateRef.current.claimedPassLevels.includes(level)) return false;
      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry + cashRewardTry,
        xp: prev.xp + xpBonus,
        claimedPassLevels: [...prev.claimedPassLevels, level],
      }));
      playFeedbackTone('win', stateRef.current.soundEnabled);
      pushToast(
        `Sezon Pass Sv.${level} Ödülü: ${title}`,
        `+${formatMoney(
          cashRewardTry,
          stateRef.current.currency,
          stateRef.current.usdTryRate,
          true
        )} · +${xpBonus} XP kasana eklendi.`,
        'gold'
      );
      return true;
    },
    [pushToast]
  );

  // =========================================================================
  // AUTOMATED GRID BOTS, AUTO-DCA PLANS, MARKET IPO LAUNCHPAD & 0% SWAP
  // =========================================================================
  const createGridBot = useCallback(
    (params: {
      symbol: string;
      investedTry: number;
      lowerPriceTry: number;
      upperPriceTry: number;
      grids: number;
    }): boolean => {
      const m = marketMap[params.symbol];
      const cur = stateRef.current;
      if (!m || m.priceTry <= 0) return false;
      if (params.investedTry < 5_000 || cur.cashTry < params.investedTry) {
        pushToast('Yetersiz Nakit', 'Grid botu başlatmak için en az 5.000 ₺ bakiye gerekli.', 'error');
        return false;
      }
      if (params.upperPriceTry <= params.lowerPriceTry) {
        pushToast('Geçersiz Bant', 'Üst bant fiyatı alt bant fiyatından yüksek olmalıdır.', 'error');
        return false;
      }
      const grids = Math.max(4, Math.min(40, Math.round(params.grids)));
      const step = (params.upperPriceTry - params.lowerPriceTry) / grids;
      const initIdx = Math.min(
        grids,
        Math.max(0, Math.floor((m.priceTry - params.lowerPriceTry) / Math.max(0.0001, step)))
      );
      const bot: GridBot = {
        id: `grid_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        symbol: m.symbol,
        investedTry: params.investedTry,
        lowerPriceTry: params.lowerPriceTry,
        upperPriceTry: params.upperPriceTry,
        grids,
        entryPriceTry: m.priceTry,
        lastGridIndex: initIdx,
        realizedProfitTry: 0,
        cyclesCompleted: 0,
        status: 'active',
        createdAt: Date.now(),
      };
      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry - params.investedTry,
        xp: prev.xp + 35,
        gridBots: [bot, ...prev.gridBots].slice(0, 20),
      }));
      playFeedbackTone('buy', cur.soundEnabled);
      pushToast(
        `Grid Botu Başlatıldı · ${m.symbol}`,
        `${grids} kademeli otomatik ızgara botu canlı fiyata bağlandı.`,
        'success',
        m.symbol
      );
      return true;
    },
    [marketMap, pushToast]
  );

  const stopGridBot = useCallback(
    (botId: string): boolean => {
      const cur = stateRef.current;
      const bot = cur.gridBots.find((b) => b.id === botId && b.status === 'active');
      if (!bot) return false;
      const payout = bot.investedTry + bot.realizedProfitTry;
      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry + payout,
        xp: prev.xp + (bot.realizedProfitTry > 0 ? 40 : 10),
        gridBots: prev.gridBots.map((b) =>
          b.id === botId ? { ...b, status: 'stopped' } : b
        ),
      }));
      playFeedbackTone('profit', cur.soundEnabled);
      pushToast(
        `Grid Botu Kapatıldı · ${bot.symbol}`,
        `Ana para + ${formatMoney(bot.realizedProfitTry, cur.currency, cur.usdTryRate, true)} gerçekleşen kâr kasaya aktarıldı.`,
        'gold',
        bot.symbol
      );
      return true;
    },
    [pushToast]
  );

  const createDcaPlan = useCallback(
    (symbol: string, dailyAmountTry: number): boolean => {
      const m = marketMap[symbol];
      if (!m || dailyAmountTry < 500) {
        pushToast('Geçersiz Plan', 'Günlük DCA tutarı en az 500 ₺ olmalıdır.', 'error');
        return false;
      }
      const plan: DcaPlan = {
        id: `dca_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        symbol: m.symbol,
        dailyAmountTry,
        totalInvestedTry: 0,
        executions: 0,
        active: true,
        createdAt: Date.now(),
      };
      setState((prev) => ({
        ...prev,
        xp: prev.xp + 25,
        dcaPlans: [plan, ...prev.dcaPlans].slice(0, 15),
      }));
      playFeedbackTone('buy', stateRef.current.soundEnabled);
      pushToast(
        `Oto-DCA Planı Kuruldu · ${m.symbol}`,
        `Her gün otomatik ${formatMoney(dailyAmountTry, stateRef.current.currency, stateRef.current.usdTryRate, true)} spot alım yapılacak (0 komisyon).`,
        'success',
        m.symbol
      );
      return true;
    },
    [marketMap, pushToast]
  );

  const toggleDcaPlan = useCallback((planId: string) => {
    setState((prev) => ({
      ...prev,
      dcaPlans: prev.dcaPlans.map((p) => (p.id === planId ? { ...p, active: !p.active } : p)),
    }));
  }, []);

  const deleteDcaPlan = useCallback((planId: string) => {
    setState((prev) => ({
      ...prev,
      dcaPlans: prev.dcaPlans.filter((p) => p.id !== planId),
    }));
  }, []);

  const subscribeMarketIpo = useCallback(
    (
      offer: {
        offerId: string;
        ticker: string;
        companyName: string;
        sector: string;
        offerPriceTry: number;
      },
      amountTry: number
    ): boolean => {
      const cur = stateRef.current;
      if (amountTry < 1_000 || cur.cashTry < amountTry) {
        pushToast('Yetersiz Bakiye', 'Halka arz talebi için yeterli nakit bulunmuyor.', 'error');
        return false;
      }
      const shares = Math.max(1, Math.floor(amountTry / offer.offerPriceTry));
      const exactCost = shares * offer.offerPriceTry;
      const existing = cur.marketIpoPositions.find((p) => p.offerId === offer.offerId);
      if (existing) {
        pushToast('Talep Mevcut', `${offer.ticker} halka arzında zaten aktif payın bulunuyor.`, 'info');
        return false;
      }
      const pos: MarketIpoPosition = {
        id: `mipo_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        offerId: offer.offerId,
        ticker: offer.ticker,
        companyName: offer.companyName,
        sector: offer.sector,
        offerPriceTry: offer.offerPriceTry,
        currentPriceTry: offer.offerPriceTry,
        shares,
        investedTry: exactCost,
        status: 'subscribed',
        daysTraded: 0,
        tavanStreak: 0,
        purchasedAt: Date.now(),
      };
      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry - exactCost,
        xp: prev.xp + 55,
        marketIpoPositions: [pos, ...prev.marketIpoPositions],
      }));
      playFeedbackTone('buy', cur.soundEnabled);
      pushToast(
        `Halka Arz Talebi Onaylandı · ${offer.ticker}`,
        `${shares.toLocaleString('tr-TR')} lot (${formatMoney(exactCost, cur.currency, cur.usdTryRate, true)}) tahsis edildi. Bir sonraki işlem gününde borsada işleme açılacak.`,
        'gold'
      );
      return true;
    },
    [pushToast]
  );

  const sellMarketIpoPosition = useCallback(
    (posId: string): boolean => {
      const cur = stateRef.current;
      const pos = cur.marketIpoPositions.find((p) => p.id === posId);
      if (!pos) return false;
      const proceeds = pos.shares * pos.currentPriceTry;
      const pnl = proceeds - pos.investedTry;
      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry + proceeds,
        xp: prev.xp + (pnl > 0 ? 60 : 15),
        marketIpoPositions: prev.marketIpoPositions.filter((p) => p.id !== posId),
      }));
      playFeedbackTone(pnl >= 0 ? 'profit' : 'sell', cur.soundEnabled);
      pushToast(
        `Halka Arz Payları Satıldı · ${pos.ticker}`,
        `Net sonuç: ${pnl >= 0 ? '+' : ''}${formatMoney(pnl, cur.currency, cur.usdTryRate, true)}`,
        pnl >= 0 ? 'success' : 'info'
      );
      return true;
    },
    [pushToast]
  );

  const swapSpotAssets = useCallback(
    (fromSymbol: string, toSymbol: string, fractionPct: number): boolean => {
      const cur = stateRef.current;
      if (fromSymbol === toSymbol) {
        pushToast('Aynı Varlık', 'Dönüştürmek için farklı bir hedef varlık seç.', 'error');
        return false;
      }
      const fromHolding = cur.holdings[fromSymbol];
      const fromM = marketMap[fromSymbol];
      const toM = marketMap[toSymbol];
      if (!fromHolding || fromHolding.quantity <= 0 || !fromM || !toM) {
        pushToast('Varlık Bulunamadı', 'Spot cüzdanında seçili varlık bulunmuyor.', 'error');
        return false;
      }
      const frac = Math.max(0.05, Math.min(1, fractionPct / 100));
      const sellQty = fromHolding.quantity * frac;
      const valueTry = sellQty * fromM.priceTry;
      if (valueTry < 10) return false;
      const receiveQty = valueTry / toM.priceTry;
      const realized = valueTry - sellQty * fromHolding.avgCostTry;

      setState((prev) => {
        const nextHoldings = { ...prev.holdings };
        const remQty = fromHolding.quantity - sellQty;
        if (remQty <= 1e-10 || frac >= 0.999) {
          delete nextHoldings[fromSymbol];
        } else {
          nextHoldings[fromSymbol] = {
            ...fromHolding,
            quantity: remQty,
            totalInvestedTry: fromHolding.avgCostTry * remQty,
          };
        }
        const targetPrev = nextHoldings[toSymbol];
        const newTargetQty = (targetPrev?.quantity ?? 0) + receiveQty;
        const newTargetInv = (targetPrev?.totalInvestedTry ?? 0) + valueTry;
        nextHoldings[toSymbol] = {
          symbol: toSymbol,
          quantity: newTargetQty,
          avgCostTry: newTargetInv / Math.max(1e-12, newTargetQty),
          totalInvestedTry: newTargetInv,
        };
        const swapRecord: TradeRecord = {
          id: `swap_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          symbol: toSymbol,
          name: toM.name,
          category: toM.category,
          type: 'SPOT_BUY',
          quantity: receiveQty,
          priceTry: toM.priceTry,
          notionalTry: valueTry,
          feeTry: 0,
          leverage: 1,
          realizedPnlTry: realized,
          timestamp: Date.now(),
          note: `0% Komisyon Anlık Dönüştürme (${fromSymbol} → ${toSymbol})`,
        };
        return {
          ...prev,
          holdings: nextHoldings,
          xp: prev.xp + 25,
          trades: [swapRecord, ...prev.trades].slice(0, 300),
        };
      });
      playFeedbackTone('buy', cur.soundEnabled);
      pushToast(
        `Anlık Dönüştürme Tamam · ${fromSymbol} → ${toSymbol}`,
        `${formatMoney(valueTry, cur.currency, cur.usdTryRate, true)} değerinde varlık 0% komisyonla dönüştürüldü.`,
        'success',
        toSymbol
      );
      return true;
    },
    [marketMap, pushToast]
  );

  const claimLeagueTierReward = useCallback(
    (tierId: string, cashRewardTry: number, xpReward: number, tierName: string): boolean => {
      const cur = stateRef.current;
      if (cur.claimedLeagueTiers.includes(tierId)) return false;
      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry + cashRewardTry,
        xp: prev.xp + xpReward,
        claimedLeagueTiers: [...prev.claimedLeagueTiers, tierId],
      }));
      playFeedbackTone('profit', cur.soundEnabled);
      pushToast(
        `Broker Ligi Terfi Ödülü · ${tierName}`,
        `+${formatMoney(cashRewardTry, cur.currency, cur.usdTryRate, true)} ve +${xpReward} XP kasana eklendi.`,
        'gold'
      );
      return true;
    },
    [pushToast]
  );

  const buyOptionContract = useCallback(
    (params: {
      symbol: string;
      type: 'CALL' | 'PUT';
      strikePriceTry: number;
      unitPremiumTry: number;
      contracts: number;
      impliedVolPct: number;
      expiryDays: number;
    }): boolean => {
      const cur = stateRef.current;
      const m = marketMap[params.symbol];
      if (!m) return false;
      const contracts = Math.max(0.01, params.contracts);
      const premiumPaidTry = params.unitPremiumTry * contracts;
      const feeTry = premiumPaidTry * 0.001;
      const totalCost = premiumPaidTry + feeTry;

      if (totalCost > cur.cashTry || premiumPaidTry < 250) {
        pushToast(
          'Yetersiz Kasa veya Minimum Prim',
          'Opsiyon kontratı primi için yeterli bakiye bulunmuyor (Min. 250 ₺).',
          'error'
        );
        return false;
      }

      const newContract: OptionContract = {
        id: `opt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        symbol: m.symbol,
        name: m.name,
        type: params.type,
        strikePriceTry: params.strikePriceTry,
        spotAtEntryTry: m.priceTry,
        unitPremiumTry: params.unitPremiumTry,
        contracts,
        premiumPaidTry,
        impliedVolPct: params.impliedVolPct,
        expiryDays: params.expiryDays,
        openedDay: cur.day,
        openedAt: Date.now(),
      };

      const record: TradeRecord = {
        id: `tr_opt_buy_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        symbol: m.symbol,
        name: `${m.symbol} ${params.type} Opsiyon`,
        category: m.category,
        type: params.type === 'CALL' ? 'LONG_OPEN' : 'SHORT_OPEN',
        quantity: contracts,
        priceTry: m.priceTry,
        notionalTry: premiumPaidTry,
        feeTry,
        leverage: 1,
        realizedPnlTry: 0,
        timestamp: Date.now(),
        note: `${params.type} Strike ${formatPrice(params.strikePriceTry, cur.currency, cur.usdTryRate)} · ${params.expiryDays}G Vade`,
      };

      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry - totalCost,
        xp: prev.xp + 45,
        optionContracts: [newContract, ...(prev.optionContracts ?? [])],
        trades: [record, ...prev.trades].slice(0, 300),
      }));

      playFeedbackTone(params.type === 'CALL' ? 'buy' : 'sell', cur.soundEnabled);
      pushToast(
        `${m.symbol} ${params.type} Opsiyon Alındı`,
        `Prim: ${formatMoney(premiumPaidTry, cur.currency, cur.usdTryRate, true)} · Strike: ${formatPrice(params.strikePriceTry, cur.currency, cur.usdTryRate)} (+45 XP)`,
        'gold',
        m.symbol
      );
      return true;
    },
    [marketMap, pushToast]
  );

  const closeOptionContract = useCallback(
    (contractId: string): boolean => {
      const cur = stateRef.current;
      const contract = (cur.optionContracts ?? []).find((c) => c.id === contractId);
      if (!contract) return false;
      const m = marketMap[contract.symbol];
      const currentSpot = m ? m.priceTry : contract.spotAtEntryTry;
      const evalRes = evaluateOptionContract(contract, currentSpot, cur.day);
      const feeTry = evalRes.currentValueTry * 0.001;
      const netProceeds = Math.max(0, evalRes.currentValueTry - feeTry);
      const realizedPnl = netProceeds - contract.premiumPaidTry;
      const roePct =
        contract.premiumPaidTry > 0 ? (realizedPnl / contract.premiumPaidTry) * 100 : 0;

      const record: TradeRecord = {
        id: `tr_opt_close_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        symbol: contract.symbol,
        name: `${contract.symbol} ${contract.type} Opsiyon`,
        category: m?.category ?? 'crypto',
        type: contract.type === 'CALL' ? 'LONG_CLOSE' : 'SHORT_CLOSE',
        quantity: contract.contracts,
        priceTry: currentSpot,
        notionalTry: netProceeds,
        feeTry,
        leverage: 1,
        realizedPnlTry: realizedPnl,
        roePct,
        timestamp: Date.now(),
        note: `Opsiyon Kapanış · Strike ${formatPrice(contract.strikePriceTry, cur.currency, cur.usdTryRate)}`,
      };

      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry + netProceeds,
        xp: prev.xp + (realizedPnl >= 0 ? 55 : 20),
        optionContracts: (prev.optionContracts ?? []).filter((c) => c.id !== contractId),
        trades: [record, ...prev.trades].slice(0, 300),
      }));

      playFeedbackTone(realizedPnl >= 0 ? 'profit' : 'loss', cur.soundEnabled);
      pushToast(
        `${contract.symbol} ${contract.type} Kapatıldı`,
        `Net K/Z: ${realizedPnl >= 0 ? '+' : ''}${formatMoney(realizedPnl, cur.currency, cur.usdTryRate, true)} (${roePct >= 0 ? '+' : ''}%${roePct.toFixed(1)})`,
        realizedPnl >= 0 ? 'success' : 'error',
        contract.symbol
      );
      return true;
    },
    [marketMap, pushToast]
  );

  // --- Holding Auto-HR, Executive Meetings & 120+ Corporate Missions ---
  const updateHrSettings = useCallback((patch: Partial<HrAutomationSettings>) => {
    setState((prev) => ({
      ...prev,
      hrSettings: {
        ...prev.hrSettings,
        ...patch,
      },
    }));
  }, []);

  const organizeHoldingMeeting = useCallback(
    (templateId: string, agendaId: string): boolean => {
      const cur = stateRef.current;
      const tpl = HOLDING_MEETING_TEMPLATES.find((m) => m.id === templateId);
      if (!tpl) return false;
      if (cur.cashTry < tpl.costTry) {
        pushToast(
          'Yetersiz Bütçe',
          `Toplantı organizasyonu için ${formatMoney(tpl.costTry, cur.currency, cur.usdTryRate, true)} gerekli.`,
          'error'
        );
        return false;
      }
      const agenda = tpl.agendas.find((a) => a.id === agendaId) ?? tpl.agendas[0];
      const staffBonus = cur.employees.length * 14_000;
      const dealCash = tpl.cashBonusTry > 0 ? tpl.cashBonusTry + staffBonus : 0;

      const record: HoldingMeetingRecord = {
        id: `mtg_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        typeId: tpl.id,
        titleTr: tpl.titleTr,
        titleEn: tpl.titleEn,
        agendaLabelTr: agenda.labelTr,
        agendaLabelEn: agenda.labelEn,
        attendeeCount: Math.max(1, cur.employees.length + 1),
        day: cur.day,
        summaryTr: `${agenda.labelTr} gündemiyle ${cur.employees.length + 1} yönetici toplandı. Ekip morali +${tpl.moraleDelta}, isabet +%${tpl.winRateBoostPct} arttı.`,
        summaryEn: `${cur.employees.length + 1} executives convened on ${agenda.labelEn}. Team morale +${tpl.moraleDelta}, desk accuracy +${tpl.winRateBoostPct}%.`,
        buffSummary: `+${tpl.moraleDelta} Moral · +%${tpl.winRateBoostPct} İsabet · +${tpl.creditDelta} Kredi`,
        timestamp: Date.now(),
      };

      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry - tpl.costTry + dealCash,
        xp: prev.xp + tpl.xpReward,
        creditScore: Math.min(999, prev.creditScore + tpl.creditDelta),
        employees: prev.employees.map((e) => ({
          ...e,
          morale: Math.min(100, e.morale + tpl.moraleDelta),
        })),
        activeBuffs: {
          moraleBoostDays: Math.max(prev.activeBuffs?.moraleBoostDays ?? 0, 5),
          winRateBoostPct: Math.max(prev.activeBuffs?.winRateBoostPct ?? 0, tpl.winRateBoostPct),
          dealBonusPct: Math.max(prev.activeBuffs?.dealBonusPct ?? 0, tpl.dealBonusPct),
        },
        holdingMeetings: [record, ...(prev.holdingMeetings ?? [])].slice(0, 25),
      }));

      playFeedbackTone('win', cur.soundEnabled);
      pushToast(
        `${tpl.titleTr} Tamamlandı`,
        dealCash > 0
          ? `Anlık sinerji geliri +${formatMoney(dealCash, cur.currency, cur.usdTryRate, true)} & +${tpl.xpReward} XP!`
          : `5 gün boyunca +%${tpl.winRateBoostPct} ekip isabeti & +${tpl.moraleDelta} moral aktif!`,
        'gold'
      );
      return true;
    },
    [pushToast]
  );

  const assignEmployeeToMission = useCallback(
    (missionId: string, employeeId: string): boolean => {
      const cur = stateRef.current;
      const emp = cur.employees.find((e) => e.id === employeeId);
      const mission = (cur.corporateMissions ?? []).find((m) => m.id === missionId);
      if (!emp || !mission || mission.status === 'claimed') return false;

      setState((prev) => ({
        ...prev,
        corporateMissions: (prev.corporateMissions ?? []).map((m) =>
          m.id === missionId
            ? { ...m, assignedEmployeeId: employeeId, status: m.daysLeft <= 0 ? 'ready' : 'active' }
            : m
        ),
      }));
      playFeedbackTone('click', cur.soundEnabled);
      pushToast(
        'Göreve Ekip Üyesi Atandı',
        `${emp.name} → ${mission.titleTr} (${mission.daysLeft} gün)`,
        'info'
      );
      return true;
    },
    [pushToast]
  );

  const unassignMissionEmployee = useCallback((missionId: string) => {
    setState((prev) => ({
      ...prev,
      corporateMissions: (prev.corporateMissions ?? []).map((m) =>
        m.id === missionId && m.status === 'active'
          ? { ...m, assignedEmployeeId: null, status: 'open' }
          : m
      ),
    }));
  }, []);

  const claimCorporateMission = useCallback(
    (missionId: string): boolean => {
      const cur = stateRef.current;
      const mission = (cur.corporateMissions ?? []).find((m) => m.id === missionId);
      if (!mission || mission.status !== 'ready') return false;
      const buffMult =
        (cur.activeBuffs?.moraleBoostDays ?? 0) > 0
          ? 1 + (cur.activeBuffs?.dealBonusPct ?? 0) / 100
          : 1;
      const payout = Math.round(mission.rewardCashTry * buffMult);

      setState((prev) => {
        const remaining = (prev.corporateMissions ?? []).filter((m) => m.id !== missionId);
        const freshOne = generateCorporateMissionBatch(1, prev.day + remaining.length)[0];
        return {
          ...prev,
          cashTry: prev.cashTry + payout,
          xp: prev.xp + mission.rewardXp,
          creditScore: Math.min(999, prev.creditScore + mission.creditDelta),
          corporateMissions: [...remaining, freshOne],
        };
      });
      playFeedbackTone('profit', cur.soundEnabled);
      pushToast(
        'Kurumsal Görev Ödülü Alındı!',
        `+${formatMoney(payout, cur.currency, cur.usdTryRate, true)} · +${mission.rewardXp} XP`,
        'success'
      );
      return true;
    },
    [pushToast]
  );

  const refreshCorporateMissions = useCallback(() => {
    setState((prev) => {
      const activeOrReady = (prev.corporateMissions ?? []).filter(
        (m) => m.status === 'active' || m.status === 'ready'
      );
      const needed = Math.max(4, 12 - activeOrReady.length);
      const fresh = generateCorporateMissionBatch(needed, Date.now() % 100);
      return {
        ...prev,
        corporateMissions: [...activeOrReady, ...fresh],
      };
    });
    pushToast('Görev Panosu Yenilendi', '120+ kurumsal görev havuzundan yeni operasyonlar listelendi.', 'info');
  }, [pushToast]);

  // --- Global Cities Megaprojects & Venture Capital Startups (Tycoon Expansion) ---
  const buyOrUpgradeGlobalCityAsset = useCallback(
    (assetId: string): boolean => {
      const cur = stateRef.current;
      const def = GLOBAL_CITY_ASSETS.find((a) => a.id === assetId);
      if (!def) return false;
      const curLvl = cur.globalCityAssets?.[assetId] ?? 0;
      if (curLvl >= def.maxLevel) return false;
      const cost = getGlobalCityAssetCost(def.baseCostTry, curLvl);
      if (cur.cashTry < cost) {
        pushToast(
          'Yetersiz Kasa',
          `${def.nameTr} yatırımı için ${formatMoney(cost, cur.currency, cur.usdTryRate, true)} gerekiyor.`,
          'error'
        );
        return false;
      }

      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry - cost,
        xp: prev.xp + 160 + curLvl * 35,
        globalCityAssets: {
          ...(prev.globalCityAssets ?? {}),
          [assetId]: curLvl + 1,
        },
      }));
      playFeedbackTone('win', cur.soundEnabled);
      pushToast(
        `${def.city} · ${def.nameTr} Lv.${curLvl + 1}`,
        `Günlük pasif gelir +${formatMoney(def.dailyYieldTry, cur.currency, cur.usdTryRate, true)} arttı!`,
        'gold'
      );
      return true;
    },
    [pushToast]
  );

  const investInVcStartup = useCallback(
    (startupId: string): boolean => {
      const cur = stateRef.current;
      const tpl = VC_STARTUP_CATALOG.find((s) => s.id === startupId);
      if (!tpl) return false;
      if (cur.cashTry < tpl.seedTicketTry) {
        pushToast(
          'Yetersiz Yatırım Bütçesi',
          `${tpl.name} tohum turu için ${formatMoney(tpl.seedTicketTry, cur.currency, cur.usdTryRate, true)} gerekiyor.`,
          'error'
        );
        return false;
      }

      const inv: VcInvestment = {
        id: `vc_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        startupId: tpl.id,
        name: tpl.name,
        sector: tpl.sector,
        stage: 'Seed',
        investedTry: tpl.seedTicketTry,
        currentValueTry: tpl.seedTicketTry,
        potentialMultiple: tpl.potentialMultiple,
        successChancePct: tpl.successChancePct,
        accent: tpl.accent,
        investedDay: cur.day,
      };

      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry - tpl.seedTicketTry,
        xp: prev.xp + 125,
        vcInvestments: [inv, ...(prev.vcInvestments ?? [])],
      }));
      playFeedbackTone('buy', cur.soundEnabled);
      pushToast(
        `VC Yatırımı: ${tpl.name}`,
        `Seed turuna ${formatMoney(tpl.seedTicketTry, cur.currency, cur.usdTryRate, true)} ile ortak oldun!`,
        'gold'
      );
      return true;
    },
    [pushToast]
  );

  const advanceVcRound = useCallback(
    (investmentId: string): boolean => {
      const cur = stateRef.current;
      const inv = (cur.vcInvestments ?? []).find((v) => v.id === investmentId);
      if (!inv || inv.stage === 'Unicorn IPO') return false;
      const followOnCost = Math.round(inv.investedTry * 0.45);
      if (cur.cashTry < followOnCost) {
        pushToast(
          'Yetersiz Bakiye',
          `Yeni yatırım turu katılımı için ${formatMoney(followOnCost, cur.currency, cur.usdTryRate, true)} gerekli.`,
          'error'
        );
        return false;
      }

      const nextStage: VcInvestment['stage'] =
        inv.stage === 'Seed'
          ? 'Series A'
          : inv.stage === 'Series A'
          ? 'Series B'
          : 'Unicorn IPO';
      const succeeded = Math.random() * 100 < inv.successChancePct;
      const mult = succeeded
        ? nextStage === 'Unicorn IPO'
          ? 2.4 + Math.random() * 1.6
          : 1.65 + Math.random() * 0.75
        : 0.72;
      const nextVal = Math.round((inv.currentValueTry + followOnCost) * mult);

      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry - followOnCost,
        xp: prev.xp + (succeeded ? 240 : 60),
        vcInvestments: (prev.vcInvestments ?? []).map((v) =>
          v.id === investmentId
            ? {
                ...v,
                stage: nextStage,
                investedTry: v.investedTry + followOnCost,
                currentValueTry: nextVal,
              }
            : v
        ),
      }));
      playFeedbackTone(succeeded ? 'profit' : 'loss', cur.soundEnabled);
      pushToast(
        `${inv.name} → ${nextStage}`,
        succeeded
          ? `Değerleme sıçradı: ${formatMoney(nextVal, cur.currency, cur.usdTryRate, true)}!`
          : `Tur zorlu geçti; güncel değer: ${formatMoney(nextVal, cur.currency, cur.usdTryRate, true)}`,
        succeeded ? 'success' : 'error'
      );
      return true;
    },
    [pushToast]
  );

  const exitVcInvestment = useCallback(
    (investmentId: string): boolean => {
      const cur = stateRef.current;
      const inv = (cur.vcInvestments ?? []).find((v) => v.id === investmentId);
      if (!inv) return false;
      const pnl = inv.currentValueTry - inv.investedTry;

      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry + inv.currentValueTry,
        xp: prev.xp + (pnl >= 0 ? 220 : 50),
        vcInvestments: (prev.vcInvestments ?? []).filter((v) => v.id !== investmentId),
      }));
      playFeedbackTone(pnl >= 0 ? 'profit' : 'loss', cur.soundEnabled);
      pushToast(
        `VC Çıkışı: ${inv.name}`,
        `Kasaya ${formatMoney(inv.currentValueTry, cur.currency, cur.usdTryRate, true)} aktarıldı (${pnl >= 0 ? '+' : ''}${formatMoney(pnl, cur.currency, cur.usdTryRate, true)})`,
        pnl >= 0 ? 'success' : 'info'
      );
      return true;
    },
    [pushToast]
  );

  // --- Duolingo-Style Academy Hearts & Combo XP ---
  const loseAcademyHeart = useCallback(() => {
    setState((prev) => ({
      ...prev,
      academyHearts: Math.max(0, (prev.academyHearts ?? 5) - 1),
    }));
  }, []);

  const refillAcademyHearts = useCallback(() => {
    setState((prev) => ({
      ...prev,
      academyHearts: 5,
    }));
    playFeedbackTone('win', stateRef.current.soundEnabled);
    pushToast('Canlar Yenilendi ❤️', '5/5 Akademi canın dolduruldu — derslere devam edebilirsin!', 'success');
  }, [pushToast]);

  const addAcademyComboXp = useCallback((xpDelta: number) => {
    setState((prev) => ({
      ...prev,
      xp: prev.xp + xpDelta,
      academyComboXp: (prev.academyComboXp ?? 0) + xpDelta,
    }));
  }, []);

  // =========================================================================
  // AUTONOMOUS HR ENGINE (INSTANT AUDIT / HIRE / FIRE / REPLACE + LIVE LOOP)
  // =========================================================================
  const executeAutoHrPass = useCallback(
    (opts?: { silent?: boolean; maxHires?: number }): { hired: number; fired: number } => {
      const cur = stateRef.current;
      const hr: HrAutomationSettings = {
        autoHireEnabled: cur.hrSettings?.autoHireEnabled ?? true,
        autoFireUnderperformers: cur.hrSettings?.autoFireUnderperformers ?? true,
        autoBonusTopPerformers: cur.hrSettings?.autoBonusTopPerformers ?? true,
        autoReplaceFired: cur.hrSettings?.autoReplaceFired ?? true,
        targetTeamSize: cur.hrSettings?.targetTeamSize ?? 4,
        minWinRateThreshold: cur.hrSettings?.minWinRateThreshold ?? 55,
        maxConsecutiveLosses: cur.hrSettings?.maxConsecutiveLosses ?? 2,
        reserveCashTry: cur.hrSettings?.reserveCashTry ?? 100_000,
        hiringStrategy: cur.hrSettings?.hiringStrategy ?? 'balanced_roi',
      };

      if (!hr.autoHireEnabled && !hr.autoFireUnderperformers) {
        if (!opts?.silent) {
          pushToast(
            'Otomatik İK Kapalı',
            'Otomatik işe alım veya otomatik kovma anahtarlarından en az birini aktif et.',
            'info'
          );
        }
        return { hired: 0, fired: 0 };
      }

      let hired = 0;
      let fired = 0;
      const newLogs: HrActionLog[] = [];
      let cashDeltaTotal = 0;
      let xpGain = 0;

      // 1. Evaluate & auto-fire underperformers
      const remainingEmployees: HiredEmployee[] = [];
      const firedIds = new Set<string>();
      const firedCandIds = new Set<string>();
      for (const emp of cur.employees) {
        const realizedWr =
          emp.tradesExecuted >= 3 ? (emp.winningTrades / emp.tradesExecuted) * 100 : 100;
        const hitLossStreak = (emp.consecutiveLosses ?? 0) >= hr.maxConsecutiveLosses;
        const hitLowMorale = emp.morale < 38;
        const hitLowWinRate =
          emp.tradesExecuted >= 3 && realizedWr < hr.minWinRateThreshold && emp.totalPnlTry < 0;
        if (hr.autoFireUnderperformers && (hitLossStreak || hitLowMorale || hitLowWinRate)) {
          const candRef = EMPLOYEE_CANDIDATES.find((c) => c.id === emp.candidateId);
          const recovery = Math.round((candRef?.hireCostTry ?? 65_000) * 0.35);
          cashDeltaTotal += recovery;
          firedIds.add(emp.id);
          firedCandIds.add(emp.candidateId);
          fired += 1;
          const reasonTr = hitLossStreak
            ? `Üst üste ${emp.consecutiveLosses} gün zarar nedeniyle otomatik kovuldu`
            : hitLowMorale
            ? `Düşük moral (%${emp.morale}) nedeniyle sözleşmesi feshedildi`
            : `Başarı oranı (%${Math.round(realizedWr)}) eşik (%${hr.minWinRateThreshold}) altında kaldı`;
          const reasonEn = hitLossStreak
            ? `Auto-fired after ${emp.consecutiveLosses} consecutive losing days`
            : hitLowMorale
            ? `Auto-fired due to low morale (${emp.morale}%)`
            : `Auto-fired: win-rate (${Math.round(realizedWr)}%) below ${hr.minWinRateThreshold}%`;
          newLogs.push({
            id: `hrlog_fire_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            type: 'fire',
            employeeName: emp.name,
            role: emp.role,
            reasonTr,
            reasonEn,
            cashDeltaTry: recovery,
            day: cur.day,
            timestamp: Date.now(),
          });
        } else {
          remainingEmployees.push(emp);
        }
      }

      // 2. Auto-hire / Auto-replace up to targetTeamSize
      const shouldHire = hr.autoHireEnabled || (hr.autoReplaceFired && fired > 0);
      const nextEmployees = [...remainingEmployees];
      if (shouldHire && nextEmployees.length < hr.targetTeamSize) {
        const slots = Math.min(
          opts?.maxHires ?? hr.targetTeamSize,
          hr.targetTeamSize - nextEmployees.length
        );
        let spendable = Math.max(0, cur.cashTry + cashDeltaTotal - hr.reserveCashTry);
        const activeCandIds = new Set(nextEmployees.map((e) => e.candidateId));
        const candidates = EMPLOYEE_CANDIDATES.filter(
          (c) => !activeCandIds.has(c.id) && !firedCandIds.has(c.id)
        ).sort((a, b) => {
          if (hr.hiringStrategy === 'best_winrate') {
            return b.baseWinRate - a.baseWinRate || a.hireCostTry - b.hireCostTry;
          }
          if (hr.hiringStrategy === 'lowest_cost') {
            return a.hireCostTry - b.hireCostTry || b.baseWinRate - a.baseWinRate;
          }
          const scoreA = a.baseWinRate / Math.sqrt(Math.max(1, a.hireCostTry));
          const scoreB = b.baseWinRate / Math.sqrt(Math.max(1, b.hireCostTry));
          return scoreB - scoreA;
        });

        for (const cand of candidates) {
          if (hired >= slots) break;
          if (cand.hireCostTry > spendable) continue;
          spendable -= cand.hireCostTry;
          cashDeltaTotal -= cand.hireCostTry;
          xpGain += Math.round(120 * (cur.adminConfig?.xpMultiplier ?? 1));
          const isReplacement = fired > 0 && hired < fired;
          nextEmployees.push({
            id: `emp_auto_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            candidateId: cand.id,
            name: cand.name,
            role: cand.role,
            specialty: cand.specialty,
            dailySalaryTry: cand.dailySalaryTry,
            winRate: cand.baseWinRate,
            morale: 82,
            avatarColor: cand.avatarColor,
            allocatedCapitalTry: Math.max(150_000, cand.hireCostTry * 2),
            totalPnlTry: 0,
            lastTradePnlTry: 0,
            lastTradeSummary: 'Otomatik İK tarafından işe alındı',
            tradesExecuted: 0,
            winningTrades: 0,
            pendingBonusTry: 0,
            bonusesPaidTry: 0,
            consecutiveLosses: 0,
            hiredAt: Date.now(),
          });
          hired += 1;
          newLogs.push({
            id: `hrlog_hire_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            type: isReplacement ? 'replace' : 'hire',
            employeeName: cand.name,
            role: cand.role,
            reasonTr: isReplacement
              ? `Kovulan personelin yerine otomatik alındı (%${cand.baseWinRate} başarı)`
              : `Hedef kadro (${hr.targetTeamSize}) için otomatik işe alındı (%${cand.baseWinRate} başarı)`,
            reasonEn: isReplacement
              ? `Auto-hired to replace terminated staff (${cand.baseWinRate}% win-rate)`
              : `Auto-recruited toward target team (${hr.targetTeamSize}) (${cand.baseWinRate}% win-rate)`,
            cashDeltaTry: -cand.hireCostTry,
            day: cur.day,
            timestamp: Date.now(),
          });
        }
      }

      if (hired === 0 && fired === 0) {
        if (!opts?.silent) {
          pushToast(
            'Otomatik İK Denetimi Tamam',
            nextEmployees.length >= hr.targetTeamSize
              ? `Kadro hedefi (${nextEmployees.length}/${hr.targetTeamSize}) dolu ve tüm personel performans eşiğinin üzerinde.`
              : `Kasa rezervi (${formatMoney(hr.reserveCashTry, cur.currency, cur.usdTryRate, true)}) korunduğu için yeni alım bekleniyor.`,
            'info'
          );
        }
        return { hired: 0, fired: 0 };
      }

      setState((prev) => ({
        ...prev,
        cashTry: Math.max(0, prev.cashTry + cashDeltaTotal),
        xp: prev.xp + xpGain,
        employees: nextEmployees,
        consultingContracts:
          firedIds.size > 0
            ? prev.consultingContracts.map((c) =>
                c.assignedEmployeeId && firedIds.has(c.assignedEmployeeId)
                  ? { ...c, assignedEmployeeId: null }
                  : c
              )
            : prev.consultingContracts,
        corporateMissions:
          firedIds.size > 0
            ? (prev.corporateMissions ?? []).map((m) =>
                m.assignedEmployeeId && firedIds.has(m.assignedEmployeeId)
                  ? { ...m, assignedEmployeeId: null, status: 'open' }
                  : m
              )
            : prev.corporateMissions,
        hrLogs: [...newLogs, ...(prev.hrLogs ?? [])].slice(0, 50),
      }));

      if (hired > 0) {
        playFeedbackTone('win', cur.soundEnabled);
      } else {
        playFeedbackTone('sell', cur.soundEnabled);
      }

      if (!opts?.silent || hired > 0 || fired > 0) {
        pushToast(
          'Otomatik İK Aksiyonu Gerçekleşti',
          `${hired > 0 ? `+${hired} otomatik işe alım` : ''}${hired > 0 && fired > 0 ? ' · ' : ''}${
            fired > 0 ? `${fired} personel kovuldu` : ''
          } (Kadro: ${nextEmployees.length}/${hr.targetTeamSize})`,
          hired > 0 ? 'success' : 'info'
        );
      }

      return { hired, fired };
    },
    [pushToast]
  );

  const runAutoHrCycleNow = useCallback(() => {
    return executeAutoHrPass({ silent: false, maxHires: EMPLOYEE_CANDIDATES.length });
  }, [executeAutoHrPass]);

  // Live Background Automated HR Pulse (every 15 seconds — auto-hires & auto-fires smoothly)
  useEffect(() => {
    const hrTimer = setInterval(() => {
      const cur = stateRef.current;
      if (!cur.hrSettings?.autoHireEnabled && !cur.hrSettings?.autoFireUnderperformers) return;
      executeAutoHrPass({ silent: true, maxHires: 1 });
    }, 15_000);
    return () => clearInterval(hrTimer);
  }, [executeAutoHrPass]);

  // =========================================================================
  // CASHFLOW VENTURES & FLASH ARBITRAGE WEALTH ENGINES
  // =========================================================================
  const upgradeVenture = useCallback(
    (ventureId: string) => {
      const cur = stateRef.current;
      const def = CASHFLOW_VENTURES.find((v) => v.id === ventureId);
      if (!def) return false;
      const current = cur.ownedVentures?.[ventureId];
      const currentLevel = current?.level ?? 0;
      const cost = getVentureUpgradeCost(def.baseCostTry, currentLevel);
      if (cur.cashTry < cost) {
        pushToast('Yetersiz Bakiye', `${def.nameTr} yatırımı için ${formatMoney(cost, cur.currency, cur.usdTryRate, true)} gerekli.`, 'error');
        return false;
      }
      const now = Date.now();
      setState((prev) => {
        const prevEntry = prev.ownedVentures?.[ventureId];
        return {
          ...prev,
          cashTry: prev.cashTry - cost,
          xp: prev.xp + Math.round(90 * (prev.adminConfig?.xpMultiplier ?? 1)),
          ownedVentures: {
            ...(prev.ownedVentures ?? {}),
            [ventureId]: {
              level: (prevEntry?.level ?? 0) + 1,
              lastCollectedAt: prevEntry?.lastCollectedAt ?? now,
              hasManager: prevEntry?.hasManager ?? false,
              totalEarnedTry: prevEntry?.totalEarnedTry ?? 0,
            },
          },
        };
      });
      playFeedbackTone('profit', cur.soundEnabled);
      pushToast(
        `${def.nameTr} Seviye ${currentLevel + 1}!`,
        `Anlık nakit akışı +${formatMoney(getVentureIncomePerMin(def.baseIncomePerMinTry, currentLevel + 1), cur.currency, cur.usdTryRate, true)}/dk oldu.`,
        'success'
      );
      return true;
    },
    [pushToast]
  );

  const collectVentureCash = useCallback(
    (ventureId: string): number => {
      const cur = stateRef.current;
      const def = CASHFLOW_VENTURES.find((v) => v.id === ventureId);
      const entry = cur.ownedVentures?.[ventureId];
      if (!def || !entry || entry.level <= 0) return 0;
      const now = Date.now();
      const elapsedMin = Math.min(240, Math.max(0, (now - entry.lastCollectedAt) / 60_000));
      const mult = cur.adminConfig?.passiveIncomeMultiplier ?? 1;
      const earned = Math.round(getVentureIncomePerMin(def.baseIncomePerMinTry, entry.level) * elapsedMin * mult);
      if (earned <= 0) return 0;

      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry + earned,
        xp: prev.xp + Math.round(25 * (prev.adminConfig?.xpMultiplier ?? 1)),
        ownedVentures: {
          ...(prev.ownedVentures ?? {}),
          [ventureId]: {
            ...entry,
            lastCollectedAt: now,
            totalEarnedTry: entry.totalEarnedTry + earned,
          },
        },
      }));
      playFeedbackTone('profit', cur.soundEnabled);
      pushToast(
        `${def.nameTr} Kârı Toplandı`,
        `+${formatMoney(earned, cur.currency, cur.usdTryRate, true)} kasana aktarıldı!`,
        'success'
      );
      return earned;
    },
    [pushToast]
  );

  const collectAllVentures = useCallback((): number => {
    const cur = stateRef.current;
    const now = Date.now();
    const mult = cur.adminConfig?.passiveIncomeMultiplier ?? 1;
    let totalEarned = 0;
    const nextVentures = { ...(cur.ownedVentures ?? {}) };

    for (const def of CASHFLOW_VENTURES) {
      const entry = nextVentures[def.id];
      if (!entry || entry.level <= 0) continue;
      const elapsedMin = Math.min(240, Math.max(0, (now - entry.lastCollectedAt) / 60_000));
      const earned = Math.round(getVentureIncomePerMin(def.baseIncomePerMinTry, entry.level) * elapsedMin * mult);
      if (earned > 0) {
        totalEarned += earned;
        nextVentures[def.id] = {
          ...entry,
          lastCollectedAt: now,
          totalEarnedTry: entry.totalEarnedTry + earned,
        };
      }
    }
    if (totalEarned <= 0) {
      pushToast('Henüz Kasa Dolmadı', 'Girişimlerin birkaç saniye içinde kâr biriktirecek.', 'info');
      return 0;
    }

    setState((prev) => ({
      ...prev,
      cashTry: prev.cashTry + totalEarned,
      xp: prev.xp + Math.round(60 * (prev.adminConfig?.xpMultiplier ?? 1)),
      ownedVentures: nextVentures,
    }));
    playFeedbackTone('win', cur.soundEnabled);
    pushToast(
      'Tüm Girişim Kasaları Toplandı!',
      `+${formatMoney(totalEarned, cur.currency, cur.usdTryRate, true)} anında nakit hesabında!`,
      'gold'
    );
    return totalEarned;
  }, [pushToast]);

  const hireVentureManager = useCallback(
    (ventureId: string) => {
      const cur = stateRef.current;
      const def = CASHFLOW_VENTURES.find((v) => v.id === ventureId);
      const entry = cur.ownedVentures?.[ventureId];
      if (!def || !entry || entry.level <= 0) return false;
      if (entry.hasManager) return false;
      if (cur.cashTry < def.managerCostTry) {
        pushToast('Yetersiz Bakiye', `Oto-Yönetici için ${formatMoney(def.managerCostTry, cur.currency, cur.usdTryRate, true)} gerekli.`, 'error');
        return false;
      }
      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry - def.managerCostTry,
        xp: prev.xp + Math.round(150 * (prev.adminConfig?.xpMultiplier ?? 1)),
        ownedVentures: {
          ...(prev.ownedVentures ?? {}),
          [ventureId]: {
            ...entry,
            hasManager: true,
          },
        },
      }));
      playFeedbackTone('win', cur.soundEnabled);
      pushToast(
        `${def.nameTr} Oto-Yönetici Atandı!`,
        `Artık kârlar her 10 saniyede bir otomatik olarak kasana akacak.`,
        'gold'
      );
      return true;
    },
    [pushToast]
  );

  const claimFlashArbitrageDeal = useCallback(
    (title: string, investTry: number, profitTry: number): boolean => {
      const cur = stateRef.current;
      if (cur.cashTry < investTry) {
        pushToast(
          'Yetersiz Sermaye',
          `Bu flaş arbitraj fırsatı için kasanda en az ${formatMoney(investTry, cur.currency, cur.usdTryRate, true)} bulunmalı.`,
          'error'
        );
        return false;
      }
      const nextStreak = Math.min(20, (cur.comboStreak ?? 1) + 1);
      const streakBonus = Math.round(profitTry * (1 + (nextStreak - 1) * 0.04));
      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry + streakBonus,
        xp: prev.xp + Math.round(85 * (prev.adminConfig?.xpMultiplier ?? 1)),
        flashDealsClaimed: (prev.flashDealsClaimed ?? 0) + 1,
        comboStreak: nextStreak,
      }));
      playFeedbackTone('win', cur.soundEnabled);
      pushToast(
        `Flaş Arbitraj Yakalandı! (${nextStreak}x Seri)`,
        `${title} → +${formatMoney(streakBonus, cur.currency, cur.usdTryRate, true)} anlık kâr!`,
        'gold'
      );
      return true;
    },
    [pushToast]
  );

  // Auto-Manager passive collector for managed Cashflow Ventures (every 10 seconds)
  useEffect(() => {
    const timer = setInterval(() => {
      const cur = stateRef.current;
      const ventures = cur.ownedVentures ?? {};
      const now = Date.now();
      const mult = cur.adminConfig?.passiveIncomeMultiplier ?? 1;
      let autoEarned = 0;
      let changed = false;
      const nextVentures = { ...ventures };

      for (const def of CASHFLOW_VENTURES) {
        const entry = nextVentures[def.id];
        if (!entry || entry.level <= 0 || !entry.hasManager) continue;
        const elapsedMin = Math.min(240, Math.max(0, (now - entry.lastCollectedAt) / 60_000));
        const earned = Math.round(getVentureIncomePerMin(def.baseIncomePerMinTry, entry.level) * elapsedMin * mult);
        if (earned > 0) {
          autoEarned += earned;
          changed = true;
          nextVentures[def.id] = {
            ...entry,
            lastCollectedAt: now,
            totalEarnedTry: entry.totalEarnedTry + earned,
          };
        }
      }
      if (changed && autoEarned > 0) {
        setState((prev) => ({
          ...prev,
          cashTry: prev.cashTry + autoEarned,
          ownedVentures: nextVentures,
        }));
      }
    }, 10_000);
    return () => clearInterval(timer);
  }, []);

  // =========================================================================
  // ULTRA-ADVANCED MASTER ADMIN PANEL ACTIONS
  // =========================================================================
  const updateAdminConfig = useCallback(
    (patch: Partial<AdminConfig>) => {
      setState((prev) => {
        const nextConfig: AdminConfig = {
          ...prev.adminConfig,
          ...patch,
          modulesEnabled: {
            ...prev.adminConfig.modulesEnabled,
            ...(patch.modulesEnabled ?? {}),
          },
          customPriceOverrides:
            patch.customPriceOverrides !== undefined
              ? patch.customPriceOverrides
              : prev.adminConfig.customPriceOverrides,
        };
        return {
          ...prev,
          usdTryRate:
            patch.usdTryOverride && patch.usdTryOverride > 1
              ? patch.usdTryOverride
              : prev.usdTryRate,
          adminConfig: nextConfig,
        };
      });
      pushToast('Admin Ayarı Uygulandı', 'Platform parametreleri canlı olarak güncellendi.', 'success');
    },
    [pushToast]
  );

  const adminPatchState = useCallback(
    (patch: Partial<PlayerState>) => {
      setState((prev) => ({
        ...prev,
        ...patch,
      }));
      pushToast('Admin Verisi Güncellendi', 'Oyuncu ve ekonomi değerleri anlık işlendi.', 'gold');
    },
    [pushToast]
  );

  const adminOverridePrice = useCallback(
    (symbol: string, priceTry: number | null) => {
      setState((prev) => {
        const nextOverrides = { ...(prev.adminConfig?.customPriceOverrides ?? {}) };
        if (priceTry === null || priceTry <= 0) {
          delete nextOverrides[symbol];
        } else {
          nextOverrides[symbol] = priceTry;
        }
        return {
          ...prev,
          adminConfig: {
            ...prev.adminConfig,
            customPriceOverrides: nextOverrides,
          },
        };
      });
      if (priceTry && priceTry > 0) {
        setMarkets((prev) =>
          prev.map((m) =>
            m.symbol === symbol
              ? {
                  ...m,
                  priceTry,
                  change24h: ((priceTry - m.basePriceTry) / Math.max(0.0001, m.basePriceTry)) * 100,
                  high24h: Math.max(m.high24h, priceTry),
                  low24h: Math.min(m.low24h, priceTry),
                  sparkline: [...m.sparkline.slice(1), priceTry],
                }
              : m
          )
        );
        pushToast(`Fiyat Müdahalesi: ${symbol}`, `Yeni anlık fiyat uygulandı.`, 'gold', symbol);
      } else {
        pushToast(`Fiyat Kilidi Kaldırıldı: ${symbol}`, 'Gerçek piyasa akışına dönüldü.', 'info', symbol);
      }
    },
    [pushToast]
  );

  const adminAddCustomPair = useCallback(
    (payload: {
      symbol: string;
      name: string;
      priceTry: number;
      category: MarketCategory;
      sector: string;
      maxLeverage: number;
      binanceSymbol?: string;
    }) => {
      const sym = payload.symbol.trim().toUpperCase();
      if (!sym || payload.priceTry <= 0) return false;
      const newInst: MarketInstrument = {
        symbol: sym,
        binanceSymbol: payload.binanceSymbol?.trim().toUpperCase() || undefined,
        name: payload.name.trim() || `${sym} Market`,
        category: payload.category,
        sector: payload.sector.trim() || 'Admin Özel',
        priceTry: payload.priceTry,
        basePriceTry: payload.priceTry,
        change24h: 0,
        high24h: payload.priceTry * 1.03,
        low24h: payload.priceTry * 0.97,
        volume24h: 25_000_000,
        volatility: 0.035,
        maxLeverage: Math.max(1, Math.min(250, payload.maxLeverage)),
        riskScore: 5,
        sparkline: Array(16).fill(payload.priceTry),
        isLiveSynced: Boolean(payload.binanceSymbol),
      };
      setMarkets((prev) => {
        const filtered = prev.filter((m) => m.symbol !== sym);
        return [newInst, ...filtered];
      });
      pushToast(`Yeni Parite Eklendi: ${sym}`, `${newInst.name} borsada işlem görmeye başladı.`, 'success', sym);
      return true;
    },
    [pushToast]
  );

  const adminTriggerInstantPayday = useCallback(() => {
    const cur = stateRef.current;
    const payout = Math.max(50_000, earningsBreakdown.dailyPassiveTotalTry);
    setState((prev) => ({
      ...prev,
      day: prev.day + 1,
      cashTry: prev.cashTry + payout,
    }));
    playFeedbackTone('win', cur.soundEnabled);
    pushToast(
      `Admin Gün Atlatma · Gün ${cur.day + 1}`,
      `+${formatMoney(payout, cur.currency, cur.usdTryRate, true)} pasif gelir kasaya aktarıldı.`,
      'gold'
    );
  }, [earningsBreakdown.dailyPassiveTotalTry, pushToast]);

  const adminUnlockAllEmpire = useCallback(() => {
    const allCompanies: Record<string, number> = {};
    for (const comp of COMPANY_ASSETS) allCompanies[comp.id] = 5;

    setState((prev) => ({
      ...prev,
      subscriptionTier: 'vip',
      officeLevel: 6,
      creditScore: 1000,
      ownedCompanies: allCompanies,
    }));
    playFeedbackTone('win', stateRef.current.soundEnabled);
    pushToast(
      'Admin Tam Yetki Açıldı!',
      'VIP üyelik, 6. seviye genel merkez ve tüm şirketler 5. seviyeden açıldı.',
      'gold'
    );
  }, [pushToast]);

  const syncFullBinanceUniverse = useCallback(async () => {
    const existing = new Set(marketsRef.current.map((m) => m.symbol));
    const res = await fetchAllBinanceUsdtInstruments(stateRef.current.usdTryRate, existing);
    if (!res) {
      pushToast('Canlı Piyasa Bağlantısı Bekleniyor', 'Küresel 24 saatlik kripto akışına şu an erişilemedi.', 'error');
      return 0;
    }
    const effectiveRate = stateRef.current.adminConfig?.usdTryOverride ?? res.usdtTry ?? stateRef.current.usdTryRate;
    setMarkets((prev) => {
      const updated = prev.map((m) => {
        if (!m.binanceSymbol) return m;
        const tk = res.liveMap[m.binanceSymbol];
        if (!tk) return m;
        const lastUsd = parseFloat(tk.lastPrice);
        if (!Number.isFinite(lastUsd) || lastUsd <= 0) return m;
        const priceTry = lastUsd * effectiveRate;
        return {
          ...m,
          priceTry,
          change24h: parseFloat(tk.priceChangePercent) || m.change24h,
          high24h: (parseFloat(tk.highPrice) || lastUsd) * effectiveRate,
          low24h: (parseFloat(tk.lowPrice) || lastUsd) * effectiveRate,
          volume24h: (parseFloat(tk.quoteVolume) || 1_000_000) * effectiveRate,
          isLiveSynced: true,
        };
      });
      const existingSet = new Set(updated.map((x) => x.symbol));
      const additions = res.newInstruments.filter((ni) => !existingSet.has(ni.symbol));
      return additions.length > 0 ? [...updated, ...additions] : updated;
    });
    setBinanceConnected(true);
    pushToast(
      `Küresel Kripto Evreni Senkronize Edildi`,
      `${res.totalBinanceUsdtPairs} canlı USDT paritesi 1:1 gerçek fiyatlarla borsaya yüklendi!`,
      'success'
    );
    return res.totalBinanceUsdtPairs;
  }, [pushToast]);

  // ============================================================================
  // ZncFinance Borsa A.Ş. — Advanced Brokerage & Exchange Company Actions
  // ============================================================================
  const establishZncFinance = useCallback(() => {
    const cur = stateRef.current;
    if (cur.zncFinance?.established) return;
    if (cur.cashTry < ZNC_ESTABLISH_COST_TRY) {
      pushToast(
        'Yetersiz Kuruluş Sermayesi',
        `ZncFinance Borsa A.Ş. kuruluşu için ${formatMoney(ZNC_ESTABLISH_COST_TRY, cur.currency, cur.usdTryRate, true)} gereklidir.`,
        'error',
        undefined,
        { senderName: 'ZncFinance Borsa A.Ş.', category: 'znc', force: true }
      );
      return;
    }
    const welcomeMail: InboxEmail = {
      id: `mail_znc_launch_${Date.now()}`,
      senderName: 'ZncFinance Borsa A.Ş.',
      senderRole: 'Genel Müdürlük · SPK Lisans Ofisi',
      subject: 'ZncFinance Borsa A.Ş. Resmen Faaliyete Geçti!',
      category: 'balance',
      body: `Tebrikler ${cur.playerName}! SPK Tip-1 Aracı Kurum lisansınız onaylandı ve ZncFinance Borsa A.Ş. emir eşleştirme motoru devreye alındı. İlk 640 yatırımcınız hesap açtı; masalarınızı yükselterek günlük komisyon gelirinizi katlayabilirsiniz.`,
      metrics: [
        { label: 'Lisans Seviyesi', value: 'SPK Tip-1 Aracı Kurum', positive: true },
        { label: 'Komisyon Oranı', value: '%0.18 (18 bps)', positive: true },
      ],
      timestamp: Date.now(),
      read: false,
    };
    setState((prev) => ({
      ...prev,
      cashTry: prev.cashTry - ZNC_ESTABLISH_COST_TRY,
      xp: prev.xp + 350,
      creditScore: Math.min(999, prev.creditScore + 25),
      zncFinance: {
        ...(prev.zncFinance ?? createInitialZncFinanceState()),
        established: true,
        companyName: 'ZncFinance Borsa A.Ş.',
      },
      inboxEmails: [welcomeMail, ...prev.inboxEmails].slice(0, 30),
    }));
    playFeedbackTone('buy', cur.soundEnabled);
    pushToast(
      'ZncFinance Borsa A.Ş. Kuruldu!',
      'Kendi borsa ve aracı kurum şirketiniz artık her gün komisyon geliri üretiyor.',
      'gold',
      undefined,
      { senderName: 'ZncFinance Borsa A.Ş.', category: 'znc' }
    );
  }, [pushToast]);

  const upgradeZncLicense = useCallback(() => {
    const cur = stateRef.current;
    const znc = cur.zncFinance ?? createInitialZncFinanceState();
    if (!znc.established) return;
    const nextTier = ZNC_LICENSE_TIERS.find((t) => t.tier === znc.licenseTier + 1);
    if (!nextTier) return;
    if (cur.cashTry < nextTier.upgradeCostTry) {
      pushToast(
        'Yetersiz Sermaye',
        `${nextTier.nameTr} lisansı için ${formatMoney(nextTier.upgradeCostTry, cur.currency, cur.usdTryRate, true)} gerekli.`,
        'error',
        undefined,
        { senderName: 'ZncFinance Borsa A.Ş.', category: 'znc', force: true }
      );
      return;
    }
    setState((prev) => ({
      ...prev,
      cashTry: prev.cashTry - nextTier.upgradeCostTry,
      xp: prev.xp + 500 * nextTier.tier,
      creditScore: Math.min(999, prev.creditScore + 30),
      zncFinance: {
        ...prev.zncFinance,
        licenseTier: nextTier.tier,
        reputationScore: Math.min(100, prev.zncFinance.reputationScore + 10),
        activeTraders: Math.min(nextTier.traderCap, Math.round(prev.zncFinance.activeTraders * 1.45 + 450)),
      },
    }));
    playFeedbackTone('buy', cur.soundEnabled);
    pushToast(
      `ZncFinance Lisans Yükseltildi!`,
      `${nextTier.nameTr} yetkisi aktif — işlem hacmi ve müşteri kapasitesi katlandı.`,
      'gold',
      undefined,
      { senderName: 'ZncFinance Borsa A.Ş.', category: 'znc' }
    );
  }, [pushToast]);

  const upgradeZncDesk = useCallback(
    (deskId: ZncDeskId) => {
      const cur = stateRef.current;
      const znc = cur.zncFinance ?? createInitialZncFinanceState();
      if (!znc.established) return;
      const def = ZNC_DESKS.find((d) => d.id === deskId);
      if (!def) return;
      const currentLvl = znc.desks?.[deskId] ?? 0;
      if (currentLvl >= def.maxLevel) return;
      const cost = getZncDeskUpgradeCost(def.baseCostTry, currentLvl);
      if (cur.cashTry < cost) {
        pushToast(
          'Yetersiz Nakit',
          `${def.nameTr} Sv.${currentLvl + 1} için ${formatMoney(cost, cur.currency, cur.usdTryRate, true)} gerekli.`,
          'error',
          undefined,
          { senderName: 'ZncFinance Borsa A.Ş.', category: 'znc', force: true }
        );
        return;
      }
      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry - cost,
        xp: prev.xp + 120 + currentLvl * 35,
        zncFinance: {
          ...prev.zncFinance,
          desks: {
            ...prev.zncFinance.desks,
            [deskId]: currentLvl + 1,
          },
          reputationScore: Math.min(100, prev.zncFinance.reputationScore + 2),
        },
      }));
      playFeedbackTone('buy', cur.soundEnabled);
      pushToast(
        `${def.nameTr} → Sv.${currentLvl + 1}`,
        `ZncFinance günlük işlem hacmi ve aracılık komisyon geliri yükseltildi.`,
        'success',
        undefined,
        { senderName: 'ZncFinance Borsa A.Ş.', category: 'znc' }
      );
    },
    [pushToast]
  );

  const setZncCommissionBps = useCallback((bps: number) => {
    const clamped = Math.max(5, Math.min(50, Math.round(bps)));
    setState((prev) => ({
      ...prev,
      zncFinance: {
        ...(prev.zncFinance ?? createInitialZncFinanceState()),
        commissionBps: clamped,
      },
    }));
  }, []);

  const runZncMarketingCampaign = useCallback(() => {
    const cur = stateRef.current;
    const znc = cur.zncFinance ?? createInitialZncFinanceState();
    if (!znc.established) return;
    const cost = Math.round(95_000 * znc.licenseTier);
    if (cur.cashTry < cost) {
      pushToast(
        'Yetersiz Kampanya Bütçesi',
        `Reklam kampanyası için ${formatMoney(cost, cur.currency, cur.usdTryRate, true)} gerekli.`,
        'error',
        undefined,
        { senderName: 'ZncFinance Borsa A.Ş.', category: 'znc', force: true }
      );
      return;
    }
    const zCalc = calculateZncFinanceMetrics(znc);
    const addedTraders = Math.round(350 * znc.licenseTier + Math.random() * 250);
    setState((prev) => ({
      ...prev,
      cashTry: prev.cashTry - cost,
      xp: prev.xp + 110,
      zncFinance: {
        ...prev.zncFinance,
        activeTraders: Math.min(zCalc.licenseDef.traderCap, prev.zncFinance.activeTraders + addedTraders),
        reputationScore: Math.min(100, prev.zncFinance.reputationScore + 4),
        lastCampaignDay: prev.day,
      },
    }));
    playFeedbackTone('buy', cur.soundEnabled);
    pushToast(
      `+${addedTraders.toLocaleString('tr-TR')} Yeni Yatırımcı Katıldı`,
      'ZncFinance Borsa A.Ş. global tanıtım kampanyası başarıyla tamamlandı.',
      'success',
      undefined,
      { senderName: 'ZncFinance Borsa A.Ş.', category: 'znc' }
    );
  }, [pushToast]);

  const collectZncFinanceDividends = useCallback(() => {
    const cur = stateRef.current;
    const vault = Math.round(cur.zncFinance?.accumulatedFeesTry ?? 0);
    if (vault <= 0) return;
    setState((prev) => ({
      ...prev,
      cashTry: prev.cashTry + vault,
      xp: prev.xp + 65,
      zncFinance: {
        ...prev.zncFinance,
        accumulatedFeesTry: 0,
      },
    }));
    playFeedbackTone('profit', cur.soundEnabled);
    pushToast(
      'ZncFinance Temettü Tahsil Edildi',
      `+${formatMoney(vault, cur.currency, cur.usdTryRate, true)} birikmiş borsa komisyon kârı ana kasanıza aktarıldı.`,
      'gold',
      undefined,
      { senderName: 'ZncFinance Borsa A.Ş.', category: 'znc' }
    );
  }, [pushToast]);

  // ============================================================================
  // Deep Institutional Brokerage Governance Actions (GM, Team, Listing/Delisting)
  // ============================================================================
  const appointBrokerageManager = useCallback(
    (managerId: BrokerageManagerId | null) => {
      const cur = stateRef.current;
      const znc = hydrateZncFinanceState(cur.zncFinance);
      if (!znc.established) return;
      if (managerId === null) {
        const prevGm = BROKERAGE_MANAGERS.find((m) => m.id === znc.generalManagerId);
        setState((prev) => {
          const safe = hydrateZncFinanceState(prev.zncFinance);
          const log: BrokerageActivityLog = {
            id: `log_gm_fire_${Date.now()}`,
            day: prev.day,
            actor: prev.playerName,
            role: 'Yönetim Kurulu Başkanı',
            actionTr: `${prevGm?.name ?? 'Genel Müdür'} görevden alındı. Kurum doğrudan kontrolünüzde.`,
            actionEn: `Dismissed ${prevGm?.name ?? 'General Manager'}. Exchange under direct board control.`,
            tone: 'warning',
            timestamp: Date.now(),
          };
          return {
            ...prev,
            zncFinance: {
              ...safe,
              generalManagerId: null,
              activityLog: [log, ...(safe.activityLog ?? [])].slice(0, 35),
            },
          };
        });
        return;
      }
      const gm = BROKERAGE_MANAGERS.find((m) => m.id === managerId);
      if (!gm) return;
      if (cur.cashTry < gm.hireCostTry) {
        pushToast(
          'Yetersiz İmza Bütçesi',
          `${gm.name} ataması için ${formatMoney(gm.hireCostTry, cur.currency, cur.usdTryRate, true)} gerekli.`,
          'error',
          undefined,
          { senderName: 'Aracı Kurum İK', category: 'znc', force: true }
        );
        return;
      }
      setState((prev) => {
        const safe = hydrateZncFinanceState(prev.zncFinance);
        const log: BrokerageActivityLog = {
          id: `log_gm_hire_${Date.now()}`,
          day: prev.day,
          actor: gm.name,
          role: 'Yeni Genel Müdür',
          actionTr: `${gm.name} Aracı Kurum Genel Müdürü olarak atandı (${gm.specialtyTr}).`,
          actionEn: `${gm.name} appointed Managing Director (${gm.specialtyEn}).`,
          tone: 'success',
          timestamp: Date.now(),
        };
        return {
          ...prev,
          cashTry: prev.cashTry - gm.hireCostTry,
          xp: prev.xp + 220,
          zncFinance: {
            ...safe,
            generalManagerId: managerId,
            reputationScore: Math.min(100, safe.reputationScore + 5),
            activityLog: [log, ...(safe.activityLog ?? [])].slice(0, 35),
          },
        };
      });
      playFeedbackTone('buy', cur.soundEnabled);
      pushToast(
        `${gm.name} Genel Müdür Atandı`,
        'Otonom yönetim, listeleme denetimi ve hacim çarpanları devreye alındı.',
        'gold',
        undefined,
        { senderName: 'Aracı Kurum Genel Merkezi', category: 'znc' }
      );
    },
    [pushToast]
  );

  const toggleBrokerageAutoManage = useCallback((enabled: boolean) => {
    setState((prev) => {
      const safe = hydrateZncFinanceState(prev.zncFinance);
      const log: BrokerageActivityLog = {
        id: `log_auto_${Date.now()}`,
        day: prev.day,
        actor: prev.playerName,
        role: 'Yönetim Kurulu Başkanı',
        actionTr: enabled
          ? 'Genel Müdür Otonom Yönetim Modu AÇILDI — riskli varlıklar ve kaliteli başvurular otomatik işlenecek.'
          : 'Otonom Yönetim Modu KAPATILDI — tüm listeleme ve delist kararları manuel onayınızda.',
        actionEn: enabled
          ? 'Executive Auto-Pilot ENABLED — risky assets & verified listings handled automatically.'
          : 'Executive Auto-Pilot DISABLED — all listing/delisting decisions require manual sign-off.',
        tone: 'info',
        timestamp: Date.now(),
      };
      return {
        ...prev,
        zncFinance: {
          ...safe,
          autoManageEnabled: enabled,
          activityLog: [log, ...(safe.activityLog ?? [])].slice(0, 35),
        },
      };
    });
  }, []);

  const setBrokeragePolicyStance = useCallback((stance: BrokeragePolicyStance) => {
    setState((prev) => {
      const safe = hydrateZncFinanceState(prev.zncFinance);
      return {
        ...prev,
        zncFinance: {
          ...safe,
          policyStance: stance,
        },
      };
    });
  }, []);

  const hireOrUpgradeBrokerageDirector = useCallback(
    (role: BrokerageDirectorRole) => {
      const cur = stateRef.current;
      const znc = hydrateZncFinanceState(cur.zncFinance);
      if (!znc.established) return;
      const def = BROKERAGE_DIRECTORS.find((d) => d.role === role);
      if (!def) return;
      const curLvl = znc.directors?.[role] ?? 0;
      if (curLvl >= def.maxLevel) return;
      const cost = getDirectorUpgradeCost(def.baseHireCostTry, curLvl);
      if (cur.cashTry < cost) {
        pushToast(
          'Yetersiz Bütçe',
          `${def.titleTr} ataması/terfisi için ${formatMoney(cost, cur.currency, cur.usdTryRate, true)} gerekli.`,
          'error',
          undefined,
          { senderName: 'Aracı Kurum İK', category: 'znc', force: true }
        );
        return;
      }
      setState((prev) => {
        const safe = hydrateZncFinanceState(prev.zncFinance);
        const nextLvl = (safe.directors?.[role] ?? 0) + 1;
        const log: BrokerageActivityLog = {
          id: `log_dir_${role}_${Date.now()}`,
          day: prev.day,
          actor: def.nameTr,
          role: def.titleTr,
          actionTr:
            curLvl === 0
              ? `${def.nameTr}, ${def.titleTr} olarak göreve başladı (Sv.1).`
              : `${def.nameTr} (${def.titleTr}) Sv.${nextLvl} seviyesine terfi ettirildi.`,
          actionEn:
            curLvl === 0
              ? `${def.nameEn} appointed as ${def.titleEn} (Lv.1).`
              : `${def.nameEn} promoted to Lv.${nextLvl}.`,
          tone: 'success',
          timestamp: Date.now(),
        };
        return {
          ...prev,
          cashTry: prev.cashTry - cost,
          xp: prev.xp + 140 + curLvl * 45,
          zncFinance: {
            ...safe,
            directors: {
              ...(safe.directors ?? { listing: 0, risk: 0, compliance: 0, cto: 0, vip: 0 }),
              [role]: nextLvl,
            },
            reputationScore: Math.min(100, safe.reputationScore + 3),
            complianceScore:
              role === 'compliance'
                ? Math.min(100, (safe.complianceScore ?? 82) + 6)
                : safe.complianceScore ?? 82,
            activityLog: [log, ...(safe.activityLog ?? [])].slice(0, 35),
          },
        };
      });
      playFeedbackTone('buy', cur.soundEnabled);
      pushToast(
        `${def.titleTr} → Sv.${curLvl + 1}`,
        `${def.nameTr} kurum ekibinde aktif yetkiyle çalışıyor.`,
        'success',
        undefined,
        { senderName: 'Aracı Kurum Genel Merkezi', category: 'znc' }
      );
    },
    [pushToast]
  );

  const dismissBrokerageDirector = useCallback((role: BrokerageDirectorRole) => {
    const def = BROKERAGE_DIRECTORS.find((d) => d.role === role);
    setState((prev) => {
      const safe = hydrateZncFinanceState(prev.zncFinance);
      const log: BrokerageActivityLog = {
        id: `log_dir_fire_${role}_${Date.now()}`,
        day: prev.day,
        actor: prev.playerName,
        role: 'Yönetim Kurulu Başkanı',
        actionTr: `${def?.titleTr ?? role} kadrosu boşaltıldı.`,
        actionEn: `Vacated ${def?.titleEn ?? role} seat.`,
        tone: 'warning',
        timestamp: Date.now(),
      };
      return {
        ...prev,
        zncFinance: {
          ...safe,
          directors: {
            ...(safe.directors ?? { listing: 0, risk: 0, compliance: 0, cto: 0, vip: 0 }),
            [role]: 0,
          },
          activityLog: [log, ...(safe.activityLog ?? [])].slice(0, 35),
        },
      };
    });
  }, []);

  const approveListingApplication = useCallback(
    (applicationId: string) => {
      const cur = stateRef.current;
      const znc = hydrateZncFinanceState(cur.zncFinance);
      if (!znc.established) return;
      const app = (znc.listingQueue ?? []).find((a) => a.id === applicationId);
      if (!app) return;
      const metrics = calculateZncFinanceMetrics(znc);
      if (metrics.activeListedCount >= metrics.maxAssetSlots) {
        pushToast(
          'Listeleme Kapasitesi Dolu',
          `En fazla ${metrics.maxAssetSlots} aktif varlık listeleyebilirsiniz. Lisans yükseltin, Listeleme Direktörü atayın veya eski bir varlığı delist edin.`,
          'error',
          undefined,
          { senderName: 'Listeleme Komitesi', category: 'znc', force: true }
        );
        return;
      }

      const listingDirLvl = znc.directors?.listing ?? 0;
      const feeEarned = Math.round(
        app.listingFeeTry * (metrics.managerDef?.listingFeeMult ?? 1) * (1 + listingDirLvl * 0.12)
      );
      const isRisky = app.riskScore >= 65;

      setState((prev) => {
        const safe = hydrateZncFinanceState(prev.zncFinance);
        const remainingQueue = (safe.listingQueue ?? []).filter((a) => a.id !== applicationId);
        const newAsset: BrokerageListedAsset = {
          id: `la_${app.symbol}_${Date.now()}`,
          symbol: app.symbol,
          name: app.name,
          category: app.category,
          dailyVolumeTry: app.estDailyVolumeTry,
          liquidityScore: Math.max(25, Math.min(99, app.auditScore)),
          riskScore: app.riskScore,
          status: 'active',
          listedDay: prev.day,
        };
        const log: BrokerageActivityLog = {
          id: `log_list_${Date.now()}`,
          day: prev.day,
          actor: prev.playerName,
          role: 'Listeleme Komitesi',
          actionTr: `${app.symbol} (${app.name}) borsada LİSTELENDİ! +${formatMoney(feeEarned, prev.currency, prev.usdTryRate, true)} listeleme ücreti kasaya aktarıldı.${isRisky ? ' (Yüksek risk uyarısı!)' : ''}`,
          actionEn: `LISTED ${app.symbol} (${app.name}) for +${formatMoney(feeEarned, prev.currency, prev.usdTryRate, true)} listing fee.`,
          tone: isRisky ? 'warning' : 'success',
          timestamp: Date.now(),
        };
        return {
          ...prev,
          cashTry: prev.cashTry + feeEarned,
          xp: prev.xp + 160,
          zncFinance: {
            ...safe,
            totalEarnedTry: safe.totalEarnedTry + feeEarned,
            complianceScore: Math.max(
              20,
              Math.min(100, (safe.complianceScore ?? 82) + (isRisky ? -10 : 2))
            ),
            reputationScore: Math.max(
              35,
              Math.min(100, safe.reputationScore + (isRisky ? -4 : 3))
            ),
            listedAssets: [newAsset, ...(safe.listedAssets ?? [])],
            listingQueue: remainingQueue,
            activityLog: [log, ...(safe.activityLog ?? [])].slice(0, 35),
          },
        };
      });
      playFeedbackTone('profit', cur.soundEnabled);
      pushToast(
        `${app.symbol} Borsanızda Listelendi!`,
        `+${formatMoney(feeEarned, cur.currency, cur.usdTryRate, true)} listeleme ücreti tahsil edildi.`,
        isRisky ? 'info' : 'gold',
        undefined,
        { senderName: 'Listeleme Komitesi', category: 'znc' }
      );
    },
    [pushToast]
  );

  const rejectListingApplication = useCallback(
    (applicationId: string) => {
      const cur = stateRef.current;
      const znc = hydrateZncFinanceState(cur.zncFinance);
      const app = (znc.listingQueue ?? []).find((a) => a.id === applicationId);
      if (!app) return;
      const wasRisky = app.riskScore >= 65;

      setState((prev) => {
        const safe = hydrateZncFinanceState(prev.zncFinance);
        const remaining = (safe.listingQueue ?? []).filter((a) => a.id !== applicationId);
        // Pull a fresh applicant if pool has more
        const existingSyms = new Set([
          ...(safe.listedAssets ?? []).map((a) => a.symbol),
          ...remaining.map((q) => q.symbol),
          app.symbol,
        ]);
        const nextCandidate = LISTING_CANDIDATE_POOL.find((c) => !existingSyms.has(c.symbol));
        const nextQueue = nextCandidate
          ? [...remaining, { ...nextCandidate, id: `${nextCandidate.id}_${Date.now()}` }]
          : remaining;
        const log: BrokerageActivityLog = {
          id: `log_rej_${Date.now()}`,
          day: prev.day,
          actor: prev.playerName,
          role: 'Listeleme Komitesi',
          actionTr: `${app.symbol} listeleme başvurusu reddedildi.${wasRisky ? ' Yatırımcılar korundu (+4 SPK Uyum).' : ''}`,
          actionEn: `Rejected ${app.symbol} listing application.${wasRisky ? ' (+4 Compliance)' : ''}`,
          tone: wasRisky ? 'success' : 'info',
          timestamp: Date.now(),
        };
        return {
          ...prev,
          zncFinance: {
            ...safe,
            complianceScore: Math.min(100, (safe.complianceScore ?? 82) + (wasRisky ? 4 : 0)),
            reputationScore: Math.min(100, safe.reputationScore + (wasRisky ? 2 : 0)),
            listingQueue: nextQueue,
            activityLog: [log, ...(safe.activityLog ?? [])].slice(0, 35),
          },
        };
      });
    },
    []
  );

  const listCustomBrokerageAsset = useCallback(
    (symbolRaw: string, nameRaw: string, category: BrokerageListedAsset['category']) => {
      const cur = stateRef.current;
      const znc = hydrateZncFinanceState(cur.zncFinance);
      if (!znc.established) return;
      const sym = symbolRaw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
      const name = nameRaw.trim().slice(0, 40) || sym;
      if (!sym) return;

      const metrics = calculateZncFinanceMetrics(znc);
      if (metrics.activeListedCount >= metrics.maxAssetSlots) {
        pushToast(
          'Listeleme Kapasitesi Dolu',
          `Maksimum ${metrics.maxAssetSlots} aktif varlık sınırına ulaştınız.`,
          'error',
          undefined,
          { senderName: 'Listeleme Komitesi', category: 'znc', force: true }
        );
        return;
      }

      const already = (znc.listedAssets ?? []).find(
        (a) => a.symbol === sym && a.status !== 'delisted'
      );
      if (already) {
        pushToast(
          `${sym} Zaten Listeli`,
          'Bu sembol aracı kurumunuzda halihazırda işlem görüyor.',
          'info',
          undefined,
          { senderName: 'Listeleme Komitesi', category: 'znc' }
        );
        return;
      }

      const setupCost = 35_000;
      if (cur.cashTry < setupCost) {
        pushToast(
          'Yetersiz Likidite Maliyeti',
          `Özel parite açılışı için ${formatMoney(setupCost, cur.currency, cur.usdTryRate, true)} likidite kurulum maliyeti gerekir.`,
          'error',
          undefined,
          { senderName: 'Listeleme Komitesi', category: 'znc', force: true }
        );
        return;
      }

      setState((prev) => {
        const safe = hydrateZncFinanceState(prev.zncFinance);
        const newAsset: BrokerageListedAsset = {
          id: `la_custom_${sym}_${Date.now()}`,
          symbol: sym,
          name,
          category,
          dailyVolumeTry: category === 'Meme / Yüksek Risk' ? 1_450_000 : 2_350_000,
          liquidityScore: category === 'Meme / Yüksek Risk' ? 45 : 86,
          riskScore: category === 'Meme / Yüksek Risk' ? 72 : 20,
          status: 'active',
          listedDay: prev.day,
        };
        const log: BrokerageActivityLog = {
          id: `log_custom_list_${Date.now()}`,
          day: prev.day,
          actor: prev.playerName,
          role: 'Listeleme Komitesi',
          actionTr: `Özel tahta açıldı: ${sym} (${name}) aracı kurumunuzda işleme açıldı.`,
          actionEn: `Opened custom trading pair: ${sym} (${name}) is now live on your brokerage.`,
          tone: 'success',
          timestamp: Date.now(),
        };
        return {
          ...prev,
          cashTry: prev.cashTry - setupCost,
          xp: prev.xp + 120,
          zncFinance: {
            ...safe,
            listedAssets: [newAsset, ...(safe.listedAssets ?? [])],
            activityLog: [log, ...(safe.activityLog ?? [])].slice(0, 35),
          },
        };
      });
      playFeedbackTone('buy', cur.soundEnabled);
      pushToast(
        `${sym} Tahtası İşleme Açıldı`,
        'Yeni varlık yatırımcılarınıza sunuldu ve günlük hacim üretmeye başladı.',
        'success',
        undefined,
        { senderName: 'Listeleme Komitesi', category: 'znc' }
      );
    },
    [pushToast]
  );

  const setListedAssetStatus = useCallback(
    (assetId: string, status: BrokerageAssetStatus) => {
      const cur = stateRef.current;
      const znc = hydrateZncFinanceState(cur.zncFinance);
      const target = (znc.listedAssets ?? []).find((a) => a.id === assetId);
      if (!target || target.status === status) return;

      const isRisky = target.riskScore >= 60;
      setState((prev) => {
        const safe = hydrateZncFinanceState(prev.zncFinance);
        const nextAssets = (safe.listedAssets ?? []).map((a) =>
          a.id === assetId ? { ...a, status, promoActive: status === 'active' ? a.promoActive : false } : a
        );
        let compDelta = 0;
        let repDelta = 0;
        let actionTr = '';
        let actionEn = '';
        let tone: BrokerageActivityLog['tone'] = 'info';

        if (status === 'delisted') {
          compDelta = isRisky ? 8 : -2;
          repDelta = isRisky ? 4 : -3;
          actionTr = isRisky
            ? `${target.symbol} yüksek risk nedeniyle DELİST edildi (+8 SPK Uyum, +4 İtibar).`
            : `${target.symbol} borsadan DELİST edildi. Yatırımcı emirleri kapatıldı.`;
          actionEn = isRisky
            ? `DELISTED high-risk asset ${target.symbol} (+8 Compliance, +4 Rep).`
            : `DELISTED ${target.symbol} from the brokerage order book.`;
          tone = isRisky ? 'success' : 'danger';
        } else if (status === 'monitoring') {
          compDelta = isRisky ? 3 : 0;
          actionTr = `${target.symbol} İzleme Listesine (ST / Risk Gözetimi) alındı.`;
          actionEn = `Moved ${target.symbol} to Special Treatment (ST) monitoring.`;
          tone = 'warning';
        } else {
          actionTr = `${target.symbol} yeniden AKTİF işlem tahtasına alındı.`;
          actionEn = `Restored ${target.symbol} to ACTIVE trading status.`;
          tone = 'success';
        }

        const log: BrokerageActivityLog = {
          id: `log_asset_${Date.now()}`,
          day: prev.day,
          actor: prev.playerName,
          role: 'Listeleme & Delist Komitesi',
          actionTr,
          actionEn,
          tone,
          timestamp: Date.now(),
        };
        return {
          ...prev,
          zncFinance: {
            ...safe,
            complianceScore: Math.max(20, Math.min(100, (safe.complianceScore ?? 82) + compDelta)),
            reputationScore: Math.max(35, Math.min(100, safe.reputationScore + repDelta)),
            listedAssets: nextAssets,
            activityLog: [log, ...(safe.activityLog ?? [])].slice(0, 35),
          },
        };
      });
      playFeedbackTone(status === 'delisted' && !isRisky ? 'sell' : 'buy', cur.soundEnabled);
      pushToast(
        status === 'delisted'
          ? `${target.symbol} Delist Edildi`
          : status === 'monitoring'
            ? `${target.symbol} İzleme Listesinde`
            : `${target.symbol} Aktif Edildi`,
        status === 'delisted' && isRisky
          ? 'Yüksek riskli varlık temizlendi — SPK uyum ve itibar puanınız yükseldi!'
          : 'Tahta statüsü anında güncellendi.',
        status === 'delisted' ? (isRisky ? 'success' : 'error') : 'info',
        undefined,
        { senderName: 'Listeleme & Delist Komitesi', category: 'znc' }
      );
    },
    [pushToast]
  );

  const toggleListedAssetPromo = useCallback((assetId: string) => {
    setState((prev) => {
      const safe = hydrateZncFinanceState(prev.zncFinance);
      const nextAssets = (safe.listedAssets ?? []).map((a) =>
        a.id === assetId ? { ...a, promoActive: !a.promoActive } : a
      );
      return {
        ...prev,
        zncFinance: {
          ...safe,
          listedAssets: nextAssets,
        },
      };
    });
  }, []);

  const setBrokerageFeeStructure = useCallback((makerBps: number, takerBps: number) => {
    const safeMaker = Math.max(2, Math.min(30, Math.round(makerBps)));
    const safeTaker = Math.max(5, Math.min(50, Math.round(takerBps)));
    const blended = Math.round(safeMaker * 0.4 + safeTaker * 0.6);
    setState((prev) => {
      const safe = hydrateZncFinanceState(prev.zncFinance);
      return {
        ...prev,
        zncFinance: {
          ...safe,
          makerFeeBps: safeMaker,
          takerFeeBps: safeTaker,
          commissionBps: blended,
        },
      };
    });
  }, []);

  const setBrokerageMaxLeverage = useCallback(
    (leverage: number) => {
      const cur = stateRef.current;
      const safe = hydrateZncFinanceState(cur.zncFinance);
      const riskLvl = safe.directors?.risk ?? 0;
      if (leverage >= 100 && riskLvl < 2) {
        pushToast(
          'Risk Direktörü Gerekli',
          '100x+ müşteri kaldıracı açmak için Baş Risk Direktörünüzü en az Sv.2 yapmalısınız.',
          'error',
          undefined,
          { senderName: 'Risk Yönetimi', category: 'znc', force: true }
        );
        return;
      }
      setState((prev) => {
        const s = hydrateZncFinanceState(prev.zncFinance);
        return {
          ...prev,
          zncFinance: {
            ...s,
            maxClientLeverage: leverage,
          },
        };
      });
    },
    [pushToast]
  );

  const injectBrokerageInsuranceFund = useCallback(
    (amountTry: number) => {
      const cur = stateRef.current;
      const amt = Math.max(25_000, Math.round(amountTry));
      if (cur.cashTry < amt) {
        pushToast(
          'Yetersiz Nakit',
          `Sigorta fonuna aktarım için ${formatMoney(amt, cur.currency, cur.usdTryRate, true)} gerekli.`,
          'error',
          undefined,
          { senderName: 'Hazine Masası', category: 'znc', force: true }
        );
        return;
      }
      setState((prev) => {
        const safe = hydrateZncFinanceState(prev.zncFinance);
        const log: BrokerageActivityLog = {
          id: `log_ins_${Date.now()}`,
          day: prev.day,
          actor: prev.playerName,
          role: 'Hazine & Teminat',
          actionTr: `Müşteri Sigorta Fonuna +${formatMoney(amt, prev.currency, prev.usdTryRate, true)} teminat eklendi (+3 İtibar, +3 Uyum).`,
          actionEn: `Injected +${formatMoney(amt, prev.currency, prev.usdTryRate, true)} into Client Insurance Fund.`,
          tone: 'success',
          timestamp: Date.now(),
        };
        return {
          ...prev,
          cashTry: prev.cashTry - amt,
          xp: prev.xp + 90,
          zncFinance: {
            ...safe,
            insuranceFundTry: (safe.insuranceFundTry ?? 0) + amt,
            reputationScore: Math.min(100, safe.reputationScore + 3),
            complianceScore: Math.min(100, (safe.complianceScore ?? 82) + 3),
            activityLog: [log, ...(safe.activityLog ?? [])].slice(0, 35),
          },
        };
      });
      playFeedbackTone('buy', cur.soundEnabled);
    },
    [pushToast]
  );

  const toggleBrokerageWithdrawalsPaused = useCallback(() => {
    setState((prev) => {
      const safe = hydrateZncFinanceState(prev.zncFinance);
      const nextPaused = !safe.withdrawalsPaused;
      const log: BrokerageActivityLog = {
        id: `log_wd_${Date.now()}`,
        day: prev.day,
        actor: prev.playerName,
        role: 'Güvenlik Operasyonları',
        actionTr: nextPaused
          ? 'ACİL BAKIM: Müşteri çekimleri geçici olarak durduruldu (Hacim geçici düşer).'
          : 'Müşteri yatırma/çekme kanalları yeniden normal akışa açıldı.',
        actionEn: nextPaused
          ? 'EMERGENCY MAINTENANCE: Client withdrawals paused.'
          : 'Client deposit/withdrawal rails restored to normal.',
        tone: nextPaused ? 'danger' : 'success',
        timestamp: Date.now(),
      };
      return {
        ...prev,
        zncFinance: {
          ...safe,
          withdrawalsPaused: nextPaused,
          activityLog: [log, ...(safe.activityLog ?? [])].slice(0, 35),
        },
      };
    });
  }, []);

  const runBrokerageSpkAudit = useCallback(() => {
    const cur = stateRef.current;
    const safe = hydrateZncFinanceState(cur.zncFinance);
    const cost = 65_000;
    if (cur.cashTry < cost) {
      pushToast(
        'Yetersiz Denetim Bütçesi',
        `Bağımsız Rezerv Kanıtı (Proof of Reserves) ve SPK denetimi için ${formatMoney(cost, cur.currency, cur.usdTryRate, true)} gerekli.`,
        'error',
        undefined,
        { senderName: 'SPK Uyum Masası', category: 'znc', force: true }
      );
      return;
    }
    setState((prev) => {
      const s = hydrateZncFinanceState(prev.zncFinance);
      const log: BrokerageActivityLog = {
        id: `log_audit_${Date.now()}`,
        day: prev.day,
        actor: 'Bağımsız Denetim Kurulu',
        role: 'SPK & Proof of Reserves',
        actionTr: '1:1 Rezerv Kanıtı (PoR) ve SPK bağımsız denetimi TAM NOT ile yayınlandı (+12 Uyum, +6 İtibar).',
        actionEn: 'Published 1:1 Proof of Reserves & Independent Audit (+12 Compliance, +6 Rep).',
        tone: 'success',
        timestamp: Date.now(),
      };
      return {
        ...prev,
        cashTry: prev.cashTry - cost,
        xp: prev.xp + 180,
        zncFinance: {
          ...s,
          complianceScore: Math.min(100, (s.complianceScore ?? 82) + 12),
          reputationScore: Math.min(100, s.reputationScore + 6),
          lastAuditDay: prev.day,
          activityLog: [log, ...(s.activityLog ?? [])].slice(0, 35),
        },
      };
    });
    playFeedbackTone('profit', cur.soundEnabled);
    pushToast(
      'Rezerv Kanıtı (PoR) Yayınlandı!',
      'SPK Uyum Puanı +12, Kurum İtibarı +6 arttı.',
      'gold',
      undefined,
      { senderName: 'SPK Uyum Masası', category: 'znc' }
    );
  }, [pushToast]);

  const renameBrokerageCompany = useCallback((nameRaw: string) => {
    const trimmed = nameRaw.trim().slice(0, 42);
    if (!trimmed) return;
    setState((prev) => {
      const s = hydrateZncFinanceState(prev.zncFinance);
      return {
        ...prev,
        zncFinance: {
          ...s,
          companyName: trimmed,
        },
      };
    });
  }, []);

  // ============================================================================
  // Customizable WhatsApp-Style Notification Preferences & Test Dispatch
  // ============================================================================
  const updateNotificationPrefs = useCallback(
    (patch: Partial<NotificationPreferences>) => {
      setState((prev) => ({
        ...prev,
        notificationPrefs: {
          ...(prev.notificationPrefs ?? DEFAULT_NOTIFICATION_PREFS),
          ...patch,
        },
      }));
    },
    []
  );

  const sendTestWhatsAppNotification = useCallback(() => {
    const cur = stateRef.current;
    const prefs = cur.notificationPrefs ?? DEFAULT_NOTIFICATION_PREFS;
    const testMail: InboxEmail = {
      id: `mail_test_${Date.now()}`,
      senderName: prefs.customSenderTitle || 'ZncFinance & Selin Kaya',
      senderRole: 'Canlı Bildirim Önizlemesi',
      subject: 'WhatsApp Bildirim Önizlemesi Aktif',
      category: 'balance',
      body: `Merhaba ${cur.playerName}, tüm şirket mailleri, ZncFinance borsa raporları ve işlem bildirimleri artık özelleştirdiğiniz WhatsApp stilinde anlık olarak iletilmektedir.`,
      metrics: [
        { label: 'Görünüm', value: prefs.whatsappStyle ? 'WhatsApp Mesaj Kartı' : 'Klasik Kart', positive: true },
        { label: 'Ekranda Kalma', value: `${prefs.popupDurationSec} sn`, positive: true },
      ],
      timestamp: Date.now(),
      read: false,
    };
    setLatestExecutiveBanner(testMail);
    if (executiveBannerTimerRef.current) {
      clearTimeout(executiveBannerTimerRef.current);
    }
    executiveBannerTimerRef.current = setTimeout(() => {
      setLatestExecutiveBanner((c) => (c?.id === testMail.id ? null : c));
    }, Math.max(4000, (prefs.popupDurationSec || 7) * 1000));
    playFeedbackTone('buy', cur.soundEnabled);
  }, []);

  // ============================================================================
  // Game Arena Interactive Mini-Game Settlement (Blitz Prediction & Rocket Crash)
  // ============================================================================
  const settleArenaMiniGame = useCallback(
    (gameTitle: string, stakeTry: number, payoutTry: number, xpReward: number, won: boolean) => {
      const cur = stateRef.current;
      const scaledPayout = won ? Math.round(payoutTry * skillBonuses.arenaPayoutMult) : payoutTry;
      const scaledXp = Math.round(xpReward * skillBonuses.xpMult);
      const netDelta = Math.round(scaledPayout - stakeTry);
      setState((prev) => ({
        ...prev,
        cashTry: Math.max(0, prev.cashTry + netDelta),
        xp: prev.xp + scaledXp,
        arenaWins: won ? prev.arenaWins + 1 : prev.arenaWins,
        arenaLosses: won ? prev.arenaLosses : prev.arenaLosses + 1,
        arenaStreak: won ? prev.arenaStreak + 1 : 0,
        comboStreak: won ? Math.min(25, (prev.comboStreak ?? 0) + 1) : 0,
      }));
      playFeedbackTone(won ? 'profit' : 'loss', cur.soundEnabled);
      emitGameJuice(
        won
          ? `+${formatMoney(netDelta, cur.currency, cur.usdTryRate, true)}`
          : formatMoney(netDelta, cur.currency, cur.usdTryRate, true),
        won ? (netDelta >= 100_000 ? 'boss' : 'cash') : 'loss',
        {
          sublabel: `${gameTitle} · +${scaledXp} XP`,
          confetti: won && netDelta >= 100_000,
          playSynth: cur.soundEnabled,
        }
      );
      pushToast(
        won ? `${gameTitle}: Kazandın!` : `${gameTitle}: Kayıp`,
        won
          ? `+${formatMoney(netDelta, cur.currency, cur.usdTryRate, true)} net kâr ve +${scaledXp} XP eklendi.`
          : `${formatMoney(netDelta, cur.currency, cur.usdTryRate, true)} teminat kapandı (+${scaledXp} XP).`,
        won ? 'gold' : 'error',
        undefined,
        { senderName: 'BrokerAcademy Arena', category: 'trade' }
      );
    },
    [pushToast, skillBonuses.arenaPayoutMult, skillBonuses.xpMult]
  );

  // ============================================================================
  // Live Flash Catalyst Engine (Addictive Time-Limited Market Windows)
  // ============================================================================
  const FLASH_CATALYST_TEMPLATES = useMemo(
    () => [
      {
        titleTr: 'Küresel Likidite Dalgası — Kripto & Teknoloji Rallisi',
        titleEn: 'Global Liquidity Surge — Crypto & Tech Rally',
        descTr: 'Kurumsal fon girişiyle BTC, SOL ve NVDA hacimleri patladı. Fırsat penceresi kapanmadan anlık kombo bonusu topla.',
        descEn: 'Institutional inflows spiked BTC, SOL & NVDA volume. Claim the window bonus before it rotates.',
        symbols: ['BTC', 'SOL', 'NVDA'],
        bonusCashTry: 35_000,
        bonusXp: 85,
        multiplierLabel: '2.0x KOMBO',
        actionKind: 'trade' as const,
      },
      {
        titleTr: 'BIST 100 Yabancı Fon Akışı — Dev Blok Alımlar',
        titleEn: 'BIST 100 Foreign Fund Inflow — Block Buys',
        descTr: 'THYAO, ASELS ve GARAN tahtalarında güçlü alım emirleri birikti. Hızlı işlem yaparak serini yükselt.',
        descEn: 'Heavy institutional bids stacked in THYAO, ASELS & GARAN. Trade now to extend your streak.',
        symbols: ['THYAO', 'ASELS', 'GARAN'],
        bonusCashTry: 42_000,
        bonusXp: 95,
        multiplierLabel: '1.8x PİYASA',
        actionKind: 'trade' as const,
      },
      {
        titleTr: 'ZncFinance İşlem Hacmi Patlaması — Ekstra Komisyon Penceresi',
        titleEn: 'ZncFinance Volume Spike — Bonus Fee Window',
        descTr: 'Küresel volatilite borsa hacmini zirveye taşıdı. Hemen komisyon teşvikini tahsil et ve temettünü büyüt.',
        descEn: 'Global volatility pushed brokerage volume to peak levels. Claim the volume incentive immediately.',
        symbols: ['ETH', 'GAUTRY', 'USDTRY'],
        bonusCashTry: 55_000,
        bonusXp: 110,
        multiplierLabel: '2.2x BORSA',
        actionKind: 'znc' as const,
      },
      {
        titleTr: 'Balina Likidasyon Fırtınası — Arena Blitz Çarpanı',
        titleEn: 'Whale Liquidation Wave — Arena Blitz Boost',
        descTr: 'Kaldıraçlı piyasalarda sert dalgalanma yaşanıyor. Fiyat Blitz veya Rocket Crash ile anlık kazanç yakala.',
        descEn: 'Sharp leverage sweeps hit the tape. Capture instant upside in Price Blitz or Rocket Crash.',
        symbols: ['BTC', 'ETH', 'XRP'],
        bonusCashTry: 48_000,
        bonusXp: 100,
        multiplierLabel: '1.9x ARENA',
        actionKind: 'arena' as const,
      },
    ],
    []
  );

  const [flashIdx, setFlashIdx] = useState<number>(0);
  const [flashClaimedId, setFlashClaimedId] = useState<string | null>(null);
  const [flashProgressPct, setFlashProgressPct] = useState<number>(12);

  useEffect(() => {
    const stepMs = 1000;
    const cycleTicks = 42;
    let tick = 5;
    const timer = window.setInterval(() => {
      tick += 1;
      if (tick >= cycleTicks) {
        tick = 0;
        setFlashIdx((prev) => (prev + 1) % FLASH_CATALYST_TEMPLATES.length);
        setFlashProgressPct(4);
      } else {
        setFlashProgressPct(Math.round((tick / cycleTicks) * 100));
      }
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [FLASH_CATALYST_TEMPLATES.length]);

  const activeFlashCatalyst: LiveFlashCatalyst = useMemo(() => {
    const tpl = FLASH_CATALYST_TEMPLATES[flashIdx % FLASH_CATALYST_TEMPLATES.length];
    const id = `flash_${flashIdx}_${Math.floor(state.day / 1)}`;
    const scale = 1 + Math.min(4, Math.floor(state.xp / 2500) * 0.35);
    return {
      id,
      ...tpl,
      bonusCashTry: Math.round(tpl.bonusCashTry * scale * skillBonuses.flashBonusMult),
      claimed: flashClaimedId === id,
    };
  }, [FLASH_CATALYST_TEMPLATES, flashIdx, flashClaimedId, state.day, state.xp, skillBonuses.flashBonusMult]);

  const triggerNextFlashCatalyst = useCallback(() => {
    setFlashIdx((prev) => (prev + 1) % FLASH_CATALYST_TEMPLATES.length);
    setFlashProgressPct(6);
  }, [FLASH_CATALYST_TEMPLATES.length]);

  const claimFlashCatalystBonus = useCallback(() => {
    const cur = stateRef.current;
    if (activeFlashCatalyst.claimed) return;
    const comboMult = 1 + Math.min(2.5, (cur.comboStreak ?? 0) * 0.12);
    const totalCash = Math.round(activeFlashCatalyst.bonusCashTry * comboMult);
    const totalXp = Math.round(activeFlashCatalyst.bonusXp * comboMult * skillBonuses.xpMult);
    setFlashClaimedId(activeFlashCatalyst.id);
    setState((prev) => ({
      ...prev,
      cashTry: prev.cashTry + totalCash,
      xp: prev.xp + totalXp,
      comboStreak: Math.min(25, (prev.comboStreak ?? 0) + 1),
      flashDealsClaimed: (prev.flashDealsClaimed ?? 0) + 1,
    }));
    playFeedbackTone('profit', cur.soundEnabled);
    emitGameJuice(`+${formatMoney(totalCash, cur.currency, cur.usdTryRate, true)}`, 'cash', {
      sublabel: `Fırsat Penceresi (${comboMult.toFixed(1)}x) · +${totalXp} XP`,
      playSynth: cur.soundEnabled,
    });
    pushToast(
      `Fırsat Bonusu Alındı (${comboMult.toFixed(1)}x Kombo)`,
      `+${formatMoney(totalCash, cur.currency, cur.usdTryRate, true)} nakit ve +${totalXp} XP kasana işlendi.`,
      'gold',
      undefined,
      { senderName: 'Piyasa Fırsat Radarı', category: 'trade' }
    );
  }, [activeFlashCatalyst, pushToast, skillBonuses.xpMult]);

  // ============================================================================
  // CEO Report Executive Actions + Wealth Milestone Vault + Quick Momentum Quests
  // ============================================================================
  const claimCeoDailyBriefing = useCallback(() => {
    const cur = stateRef.current;
    if ((cur.lastCeoBriefingDay ?? 0) >= cur.day) {
      pushToast(
        'Bugünün CEO Raporu Onaylandı',
        `Yeni günlük CEO brifingi Gün ${cur.day + 1} açılışında hazır olacak.`,
        'info',
        undefined,
        { senderName: 'ZncFinance CEO Ofisi', category: 'znc', force: true }
      );
      return;
    }
    const execBonusTry = Math.round(
      Math.max(
        45_000,
        Math.round((dailyPassiveIncomeTry + zncMetrics.estimatedDailyRevenueTry) * 0.35)
      ) * skillBonuses.ceoBriefMult
    );
    const execXp = Math.round(140 * skillBonuses.xpMult);
    const reportMail: InboxEmail = {
      id: `ceo_brief_${Date.now()}`,
      senderName: 'ZncFinance CEO Raporu',
      senderRole: 'Kurumsal Yönetim Kurulu',
      subject: `Gün ${cur.day} CEO Performans Brifingi Onaylandı`,
      category: 'balance',
      body: `${cur.holdingName} ve ZncFinance Borsa A.Ş. günlük yönetici raporu onaylandı. Ekip performansı, borsa hacmi ve net kâr marjı ışığında +${formatMoney(execBonusTry, cur.currency, cur.usdTryRate, true)} yönetici primi kasaya aktarıldı.`,
      metrics: [
        { label: 'CEO Primi', value: `+${formatMoney(execBonusTry, cur.currency, cur.usdTryRate, true)}`, positive: true },
        { label: 'ZncFinance İtibar', value: `${Math.min(100, (cur.zncFinance?.reputationScore ?? 50) + 3)}/100`, positive: true },
      ],
      timestamp: Date.now(),
      read: false,
    };

    setState((prev) => ({
      ...prev,
      cashTry: prev.cashTry + execBonusTry,
      xp: prev.xp + execXp,
      creditScore: Math.min(999, prev.creditScore + 5),
      comboStreak: Math.min(25, (prev.comboStreak ?? 0) + 1),
      lastCeoBriefingDay: prev.day,
      zncFinance: {
        ...(prev.zncFinance ?? createInitialZncFinanceState()),
        reputationScore: Math.min(100, (prev.zncFinance?.reputationScore ?? 50) + 3),
      },
      inboxEmails: [reportMail, ...prev.inboxEmails].slice(0, 40),
    }));
    emitGameJuice(`+${formatMoney(execBonusTry, cur.currency, cur.usdTryRate, true)}`, 'cash', {
      sublabel: `CEO Brifingi Onaylandı · +${execXp} XP`,
      confetti: true,
      playSynth: cur.soundEnabled,
    });
    const prefs = cur.notificationPrefs ?? DEFAULT_NOTIFICATION_PREFS;
    if (cur.notificationsEnabled && prefs.allowZncFinanceReports) {
      setLatestExecutiveBanner(reportMail);
      if (executiveBannerTimerRef.current) clearTimeout(executiveBannerTimerRef.current);
      executiveBannerTimerRef.current = setTimeout(() => {
        setLatestExecutiveBanner((c) => (c?.id === reportMail.id ? null : c));
      }, Math.max(4000, (prefs.popupDurationSec || 7) * 1000));
    }
    playFeedbackTone('profit', cur.soundEnabled);
  }, [dailyPassiveIncomeTry, zncMetrics.estimatedDailyRevenueTry, pushToast, skillBonuses.ceoBriefMult, skillBonuses.xpMult]);

  const boostAllEmployeesMorale = useCallback(() => {
    const cur = stateRef.current;
    if (cur.employees.length === 0) return;
    const totalCost = cur.employees.length * 14_000;
    if (cur.cashTry < totalCost) {
      pushToast(
        'Yetersiz Prim Bütçesi',
        `Ekip motivasyon primi için ${formatMoney(totalCost, cur.currency, cur.usdTryRate, true)} gerekiyor.`,
        'error',
        undefined,
        { senderName: 'ZncFinance İK Direktörlüğü', category: 'znc', force: true }
      );
      return;
    }
    setState((prev) => ({
      ...prev,
      cashTry: prev.cashTry - totalCost,
      xp: prev.xp + 65,
      employees: prev.employees.map((e) => ({
        ...e,
        morale: Math.min(100, e.morale + 15),
        winRate: Math.min(86, Number((e.winRate + 0.8).toFixed(1))),
        bonusesPaidTry: e.bonusesPaidTry + 14_000,
      })),
    }));
    playFeedbackTone('buy', cur.soundEnabled);
    emitGameJuice('+15 EKİP MORALİ', 'xp', {
      sublabel: `${cur.employees.length} Broker Performansı Yükseldi`,
      playSynth: cur.soundEnabled,
    });
    pushToast(
      `Ekip Motivasyonu Zirvede (+15 Moral)`,
      `${cur.employees.length} çalışana prim dağıtıldı. Kazanma oranları ve günlük verimlilik arttı!`,
      'success',
      undefined,
      { senderName: 'ZncFinance CEO Ofisi', category: 'znc' }
    );
  }, [pushToast]);

  const claimWealthMilestone = useCallback(
    (milestoneTry: number, rewardTry: number, rewardXp: number) => {
      const cur = stateRef.current;
      const claimed = cur.claimedWealthMilestones ?? [];
      if (claimed.includes(milestoneTry)) return;
      if (netWorthTry < milestoneTry) return;
      const scaledXp = Math.round(rewardXp * skillBonuses.xpMult);
      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry + rewardTry,
        xp: prev.xp + scaledXp,
        creditScore: Math.min(999, prev.creditScore + 12),
        comboStreak: Math.min(25, (prev.comboStreak ?? 0) + 2),
        claimedWealthMilestones: [...(prev.claimedWealthMilestones ?? []), milestoneTry],
      }));
      playFeedbackTone('profit', cur.soundEnabled);
      emitGameJuice(`+${formatMoney(rewardTry, cur.currency, cur.usdTryRate, true)}`, 'boss', {
        sublabel: `Servet Sandığı Açıldı · +${scaledXp} XP`,
        confetti: true,
        playSynth: cur.soundEnabled,
      });
      pushToast(
        `Servet Sandığı Açıldı!`,
        `${formatMoney(milestoneTry, cur.currency, cur.usdTryRate, true)} kilometre taşı ödülü: +${formatMoney(rewardTry, cur.currency, cur.usdTryRate, true)} & +${scaledXp} XP.`,
        'gold',
        undefined,
        { senderName: 'BrokerAcademy Hazine', category: 'trade' }
      );
    },
    [netWorthTry, pushToast, skillBonuses.xpMult]
  );

  const claimQuickMomentumQuest = useCallback(
    (questId: string, rewardTry: number, rewardXp: number) => {
      const cur = stateRef.current;
      if (cur.claimedMissionIds.includes(questId)) return;
      const comboMult = 1 + Math.min(1.8, (cur.comboStreak ?? 0) * 0.1);
      const finalCash = Math.round(rewardTry * comboMult * skillBonuses.flashBonusMult);
      const finalXp = Math.round(rewardXp * comboMult * skillBonuses.xpMult);
      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry + finalCash,
        xp: prev.xp + finalXp,
        comboStreak: Math.min(25, (prev.comboStreak ?? 0) + 1),
        claimedMissionIds: [...prev.claimedMissionIds, questId],
      }));
      playFeedbackTone('profit', cur.soundEnabled);
      emitGameJuice(`+${formatMoney(finalCash, cur.currency, cur.usdTryRate, true)}`, 'cash', {
        sublabel: `Momentum Görevi · +${finalXp} XP`,
        playSynth: cur.soundEnabled,
      });
      pushToast(
        `Momentum Görevi Tamamlandı!`,
        `+${formatMoney(finalCash, cur.currency, cur.usdTryRate, true)} nakit ve +${finalXp} XP (${comboMult.toFixed(1)}x seri çarpanı).`,
        'gold',
        undefined,
        { senderName: 'BrokerAcademy Görevler', category: 'trade' }
      );
    },
    [pushToast, skillBonuses.flashBonusMult, skillBonuses.xpMult]
  );

  // ============================================================================
  // RPG Skill Tree Upgrade + Whale Boss Raid Victory + Empire Prestige Ascension
  // ============================================================================
  const upgradeSkillNode = useCallback(
    (skillId: string) => {
      const cur = stateRef.current;
      const node = SKILL_TREE_NODES.find((n) => n.id === skillId);
      if (!node) return;
      const curLv = cur.skillLevels?.[skillId] ?? 0;
      if (curLv >= node.maxLevel) return;
      if (availableSkillPoints < node.costPerLevel) {
        pushToast(
          'Yetersiz Yetenek Puanı (SP)',
          `${node.nameTr} için ${node.costPerLevel} SP gerekli. Seviye atlayarak veya Boss yenerek SP kazanabilirsin.`,
          'error',
          undefined,
          { senderName: 'Broker Yetenek Ağacı', category: 'trade', force: true }
        );
        return;
      }
      setState((prev) => ({
        ...prev,
        skillLevels: {
          ...(prev.skillLevels ?? {}),
          [skillId]: curLv + 1,
        },
      }));
      emitGameJuice(`${node.nameTr} Sv.${curLv + 1}`, 'xp', {
        sublabel: node.effectLabelTr(curLv + 1),
        playSynth: cur.soundEnabled,
      });
      pushToast(
        `Yetenek Yükseltildi: ${node.nameTr}`,
        `Kalıcı Etki: ${node.effectLabelTr(curLv + 1)}`,
        'gold',
        undefined,
        { senderName: 'Broker Yetenek Ağacı', category: 'trade' }
      );
    },
    [availableSkillPoints, pushToast]
  );

  const recordBossVictory = useCallback(
    (bossId: string, bossName: string, baseRewardTry: number, baseRewardXp: number, bonusSp: number) => {
      const cur = stateRef.current;
      const alreadyDefeated = (cur.defeatedBossIds ?? []).includes(bossId);
      const rewardTry = Math.round(baseRewardTry * skillBonuses.bossLootMult);
      const rewardXp = Math.round(baseRewardXp * skillBonuses.xpMult);
      const awardedSp = alreadyDefeated ? 0 : bonusSp;

      setState((prev) => ({
        ...prev,
        cashTry: prev.cashTry + rewardTry,
        xp: prev.xp + rewardXp,
        arenaWins: prev.arenaWins + 1,
        arenaStreak: prev.arenaStreak + 1,
        comboStreak: Math.min(25, (prev.comboStreak ?? 0) + 2),
        bonusSkillPoints: (prev.bonusSkillPoints ?? 0) + awardedSp,
        defeatedBossIds: alreadyDefeated
          ? prev.defeatedBossIds ?? [bossId]
          : [...(prev.defeatedBossIds ?? []), bossId],
      }));

      emitGameJuice(`${bossName} YENİLDİ!`, 'boss', {
        sublabel: `+${formatMoney(rewardTry, cur.currency, cur.usdTryRate, true)} · +${rewardXp} XP${awardedSp > 0 ? ` · +${awardedSp} SP` : ''}`,
        confetti: true,
        playSynth: cur.soundEnabled,
      });
      pushToast(
        `Boss Zaferi: ${bossName}`,
        `+${formatMoney(rewardTry, cur.currency, cur.usdTryRate, true)} ganimet${awardedSp > 0 ? ` ve +${awardedSp} Yetenek Puanı (SP)` : ''} kazanıldı!`,
        'gold',
        undefined,
        { senderName: 'Balina Boss Arenası', category: 'trade' }
      );
    },
    [pushToast, skillBonuses.bossLootMult, skillBonuses.xpMult]
  );

  const triggerPrestigeAscension = useCallback(() => {
    const cur = stateRef.current;
    const nextPrestige = (cur.prestigeLevel ?? 0) + 1;
    const reqTry = PRESTIGE_REQUIREMENT_TRY * Math.pow(2.5, cur.prestigeLevel ?? 0);
    if (netWorthTry < reqTry) {
      pushToast(
        'Prestij Eşiği Henüz Dolmadı',
        `Prestij ${nextPrestige} için en az ${formatMoney(reqTry, cur.currency, cur.usdTryRate, true)} Net Servet gerekli.`,
        'error',
        undefined,
        { senderName: 'İmparatorluk Prestij', category: 'trade', force: true }
      );
      return;
    }

    const prestigeStarterCash = 500_000 * (nextPrestige + 1);
    setState((prev) => ({
      ...prev,
      prestigeLevel: nextPrestige,
      cashTry: prestigeStarterCash,
      holdings: {},
      positions: [],
      pendingOrders: [],
      activeLoans: [],
      vaultDeposits: [],
      ownedCompanies: {},
      ownedMiningRigs: {},
      creditScore: Math.min(999, Math.max(820, prev.creditScore + 50)),
      xp: prev.xp + 2_500 * nextPrestige,
    }));

    emitGameJuice(`PRESTİJ ${nextPrestige} YÜKSELİŞİ!`, 'boss', {
      sublabel: `Kalıcı +${nextPrestige * 50}% Gelir & XP Çarpanı · +3 SP`,
      confetti: true,
      playSynth: cur.soundEnabled,
    });
    pushToast(
      `Küresel Prestij ${nextPrestige} Aktif!`,
      `Tüm gelirlerin, ZncFinance kazançların ve XP hızın kalıcı olarak +${nextPrestige * 50}% arttı!`,
      'gold',
      undefined,
      { senderName: 'İmparatorluk Prestij', category: 'znc', force: true }
    );
  }, [netWorthTry, pushToast]);

  return {
    state,
    markets,
    marketMap,
    binanceConnected,
    dayProgressPct,
    daySecondsRemaining,
    zncMetrics,
    skillBonuses,
    availableSkillPoints,
    upgradeSkillNode,
    recordBossVictory,
    triggerPrestigeAscension,
    establishZncFinance,
    upgradeZncLicense,
    upgradeZncDesk,
    setZncCommissionBps,
    runZncMarketingCampaign,
    collectZncFinanceDividends,
    appointBrokerageManager,
    toggleBrokerageAutoManage,
    setBrokeragePolicyStance,
    hireOrUpgradeBrokerageDirector,
    dismissBrokerageDirector,
    approveListingApplication,
    rejectListingApplication,
    listCustomBrokerageAsset,
    setListedAssetStatus,
    toggleListedAssetPromo,
    setBrokerageFeeStructure,
    setBrokerageMaxLeverage,
    injectBrokerageInsuranceFund,
    toggleBrokerageWithdrawalsPaused,
    runBrokerageSpkAudit,
    renameBrokerageCompany,
    updateNotificationPrefs,
    sendTestWhatsAppNotification,
    settleArenaMiniGame,
    activeFlashCatalyst,
    flashProgressPct,
    triggerNextFlashCatalyst,
    claimFlashCatalystBonus,
    claimCeoDailyBriefing,
    boostAllEmployeesMorale,
    claimWealthMilestone,
    claimQuickMomentumQuest,
    toasts,
    notifications,
    unreadNotificationsCount,
    whaleAlertsEnabled,
    markAllNotificationsRead,
    clearNotifications,
    toggleWhaleAlerts,
    currentOffice,
    spotPortfolioValueTry,
    leveragedMetrics,
    empireValueTry,
    dailyPassiveIncomeTry,
    netWorthTry,
    levelInfo,
    badgeMetrics,
    claimableBadgesCount,
    buySpot,
    sellSpot,
    buyBasket,
    openLeveragedPosition,
    closeLeveragedPosition,
    closePartialPosition,
    closeAllPositions,
    updatePositionTpSl,
    reverseLeveragedPosition,
    addMarginToPosition,
    placeLimitOrder,
    placeOcoOrder,
    cancelPendingOrder,
    cancelAllPendingOrders,
    toggleWatchlist,
    addPriceAlert,
    removePriceAlert,
    clearTriggeredPriceAlerts,
    upgradeOffice,
    buyOrUpgradeCompany,
    buyLuxuryItem,
    sellLuxuryItem,
    completeAcademyModule,
    markGlossaryViewed,
    recordCalculatorUse,
    addForumPost,
    toggleLikePost,
    addForumComment,
    claimBadge,
    spinDailyWheel,
    claimFreeGrant,
    toggleCurrency,
    toggleSound,
    toggleNotifications,
    setDataFeedMode,
    updatePlayerName,
    setSubscriptionTier,
    setAppMode,
    purchaseAdRemoval,
    claimRewardedAdBonus,
    hasPaidMembership: state.subscriptionTier === 'pro' || state.subscriptionTier === 'vip',
    isAdFree:
      state.adsRemoved ||
      state.subscriptionTier === 'pro' ||
      state.subscriptionTier === 'vip' ||
      state.ownedStoreItems.includes('pack_remove_ads'),
    purchaseStorePack,
    claimDailyCheckIn,
    claimDailyMission,
    recordChartDrillResult,
    resetProgress,
    // Holding, Mining, Consulting, Assistant Inbox & Copy Trade exports
    unreadEmailsCount,
    liveWhaleTrades,
    latestExecutiveBanner,
    dismissExecutiveBanner,
    miningDailyNetTry: miningMetrics.dailyNetTry,
    miningTotalHashrateTh: miningMetrics.totalHashrateTh,
    botFeed,
    totalCopyAllocatedTry: copyTradeMetrics.totalAllocated,
    totalCopyPnlTry: copyTradeMetrics.totalPnl,
    hireEmployee,
    payEmployeeBonus,
    fireEmployee,
    adjustEmployeeCapital,
    buyMiningRig,
    acceptConsultingOffer,
    refreshConsultingOffers,
    requestBalanceSheetEmail,
    markEmailRead,
    markAllEmailsRead,
    sendExecutiveQuickReply,
    deleteEmail,
    startCopyTrade,
    stopCopyTrade,
    exportBackupJson,
    importBackupJson,
    totalVaultBalanceTry: bankingMetrics.totalVaultBalanceTry,
    dailyVaultYieldTry: bankingMetrics.dailyVaultYieldTry,
    totalLoanDebtTry: bankingMetrics.totalLoanDebtTry,
    dailyLoanInstallmentTry: bankingMetrics.dailyLoanInstallmentTry,
    maxLoanLimitTry: bankingMetrics.maxLoanLimitTry,
    treasuryRateDiscountPct: bankingMetrics.treasuryRateDiscountPct,
    earningsBreakdown,
    depositToVault,
    withdrawFromVault,
    takeInstitutionalLoan,
    repayLoan,
    payLoanInstallment,
    toggleLoanAutoPay,
    updateHoldingName,
    upgradeHoldingDepartment,
    ipoMetrics,
    updateIpoConfig,
    completeIpoStep,
    launchHoldingIpo,
    distributeIpoDividend,
    executeShareBuyback,
    executeSecondaryOffering,
    executeBonusSplit,
    executeRightsIssue,
    toggleAutoKap,
    publishManualKap,
    refreshSymbolQuote,
    addJournalEntry,
    deleteJournalEntry,
    // Game Arena exports
    winAuctionLot,
    startRealEstateProject,
    settleBrokerDuel,
    resolveCeoEvent,
    claimSeasonPassReward,
    // Automated Exchange Bots, Recurring DCA, Market IPO Launchpad, 0% Swap & League
    createGridBot,
    stopGridBot,
    createDcaPlan,
    toggleDcaPlan,
    deleteDcaPlan,
    subscribeMarketIpo,
    sellMarketIpoPosition,
    swapSpotAssets,
    claimLeagueTierReward,
    optionsPortfolioValueTry,
    buyOptionContract,
    closeOptionContract,
    // Holding Auto-HR, Executive Meetings, 120+ Missions, Global Cities, VC & Academy Hearts
    updateHrSettings,
    runAutoHrCycleNow,
    organizeHoldingMeeting,
    assignEmployeeToMission,
    unassignMissionEmployee,
    claimCorporateMission,
    refreshCorporateMissions,
    buyOrUpgradeGlobalCityAsset,
    investInVcStartup,
    advanceVcRound,
    exitVcInvestment,
    loseAcademyHeart,
    refillAcademyHearts,
    addAcademyComboXp,
    // Cashflow Ventures & Flash Arbitrage Wealth Engines
    upgradeVenture,
    collectVentureCash,
    collectAllVentures,
    hireVentureManager,
    claimFlashArbitrageDeal,
    // Master Admin Control Center & Full Binance Pair Universe
    updateAdminConfig,
    adminPatchState,
    adminOverridePrice,
    adminAddCustomPair,
    adminTriggerInstantPayday,
    adminUnlockAllEmpire,
    syncFullBinanceUniverse,
  };
}

export type GameEngine = ReturnType<typeof useGameEngine>;
