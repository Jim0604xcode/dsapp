/* eslint-disable */
import { Alert, Linking, View as RNView } from 'react-native';
import { View, Text, TouchableOpacity_ } from '@/components/ui';
import React, { useEffect, useState } from 'react';
import { translate } from '@/lib';
import styles from '@/constants/cssBase';
import store from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useLoading } from '@/constants/loadingContext';
import { SETTINGS_IDS } from '@/constants/buttonId/settings/settings';
import { setStorageIsClickedLogoutButtonLastTime } from '@/lib/storage';
import { useRouter } from 'expo-router';
import { onOpenInAppBrowser } from '@/utils/webViewUtil';
import { useLanguage } from '@/lib/i18n/LanguageContext';

interface DeleteAccountData {
  id: string;
  title: string;
  onPress: () => void;
  eventId?: string;
}
const DeleteAccount: React.FC = () => {
  const router = useRouter();
  const { language } = useLanguage();
  const { disableBiometric } = useAuth();
  const { setLoading } = useLoading();
  const userOnPressLogout = () => {
    setLoading(true);
    disableBiometric();
    setStorageIsClickedLogoutButtonLastTime(true);
    // Safe to logout after 500ms
    setTimeout(() => {
      setLoading(false);
      store.getActions().auth.logout();
    }, 500);
  };
  useEffect(() => {
    setDeleteAccountData([
      {
        id: '1',
        title: translate('setting.user_setting.main.cate4ls1'),
        onPress: () => {
          Alert.alert(
            translate('setting.user_setting.deleteAccount.title'),
            translate('setting.user_setting.deleteAccount.message'),
            [
              {
                text: translate('setting.user_setting.deleteAccount.cancel'),
                style: 'cancel',
              },
              {
                text: translate('setting.user_setting.deleteAccount.confirm'),
                onPress: () => {
                  onOpenInAppBrowser(
                    'https://deepsoulai.com/delAccount',
                    false,
                  );
                },
              },
            ],
          );
        },
        eventId: SETTINGS_IDS.DELETE_ACCOUNT,
      },
      {
        id: '2',
        title: translate('setting.user_setting.main.cate4ls2'),
        onPress: () => {
          userOnPressLogout();
        },
        eventId: SETTINGS_IDS.LOGOUT,
      },
    ]);
  }, [language]);
  const [deleteAccountData, setDeleteAccountData] = useState<
    DeleteAccountData[]
  >([]);
  return (
    <>
      <View
        className="mt-[30px] rounded-[10px]"
        style={[styles.bg_s, { marginBottom: 50 }]}>
        {deleteAccountData.map((item, i) => (
          <RNView key={i}>
            <TouchableOpacity_
              eventId={item.eventId}
              onPress={item.onPress}
              className="flex-row justify-between items-center p-[15px] border-b-[1px] border-textColors-border">
              <View className="flex-row items-center">
                <View className="ms-[15px]">
                  {i === 0 && (
                    <Text
                      className="font-base_500 text-base"
                      style={styles.tx_p}>
                      {item.title}
                    </Text>
                  )}
                  {i === 1 && (
                    <Text
                      className="font-base_500 text-base"
                      style={styles.tx_error}>
                      {item.title}
                    </Text>
                  )}
                </View>
              </View>
            </TouchableOpacity_>
          </RNView>
        ))}
      </View>
    </>
  );
};

export default React.memo(DeleteAccount);
