import { create } from 'zustand';
import { Language } from '../i18n';
import { GraphicsQuality, WeatherType } from '../types/world';
import { ColorTheme, THEMES } from '../types/theme';
import { audioManager } from '../engine/AudioManager';
import { SyncService } from '../services/syncService';

export interface SettingsState {
  language: Language;
  direction: 'ltr' | 'rtl';
  graphicsQuality: GraphicsQuality;
  timeOfDay: number; // 0.0 - 24.0
  weather: WeatherType;
  volumeMaster: number;
  volumeAmbient: number;
  volumeSfx: number;
  volumeUi: number;
  isMuted: boolean;
  voiceGender: 'male' | 'female';
  colorTheme: ColorTheme;
  themeToastMessage: string | null;

  // Actions
  setLanguage: (lang: Language) => void;
  setGraphicsQuality: (quality: GraphicsQuality) => void;
  setTimeOfDay: (hour: number) => void;
  setWeather: (weather: WeatherType) => void;
  setVolume: (channel: 'master' | 'ambient' | 'sfx' | 'ui', value: number) => void;
  toggleMute: () => void;
  setVoiceGender: (gender: 'male' | 'female') => void;
  setColorTheme: (theme: ColorTheme, notify?: boolean) => void;
  clearThemeToast: () => void;
}

// Read cached language or default to 'ar'
const getInitialLanguage = (): Language => {
  if (typeof window === 'undefined') return 'ar';
  try {
    const cached = localStorage.getItem('uxui_language');
    if (cached === 'ar' || cached === 'en') {
      const dir = cached === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.dir = dir;
      document.documentElement.lang = cached;
      return cached;
    }
  } catch (e) {
    console.warn('Could not read cached language:', e);
  }
  if (typeof document !== 'undefined') {
    document.documentElement.dir = 'rtl';
    document.documentElement.lang = 'ar';
  }
  return 'ar';
};

const initialLang = getInitialLanguage();
const initialDir = initialLang === 'ar' ? 'rtl' : 'ltr';

// Read cached theme or default to 'petrol'
const getInitialTheme = (): ColorTheme => {
  if (typeof window === 'undefined') return 'petrol';
  try {
    const cached = localStorage.getItem('uxui_color_theme');
    if (cached === 'petrol' || cached === 'neon') {
      document.documentElement.setAttribute('data-theme', cached);
      return cached;
    }
  } catch (e) {
    console.warn('Could not read cached theme:', e);
  }
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', 'petrol');
  }
  return 'petrol';
};

const initialTheme = getInitialTheme();

const getInitialVoiceGender = (): 'male' | 'female' => {
  if (typeof window === 'undefined') return 'male';
  try {
    const cached = localStorage.getItem('uxui_voice_gender');
    if (cached === 'male' || cached === 'female') {
      audioManager.setVoiceGender(cached);
      return cached;
    }
  } catch {
    // ignore storage errors
  }
  audioManager.setVoiceGender('male');
  return 'male';
};

const initialVoiceGender = getInitialVoiceGender();

export const useSettingsStore = create<SettingsState>((set, get) => ({
  language: initialLang,
  direction: initialDir,
  graphicsQuality: 'high',
  timeOfDay: 12.0,
  weather: 'clear',
  volumeMaster: 0.8,
  volumeAmbient: 0.6,
  volumeSfx: 0.85,
  volumeUi: 0.7,
  isMuted: false,
  voiceGender: initialVoiceGender,
  colorTheme: initialTheme,
  themeToastMessage: null,

  setLanguage: (lang: Language) => {
    const dir = lang === 'ar' ? 'rtl' : 'ltr';
    if (typeof document !== 'undefined') {
      document.documentElement.dir = dir;
      document.documentElement.lang = lang;
    }
    try {
      localStorage.setItem('uxui_language', lang);
      const studentId = localStorage.getItem('uxui_student_id');
      if (studentId) {
        SyncService.recordMutation('students', studentId, { language: lang }, 'UPDATE');
      }
    } catch (e) {
      console.warn('Could not persist language:', e);
    }
    set({ language: lang, direction: dir });
  },

  setGraphicsQuality: (quality) => set({ graphicsQuality: quality }),
  setTimeOfDay: (hour) => set({ timeOfDay: hour }),
  setWeather: (weather: WeatherType) => set({ weather: weather }),

  setVolume: (channel, value) => {
    set((state) => {
      const update = { ...state, [`volume${channel.charAt(0).toUpperCase() + channel.slice(1)}`]: value };
      audioManager.setVolumes({ [channel]: value });
      return update;
    });
  },

  toggleMute: () => {
    set((state) => {
      const isMuted = !state.isMuted;
      audioManager.setVolumes({ isMuted });
      return { isMuted };
    });
  },

  setVoiceGender: (gender: 'male' | 'female') => {
    audioManager.setVoiceGender(gender);
    try {
      localStorage.setItem('uxui_voice_gender', gender);
    } catch {
      // ignore storage errors
    }
    set({ voiceGender: gender });
  },

  setColorTheme: (theme: ColorTheme, notify: boolean = true) => {
    // 1. Immediately apply to HTML document data attribute
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
    }

    // 2. Cache in LocalStorage for instant offline resume
    try {
      localStorage.setItem('uxui_color_theme', theme);
    } catch (e) {
      console.warn('Failed to save theme in localStorage:', e);
    }

    // 3. Sync to Firebase Firestore if student is registered
    try {
      const studentId = localStorage.getItem('uxui_student_id');
      if (studentId) {
        SyncService.recordMutation('students', studentId, { theme }, 'UPDATE');
      }
    } catch (e) {
      console.warn('Firebase theme sync skipped/failed:', e);
    }

    // 4. Generate notification toast
    const currentLang = get().language;
    const themeMeta = THEMES[theme];
    const toast = currentLang === 'ar' 
      ? `تم تفعيل النمط: ${themeMeta.nameAr}`
      : `Theme Activated: ${themeMeta.nameEn}`;

    set({ colorTheme: theme, themeToastMessage: notify ? toast : null });

    // Auto-clear toast after 2.8 seconds
    if (notify) {
      setTimeout(() => {
        if (get().themeToastMessage === toast) {
          set({ themeToastMessage: null });
        }
      }, 2800);
    }
  },

  clearThemeToast: () => set({ themeToastMessage: null }),
}));

