
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import i18n from './i18n';
import { LanguageCode, languages } from './languages';

const LANGUAGE_KEY = 'artisianai-language';

export function useLanguage() {
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function loadLanguage() {
      try {
        const saved = await AsyncStorage.getItem(LANGUAGE_KEY);

        if (saved && languages.some(item => item.code === saved)) {
          const code = saved as LanguageCode;
          await i18n.changeLanguage(code);
          setLanguage(code);
        }
      } catch (error) {
        console.error('Could not load language preference:', error);
      } finally {
        setReady(true);
      }
    }

    loadLanguage();
  }, []);

  async function changeLanguage(code: LanguageCode) {
    await i18n.changeLanguage(code);
    await AsyncStorage.setItem(LANGUAGE_KEY, code);
    setLanguage(code);
  }

  return { language, changeLanguage, ready };
}
