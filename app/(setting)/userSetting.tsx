/* eslint-disable */
import LunchPostSetting from '@/components/ui/LunchPostSetting';
import React, { useEffect } from 'react';
import { SafeAreaView, ScrollView } from 'react-native';
import { Text, View } from '@/components/ui';
import Account from '@/components/ui/Account';
import MoreInfoSupport from '@/components/ui/MoreInfoSupport';
import DeleteAccount from '@/components/ui/DeleteAccount';
import { useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import styles from '@/constants/cssBase';
import { DebugInfo } from '@/components/debug/DebugInfo';
import DeviceInfo from 'react-native-device-info';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const userSetting = () => {
  const router = useRouter();
  const navigation = useNavigation();
  const { language } = useLanguage();
  const insets = useSafeAreaInsets();

  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          // onBackPress={() => {
          //   router.replace({
          //     pathname: '/(setting)/userSetting', // 动态路由
          //   });
          // }}
          title={translate('setting.user_setting.main.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
        />
      ),
    });
  }, [navigation, router, language]);
  const VersionNumber = () => {
    return (
      <View>
        <Text className="text-sm text-color-text-secondary">
          {translate('setting.user_setting.main.versionNumber')}:{' '}
          {DeviceInfo.getVersion()}({DeviceInfo.getBuildNumber()})
        </Text>
      </View>
    );
  };
  return (
    <SafeAreaView
      style={{
        flex: 1,
        marginBottom: insets.bottom,
      }}>
      <View style={styles.bg_p}>
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingBottom: 16,
          }}>
          <LunchPostSetting />
          <Account />
          <MoreInfoSupport />
          <DeleteAccount />
          <VersionNumber />
          <DebugInfo />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default userSetting;
