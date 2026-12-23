import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './translations/en';
import hi from './translations/hi';
import gu from './translations/gu';

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    hi: { translation: hi },
    gu: { translation: gu },
  },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;