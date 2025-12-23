import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import i18n, { changeLanguage } from '@/lib/i18n'; // 你的 i18n 模組
import { getStorageLanguage, setStorageLanguage } from '@/lib/storage';
import type { Language } from '@/lib/i18n/resources';

type LanguageContextProps = {
  language: Language;
  setLanguage: (lang: Language) => void;
};

const LanguageContext = createContext<LanguageContextProps>({
  language: 'zh_hk',
  setLanguage: () => {},
});

/**
 * Provider 會在應用根層包住所有 UI，
 * 內部使用 MMKV 讀寫語言，並同步 i18next。
 */
export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  // 1. 讀取持久化語言（若無則使用預設）
  const persisted = getStorageLanguage();
  const [language, setLocalLanguage] = useState<Language>(persisted ?? 'zh_hk');

  // 2. 當 language 變更時：
  //    - 寫入 MMKV
  //    - 同步 i18next（這會觸發 translate 重新計算）
  const setLanguage = (lang: Language) => {
    setStorageLanguage(lang);
    setLocalLanguage(lang);
    void changeLanguage(lang); // 只切換 i18next，不重啟
  };

  // 3. 應用啟動時若 i18next 尚未切換，強制一次同步
  useEffect(() => {
    if (i18n.language !== language) {
      void changeLanguage(language);
    }
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

/** 方便在任何地方取得 language / setLanguage */
export const useLanguage = () => useContext(LanguageContext);
