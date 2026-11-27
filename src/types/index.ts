export type MarketCategory = 'crypto' | 'bist' | 'global' | 'commodity' | 'fund';

export type NavSection =
  | 'dashboard'
  | 'trade'
  | 'brokerage'
  | 'holding'
  | 'academy'
  | 'game'
  | 'wealth'
  | 'profile'
  | 'store'
  | 'admin';

export interface RealWhaleTrade {
  id: string;
  aggTradeId: number;
  symbol: string;
  binanceSymbol: string;
  side: 'BUY' | 'SELL';
  priceUsd: number;
  priceTry: number;
  quantity: number;
  notionalUsd: number;
  notionalTry: number;
  timestamp: number;
  source: 'Canlı Kripto Emir Akışı';
}

export type HoldingSubTab =
  | 'overview'
  | 'city3d'
  | 'zncfinance'
  | 'meetings'
  | 'operations'
  | 'ipo'
  | 'banking'
  | 'companies';

export type ZncDeskId =
  | 'spotDesk'
  | 'futuresPool'
  | 'ipoUnderwriting'
  | 'cryptoCustody'
  | 'marketMaker'
  | 'primeApi';

export type BrokerageManagerId = 'gm_hakan' | 'gm_selin' | 'gm_kerim' | 'gm_ayse';

export type BrokerageDirectorRole = 'listing' | 'risk' | 'compliance' | 'cto' | 'vip';

export type BrokeragePolicyStance = 'conservative' | 'balanced' | 'aggressive';

export type BrokerageAssetStatus = 'active' | 'monitoring' | 'delisted';

export interface BrokerageListedAsset {
  id: string;
  symbol: string;
  name: string;
  category: 'Kripto' | 'BIST' | 'Küresel' | 'Emtia' | 'Yapay Zeka' | 'Meme / Yüksek Risk';
  dailyVolumeTry: number;
  liquidityScore: number; // 0..100
  riskScore: number; // 0..100 (higher = riskier / SPK delist candidate)
  status: BrokerageAssetStatus;
  listedDay: number;
  promoActive?: boolean;
}

export interface BrokerageListingApplication {
  id: string;
  symbol: string;
  name: string;
  category: BrokerageListedAsset['category'];
  listingFeeTry: number;
  estDailyVolumeTry: number;
  auditScore: number; // 0..100
  riskScore: number; // 0..100
  riskNoteTr: string;
  riskNoteEn: string;
  recommended: 'approve' | 'reject';
}

export interface BrokerageActivityLog {
  id: string;
  day: number;
  actor: string;
  role: string;
  actionTr: string;
  actionEn: string;
  tone: 'success' | 'warning' | 'danger' | 'info';
  timestamp: number;
}

export interface ZncFinanceState {
  established: boolean;
  companyName: string;
  licenseTier: number; // 1..4
  commissionBps: number; // 5..50 (0.05% .. 0.50%)
  activeTraders: number;
  dailyVolumeTry: number;
  accumulatedFeesTry: number;
  totalEarnedTry: number;
  reputationScore: number; // 0..100
  desks: Record<ZncDeskId, number>;
  revenueHistory: number[];
  lastCampaignDay: number;
  // Deep Institutional Brokerage Management Fields
  generalManagerId?: BrokerageManagerId | null;
  autoManageEnabled?: boolean;
  policyStance?: BrokeragePolicyStance;
  directors?: Record<BrokerageDirectorRole, number>; // 0 = vacant, 1..5 = level
  makerFeeBps?: number; // 2..30
  takerFeeBps?: number; // 5..50
  maxClientLeverage?: number; // 10 | 25 | 50 | 100 | 125
  complianceScore?: number; // 0..100 (SPK compliance)
  insuranceFundTry?: number;
  withdrawalsPaused?: boolean;
  listedAssets?: BrokerageListedAsset[];
  listingQueue?: BrokerageListingApplication[];
  activityLog?: BrokerageActivityLog[];
  lastAuditDay?: number;
}

