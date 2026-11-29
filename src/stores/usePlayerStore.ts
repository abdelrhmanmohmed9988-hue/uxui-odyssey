import { create } from 'zustand';
import { PlayerState, CharacterGender, AvatarCustomization } from '../types/player';
import { ColorTheme } from '../types/theme';
import { syncStudentLeaderboardEntry } from '../services/leaderboardService';
import { IndexedDbStorage } from '../services/indexedDbStorage';
import { SyncService } from '../services/syncService';

const DEFAULT_AVATAR: AvatarCustomization = {
  skinTone: '#e0ac69',
  faceShape: 0,
  eyeColor: '#2563eb',
  hairStyle: 'default',
  hairColor: '#1e293b',
  bodyProportions: {
    height: 1.0,
    build: 1.0,
  },
  clothing: {
    jacket: 'jacket_explorer',
    shirt: 'shirt_crew',
    pants: 'pants_cargo',
    shoes: 'shoes_sneakers',
    gloves: 'none',
    backpack: 'backpack_explorer',
    accessories: ['watch_smart'],
  },
};

export const usePlayerStore = create<PlayerState>((set, get) => ({
  studentId: '',
  accessCode: '',
  name: '',
  gender: 'boy',
  isRegistered: false,
  avatar: DEFAULT_AVATAR,
  theme: (typeof window !== 'undefined' && localStorage.getItem('uxui_color_theme') as ColorTheme) || 'petrol',
  currentRegion: 'hub',
  position: [0, 0, 0],
  rotation: 0,
  cameraMode: 'third_person',
  isInteracting: false,
  activeInteractionPrompt: null,

  registerStudent: (name: string, gender: CharacterGender) => {
    // Generate secure random access code in format: UXUI-XXXX-XXXX
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const randPart1 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    const randPart2 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    const accessCode = `UXUI-${randPart1}-${randPart2}`;
    const studentId = `STU-${Date.now().toString(36).toUpperCase()}-${randPart1}`;

    const newAvatar: AvatarCustomization = {
      ...DEFAULT_AVATAR,
      skinTone: gender === 'boy' ? '#e0ac69' : '#f5d0ba',
      hairColor: gender === 'boy' ? '#1e293b' : '#78350f',
    };

    set({
      studentId,
      accessCode,
      name,
      gender,
      isRegistered: true,
      avatar: newAvatar,
    });

    // Save to local storage for instant resume
    try {
      localStorage.setItem('uxui_student_code', accessCode);
      localStorage.setItem('uxui_student_name', name);
      localStorage.setItem('uxui_student_gender', gender);
      localStorage.setItem('uxui_student_id', studentId);
      if (!localStorage.getItem('uxui_language')) {
        localStorage.setItem('uxui_language', 'ar');
      }
    } catch (e) {
      console.warn('LocalStorage save failed:', e);
    }

    void syncStudentLeaderboardEntry(studentId, name, 100);

    return accessCode;
  },

  loginWithAccessCode: (code: string) => {
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode.startsWith('UXUI-') || cleanCode.length < 12) {
      return false;
    }

    // Try reading local storage or generate session
    const storedCode = localStorage.getItem('uxui_student_code');
    const storedName = localStorage.getItem('uxui_student_name') || 'Explorer';
    const storedGender = (localStorage.getItem('uxui_student_gender') as CharacterGender) || 'boy';
    const storedId = localStorage.getItem('uxui_student_id') || `STU-${Date.now().toString(36).toUpperCase()}`;
    const storedTheme = (localStorage.getItem('uxui_color_theme') as ColorTheme) || 'petrol';

    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', storedTheme);
    }

    set({
      studentId: storedId,
      accessCode: cleanCode,
      name: storedName,
      gender: storedGender,
      theme: storedTheme,
      isRegistered: true,
    });

    return true;
  },

  updateCustomization: (custom: Partial<AvatarCustomization>) => {
    set((state) => ({
      avatar: {
        ...state.avatar,
        ...custom,
      },
    }));
  },

  setCameraMode: (mode) => set({ cameraMode: mode }),
  setCurrentRegion: (region) => set({ currentRegion: region }),
  setPosition: (pos, rot) => set((state) => ({ position: pos, rotation: rot !== undefined ? rot : state.rotation })),
  setInteractionPrompt: (prompt) => set({ activeInteractionPrompt: prompt }),
  logout: () => {
    const state = get();
    if (state.studentId) {
      const profileSnapshot = {
        studentId: state.studentId,
        accessCode: state.accessCode,
        name: state.name,
        gender: state.gender,
        avatar: state.avatar,
        theme: state.theme,
        currentRegion: state.currentRegion,
        lastLogoutAt: Date.now(),
      };
      void (async () => {
        try {
          await IndexedDbStorage.saveProfile(profileSnapshot);
          await SyncService.recordMutation('students', state.studentId, profileSnapshot, 'SET');
          await SyncService.flushQueue();
        } catch (err) {
          console.warn('Session flush on logout failed:', err);
        }
      })();
    }
    set({ isRegistered: false, studentId: '', accessCode: '' });
  },
}));

