import { ColorTheme } from './theme';

export type CharacterGender = 'boy' | 'girl';

export interface BodyProportions {
  height: number; // 0.85 to 1.15 scale
  build: number;  // 0.85 to 1.15 scale
}

export interface ClothingSetup {
  jacket: string;
  shirt: string;
  pants: string;
  shoes: string;
  gloves: string;
  backpack: string;
  accessories: string[];
}

export interface AvatarCustomization {
  skinTone: string;
  faceShape: number;
  eyeColor: string;
  hairStyle: string;
  hairColor: string;
  bodyProportions: BodyProportions;
  clothing: ClothingSetup;
}

export interface PlayerState {
  studentId: string;
  accessCode: string;
  name: string;
  gender: CharacterGender;
  isRegistered: boolean;
  avatar: AvatarCustomization;
  theme: ColorTheme;
  currentRegion: 'ux' | 'ui' | 'hub' | 'remediation';
  position: [number, number, number];
  rotation: number;
  cameraMode: 'first_person' | 'third_person';
  isInteracting: boolean;
  activeInteractionPrompt: string | null;
  
  // Actions
  registerStudent: (name: string, gender: CharacterGender) => string; // returns generated access code
  loginWithAccessCode: (code: string) => boolean;
  updateCustomization: (customization: Partial<AvatarCustomization>) => void;
  setCameraMode: (mode: 'first_person' | 'third_person') => void;
  setCurrentRegion: (region: 'ux' | 'ui' | 'hub' | 'remediation') => void;
  setPosition: (pos: [number, number, number], rot?: number) => void;
  setInteractionPrompt: (prompt: string | null) => void;
  logout: () => void;
}

