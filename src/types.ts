export type UserRole = 'USER' | 'ADMIN' | 'VIP';

export type KeyStatus = 'UNUSED' | 'ACTIVE' | 'EXPIRED';

export interface ActivationKey {
  id: string; // e.g. "KEY-89412-2849"
  keyCode: string; // e.g. "ABCD-7X9P-K2LM"
  durationDays: number; // 10, 20, 30, or custom
  createdAt: string; // ISO date
  activatedAt?: string; // ISO date
  expiresAt?: string; // ISO date
  status: KeyStatus;
  activatedByUserId?: string;
  activatedByTelegramId?: string;
  activatedByUsername?: string;
  createdByAdminId?: string;
  createdByUsername?: string;
  note?: string;
}

export interface TelegramUser {
  id: string; // Internal ID or Telegram ID
  telegramId: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  isUnlimitedAdmin: boolean;
  isSubActive?: boolean;
  remainingDays?: number;
  hasActiveKey?: boolean;
  keyExpiryDate?: string; // ISO date when key subscription ends
  keyActivatedAt?: string; // ISO date when current key was activated
  activeKeyCode?: string; // Current key code e.g. "ABCD-7X9P-K2LM"
  keyDurationDays?: number; // Total days active
  isVip: boolean;
  vipTier?: 'BASIC' | 'PRO' | 'ULTIMATE';
  freeGenerationsRemaining: number;
  totalShowcases: number;
  totalCollages: number;
  totalDescriptions: number;
  savedWatermark: string;
  referralCode: string;
  referredBy?: string;
  referralCount: number;
  lastActiveAt: string;
  createdAt: string;
  isBanned: boolean;
  banReason?: string;
}

export type TransactionType =
  | 'PURCHASE'
  | 'ADMIN_GRANT'
  | 'GENERATION_USAGE'
  | 'REFUND'
  | 'PROMO'
  | 'DAILY_BONUS'
  | 'REFERRAL_REWARD'
  | 'ADJUSTMENT';

export interface CreditTransaction {
  id: string; // e.g. "XVN-89347201"
  userId: string;
  telegramId: string;
  username: string;
  amount: number; // positive or negative
  type: TransactionType;
  previousBalance: number | 'UNLIMITED';
  newBalance: number | 'UNLIMITED';
  adminId?: string;
  timestamp: string;
  note: string;
  status: 'COMPLETED' | 'PENDING' | 'REFUNDED' | 'FAILED';
  relatedJobId?: string;
}

export interface PaymentPackage {
  id: string;
  name: string;
  credits: number;
  priceINR: number;
  bonusCredits?: number;
  popular?: boolean;
  tag?: string;
  description?: string;
}

export type CreditPackage = PaymentPackage;

export interface PaymentRequest {
  id: string; // e.g. "PAY-49201"
  userId: string;
  telegramId: string;
  username: string;
  packageId: string;
  packageName: string;
  credits: number;
  amountINR: number;
  paymentProofUrl: string;
  paymentMethod: 'UPI' | 'QR' | 'CRYPTO' | 'BANK_TRANSFER';
  transactionRef?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  rejectionReason?: string;
}

export interface PromoCode {
  code: string;
  creditReward: number;
  discountPercent?: number;
  maxUses: number;
  currentUses: number;
  perUserLimit: number;
  expiresAt: string;
  isActive: boolean;
  usedByUserIds: string[];
}

export type CollageGrid = 'AUTO' | '1x1' | '2x1' | '2x2' | '3x2' | '3x3' | '4x2' | '4x3' | '5x2' | '5x3' | 'SMART';

export type WatermarkType = 'BOT' | 'NONE' | 'CUSTOM' | 'DIAGONAL';

export type CollageExportFormat = 'png' | 'jpeg' | 'webp';

export type Collage20Mode = 'EVEN' | 'ODD';
export type ImageFitMode = 'FIT' | 'COVER';
export type ResolutionPreset = 'SQUARE' | 'PORTRAIT' | 'LANDSCAPE' | 'CUSTOM';

