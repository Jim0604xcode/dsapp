/* eslint-disable */
import { LayoutChangeEvent } from 'react-native';
import { View as RNView } from 'react-native';
import { View, Text, TouchableOpacity_ } from '@/components/ui';
import React, { useEffect, useRef, useState } from 'react';
import { Href, useRouter } from 'expo-router';
import { translate } from '@/lib';
import styles from '@/constants/cssBase';
import SCREENS from '@/constants/screens';
import { SETTINGS_IDS } from '@/constants/buttonId/settings/settings';
import { SvgImages } from '@/assets/images';
import { useLanguage } from '@/lib/i18n/LanguageContext';
interface LunchPostSettingData {
  id: string;
  title: string;
  routerIcon: React.JSX.Element;
  path: Href;
  params?: {
    view?: string;
    isLifeMoment?: boolean;
    isLifeTrajectory?: boolean;
  };
  eventId?: string;
}
const LunchPostSetting: React.FC = () => {
  const { language } = useLanguage();
  const viewRef = useRef<View>(null); // 创建 useRef 引用 View
  const [viewWidth, setViewWidth] = useState<number>(0); // 存储 View 的宽度

  // 使用 onLayout 获取 View 的宽度
  const handleLayout = (event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout;
    setViewWidth(width);
  };
  const router = useRouter();
  function ArrowRightIcon() {
    return (
      <SvgImages.ArrowRightIcon width={25} height={25} key="ArrowRightIcon" />
    );
  }

  useEffect(() => {
    setLunchPostSettingData([
      {
        id: SCREENS.CUSTOM_LIFE_POST_TYPE_LISTING.toString(),
        path: SCREENS.CUSTOM_LIFE_POST_TYPE_LISTING,
        title: translate('setting.user_setting.main.cate1ls1'),
        routerIcon: ArrowRightIcon(),
        eventId: SETTINGS_IDS.POST_SETTINGS.NAV_CUSTOM_LIFE_MOMENT_TYPE,
        params: {
          isLifeMoment: true,
          isLifeTrajectory: false,
        },
      },
      {
        id: SCREENS.CUSTOM_LIFE_TRACK_TYPE_LISTING.toString(),
        path: SCREENS.CUSTOM_LIFE_TRACK_TYPE_LISTING,
        title: translate('setting.user_setting.main.cate1ls3'),
        routerIcon: ArrowRightIcon(),
        eventId: SETTINGS_IDS.POST_SETTINGS.NAV_CUSTOM_LIFE_TRACK_TYPE,
        params: {
          isLifeTrajectory: true,
          isLifeMoment: false,
        },
      },
      {
        id: 'USER_PERMISSION',
        path: SCREENS.USER_PERMISSION,
        title: translate('setting.user_setting.main.cate1ls2'),
        routerIcon: ArrowRightIcon(),
        params: {
          view: 'manage',
        },
        eventId: SETTINGS_IDS.POST_SETTINGS.NAV_BROWSABLE_USERS,
      },
    ]);
  }, [language]);
  const [LunchPostSettingData, setLunchPostSettingData] =
    useState<LunchPostSettingData[]>();
  return (
    <>
      <Text
        className="mt-[30px] mb-[20px] font-bold_700 text-lg"
        style={styles.tx_p}>
        {translate('setting.user_setting.main.cate1')}
      </Text>
      <View
        className="rounded-[10px]"
        style={styles.bg_s}
        ref={viewRef}
        onLayout={handleLayout} // 在 View 布局时触发
      >
        {LunchPostSettingData &&
          LunchPostSettingData.map((item, i) => (
            <RNView key={i}>
              <TouchableOpacity_
                eventId={item.eventId}
                onPress={() => {
                  router.push({
                    pathname: item.path as string,
                    params: item.params as Record<
                      string,
                      undefined | string | number | (string | number)[]
                    >,
                  });
                }}
                className="flex-row justify-between items-center p-[15px] border-b-[1px] border-textColors-border">
                <View
                  className="flex-row items-center"
                  style={{ width: viewWidth - 15 - 15 - 25 }}>
                  <View className="ms-[15px]">
                    <Text
                      className="font-base_500 text-base"
                      style={styles.tx_p}>
                      {item.title}
                    </Text>
                  </View>
                </View>
                {item.routerIcon}
              </TouchableOpacity_>
            </RNView>
          ))}
      </View>
    </>
  );
};

export default React.memo(LunchPostSetting);
