/* eslint-disable */
import React, { useEffect, useState } from 'react';
import { StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Text, View } from '@/components/ui';
import { colors } from '@/components/ui';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { Href, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import HighLightTitle from '@/components/ui/HighLightTitle';
import styles from '@/constants/cssBase';
import { LIFE_SUMMARY_IDS } from '@/constants/buttonId/lifePlanning/lifeSummary';
import { log } from '@/analysis/analytics';
import { useLanguage } from '@/lib/i18n/LanguageContext';
type DynamicPath =
  | '/(personalLifeOverviewChart)/describeYourselfTenSentences'
  | '/(personalLifeOverviewChart)/valueOfLife'
  | '/(personalLifeOverviewChart)/lifeInsights'
  | '/(personalLifeOverviewChart)/epitaph'
  | '/(personalLifeOverviewChart)/favoriteHeadshot';

interface RouteType {
  r: DynamicPath;
  n: string;
  eventId: string;
}

const PersonalLifeOverviewChart = () => {
  const router = useRouter();
  const { language } = useLanguage();
  useEffect(() => {
    setRouteList([
      {
        r: '/(personalLifeOverviewChart)/describeYourselfTenSentences',
        n: translate('personalLifeOverviewChart.main.cate1'),
        eventId: LIFE_SUMMARY_IDS.NAV_LIST_DESCRIBING_SELF,
      },
      {
        r: '/(personalLifeOverviewChart)/valueOfLife',
        n: translate('personalLifeOverviewChart.main.cate2'),
        eventId: LIFE_SUMMARY_IDS.NAV_LIST_LIFE_VALUE,
      },
      {
        r: '/(personalLifeOverviewChart)/lifeInsights',
        n: translate('personalLifeOverviewChart.main.cate3'),
        eventId: LIFE_SUMMARY_IDS.NAV_LIST_LIFE_INSIGHTS,
      },
      {
        r: '/(personalLifeOverviewChart)/epitaph',
        n: translate('personalLifeOverviewChart.main.cate4'),
        eventId: LIFE_SUMMARY_IDS.NAV_LIST_MY_EPITAPH,
      },
      {
        r: '/(personalLifeOverviewChart)/favoriteHeadshot',
        n: translate('personalLifeOverviewChart.main.cate5'),
        eventId: LIFE_SUMMARY_IDS.NAV_LIST_MY_FAVORITE_HEADSHOT,
      },
    ]);
  }, [language]);
  const [routeList, setRouteList] = useState<RouteType[]>([]);
  const navigation = useNavigation();

  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          showRightButtonPressAble={false}
          // onBackPress={() => {
          //   router.replace({
          //     pathname: '/(tabs)/profile',
          //   });
          // }}
          title={translate('personalLifeOverviewChart.main.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
        />
      ),
    });
  }, [navigation, router]);

  return (
    <View style={styles.bg_p}>
      <ScrollView className="p-[16px]">
        <View className="mb-[12px]">
          <HighLightTitle
            caption={translate('personalLifeOverviewChart.main.caption')}
          />
        </View>

        {routeList.map((obj: RouteType, id: number) => (
          <View
            key={id}
            style={[
              styles.bg_s,
              {
                // borderRadius: 8,
                borderTopLeftRadius: id === 0 ? 8 : 0,
                borderTopRightRadius: id === 0 ? 8 : 0,
                borderBottomLeftRadius: id === routeList.length - 1 ? 8 : 0,
                borderBottomRightRadius: id === routeList.length - 1 ? 8 : 0,
              },
            ]}>
            <TouchableOpacity
              onPress={() => {
                log(obj.eventId);
                router.push({
                  pathname: obj.r,
                });
                // setSelectedPath(obj.r);
                // handleOpenBottomSheetChooseAuthgearLogin();
              }}>
              <View
                className="flex-row items-center justify-between border-b-[1px] border-textColors-border py-[12px] px-[16px]"
                style={{
                  borderBottomWidth: id === routeList.length - 1 ? 0 : 1,
                }}>
                <View className="w-10/12">
                  <Text className="font-base_500 text-base" style={styles.tx_p}>
                    {obj.n}
                  </Text>
                </View>
                <View className="ms-auto">
                  <Ionicons
                    name="chevron-forward"
                    className="mt-[4px]"
                    size={20}
                    color="#B8B1AF"
                  />
                </View>
              </View>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

export default PersonalLifeOverviewChart;
