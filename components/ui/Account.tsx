/* eslint-disable */
import { Alert } from 'react-native';
import { View, Text, TouchableOpacity_ } from '@/components/ui';
import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { translate } from '@/lib';
import styles from '@/constants/cssBase';
import { useAuth } from '@/hooks/useAuth';
import { useLoading } from '@/constants/loadingContext';
import { SETTINGS_IDS } from '@/constants/buttonId/settings/settings';
import { SvgImages } from '@/assets/images';
import SwitchButton from './SwitchButton';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { log } from '@/analysis/analytics';
type DynamicPath =
  | '/(setting)/userSetting'
  | '/(setting)/pushNotificationSetting'; // Match expected paths
interface AccountData {
  id: string;
  title: string;
  routerIcon: React.JSX.Element;
  path: DynamicPath | '';
  isLock: boolean;
  isExistBiometricSwitch: boolean;
  isReady: boolean;
  onPress?: () => void;
  eventId?: string;
}
const Account: React.FC = () => {
  const {
    checkBiometricSupported,
    checkBiometricEnabled,
    enableBiometric,
    handleBiometricError,
    changePassword,
    disableBiometric,
    openChangePhoneNumberPage,
  } = useAuth();
  const router = useRouter();

  const [isEnabled, setIsEnabled] = useState(false);
  const [isSwitchLoading, setIsSwitchLoading] = useState(false);

  useEffect(() => {
    void checkBiometricEnabled().then(setIsEnabled);
  }, [checkBiometricEnabled]);

  const toggleSwitch = useCallback(
    async (value: boolean, eventName: string) => {
      if (isSwitchLoading) return; // prevent double click
      log(eventName);
      setIsSwitchLoading(true);
      // immediately switch UI
      setIsEnabled(value);
      try {
        const deviceIsSupport = await checkBiometricSupported();
        if (!deviceIsSupport) {
          setIsEnabled(false);
          Alert.alert(translate('errors.biometricNotSupported'));
          setIsSwitchLoading(false);
          return;
        }
        if (value) {
          // open
          const deviceIsEnabled = await checkBiometricEnabled();
          if (!deviceIsEnabled) {
            const userIsAllowDeviceEnable = await enableBiometric();
            if (!userIsAllowDeviceEnable) {
              setIsEnabled(false); // user reject
            }
          }
        } else {
          // close
          await disableBiometric();
        }
      } catch (error) {
        setIsEnabled(!value); // rollback
        handleBiometricError(error);
      } finally {
        setIsSwitchLoading(false);
      }
    },
    [
      isSwitchLoading,
      checkBiometricSupported,
      checkBiometricEnabled,
      enableBiometric,
      disableBiometric,
      handleBiometricError,
    ],
  );

  const { setLoading } = useLoading();
  function ArrowRightIcon() {
    return (
      <SvgImages.ArrowRightIcon width={25} height={25} key="ArrowRightIcon" />
    );
  }
  function LockIcon() {
    return <SvgImages.LockIcon width={25} height={25} key="LockIcon" />;
  }
  const [AccountData, setAccountData] = useState<AccountData[]>([]);
  const { language } = useLanguage();

  useEffect(() => {
    setAccountData([
      {
        id: '1',
        path: '/(setting)/pushNotificationSetting',
        title: translate('setting.user_setting.main.cate2ls1'),
        routerIcon: ArrowRightIcon(),
        isLock: false,
        isExistBiometricSwitch: true,
        isReady: true,
        eventId: SETTINGS_IDS.ACCOUNT_SETTINGS.TOGGLE_BIOMETRIC_LOGIN,
      },
      {
        id: '2',
        path: '/(setting)/pushNotificationSetting',
        title: translate('setting.user_setting.main.cate2ls2'),
        routerIcon: ArrowRightIcon(),
        isLock: false,
        isExistBiometricSwitch: false,
        isReady: true,
        eventId: SETTINGS_IDS.ACCOUNT_SETTINGS.NAV_NOTIFICATION_PAGE,
      },
      {
        id: '3',
        path: '/(setting)/pushNotificationSetting',
        title: translate('setting.user_setting.main.cate2ls3'),
        routerIcon: ArrowRightIcon(),
        onPress: () => {
          setLoading(true);
          void changePassword().finally(() => {
            setLoading(false);
          });
        },

        isLock: false,
        isExistBiometricSwitch: false,
        isReady: true,
        eventId: SETTINGS_IDS.ACCOUNT_SETTINGS.NAV_RESET_PASSWORD,
      },
      {
        id: '4',
        path: '',
        title: translate('setting.user_setting.main.cate2ls4'),
        routerIcon: ArrowRightIcon(),
        onPress: () => {
          void openChangePhoneNumberPage();
        },
        isLock: false,
        isExistBiometricSwitch: false,
        isReady: true,
        eventId: SETTINGS_IDS.ACCOUNT_SETTINGS.NAV_CHANGE_PHONE_NUMBER,
      },
    ]);
  }, [changePassword, setLoading, language]);

  return (
    <>
      <Text
        className="mt-[30px] mb-[20px] font-bold_700 text-lg"
        style={styles.tx_p}>
        {translate('setting.user_setting.main.cate2')}
      </Text>
      <View className="rounded-[10px]" style={styles.bg_s}>
        {AccountData.map((item, i) => (
          <View key={i}>
            <TouchableOpacity_
              eventId={item.eventId}
              onPress={() => {
                if (item.onPress) {
                  item.onPress();
                  return;
                }
                if (item.isReady && !item.isExistBiometricSwitch) {
                  router.push({
                    pathname: item.path,
                  });
                }
              }}
              className="flex-row justify-between items-center p-[15px] border-b-[1px] border-textColors-border">
              <View className="flex-row items-center">
                <View className="ms-[15px]">
                  <Text className="font-base_500 text-base" style={styles.tx_p}>
                    {item.title}
                  </Text>
                </View>
              </View>

              {item.isExistBiometricSwitch && (
                <SwitchButton
                  onToggle={() =>
                    void toggleSwitch(!isEnabled, item.eventId as string)
                  }
                  isLoading={isSwitchLoading}
                  value={isEnabled}
                />
              )}

              {item.isLock && !item.isExistBiometricSwitch && (
                <View className="ms-auto me-2">
                  <LockIcon />
                </View>
              )}

              {!item.isReady && (
                <Text className="font-base_500 text-sm" style={styles.tx_s}>
                  {translate('common.ui.notReady')}
                </Text>
              )}
              {item.isReady && !item.isExistBiometricSwitch && item.routerIcon}
            </TouchableOpacity_>
          </View>
        ))}
      </View>
    </>
  );
};

export default React.memo(Account);
