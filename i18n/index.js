import en from './en.js';
import ta from './ta.js';
import kn from './kn.js';
import ml from './ml.js';
import te from './te.js';

export const DICTIONARIES = { en, ta, kn, ml, te };

export const LANGUAGES = [
  { code: 'en', label: 'EN • English' },
  { code: 'ta', label: 'TA • தமிழ்' },
  { code: 'kn', label: 'KN • ಕನ್ನಡ' },
  { code: 'ml', label: 'ML • മലയാളം' },
  { code: 'te', label: 'TE • తెలుగు' },
];

export function createTranslator(langCode) {
  const dict = DICTIONARIES[langCode] || DICTIONARIES.en;
  return (key) => dict[key] || DICTIONARIES.en[key] || key;
}
