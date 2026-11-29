export type ChestRarity = 'common' | 'rare' | 'legendary';

export interface TreasureChest {
  id: string;
  rarity: ChestRarity;
  position: [number, number, number];
  isOpened: boolean;
  minCoins: number;
  maxCoins: number;
  gems: number;
  keys: number;
}

export type ShopCategory = 
  | 'jackets' 
  | 'shirts' 
  | 'pants' 
  | 'shoes' 
  | 'hair' 
  | 'accessories' 
  | 'vfx' 
  | 'emotes' 
  | 'assistance';

export interface ShopItem {
  id: string;
  category: ShopCategory;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  priceCoins: number;
  priceGems: number;
  requiredRank?: string;
  icon: string;
  previewColor?: string;
  modelAssetId?: string;
}

export interface Achievement {
  id: string;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  badgeIcon: string;
  pointsReward: number;
  unlockedAt?: number;
}

export interface EconomyState {
  coins: number;
  gems: number;
  keys: number;
  lifetimeRankingPoints: number; // strictly monotonic; never decreases
  inventoryItemIds: string[];
  openedChestIds: string[];
  claimedStageIds: string[];
  unlockedAchievementIds: string[];
  purchasedAssistanceCount: number;
  
  // Actions
  addCurrency: (coins: number, gems?: number, keys?: number, reason?: string) => void;
  awardRankingPoints: (points: number, reason?: string) => void;
  openChest: (chestId: string, rarity: ChestRarity) => { coins: number; gems: number; keys: number } | null;
  purchaseShopItem: (item: ShopItem) => boolean;
  usePurchasedAssistance: () => boolean;
  claimStageReward: (stageKey: string, coins: number, gems: number, keys: number, points: number) => boolean;
  unlockAchievement: (achievementId: string) => void;
}

