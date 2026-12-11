import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';
import { languageOptions, resources } from './homeTranslations.js';

export { useTranslation } from 'react-i18next';

const storageKey = 'lms-language';
const supportedLngs = languageOptions.map(({ code }) => code);

function savedLanguage() {
  if (typeof window === 'undefined') return 'en';
  try {
    const language = window.localStorage.getItem(storageKey);
    return supportedLngs.includes(language) ? language : 'en';
  } catch {
    return 'en';
  }
}

const i18n = createInstance();
void i18n.use(initReactI18next).init({
  resources,
  lng: savedLanguage(),
  fallbackLng: 'en',
  supportedLngs,
  initAsync: false,
  keySeparator: false,
  nsSeparator: false,
  interpolation: { escapeValue: false },
});

export function selectLanguage(language) {
  if (!supportedLngs.includes(language)) return;
  void i18n.changeLanguage(language);
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(storageKey, language);
  } catch {
    // Language changes still apply when browser storage is unavailable.
  }
}
