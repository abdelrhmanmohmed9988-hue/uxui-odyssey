import React, { useState } from 'react';
import { usePlayerStore } from '../../stores/usePlayerStore';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { getTranslation } from '../../i18n';
import { CharacterGender } from '../../types/player';
import { UserCheck, Sparkles, Copy, Check, LogIn, ArrowRight } from 'lucide-react';
import { audioManager } from '../../engine/AudioManager';
import { ThemeSwitcher } from '../hud/ThemeSwitcher';
import { LanguageSwitcher } from '../hud/LanguageSwitcher';
import { resolvePublicAsset } from '../../utils/assets';

export const StudentAuthModal: React.FC = () => {
  const { isRegistered, registerStudent, loginWithAccessCode } = usePlayerStore();
  const { language } = useSettingsStore();

  const [isLoginMode, setIsLoginMode] = useState(false);
  const [name, setName] = useState('');
  const [gender, setGender] = useState<CharacterGender>('boy');
  const [accessCodeInput, setAccessCodeInput] = useState('');
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (isRegistered) return null;

  const t = (key: string, params?: Record<string, string | number>) => getTranslation(language, key, params);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMessage(t('auth.error_empty_name'));
      return;
    }
    setErrorMessage(null);
    const code = registerStudent(name.trim(), gender);
    setGeneratedCode(code);
    audioManager.playSuccess();
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    const success = loginWithAccessCode(accessCodeInput);
    if (!success) {
      setErrorMessage(t('auth.error_invalid_code'));
      return;
    }
    audioManager.playSuccess();
  };

  const handleCopyCode = () => {
    if (generatedCode) {
      navigator.clipboard.writeText(generatedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg p-6 overflow-hidden rounded-2xl hud-panel hud-glow border border-theme-border shadow-2xl">
        {/* Hologram Corner Accents */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-theme-accent" />
        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-theme-accent" />
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-theme-accent" />
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-theme-accent" />

        {/* Switchers in Top Corner */}
        <div className="absolute top-4 right-4 rtl:right-auto rtl:left-4 z-20 flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeSwitcher />
        </div>

        {/* Title Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center p-3 mb-3 rounded-full bg-theme-accent/20 text-theme-accent border border-theme-border-accent">
            <Sparkles className="w-8 h-8 animate-pulse" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-theme-main">
            {isLoginMode ? t('auth.login_title') : t('auth.register_title')}
          </h2>
          <p className="mt-1 text-sm text-theme-secondary">
            {isLoginMode ? t('auth.login_subtitle') : t('auth.register_subtitle')}
          </p>
        </div>

        {errorMessage && (
          <div className="p-3 mb-4 text-sm font-medium text-rose-300 bg-rose-950/60 border border-rose-500/50 rounded-xl text-center">
            {errorMessage}
          </div>
        )}

        {generatedCode ? (
          // Post-Registration Confirmation View
          <div className="space-y-5 text-center">
            <div className="p-4 rounded-xl bg-emerald-950/50 border border-emerald-500/50">
              <p className="text-sm text-emerald-300 font-semibold mb-2">
                {t('auth.save_code_notice')}
              </p>
              <div className="flex items-center justify-center gap-3">
                <span className="font-mono text-2xl font-extrabold tracking-widest text-cyan-300 bg-slate-900/80 px-4 py-2 rounded-lg border border-cyan-500/40">
                  {generatedCode}
                </span>
                <button
                  onClick={handleCopyCode}
                  className="flex items-center gap-1.5 px-3 py-2 text-sm font-semibold rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white transition-colors"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                  {copied ? t('auth.copied') : t('auth.copy_code')}
                </button>
              </div>
            </div>

            <button
              onClick={() => {
                audioManager.playUiClick();
                // Close modal and start game
                setGeneratedCode(null);
              }}
              className="w-full flex items-center justify-center gap-2 py-3 px-6 text-lg font-bold rounded-xl theme-accent-btn shadow-lg transition-transform transform hover:scale-[1.02]"
            >
              <span>{t('auth.register_button')}</span>
              <ArrowRight className="w-5 h-5 rtl:rotate-180" />
            </button>
          </div>
        ) : isLoginMode ? (
          // Login Form
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-200 mb-2">
                {t('auth.access_code')}
              </label>
              <input
                type="text"
                value={accessCodeInput}
                onChange={(e) => setAccessCodeInput(e.target.value.toUpperCase())}
                placeholder={t('auth.code_placeholder')}
                className="w-full px-4 py-3 font-mono text-center tracking-widest text-lg bg-theme-card border border-theme-border rounded-xl text-theme-main placeholder-theme-muted focus:outline-none focus:ring-2 focus:ring-theme-accent"
              />
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-3 px-6 text-base font-bold rounded-xl theme-accent-btn shadow-lg transition-transform transform hover:scale-[1.02]"
            >
              <LogIn className="w-5 h-5" />
              <span>{t('auth.login_button')}</span>
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  audioManager.playUiClick();
                  setIsLoginMode(false);
                  setErrorMessage(null);
                }}
                className="text-sm text-theme-accent hover:underline font-medium"
              >
                {t('auth.switch_to_register')}
              </button>
            </div>
          </form>
        ) : (
          // Registration Form
          <form onSubmit={handleRegister} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-200 mb-2">
                {t('auth.student_name')}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('auth.name_placeholder')}
                className="w-full px-4 py-3 bg-theme-card border border-theme-border rounded-xl text-theme-main placeholder-theme-muted focus:outline-none focus:ring-2 focus:ring-theme-accent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-theme-secondary mb-2">
                {t('auth.select_character')}
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setGender('boy');
                    audioManager.playUiClick();
                  }}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                    gender === 'boy'
                      ? 'bg-theme-card-hover border-theme-accent text-theme-main shadow-md ring-2 ring-theme-accent'
                      : 'bg-theme-card border-theme-border text-theme-muted hover:border-theme-border-strong'
                  }`}
                >
                  <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-theme-accent shadow-sm">
                    <img src={resolvePublicAsset('textures/boy_face.jpg')} alt="Boy Explorer" className="w-full h-full object-cover" />
                  </div>
                  <span className="font-bold">{t('auth.boy')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setGender('girl');
                    audioManager.playUiClick();
                  }}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                    gender === 'girl'
                      ? 'bg-theme-card-hover border-theme-accent text-theme-main shadow-md ring-2 ring-theme-accent'
                      : 'bg-theme-card border-theme-border text-theme-muted hover:border-theme-border-strong'
                  }`}
                >
                  <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-theme-accent shadow-sm">
                    <img src={resolvePublicAsset('textures/girl_face.jpg')} alt="Girl Explorer" className="w-full h-full object-cover" />
                  </div>
                  <span className="font-bold">{t('auth.girl')}</span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-3.5 px-6 text-base font-bold rounded-xl theme-accent-btn shadow-lg transition-transform transform hover:scale-[1.02]"
            >
              <span>{t('auth.register_button')}</span>
              <ArrowRight className="w-5 h-5 rtl:rotate-180" />
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  audioManager.playUiClick();
                  setIsLoginMode(true);
                  setErrorMessage(null);
                }}
                className="text-sm text-theme-accent hover:underline font-medium"
              >
                {t('auth.switch_to_login')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

