import React, { useEffect, useState } from 'react';

import { ScrollView, TouchableOpacity } from 'react-native';
import { Text, View } from '@/components/ui';

import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { useRouter } from 'expo-router';
import styles from '@/constants/cssBase';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import { useLanguage } from '@/lib/i18n/LanguageContext';

type DynamicPath =
  | '/(secretBase)/bankAccountReadOnly'
  | '/(secretBase)/propertyReadOnly'
  | '/(secretBase)/safetyDepositBoxReadOnly'
  | '/(secretBase)/confidentialEventReadOnly';
interface RouteType {
  r: DynamicPath;
  n: string;
}

const SecretBaseReadOnly = () => {
  const { language } = useLanguage();
  useEffect(() => {
    setRouteList([
      {
        r: '/(secretBase)/bankAccountReadOnly',
        n: translate('secretBase.bankAccount.header'),
      },
      {
        r: '/(secretBase)/propertyReadOnly',
        n: translate('secretBase.property.header'),
      },
      {
        r: '/(secretBase)/safetyDepositBoxReadOnly',
        n: translate('secretBase.safetyDepositBox.header'),
      },
      {
        r: '/(secretBase)/confidentialEventReadOnly',
        n: translate('secretBase.confidentialEvent.header'),
      },
    ]);
  }, [language]);
  const [routeList, setRouteList] = useState<RouteType[]>([]);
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
          title={translate('secretBase.main.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
        />
      ),
    });
  }, [navigation, router, deadUserName]);

  return (
    <>
      <View style={styles.bg_p}>
        <ScrollView className="p-[16px] mb-140px">
          <View className="mb-[12px]">
            <LinearGradient
              colors={['#FFD9D9', '#FFE0F8']}
              style={{ borderRadius: 6, marginTop: 12, padding: 8 }}>
              <Text className="font-base_500 text-base" style={styles.tx_s}>
                {translate('secretBase.main.caption1')}
              </Text>
            </LinearGradient>
          </View>

          {routeList.map((obj: RouteType, id: number) => (
            <View key={id} className="rounded-[8px]" style={styles.bg_s}>
              <TouchableOpacity
                onPress={() => {
                  router.push({
                    pathname: obj.r,
                  });
                }}>
                <View className="flex-row items-center justify-between border-b-2 border-textColors-border py-[12px] px-[16px]">
                  <View className="w-10/12">
                    <Text
                      className="font-base_500 text-base"
                      style={styles.tx_p}>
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
    </>
  );
};

export default SecretBaseReadOnly;
