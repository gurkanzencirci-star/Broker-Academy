export type SkillBranchId = 'trading' | 'tycoon' | 'quant' | 'apex';

export interface SkillNodeDef {
  id: string;
  branch: SkillBranchId;
  nameTr: string;
  nameEn: string;
  descTr: string;
  descEn: string;
  maxLevel: number;
  costPerLevel: number; // Skill Points
  effectLabelTr: (lvl: number) => string;
  effectLabelEn: (lvl: number) => string;
}

export const SKILL_BRANCHES: {
  id: SkillBranchId;
  titleTr: string;
  titleEn: string;
  subtitleTr: string;
  subtitleEn: string;
  accent: string;
}[] = [
  {
    id: 'trading',
    titleTr: 'Borsa & Kaldıraç Ustalığı',
    titleEn: 'Trading & Leverage Mastery',
    subtitleTr: 'Komisyon indirimi, kâr çarpanı ve blitz bonusu',
    subtitleEn: 'Fee reduction, profit multiplier & blitz payout',
    accent: '#0ECB81',
  },
  {
    id: 'tycoon',
    titleTr: 'ZncFinance & Holding Gücü',
    titleEn: 'ZncFinance & Holding Power',
    subtitleTr: 'Borsa komisyonları, şirket ve çalışan verimi',
    subtitleEn: 'Exchange fees, subsidiary & staff output',
    accent: '#FCD535',
  },
  {
    id: 'quant',
    titleTr: 'İstihbarat & Kombo Bilimi',
    titleEn: 'Quant & Combo Science',
    subtitleTr: 'Hızlı XP, fırsat bonusu ve seri çarpanı',
    subtitleEn: 'Faster XP, catalyst bonuses & streak scaling',
    accent: '#38BDF8',
  },
  {
    id: 'apex',
    titleTr: 'Arena & Balina Avı',
    titleEn: 'Arena & Whale Hunting',
    subtitleTr: 'Boss saldırı gücü, kasa şansı ve kritik hasar',
    subtitleEn: 'Boss raid damage, vault luck & crit power',
    accent: '#F472B6',
  },
];

