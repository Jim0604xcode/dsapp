import { useWindowDimensions, Image } from 'react-native';
import { ScrollView, View as RNView } from 'react-native';
import { View, Text, TouchableOpacity_ } from '@/components/ui';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { router, useRouter } from 'expo-router';

import { TabView, SceneMap, Route } from 'react-native-tab-view';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import LifeMonitor from '@/components/ui/LifeMonitor';
import PersonalExploration from '@/components/ui/PersonalExploration';
import styles from '@/constants/cssBase';
import { useAuth } from '@/hooks/useAuth';
import SCREENS from '@/constants/screens';

import { Images, SvgImages } from '@/assets/images';
import { PERSONAL_INFORMATION_IDS } from '@/constants/buttonId/personalInformation';
import { useLanguage } from '@/lib/i18n/LanguageContext';

type TabRoute = Route & {
  key: string;
  title: string;
};

const ProfileSection = () => {
  const { userInfo, getAge } = useAuth();
  const age = useMemo(() => {
    return getAge();
  }, [getAge]);
  function ArrowRightIcon() {
    return (
      <SvgImages.ArrowRightIcon width={25} height={25} key="ArrowRightIcon" />
    );
  }
  const profileImage = useMemo(() => {
    return userInfo?.picture
      ? { uri: userInfo?.picture }
      : Images.DefaultAvatar;
  }, [userInfo?.picture]);

  const userName = useMemo(() => {
    return userInfo?.givenName || 'XXX';
  }, [userInfo?.givenName]);

  return (
    <RNView style={styles.bg_s} className="border-t-2 border-textColors-border">
      <TouchableOpacity_
        eventId={PERSONAL_INFORMATION_IDS.PROFILE}
        onPress={() => {
          router.navigate({
            pathname: SCREENS.UPDATE_PROFILE as string,
            params: {
              isForceEdit: 'false',
            },
          });
        }}
        className="flex-row justify-between items-center p-[15px]">
        <View className="flex-row items-center">
          {profileImage && (
            <Image
              source={profileImage}
              style={{ width: 60, height: 60, borderRadius: 30 }}
            />
          )}

          <View className="ms-[15px]" style={{ maxWidth: '70%' }}>
            <Text className="font-bold_700 text-lg" style={styles.tx_p}>
              {userName}
            </Text>
            <Text
              className="font-base_500 text-base mt-[5px]"
              style={styles.tx_s}>
              {age} {translate('common.ageUnit')}
            </Text>
          </View>
        </View>

        <ArrowRightIcon />
      </TouchableOpacity_>
    </RNView>
  );
};

interface PersonalityData {
  title: string;
  icon: React.JSX.Element;
  isReady: boolean;
  eventId: string;
}
// 第二個標籤頁：先天性格
const Personality: React.FC<{ uiType: 'wrap' | 'comingSoon' }> = ({
  uiType,
}) => {
  function FingerIcon() {
    return <SvgImages.FingerIcon width={30} height={30} key="FingerIcon" />;
  }
  function DNAIcon() {
    return <SvgImages.DNAIcon width={30} height={30} key="DNAIcon" />;
  }
  function BloodIcon() {
    return <SvgImages.BloodIcon width={30} height={30} key="BloodIcon" />;
  }
  function EnneagramIcon() {
    return (
      <SvgImages.EnneagramIcon width={30} height={30} key="EnneagramIcon" />
    );
  }
  function MBTIIcon() {
    return <SvgImages.MBTIIcon width={30} height={30} key="MBTIIcon" />;
  }
  function DragonIcon() {
    return <SvgImages.DragonIcon width={30} height={30} key="DragonIcon" />;
  }
  function StarIcon() {
    return <SvgImages.StarIcon width={30} height={30} key="StarIcon" />;
  }
  // 右邊性格標籤的按鈕數據
  const [personalityData] = useState<PersonalityData[]>([
    {
      title: translate('setting.profile.personalityTitle1'),
      icon: StarIcon(),
      isReady: false,
      eventId: PERSONAL_INFORMATION_IDS.MINI_PROGRAM.NAV_ZODIAC_SIGNS,
    },
    {
      title: translate('setting.profile.personalityTitle2'),
      icon: DragonIcon(),
      isReady: false,
      eventId: PERSONAL_INFORMATION_IDS.MINI_PROGRAM.NAV_CHINESE_ZODIAC,
    },
    {
      title: translate('setting.profile.personalityTitle3'),
      icon: MBTIIcon(),
      isReady: false,
      eventId: PERSONAL_INFORMATION_IDS.MINI_PROGRAM.NAV_MBTI,
    },
    {
      title: translate('setting.profile.personalityTitle4'),
      icon: EnneagramIcon(),
      isReady: false,
      eventId: PERSONAL_INFORMATION_IDS.MINI_PROGRAM.NAV_ENNEAGRAM,
    },
    {
      title: translate('setting.profile.personalityTitle5'),
      icon: BloodIcon(),
      isReady: false,
      eventId: PERSONAL_INFORMATION_IDS.MINI_PROGRAM.NAV_BLOOD_TYPE_PERSONALITY,
    },
    {
      title: translate('setting.profile.personalityTitle6'),
      icon: DNAIcon(),
      isReady: false,
      eventId: PERSONAL_INFORMATION_IDS.MINI_PROGRAM.NAV_DNA_ANALYSIS,
    },
    {
      title: translate('setting.profile.personalityTitle7'),
      icon: FingerIcon(),
      isReady: false,
      eventId: PERSONAL_INFORMATION_IDS.MINI_PROGRAM.NAV_GOLDEN_PROFILING,
    },
  ]);
  return (
    <>
      {uiType === 'comingSoon' && (
        <View
          className="flex-row h-[120px] rounded-[10px] justify-center items-center"
          style={styles.bg_s}>
          <Text className="font-base_500 text-sm" style={styles.tx_p}>
            {translate('common.ui.notReady')}
          </Text>
        </View>
      )}
      {uiType === 'wrap' && (
        <RNView className="p-[20px] flex-1">
          <Text className="mb-[20px] font-bold_700 text-lg" style={styles.tx_p}>
            {translate('setting.profile.caption4')}
          </Text>

          <View
            className="flex-row flex-wrap pt-[20px] rounded-[10px]"
            style={styles.bg_s}>
            {personalityData.map((item, index) => (
              <TouchableOpacity_
                key={index}
                className="w-3/12 items-center"
                eventId={item.eventId}>
                {/* <Image source={item.icon} style={{ width: 30, height: 30 }} /> */}
                {item.icon}
                <Text
                  className="mt-[5px] font-base_500 text-sm"
                  style={styles.tx_p}>
                  {item.title}
                </Text>
                {!item.isReady && (
                  <Text
                    className="mb-[20px] font-base_500 text-sm"
                    style={styles.tx_s}>
                    {translate('common.ui.notReady')}
                  </Text>
                )}
              </TouchableOpacity_>
            ))}
          </View>
        </RNView>
      )}
    </>
  );
};

