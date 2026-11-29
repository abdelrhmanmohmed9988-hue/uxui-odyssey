import React, { useState, useEffect } from 'react';
import { usePlayerStore } from '../../stores/usePlayerStore';
import { useEduStore } from '../../stores/useEduStore';
import { useEconomyStore, INITIAL_SHOP_ITEMS } from '../../stores/useEconomyStore';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { getTranslation } from '../../i18n';
import { UX_STAGES } from '../../education/curriculum/uxStages';
import { UI_STAGES } from '../../education/curriculum/uiStages';
import { resolvePublicAsset } from '../../utils/assets';
import { 
  User, 
  Compass, 
  Palette, 
  Package, 
  ShoppingBag, 
  Trophy, 
  Settings, 
  X, 
  Lock, 
  CheckCircle2, 
  BookOpen, 
  Play, 
  Sparkles,
  Shirt,
  Volume2,
  Sun,
  CloudRain,
  RefreshCw,
  Database,
  LogOut,
  HelpCircle
} from 'lucide-react';
import { audioManager } from '../../engine/AudioManager';
import { StageMission } from '../../types/education';
import { THEMES, ColorTheme } from '../../types/theme';
import { fetchLiveLeaderboard, LeaderboardEntry } from '../../services/leaderboardService';

interface MainMenuModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectStage: (stage: StageMission, action: 'lesson' | 'assessment') => void;
  onStartExam: (type: 'ux_comprehensive' | 'ui_comprehensive' | 'final_master' | 'practice_ux' | 'practice_ui') => void;
  onOpenInstructions?: () => void;
  initialTab?: TabType;
}

type TabType = 'profile' | 'ux_path' | 'ui_path' | 'inventory' | 'shop' | 'leaderboard' | 'settings';

