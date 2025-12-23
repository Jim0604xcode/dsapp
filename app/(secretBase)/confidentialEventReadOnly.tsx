import React, { useEffect, useState } from 'react';
import { ScrollView } from 'react-native';
import { View } from '@/components/ui';

import { useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import styles from '@/constants/cssBase';
import { ResData } from '@/api/secretBase/confidentialEvent/confidentialEventTypes';
import { useConfidentialEventViewModel } from '@/viewModels/confidentialEvent/confidentialEventViewModels';
import ConfidentialEventItem from '@/components/SecretBase/ConfidentialEventItem';
import SkeletonLoading from '@/components/SkeletonLoading/SkeletonLoading';
import Empty from '@/components/Empty';
const ConfidentialEvent = () => {
  const { data, isLoading } = useConfidentialEventViewModel(true);

  const router = useRouter();

  const [wd, setwd] = useState<ResData[]>([]);
  const navigation = useNavigation();
  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          // onBackPress={() => {
          //   router.replace({
          //     pathname: '/(secretBase)/secretBaseReadOnly', // 动态路由
          //   });
          // }}
          title={translate('secretBase.confidentialEvent.header')} // 自定義標題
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
        <ScrollView className="p-[16px] mb-[140px]">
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
              isEmptySubtitle={false}
              emptySubtitle={translate(
                'secretBase.confidentialEvent.emptySubtitle',
              )}
            />
          )}
          {!isLoading &&
            wd.length > 0 &&
            wd.map((obj, i) => (
              <ConfidentialEventItem key={i} i={i} obj={obj} readOnly={true} />
            ))}
        </ScrollView>
      </View>
    </>
  );
};

export default ConfidentialEvent;
