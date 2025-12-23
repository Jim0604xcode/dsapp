import React, { useEffect, useState } from 'react';

import { ScrollView, TouchableOpacity } from 'react-native';
import { Text, View } from '@/components/ui';
import { colors } from '@/components/ui';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { Ionicons } from '@expo/vector-icons';

import styles from '@/constants/cssBase';
import HighLightTitle from '@/components/ui/HighLightTitle';
import { LEGACY_IDS } from '@/constants/buttonId/lifePlanning/legacy';
import { log } from '@/analysis/analytics';
import { useLanguage } from '@/lib/i18n/LanguageContext';
// import { useLanguage } from '@/lib/i18n/LanguageContext';
// import { ConditionalAdMobBannerView } from '@/components/AdMobBanner';
type DynamicPath =
  | '/(shareLove)/userInheritor'
  | '/(shareLove)/passAwayInfo'
  | '/(shareLove)/familyOffice'
  | '/(shareLove)/trust'
  | '/(shareLove)/userTestament'
  | '/(shareLove)/phoneBeneficiaries'
  | '/(shareLove)/insuranceBeneficiaries'
  | '/(shareLove)/goodsDonor'
  | '/(shareLove)/organsDonor'
  | '/(shareLove)/loveLeftInTheWorld'; // Explicitly define allowed paths
interface RouteType {
  r: DynamicPath;
  n: string;
  hn: string | null;
  eventId: string;
}

const ShareLove = () => {
  const { deadUserID } = useLocalSearchParams(); // 获取传递的 id 参数
  const router = useRouter();
  const { language } = useLanguage();
  useEffect(() => {
    setRouteList([
      {
        r: '/(shareLove)/userInheritor',
        n: translate('shareLove.user_inheritor.header'),
        hn: translate('shareLove.main.caption1'),
        eventId: LEGACY_IDS.NAV_ACCOUNT_HEIRS,
      },
      {
        r: '/(shareLove)/passAwayInfo',
        n: translate('shareLove.pass_away_info.header'),
        hn: translate('shareLove.main.caption2'),
        eventId: LEGACY_IDS.NAV_INHERITING_ACCOUNTS,
      },
      {
        r: '/(shareLove)/familyOffice',
        n: translate('shareLove.family_office.header'),
        hn: null,
        eventId: LEGACY_IDS.NAV_FAMILY_OFFICE,
      },
      {
        r: '/(shareLove)/trust',
        n: translate('shareLove.trust.header'),
        hn: null,
        eventId: LEGACY_IDS.NAV_TRUST,
      },
      {
        r: '/(shareLove)/userTestament',
        n: translate('shareLove.user_testament.header'),
        hn: null,
        eventId: LEGACY_IDS.NAV_ENACT_TESTAMENT,
      },
      {
        r: '/(shareLove)/phoneBeneficiaries',
        n: translate('shareLove.phone_beneficiaries.header'),
        hn: null,
        eventId: LEGACY_IDS.NAV_MOBILE_BENEFICIARIES,
      },
      {
        r: '/(shareLove)/insuranceBeneficiaries',
        n: translate('shareLove.insurance_beneficiaries.header'),
        hn: null,
        eventId: LEGACY_IDS.NAV_INSURANCE_BENEFICIARIES,
      },
      {
        r: '/(shareLove)/goodsDonor',
        n: translate('shareLove.goods_donor.header'),
        hn: null,
        eventId: LEGACY_IDS.NAV_DONOR_ORGANIZATIONS,
      },
      {
        r: '/(shareLove)/organsDonor',
        n: translate('shareLove.organs_donor.header'),
        hn: null,
        eventId: LEGACY_IDS.NAV_ORGAN_DONATION,
      },
      {
        r: '/(shareLove)/loveLeftInTheWorld',
        n: translate('shareLove.love_left_in_the_world.header'),
        hn: null,
        eventId: LEGACY_IDS.NAV_LEGACY_NOTEPAD,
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
          title={translate('shareLove.main.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
        />
      ),
    });
  }, [navigation, router]);
  return (
    <>
      <View style={styles.bg_p}>
        <ScrollView className="p-[16px] mb-[120px]">
          {routeList &&
            routeList.map((obj: RouteType, id: number) => (
              <View
                key={id}
                style={[
                  styles.bg_s,
                  {
                    // borderRadius: 8,
                    borderTopLeftRadius: id === 0 ? 8 : 0,
                    borderTopRightRadius: id === 0 ? 8 : 0,
                    borderBottomLeftRadius: id === routeList.length - 1 ? 8 : 0,
                    borderBottomRightRadius:
                      id === routeList.length - 1 ? 8 : 0,
                  },
                ]}>
                <TouchableOpacity
                  onPress={() => {
                    log(obj.eventId);
                    router.push({
                      pathname: obj.r, // 动态路由
                      params: { deadUserID: deadUserID }, // 明确传递 id 参数
                    });
                    // router.push({
                    //   pathname: obj.r, // 动态路由
                    // });
                  }}>
                  <View
                    className="flex-row items-center justify-between border-b-[1px] border-textColors-border py-[12px] px-[16px]"
                    style={{
                      borderBottomWidth: id === routeList.length - 1 ? 0 : 1,
                    }}>
                    <View className="w-10/12">
                      <Text
                        className="font-base_500 text-base"
                        style={styles.tx_p}>
                        {obj.n}
                      </Text>
                      {obj.hn && <HighLightTitle caption={obj.hn} />}
                    </View>

                    <View className="ms-auto">
                      <Ionicons
                        name="chevron-forward"
                        className="mt-[4px]"
                        size={20}
                        color={colors.grey[300]}
                      />
                    </View>
                  </View>
                </TouchableOpacity>
              </View>
            ))}
        </ScrollView>
        {/* <ConditionalAdMobBannerView /> */}
      </View>
    </>
  );
};

export default ShareLove;
