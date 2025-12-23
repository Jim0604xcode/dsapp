/* eslint-disable */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView } from 'react-native';
import { Button, View } from '@/components/ui';
import { colors, useModal } from '@/components/ui';
import { useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { ResData } from '@/api/personalLifeOverviewChart/describeYourselfTenSentences/describeYourselfTenSentencesTypes';
import { SvgImages } from '@/assets/images';
import { SelectOptionListBottomSheetOption } from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import SelectOptionListBottomSheet from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import { useDescribeYourselfTenSentencesViewModel } from '@/viewModels/describeYourselfTenSentences/describeYourselfTenSentencesViewModels';
import ListItem from '@/components/PersonalLifeOverviewChart/ListItem';
import SkeletonLoading from '@/components/SkeletonLoading/SkeletonLoading';
import styles from '@/constants/cssBase';
import Empty from '@/components/Empty';
import { useMessage } from '@/constants/messageContext';

import { LIFE_SUMMARY_IDS } from '@/constants/buttonId/lifePlanning/lifeSummary';
import { log } from '@/analysis/analytics';
const DescribeYourselfTenSentences = () => {
  const { showMessage } = useMessage();
  const router = useRouter();
  const navigation = useNavigation();
  const { data, isLoading, handleDeleteDYTS } =
    useDescribeYourselfTenSentencesViewModel(false);
  const [pid, setPid] = useState(0);
  const [wd, setwd] = useState<ResData[]>([]);
  // 在 useEffect 中設置 header 選項
  const isEmpty = useMemo(() => {
    return !isLoading && wd.length === 0;
  }, [isLoading, wd]);
  function AddMore() {
    return <SvgImages.AddMore width={20} height={20} key="AddMore" />;
  }

  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          showRightButtonPressAble={true}
          // onBackPress={() => {
          //   router.replace({
          //     pathname:
          //       '/(personalLifeOverviewChart)/personalLifeOverviewChart', // 动态路由
          //   });
          // }}
          onRightPress={_handleAddNew}
          title={translate(
            'personalLifeOverviewChart.describe_yourself_ten_sentences.header',
          )} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
          rightComponents={!isEmpty && !isLoading ? [<AddMore />] : []}
        />
      ),
    });
  }, [navigation, router, pid, isEmpty, wd, isLoading]);

  const handleAddNew = useCallback(() => {
    // check des over 10 or not?
    if (wd.length >= 10) {
      showMessage(
        'info',
        translate(
          'personalLifeOverviewChart.describe_yourself_ten_sentences.overTen',
        ),
      );
      return;
    }
    router.push({
      pathname:
        '/(personalLifeOverviewChart)/describeYourselfTenSentencesEditForm/[id]', // 动态路由
      params: { id: '0' }, // 明确传递 id 参数
    });
  }, [wd, showMessage, router]);

  const _handleAddNew = useCallback(() => {
    log(LIFE_SUMMARY_IDS.NAV_ADD_DESCRIBING_SELF);
    handleAddNew();
  }, [handleAddNew]);

  useEffect(() => {
    if (data && data.length > 0) {
      setwd(data);
    } else {
      setwd([]);
    }
  }, [data]);

  function EditIcon() {
    return SvgImages.EditIcon({
      fill: colors.grey[500],
      width: 20,
      height: 20,
    });
  }
  function DeleteIcon() {
    return SvgImages.DeleteIcon({
      fill: colors.error,
      width: 20,
      height: 20,
    });
  }
  const OptionsBottomSheetRef = useModal();
  const openOptionsBottomSheet = () => OptionsBottomSheetRef.present();

  const getOptions = useCallback((): SelectOptionListBottomSheetOption[] => {
    return [
      {
        id: 'edit',
        label: translate('common.moreoptions.edit'),
        leftIcon: EditIcon,
        onPress: () => {
          log(LIFE_SUMMARY_IDS.NAV_EDIT_DESCRIBING_SELF);
          OptionsBottomSheetRef.dismiss();
          // Navigate to edit post
          router.push({
            pathname:
              '/(personalLifeOverviewChart)/describeYourselfTenSentencesEditForm/[id]', // 动态路由
            params: { id: pid }, // 明确传递 id 参数
          });
        },
      },
      {
        id: 'delete',
        label: translate('common.moreoptions.delete'),
        leftIcon: DeleteIcon,
        textColor: colors.error,
        onPress: () => {
          log(LIFE_SUMMARY_IDS.TEN_SENTENCES.OPTIONS.DELETE);
          OptionsBottomSheetRef.dismiss();
          handleDeleteDYTS(pid);
        },
      },
    ];
  }, [OptionsBottomSheetRef, router]);
  const cbSetPid = useCallback((id: number) => {
    setPid(id);
  }, []);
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
          {isEmpty && (
            <View className="flex-1 justify-center items-center mt-[50%]">
              <Empty
                readonly={false}
                handleAddNew={_handleAddNew}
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
                onPress={_handleAddNew}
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
                pid={obj.describe_yourself_ten_sentences_id}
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

export default DescribeYourselfTenSentences;
