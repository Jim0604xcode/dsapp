/* eslint-disable */
import React, { useEffect, useState } from 'react';
import { ScrollView } from 'react-native';
import { View } from '@/components/ui';
import { useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { ResData } from '@/api/personalLifeOverviewChart/describeYourselfTenSentences/describeYourselfTenSentencesTypes';
import { useDescribeYourselfTenSentencesViewModel } from '@/viewModels/describeYourselfTenSentences/describeYourselfTenSentencesViewModels';
import ListItem from '@/components/PersonalLifeOverviewChart/ListItem';
import styles from '@/constants/cssBase';
import Empty from '@/components/Empty';
const DescribeYourselfTenSentencesReadOnly = () => {
  const router = useRouter();
  const navigation = useNavigation();
  const { data, isLoading } = useDescribeYourselfTenSentencesViewModel(true);
  const [wd, setwd] = useState<ResData[]>([]);
  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          // onBackPress={() => {
          //   router.replace({
          //     pathname:
          //       '/(personalLifeOverviewChart)/personalLifeOverviewChartReadOnly', // 动态路由
          //   });
          // }}
          title={translate(
            'personalLifeOverviewChart.describe_yourself_ten_sentences.header',
          )} // 自定義標題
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
              <ListItem
                key={i}
                i={i}
                pid={obj.describe_yourself_ten_sentences_id}
                content={obj.content}
                readOnly={true}
              />
            ))}
        </ScrollView>
      </View>
    </>
  );
};

export default DescribeYourselfTenSentencesReadOnly;