export interface NotificationPreferences {
  whatsappStyle: boolean;
  allowExecutiveMail: boolean;
  allowZncFinanceReports: boolean;
  allowTradeAlerts: boolean;
  allowWhaleAlerts: boolean;
  popupDurationSec: 4 | 7 | 12;
  showPreviewText: boolean;
  customSenderTitle: string;
}

export type HoldingDeptId = 'treasury' | 'rd' | 'energy' | 'pr';

export type TradeSubTab =
  | 'terminal'
  | 'propfund'
  | 'options'
  | 'quant'
  | 'bots'
  | 'multichart'
  | 'scanner'
  | 'backtest'
  | 'portfolio'
  | 'copytrade'
  | 'signals'
  | 'baskets'
  | 'analyses'
  | 'calculator';

export type SubscriptionTier = 'free' | 'pro' | 'vip';
export type AppMode = 'lite' | 'pro';

export type CurrencyDisplay = 'TRY' | 'USD';

export interface MarketInstrument {
  symbol: string;
  binanceSymbol?: string;
  name: string;
  category: MarketCategory;
  sector: string;
  priceTry: number;
  basePriceTry: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  volatility: number;
  maxLeverage: number;
  riskScore?: number;
  sparkline: number[];
  isLiveSynced?: boolean;
}

export interface CandleData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface SpotHolding {
  symbol: string;
  quantity: number;
  avgCostTry: number;
  totalInvestedTry: number;
}

export type MarginMode = 'isolated' | 'cross';
export type PositionSide = 'LONG' | 'SHORT';
export type FuturesContractType = 'usdm' | 'coinm';

export interface LeveragedPosition {
  id: string;
  symbol: string;
  side: PositionSide;
  leverage: number;
  marginMode: MarginMode;
  contractType?: FuturesContractType;
  contractsCount?: number;
  marginTry: number;
  notionalTry: number;
  quantity: number;
  entryPriceTry: number;
  liquidationPriceTry: number;
  takeProfitTry?: number;
  stopLossTry?: number;
  trailingStopPct?: number;
  trailingPeakPriceTry?: number;
  openedAt: number;
}

export interface TradeRecord {
  id: string;
  symbol: string;
  name: string;
  category: MarketCategory;
  type:
    | 'SPOT_BUY'
    | 'SPOT_SELL'
    | 'LONG_OPEN'
    | 'SHORT_OPEN'
    | 'LONG_CLOSE'
    | 'SHORT_CLOSE'
    | 'LIQUIDATION';
  quantity: number;
  priceTry: number;
  notionalTry: number;
  feeTry: number;
  leverage: number;
  realizedPnlTry: number;
  roePct?: number;
  timestamp: number;
  note?: string;
}

export interface OfficeTier {
  level: number;
  id: string;
  name: string;
  subtitle: string;
  costTry: number;
  feeDiscountPct: number;
  passiveBoostPct: number;
  dailyBonusTry: number;
  maxLeverageUnlock: number;
  description: string;
}

export interface CompanyAsset {
  id: string;
  name: string;
  sector:
    | 'Tarım & Hayvancılık'
    | 'Savunma Sanayii'
    | 'Enerji & Maden'
    | 'Teknoloji & Finans'
    | 'İnşaat & AVM';
  description: string;
  baseCostTry: number;
  dailyIncomeTry: number;
  maxLevel: number;
  prestige: number;
}

