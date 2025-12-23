/* eslint-disable */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, Switch, AppState } from 'react-native';
import { Text, TouchableOpacity_, View, colors } from '@/components/ui';
import { useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import {
  checkNotificationPermission,
  openNotificationSettings,
  requestPermissionAndRegisterToken,
} from '@/lib/pushNotification';
import { StoreModel } from '@/store';
import { Actions, useStoreActions } from 'easy-peasy';
import {
  useRegisterPushNotificationToken,
  useGetPushNotification,
} from '@/api/setting/pushNotification/pushNotificationService';
import { setStorageIsStoreCMTTokenToDB } from '@/lib/storage';
import { useLoading } from '@/constants/loadingContext';
import styles from '@/constants/cssBase';
import { useMessage } from '@/constants/messageContext';
import * as Device from 'expo-device';
import { log } from '@/analysis/analytics';
import { NOTIFICATION_IDS } from '@/constants/buttonId/settings/accountSettings/notification';
import SwitchButton from '@/components/ui/SwitchButton';

const PushNotificationSetting = () => {
  const { setLoading } = useLoading();
  const { showMessage } = useMessage();
  const { isLoading, error } = useGetPushNotification();
  const registerPushNotificationToken = useRegisterPushNotificationToken();

  const { putTokenState } = useStoreActions((actions: Actions<StoreModel>) => ({
    putTokenState: actions.pushNotiToken.putTokenState,
  }));

  const [isReceivedNoti, setIsReceivedNoti] = useState(false);
  const lastAppStateRef = useRef(AppState.currentState);

  const router = useRouter();
  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          title={translate('setting.user_setting.main.cate2ls2')}
          titleAlignment="left"
          showBackButton={true}
        />
      ),
    });
  }, [navigation, router]);

  const registerToken = useCallback(async () => {
    try {
      setLoading(true);
      const token = await requestPermissionAndRegisterToken();
      if (token) {
        putTokenState(token);
        setLoading(false);
        return true;
      }
      setLoading(false);
      return false;
    } catch (error) {
      console.error('register token error:', error);
      setLoading(false);
      return false;
    }
  }, [putTokenState, setLoading]);

  const checkPermission = useCallback(async () => {
    try {
      setLoading(true);
      const hasPermission = await checkNotificationPermission();

      if (hasPermission && !isReceivedNoti) {
        // 不在此处直接注册token，由全局Provider处理
      }

      setIsReceivedNoti(hasPermission);
      setLoading(false);
      return hasPermission;
    } catch (error) {
      console.error('check permission error:', error);
      setIsReceivedNoti(false);
      setLoading(false);
      return false;
    }
  }, [setLoading, isReceivedNoti]);

  const handleSwitchToggle = useCallback(async () => {
    if (isReceivedNoti) {
      // 如果已有权限，打开系统设置
      openNotificationSettings();
    } else {
      try {
        // 如果无权限，尝试注册
        const success = await registerToken();
        if (success) {
          await checkPermission();
        }
      } catch (error) {
        console.error('switch toggle error:', error);
        showMessage('error', translate('errors.unknownError.message'));
      }
    }
  }, [isReceivedNoti, registerToken, checkPermission, showMessage]);

  useEffect(() => {
    checkPermission();
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (
        (lastAppStateRef.current === 'background' ||
          lastAppStateRef.current === 'inactive') &&
        nextAppState === 'active'
      ) {
        checkPermission();
      }
      lastAppStateRef.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, [checkPermission]);

  useEffect(() => {
    if (error) {
      console.error('error:', error);
      showMessage('error', translate('errors.unknownError.message'));
    }
    if (isLoading) {
      setLoading(true);
    } else {
      setLoading(false);
    }
  }, [isLoading, error, setLoading, showMessage]);

  const _handleSwitchToggle = () => {
    log(NOTIFICATION_IDS.TOGGLE_APP_PROMOTION);
    handleSwitchToggle();
  };

  return (
    <View style={styles.bg_p}>
      <ScrollView className="p-[16px] mb-[40px]">
        <View
          className="flex-row items-center rounded-[10px] py-[12px]"
          style={styles.bg_s}>
          <View className="ms-[15px]">
            <Text className="font-base_500 text-base" style={styles.tx_p}>
              {translate('setting.user_setting.main.cate2ls2')}
            </Text>
          </View>

          <SwitchButton
            onToggle={_handleSwitchToggle}
            isLoading={isLoading}
            value={isReceivedNoti}
          />
        </View>
      </ScrollView>
    </View>
  );
};

export default PushNotificationSetting;
