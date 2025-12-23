import {
  getAnalytics,
  logEvent,
  setAnalyticsCollectionEnabled,
} from '@react-native-firebase/analytics';

type EventInfo = {
  btn_id?: string;
  date?: string;
  time?: string;
};

export const errorToFirebase = async (errorMsg: string, info?: EventInfo) => {
  const analytics = getAnalytics();
  return await logEvent(analytics, 'error', { info, details: errorMsg });
};

export const logToFirebase = async (event_name: string, info?: EventInfo) => {
  const analytics = getAnalytics();
  return await logEvent(analytics, event_name, info);
};

export const enableAnalytics = async (value: boolean) => {
  const analytics = getAnalytics();
  await setAnalyticsCollectionEnabled(analytics, value);
};