export const SKILL_TREE_NODES: SkillNodeDef[] = [
  // TRADING BRANCH
  {
    id: 'sk_fee_cut',
    branch: 'trading',
    nameTr: 'Kurumsal Komisyon İndirimi',
    nameEn: 'Institutional Fee Discount',
    descTr: 'Tüm spot ve vadeli işlem komisyonlarını kalıcı olarak azaltır.',
    descEn: 'Permanently reduces spot and futures execution fees.',
    maxLevel: 5,
    costPerLevel: 1,
    effectLabelTr: (l) => `-%${l * 12} Komisyon`,
    effectLabelEn: (l) => `-${l * 12}% Fees`,
  },
  {
    id: 'sk_arena_payout',
    branch: 'trading',
    nameTr: 'Blitz & Crash Çarpanı',
    nameEn: 'Blitz & Crash Multiplier',
    descTr: 'Arena hızlı oyunlarında kazanç ödemelerini kalıcı olarak artırır.',
    descEn: 'Boosts winning payouts in Price Blitz, Crash & Vault Mines.',
    maxLevel: 5,
    costPerLevel: 1,
    effectLabelTr: (l) => `+%${l * 6} Oyun Kazancı`,
    effectLabelEn: (l) => `+${l * 6}% Game Payout`,
  },
  {
    id: 'sk_profit_surge',
    branch: 'trading',
    nameTr: 'Kâr Realizasyon Gücü',
    nameEn: 'Profit Realization Edge',
    descTr: 'Kârlı kapanan işlemlerde ekstra broker performans primi ekler.',
    descEn: 'Adds extra execution bonus on profitable trade closes.',
    maxLevel: 4,
    costPerLevel: 2,
    effectLabelTr: (l) => `+%${l * 8} Ekstra Kâr`,
    effectLabelEn: (l) => `+${l * 8}% Bonus Profit`,
  },
  {
    id: 'sk_liquidation_armor',
    branch: 'trading',
    nameTr: 'Risk Yönetimi Kalkanı',
    nameEn: 'Risk Shield Protocol',
    descTr: 'Kayıplı turlarda XP kazanımını ve sermaye dayanıklılığını artırır.',
    descEn: 'Boosts resilience and recovery XP during tough market swings.',
    maxLevel: 4,
    costPerLevel: 1,
    effectLabelTr: (l) => `+%${l * 15} Telafi XP`,
    effectLabelEn: (l) => `+${l * 15}% Recovery XP`,
  },

  // TYCOON BRANCH
  {
    id: 'sk_znc_rev',
    branch: 'tycoon',
    nameTr: 'ZncFinance Hacim Motoru',
    nameEn: 'ZncFinance Volume Engine',
    descTr: 'ZncFinance Borsa A.Ş. günlük komisyon gelirlerini kalıcı olarak katlar.',
    descEn: 'Permanently amplifies ZncFinance daily brokerage commission revenue.',
    maxLevel: 5,
    costPerLevel: 1,
    effectLabelTr: (l) => `+%${l * 15} ZncFinance Geliri`,
    effectLabelEn: (l) => `+${l * 15}% ZncFinance Yield`,
  },
  {
    id: 'sk_passive_empire',
    branch: 'tycoon',
    nameTr: 'Holding Temettü Sinerjisi',
    nameEn: 'Holding Dividend Synergy',
    descTr: 'İştirak şirketleri, mining ve pasif gelir motorlarını güçlendirir.',
    descEn: 'Multiplies daily passive returns across all holding assets.',
    maxLevel: 5,
    costPerLevel: 1,
    effectLabelTr: (l) => `+%${l * 12} Pasif Gelir`,
    effectLabelEn: (l) => `+${l * 12}% Passive Income`,
  },
  {
    id: 'sk_staff_mastery',
    branch: 'tycoon',
    nameTr: 'Elit Broker Akademisi',
    nameEn: 'Elite Broker Mentorship',
    descTr: 'İşe alınan tüm çalışanların kazanma oranı ve performansını yükseltir.',
    descEn: 'Elevates hired broker team win rate and net profitability.',
    maxLevel: 4,
    costPerLevel: 2,
    effectLabelTr: (l) => `+%${l * 3} Ekip Başarısı`,
    effectLabelEn: (l) => `+${l * 3}% Team Win Rate`,
  },
  {
    id: 'sk_znc_growth',
    branch: 'tycoon',
    nameTr: 'Viral Yatırımcı Çekimi',
    nameEn: 'Viral Trader Acquisition',
    descTr: 'ZncFinance günlük yeni yatırımcı katılım hızını artırır.',
    descEn: 'Accelerates daily trader signups on your ZncFinance exchange.',
    maxLevel: 4,
    costPerLevel: 1,
    effectLabelTr: (l) => `+%${l * 20} Üye Akışı`,
    effectLabelEn: (l) => `+${l * 20}% Trader Inflow`,
  },

  // QUANT BRANCH
  {
    id: 'sk_xp_turbo',
    branch: 'quant',
    nameTr: 'Hızlandırılmış Kariyer XP',
    nameEn: 'Hyper Career XP',
    descTr: 'Tüm görev, oyun ve işlemlerden kazanılan XP hızını kalıcı artırır.',
    descEn: 'Permanently multiplies XP earned across all activities.',
    maxLevel: 5,
    costPerLevel: 1,
    effectLabelTr: (l) => `+%${l * 15} XP Hızı`,
    effectLabelEn: (l) => `+${l * 15}% XP Gain`,
  },
  {
    id: 'sk_flash_boost',
    branch: 'quant',
    nameTr: 'Piyasa Fırsat Radarı',
    nameEn: 'Catalyst Radar Amplifier',
    descTr: 'Canlı Piyasa Fırsat Penceresi ve momentum görev ödüllerini büyütür.',
    descEn: 'Scales Flash Catalyst and instant momentum quest rewards.',
    maxLevel: 5,
    costPerLevel: 1,
    effectLabelTr: (l) => `+%${l * 20} Fırsat Ödülü`,
    effectLabelEn: (l) => `+${l * 20}% Catalyst Bonus`,
  },
  {
    id: 'sk_ceo_brief',
    branch: 'quant',
    nameTr: 'CEO Yönetim Kurulu Primi',
    nameEn: 'Executive Board Bonus',
    descTr: 'Günlük CEO Raporu onay primini ve kurumsal kredi etkisini artırır.',
    descEn: 'Boosts daily CEO Report approval dividend payouts.',
    maxLevel: 4,
    costPerLevel: 2,
    effectLabelTr: (l) => `+%${l * 25} CEO Primi`,
    effectLabelEn: (l) => `+${l * 25}% CEO Bonus`,
  },
  {
    id: 'sk_combo_master',
    branch: 'quant',
    nameTr: 'Kombo Çarpan Ustası',
    nameEn: 'Combo Streak Architect',
    descTr: 'Seri kombo çarpanının üst limitini ve büyüme hızını artırır.',
    descEn: 'Expands maximum combo streak multiplier potential.',
    maxLevel: 4,
    costPerLevel: 1,
    effectLabelTr: (l) => `+${(l * 0.25).toFixed(2)}x Maks Kombo`,
    effectLabelEn: (l) => `+${(l * 0.25).toFixed(2)}x Max Combo`,
  },

  // APEX BRANCH
  {
    id: 'sk_boss_atk',
    branch: 'apex',
    nameTr: 'Balina Avcısı Saldırısı',
    nameEn: 'Whale Hunter Strike',
    descTr: 'Balina Boss Savaşlarında tüm saldırı kartlarının hasarını artırır.',
    descEn: 'Increases all tactical card attack damage in Whale Boss Raids.',
    maxLevel: 5,
    costPerLevel: 1,
    effectLabelTr: (l) => `+%${l * 12} Boss Hasarı`,
    effectLabelEn: (l) => `+${l * 12}% Boss Damage`,
  },
  {
    id: 'sk_boss_shield',
    branch: 'apex',
    nameTr: 'Kurumsal Hedge Zırhı',
    nameEn: 'Institutional Hedge Armor',
    descTr: 'Boss Savaşlarında başlangıç canını ve kalkan kartlarını güçlendirir.',
    descEn: 'Boosts starting HP and shield values in Boss Raids.',
    maxLevel: 5,
    costPerLevel: 1,
    effectLabelTr: (l) => `+${l * 12} Max Can & Kalkan`,
    effectLabelEn: (l) => `+${l * 12} Max HP & Shield`,
  },
  {
    id: 'sk_boss_loot',
    branch: 'apex',
    nameTr: 'Efsanevi Ganimet Çarpanı',
    nameEn: 'Legendary Raid Loot',
    descTr: 'Boss zaferleri ve Kasa Avı ödüllerinden elde edilen nakiti katlar.',
    descEn: 'Multiplies cash loot from Whale Boss victories and Vault Mines.',
    maxLevel: 4,
    costPerLevel: 2,
    effectLabelTr: (l) => `+%${l * 20} Ganimet`,
    effectLabelEn: (l) => `+${l * 20}% Loot Value`,
  },
  {
    id: 'sk_crit_eye',
    branch: 'apex',
    nameTr: 'Kritik Kırılım Gözü',
    nameEn: 'Critical Breakout Eye',
    descTr: 'Boss savaşlarında 1.75x kritik vuruş ihtimalini kalıcı artırır.',
    descEn: 'Permanently boosts 1.75x critical strike chance in Boss Raids.',
    maxLevel: 4,
    costPerLevel: 1,
    effectLabelTr: (l) => `+%${l * 8} Kritik Şansı`,
    effectLabelEn: (l) => `+${l * 8}% Crit Chance`,
  },
];

