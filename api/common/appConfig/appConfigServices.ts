import { createQuery } from 'react-query-kit';

import { AppConfigResponse } from './appConfigTypes';

export const APP_CONFIG_QUERY_KEY = 'app-config';

const getAppConfigUrl = () => {
  return process.env.EXPO_PUBLIC_APP_CONFIG_API as string;
};

export const useAppConfig = createQuery<AppConfigResponse, void, Error>({
  queryKey: [APP_CONFIG_QUERY_KEY],
  fetcher: async () => {
    const configUrl = getAppConfigUrl();

    try {
      const response = await fetch(configUrl, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'Cache-Control': 'no-cache',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const config: AppConfigResponse =
        (await response.json()) as AppConfigResponse;
      return config;
    } catch (error) {
      console.error('Failed to fetch app config:', error);
      throw error;
    }
  },
  // cache strategy: 5 minutes, allow background update
  staleTime: 5 * 60 * 1000, // 5 minutes
  gcTime: 30 * 60 * 1000, // 30 minutes
});
