/* eslint-disable */
import type TranslateOptions from 'i18next';
import i18n from 'i18next';
import _ from 'lodash';
import { useCallback } from 'react';
import { DevSettings, I18nManager, Platform } from 'react-native';
import { useMMKVString } from 'react-native-mmkv';
import RNRestart from 'react-native-restart';

import type { Language, resources } from './resources';
import type { RecursiveKeyOf } from './types';
import { LANGUAGE_KEY } from '../storage';

type DefaultLocale = typeof resources.zh_hk.translation;

export type TxKeyPath = RecursiveKeyOf<DefaultLocale>;

export const translate = _.memoize(
  (key: TxKeyPath, options = undefined) =>
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    i18n.t(key, options) as unknown as string,
  (key: TxKeyPath, options: typeof TranslateOptions) =>
    // options ? key + JSON.stringify(options) : key,
    `${key}_${i18n.language}_${options ? JSON.stringify(options) : ''}`,
);

export const changeLanguage = (lang: Language) => {
  void i18n.changeLanguage(lang);

  I18nManager.forceRTL(false);
  // if (Platform.OS === 'ios' || Platform.OS === 'android') {
  //   if (__DEV__) DevSettings.reload();
  //   else RNRestart.restart();
  // } else if (Platform.OS === 'web') {
  //   window.location.reload();
  // }
};
export const getDatePickerLangMapping = (lang: string) => {
  switch (lang) {
    case 'zh_hk':
      return 'zh-HK';
    case 'zh_hans':
      return 'zh-CN';
    case 'en':
      return 'en';
    default:
      return 'en';
  }
};

const getLang = (lang: string | undefined) => {
  if (!lang) {
    return 'en';
  }
  if (lang.includes('hk')) {
    return 'zh_hk';
  } else if (lang.includes('cn') || lang.includes('hans')) {
    return 'zh_hans';
  } else {
    return 'en';
  }
};

export const useSelectedLanguage = () => {
  const [language, setLang] = useMMKVString(LANGUAGE_KEY);
  const setLanguage = useCallback(
    (lang: Language) => {
      setLang(lang);
      if (lang !== undefined) void changeLanguage(lang);
    },
    [setLang],
  );
  const languageValue = getLang(language);

  return { language: languageValue as Language, setLanguage };
};
