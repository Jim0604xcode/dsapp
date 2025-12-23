import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useGetHomepageData } from '../../api/home/homePageServices';
import { useApiErrorHandler } from '@/hooks/useErrorAlert';
import { router, useFocusEffect } from 'expo-router';
import SCREENS from '@/constants/screens';
import { TimeRange } from '../mylifechart/types';
import { getDateRangeByType } from '@/utils/moment';
import { SectionPostType } from '../createpost/type';
import { useAuth } from '@/hooks/useAuth';
import {
  getStorageHasShownBiometricPopup,
  getStorageIsClickedLogoutButtonLastTime,
  getStorageIsShownNativePushNotificationPermissionPopup,
  setStorageHasShownBiometricPopup,
  setStorageIsClickedLogoutButtonLastTime,
  setStorageIsShownNativePushNotificationPermissionPopup,
} from '@/lib/storage';
import { Alert } from 'react-native';
import { translate } from '@/lib/i18n';
import useEffectOnce from '@/hooks/useEffectOnce';
import { requestPermissionAndRegisterToken } from '@/lib/pushNotification';

export function useHomeViewModel() {
  const handleError = useApiErrorHandler();
  const isBiometricPopupShownTriggerBefore = useRef(false);
  const { enableBiometric, checkBiometricEnabled, checkBiometricSupported } =
    useAuth();
  const { isAuthenticated } = useAuth();

  const showBiometricPopup = useCallback(() => {
    Alert.alert(
      translate('biometric.firstTimeEnableTitle'),
      translate('biometric.firstTimeEnableDesc'),
      [
        {
          text: translate('biometric.firstTimeEnableEnable'),
          onPress: () => {
            void enableBiometric();
          },
        },
        {
          text: translate('biometric.firstTimeEnableCancel'),
          style: 'cancel',
        },
      ],
    );
  }, [enableBiometric]);

  const isBiometricSupportedAndEnabled = useCallback(async () => {
    const isSupported = await checkBiometricSupported();
    const isEnabled = await checkBiometricEnabled();
    if (!isSupported) return false;
    if (isEnabled) return false;
    return true;
  }, [checkBiometricSupported, checkBiometricEnabled]);

  const isClickedLogoutButton = useCallback(async () => {
    // case 2: user clicked logout button, then requried to show biometric popup
    const isClickedLogoutButton = getStorageIsClickedLogoutButtonLastTime();
    if (!isClickedLogoutButton) return false;
    setStorageIsClickedLogoutButtonLastTime(false);
    const canShow = await isBiometricSupportedAndEnabled();
    return canShow;
  }, [isBiometricSupportedAndEnabled]);

  const isNeedShowBiometricPopupCase1 = useCallback(async () => {
    // case 1: first time open app
    const hasShown = getStorageHasShownBiometricPopup();
    if (hasShown) return false;

    setStorageHasShownBiometricPopup(true);

    const canShow = await isBiometricSupportedAndEnabled();

    return canShow;
  }, [isBiometricSupportedAndEnabled]);

  const tryShowBiometricPopup = useCallback(async () => {
    try {
      if (!isAuthenticated && !isBiometricPopupShownTriggerBefore.current)
        return;
      isBiometricPopupShownTriggerBefore.current = true;
      const isNeedShowBioPopupCase1 = await isNeedShowBiometricPopupCase1();
      const isNeedShowBioPopupCase2 = await isClickedLogoutButton();
      if (!isNeedShowBioPopupCase1 && !isNeedShowBioPopupCase2) return;
      showBiometricPopup();
    } catch (error) {
      console.error('Error in tryShowBiometricPopup:', error);
    }
  }, [
    isAuthenticated,
    isNeedShowBiometricPopupCase1,
    isClickedLogoutButton,
    showBiometricPopup,
  ]);

  const tryShowNativePushNotificationPermissionPopup = useCallback(() => {
    try {
      if (!isAuthenticated) return;
      const isNeedShow =
        getStorageIsShownNativePushNotificationPermissionPopup();
      if (!isNeedShow) return;
      requestPermissionAndRegisterToken().catch(error => {
        console.error('Error in requestPermissionAndRegisterToken:', error);
      });
      setStorageIsShownNativePushNotificationPermissionPopup(false);
    } catch (error) {
      console.error(
        'Error in tryShowNativePushNotificationPermissionPopup:',
        error,
      );
    }
  }, [isAuthenticated]);

  useFocusEffect(
    useCallback(() => {
      void tryShowBiometricPopup();
    }, [tryShowBiometricPopup]),
  );

  useEffect(() => {
    if (isAuthenticated) {
      // Detect if the user is no authenticated, which means the user was clicked logged out.

      const resetInitialState = () => {
        isBiometricPopupShownTriggerBefore.current = false;
      };
      resetInitialState();
    }
  }, [isAuthenticated]);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        await tryShowBiometricPopup();
        tryShowNativePushNotificationPermissionPopup();
      })().catch(error => {
        console.error('Error in showPopup:', error);
      });
    }, [tryShowBiometricPopup, tryShowNativePushNotificationPermissionPopup]),
  );

  const getDateRange = useCallback(() => {
    return getDateRangeByType(new Date(), TimeRange.MONTH);
  }, []);

  const { data, isLoading, error, refetch } = useGetHomepageData({
    variables: getDateRange(),
    enabled: false,
  });

  useEffectOnce(() => {
    refetchHomepageData();
  });

  const refetchHomepageData = useCallback(() => {
    void refetch();
  }, [refetch]);

  useEffect(() => {
    if (error) {
      handleError(error);
    }
  }, [error, handleError]);

  useEffect(() => {
    if (data) {
      console.log('data', data);
    }
  }, [data]);

  const lifeFeedbackData = useMemo(() => {
    if (!data || error) return null;
    return data?.myLifeFeedback;
  }, [data, error]);

  const myLifeMomentsData = useMemo(() => {
    if (!data || error) return [];
    return data?.mylifemome;
  }, [data, error]);

  const msgToMeData = useMemo(() => {
    if (!data || error) return [];
    return data?.msgToMe;
  }, [data, error]);

  const sharedLifeExperiencesData = useMemo(() => {
    if (!data || error) return [];
    return data?.sharedLifeExperiences;
  }, [data, error]);

  const navigateToLifeMomentTabs = useCallback(() => {
    router.navigate(SCREENS.LIFE_FLOW);
  }, []);

  const openPostCardListingPage = useCallback(
    (sectionPostType: SectionPostType) => {
      router.push({
        pathname: SCREENS.POST_CARD_LISTING_PAGE,
        params: { sectionPostType: encodeURIComponent(sectionPostType) },
      });
    },
    [],
  );

  return {
    myLifeMomentsData,
    msgToMeData,
    sharedLifeExperiencesData,
    lifeFeedbackData,
    isLoading,
    error,
    navigateToLifeMomentTabs,
    openPostCardListingPage,
    refetchHomepageData,
  };
}
