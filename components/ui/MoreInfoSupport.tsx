import { Alert, Linking, View as RNView } from 'react-native';
import { View, Text, TouchableOpacity_ } from '@/components/ui';
import React, { useEffect, useState } from 'react';
import { ExternalPathString, useRouter } from 'expo-router';
import { translate } from '@/lib';
import styles from '@/constants/cssBase';
import { SETTINGS_IDS } from '@/constants/buttonId/settings/settings';
import { SvgImages } from '@/assets/images';
import { onOpenInAppBrowser } from '@/utils/webViewUtil';
import { useLanguageSelector } from '@/hooks/useLanguageSelector';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import * as MailComposer from 'expo-mail-composer';
type DynamicPath = ''; // Match expected paths
interface MoreInfoSupportData {
  id: string;
  title: string;
  routerIcon: React.JSX.Element;
  path: DynamicPath | ExternalPathString;
  isReady: boolean;
  isOpenBrowser: boolean;
  eventId?: string;
}
const MoreInfoSupport: React.FC = () => {
  const router = useRouter();
  const [mappingLang] = useState<{ [key: string]: string }>({
    en: 'English',
    zh_hk: '繁體中文',
    zh_hans: '简体中文',
  });

  const { showLanguageSelector } = useLanguageSelector();
  function ArrowRightIcon() {
    return (
      <SvgImages.ArrowRightIcon width={25} height={25} key="ArrowRightIcon" />
    );
  }
  const { language } = useLanguage();
  useEffect(() => {
    setMoreInfoSupportData([
      {
        id: '1',
        path: '',
        title: translate('setting.user_setting.main.cate3ls1'),
        routerIcon: ArrowRightIcon(),
        isReady: true,
        isOpenBrowser: false,
        eventId: SETTINGS_IDS.MORE_INFORMATION_AND_SUPPORT.CHANGE_LANGUAGE,
      },
      {
        id: '2',
        path: 'https://deepsoulai.com/tnc',
        title: translate('setting.user_setting.main.cate3ls2'),
        routerIcon: ArrowRightIcon(),
        isReady: true,
        isOpenBrowser: true,
        eventId: SETTINGS_IDS.MORE_INFORMATION_AND_SUPPORT.NAV_TERMS_OF_SERVICE,
      },
      {
        id: '3',
        path: 'https://deepsoulai.com/privacy',
        title: translate('setting.user_setting.main.cate3ls3'),
        routerIcon: ArrowRightIcon(),
        isReady: true,
        isOpenBrowser: true,
        eventId: SETTINGS_IDS.MORE_INFORMATION_AND_SUPPORT.NAV_PRIVACY_POLICY,
      },
      {
        id: '4',
        path: 'mailto:marketing@deepsoulai.com',
        title: translate('setting.user_setting.main.cate3ls4'),
        routerIcon: ArrowRightIcon(),
        isReady: true,
        isOpenBrowser: false,
        eventId: SETTINGS_IDS.MORE_INFORMATION_AND_SUPPORT.USER_OPINION,
      },
      {
        id: '5',
        path: 'https://deepsoulai.com',
        title: translate('setting.user_setting.main.cate3ls5'),
        routerIcon: ArrowRightIcon(),
        isReady: true,
        isOpenBrowser: true,
        eventId: SETTINGS_IDS.MORE_INFORMATION_AND_SUPPORT.OPEN_DEEPSOULWEB,
      },
    ]);
  }, [language]);
  const [moreInfoSupportData, setMoreInfoSupportData] = useState<
    MoreInfoSupportData[]
  >([]);

  const handlePress = async (item: MoreInfoSupportData) => {
    if (item.isReady) {
      if (item.isOpenBrowser) {
        onOpenInAppBrowser(item.path as string, false);
      } else {
        if (item.path.startsWith('mailto:')) {
          try {
            const isAvailable = await MailComposer.isAvailableAsync();

            const subject = encodeURIComponent(
              translate('appFeedback.subject'),
            );
            if (!isAvailable) throw new Error();
            await Linking.openURL(`${item.path}?subject=${subject}`);
            return;
          } catch {
            Alert.alert(translate('common.errorAtContactUs'));
            return;
          }
        } else if (item.path === '') {
          showLanguageSelector();
          return;
        } else {
          router.push({
            pathname: item.path as DynamicPath,
          });
        }
      }
    }
  };

  return (
    <>
      <Text
        className="mt-[30px] mb-[20px] font-bold_700 text-lg"
        style={styles.tx_p}>
        {translate('setting.user_setting.main.cate3')}
      </Text>
      <View className="rounded-[10px]" style={styles.bg_s}>
        {moreInfoSupportData.map((item, i) => (
          <RNView key={i}>
            <TouchableOpacity_
              eventId={item.eventId}
              onPress={() => void handlePress(item)}
              className="flex-row justify-between items-center p-[15px] border-b-[1px] border-textColors-border">
              <View className="flex-row items-center">
                <View className="ms-[15px]">
                  <Text className="font-base_500 text-base" style={styles.tx_p}>
                    {item.title}
                  </Text>
                </View>
              </View>

              {item.isReady ? (
                <View className="flex-row items-center">
                  {item.id === '1' && <Text>{mappingLang[`${language}`]}</Text>}
                  {item.routerIcon}
                </View>
              ) : (
                <Text className="font-base_500 text-sm" style={styles.tx_s}>
                  {translate('common.ui.notReady')}
                </Text>
              )}
            </TouchableOpacity_>
          </RNView>
        ))}
      </View>
    </>
  );
};

export default React.memo(MoreInfoSupport);
