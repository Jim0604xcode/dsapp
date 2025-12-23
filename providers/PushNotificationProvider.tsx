import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Actions, useStoreActions } from 'easy-peasy';
import { StoreModel } from '@/store';
import { useDeepLinkHandler } from '@/hooks/useDeepLinkHandler';
import {
  checkNotificationPermission,
  requestPermissionAndRegisterToken,
} from '@/lib/pushNotification';
import { getStorageIsStoreCMTTokenToDB } from '@/lib/storage';
import useEffectOnce from '@/hooks/useEffectOnce';

// Notification data type
interface NotificationData {
  intent?: string;
  post_id?: number;
  post_source?: string;
  shared_with_me?: boolean;
}

/**
 * global push notification permission listener component
 * function: listen to push notification permission changes and automatically register token to server
 */
export const PushNotificationProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  // save the reference of the previous permission status
  const prevPermissionRef = useRef<boolean | null>(null);
  // save the reference of the previous AppState
  const appStateRef = useRef(AppState.currentState);
  // whether is checking permission
  const [isChecking, setIsChecking] = useState(false);

  // get store actions and state
  const { putTokenState } = useStoreActions((actions: Actions<StoreModel>) => ({
    putTokenState: actions.pushNotiToken.putTokenState,
  }));

  const { handleDeepLink } = useDeepLinkHandler();

  // Process notification data and handle OPEN_POST intent
  const processNotificationData = useCallback(
    (data: NotificationData) => {
      if (data?.intent === 'OPEN_POST' && data?.post_id && data?.post_source) {
        // Create deep link URL for post navigation
        const deepLinkUrl = `deepsoul://post?action=open_post&post_id=${data.post_id}&post_source=${data.post_source}&shared_with_me=${data.shared_with_me || false}`;
        handleDeepLink(deepLinkUrl).catch(console.error);
      }
    },
    [handleDeepLink],
  );

  // Handle notification content and navigation
  const handleNotificationResponse = useCallback(
    (response: Notifications.NotificationResponse) => {
      const { data } = response.notification.request.content;
      processNotificationData(data);
    },
    [processNotificationData],
  );

  // check permission and register token if necessary
  const checkAndRegisterToken = useCallback(async () => {
    // ensure there is no multiple checks running at the same time
    if (isChecking || !Device.isDevice) return;

    try {
      setIsChecking(true);

      // get current permission status
      const hasPermission = await checkNotificationPermission();

      // in three cases, we need to register token:
      // 1. first run(prevPermissionRef.current === null) and has permission
      // 2. no permission before, now has permission(prevPermissionRef.current === false && hasPermission)
      // 3. has permission but token is not registered to server(!getStorageIsStoreCMTTokenToDB())
      if (
        (prevPermissionRef.current === null && hasPermission) ||
        (prevPermissionRef.current === false && hasPermission) ||
        (hasPermission && !getStorageIsStoreCMTTokenToDB())
      ) {
        const token = await requestPermissionAndRegisterToken();
        if (token) putTokenState(token);
      }

      // update permission status reference
      prevPermissionRef.current = hasPermission;
    } catch (error) {
      console.error('check notification permission error:', error);
    } finally {
      setIsChecking(false);
    }
  }, [isChecking, putTokenState]);

  // Set up notification listeners
  useEffect(() => {
    // Listen for notification responses (when user taps notification)
    const responseSubscription =
      Notifications.addNotificationResponseReceivedListener(
        handleNotificationResponse,
      );

    return () => {
      responseSubscription.remove();
    };
  }, [handleNotificationResponse]);

  // Check for notification that opened the app when it was closed
  const checkLastNotificationResponse = useCallback(async () => {
    try {
      const lastNotificationResponse =
        await Notifications.getLastNotificationResponseAsync();
      if (lastNotificationResponse) {
        const { data } = lastNotificationResponse.notification.request.content;
        processNotificationData(data);
      }
    } catch (error) {
      console.error('Error checking last notification response:', error);
    }
  }, [processNotificationData]);

  // check permission when app starts
  useEffectOnce(() => {
    checkAndRegisterToken().catch(console.error);
    checkLastNotificationResponse().catch(console.error);
  });

  // listen to app state changes
  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      // when app comes back from background or inactive state to active state
      if (
        (appStateRef.current === 'background' ||
          appStateRef.current === 'inactive') &&
        nextAppState === 'active'
      ) {
        checkAndRegisterToken().catch(console.error);
      }

      appStateRef.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, [checkAndRegisterToken]);

  return <>{children}</>;
};

export default PushNotificationProvider;
