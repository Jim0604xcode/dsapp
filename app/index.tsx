/* eslint-disable */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Actions, useStoreActions } from 'easy-peasy';
import { StoreModel } from '@/store';
import { SplashScreen, useRouter } from 'expo-router';
import { useAuth } from '../hooks/useAuth';

import SCREENS from '@/constants/screens';
import Splash from '@/components/Splash/Splash';
import { useInitializeAppData } from '@/services/initializationService';
import {
  getStorageIsFirstOpenApp,
  getStorageLanguage,
  getStorageViewedTutorial,
  setStorageIsFirstOpenApp,
  setStorageViewedTutorial,
} from '@/lib/storage';
import RNRestart from 'react-native-restart';

import { useMessage } from '@/constants/messageContext';
import { AUTH_CONFIG } from '@/utils/auth';

import { translate } from '@/lib';
import {
  useSplashScreen,
  SplashScreenState,
  AppConfigState,
} from '@/providers/SplashScreenProvider';
import { Alert, Linking, Platform } from 'react-native';

void SplashScreen.preventAutoHideAsync();

export default function App() {
  const { initialize } = useInitializeAppData();

  const {
    showTutorial,
    setShowTutorial,
    splashScreenState,
    setSplashScreenState,
    appConfigState,
    appConfig,
  } = useSplashScreen();
  const isFirstOpenApp = getStorageIsFirstOpenApp();
  const language = getStorageLanguage();
  const { showMessage } = useMessage();

  const router = useRouter();
  const {
    isLoading: isAuthLogin,
    initialize: initAuthgear,
    login,
    isUserNotFullyRegistered,
    isSuccessLogin,
  } = useAuth();
  const [isInitializingData, setIsInitializingData] = React.useState(false);

  const hideNativeSplash = () => {
    SplashScreen.hideAsync().catch(console.error);
  };

  const debug = () => {
    // Initialize app data after successful login
    initialize()
      .then(() => {
        setIsInitializingData(false);

        router.replace(SCREENS.HOME);
      })
      .catch(error => {
        console.error('Failed to initialize app data:', error);
        setIsInitializingData(false);

        // Navigate anyway to not block the user
        router.replace(SCREENS.HOME);
      });
  };
  const initAuthgear_ = useCallback(async (): Promise<void> => {
    try {
      await initAuthgear(AUTH_CONFIG);
      setSplashScreenState(SplashScreenState.INITIALIZED);
    } catch (error) {
      console.error('Auth initialization failed on first attempt:', error);

      // 尝试第二次初始化
      try {
        await initAuthgear(AUTH_CONFIG);
        setSplashScreenState(SplashScreenState.INITIALIZED);
      } catch (secondError) {
        console.error(
          'Auth initialization failed on second attempt:',
          secondError,
        );
        setSplashScreenState(SplashScreenState.IDLE);

        // 显示错误提示并提供重新加载选项
        Alert.alert(
          translate('errors.serverError.title'),
          translate('errors.authgear_init_error'),
          [
            {
              text: translate('errors.alert.retry'),
              onPress: () => {
                // 重新加载应用
                setSplashScreenState(SplashScreenState.IDLE);
                initAuthgear_();
              },
            },
            {
              text: translate('errors.alert.cancel'),
              style: 'cancel',
            },
          ],
        );
      }
    }
  }, [initAuthgear, setSplashScreenState]);

  const _login = useCallback(async (): Promise<void> => {
    login().then(() => {
      // setIsInitializingData(true);
      // Initialize app data after successful login
      // initialize()
      //   .then(() => {
      //     setIsInitializingData(false);
      //     handleNavigation();
      //   })
      //   .catch(error => {
      //     console.error('Failed to initialize app data:', error);
      //     Alert.alert(translate('errors.serverError.title'));
      //     setIsInitializingData(false);
      //   });
    });
  }, [initialize, isUserNotFullyRegistered, router, showMessage]);

  useEffect(() => {
    // 1. check if the app is idle
    if (splashScreenState !== SplashScreenState.IDLE) {
      return;
    }

    // 2. check if the tutorial has been viewed
    const viewed = getStorageViewedTutorial();
    if (!viewed) {
      setShowTutorial(true);
      hideNativeSplash();
      return;
    }

    setShowTutorial(false);
    // 3. check if the app config is checking or error
    if (
      appConfigState === AppConfigState.CHECKING ||
      appConfigState === AppConfigState.ERROR
    ) {
      hideNativeSplash();
      return;
    }

    // 4. check if the app config is force upgrade or maintenance
    if (
      appConfigState === AppConfigState.FORCE_UPGRADE ||
      appConfigState === AppConfigState.MAINTENANCE
    ) {
      hideNativeSplash();
      return;
    }

    // 5. check if the app config is normal
    if (appConfigState === AppConfigState.NORMAL) {
      hideNativeSplash();
      setSplashScreenState(SplashScreenState.INITIALIZING);
      initAuthgear_().then(() => {
        if (isFirstOpenApp === true) {
          setTimeout(() => {
            _login().catch(console.error);
          }, 2000);
        } else {
          setStorageIsFirstOpenApp(false);
        }
      });
    } else {
    }
  }, [splashScreenState, appConfigState]);

  // Handle force upgrade status
  useEffect(() => {
    if (appConfigState === AppConfigState.FORCE_UPGRADE && appConfig) {
      const upgradeMessage =
        language === 'en'
          ? appConfig.force_upgrade.upgrade_message?.en
          : language === 'zh_hk'
            ? appConfig.force_upgrade.upgrade_message?.zh_hk
            : appConfig.force_upgrade.upgrade_message?.zh_hans;

      const storeUrl =
        Platform.OS === 'ios'
          ? appConfig.app_store_links?.ios?.store_url
          : appConfig.app_store_links?.android?.store_url;

      const iOSOpenUrlCallback = () => {
        Linking.openURL(storeUrl);
        RNRestart.restart();
      };

      const AndroidOpenUrlCallback = () => {
        // For fix android cannot redirect to store after restart
        const SAFE_RESTART_TIMER = 1000;
        Linking.openURL(storeUrl).then(() => {
          setTimeout(() => {
            RNRestart.restart();
          }, SAFE_RESTART_TIMER);
        });
      };

      const openUrlCallback =
        Platform.OS === 'ios' ? iOSOpenUrlCallback : AndroidOpenUrlCallback;

      Alert.alert(
        translate('errors.force_upgrade.title'),
        upgradeMessage,
        [
          {
            text: translate('errors.force_upgrade.button'),
            onPress: () => {
              if (storeUrl) {
                openUrlCallback();
              }
            },
          },
        ],
        { cancelable: false }, // not cancelable
      );
    }
  }, [appConfigState, appConfig]);

  // Handle maintenance status
  useEffect(() => {
    if (appConfigState === AppConfigState.MAINTENANCE && appConfig) {
      const maintenanceMessage =
        language === 'en'
          ? appConfig.maintenance.maintenance_message?.en
          : language === 'zh_hk'
            ? appConfig.maintenance.maintenance_message?.zh_hk
            : appConfig.maintenance.maintenance_message?.zh_hans;

      Alert.alert(
        translate('errors.maintenance.title'),
        maintenanceMessage,
        [
          {
            text: translate('errors.alert.ok'),
            onPress: () => {
              RNRestart.restart();
            },
          },
        ],
        { cancelable: false }, // not cancelable
      );
    }
  }, [appConfigState, appConfig]);

  // Navigation after successful login
  useEffect(() => {
    if (isSuccessLogin) {
      setIsInitializingData(true);
      // Initialize app data after successful login
      initialize()
        .then(() => {
          setIsInitializingData(false);
          handleNavigation();
        })
        .catch(error => {
          console.error('Failed to initialize app data:', error);
          showMessage('error', translate('errors.serverError.title'));
          setIsInitializingData(false);
        });
    }
  }, [isSuccessLogin, router, isUserNotFullyRegistered]);

  const setIsHomeNavigated = useStoreActions(
    (actions: Actions<StoreModel>) => actions.auth.setIsHomeNavigated,
  );

  const handleNavigation = useCallback(() => {
    if (!isUserNotFullyRegistered) {
      // 使用查询字符串格式传递参数
      router.push(`${SCREENS.UPDATE_PROFILE}?isForceEdit=true`);
    } else {
      router.replace(SCREENS.HOME);
      setIsHomeNavigated(true);
    }
  }, [isUserNotFullyRegistered, router, setIsHomeNavigated]);

  // Handle the "Start to Use" button press
  const onPressStartToUse = useCallback(() => {
    _login().catch(console.error);
  }, [login]);

  const isLoading = useMemo(
    () =>
      isAuthLogin ||
      isInitializingData ||
      splashScreenState !== SplashScreenState.INITIALIZED,
    [isAuthLogin, isInitializingData, splashScreenState],
  );

  if (showTutorial === null) return null; // Or a loading spinner if you prefer

  if (showTutorial) {
    // Lazy import to avoid circular dependency
    const Tutorial = require('./tutorial').default;
    return (
      <Tutorial
        onFinishTutorial={() => {
          setStorageViewedTutorial(true);
          setShowTutorial(false);
          // Add auth initialization after tutorial
          setSplashScreenState(SplashScreenState.INITIALIZING);
          initAuthgear_();
        }}
      />
    );
  }

  return (
    <>
      <Splash
        isLoading={isLoading}
        login={login}
        onPressStartToUse={onPressStartToUse}
      />
    </>
  );
}
