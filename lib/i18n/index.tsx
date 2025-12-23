/* eslint-disable */
import i18n, { InitOptions } from 'i18next';
import { initReactI18next } from 'react-i18next';
import { I18nManager, NativeModules, Platform } from 'react-native';
import * as Localization from 'expo-localization';

import { resources } from './resources';
import type { Language } from './resources';
import { getStorageLanguage, setStorageLanguage } from '../storage';
import _ from 'lodash';

export * from './utils';

const getSystemLanguage = (): Language => {
  let systemLocale = _.get(Localization.getLocales()[0], 'languageTag') ?? 'en';

  if (Platform.OS === 'android') {
    systemLocale =
      NativeModules.I18nManager?.localeIdentifier ||
      NativeModules.I18nManager?.locale ||
      _.get(Localization.getLocales()[0], 'languageCode');
  }

  if (
    systemLocale.includes('zh-HK') ||
    systemLocale.includes('zh_hk') ||
    systemLocale.includes('zh-Hant')
  ) {
    return 'zh_hk';
  } else if (
    systemLocale.includes('zh-CN') ||
    systemLocale.includes('zh_cn') ||
    systemLocale.includes('zh-Hans') ||
    systemLocale.includes('zh_hans') ||
    systemLocale.includes('zh-Hans')
  ) {
    return 'zh_hans';
  } else if (systemLocale.includes('en')) {
    return 'en';
  } else {
    return 'zh_hk';
  }
};

const initI18n = async () => {
  let language = getStorageLanguage();
  const systemLanguage = getSystemLanguage();
  // console.log('systemLanguage', systemLanguage);
  if (!language) {
    language = systemLanguage;
    setStorageLanguage(systemLanguage);
  }

  const options: InitOptions = {
    resources,
    lng: language,
    fallbackLng: 'en',
    compatibilityJSON: 'v4',
    interpolation: {},
  };

  await i18n.use(initReactI18next).init(options);

  const isRTL: boolean = i18n.dir() === 'rtl';

  I18nManager.allowRTL(isRTL);
  I18nManager.forceRTL(isRTL);
};

initI18n().catch(error => {
  console.error('Error initializing i18n', error);
});

export default i18n;