export interface Collage20Config {
  mode: Collage20Mode; // EVEN: 4x5, ODD: 5x4 (both exactly 20 photos)
  fitMode: ImageFitMode; // FIT: 100% visible, neutral bg; COVER: edge-to-edge
  resolutionPreset: ResolutionPreset;
  customWidth?: number;
  customHeight?: number;
  backgroundColor: string; // Default: #090d16
  tileGutter: number; // Default: 0px
  outerPadding: number; // Default: 0px
  borderWidth: number; // Default: 0px
  borderColor: string;
  showNumbers: boolean; // 01 to 20 badges
  watermarkText?: string;
  exportFormat: CollageExportFormat;
  exportQuality: number; // 0.8 to 1.0 (default 0.95)
}

export interface CollageConfig {
  layout: CollageGrid;
  borderPx: number; // 0, 1, 2, 3, 5, 10
  borderColor: string;
  cornerRadius: number; // 0, 8, 16, 24
  cropPhoneUI: boolean;
  smartAIOrdering: boolean;
  watermarkType: WatermarkType;
  customWatermarkText: string;
  gap: number;
  backgroundColor: string;
  exportFormat?: CollageExportFormat;
  exportQuality?: number; // 0.8 to 1.0 (default 0.95)
}

export type DescriptionPlatform = 'eldorado' | 'g2g' | 'ebay' | 'playerauctions' | 'telegram' | 'custom';

export type DescriptionStyle = 'premium' | 'minimal' | 'bullet' | 'sales';

export type DescriptionLength = 'detailed' | 'standard' | 'short';

export type EmojiDensity = 'medium' | 'high' | 'minimal';

export interface DescriptionConfig {
  platform: DescriptionPlatform;
  style: DescriptionStyle;
  length: DescriptionLength;
  emojiLevel: EmojiDensity;
  customPriceINR?: number;
  contactHandle?: string;
}

export type DescriptionTier = 'BASIC' | 'TG_PRO' | 'TG_MID' | 'ADVANCED' | 'DISCORD' | 'FACEBOOK' | 'PA_ELDORADO' | 'AUDIT' | 'PRICE_ESTIMATE';

export type MarketplacePlatform = 'ebay' | 'g2g' | 'playerauctions' | 'eldorado' | 'discord' | 'facebook' | 'other';

export interface PokemonHighlight {
  name: string;
  cp: number;
  isShiny: boolean;
  isLegendary: boolean;
  isShadow: boolean;
  isPurified?: boolean;
  isHundo?: boolean;
  specialBackground?: string;
  costume?: string;
  imageIndex?: number;
}

export interface SearchFilterHighlight {
  query: string;
  count: number;
  imageIndex?: number;
}

export interface CategoryFilterCounts {
  buddies?: number;
  hatched?: number;
  lucky?: number;
  legendary?: number;
  mythical?: number;
  purified?: number;
  shadow?: number;
  shiny?: number;
  eventCostume?: number;
  traded?: number;
  canEvolve?: number;
  canMegaEvolve?: number;
  locationBackground?: number;
  specialBackground?: number;
  adventureEffect?: number;
  dynamax?: number;
  gigantamax?: number;
  hundo4Star?: number;
  vintage2016?: number;
  vintage2017?: number;
  vintage2018?: number;
  vintage2019?: number;
  vintage2020?: number;
  ultraBeasts?: number;
  customCategories?: Array<{ name: string; count: number }>;
}