export interface LuxuryItem {
  id: string;
  brand: string;
  name: string;
  category: 'yacht' | 'watch' | 'jet' | 'car';
  costTry: number;
  resaleRatio: number;
  prestige: number;
  dailyYieldTry: number;
  spec: string;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  category: 'trading' | 'wealth' | 'education' | 'empire' | 'community';
  targetValue: number;
  rewardTry: number;
  rewardXp: number;
  metricKey:
    | 'totalTrades'
    | 'winningTrades'
    | 'maxLeverageUsed'
    | 'netWorthTry'
    | 'completedLessons'
    | 'glossaryViewed'
    | 'companiesOwned'
    | 'luxuryOwned'
    | 'employeesHired'
    | 'officeLevel'
    | 'forumPosts'
    | 'liquidationsSurvived'
    | 'totalProfitTry'
    | 'calculatorUsed';
}

export interface GlossaryTerm {
  id: string;
  term: string;
  english?: string;
  category:
    | 'Temel Kavramlar'
    | 'Teknik Analiz'
    | 'Kaldıraç & Vadeli'
    | 'Kripto & DeFi'
    | 'BIST & Hisse'
    | 'Makroekonomi'
    | 'Risk Yönetimi';
  definition: string;
  example?: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface AcademyTrack {
  id: string;
  stageNumber: number;
  title: string;
  subtitle: string;
  tier: 'Başlangıç' | 'Orta' | 'İleri' | 'Profesyonel';
  accentColor: string;
  certificateTitle: string;
}

export interface AcademyModule {
  id: string;
  trackId: string;
  lessonNumber: number;
  title: string;
  subtitle: string;
  level: 'Başlangıç' | 'Orta' | 'İleri' | 'Profesyonel';
  durationMin: number;
  rewardTry: number;
  rewardXp: number;
  sections: {
    heading: string;
    body: string;
    keyTakeaway: string;
  }[];
  quiz: QuizQuestion[];
}

export interface MarketNotification {
  id: string;
  type: 'whale' | 'liquidation' | 'profit' | 'loss' | 'trade' | 'alert' | 'system';
  title: string;
  detail: string;
  symbol?: string;
  timestamp: number;
  read: boolean;
}

export interface ForumComment {
  id: string;
  author: string;
  rankTitle: string;
  text: string;
  createdAt: number;
}

export interface ForumPost {
  id: string;
  author: string;
  rankTitle: string;
  level: number;
  category:
    | 'Teknik Analiz'
    | 'Kaldıraç Stratejisi'
    | 'BIST Gündem'
    | 'Kripto Sinyal'
    | 'İmparatorluk';
  title: string;
  content: string;
  attachedTrade?: {
    symbol: string;
    side: 'LONG' | 'SHORT' | 'SPOT';
    leverage?: number;
    pnlPct: number;
    pnlTry: number;
  };
  likes: number;
  likedByMe?: boolean;
  createdAt: number;
  comments: ForumComment[];
}

export interface NetWorthPoint {
  day: number;
  timestamp: number;
  netWorthTry: number;
  cashTry: number;
}

export interface PendingOrder {
  id: string;
  symbol: string;
  mode: 'spot' | 'futures';
  side: 'BUY' | 'SELL' | 'LONG' | 'SHORT';
  limitPriceTry: number;
  amountTry: number; // Spot buy notional OR futures margin
  sellFractionPct?: number; // For spot limit sell
  leverage: number;
  marginMode: MarginMode;
  takeProfitTry?: number;
  stopLossTry?: number;
  triggerCondition?: 'lte' | 'gte';
  ocoGroupId?: string;
  ocoRole?: 'TAKE_PROFIT' | 'STOP_LOSS' | 'BREAKOUT' | 'DIP_BUY';
  createdAt: number;
}

export interface PriceAlert {
  id: string;
  symbol: string;
  targetPriceTry: number;
  condition: 'above' | 'below';
  note?: string;
  createdAt: number;
}

export interface TriggeredPriceAlert {
  id: string;
  symbol: string;
  targetPriceTry: number;
  triggeredPriceTry: number;
  condition: 'above' | 'below';
  note?: string;
  triggeredAt: number;
}

export interface EmployeeCandidate {
  id: string;
  name: string;
  role: string;
  specialty: MarketCategory | 'all';
  hireCostTry: number;
  dailySalaryTry: number;
  baseWinRate: number;
  riskProfile: 'Düşük' | 'Orta' | 'Yüksek';
  bio: string;
  avatarColor: string;
}

export interface HiredEmployee {
  id: string;
  candidateId: string;
  name: string;
  role: string;
  specialty: MarketCategory | 'all';
  dailySalaryTry: number;
  winRate: number;
  morale: number; // 0 - 100
  avatarColor: string;
  allocatedCapitalTry: number;
  totalPnlTry: number;
  lastTradePnlTry: number;
  lastTradeSummary: string;
  tradesExecuted: number;
  winningTrades: number;
  pendingBonusTry: number; // Only > 0 when profitable!
  bonusesPaidTry: number;
  consecutiveLosses?: number;
  hiredAt: number;
}

export type HrHiringStrategy = 'balanced_roi' | 'best_winrate' | 'lowest_cost';

export interface HrActionLog {
  id: string;
  type: 'hire' | 'fire' | 'bonus' | 'replace';
  employeeName: string;
  role: string;
  reasonTr: string;
  reasonEn: string;
  cashDeltaTry: number;
  day: number;
  timestamp: number;
}

export interface HrAutomationSettings {
  autoHireEnabled: boolean;
  autoFireUnderperformers: boolean;
  autoBonusTopPerformers: boolean;
  autoReplaceFired: boolean;
  targetTeamSize: number; // 1..14
  minWinRateThreshold: number; // 40..75 (%)
  maxConsecutiveLosses: number; // 1..4 days
  reserveCashTry: number; // Minimum liquid cash kept untouched
  hiringStrategy: HrHiringStrategy;
}

export interface HoldingMeetingRecord {
  id: string;
  typeId: string;
  titleTr: string;
  titleEn: string;
  agendaLabelTr: string;
  agendaLabelEn: string;
  attendeeCount: number;
  day: number;
  summaryTr: string;
  summaryEn: string;
  buffSummary: string;
  timestamp: number;
}

export type CorporateMissionDivision =
  | 'trading'
  | 'treasury'
  | 'ma'
  | 'energy'
  | 'legal'
  | 'global';

export interface CorporateMission {
  id: string;
  code: string;
  division: CorporateMissionDivision;
  difficulty: 'Standart' | 'Stratejik' | 'Kritik' | 'Küresel';
  titleTr: string;
  titleEn: string;
  descTr: string;
  descEn: string;
  requiredDays: number;
  daysLeft: number;
  rewardCashTry: number;
  rewardXp: number;
  creditDelta: number;
  assignedEmployeeId: string | null;
  status: 'open' | 'active' | 'ready' | 'claimed';
}

export interface GlobalCityAssetDef {
  id: string;
  city: 'İstanbul' | 'Dubai' | 'Londra' | 'New York' | 'Tokyo' | 'Zürih';
  nameTr: string;
  nameEn: string;
  sectorTr: string;
  sectorEn: string;
  baseCostTry: number;
  dailyYieldTry: number;
  prestige: number;
  maxLevel: number;
  imageKey: 'tycoonSkyline' | 'holdingTower' | 'companyMall' | 'companyEnergy' | 'companyDefense' | 'miningDatacenter' | 'vcCampus' | 'industryComplex';
}

export interface VcStartupDef {
  id: string;
  name: string;
  sector: 'AI' | 'Fintech' | 'CleanTech' | 'SpaceTech' | 'Biotech' | 'Quantum';
  taglineTr: string;
  taglineEn: string;
  seedTicketTry: number;
  successChancePct: number;
  potentialMultiple: number;
  accent: string;
}

export interface VcInvestment {
  id: string;
  startupId: string;
  name: string;
  sector: VcStartupDef['sector'];
  stage: 'Seed' | 'Series A' | 'Series B' | 'Unicorn IPO';
  investedTry: number;
  currentValueTry: number;
  potentialMultiple: number;
  successChancePct: number;
  accent: string;
  investedDay: number;
}

export interface MiningRigDef {
  id: string;
  name: string;
  tier: string;
  hashrateTh: number;
  costTry: number;
  dailyGrossTry: number;
  dailyPowerCostTry: number;
  description: string;
}

export interface ConsultingContract {
  id: string;
  clientName: string;
  clientType: string;
  aumTry: number;
  durationDays: number;
  daysRemaining: number;
  managementFeeDailyTry: number;
  performanceSharePct: number;
  focusCategory: MarketCategory | 'all';
  brief: string;
  status: 'offer' | 'active' | 'completed';
  assignedEmployeeId: string | null;
  accumulatedPnlTry: number;
}

export interface InboxEmail {
  id: string;
  senderName: string;
  senderRole: string;
  subject: string;
  category: 'balance' | 'consulting' | 'hr' | 'market';
  body: string;
  metrics?: { label: string; value: string; positive?: boolean }[];
  timestamp: number;
  read: boolean;
}

export interface CopyTraderProfile {
  id: string;
  name: string;
  handle: string;
  title: string;
  avatarBg: string;
  winRatePct: number;
  roi30dPct: number;
  followers: number;
  aumTry: number;
  riskScore: number;
  favoriteSymbols: string[];
  strategyNote: string;
}

export interface ActiveCopyTrade {
  traderId: string;
  traderName: string;
  allocatedTry: number;
  currentPnlTry: number;
  tradesCopied: number;
  startedAt: number;
}

export interface BotTradeFeedItem {
  id: string;
  traderId: string;
  traderName: string;
  avatarBg: string;
  symbol: string;
  side: 'LONG' | 'SHORT' | 'SPOT';
  leverage: number;
  actionText: string;
  pnlPct?: number;
  timestamp: number;
}

export interface VaultDeposit {
  id: string;
  vaultId: string;
  name: string;
  aprPct: number;
  principalTry: number;
  accruedYieldTry: number;
  depositedAt: number;
}

export interface ActiveLoan {
  id: string;
  bankId?: string;
  bankName?: string;
  loanType?: string;
  principalTry: number;
  remainingTry: number;
  dailyInterestRatePct: number;
  termDays?: number;
  daysRemaining?: number;
  dailyInstallmentTry?: number;
  paidTry?: number;
  originationFeeTry?: number;
  autoPayEnabled?: boolean;
  takenAt: number;
}

export interface LoanRequestOptions {
  bankId: string;
  bankName: string;
  loanType: string;
  dailyInterestRatePct: number;
  termDays: number;
  minCreditScore: number;
  originationFeePct: number;
  autoPayEnabled?: boolean;
}

export interface OwnedProject {
  id: string;
  templateId: string;
  name: string;
  category: string;
  location: string;
  source: 'auction' | 'construction';
  buildDaysTotal: number;
  daysRemaining: number;
  dailyYieldTry: number;
  totalInvestedTry: number;
  status: 'building' | 'active';
  acquiredAt: number;
}

export interface JournalEntry {
  id: string;
  symbol: string;
  side: 'LONG' | 'SHORT' | 'SPOT';
  strategyTag:
    | 'Trend Takibi'
    | 'Kırılım (Breakout)'
    | 'Destek / Direnç'
    | 'Haber Tepkisi'
    | 'Scalping'
    | 'Plansız / FOMO';
  emotion: 'Sakin & Disiplinli' | 'Özgüvenli' | 'Heyecanlı / FOMO' | 'Tereddütlü' | 'İntikam İşlemi';
  disciplineScore: number; // 1 - 5
  pnlTry?: number;
  note: string;
  createdAt: number;
}

export type IpoStepId = 'audit' | 'underwriter' | 'prospectus' | 'roadshow';
export type IpoUnderwriterTier = 'local' | 'consortium' | 'global';
export type IpoExchange = 'BIST Yıldız Pazar' | 'BIST Ana Pazar' | 'NASDAQ Dual';
export type IpoStatus = 'preparing' | 'ready' | 'listed';

export interface KapDisclosureItem {
  id: string;
  day: number;
  timestamp: number;
  category: 'SERMAYE' | 'TEMETTÜ' | 'GERİ ALIM' | 'BİLANÇO' | 'ÖZEL DURUM' | 'HALKA ARZ';
  title: string;
  summary: string;
  impactPct: number;
  autoGenerated: boolean;
}

export interface SplitActionRecord {
  id: string;
  day: number;
  type: 'bedelli' | 'bedelsiz';
  ratioPct: number;
  priceBeforeTry: number;
  priceAfterTry: number;
  sharesBefore: number;
  sharesAfter: number;
  raisedCashTry: number;
}

export interface HoldingIpoState {
  status: IpoStatus;
  ticker: string;
  exchange: IpoExchange;
  floatPct: number;
  underwriterTier: IpoUnderwriterTier | null;
  completedSteps: IpoStepId[];
  demandMultiple: number;
  ipoPriceTry: number;
  currentPriceTry: number;
  totalShares: number;
  founderSharesPct: number;
  raisedCashTry: number;
  listedAtDay: number | null;
  priceHistory: { day: number; priceTry: number }[];
  totalDividendsPaidTry: number;
  lastDividendDay: number;
  publicInvestorsCount: number;
  analystRating: 'GÜÇLÜ AL' | 'AL' | 'TUT' | 'NÖTR';
  paidInCapitalTry?: number;
  autoKapEnabled?: boolean;
  lastSplitDay?: number;
  kapAnnouncements?: KapDisclosureItem[];
  splitHistory?: SplitActionRecord[];
}

export interface GridBot {
  id: string;
  symbol: string;
  investedTry: number;
  lowerPriceTry: number;
  upperPriceTry: number;
  grids: number;
  entryPriceTry: number;
  lastGridIndex: number;
  realizedProfitTry: number;
  cyclesCompleted: number;
  status: 'active' | 'stopped';
  createdAt: number;
}

export interface DcaPlan {
  id: string;
  symbol: string;
  dailyAmountTry: number;
  totalInvestedTry: number;
  executions: number;
  active: boolean;
  createdAt: number;
}

export interface MarketIpoPosition {
  id: string;
  offerId: string;
  ticker: string;
  companyName: string;
  sector: string;
  offerPriceTry: number;
  currentPriceTry: number;
  shares: number;
  investedTry: number;
  status: 'subscribed' | 'trading';
  daysTraded: number;
  tavanStreak: number;
  purchasedAt: number;
}

export interface OptionContract {
  id: string;
  symbol: string;
  name: string;
  type: 'CALL' | 'PUT';
  strikePriceTry: number;
  spotAtEntryTry: number;
  unitPremiumTry: number;
  contracts: number;
  premiumPaidTry: number;
  impliedVolPct: number;
  expiryDays: number;
  openedDay: number;
  openedAt: number;
}

export interface OwnedVentureState {
  level: number;
  hasManager: boolean;
  lastCollectedAt: number;
  totalEarnedTry: number;
}

export interface AdminConfig {
  commissionRatePct: number; // 0 to 0.5 (default 0.06)
  maxLeverageOverride: number; // 10 to 250 (default 125)
  passiveIncomeMultiplier: number; // 0.5 to 10 (default 1)
  xpMultiplier: number; // 1 to 10 (default 1)
  announcementBanner: string;
  usdTryOverride: number | null;
  customPriceOverrides: Record<string, number>;
  modulesEnabled: {
    copyTrade: boolean;
    options: boolean;
    bots: boolean;
    whaleAlerts: boolean;
  };
}

export interface PlayerState {
  playerName: string;
  inviteCode: string;
  cashTry: number;
  xp: number;
  day: number;
  creditScore: number;
  usdTryRate: number;
  officeLevel: number;
  holdings: Record<string, SpotHolding>;
  positions: LeveragedPosition[];
  pendingOrders: PendingOrder[];
  priceAlerts: PriceAlert[];
  triggeredPriceAlerts?: TriggeredPriceAlert[];
  watchlist: string[];
  trades: TradeRecord[];
  ownedCompanies: Record<string, number>;
  ownedLuxury: Record<string, number>;
  completedModules: string[];
  viewedGlossaryIds: string[];
  claimedBadges: string[];
  calculatorRuns: number;
  maxLeverageUsed: number;
  lastWheelSpinAt: number;
  netWorthHistory: NetWorthPoint[];
  forumPosts: ForumPost[];
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  currency: CurrencyDisplay;
  dataFeedMode: 'binance' | 'simulation';
  subscriptionTier: SubscriptionTier;
  appMode: AppMode;
  adsRemoved: boolean;
  ownedStoreItems: string[];
  dailyStreak: number;
  lastDailyCheckIn: number;
  claimedMissionIds: string[];
  chartDrillsCompleted: number;
  chartDrillsCorrect: number;
  // Holding Management, IPO, Mining, Consulting, Assistant Mail & Copy Trade
  holdingName: string;
  holdingDepartments: Record<HoldingDeptId, number>;
  ipo: HoldingIpoState;
  employees: HiredEmployee[];
  ownedMiningRigs: Record<string, number>;
  consultingContracts: ConsultingContract[];
  inboxEmails: InboxEmail[];
  activeCopyTrades: ActiveCopyTrade[];
  // Banking Vaults, Institutional Loans & Trading Journal
  vaultDeposits: VaultDeposit[];
  activeLoans: ActiveLoan[];
  journalEntries: JournalEntry[];
  // Game Arena: Auctions, Projects, 1v1 Duels, Season Pass & CEO Events
  ownedProjects: OwnedProject[];
  claimedPassLevels: number[];
  arenaWins: number;
  arenaLosses: number;
  arenaStreak: number;
  resolvedEventIds: string[];
  // Automated Exchange Bots, Recurring DCA, Market IPO Launchpad & Competitive League
  gridBots: GridBot[];
  dcaPlans: DcaPlan[];
  marketIpoPositions: MarketIpoPosition[];
  claimedLeagueTiers: string[];
  optionContracts: OptionContract[];
  // Duolingo Academy + Holding Auto-HR, Meetings & 120+ Missions + Global Tycoon & VC
  academyHearts: number;
  academyComboXp: number;
  hrSettings: HrAutomationSettings;
  hrLogs: HrActionLog[];
  holdingMeetings: HoldingMeetingRecord[];
  corporateMissions: CorporateMission[];
  activeBuffs: {
    moraleBoostDays: number;
    winRateBoostPct: number;
    dealBonusPct: number;
  };
  globalCityAssets: Record<string, number>;
  vcInvestments: VcInvestment[];
  // Cashflow Ventures + Master Admin Config + ZncFinance Brokerage + Notification Prefs + Meta Progression
  ownedVentures: Record<string, OwnedVentureState>;
  flashDealsClaimed: number;
  comboStreak: number;
  claimedWealthMilestones?: number[];
  lastCeoBriefingDay?: number;
  skillLevels?: Record<string, number>;
  bonusSkillPoints?: number;
  defeatedBossIds?: string[];
  prestigeLevel?: number;
  adminConfig: AdminConfig;
  zncFinance: ZncFinanceState;
  notificationPrefs: NotificationPreferences;
}

export interface LiveFlashCatalyst {
  id: string;
  titleTr: string;
  titleEn: string;
  descTr: string;
  descEn: string;
  symbols: string[];
  bonusCashTry: number;
  bonusXp: number;
  multiplierLabel: string;
  actionKind: 'trade' | 'znc' | 'arena';
  claimed: boolean;
}

