import React, { useEffect, useState } from 'react';

import { ScrollView } from 'react-native';
import { View } from '@/components/ui';

import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { useRouter } from 'expo-router';

import { ResData } from '@/api/shareLove/userBeneficiaries/userBeneficiariesTypes';

import { useInsuranceBeneficiariesViewModel } from '@/viewModels/insuranceBeneficiaries/insuranceBeneficiariesViewModels';
import InsuranceBeneficiariesItem from '@/components/ShareLove/InsuranceBeneficiariesItem';
import SkeletonLoading from '@/components/SkeletonLoading/SkeletonLoading';
import styles from '@/constants/cssBase';
import Empty from '@/components/Empty';
const InsuranceBeneficiaries: React.FC = () => {
  const { data, isLoading } = useInsuranceBeneficiariesViewModel(true);

  const router = useRouter();
  const navigation = useNavigation();

  const [wd, setwd] = useState<ResData[]>([]);

  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          // showRightButtonPressAble={true}
          // onBackPress={() => {
          //   router.replace({
          //     pathname: '/(shareLove)/shareLoveReadOnly', // 动态路由
          //   });
          // }}
          title={translate('shareLove.insurance_beneficiaries.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
        />
      ),
    });
  }, [navigation, router]);
  useEffect(() => {
    if (data && data.length > 0) {
      setwd(data);
    } else {
      setwd([]);
    }
  }, [data]);
  return (
    <>
      <View style={styles.bg_p}>
        <ScrollView className="p-[16px] mb-[120px]">
          {isLoading && (
            <View>
              {[1, 2, 3].map(i => (
                <SkeletonLoading key={i} isPostCard />
              ))}
            </View>
          )}

          {!isLoading && wd.length === 0 && (
            <Empty
              readonly={true}
              isHighLigthTitle={false}
              emptyTitle={translate('secretBase.main.emptyTitle')}
              isEmptySubtitle={true}
              emptySubtitle={''}
            />
          )}
          {!isLoading &&
            wd.length > 0 &&
            wd.map((obj, i) => (
              <InsuranceBeneficiariesItem
                key={i}
                i={i}
                obj={obj}
                readOnly={true}
              />
            ))}
        </ScrollView>
      </View>
    </>
  );
};

export default InsuranceBeneficiaries;