export interface ExtractedPokemonData {
  trainerNickname?: string;
  trainerLevel?: number;
  levelXpProgress?: string;
  stardust?: number;
  pokeCoins?: number;
  xp?: number;
  totalXp?: number;
  pokemonCount?: number;
  pokemonStorageUsed?: number;
  pokemonStorageTotal?: number;
  eggStorageUsed?: number;
  eggStorageTotal?: number;
  distanceWalkedKm?: number;
  pokemonCaught?: number;
  pokestopsVisited?: number;
  accountStartDate?: string;
  trainerTeam?: string;
  friendsCount?: number;
  itemCount?: number;
  medalCount?: number;
  categoryCounts?: CategoryFilterCounts;
  highCpPokemon: PokemonHighlight[];
  shinyPokemon: PokemonHighlight[];
  legendaryPokemon: PokemonHighlight[];
  shinyLegendaryPokemon: PokemonHighlight[];
  shinyLegendaryOver3000Pokemon?: PokemonHighlight[];
  shinyCount?: number;
  legendaryCount?: number;
  shinyLegendaryCount?: number;
  shinyLegendaryOver3000Count?: number;
  over3000Count?: number;
  over4000Count?: number;
  hundoCount?: number;
  shadowPokemon: PokemonHighlight[];
  hundoPokemon: PokemonHighlight[];
  specialBackgroundPokemon: PokemonHighlight[];
  costumePokemon: PokemonHighlight[];
  searchFilters: SearchFilterHighlight[];
  keyHighlights: string[];
  whyStandsOut: string[];
  suggestedSmartOrder?: number[]; // indices of screenshots ordered by marketplace priority
  unsupportedClaimsRemoved?: string[];
  validationConfidence: number; // 0-100%
}

export interface MarketplaceListing {
  platform: MarketplacePlatform;
  title: string;
  shortDescription: string;
  fullDescription: string;
  bulletPoints: string[];
  tags: string[];
  suggestedPriceINR?: number;
}

export interface ShowcaseJob {
  id: string; // e.g. "SHW-38291"
  userId: string;
  telegramId: string;
  username: string;
  mode: 'FULL' | 'COLLAGE_ONLY' | 'DESCRIPTION_ONLY' | 'MARKETPLACE_ONLY';
  descriptionTier: DescriptionTier;
  marketplacePlatform?: MarketplacePlatform;
  screenshotUrls: string[];
  screenshotBase64s?: string[];
  collageUrls: string[];
  collageBase64s?: string[];
  rawAIDescription: string;
  verifiedAIDescription: string;
  marketplaceListing?: MarketplaceListing;
  extractedData?: ExtractedPokemonData;
  collageConfig: CollageConfig;
  creditCost: number;
  status: 'PENDING' | 'ANALYZING' | 'RENDERING' | 'COMPLETED' | 'FAILED';
  errorMessage?: string;
  createdAt: string;
  completedAt?: string;
}

export interface BroadcastTargetFilter {
  target: 'ALL' | 'ACTIVE_7D' | 'CREDIT_HOLDERS' | 'VIP_USERS' | 'TRIAL_USERS' | 'NEW_USERS';
  estimatedRecipients: number;
}

export interface BroadcastLog {
  id: string; // e.g. "BRD-90381"
  adminId: string;
  adminUsername: string;
  messageText: string;
  mediaUrl?: string;
  targetFilter: string;
  totalRecipients: number;
  delivered: number;
  failed: number;
  blocked: number;
  successRate: number;
  status: 'COMPLETED' | 'SENDING' | 'FAILED';
  createdAt: string;
}

export interface UserFeedback {
  id: string;
  userId: string;
  telegramId: string;
  username: string;
  rating: 'EXCELLENT' | 'GOOD' | 'AVERAGE' | 'POOR';
  comment: string;
  createdAt: string;
}

export interface SystemSettings {
  botName: string;
  tagline: string;
  version: string;
  creditPriceINR: number;
  freeTrialCount: number;
  dailyBonusAmount: number;
  referralRewardAmount: number;
  defaultWatermark: string;
  maxScreenshotsPerJob: number;
  adminIds: string[];
  maintenanceMode: boolean;
  telegramBotTokenConfigured: boolean;
  activeGeminiModel: string;
}
