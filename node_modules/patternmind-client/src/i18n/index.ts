import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import he from './he.json';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      he: { translation: he },
    },
    lng: localStorage.getItem('patternmind_lang') || 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

export function setLanguage(lang: 'en' | 'he'): void {
  i18n.changeLanguage(lang);
  localStorage.setItem('patternmind_lang', lang);
  // Apply RTL/LTR to document
  document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
  document.documentElement.lang = lang;
  document.documentElement.style.fontFamily = lang === 'he'
    ? "'Heebo', 'Arial Hebrew', sans-serif"
    : "'Inter', system-ui, sans-serif";
}

// Initialize direction on load
const savedLang = (localStorage.getItem('patternmind_lang') || 'en') as 'en' | 'he';
document.documentElement.dir = savedLang === 'he' ? 'rtl' : 'ltr';
document.documentElement.lang = savedLang;

export default i18n;