export interface SkillBonuses {
  feeDiscountPct: number;
  arenaPayoutMult: number;
  zncRevenueMult: number;
  passiveIncomeMult: number;
  xpMult: number;
  flashBonusMult: number;
  ceoBriefMult: number;
  bossDamageMult: number;
  bossBonusHp: number;
  bossLootMult: number;
  bossCritChancePct: number;
  totalSpentSp: number;
}

export function calculateSkillBonuses(
  skillLevels: Record<string, number> = {},
  prestigeLevel = 0
): SkillBonuses {
  const lv = (id: string) => skillLevels[id] ?? 0;
  const prestigeMult = 1 + prestigeLevel * 0.5;

  let totalSpentSp = 0;
  for (const node of SKILL_TREE_NODES) {
    totalSpentSp += lv(node.id) * node.costPerLevel;
  }

  return {
    feeDiscountPct: Math.min(60, lv('sk_fee_cut') * 12),
    arenaPayoutMult: 1 + lv('sk_arena_payout') * 0.06,
    zncRevenueMult: (1 + lv('sk_znc_rev') * 0.15) * prestigeMult,
    passiveIncomeMult: (1 + lv('sk_passive_empire') * 0.12) * prestigeMult,
    xpMult: (1 + lv('sk_xp_turbo') * 0.15) * prestigeMult,
    flashBonusMult: (1 + lv('sk_flash_boost') * 0.2) * prestigeMult,
    ceoBriefMult: (1 + lv('sk_ceo_brief') * 0.25) * prestigeMult,
    bossDamageMult: 1 + lv('sk_boss_atk') * 0.12,
    bossBonusHp: lv('sk_boss_shield') * 12,
    bossLootMult: (1 + lv('sk_boss_loot') * 0.2) * prestigeMult,
    bossCritChancePct: 12 + lv('sk_crit_eye') * 8,
    totalSpentSp,
  };
}

export const PRESTIGE_REQUIREMENT_TRY = 25_000_000;

