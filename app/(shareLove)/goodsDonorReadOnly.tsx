import React, { useEffect } from 'react';

import { useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { View } from '@/components/ui';
import { translate } from '@/lib';
import { ScrollView } from 'react-native';
import { useGoodsDonorViewModel } from '@/viewModels/goodsDonor/goodsDonorViewModels';
import GoodsDonorItem from '@/components/ShareLove/GoodsDonorItem';
import SkeletonLoading from '@/components/SkeletonLoading/SkeletonLoading';
import styles from '@/constants/cssBase';
import Empty from '@/components/Empty';
const GoodsDonor: React.FC = () => {
  const { wd, isLoading, openFullScreen } = useGoodsDonorViewModel(true);

  const router = useRouter();
  const navigation = useNavigation();

  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          // onBackPress={() => {
          //   router.replace({
          //     pathname: '/(shareLove)/shareLoveReadOnly', // 动态路由
          //   });
          // }}
          title={translate('shareLove.goods_donor.header')} // 自定義標題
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
              <GoodsDonorItem
                key={i}
                i={i}
                obj={obj}
                readOnly={true}
                openFullScreen={openFullScreen}
              />
            ))}
        </ScrollView>
      </View>
    </>
  );
};

export default GoodsDonor;
