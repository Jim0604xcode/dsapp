/* eslint-disable */
import React, { createContext, useContext, useEffect, useState } from 'react';
import appsFlyer from 'react-native-appsflyer';
import { useRouter } from 'expo-router';
import SCREENS from '@/constants/screens';

interface AppsFlyerContextType {
  isInitialized: boolean;
  error: string | null;
}

export const AppsFlyerContext = createContext<AppsFlyerContextType>({
  isInitialized: false,
  error: null,
});

export const useAppsFlyer = () => useContext(AppsFlyerContext);

export const AppsFlyerProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const router = useRouter();
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initializeAppsFlyer = () => {
      appsFlyer.initSdk(
        {
          devKey: process.env.EXPO_PUBLIC_DEV_KEY as string, // get dev key from AppsFlyer dashboard
          appId: process.env.EXPO_PUBLIC_APP_ID, // iOS App ID
          isDebug: process.env.EXPO_PUBLIC_APP_ENV !== 'production', // disable debug in production
          onInstallConversionDataListener: true,
          // onDeepLinkListener: true,
        },
        result => {
          setIsInitialized(true);
        },
        initError => {
          console.error('AppsFlyer initialization failed:', initError);
          setError(initError ? String(initError) : 'Unknown error');
          setIsInitialized(false);
          router.replace(SCREENS.HOME);
        },
      );
    };

    initializeAppsFlyer();

    // cleanup function
    return () => {};
  }, [router]);

  return (
    <AppsFlyerContext.Provider value={{ isInitialized, error }}>
      {children}
    </AppsFlyerContext.Provider>
  );
};
