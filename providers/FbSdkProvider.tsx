import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import * as Device from 'expo-device';
import { request, PERMISSIONS } from 'react-native-permissions';
// import { PermissionStatus } from 'expo-modules-core';
import { enableAnalytics } from '@/lib/firebase';
export const FbSdkProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const requestPermissionTransparency = async () => {
    await request(PERMISSIONS.IOS.APP_TRACKING_TRANSPARENCY);
    await enableAnalytics(true);
  };

  useEffect(() => {
    const checkIsRealDevice = async () => {
      try {
        if (Device.isDevice) {
          await initFacebookSDK();
        }
        await requestPermissionTransparency();
      } catch (error) {
        console.error(
          'Check for device failure, assuming it is a simulator:',
          error,
        );
      }
    };

    void checkIsRealDevice();
  }, []);

  const initFacebookSDK = async () => {
    try {
      const { Settings } = await import('react-native-fbsdk-next');

      if (!Settings) {
        console.error('The FBSdk module did not load correctly:', {
          Settings,
        });
        return;
      }

      // 初始化 SDK
      Settings.initializeSDK();

      if (Platform.OS === 'ios') {
        if (parseFloat(Platform.Version) >= 14.5) {
          // iOS 14.5 及以上：檢查並請求 ATT 權限
          // const status = await check(PERMISSIONS.IOS.APP_TRACKING_TRANSPARENCY);
          // Alert.alert(status)
          // // iOS 專屬邏輯：請求 ATT 權限
          // if (status === (PermissionStatus.UNDETERMINED as PermissionStatus)) {
          //   const result = await request(
          //     PERMISSIONS.IOS.APP_TRACKING_TRANSPARENCY,
          //   );
          //   if (result === PermissionStatus.GRANTED) {
          await Settings.setAdvertiserTrackingEnabled(true);
          // await enableAnalytics(true);
          // }
        } else {
          // iOS 14.5 以下：直接啟用廣告追蹤
          await Settings.setAdvertiserTrackingEnabled(true);
          // Alert.alert(String(s))
          // await enableAnalytics(true);
        }
      } else if (Platform.OS === 'android') {
        // Android 專屬邏輯：請求權限
        // const permission = PERMISSIONS.ANDROID.READ_PHONE_STATE;
        // const status = await check(permission);
        // if (status === (PermissionStatus.UNDETERMINED as PermissionStatus)) {
        // const result = await request(permission);
        // if (result === PermissionStatus.GRANTED) {
        await Settings.setAdvertiserTrackingEnabled(true);
        // Alert.alert(String(s))
        // }
        // }
      }
    } catch (error) {
      console.error(
        'Facebook SDK Initialization failed:',
        JSON.stringify(error, null, 2),
      );
    }
  };

  return <>{children}</>;
};

export default FbSdkProvider;
