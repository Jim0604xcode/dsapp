import React, { useCallback, useEffect, useMemo } from 'react';
import { ScrollView } from 'react-native';
import { Button, View } from '@/components/ui';
import { useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { SvgImages } from '@/assets/images';
import SelectOptionListBottomSheet from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import { useValueOfLifeViewModel } from '@/viewModels/valueOfLife/valueOfLifeViewModels';
import ListItem from '@/components/PersonalLifeOverviewChart/ListItem';
import SkeletonLoading from '@/components/SkeletonLoading/SkeletonLoading';
import styles from '@/constants/cssBase';
import Empty from '@/components/Empty';
import { LIFE_SUMMARY_IDS } from '@/constants/buttonId/lifePlanning/lifeSummary';
import { log } from '@/analysis/analytics';
import { PLOType } from '@/viewModels/createpost/type';
import DraftNotificationBar from '@/components/PostCreate/Draf/DraftNotificationBar';
const ValueOfLife = () => {
  const router = useRouter();
  const navigation = useNavigation();
  const {
    wd,
    isLoading,
    openOptionsBottomSheet,
    cbSetPid,
    OptionsBottomSheetRef,
    getOptions,
    pid,
  } = useValueOfLifeViewModel(false, false);

  const isEmpty = useMemo(() => {
    return !isLoading && wd.length === 0;
  }, [isLoading, wd]);

  const handleAddNew = useCallback(() => {
    log(LIFE_SUMMARY_IDS.NAV_ADD_LIFE_VALUE);
    router.push({
      pathname: '/(personalLifeOverviewChart)/valueOfLife/[id]', // 动态路由
      params: { id: 'null', isDraft: 'false' }, // 明确传递 id 参数
    });
  }, [router]);

  function AddMore() {
    return <SvgImages.AddMore width={20} height={20} key="AddMore" />;
  }
  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          showRightButtonPressAble={true}
          onRightPress={handleAddNew}
          title={translate('personalLifeOverviewChart.value_of_life.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
          rightComponents={!isEmpty ? [<AddMore key={pid} />] : []}
        />
      ),
    });
  }, [navigation, router, pid, isEmpty, handleAddNew]);

  return (
    <>
      <View style={styles.bg_p}>
        <ScrollView className="p-[16px] mb-[120px]">
          <DraftNotificationBar postType={[PLOType.VALUE_OF_LIFE]} />
          {isLoading && (
            <View>
              {[1, 2, 3].map(i => (
                <SkeletonLoading key={i} isPostCard />
              ))}
            </View>
          )}

          {isEmpty && (
            <View className="flex-1 justify-center items-center mt-[50%]">
              <Empty
                readonly={false}
                handleAddNew={handleAddNew}
                isHighLigthTitle={false}
                emptyTitle={translate(
                  'personalLifeOverviewChart.main.emptyTitle',
                )}
                isEmptySubtitle={true}
                emptySubtitle={''}
              />
              <Button
                key="addButton"
                label={translate('common.button.add')}
                onPress={handleAddNew}
                size="contentOnly"
                className="m-[16px] px-[16px] py-[8px]"
              />
            </View>
          )}

          {!isLoading &&
            wd.length > 0 &&
            wd.map((obj, i) => (
              <ListItem
                key={i}
                i={i}
                pid={obj.value_of_life_id}
                content={obj.content}
                readOnly={false}
                openOptionsBottomSheetFromParent={openOptionsBottomSheet}
                cbSetPidFromParent={cbSetPid}
              />
            ))}
        </ScrollView>
      </View>

      <SelectOptionListBottomSheet
        bottomSheetModalRef={OptionsBottomSheetRef.ref}
        options={getOptions()}
      />
    </>
  );
};

export default ValueOfLife;