export default function ProfileScreen() {
  const [headerRightNodes, setHeaderRightNodes] = useState<React.ReactNode[]>(
    [],
  );
  function SettingIcon() {
    return <SvgImages.SettingIcon width={25} height={25} key="SettingIcon" />;
  }
  const router = useRouter();
  useEffect(() => {
    setHeaderRightNodes([
      <TouchableOpacity_
        key="search"
        onPress={() => {
          router.push({
            pathname: '/(setting)/userSetting', // 动态路由
          });
        }}>
        <SettingIcon />
      </TouchableOpacity_>,
    ]);
  }, [router]);

  const layout = useWindowDimensions();
  const navigation = useNavigation();
  const [index, setIndex] = useState(0);

  const { language } = useLanguage();
  useEffect(() => {
    setRoutes([
      { key: 'planning', title: translate('setting.profile.tabbar-l') },
      { key: 'personality', title: translate('setting.profile.tabbar-r') },
    ]);
  }, [language]);
  const [routes, setRoutes] = useState<TabRoute[]>([]);

  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          showRightButtonPressAble={true}
          // onRightPress={() => {
          //   router.push({
          //     pathname: '/(setting)/userSetting', // 动态路由
          //   });
          // }}
          title={translate('setting.profile.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={false}
          rightComponents={headerRightNodes}
        />
      ),
    });
  }, [navigation, router, headerRightNodes]);

  const renderScene = SceneMap({
    planning: LifeMonitor,
    personality: Personality,
  });

  // Memoize the tab bar to prevent unnecessary re-renders
  const renderTabBar = useCallback(
    (props: {
      navigationState: {
        index: number;
        routes: TabRoute[];
      };
      jumpTo: (key: string) => void;
    }) => (
      <RNView className="bg-white flex-row w-full h-auto">
        {props.navigationState.routes.map((route: TabRoute, i: number) => (
          <TouchableOpacity_
            key={route.key}
            className={
              'flex-1 border-b-[2px] ' +
              (props.navigationState.index === i
                ? 'border-primary-500'
                : 'border-textColors-border')
            }
            onPress={() => props.jumpTo(route.key)}>
            <Text
              className={
                'text-center font-bold_700 text-base py-[12px] ' +
                (props.navigationState.index === i
                  ? 'text-primary-500'
                  : 'text-grey-500')
              }>
              {route.title}
            </Text>
          </TouchableOpacity_>
        ))}
      </RNView>
    ),
    [],
  );
  return (
    <View style={styles.bg_p}>
      <ScrollView className="pb-[30px]">
        <ProfileSection />

        <TabView
          navigationState={{ index, routes }}
          renderScene={renderScene}
          onIndexChange={setIndex}
          initialLayout={{ width: layout.width }}
          renderTabBar={renderTabBar}
        />

        {index === 0 && (
          <RNView className="px-[20px] pt-[20px] pb-[120px] flex-1">
            <LifeMonitor existSubTitle={true} />
            <PersonalExploration uiType={'comingSoon'} />
          </RNView>
        )}
        {index === 1 && <Personality uiType={'comingSoon'} />}
      </ScrollView>
    </View>
  );
}
