import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppConfigResponse, useAppConfig } from '@/api/common/appConfig';
import Constants from 'expo-constants';

export enum SplashScreenState {
  IDLE = 'idle',
  INITIALIZING = 'initializing',
  INITIALIZED = 'initialized',
}

export enum AppConfigState {
  CHECKING = 'checking',
  NORMAL = 'normal',
  FORCE_UPGRADE = 'force_upgrade',
  MAINTENANCE = 'maintenance',
  ERROR = 'error',
}

const SplashScreenContext = createContext<{
  splashScreenState: SplashScreenState;
  setSplashScreenState: (v: SplashScreenState) => void;
  showTutorial: boolean | null;
  setShowTutorial: (v: boolean | null) => void;
  appConfigState: AppConfigState;
  appConfig: AppConfigResponse | null;
  refreshAppConfig: () => void;
}>({
  splashScreenState: SplashScreenState.IDLE,
  setSplashScreenState: () => {},
  showTutorial: null,
  setShowTutorial: () => {},
  appConfigState: AppConfigState.CHECKING,
  appConfig: null,
  refreshAppConfig: () => {},
});

export const SplashScreenProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [splashScreenState, setSplashScreenState] = useState<SplashScreenState>(
    SplashScreenState.IDLE,
  );
  const [showTutorial, setShowTutorial] = useState<boolean | null>(null);
  const [appConfigState, setAppConfigState] = useState<AppConfigState>(
    AppConfigState.CHECKING,
  );

  // use app config hook
  const {
    data: appConfig,
    isLoading: isConfigLoading,
    error: configError,
    refetch,
  } = useAppConfig();

  // wrap refetch to avoid Promise return type issues
  const refreshAppConfig = () => {
    refetch().catch(console.error);
  };

  // version compare function
  const compareVersions = (
    currentVersion: string,
    targetVersion: string,
  ): number => {
    const isSampleVersion = 0;
    const current = currentVersion.split('.').map(num => parseInt(num, 10));
    const target = targetVersion.split('.').map(num => parseInt(num, 10));

    for (let i = 0; i < Math.max(current.length, target.length); i++) {
      const currentPart = current[i] || 0;
      const targetPart = target[i] || 0;

      if (currentPart < targetPart) return -1;
      if (currentPart > targetPart) return 1;
    }

    return isSampleVersion; // same version
  };

  // monitor app config
  useEffect(() => {
    if (isConfigLoading) {
      setAppConfigState(AppConfigState.CHECKING);
      return;
    }

    if (configError) {
      console.error('App config error:', configError);
      setAppConfigState(AppConfigState.ERROR);
      return;
    }
    if (appConfig) {
      // get current app version
      const currentVersion = Constants.expoConfig?.version || '1.0.0';

      // check force upgrade - only check version, if current version is less than min version, force upgrade
      if (appConfig.force_upgrade?.min_version) {
        const needsUpgrade =
          compareVersions(currentVersion, appConfig.force_upgrade.min_version) <
          0;

        if (needsUpgrade) {
          setAppConfigState(AppConfigState.FORCE_UPGRADE);
          return;
        }
      }

      // check maintenance status
      if (appConfig.maintenance?.is_under_maintenance) {
        setAppConfigState(AppConfigState.MAINTENANCE);
        return;
      }

      // normal status
      setAppConfigState(AppConfigState.NORMAL);
    }
  }, [appConfig, isConfigLoading, configError]);

  return (
    <SplashScreenContext.Provider
      value={{
        splashScreenState,
        setSplashScreenState,
        showTutorial,
        setShowTutorial,
        appConfigState,
        appConfig: appConfig || null,
        refreshAppConfig,
      }}>
      {children}
    </SplashScreenContext.Provider>
  );
};

export const useSplashScreen = () => useContext(SplashScreenContext);
