import React, { useState, useRef, useEffect } from 'react';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { Language } from '../../i18n';
import { audioManager } from '../../engine/AudioManager';
import { Languages, Check } from 'lucide-react';

export const LanguageSwitcher: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const { language, setLanguage } = useSettingsStore();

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

  const handleSelectLanguage = (lang: Language) => {
    audioManager.playUiClick();
    setLanguage(lang);
    setIsOpen(false);
  };

  return (
    <div className="relative inline-block text-left select-none pointer-events-auto">
      {/* Compact Switcher Trigger Button */}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          audioManager.playUiClick();
          setIsOpen((prev) => !prev);
        }}
        aria-label="Toggle Language / تبديل اللغة"
        aria-expanded={isOpen}
        title={language === 'ar' ? 'تبديل اللغة (العربية / English)' : 'Switch Language (Arabic / English)'}
        className="relative flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl border transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-theme-accent bg-theme-panel border-theme-border text-theme-main hover:border-theme-border-strong hover:bg-theme-card-hover shadow-md active:scale-95"
      >
        <Languages className="w-4 h-4 text-theme-accent" />
        <span className="text-xs font-bold font-mono">
          {language === 'ar' ? 'عربي' : 'EN'}
        </span>
      </button>

      {/* Language Selection Popover */}
      {isOpen && (
        <div
          ref={popoverRef}
          role="dialog"
          aria-label="Language Selector"
          className="absolute top-full mt-2 right-0 rtl:right-auto rtl:left-0 z-50 w-44 p-2 rounded-2xl border shadow-2xl backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150 bg-theme-panel border-theme-border-strong"
        >
          <div className="px-2 py-1 mb-1 border-b border-theme-border">
            <span className="text-[10px] font-bold uppercase tracking-wider text-theme-text-muted">
              {language === 'ar' ? 'اختر اللغة' : 'Select Language'}
            </span>
          </div>

          <div className="space-y-1">
            <button
              type="button"
              onClick={() => handleSelectLanguage('ar')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all text-right rtl:text-right ${
                language === 'ar'
                  ? 'bg-theme-card-hover text-theme-main ring-1 ring-theme-accent shadow-sm'
                  : 'text-theme-secondary hover:bg-theme-card hover:text-theme-main'
              }`}
            >
              <span>العربية (الافتراضية)</span>
              {language === 'ar' && <Check className="w-4 h-4 text-theme-accent" />}
            </button>

            <button
              type="button"
              onClick={() => handleSelectLanguage('en')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all text-left rtl:text-left ${
                language === 'en'
                  ? 'bg-theme-card-hover text-theme-main ring-1 ring-theme-accent shadow-sm'
                  : 'text-theme-secondary hover:bg-theme-card hover:text-theme-main'
              }`}
            >
              <span>English</span>
              {language === 'en' && <Check className="w-4 h-4 text-theme-accent" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
