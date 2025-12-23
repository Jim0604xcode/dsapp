/* eslint-disable */
import { ApiErrorResponseModel } from '@/api/types';
import {
  getDatePickerLangMapping,
  translate,
  useSelectedLanguage,
} from '@/lib';
import moment from 'moment';
import { setMomentLocale } from '@/utils/moment';

import { Dimensions, Platform } from 'react-native';
import { showMessage } from 'react-native-flash-message';
import { useLanguage } from '@/lib/i18n/LanguageContext';

export const IS_IOS = Platform.OS === 'ios';
const { width, height } = Dimensions.get('screen');

export const WIDTH = width;
export const HEIGHT = height;

// for onError react queries and mutations
export const showError = (error: ApiErrorResponseModel | Error) => {
  const description = extractError(error).trimEnd();

  showMessage({
    message: translate('errors.title'),
    description,
    type: 'danger',
    duration: 4000,
    icon: 'danger',
  });
};

export const showErrorMessage = (
  message: string = translate('errors.unknown'),
) => {
  showMessage({
    message,
    type: 'danger',
    duration: 4000,
  });
};

export const extractError = (data: unknown): string => {
  if (typeof data === 'string') {
    return data;
  }
  if (Array.isArray(data)) {
    const messages = data.map(item => {
      return `  ${extractError(item)}`;
    });

    return `${messages.join('')}`;
  }

  if (typeof data === 'object' && data !== null) {
    const messages = Object.entries(data).map((item: [string, unknown]) => {
      const key = item[0];
      const value = item[1];
      const separator = Array.isArray(value) ? ':\n ' : ': ';

      return `- ${key}${separator}${extractError(value)} \n `;
    });
    return `${messages.join('')} `;
  }
  return translate('errors.unknown');
};

export const useDateTimePickerConfig = () => {
  const { language } = useLanguage();
  const formatDate = (date: Date) => {
    return date.toLocaleDateString(getDatePickerLangMapping(language), {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const minimumBirthday = new Date();
  minimumBirthday.setFullYear(minimumBirthday.getFullYear() - 100);

  const maximumBirthday = new Date();
  maximumBirthday.setFullYear(maximumBirthday.getFullYear());

  return {
    minimumBirthday,
    maximumBirthday,
    formatDate,
  };
};

export const formatDisplayDate = (date: moment.Moment | null, lang: string) => {
  if (!date) return '';
  if (lang === 'en') {
    // English format: Feb 3, 2024
    return date.locale('en').format('MMM D, YYYY');
  } else {
    // Chinese format: 2024年02月03日
    return date.format('YYYY年MM月DD日');
  }
};

export const formatDateRangeText = (
  date: Date,
  timeRange: 'week' | 'month' | 'year',
  lang: string,
): string => {
  const m = require('moment');
  setMomentLocale(lang);
  const selectedMoment = m(date);
  if (timeRange === 'week') {
    const weekStart = selectedMoment.clone().startOf('week');
    const weekEnd = selectedMoment.clone().endOf('week');
    if (lang === 'en') {
      // e.g. Feb 5, 2024 - Feb 11, 2024
      return `${weekStart.format('MMM D, YYYY')} - ${weekEnd.format('MMM D, YYYY')}`;
    } else {
      // e.g. 2024年02月05日 至 11日
      return `${weekStart.format('YYYY年MM月DD日')}至${weekEnd.format('DD日')}`;
    }
  } else if (timeRange === 'month') {
    if (lang === 'en') {
      // e.g. February 2024
      return selectedMoment.format('MMMM YYYY');
    } else {
      // e.g. 2024年02月
      return selectedMoment.format('YYYY年MM月');
    }
  } else if (timeRange === 'year') {
    if (lang === 'en') {
      // e.g. 2024
      return selectedMoment.format('YYYY');
    } else {
      // e.g. 2024年
      return selectedMoment.format('YYYY年');
    }
  }
  return '';
};

/**
 * @deprecated Do not use this function
 * this function is only for backward compatibility
 */
export const uriToFile = async (
  uri: string,
  fileName: string,
  type: string,
): Promise<File> => {
  try {
    // for Android, return an empty File object
    if (Platform.OS === 'android') {
      const emptyBlob = new Blob([], { type });
      const file = new File([emptyBlob], fileName, { type });
      return file;
    }

    // for other platforms, keep the original logic
    const response = await fetch(uri);
    const blob = await response.blob();
    return new File([blob], fileName, { type });
  } catch (error) {
    console.error('[uriToFile] Error:');
    console.error('uri:', uri);
    console.error('fileName:', fileName);
    console.error('type:', type);
    console.error('error:', error);

    // when error occurs, return an empty File object
    const emptyBlob = new Blob([], { type });
    return new File([emptyBlob], fileName, { type });
  }
};
