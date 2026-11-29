import { create } from 'zustand';
import { EconomyState, ShopItem, ChestRarity } from '../types/economy';
import { audioManager } from '../engine/AudioManager';
import { syncStudentLeaderboardEntry } from '../services/leaderboardService';

function syncPointsToLeaderboard(newPoints: number) {
  if (typeof window === 'undefined') return;
  try {
    const sid = localStorage.getItem('uxui_student_id');
    const sname = localStorage.getItem('uxui_student_name');
    if (sid && sname) {
      void syncStudentLeaderboardEntry(sid, sname, newPoints);
    }
  } catch {
    // Ignore storage access errors in headless/SSR environments
  }
}

export const INITIAL_SHOP_ITEMS: ShopItem[] = [
  // 50/50 Assistance Tool
  {
    id: 'assist_5050',
    category: 'assistance',
    nameEn: '50/50 Quiz Elimination Probe',
    nameAr: 'أداة حذف خيارين خاطئين (50/50)',
    descriptionEn: 'Eliminates two incorrect answer choices on any difficult question. Does not reduce leaderboard points!',
    descriptionAr: 'تحذف خيارين غير صحيحين في الأسئلة الصعبة. شراؤها لا يقلل إطلاقاً من نقاط الترتيب!',
    priceCoins: 30,
    priceGems: 0,
    icon: 'Sparkles',
  },
  // Jackets
  {
    id: 'jacket_cyber_neon',
    category: 'jackets',
    nameEn: 'Cyber Neon Tactical Windbreaker',
    nameAr: 'سترة الرياح النيونية التكتيكية',
    descriptionEn: 'High-contrast glowing blue weather-resistant jacket for futuristic interface explorers.',
    descriptionAr: 'سترة مقاومة للعوامل الجوية بإضاءة نيون زرقاء لمستكشفي واجهات المستقبل.',
    priceCoins: 120,
    priceGems: 10,
    icon: 'Shirt',
    previewColor: '#00f0ff',
  },
  {
    id: 'jacket_nature_sage',
    category: 'jackets',
    nameEn: 'Eco-Fabric Sage Explorer Vest',
    nameAr: 'صدرية المستكشف الخضراء الصديقة للبيئة',
    descriptionEn: 'Organic breathable utility vest with ergonomic pockets for UX field researchers.',
    descriptionAr: 'صدرية عضوية مريحة بجيوب مريحة لباحثي تجربة المستخدم الميدانيين.',
    priceCoins: 90,
    priceGems: 5,
    icon: 'Shirt',
    previewColor: '#10b981',
  },
  // Shoes
  {
    id: 'shoes_cyber_runners',
    category: 'shoes',
    nameEn: 'Quantum Sprint Cyber High-Tops',
    nameAr: 'حذاء سبرنت كوانتوم عالي الرقبة',
    descriptionEn: 'Shock-absorbing athletic sneakers engineered for long sprint sessions across tech bridges.',
    descriptionAr: 'حذاء رياضي ممتص للصدمات مصمم للمسافات الطويلة عبر الجسور التقنية.',
    priceCoins: 80,
    priceGems: 4,
    icon: 'Footprints',
    previewColor: '#ff007f',
  },
  // Hairstyles
  {
    id: 'hair_cyber_buzz',
    category: 'hair',
    nameEn: 'Geometric Cyber Crop Hairstyle',
    nameAr: 'قصة شعر هندسية سايبر',
    descriptionEn: 'Clean architectural line cuts designed for sharp interface thinking.',
    descriptionAr: 'خطوط شعر هندسية حادة تعكس دقة التفكير في تصميم الواجهات.',
    priceCoins: 60,
    priceGems: 2,
    icon: 'Scissors',
  },
  // Accessories
  {
    id: 'acc_hologram_goggles',
    category: 'accessories',
    nameEn: 'HUD Wireframe Analysis Visor',
    nameAr: 'نظارات تحليل الهيكل الشبكي ثلاثية الأبعاد',
    descriptionEn: 'Futuristic optical lens showing visual hierarchy grids directly in your field of vision.',
    descriptionAr: 'عدسات مستقبلية تعرض شبكات التسلسل الهرمي البصري في مجال رؤيتك مباشرة.',
    priceCoins: 150,
    priceGems: 15,
    icon: 'Glasses',
    previewColor: '#38bdf8',
  },
];

