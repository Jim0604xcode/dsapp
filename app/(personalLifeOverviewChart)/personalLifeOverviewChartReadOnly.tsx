/* eslint-disable */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { SvgImages } from '@/assets/images'; // Import your SVG images
import {
  StyleSheet,
  ScrollView,
  Platform,
  TouchableOpacity,
  Image,
  FlatList,
  Alert,
} from 'react-native';
import { Text, View } from '@/components/ui';
import { colors } from '@/components/ui';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import HighLightTitle from '@/components/ui/HighLightTitle';
import styles from '@/constants/cssBase';
import { useLanguage } from '@/lib/i18n/LanguageContext';
type DynamicPath =
  | '/(personalLifeOverviewChart)/describeYourselfTenSentencesReadOnly'
  | '/(personalLifeOverviewChart)/valueOfLifeReadOnly'
  | '/(personalLifeOverviewChart)/lifeInsightsReadOnly'
  | '/(personalLifeOverviewChart)/epitaphReadOnly'
  | '/(personalLifeOverviewChart)/favoriteHeadshotReadOnly';
interface RouteType {
  r: DynamicPath;
  n: string;
}

const PersonalLifeOverviewChartReadOnly = () => {
  const [routeList, setRouteList] = useState<RouteType[]>([]);
  const { language } = useLanguage();
  useEffect(() => {
    setRouteList([
      {
        r: '/(personalLifeOverviewChart)/describeYourselfTenSentencesReadOnly',
        n: translate('personalLifeOverviewChart.main.cate1'),
      },
      {
        r: '/(personalLifeOverviewChart)/valueOfLifeReadOnly',
        n: translate('personalLifeOverviewChart.main.cate2'),
      },
      {
        r: '/(personalLifeOverviewChart)/lifeInsightsReadOnly',
        n: translate('personalLifeOverviewChart.main.cate3'),
      },
      {
        r: '/(personalLifeOverviewChart)/epitaphReadOnly',
        n: translate('personalLifeOverviewChart.main.cate4'),
      },
      {
        r: '/(personalLifeOverviewChart)/favoriteHeadshotReadOnly',
        n: translate('personalLifeOverviewChart.main.cate5'),
      },
    ]);
  }, [language]);
  const deadUserName = useStoreState(
    (state: StoreModel) => state.deadUser.deadUserName,
  );
  const router = useRouter();
  const navigation = useNavigation();

  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          showRightButtonPressAble={false}
          title={translate('personalLifeOverviewChart.main.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
        />
      ),
    });
  }, [navigation, router, deadUserName]);
  return (
    <View style={styles.bg_p}>
      <ScrollView className="p-[16px]">
        <View className="mb-[12px]">
          <HighLightTitle
            caption={translate('personalLifeOverviewChart.main.caption')}
          />
        </View>

        {routeList.map((obj: RouteType, id: number) => (
          <View key={id} className="rounded-[8px]" style={styles.bg_s}>
            <TouchableOpacity
              onPress={() => {
                router.push({
                  pathname: obj.r,
                });
                // setSelectedPath(obj.r);
                // handleOpenBottomSheetChooseAuthgearLogin();
              }}>
              <View className="flex-row items-center justify-between border-b-2 border-textColors-border py-[12px] px-[16px]">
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

export default PersonalLifeOverviewChartReadOnly;
