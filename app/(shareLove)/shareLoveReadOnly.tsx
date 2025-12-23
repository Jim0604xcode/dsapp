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
type DynamicPath =
  | '/(shareLove)/userInheritorReadOnly'
  | '/(shareLove)/passAwayInfoReadOnly'
  | '/(shareLove)/familyOffice'
  | '/(shareLove)/trust'
  | '/(shareLove)/userTestament'
  | '/(shareLove)/phoneBeneficiariesReadOnly'
  | '/(shareLove)/insuranceBeneficiariesReadOnly'
  | '/(shareLove)/goodsDonorReadOnly'
  | '/(shareLove)/organsDonorReadOnly'
  | '/(shareLove)/loveLeftInTheWorldReadOnly'; // Explicitly define allowed paths
interface RouteType {
  r: DynamicPath;
  n: string;
  hn: string | null;
  eventId: string;
}

const ShareLoveReadOnly = () => {
  const [routeList, setRouteList] = useState<RouteType[]>([]);
  const { language } = useLanguage();
  useEffect(() => {
    setRouteList([
      {
        r: '/(shareLove)/familyOffice',
        n: translate('shareLove.family_office.header'),
        hn: null,
        eventId: LEGACY_IDS.NAV_FAMILY_OFFICE_R,
      },
      {
        r: '/(shareLove)/trust',
        n: translate('shareLove.trust.header'),
        hn: null,
        eventId: LEGACY_IDS.NAV_TRUST_R,
      },
      {
        r: '/(shareLove)/userTestament',
        n: translate('shareLove.user_testament.header'),
        hn: null,
        eventId: LEGACY_IDS.NAV_ENACT_TESTAMENT_R,
      },
      {
        r: '/(shareLove)/phoneBeneficiariesReadOnly',
        n: translate('shareLove.phone_beneficiaries.header'),
        hn: null,
        eventId: LEGACY_IDS.NAV_MOBILE_BENEFICIARIES_R,
      },
      {
        r: '/(shareLove)/insuranceBeneficiariesReadOnly',
        n: translate('shareLove.insurance_beneficiaries.header'),
        hn: null,
        eventId: LEGACY_IDS.NAV_INSURANCE_BENEFICIARIES_R,
      },
      {
        r: '/(shareLove)/goodsDonorReadOnly',
        n: translate('shareLove.goods_donor.header'),
        hn: null,
        eventId: LEGACY_IDS.NAV_DONOR_ORGANIZATIONS_R,
      },
      {
        r: '/(shareLove)/organsDonorReadOnly',
        n: translate('shareLove.organs_donor.header'),
        hn: null,
        eventId: LEGACY_IDS.NAV_ORGAN_DONATION_R,
      },
      {
        r: '/(shareLove)/loveLeftInTheWorldReadOnly',
        n: translate('shareLove.love_left_in_the_world.header'),
        hn: null,
        eventId: LEGACY_IDS.NAV_LEGACY_NOTEPAD_R,
      },
    ]);
  }, [language]);
  const { deadUserID } = useLocalSearchParams(); // 获取传递的 id 参数

  const router = useRouter();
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
          {routeList.map((obj: RouteType, id: number) => (
            <View key={id} className="rounded-[8px]" style={styles.bg_s}>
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
                <View className="flex-row items-center justify-between border-b-2 border-textColors-border py-[12px] px-[16px]">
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
      </View>
    </>
  );
};

export default ShareLoveReadOnly;
