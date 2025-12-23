import moment from 'moment';
import { TimeRange } from '../viewModels/mylifechart/types';

import 'moment/locale/zh-hk';

export const setMomentLocale = (lang: string) => {
  if (lang === 'zh_hk' || lang === 'zh-HK') {
    moment.locale('zh-hk');
  } else if (lang === 'zh_cn' || lang === 'zh-CN') {
    moment.locale('zh-cn');
  } else {
    moment.locale('en');
  }
};

export const formatter = (input: string) => {
  return moment(input).format('MMMM Do YYYY, h:mm:ss a');
};

export const dynamicFormatterWithISODDMMYYY = (input: string) => {
  const isValidDate = moment(input, moment.ISO_8601, true).isValid();
  if (isValidDate) {
    return moment(input).format('DD/MM/YYYY');
  } else {
    return input;
  }
};

export const formatterDDMMYYYY = (input: string) => {
  return moment(input).format('DD/MM/YYYY');
};

export const formatterUnix = (input: string) => {
  const format = 'dddd, MMMM Do YYYY, h:mm:ss a';
  return moment(input, format).unix();
};

// 根據時間範圍取得起始與結束日期
export const getDateRangeByType = (
  date: Date | string,
  timeRange: TimeRange,
) => {
  const current = moment(date);
  let startDate: moment.Moment, endDate: moment.Moment;

  if (timeRange === TimeRange.MONTH) {
    startDate = current.clone().startOf('month');
    endDate = current.clone().endOf('month');
  } else if (timeRange === TimeRange.YEAR) {
    startDate = current.clone().startOf('year');
    endDate = current.clone().endOf('year');
  } else {
    // default week
    startDate = current.clone().startOf('week');
    endDate = current.clone().endOf('week');
  }
  return {
    start_date: startDate.format('YYYY-MM-DD'),
    end_date: endDate.format('YYYY-MM-DD'),
  };
};
export const unixparseToISO = (input: number) => {
  return moment.unix(input).toISOString();
};

export const DDMMYYYYparseToISO = (input: string) => {
  // 解析本地化字符串
  const parsedDate = moment(input, 'DD/MM/YYYY');
  // 轉為 ISO 格式
  const formattedDate = parsedDate.format('YYYY-MM-DD HH:mm:ss');

  return formattedDate;
};

// 將本地化字符串轉回 ISO 格式的函數
export const parseToISO = (input: string) => {
  // 解析本地化字符串
  const parsedDate = moment(input, 'MMMM Do YYYY, h:mm:ss a');
  // 轉為 ISO 格式
  const formattedDate = parsedDate.format('YYYY-MM-DD HH:mm:ss');

  return formattedDate;
};

export const checkisLessThan15mins = (input: string) => {
  // Define the timestamp
  const timestamp = moment(input);

  // Get current time
  const now = moment();

  // Calculate difference in minutes
  const minutesAgo = now.diff(timestamp, 'minutes');

  // Check if less than 15 minutes
  const isLessThan15Minutes = minutesAgo < 15;

  return { isLessThan15Minutes, minutesAgo };
};

export function isSameDateOrBefore(dateString: string) {
  // Parse DD/MM/YYYY format date
  const inputDate = moment(dateString, 'DD/MM/YYYY');

  // Get current date (ignoring time)
  const today = moment().startOf('day');

  // Compare dates
  return inputDate.isSameOrBefore(today);
}