export interface RaidBossDef {
  id: string;
  tier: number;
  nameTr: string;
  nameEn: string;
  titleTr: string;
  titleEn: string;
  quoteTr: string;
  quoteEn: string;
  maxHp: number;
  baseAttack: number;
  rewardTry: number;
  rewardXp: number;
  bonusSp: number;
  accent: string;
  portrait: string;
  attacks: {
    nameTr: string;
    nameEn: string;
    damage: number;
    shieldBreak?: boolean;
    selfHeal?: number;
  }[];
}

export const WHALE_RAID_BOSSES: RaidBossDef[] = [
  {
    id: 'boss_viktor',
    tier: 1,
    nameTr: 'Ayı Baronu Viktor',
    nameEn: 'Bear Baron Viktor',
    titleTr: 'Açığa Satış Fon Yöneticisi',
    titleEn: 'Short-Seller Fund Chief',
    quoteTr: 'Tüm boğaları panik satışına zorlayacağım!',
    quoteEn: 'I will force every bull into panic liquidation!',
    maxHp: 110,
    baseAttack: 15,
    rewardTry: 185_000,
    rewardXp: 260,
    bonusSp: 1,
    accent: '#F6465D',
    portrait: '/src/assets/images/boss_viktor_bear_1795804451819.jpg',
    attacks: [
      { nameTr: 'Sert Short Baskısı', nameEn: 'Heavy Short Press', damage: 16 },
      { nameTr: 'Panik Haber Dalgası', nameEn: 'FUD News Wave', damage: 21 },
      { nameTr: 'Pozisyon Kapatma & Toparlanma', nameEn: 'Cover & Regroup', damage: 12, selfHeal: 10 },
    ],
  },
  {
    id: 'boss_hft9000',
    tier: 2,
    nameTr: 'Algoritma HFT-9000',
    nameEn: 'Algorithm HFT-9000',
    titleTr: 'Mikrosaniye Flash-Crash Botu',
    titleEn: 'Microsecond Flash-Crash Bot',
    quoteTr: 'Emir defterini senden 1000 kat hızlı okuyorum.',
    quoteEn: 'I read the order book 1000x faster than human eyes.',
    maxHp: 155,
    baseAttack: 20,
    rewardTry: 440_000,
    rewardXp: 460,
    bonusSp: 1,
    accent: '#38BDF8',
    portrait: '/src/assets/images/boss_hft_algo_1795804453537.jpg',
    attacks: [
      { nameTr: 'Spoofing Emir Yağmuru', nameEn: 'Spoofing Order Barrage', damage: 22 },
      { nameTr: 'Stop-Loss Avı', nameEn: 'Stop-Loss Sweep', damage: 26, shieldBreak: true },
      { nameTr: 'HFT Arbitraj Yenilemesi', nameEn: 'HFT Arb Recharge', damage: 15, selfHeal: 14 },
    ],
  },
  {
    id: 'boss_moby',
    tier: 3,
    nameTr: 'Moby Balina Karteli',
    nameEn: 'Moby Whale Syndicate',
    titleTr: 'Küresel Kripto Balina İttifakı',
    titleEn: 'Global Crypto Whale Cartel',
    quoteTr: 'Likidite havuzunun gerçek sahibi biziz!',
    quoteEn: 'We own the liquidity pool!',
    maxHp: 210,
    baseAttack: 25,
    rewardTry: 980_000,
    rewardXp: 780,
    bonusSp: 2,
    accent: '#A855F7',
    portrait: '/src/assets/images/boss_moby_whale_1795804453998.jpg',
    attacks: [
      { nameTr: 'Balina Satış Duvarı', nameEn: 'Whale Sell Wall', damage: 27 },
      { nameTr: 'Likidasyon Zinciri', nameEn: 'Liquidation Cascade', damage: 32, shieldBreak: true },
      { nameTr: 'OTC Birikim Hamlesi', nameEn: 'OTC Accumulation', damage: 18, selfHeal: 20 },
    ],
  },
  {
    id: 'boss_hawk',
    tier: 4,
    nameTr: 'Merkez Bankası Şahini',
    nameEn: 'Central Bank Hawk',
    titleTr: 'Faiz & Likidite Titanı',
    titleEn: 'Rate-Hike & Liquidity Titan',
    quoteTr: 'Tek bir basın açıklamasıyla tüm piyasayı dondururum.',
    quoteEn: 'One press conference freezes every risk asset on earth.',
    maxHp: 275,
    baseAttack: 30,
    rewardTry: 2_450_000,
    rewardXp: 1_250,
    bonusSp: 2,
    accent: '#F59E0B',
    portrait: '/src/assets/images/boss_hawk_central_1795804455441.jpg',
    attacks: [
      { nameTr: 'Sürpriz 100 bps Faiz Artışı', nameEn: 'Surprise 100bps Hike', damage: 34 },
      { nameTr: 'Parasal Sıkılaştırma Şoku', nameEn: 'QT Liquidity Drain', damage: 38, shieldBreak: true },
      { nameTr: 'Rezerv Savunması', nameEn: 'Reserve Defense', damage: 22, selfHeal: 26 },
    ],
  },
  {
    id: 'boss_vanguard',
    tier: 5,
    nameTr: 'Gölge Fon BlackApex',
    nameEn: 'Shadow Fund BlackApex',
    titleTr: '10 Trilyon $ Final Boss',
    titleEn: '$10 Trillion Apex Boss',
    quoteTr: 'ZncFinance dahil tüm borsaları yutmaya geldik!',
    quoteEn: 'We came to swallow every exchange including ZncFinance!',
    maxHp: 360,
    baseAttack: 36,
    rewardTry: 6_500_000,
    rewardXp: 2_600,
    bonusSp: 3,
    accent: '#FCD535',
    portrait: '/src/assets/images/boss_blackapex_shadow_1795804455366.jpg',
    attacks: [
      { nameTr: 'Düşmanca Devralma', nameEn: 'Hostile Takeover', damage: 40 },
      { nameTr: 'Küresel Sistemik Şok', nameEn: 'Global Systemic Shock', damage: 46, shieldBreak: true },
      { nameTr: 'Hazine Enjeksiyonu', nameEn: 'Treasury Injection', damage: 28, selfHeal: 34 },
    ],
  },
];