export const MainMenuModal: React.FC<MainMenuModalProps> = ({
  isOpen,
  onClose,
  onSelectStage,
  onStartExam,
  onOpenInstructions,
  initialTab,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>(initialTab || 'ux_path');

  // Synchronize activeTab when initialTab or isOpen changes
  useEffect(() => {
    if (initialTab && isOpen) {
      setActiveTab(initialTab);
    }
  }, [initialTab, isOpen]);

  const { studentId, name, accessCode, gender, avatar, updateCustomization, logout } = usePlayerStore();
  const { uxStagesProgress, uiStagesProgress, examResults, canTakeFinalExam } = useEduStore();
  const { coins, gems, inventoryItemIds, purchaseShopItem, lifetimeRankingPoints } = useEconomyStore();
  const { language, setLanguage, graphicsQuality, setGraphicsQuality, volumeMaster, volumeAmbient, volumeSfx, setVolume, timeOfDay, setTimeOfDay, weather, setWeather, colorTheme, setColorTheme, voiceGender, setVoiceGender } = useSettingsStore();

  const [leaderboardEntries, setLeaderboardEntries] = useState<LeaderboardEntry[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [leaderboardSource, setLeaderboardSource] = useState<'cloud' | 'local'>('local');
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const loadLeaderboard = async () => {
    setLeaderboardLoading(true);
    try {
      const { entries, source } = await fetchLiveLeaderboard(
        studentId ? { studentId, name: name || 'Explorer', points: lifetimeRankingPoints } : undefined
      );
      setLeaderboardEntries(entries);
      setLeaderboardSource(source);
    } finally {
      setLeaderboardLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && activeTab === 'leaderboard') {
      void loadLeaderboard();
    }
  }, [isOpen, activeTab, lifetimeRankingPoints, studentId, name]);

  if (!isOpen) return null;

  const t = (key: string, params?: Record<string, string | number>) => getTranslation(language, key, params);

  const skinTones = ['#f5d0ba', '#e0ac69', '#c68642', '#8d5524', '#3d2314'];
  const hairColors = ['#1e293b', '#78350f', '#d97706', '#dc2626', '#0284c7', '#475569'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md">
      <div className="relative w-full max-w-4xl h-[90vh] rounded-2xl hud-panel hud-glow border border-sky-500/40 shadow-2xl flex flex-col overflow-hidden">
        {/* Top Modal Navigation Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/60 bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center font-bold text-white shadow">
              {name ? name.charAt(0).toUpperCase() : 'E'}
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-wide">{t('game_title')}</h2>
              <div className="text-xs text-cyan-300 font-mono">Code: {accessCode}</div>
            </div>
          </div>

          <button
            onClick={() => {
              audioManager.playUiClick();
              onClose();
            }}
            className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 border border-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector Bar */}
        <div className="flex items-center gap-1.5 px-6 py-2 border-b border-slate-800 bg-slate-950/40 overflow-x-auto select-none">
          {[
            { id: 'ux_path', label: t('nav.ux_path'), icon: Compass, color: 'text-emerald-400' },
            { id: 'ui_path', label: t('nav.ui_path'), icon: Palette, color: 'text-cyan-400' },
            { id: 'profile', label: t('nav.profile'), icon: User, color: 'text-blue-400' },
            { id: 'inventory', label: t('nav.inventory'), icon: Package, color: 'text-amber-400' },
            { id: 'shop', label: t('nav.shop'), icon: ShoppingBag, color: 'text-purple-400' },
            { id: 'leaderboard', label: t('nav.leaderboard'), icon: Trophy, color: 'text-yellow-400' },
            { id: 'settings', label: t('nav.settings'), icon: Settings, color: 'text-slate-400' },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  audioManager.playUiClick();
                  setActiveTab(tab.id as TabType);
                }}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-slate-800 text-white border border-sky-400/50 shadow-md ring-1 ring-sky-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
                }`}
              >
                <Icon className={`w-4 h-4 ${tab.color}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* =============================================================== */}
          {/* TAB 1: UX PATH */}
          {/* =============================================================== */}
          {activeTab === 'ux_path' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40">
                <div>
                  <h3 className="text-base font-bold text-emerald-300">{t('stages.ux_path_title')}</h3>
                  <p className="text-xs text-emerald-200/80 mt-1">{t('regions.ux_desc')}</p>
                </div>
                {/* Comprehensive Exam Button */}
                <button
                  onClick={() => {
                    audioManager.playUiClick();
                    onStartExam('ux_comprehensive');
                  }}
                  disabled={!uxStagesProgress[5]?.completed}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold shadow-lg transition-transform ${
                    uxStagesProgress[5]?.completed
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:scale-105 active:scale-95'
                      : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                  }`}
                >
                  <Trophy className="w-4 h-4" />
                  <span>{t('exams.ux_exam_title')}</span>
                </button>
              </div>

              {/* 5 Stages Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {UX_STAGES.map((stage) => {
                  const progress = uxStagesProgress[stage.stageNumber];
                  const isLocked = !progress?.unlocked;
                  const isPassed = progress?.passed;

                  return (
                    <div
                      key={stage.stageId}
                      className={`p-4 rounded-xl border transition-all ${
                        isLocked
                          ? 'bg-slate-900/40 border-slate-800 opacity-60'
                          : isPassed
                          ? 'bg-emerald-950/30 border-emerald-500/50 shadow-md'
                          : 'bg-slate-900/80 border-slate-700 hover:border-emerald-500/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            {t('stages.stage')} {stage.stageNumber}
                          </div>
                          <h4 className="text-sm font-bold text-white mt-1.5">
                            {language === 'ar' ? stage.titleAr : stage.titleEn}
                          </h4>
                        </div>
                        {isLocked ? (
                          <Lock className="w-5 h-5 text-slate-500" />
                        ) : isPassed ? (
                          <div className="flex items-center gap-1 text-emerald-400 text-xs font-bold">
                            <CheckCircle2 className="w-5 h-5" />
                            <span>{progress.score}%</span>
                          </div>
                        ) : null}
                      </div>

                      <p className="text-xs text-slate-300 line-clamp-2 mt-2">
                        {language === 'ar' ? stage.storyAr : stage.storyEn}
                      </p>

                      {!isLocked && (
                        <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-800">
                          <button
                            onClick={() => {
                              audioManager.playUiClick();
                              onSelectStage(stage, 'lesson');
                            }}
                            className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>{t('stages.read_lesson')}</span>
                          </button>
                          <button
                            onClick={() => {
                              audioManager.playUiClick();
                              onSelectStage(stage, 'assessment');
                            }}
                            className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow"
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>{t('stages.take_assessment')}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 2: UI PATH */}
          {/* =============================================================== */}
          {activeTab === 'ui_path' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 rounded-xl bg-cyan-950/40 border border-cyan-500/40">
                <div>
                  <h3 className="text-base font-bold text-cyan-300">{t('stages.ui_path_title')}</h3>
                  <p className="text-xs text-cyan-200/80 mt-1">{t('regions.ui_desc')}</p>
                </div>
                {/* Comprehensive UI Exam Button */}
                <button
                  onClick={() => {
                    audioManager.playUiClick();
                    onStartExam('ui_comprehensive');
                  }}
                  disabled={!uiStagesProgress[5]?.completed}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold shadow-lg transition-transform ${
                    uiStagesProgress[5]?.completed
                      ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white hover:scale-105 active:scale-95'
                      : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                  }`}
                >
                  <Trophy className="w-4 h-4" />
                  <span>{t('exams.ui_exam_title')}</span>
                </button>
              </div>

              {/* 5 UI Stages Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {UI_STAGES.map((stage) => {
                  const progress = uiStagesProgress[stage.stageNumber];
                  const isLocked = !progress?.unlocked;
                  const isPassed = progress?.passed;

                  return (
                    <div
                      key={stage.stageId}
                      className={`p-4 rounded-xl border transition-all ${
                        isLocked
                          ? 'bg-slate-900/40 border-slate-800 opacity-60'
                          : isPassed
                          ? 'bg-cyan-950/30 border-cyan-500/50 shadow-md'
                          : 'bg-slate-900/80 border-slate-700 hover:border-cyan-500/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                            {t('stages.stage')} {stage.stageNumber}
                          </div>
                          <h4 className="text-sm font-bold text-white mt-1.5">
                            {language === 'ar' ? stage.titleAr : stage.titleEn}
                          </h4>
                        </div>
                        {isLocked ? (
                          <Lock className="w-5 h-5 text-slate-500" />
                        ) : isPassed ? (
                          <div className="flex items-center gap-1 text-cyan-400 text-xs font-bold">
                            <CheckCircle2 className="w-5 h-5" />
                            <span>{progress.score}%</span>
                          </div>
                        ) : null}
                      </div>

                      <p className="text-xs text-slate-300 line-clamp-2 mt-2">
                        {language === 'ar' ? stage.storyAr : stage.storyEn}
                      </p>

                      {!isLocked && (
                        <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-800">
                          <button
                            onClick={() => {
                              audioManager.playUiClick();
                              onSelectStage(stage, 'lesson');
                            }}
                            className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>{t('stages.read_lesson')}</span>
                          </button>
                          <button
                            onClick={() => {
                              audioManager.playUiClick();
                              onSelectStage(stage, 'assessment');
                            }}
                            className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow"
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>{t('stages.take_assessment')}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Final Master Certification Exam Gate */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-purple-950/60 to-indigo-950/60 border border-purple-500/50 flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-sm font-bold text-purple-200">{t('exams.final_exam_title')}</h4>
                  <p className="text-xs text-purple-300/80 mt-1">{t('exams.final_exam_desc')}</p>
                </div>
                <button
                  onClick={() => {
                    audioManager.playUiClick();
                    onStartExam('final_master');
                  }}
                  disabled={!canTakeFinalExam()}
                  className={`px-5 py-2.5 rounded-xl font-bold text-xs shadow-lg transition-transform ${
                    canTakeFinalExam()
                      ? 'bg-gradient-to-r from-amber-500 to-purple-600 text-white hover:scale-105 active:scale-95'
                      : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                  }`}
                >
                  {t('exams.final_exam_title')}
                </button>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 3: CHARACTER PROFILE & CUSTOMIZATION */}
          {/* =============================================================== */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Stats & Identity Card */}
                <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-4">
                  <div className="flex items-center gap-4 border-b border-slate-800 pb-3">
                    <div className="w-16 h-16 rounded-xl overflow-hidden border-2 border-theme-accent shadow-md bg-slate-950">
                      <img
                        src={resolvePublicAsset(gender === 'girl' ? 'textures/girl_face.jpg' : 'textures/boy_face.jpg')}
                        alt="Character Portrait"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">{name || 'Explorer'}</h4>
                      <p className="text-xs text-theme-accent capitalize font-semibold">{gender} Explorer</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">{language === 'ar' ? 'الاسم:' : 'Name:'}</span>
                      <span className="font-bold text-white">{name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">{language === 'ar' ? 'الجنس:' : 'Gender:'}</span>
                      <span className="font-bold text-cyan-300 capitalize">{gender === 'girl' ? (language === 'ar' ? 'بنت' : 'Girl') : (language === 'ar' ? 'ولد' : 'Boy')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">{language === 'ar' ? 'رمز الدخول:' : 'Access Code:'}</span>
                      <span className="font-mono text-cyan-400 font-bold">{accessCode}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">{language === 'ar' ? 'مجموع النقاط:' : 'Lifetime Points:'}</span>
                      <span className="font-mono text-emerald-400 font-bold">{lifetimeRankingPoints}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        audioManager.playUiClick();
                        setShowLogoutConfirm(true);
                      }}
                      className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-rose-950/60 hover:bg-rose-900/70 text-rose-200 border border-rose-500/40 text-xs font-bold transition-colors"
                    >
                      <LogOut className="w-4 h-4 text-rose-400" />
                      <span>{language === 'ar' ? 'تسجيل الخروج' : 'Logout'}</span>
                    </button>
                  </div>
                </div>

                {/* Skin & Hair Customizer */}
                <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-4">
                  <h4 className="text-sm font-bold text-white border-b border-slate-800 pb-2">
                    {language === 'ar' ? 'تخصيص المظهر والشخصية' : 'Appearance Customization'}
                  </h4>

                  {/* Skin Tone Selector */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-2">{language === 'ar' ? 'لون البشرة' : 'Skin Tone'}</label>
                    <div className="flex items-center gap-3">
                      {skinTones.map((tone) => (
                        <button
                          key={tone}
                          onClick={() => {
                            audioManager.playUiClick();
                            updateCustomization({ skinTone: tone });
                          }}
                          style={{ backgroundColor: tone }}
                          className={`w-8 h-8 rounded-full border-2 transition-transform ${
                            avatar.skinTone === tone
                              ? 'border-white scale-110 shadow-lg ring-2 ring-cyan-400'
                              : 'border-slate-700 hover:scale-105'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Hair Color Selector */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-2">{language === 'ar' ? 'لون الشعر' : 'Hair Color'}</label>
                    <div className="flex items-center gap-3">
                      {hairColors.map((color) => (
                        <button
                          key={color}
                          onClick={() => {
                            audioManager.playUiClick();
                            updateCustomization({ hairColor: color });
                          }}
                          style={{ backgroundColor: color }}
                          className={`w-8 h-8 rounded-full border-2 transition-transform ${
                            avatar.hairColor === color
                              ? 'border-white scale-110 shadow-lg ring-2 ring-cyan-400'
                              : 'border-slate-700 hover:scale-105'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 4: INVENTORY */}
          {/* =============================================================== */}
          {activeTab === 'inventory' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-white mb-3">
                {language === 'ar' ? 'المعدات والملابس المملوكة' : 'Owned Equipment & Wardrobe'}
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {inventoryItemIds.map((itemId) => (
                  <div
                    key={itemId}
                    className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 flex flex-col items-center gap-2 text-center shadow"
                  >
                    <div className="w-12 h-12 rounded-xl bg-slate-800/80 border border-slate-700 flex items-center justify-center text-cyan-400">
                      <Shirt className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-bold text-white capitalize">{itemId.replace(/_/g, ' ')}</span>
                    <span className="text-[10px] text-emerald-400 font-semibold">{t('shop.owned')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 5: SHOP */}
          {/* =============================================================== */}
          {activeTab === 'shop' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-purple-950/40 border border-purple-500/40 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-purple-300">{t('shop.title')}</h4>
                  <p className="text-xs text-purple-200/80">{t('shop.subtitle')}</p>
                </div>
                <div className="text-xs font-bold text-amber-300">
                  {coins} Coins • {gems} Gems
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {INITIAL_SHOP_ITEMS.map((item) => {
                  const isOwned = item.category !== 'assistance' && inventoryItemIds.includes(item.id);
                  const canAfford = coins >= item.priceCoins && gems >= item.priceGems;

                  return (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between shadow-md"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                            {item.category}
                          </span>
                          <span className="text-xs font-bold text-amber-400">
                            {item.priceCoins > 0 ? `${item.priceCoins} Coins` : ''}
                            {item.priceGems > 0 ? ` + ${item.priceGems} Gems` : ''}
                          </span>
                        </div>
                        <h5 className="text-sm font-bold text-white mt-2">
                          {language === 'ar' ? item.nameAr : item.nameEn}
                        </h5>
                        <p className="text-xs text-slate-400 mt-1">
                          {language === 'ar' ? item.descriptionAr : item.descriptionEn}
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          purchaseShopItem(item);
                        }}
                        disabled={isOwned || !canAfford}
                        className={`w-full mt-4 py-2 px-3 rounded-lg text-xs font-bold transition-all ${
                          isOwned
                            ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-default'
                            : canAfford
                            ? 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow'
                            : 'bg-slate-800 text-slate-600 border border-slate-700 cursor-not-allowed'
                        }`}
                      >
                        {isOwned ? t('shop.owned') : t('shop.buy')}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 6: LEADERBOARD */}
          {/* =============================================================== */}
          {activeTab === 'leaderboard' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-amber-950/40 border border-amber-500/40 text-xs text-amber-200">
                <span>
                  {language === 'ar'
                    ? 'نقاط الترتيب تتصاعد دائماً ولا تنقص. شراء الملابس أو وسائل المساعدة في الأسئلة لا يقلل إطلاقاً من ترتيبك في لوحة المتصدرين!'
                    : 'Ranking points are strictly non-decreasing. Purchasing items or quiz hints never reduces leaderboard standing!'}
                </span>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-900/80 border border-slate-700 text-[10px] font-mono text-cyan-300">
                    <Database className="w-3 h-3" />
                    {leaderboardSource === 'cloud'
                      ? (language === 'ar' ? 'متصل بالسحابة' : 'Cloud Live')
                      : (language === 'ar' ? 'قاعدة البيانات المحلية' : 'Local DB')}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playUiClick();
                      void loadLeaderboard();
                    }}
                    disabled={leaderboardLoading}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 text-[11px] font-semibold transition-colors disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3 h-3 ${leaderboardLoading ? 'animate-spin' : ''}`} />
                    <span>{language === 'ar' ? 'تحديث' : 'Refresh'}</span>
                  </button>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60 shadow">
                <table className="w-full text-left text-xs rtl:text-right">
                  <thead className="bg-slate-800/80 text-slate-300 font-bold border-b border-slate-700">
                    <tr>
                      <th className="p-3">{language === 'ar' ? 'الترتيب' : 'Rank'}</th>
                      <th className="p-3">{language === 'ar' ? 'اسم الطالب' : 'Student Name'}</th>
                      <th className="p-3">{language === 'ar' ? 'اللقب' : 'Title'}</th>
                      <th className="p-3 text-right rtl:text-left">{language === 'ar' ? 'النقاط' : 'Points'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {leaderboardLoading && leaderboardEntries.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-6 text-center text-slate-400">
                          {language === 'ar' ? 'جاري تحميل الترتيب الحي من قاعدة البيانات...' : 'Loading live rankings from database...'}
                        </td>
                      </tr>
                    ) : leaderboardEntries.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-6 text-center text-slate-400">
                          {language === 'ar' ? 'لا توجد سجلات طلاب مسجلة بعد.' : 'No registered student records found yet.'}
                        </td>
                      </tr>
                    ) : (
                      leaderboardEntries.map((row) => (
                        <tr key={row.studentId} className={row.isMe ? 'bg-cyan-950/50 font-bold text-cyan-200' : 'text-slate-300'}>
                          <td className="p-3 font-mono">#{row.rank}</td>
                          <td className="p-3">
                            {row.name}
                            {row.isMe && (
                              <span className="mx-2 px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px]">
                                {language === 'ar' ? 'أنت' : 'You'}
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-slate-400">{language === 'ar' ? row.titleAr : row.titleEn}</td>
                          <td className="p-3 text-right rtl:text-left font-mono font-bold text-emerald-400">
                            {row.points}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 7: SETTINGS */}
          {/* =============================================================== */}
          {activeTab === 'settings' && (
            <div className="space-y-6 max-w-lg">
              {/* Visual Theme Selector (Dual Themes) */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  {language === 'ar' ? 'النمط اللوني للمظهر (Theme)' : 'Visual Color Theme'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(['petrol', 'neon'] as ColorTheme[]).map((tKey) => {
                    const theme = THEMES[tKey];
                    const isSelected = colorTheme === tKey;
                    return (
                      <button
                        key={tKey}
                        onClick={() => {
                          audioManager.playUiClick();
                          setColorTheme(tKey, true);
                        }}
                        className={`p-3 rounded-xl border text-start flex flex-col gap-2 transition-all ${
                          isSelected
                            ? 'bg-theme-card-hover border-theme-accent shadow-lg ring-1 ring-theme-accent'
                            : 'bg-theme-card border-theme-border hover:bg-theme-card-hover'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-theme-main">
                            {language === 'ar' ? theme.nameAr : theme.nameEn}
                          </span>
                          {isSelected && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-theme-accent/20 text-theme-accent border border-theme-accent/40">
                              {language === 'ar' ? 'مُفعّل' : 'Active'}
                            </span>
                          )}
                        </div>

                        {/* Palette Swatch preview */}
                        <div className="w-full h-3 rounded overflow-hidden flex border border-white/20">
                          <div style={{ backgroundColor: theme.palette.primary60, width: '60%' }} title="60%" />
                          <div style={{ backgroundColor: theme.palette.secondary30, width: '30%' }} title="30%" />
                          <div style={{ backgroundColor: theme.palette.accent10, width: '10%' }} title="10%" />
                        </div>

                        <p className="text-[10px] text-theme-muted">
                          {language === 'ar' ? theme.descriptionAr : theme.descriptionEn}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Language Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  {t('settings.language')}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => {
                      audioManager.playUiClick();
                      setLanguage('en');
                    }}
                    className={`py-2 px-4 rounded-xl text-xs font-bold border transition-colors ${
                      language === 'en'
                        ? 'bg-cyan-600 text-white border-cyan-400 shadow'
                        : 'bg-slate-900/60 text-slate-400 border-slate-700'
                    }`}
                  >
                    English (LTR)
                  </button>
                  <button
                    onClick={() => {
                      audioManager.playUiClick();
                      setLanguage('ar');
                    }}
                    className={`py-2 px-4 rounded-xl text-xs font-bold border transition-colors ${
                      language === 'ar'
                        ? 'bg-cyan-600 text-white border-cyan-400 shadow'
                        : 'bg-slate-900/60 text-slate-400 border-slate-700'
                    }`}
                  >
                    العربية (RTL)
                  </button>
                </div>
              </div>

              {/* Graphics Quality */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  {t('settings.graphics')}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['low', 'medium', 'high'].map((q) => (
                    <button
                      key={q}
                      onClick={() => {
                        audioManager.playUiClick();
                        setGraphicsQuality(q as any);
                      }}
                      className={`py-2 px-3 rounded-xl text-xs font-bold capitalize border transition-colors ${
                        graphicsQuality === q
                          ? 'bg-blue-600 text-white border-blue-400'
                          : 'bg-slate-900/60 text-slate-400 border-slate-700'
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              {/* Day / Night Environment Time */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-300 mb-2">
                  <span>{t('settings.time_of_day')}</span>
                  <span className="font-mono text-cyan-400">{Math.round(timeOfDay)}:00</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="24"
                  step="0.5"
                  value={timeOfDay}
                  onChange={(e) => setTimeOfDay(parseFloat(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </div>

              {/* Weather Selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  {t('settings.weather')}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['clear', 'rain', 'fog'].map((w) => (
                    <button
                      key={w}
                      onClick={() => {
                        audioManager.playUiClick();
                        setWeather(w as any);
                      }}
                      className={`py-2 px-3 rounded-xl text-xs font-bold capitalize border transition-colors ${
                        weather === w
                          ? 'bg-emerald-600 text-white border-emerald-400'
                          : 'bg-slate-900/60 text-slate-400 border-slate-700'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>

              {/* Audio Volume Controls */}
              <div className="space-y-3">
                <div className="flex justify-between text-xs font-semibold text-slate-300">
                  <span>{t('settings.audio_master')}</span>
                  <span className="font-mono text-cyan-400">{Math.round(volumeMaster * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volumeMaster}
                  onChange={(e) => setVolume('master', parseFloat(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </div>

              {/* Egyptian Arabic Voice Gender Selector (Male / Female) */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  {language === 'ar' ? 'صوت المعلّم التشجيعي (عامية مصرية)' : 'Mentor Voice (Egyptian Arabic)'}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playUiClick();
                      setVoiceGender('male');
                      audioManager.playWelcomeVoice('male');
                    }}
                    className={`py-2 px-4 rounded-xl text-xs font-bold border transition-colors ${
                      voiceGender === 'male'
                        ? 'theme-accent-btn shadow'
                        : 'bg-theme-card text-theme-secondary border-theme-border hover:bg-theme-card-hover'
                    }`}
                  >
                    {language === 'ar' ? '👨 صوت رجل' : '👨 Male Voice'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playUiClick();
                      setVoiceGender('female');
                      audioManager.playWelcomeVoice('female');
                    }}
                    className={`py-2 px-4 rounded-xl text-xs font-bold border transition-colors ${
                      voiceGender === 'female'
                        ? 'theme-accent-btn shadow'
                        : 'bg-theme-card text-theme-secondary border-theme-border hover:bg-theme-card-hover'
                    }`}
                  >
                    {language === 'ar' ? '👩 صوت أنثى' : '👩 Female Voice'}
                  </button>
                </div>
              </div>

              {/* Account Session / Help & Logout */}
              <div className="pt-4 border-t border-slate-800 space-y-2.5">
                {onOpenInstructions && (
                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playUiClick();
                      onOpenInstructions();
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-theme-card hover:bg-theme-card-hover text-theme-main border border-theme-accent/40 text-xs font-bold transition-colors"
                  >
                    <HelpCircle className="w-4 h-4 text-theme-accent" />
                    <span>{language === 'ar' ? 'دليل اللعب والتحكم' : 'Gameplay & Controls Guide'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playUiClick();
                    setShowLogoutConfirm(true);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-rose-950/60 hover:bg-rose-900/70 text-rose-200 border border-rose-500/40 text-xs font-bold transition-colors"
                >
                  <LogOut className="w-4 h-4 text-rose-400" />
                  <span>{language === 'ar' ? 'تسجيل الخروج' : 'Logout'}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Logout Confirmation Dialog */}
        {showLogoutConfirm && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm p-5 rounded-2xl bg-slate-900 border border-rose-500/40 shadow-2xl space-y-4 text-center">
              <div className="mx-auto w-12 h-12 rounded-full bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
                <LogOut className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-base font-bold text-white">
                  {language === 'ar' ? 'تأكيد تسجيل الخروج' : 'Confirm Logout'}
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {language === 'ar'
                    ? 'سيتم حفظ تقدمك ونقاطك في قاعدة البيانات. يمكنك العودة لاحقاً باستخدام رمز الدخول الخاص بك:'
                    : 'Your progress and ranking points will be saved to the database. You can resume anytime with your access code:'}
                </p>
                {accessCode && (
                  <div className="inline-block px-3 py-1 rounded-lg bg-slate-950 border border-cyan-500/40 font-mono text-xs font-bold text-cyan-300">
                    {accessCode}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playUiClick();
                    setShowLogoutConfirm(false);
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700"
                >
                  {language === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playUiClick();
                    setShowLogoutConfirm(false);
                    logout();
                    onClose();
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg"
                >
                  {language === 'ar' ? 'تسجيل الخروج' : 'Logout'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

