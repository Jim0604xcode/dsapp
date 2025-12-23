import React, { useEffect } from 'react';
import { ScrollView } from 'react-native';
import { View } from '@/components/ui';
import { useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { useLifeInsightsViewModel } from '@/viewModels/lifeInsights/lifeInsightsViewModels';
import ListItem from '@/components/PersonalLifeOverviewChart/ListItem';
import SkeletonLoading from '@/components/SkeletonLoading/SkeletonLoading';
import styles from '@/constants/cssBase';
import Empty from '@/components/Empty';
const LifeInsightsReadOnly = () => {
  const router = useRouter();
  const navigation = useNavigation();
  const { wd, isLoading } = useLifeInsightsViewModel(true, false);

  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          title={translate('personalLifeOverviewChart.life_insights.header')} // 自定義標題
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
              <ListItem
                key={i}
                i={i}
                pid={obj.life_insights_id}
                content={obj.content}
                readOnly={true}
              />
            ))}
        </ScrollView>
      </View>
    </>
  );
};

export default LifeInsightsReadOnly;
