/* eslint-disable */
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { Alert, Platform, Linking } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import { translate } from '@/lib';
import store from '@/store';
import { client, queryClient } from '@/api/common';
import { setStorageIsStoreCMTTokenToDB } from '@/lib/storage';
import type { ResData } from '@/api/setting/pushNotification/pushNotificationTypes';

export const getUniqueId = async () => {
  const uniqueId = await DeviceInfo.getUniqueId();

  return uniqueId;
};

// 检查通知权限状态
export const checkNotificationPermission = async (): Promise<boolean> => {
  try {
    const { status } = await Notifications.getPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    console.error('Error checking notification permission:', error);
    return false;
  }
};

// 引导用户去系统设置启用或禁用通知
export const openNotificationSettings = async (
  onSettingsClosed?: () => void,
): Promise<void> => {
  Alert.alert(
    translate(
      'setting.user_setting.pushNotification.updatePushNotificationMessage',
    ),
    '',
    [
      {
        text: translate('setting.user_setting.pushNotification.cancel'),
        style: 'cancel',
      },
      {
        text: translate('setting.user_setting.pushNotification.setting'),
        onPress: async () => {
          // 打开系统设置页面
          await Linking.openSettings();

          // 如果提供了回调，延迟执行
          if (onSettingsClosed) {
            // 延迟执行，给用户时间返回应用
            setTimeout(onSettingsClosed, 1000);
          }
        },
      },
    ],
  );
};

// 設定通知處理程序
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

//   async function sendPushNotification(expoPushToken: string) {
//     const message = {
//       to: expoPushToken,
//       sound: 'default',
//       title: 'Original Title',
//       body: 'And here is the body!',
//       data: { someData: 'goes here' },
//     };

//     await fetch('https://exp.host/--/api/v2/push/send', {
//       method: 'POST',
//       headers: {
//         Accept: 'application/json',
//         'Accept-encoding': 'gzip, deflate',
//         'Content-Type': 'application/json',
//       },
//       body: JSON.stringify(message),
//     });
//   }

function handleRegistrationError(errorMessage: string) {
  // Alert.alert('錯誤', errorMessage); // 使用 Alert 顯示錯誤
  throw new Error(errorMessage);
}

export const registerForPushNotificationsAsync = async () => {
  // 設定 Android 通知頻道
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  // 檢查是否為真實設備
  if (!Device.isDevice) {
    handleRegistrationError('必須使用真實設備來接收推播通知');
    return;
  }

  // 檢查通知權限
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  // 如果權限尚未授予，請求權限
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  // 如果權限被拒絕，提示用戶前往設定啟用
  if (finalStatus !== 'granted') {
    Alert.alert(
      translate('setting.user_setting.pushNotification.title'),
      translate('setting.user_setting.pushNotification.message'),
      [
        {
          text: translate('setting.user_setting.pushNotification.cancel'),
          style: 'cancel',
        },
        {
          text: translate('setting.user_setting.pushNotification.setting'),
          onPress: async () => {
            // 打開系統設定頁面
            await Linking.openSettings();
          },
        },
      ],
    );
    return; // 權限未授予，直接返回
  }

  // 取得 Project ID
  const projectId =
    Constants?.expoConfig?.extra?.eas?.projectId ??
    Constants?.easConfig?.projectId;
  if (!projectId) {
    handleRegistrationError('無法找到 Project ID');
    return;
  }

  // 取得 Expo Push Token
  try {
    const pushTokenString = (
      await Notifications.getExpoPushTokenAsync({
        projectId,
      })
    ).data;

    // TODO 在這裡可以將 token 發送到伺服器或進行其他處理

    return pushTokenString;
  } catch (e: unknown) {
    handleRegistrationError(`${e}`);
  }
};

// register token to server and update react query cache
export const registerTokenToServer = async (
  token: string,
): Promise<{ token: string; deviceUUID: string }> => {
  const deviceUUID = await getUniqueId();

  await client.post<{ id: number }>(
    `/setting/register_push_notification_token`,
    {
      token,
      device_uuid: deviceUUID,
    },
    {
      headers: {
        'Content-Type': 'application/json',
      },
    },
  );

  const oldData =
    queryClient.getQueryData<ResData>(['pushNotification']) || ({} as ResData);
  const newData: ResData = { ...oldData, token, device_uuid: deviceUUID };
  queryClient.setQueryData(['pushNotification'], newData);
  queryClient.invalidateQueries({ queryKey: ['pushNotification'] });

  store.getActions().pushNotiToken.putTokenState(token);
  setStorageIsStoreCMTTokenToDB(true);

  return { token, deviceUUID };
};

// request permission and register token
export const requestPermissionAndRegisterToken = async (): Promise<
  string | null
> => {
  try {
    const token = await registerForPushNotificationsAsync();
    if (!token) return null;

    await registerTokenToServer(token);
    return token;
  } catch (error) {
    console.error('requestPermissionAndRegisterToken error:', error);
    return null;
  }
};