export const useEconomyStore = create<EconomyState>((set, get) => ({
  coins: 50, // Starting beginner stipend
  gems: 5,
  keys: 1,
  lifetimeRankingPoints: 100, // Strictly non-decreasing
  inventoryItemIds: ['jacket_explorer', 'shirt_crew', 'pants_cargo', 'shoes_sneakers', 'backpack_explorer'],
  openedChestIds: [],
  claimedStageIds: [],
  unlockedAchievementIds: [],
  purchasedAssistanceCount: 0,

  addCurrency: (coins, gems = 0, keys = 0, reason = '') => {
    set((state) => ({
      coins: state.coins + coins,
      gems: state.gems + gems,
      keys: state.keys + keys,
    }));
  },

  awardRankingPoints: (points, reason = '') => {
    // Strictly monotonic; points can only be awarded, NEVER deducted
    set((state) => {
      const updated = state.lifetimeRankingPoints + Math.max(0, points);
      syncPointsToLeaderboard(updated);
      return { lifetimeRankingPoints: updated };
    });
  },

  openChest: (chestId: string, rarity: ChestRarity) => {
    const state = get();
    // Replay prevention: chest already claimed
    if (state.openedChestIds.includes(chestId)) {
      return null;
    }

    let minC = 20, maxC = 40, g = 2, k = 0;
    if (rarity === 'rare') {
      minC = 60; maxC = 100; g = 8; k = 1;
    } else if (rarity === 'legendary') {
      minC = 180; maxC = 260; g = 25; k = 2;
    }

    const awardCoins = Math.floor(Math.random() * (maxC - minC + 1)) + minC;
    const awardGems = g;
    const awardKeys = k;
    const awardPoints = rarity === 'legendary' ? 250 : (rarity === 'rare' ? 100 : 40);

    set((s) => {
      const updated = s.lifetimeRankingPoints + awardPoints;
      syncPointsToLeaderboard(updated);
      return {
        coins: s.coins + awardCoins,
        gems: s.gems + awardGems,
        keys: s.keys + awardKeys,
        lifetimeRankingPoints: updated,
        openedChestIds: [...s.openedChestIds, chestId],
      };
    });

    audioManager.playChestOpen();

    return { coins: awardCoins, gems: awardGems, keys: awardKeys };
  },

  purchaseShopItem: (item: ShopItem) => {
    const state = get();
    // Assistance tool is consumable/stackable, clothing is unique
    if (item.category !== 'assistance' && state.inventoryItemIds.includes(item.id)) {
      return false; // Already owned
    }

    if (state.coins < item.priceCoins || state.gems < item.priceGems) {
      return false; // Insufficient funds
    }

    if (item.category === 'assistance') {
      set((s) => ({
        coins: s.coins - item.priceCoins,
        gems: s.gems - item.priceGems,
        purchasedAssistanceCount: s.purchasedAssistanceCount + 1,
      }));
    } else {
      set((s) => ({
        coins: s.coins - item.priceCoins,
        gems: s.gems - item.priceGems,
        inventoryItemIds: [...s.inventoryItemIds, item.id],
      }));
    }

    audioManager.playCoin();
    return true;
  },

  usePurchasedAssistance: () => {
    const state = get();
    if (state.purchasedAssistanceCount <= 0) return false;

    set((s) => ({
      purchasedAssistanceCount: s.purchasedAssistanceCount - 1,
    }));
    return true;
  },

  claimStageReward: (stageKey: string, coins: number, gems: number, keys: number, points: number) => {
    // Replay protection: awards coins & ranking points once per stage
    const state = get();
    if (state.claimedStageIds.includes(stageKey)) {
      return false;
    }

    set((s) => {
      const updated = s.lifetimeRankingPoints + points;
      syncPointsToLeaderboard(updated);
      return {
        coins: s.coins + coins,
        gems: s.gems + gems,
        keys: s.keys + keys,
        lifetimeRankingPoints: updated,
        claimedStageIds: [...s.claimedStageIds, stageKey],
      };
    });
    audioManager.playSuccess();
    return true;
  },

  unlockAchievement: (achievementId: string) => {
    set((s) => {
      if (s.unlockedAchievementIds.includes(achievementId)) return s;
      audioManager.playGem();
      const updated = s.lifetimeRankingPoints + 50;
      syncPointsToLeaderboard(updated);
      return {
        unlockedAchievementIds: [...s.unlockedAchievementIds, achievementId],
        lifetimeRankingPoints: updated,
      };
    });
  },
}));