export interface TacticalCardDef {
  id: string;
  nameTr: string;
  nameEn: string;
  descTr: string;
  descEn: string;
  energy: number;
  damage: number;
  shield: number;
  heal: number;
  weakenBoss?: boolean;
  accent: string;
}

export const TACTICAL_RAID_DECK: TacticalCardDef[] = [
  {
    id: 'card_squeeze',
    nameTr: 'Short Squeeze',
    nameEn: 'Short Squeeze',
    descTr: 'Güçlü alım baskısıyla doğrudan 30 hasar vurur.',
    descEn: 'Unleash heavy buy pressure for 30 direct damage.',
    energy: 2,
    damage: 30,
    shield: 0,
    heal: 0,
    accent: '#0ECB81',
  },
  {
    id: 'card_dca',
    nameTr: 'Kademeli Alım (DCA)',
    nameEn: 'Scaled DCA Strike',
    descTr: '14 hasar verir ve +10 kurumsal kalkan ekler.',
    descEn: 'Deal 14 damage and gain +10 institutional shield.',
    energy: 1,
    damage: 14,
    shield: 10,
    heal: 0,
    accent: '#38BDF8',
  },
  {
    id: 'card_hedge',
    nameTr: 'Opsiyon Hedge Kalkanı',
    nameEn: 'Options Hedge Shield',
    descTr: '+26 güçlü kalkan ile Boss saldırısını bloke eder.',
    descEn: 'Gain +26 shield to absorb incoming boss damage.',
    energy: 1,
    damage: 0,
    shield: 26,
    heal: 0,
    accent: '#A855F7',
  },
  {
    id: 'card_125x',
    nameTr: '125x Kaldıraç Füze',
    nameEn: '125x Leverage Strike',
    descTr: 'Devasa 54 hasarlı yüksek kaldıraçlı kırılım vuruşu!',
    descEn: 'Massive 54 damage leveraged breakout strike!',
    energy: 3,
    damage: 54,
    shield: 0,
    heal: 0,
    accent: '#FCD535',
  },
  {
    id: 'card_znc_liq',
    nameTr: 'ZncFinance Likidite',
    nameEn: 'ZncFinance Liquidity',
    descTr: '+20 Can yeniler ve 12 hasar verir.',
    descEn: 'Restore +20 HP and deal 12 damage.',
    energy: 1,
    damage: 12,
    shield: 0,
    heal: 20,
    accent: '#25D366',
  },
  {
    id: 'card_trap',
    nameTr: 'Balina Tuzağı',
    nameEn: 'Whale Bear Trap',
    descTr: '20 hasar verir ve Boss’un sıradaki saldırısını %45 zayıflatır.',
    descEn: 'Deal 20 damage and weaken the next boss attack by 45%.',
    energy: 2,
    damage: 20,
    shield: 8,
    heal: 0,
    weakenBoss: true,
    accent: '#FB7185',
  },
];
