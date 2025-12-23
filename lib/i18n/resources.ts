import zh_hk from '@/translations/zh_hk.json';
import en from '@/translations/en.json';
import zh_hans from '@/translations/zh_hans.json';

export const resources = {
  en: {
    translation: en,
  },
  zh_hk: {
    translation: zh_hk,
  },
  zh_hans: {
    translation: zh_hans,
  },
};

export type Language = keyof typeof resources;
