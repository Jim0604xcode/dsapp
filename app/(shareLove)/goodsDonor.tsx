/* eslint-disable */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { Text, View } from '@/components/ui';

import { translate } from '@/lib';
import { ResData } from '@/api/shareLove/goodsDonor/goodsDonorTypes';

import { colors, useModal } from '@/components/ui';

import { ScrollView } from 'react-native';
import { useGoodsDonorViewModel } from '@/viewModels/goodsDonor/goodsDonorViewModels';
import { SvgImages } from '@/assets/images';
import { SelectOptionListBottomSheetOption } from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import SelectOptionListBottomSheet from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import GoodsDonorItem from '@/components/ShareLove/GoodsDonorItem';
import SkeletonLoading from '@/components/SkeletonLoading/SkeletonLoading';
import styles from '@/constants/cssBase';
import Empty from '@/components/Empty';
import { useMessage } from '@/constants/messageContext';
const GoodsDonor: React.FC = () => {
  const {
    isLoading,
    handleDeleteGoodsDonor,
    openFullScreen,
    wd,
    handleAddNew,
  } = useGoodsDonorViewModel(false);

  const router = useRouter();
  const navigation = useNavigation();

  const [pid, setPid] = useState(0);
  const { showMessage } = useMessage();
  const isEmpty = useMemo(() => {
    return !isLoading && wd.length === 0;
  }, [isLoading, wd]);

  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          showRightButtonPressAble={true}
          onRightPress={() => {
            handleAddNew();
          }}
          title={translate('shareLove.goods_donor.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
          rightComponents={
            isEmpty
              ? []
              : [
                  <Text key={1}>
                    {translate('shareLove.goods_donor.header_r')}
                  </Text>,
                ]
          }
        />
      ),
    });
  }, [navigation, router, pid, isEmpty, wd]);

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
  const goodsDonorOptionsBottomSheetRef = useModal();
  const openGoodsDonorOptionsBottomSheet = () =>
    goodsDonorOptionsBottomSheetRef.present();

  const getGoodsDonorOptions =
    useCallback((): SelectOptionListBottomSheetOption[] => {
      return [
        {
          id: 'edit',
          label: translate('common.moreoptions.edit'),
          leftIcon: EditIcon,
          onPress: () => {
            goodsDonorOptionsBottomSheetRef.dismiss();
            // Navigate to edit post
            router.push({
              pathname: '/(shareLove)/goodsDonorEditForm/[id]', // 动态路由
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
            goodsDonorOptionsBottomSheetRef.dismiss();
            handleDeleteGoodsDonor(pid);
          },
        },
      ];
    }, [goodsDonorOptionsBottomSheetRef, router, pid]);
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
                handleAddNew={handleAddNew}
                isHighLigthTitle={false}
                emptyTitle={translate(
                  'personalLifeOverviewChart.main.emptyTitle',
                )}
                isEmptySubtitle={false}
                emptySubtitle={''}
              />
            </View>
          )}
          {!isLoading &&
            wd.length > 0 &&
            wd.map((obj, i) => (
              <GoodsDonorItem
                key={i}
                i={i}
                obj={obj}
                readOnly={false}
                openGoodsDonorOptionsBottomSheet={
                  openGoodsDonorOptionsBottomSheet
                }
                cbSetPid={cbSetPid}
                openFullScreen={openFullScreen}
              />
            ))}
        </ScrollView>
      </View>

      {/* Modal 组件 */}
      <SelectOptionListBottomSheet
        bottomSheetModalRef={goodsDonorOptionsBottomSheetRef.ref}
        options={getGoodsDonorOptions()}
      />
    </>
  );
};

export default GoodsDonor;
