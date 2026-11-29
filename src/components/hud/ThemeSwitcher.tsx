import React, { useState, useRef, useEffect } from 'react';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { ColorTheme, THEMES } from '../../types/theme';
import { audioManager } from '../../engine/AudioManager';
import { Check, Sparkles, X } from 'lucide-react';

export const ThemeSwitcher: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const { colorTheme, setColorTheme, language } = useSettingsStore();
  const isArabic = language === 'ar';

  // Close when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSelectTheme = (themeId: ColorTheme) => {
    audioManager.playUiClick();
    setColorTheme(themeId, true);
    setIsOpen(false);
  };

  const currentTheme = THEMES[colorTheme];

  return (
    <div className="relative inline-block">
      {/* Minimal Trigger Button */}
      <button
        ref={buttonRef}
        onClick={() => {
          audioManager.playUiClick();
          setIsOpen((prev) => !prev);
        }}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={isArabic ? 'تبديل المظهر اللوني' : 'Switch Color Theme'}
        title={isArabic ? `المظهر الحالي: ${currentTheme.nameAr}` : `Theme: ${currentTheme.nameEn}`}
        className="group relative p-2 rounded-xl hud-panel border hover:border-theme-accent transition-all duration-200 active:scale-95 flex items-center justify-center shadow-md focus:outline-none focus:ring-2 focus:ring-theme-accent"
      >
        {/* Sleek Minimal Split-Disk Icon */}
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 transition-transform duration-300 group-hover:rotate-45"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
        >
          {/* Outer Ring */}
          <circle cx="12" cy="12" r="9" className="stroke-current opacity-80" />
          {/* Half Solid / Diagonal Split */}
          <path
            d="M12 3 A9 9 0 0 0 12 21 Z"
            fill={colorTheme === 'petrol' ? '#062C30' : '#0A0A0A'}
            className="transition-colors duration-200"
          />
          <path
            d="M12 3 A9 9 0 0 1 12 21 Z"
            fill={colorTheme === 'petrol' ? '#FF4E00' : '#55FF00'}
            className="transition-colors duration-200"
          />
          {/* Center Dividing Line */}
          <line x1="12" y1="3" x2="12" y2="21" className="stroke-white/40" strokeWidth="1.2" />
        </svg>

        {/* Small Active Accent Dot Indicator */}
        <span
          style={{ backgroundColor: currentTheme.palette.accent10 }}
          className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full border border-black shadow animate-pulse"
        />
      </button>

      {/* Compact Popover */}
      {isOpen && (
        <div
          ref={popoverRef}
          role="dialog"
          aria-label={isArabic ? 'قائمة اختيار المظهر' : 'Theme Selector'}
          className="absolute top-full mt-2.5 right-0 rtl:right-auto rtl:left-0 z-50 w-72 sm:w-80 p-3.5 rounded-2xl hud-panel shadow-2xl border border-theme-border backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150"
          dir={isArabic ? 'rtl' : 'ltr'}
        >
          {/* Popover Header */}
          <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-theme-border">
            <div className="flex items-center gap-2 text-xs font-bold text-theme-main">
              <Sparkles className="w-3.5 h-3.5 text-theme-accent" />
              <span>{isArabic ? 'اختر النمط اللوني' : 'Select Visual Theme'}</span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg hover:bg-white/10 text-theme-muted hover:text-theme-main transition-colors"
              aria-label={isArabic ? 'إغلاق' : 'Close'}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Theme Option Cards */}
          <div className="space-y-2">
            {(['petrol', 'neon'] as ColorTheme[]).map((themeKey) => {
              const theme = THEMES[themeKey];
              const isSelected = colorTheme === themeKey;

              return (
                <button
                  key={themeKey}
                  onClick={() => handleSelectTheme(themeKey)}
                  className={`w-full text-start p-2.5 rounded-xl border transition-all duration-200 flex flex-col gap-2 ${
                    isSelected
                      ? 'bg-theme-card-hover border-theme-accent shadow-md scale-[1.01]'
                      : 'bg-theme-card border-theme-border hover:bg-theme-card-hover hover:border-theme-border-strong'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-2">
                      {/* Selection Radio / Check Pill */}
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                          isSelected
                            ? 'border-theme-accent bg-theme-accent text-theme-accent-contrast'
                            : 'border-white/30 bg-transparent'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <span className="text-xs font-bold text-theme-main">
                        {isArabic ? theme.nameAr : theme.nameEn}
                      </span>
                    </div>

                    {/* Active Badge */}
                    {isSelected && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-theme-accent/20 text-theme-accent border border-theme-accent/40">
                        {isArabic ? 'مُفعّل' : 'Active'}
                      </span>
                    )}
                  </div>

                  {/* Color Distribution Preview Bar (60% / 30% / 10%) */}
                  <div className="flex items-center gap-1.5 pt-0.5">
                    <div className="flex-1 h-3 rounded-md overflow-hidden flex border border-white/20 shadow-inner">
                      {/* 60% Dominant Base */}
                      <div
                        style={{ backgroundColor: theme.palette.primary60, width: '60%' }}
                        title={`60% Base: ${theme.palette.primary60}`}
                        className="h-full"
                      />
                      {/* 30% Structural Contrast */}
                      <div
                        style={{ backgroundColor: theme.palette.secondary30, width: '30%' }}
                        title={`30% Contrast: ${theme.palette.secondary30}`}
                        className="h-full"
                      />
                      {/* 10% Interactive Highlight */}
                      <div
                        style={{ backgroundColor: theme.palette.accent10, width: '10%' }}
                        title={`10% Accent: ${theme.palette.accent10}`}
                        className="h-full"
                      />
                    </div>
                  </div>

                  {/* Description Hint */}
                  <p className="text-[10px] text-theme-muted leading-relaxed">
                    {isArabic ? theme.descriptionAr : theme.descriptionEn}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

