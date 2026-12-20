/*
 * Capsule - A sleek Dynamic Island inspired floating widget for Windows.
 */

/**
 * @file i18n/index.ts
 * @description English-only localization setup.
 */

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import enUS from '../../../i18n/en-US.json';

declare module 'i18next' {
  interface CustomTypeOptions {
    strictInterpolationChecks: false;
    returnEmptyString: true;
  }
}

const I18N_LANGUAGE_STORE_KEY = 'i18n-language';
const SUPPORTED_LANGUAGES = ['en-US'] as const;

export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number];

function normalizeLanguage(_raw: string | null | undefined): AppLanguage {
  return 'en-US';
}

export function getLanguage(): AppLanguage {
  return 'en-US';
}

export async function setLanguage(_language: AppLanguage): Promise<void> {
  await i18n.changeLanguage('en-US');
  try {
    localStorage.setItem(I18N_LANGUAGE_STORE_KEY, 'en-US');
  } catch {
    // ignore storage errors
  }
  try {
    await window.api?.storeWrite?.(I18N_LANGUAGE_STORE_KEY, 'en-US');
  } catch {
    // ignore store errors
  }
}

i18n
  .use(initReactI18next)
  .init({
    resources: {
      'en-US': {
        translation: enUS,
      },
    },
    lng: 'en-US',
    fallbackLng: 'en-US',
    returnEmptyString: true,
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
  })
  .catch(() => {});

window.api?.onSettingsChanged?.((channel: string, value: unknown) => {
  if (channel === 'i18n:language' && typeof value === 'string') {
    setLanguage(normalizeLanguage(value)).catch(() => {});
  }
});

export default i18n;
