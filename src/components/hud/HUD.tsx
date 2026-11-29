import React, { useState } from 'react';
import { usePlayerStore } from '../../stores/usePlayerStore';
import { useEconomyStore } from '../../stores/useEconomyStore';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { getTranslation } from '../../i18n';
import { MobileControls } from './MobileControls';
import { ThemeSwitcher } from './ThemeSwitcher';
import { LanguageSwitcher } from './LanguageSwitcher';
import { MiniMap } from './MiniMap';
import { resolvePublicAsset } from '../../utils/assets';
import { 
  Coins, 
  Gem, 
  Key, 
  Trophy, 
  Compass as CompassIcon, 
  Map as MapIcon, 
  Menu as MenuIcon, 
  GraduationCap, 
  Volume2, 
  VolumeX, 
  Video,
  Navigation,
  HelpCircle,
  X,
  ArrowUp,
  Keyboard,
  Navigation2,
} from 'lucide-react';
import { audioManager } from '../../engine/AudioManager';

interface HUDProps {
  onOpenMenu: (tab?: 'profile' | 'ux_path' | 'ui_path' | 'inventory' | 'shop' | 'leaderboard' | 'settings') => void;
  onOpenMap: () => void;
  onOpenTeacher: () => void;
  onOpenInstructions: () => void;
  onCameraToggle: () => void;
  onJoystickMove: (x: number, y: number) => void;
  onJoystickEnd: () => void;
  onJump: () => void;
  onInteract: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  onOpenMenu,
  onOpenMap,
  onOpenTeacher,
  onOpenInstructions,
  onCameraToggle,
  onJoystickMove,
  onJoystickEnd,
  onJump,
  onInteract,
}) => {
  const { name, currentRegion, activeInteractionPrompt, rotation, cameraMode, gender } = usePlayerStore();
  const { coins, gems, keys, lifetimeRankingPoints } = useEconomyStore();
  const { language, isMuted, toggleMute, themeToastMessage, voiceGender, setVoiceGender } = useSettingsStore();

  const [showControls, setShowControls] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(true); // show on first load

  const isArabic = language === 'ar';
  const t = (key: string, params?: Record<string, string | number>) => getTranslation(language, key, params);

  // Derive Region Label
  let regionLabel = t('hud.region_hub');
  let regionColor = 'border-slate-500/50 bg-slate-900/60 text-slate-300';
  if (currentRegion === 'ux') {
    regionLabel = t('hud.region_ux');
    regionColor = 'border-emerald-500/50 bg-emerald-950/60 text-emerald-300';
  } else if (currentRegion === 'ui') {
    regionLabel = t('hud.region_ui');
    regionColor = 'border-cyan-500/50 bg-cyan-950/60 text-cyan-300';
  } else if (currentRegion === 'remediation') {
    regionLabel = t('hud.region_remediation');
    regionColor = 'border-purple-500/50 bg-purple-950/60 text-purple-300';
  }

  // Derive Rank Name based on lifetime ranking points
  let rankTitle = 'Explorer Recruit';
  if (lifetimeRankingPoints >= 1000) rankTitle = 'Design Virtuoso';
  else if (lifetimeRankingPoints >= 500) rankTitle = 'Senior Architect';
  else if (lifetimeRankingPoints >= 250) rankTitle = 'Junior Designer';

  return (
    <div className="absolute inset-0 pointer-events-none select-none overflow-hidden z-20">
      {/* ===================================================================== */}
      {/* SUBTLE THEME SWITCH CONFIRMATION TOAST */}
      {/* ===================================================================== */}
      {themeToastMessage && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 pointer-events-none animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2 px-4 py-2 rounded-full hud-panel border border-theme-accent shadow-2xl backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-theme-accent animate-ping" />
            <span className="text-xs font-bold text-theme-main tracking-wide">{themeToastMessage}</span>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* WELCOME ONBOARDING MODAL (shows on first load) */}
      {/* ===================================================================== */}
      {showOnboarding && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 pointer-events-auto backdrop-blur-sm">
          <div className="relative max-w-sm w-full mx-4 rounded-2xl hud-panel hud-glow border-2 border-theme-accent shadow-2xl overflow-hidden">
            {/* Theme-Consistent Gradient Header */}
            <div className="bg-theme-card border-b border-theme-border px-6 py-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-theme-accent/20 border border-theme-accent/50 flex items-center justify-center text-2xl">🎮</div>
              <div>
                <h2 className="text-theme-main font-bold text-lg">
                  {isArabic ? 'مرحباً في عالم التصميم' : 'Welcome to Design World'}
                </h2>
                <p className="text-theme-accent text-xs font-semibold">{isArabic ? 'دليل البداية السريعة' : 'Quick Start Guide'}</p>
              </div>
            </div>

            <div className="p-5 space-y-4" dir={isArabic ? 'rtl' : 'ltr'}>
              {/* Mission description */}
              <div className="bg-theme-card rounded-xl p-3 border border-theme-border text-sm text-theme-secondary">
                {isArabic
                  ? 'استكشف عالمًا ثلاثي الأبعاد مفتوحًا مقسّمًا إلى منطقتين: منطقة تجربة المستخدم (UX) ومنطقة واجهة المستخدم (UI). ادخل البوابات للبدء في التعلم!'
                  : 'Explore an open 3D world split into two regions: UX (User Experience) and UI (User Interface). Enter the portals to start learning!'}
              </div>

              {/* Controls guide */}
              <div className="space-y-2">
                <h3 className="text-theme-accent font-bold text-xs uppercase tracking-wider">
                  {isArabic ? '🖥️ أزرار الحاسوب' : '🖥️ Desktop Controls'}
                </h3>
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  {[
                    { key: 'W/A/S/D', label: isArabic ? 'الحركة' : 'Move' },
                    { key: isArabic ? 'سهم/Arrow' : 'Arrows', label: isArabic ? 'بديل الحركة' : 'Alt Move' },
                    { key: 'Space', label: isArabic ? 'قفز' : 'Jump' },
                    { key: 'Shift', label: isArabic ? 'جري' : 'Sprint' },
                    { key: 'E', label: isArabic ? 'تفاعل' : 'Interact' },
                    { key: 'C', label: isArabic ? 'تبديل الكاميرا' : 'Camera Toggle' },
                    { key: isArabic ? 'سحب الماوس' : 'Mouse Drag', label: isArabic ? 'تدوير الكاميرا' : 'Rotate Camera' },
                    { key: 'M', label: isArabic ? 'القائمة' : 'Menu' },
                  ].map(({ key, label }) => (
                    <div key={key} className="flex items-center gap-2 bg-theme-card border border-theme-border rounded-lg px-2 py-1.5">
                      <span className="bg-slate-950/70 border border-theme-accent/40 text-theme-accent font-mono text-[10px] px-1.5 py-0.5 rounded-md whitespace-nowrap">{key}</span>
                      <span className="text-theme-secondary">{label}</span>
                    </div>
                  ))}
                </div>

                <h3 className="text-theme-accent font-bold text-xs uppercase tracking-wider pt-1">
                  {isArabic ? '📱 تحكم الجوال' : '📱 Mobile Controls'}
                </h3>
                <div className="text-xs text-theme-secondary space-y-1">
                  <div>• {isArabic ? 'عصا التحكم اليسرى: تحرك الشخصية' : 'Left joystick: Move character'}</div>
                  <div>• {isArabic ? 'سحب باليمين: تدوير الكاميرا' : 'Right drag: Rotate camera'}</div>
                  <div>• {isArabic ? 'زر القفز: اقفز' : 'Jump button: Jump'}</div>
                  <div>• {isArabic ? 'زر الاستخدام: تفاعل مع العناصر' : 'USE button: Interact with objects'}</div>
                </div>
              </div>

              {/* Objective hint */}
              <div className="bg-theme-card border border-theme-accent/40 rounded-xl p-3 text-xs text-theme-main flex items-start gap-2">
                <span className="text-lg">🧭</span>
                <span>
                  {isArabic
                    ? 'ابحث عن أعمدة الضوء الخضراء والزرقاء — إنها تشير إلى البوابتين! اقترب من البوابة واضغط E للدخول.'
                    : 'Look for the green & cyan light beams — they mark the two portals! Walk up to a portal and press E to enter.'}
                </span>
              </div>

              <button
                onClick={() => setShowOnboarding(false)}
                className="w-full py-2.5 rounded-xl theme-accent-btn font-bold text-sm shadow-lg transition-all active:scale-95"
              >
                {isArabic ? '🚀 ابدأ المغامرة!' : '🚀 Start Adventure!'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* CONTROLS QUICK REFERENCE CARD (togglable) */}
      {/* ===================================================================== */}
      {showControls && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-40 pointer-events-auto">
          <div className="bg-slate-900/95 border border-cyan-500/40 rounded-2xl shadow-2xl backdrop-blur-md p-4 min-w-64 max-w-xs" dir={isArabic ? 'rtl' : 'ltr'}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-cyan-400 font-bold text-sm">{isArabic ? 'أزرار التحكم' : 'Controls'}</h3>
              <button onClick={() => setShowControls(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <div className="grid grid-cols-2 gap-1 text-xs">
              {[
                { key: 'W/A/S/D', ar: 'الحركة', en: 'Move' },
                { key: 'Space', ar: 'قفز', en: 'Jump' },
                { key: 'Shift+W', ar: 'جري', en: 'Sprint' },
                { key: 'E', ar: 'تفاعل', en: 'Interact' },
                { key: 'C', ar: 'كاميرا', en: 'Camera' },
                { key: 'M / ESC', ar: 'القائمة', en: 'Menu' },
                { key: isArabic ? 'سحب' : 'Drag', ar: 'تدوير', en: 'Rotate View' },
                { key: 'Scroll', ar: 'تكبير', en: 'Zoom' },
              ].map(({ key, ar, en }) => (
                <div key={key} className="flex items-center gap-1.5 bg-slate-800/50 rounded px-2 py-1">
                  <span className="bg-slate-700 text-cyan-300 font-mono text-[9px] px-1 py-0.5 rounded whitespace-nowrap">{key}</span>
                  <span className="text-slate-300">{isArabic ? ar : en}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Controls & Instructions help button */}
      <button
        className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-auto flex items-center gap-1.5 px-3.5 py-1.5 rounded-full hud-panel border border-theme-accent/50 text-theme-secondary hover:text-theme-main hover:border-theme-accent text-xs font-semibold transition-colors shadow-lg backdrop-blur-sm"
        onClick={() => {
          audioManager.playUiClick();
          onOpenInstructions();
        }}
        title={isArabic ? 'دليل اللعب والتحكم' : 'Gameplay & Controls Guide'}
      >
        <HelpCircle className="w-3.5 h-3.5 text-theme-accent" />
        <span className="hidden sm:inline">{isArabic ? 'دليل التحكم' : 'Controls Guide'}</span>
      </button>
      {/* ===================================================================== */}
      {/* TOP HOLOGRAPHIC BAR */}
      {/* ===================================================================== */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-3 pointer-events-auto">
        {/* Left Section: Student Profile & Region Badge */}
        <div className="flex items-center gap-3">
          {/* Student Profile Interactive Button */}
          <button
            onClick={() => {
              audioManager.playUiClick();
              onOpenMenu('profile');
            }}
            className="flex items-center gap-3 px-3.5 py-2 rounded-2xl hud-panel border-2 border-theme-border-accent text-theme-main shadow-xl backdrop-blur-md hover:scale-105 active:scale-95 hover:border-theme-accent transition-all cursor-pointer text-left"
            title={isArabic ? 'الملف الشخصي وتخصيص المظهر' : 'Student Profile & Customization'}
          >
            <div className="w-10 h-10 rounded-xl overflow-hidden border-2 border-theme-accent bg-theme-card flex items-center justify-center font-bold text-base shadow">
              <img
                src={resolvePublicAsset(gender === 'girl' ? 'textures/girl_face.jpg' : 'textures/boy_face.jpg')}
                alt="Avatar"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLElement).style.display = 'none';
                }}
              />
            </div>
            <div>
              <div className="text-sm font-bold text-theme-main tracking-wide leading-tight">{name || 'Explorer'}</div>
              <div className="text-xs text-theme-accent font-semibold">{rankTitle}</div>
            </div>
          </button>

          {/* Current Region Pill */}
          <div className={`hidden md:flex items-center gap-2.5 px-4 py-2 rounded-2xl border-2 text-sm font-bold backdrop-blur-md shadow-lg ${regionColor}`}>
            <span className="w-2.5 h-2.5 rounded-full bg-current animate-pulse" />
            <span>{regionLabel}</span>
          </div>
        </div>

        {/* Center / Right Section: Currency Meters & Navigation */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Coins -> Opens Shop */}
          <button
            onClick={() => {
              audioManager.playUiClick();
              onOpenMenu('shop');
            }}
            className="flex items-center gap-2 px-3.5 py-2 rounded-2xl hud-panel border border-amber-500/50 text-amber-300 shadow-md hover:scale-105 active:scale-95 hover:border-amber-400 hover:bg-amber-950/40 transition-all cursor-pointer"
            title={isArabic ? 'العملات الذهبية - اضغط لفتح المتجر' : 'Gold Coins - Click to Open Shop'}
          >
            <Coins className="w-4.5 h-4.5 text-amber-400" />
            <span className="font-mono text-sm font-bold">{coins}</span>
          </button>

          {/* Gems -> Opens Power-ups / Shop */}
          <button
            onClick={() => {
              audioManager.playUiClick();
              onOpenMenu('shop');
            }}
            className="flex items-center gap-2 px-3.5 py-2 rounded-2xl hud-panel border border-cyan-500/50 text-cyan-300 shadow-md hover:scale-105 active:scale-95 hover:border-cyan-400 hover:bg-cyan-950/40 transition-all cursor-pointer"
            title={isArabic ? 'الجواهر - اضغط لفتح المتجر والمساعدات' : 'Gems - Click to Open Shop'}
          >
            <Gem className="w-4.5 h-4.5 text-cyan-400" />
            <span className="font-mono text-sm font-bold">{gems}</span>
          </button>

          {/* Keys -> Opens Inventory Drawer */}
          <button
            onClick={() => {
              audioManager.playUiClick();
              onOpenMenu('inventory');
            }}
            className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-2xl hud-panel border border-purple-500/50 text-purple-300 shadow-md hover:scale-105 active:scale-95 hover:border-purple-400 hover:bg-purple-950/40 transition-all cursor-pointer"
            title={isArabic ? 'المفاتيح - اضغط لفتح المخزون' : 'Keys - Click to Open Inventory'}
          >
            <Key className="w-4.5 h-4.5 text-purple-400" />
            <span className="font-mono text-sm font-bold">{keys}</span>
          </button>

          {/* Permanent Ranking Points -> Opens Leaderboard */}
          <button
            onClick={() => {
              audioManager.playUiClick();
              onOpenMenu('leaderboard');
            }}
            className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-2xl hud-panel border border-emerald-500/50 text-emerald-300 shadow-md hover:scale-105 active:scale-95 hover:border-emerald-400 hover:bg-emerald-950/40 transition-all cursor-pointer"
            title={isArabic ? 'نقاط الترتيب الدائمة - اضغط لفتح لوحة المتصدرين' : 'Ranking Points - Click to Open Leaderboard'}
          >
            <Trophy className="w-4.5 h-4.5 text-emerald-400" />
            <span className="font-mono text-sm font-bold">{lifetimeRankingPoints}</span>
          </button>

          {/* Navigation & Menu Actions */}
          <button
            onClick={() => {
              audioManager.playUiClick();
              onOpenMap();
            }}
            className="p-2.5 rounded-2xl hud-panel border border-cyan-400/40 text-cyan-300 hover:bg-cyan-950/60 shadow-md transition-all hover:scale-105 active:scale-95"
            title="World Map"
          >
            <MapIcon className="w-5 h-5" />
          </button>

          <button
            onClick={() => {
              audioManager.playUiClick();
              onOpenTeacher();
            }}
            className="p-2.5 rounded-2xl hud-panel border border-purple-400/40 text-purple-300 hover:bg-purple-950/60 shadow-md transition-all hover:scale-105 active:scale-95"
            title="Teacher Command Portal"
          >
            <GraduationCap className="w-5 h-5" />
          </button>

          <button
            onClick={() => {
              audioManager.playUiClick();
              onCameraToggle();
            }}
            className="hidden sm:flex items-center gap-1 px-2.5 py-2 rounded-2xl hud-panel border border-sky-400/40 text-sky-300 hover:bg-sky-950/60 shadow-md transition-all hover:scale-105 active:scale-95 text-xs font-mono font-bold"
            title={isArabic ? 'تبديل زاوية الكاميرا [C]' : 'Toggle Camera View [C]'}
          >
            <Video className="w-4 h-4" />
            <span>{cameraMode === 'first_person' ? '1P' : '3P'}</span>
          </button>

          <button
            onClick={() => {
              toggleMute();
            }}
            className="p-2.5 rounded-2xl hud-panel border border-slate-600 text-slate-300 hover:bg-slate-800 shadow-md transition-all hover:scale-105 active:scale-95"
            title={isArabic ? 'كتم / تشغيل الصوت' : 'Mute Audio'}
          >
            {isMuted ? <VolumeX className="w-5 h-5 text-rose-400" /> : <Volume2 className="w-5 h-5" />}
          </button>

          {/* Male / Female Voice Toggle right next to Audio */}
          <button
            onClick={() => {
              const next = voiceGender === 'male' ? 'female' : 'male';
              setVoiceGender(next);
              audioManager.playUiClick();
            }}
            className="hidden sm:flex items-center gap-1 px-2.5 py-2 rounded-2xl hud-panel border border-theme-accent/40 text-theme-accent hover:bg-theme-card-hover shadow-md transition-all hover:scale-105 active:scale-95 text-xs font-bold"
            title={isArabic ? 'تبديل صوت المعلّم (رجل / أنثى)' : 'Switch Mentor Voice (Male / Female)'}
          >
            <span>{voiceGender === 'male' ? '👨' : '👩'}</span>
            <span className="hidden md:inline">{voiceGender === 'male' ? (isArabic ? 'رجل' : 'Male') : (isArabic ? 'أنثى' : 'Female')}</span>
          </button>

          {/* Language Switcher Icon */}
          <LanguageSwitcher />

          {/* Minimal Theme Switcher Icon */}
          <ThemeSwitcher />

          <button
            onClick={() => {
              audioManager.playUiClick();
              onOpenInstructions();
            }}
            className="hidden sm:flex p-2.5 rounded-2xl hud-panel border border-theme-accent/40 text-theme-accent hover:bg-theme-card-hover shadow-md transition-all hover:scale-105 active:scale-95"
            title={isArabic ? 'دليل اللعب والتحكم' : 'Gameplay & Controls Guide'}
          >
            <HelpCircle className="w-5 h-5" />
          </button>

          <button
            onClick={() => {
              audioManager.playUiClick();
              onOpenMenu();
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-2xl theme-accent-btn text-sm font-bold shadow-xl transition-transform hover:scale-105 active:scale-95"
          >
            <MenuIcon className="w-5 h-5" />
            <span className="hidden md:inline">{isArabic ? 'القائمة' : 'MENU'}</span>
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* COMPASS & MISSION TRACKER (Upper Left / Upper Right in RTL) */}
      {/* ===================================================================== */}
      <div className="absolute top-24 left-4 rtl:left-auto rtl:right-4 pointer-events-auto max-w-sm space-y-2.5">
        {/* Dynamic Compass Indicator */}
        <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-2xl hud-panel border-2 border-sky-500/40 text-slate-200 shadow-md">
          <CompassIcon
            style={{ transform: `rotate(${-rotation}rad)` }}
            className="w-5 h-5 text-cyan-400 transition-transform duration-75"
          />
          <span className="text-xs font-mono font-bold tracking-wider">
            {rotation > -0.78 && rotation < 0.78
              ? (isArabic ? 'الشمال (UX)' : 'NORTH (UX)')
              : (rotation >= 0.78 && rotation <= 2.35
                ? (isArabic ? 'الشرق' : 'EAST')
                : (rotation <= -0.78 && rotation >= -2.35
                  ? (isArabic ? 'الغرب' : 'WEST')
                  : (isArabic ? 'الجنوب (UI)' : 'SOUTH (UI)')))}
          </span>
        </div>

        {/* Active Mission Objective Box */}
        <div className="p-4 rounded-2xl hud-panel border-2 border-cyan-500/40 text-white shadow-xl space-y-2 bg-slate-950/85 backdrop-blur-md" dir={isArabic ? 'rtl' : 'ltr'}>
          <div className="flex items-center gap-2 text-xs font-bold text-cyan-400">
            <Navigation className="w-4 h-4" />
            <span className="uppercase tracking-wider">{isArabic ? 'الهدف التعليمي الحالي' : 'Active Objective'}</span>
          </div>
          <p className="text-sm font-semibold text-slate-100 leading-snug">
            {currentRegion === 'ux'
              ? (isArabic ? '🌿 المدينة الطبيعية: استكشف مبنى الأبحاث والمختبر التعليمي' : '🌿 UX City: Explore the Research Pavilion & Design Lab')
              : currentRegion === 'ui'
              ? (isArabic ? '🌆 المدينة المستقبلية: تفحّص محطة التصميم وناطحات السحاب' : '🌆 UI Metropolis: Inspect the Design Station & Towers')
              : (isArabic ? '🏛️ الساحة المركزية: ادخل إحدى البوابتين لبدء التعلّم!' : '🏛️ Central Plaza: Enter a portal to begin learning!')}
          </p>
          {/* Directional portal guide arrows when in hub */}
          {currentRegion === 'hub' && (
            <div className="flex items-center gap-2.5 pt-1">
              <div className="flex items-center gap-1.5 bg-emerald-950/80 border border-emerald-500/50 rounded-xl px-2.5 py-1 text-xs text-emerald-300 font-bold shadow-sm">
                <span>◀</span>
                {isArabic ? 'عالم UX (اليسار)' : 'UX World (Left)'}
              </div>
              <div className="flex items-center gap-1.5 bg-cyan-950/80 border border-cyan-500/50 rounded-xl px-2.5 py-1 text-xs text-cyan-300 font-bold shadow-sm">
                <span>▶</span>
                {isArabic ? 'عالم UI (اليمين)' : 'UI World (Right)'}
              </div>
            </div>
          )}
          <div className="text-xs text-slate-400 font-mono pt-1">
            {isArabic ? '[C] كاميرا • [M] قائمة • [E] تفاعل' : '[C] Camera • [M] Menu • [E] Interact'}
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* REAL-TIME RADAR MINIMAP (Upper Right / Upper Left in RTL) */}
      {/* ===================================================================== */}
      <div className="absolute top-24 right-4 rtl:right-auto rtl:left-4 pointer-events-auto">
        <MiniMap onOpenMap={onOpenMap} />
      </div>

      {/* ===================================================================== */}
      {/* INTERACTIVE PROMPT BANNER (Lower Center) */}
      {/* ===================================================================== */}
      {activeInteractionPrompt && (
        <div className="absolute bottom-24 left-1/2 -translate-x-1/2 pointer-events-auto z-30">
          <button
            onClick={() => {
              audioManager.playUiClick();
              onInteract();
            }}
            className="flex items-center gap-3.5 px-8 py-3.5 rounded-full hud-panel border-2 border-theme-accent text-theme-main font-bold text-base shadow-2xl hover:bg-theme-card-hover transition-all transform hover:scale-105 active:scale-95 animate-pulse backdrop-blur-md"
          >
            <span className="w-8 h-8 rounded-xl bg-theme-accent/25 text-theme-accent border border-theme-accent/60 flex items-center justify-center text-sm font-mono font-extrabold shadow-sm">
              E
            </span>
            <span className="tracking-wide text-base font-extrabold">{activeInteractionPrompt}</span>
          </button>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MOBILE TOUCH CONTROLS OVERLAY */}
      {/* ===================================================================== */}
      <MobileControls
        onJoystickMove={onJoystickMove}
        onJoystickEnd={onJoystickEnd}
        onJump={onJump}
        onInteract={onInteract}
        onCameraToggle={onCameraToggle}
        onOpenMenu={onOpenMenu}
        interactionPrompt={activeInteractionPrompt}
      />
    </div>
  );
};

