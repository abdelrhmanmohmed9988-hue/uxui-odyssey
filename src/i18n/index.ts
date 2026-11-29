import en from './en.json';
import ar from './ar.json';

export type Language = 'en' | 'ar';

export const translations = {
  en,
  ar,
};

export function getTranslation(lang: Language, keyPath: string, params?: Record<string, string | number>): string {
  const keys = keyPath.split('.');
  let current: any = translations[lang] || translations.en;
  
  for (const key of keys) {
    if (current && typeof current === 'object' && key in current) {
      current = current[key];
    } else {
      // Fallback to English
      let fallback: any = translations.en;
      for (const fKey of keys) {
        if (fallback && typeof fallback === 'object' && fKey in fallback) {
          fallback = fallback[fKey];
        } else {
          return keyPath;
        }
      }
      current = fallback;
      break;
    }
  }

  if (typeof current !== 'string') {
    return keyPath;
  }

  if (params) {
    return Object.entries(params).reduce((str, [paramKey, val]) => {
      return str.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(val));
    }, current);
  }

  return current;
}

