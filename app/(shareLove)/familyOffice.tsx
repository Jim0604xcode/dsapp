import React, { useEffect } from 'react';
import { ScrollView } from 'react-native';
import { Text, View } from '@/components/ui';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { useLocalSearchParams, useRouter } from 'expo-router';
// import i18next from 'i18next';
import { useFamilyOfficeViewModel } from '@/viewModels/familyOffice/familyOfficeViewModels';
import styles from '@/constants/cssBase';
// import { formatterDDMMYYYY } from '@/utils/moment';
import GrayData from '@/components/ShareLove/GrayData';
import WhiteData from '@/components/ShareLove/WhiteData';
import { useReserveAdsViewModels } from '@/viewModels/reserveAdsViewModels';
const FamilyOffice: React.FC = () => {
  const { deadUserID } = useLocalSearchParams(); // 获取传递的 id 参数
  const router = useRouter();
  const navigation = useNavigation();
  const { isLoading, grayData, wd } = useFamilyOfficeViewModel(
    Array.isArray(deadUserID) ? deadUserID.join('') : deadUserID,
  );

  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () =>
        !deadUserID ? (
          <CustomHeader
            showRightButtonPressAble={true}
            onRightPress={() => {
              router.push('/(shareLove)/familyOfficeEditForm');
            }}
            title={translate('shareLove.family_office.header')} // 自定義標題
            titleAlignment="left"
            showBackButton={true}
            rightComponents={[
              <Text key={1}>
                {wd.length > 0
                  ? translate('shareLove.family_office.header_r2')
                  : translate('shareLove.family_office.header_r1')}
              </Text>,
            ]}
          />
        ) : (
          <CustomHeader
            title={translate('shareLove.family_office.header')} // 自定義標題
            titleAlignment="left"
            showBackButton={true}
          />
        ),
    });
  }, [navigation, router, wd, deadUserID]);

  const { viewHeight } = useReserveAdsViewModels();
  return (
    <>
      <View style={styles.bg_p}>
        <ScrollView
          className="p-[16px] mb-[140px]"
          style={{ height: viewHeight }}>
          {wd.length === 0 && (
            <GrayData
              grayData={grayData}
              faq_question={translate('shareLove.family_office.faq_question')}
              faq_href={translate('shareLove.family_office.faq_href')}
              faq_answer={translate('shareLove.family_office.faq_answer')}
            />
          )}

          {wd.length > 0 && <WhiteData isLoading={isLoading} wd={wd} />}
        </ScrollView>
      </View>
    </>
  );
};

export default FamilyOffice;
