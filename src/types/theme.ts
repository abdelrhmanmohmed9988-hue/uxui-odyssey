export type ColorTheme = 'petrol' | 'neon';

export interface ThemeConfig {
  id: ColorTheme;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  palette: {
    primary60: string;    // 60% Dominant Base
    secondary30: string;  // 30% Structural Contrast
    accent10: string;     // 10% Interactive Highlight
  };
}

export const THEMES: Record<ColorTheme, ThemeConfig> = {
  petrol: {
    id: 'petrol',
    nameEn: 'Deep Petrol Luxury',
    nameAr: 'بترولي فاخر (Deep Petrol)',
    descriptionEn: 'Cinematic luxury with deep petrol base (#062C30), warm beige contrast (#E5D4BB), and vivid orange focal highlights (#FF4E00).',
    descriptionAr: 'طابع سينمائي فاخر بعمق بترولي داكن (60%)، وأسطح بيج دافئة (30%)، ولمسات برتقالية ناصعة للتفاعل (10%).',
    palette: {
      primary60: '#062C30',
      secondary30: '#E5D4BB',
      accent10: '#FF4E00',
    },
  },
  neon: {
    id: 'neon',
    nameEn: 'Midnight Black Neon',
    nameAr: 'أسود منتصف الليل والنيون (Midnight Neon)',
    descriptionEn: 'Futuristic high-tech contrast with midnight black (#0A0A0A), pure white clarity (#FFFFFF), and vibrant neon green (#55FF00).',
    descriptionAr: 'طابع مستقبلي تقني فائق التباين بأسود منتصف الليل (60%)، ونصوص بيضاء نقية (30%)، ولمسات خضراء نيون حيوية (10%).',
    palette: {
      primary60: '#0A0A0A',
      secondary30: '#FFFFFF',
      accent10: '#55FF00',
    },
  },
};

