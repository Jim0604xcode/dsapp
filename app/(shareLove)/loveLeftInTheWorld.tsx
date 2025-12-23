/* eslint-disable */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView } from 'react-native';
import { Text, useModal, View, Button } from '@/components/ui';
import { colors } from '@/components/ui';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { useRouter } from 'expo-router';

import { ResData } from '@/api/shareLove/loveLeftInTheWorld/loveLeftInTheWorldTypes';

import { useLoveLeftInTheWorldViewModel } from '@/viewModels/loveLeftInTheWorld/loveLeftInTheWorldViewModels';
import { SelectOptionListBottomSheetOption } from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import SelectOptionListBottomSheet from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import { SvgImages } from '@/assets/images';
import LoveLeftInTheWorldItem from '@/components/ShareLove/LoveLeftInTheWorldItem';
import SkeletonLoading from '@/components/SkeletonLoading/SkeletonLoading';
import styles from '@/constants/cssBase';
import Empty from '@/components/Empty';
const LoveLeftInTheWorld: React.FC = () => {
  const router = useRouter();
  const navigation = useNavigation();
  const { data, isLoading, handleDeleteLLITW } =
    useLoveLeftInTheWorldViewModel(false);
  const [wd, setwd] = useState<ResData[]>([]);
  const [pid, setPid] = useState(0);
  // 在 useEffect 中設置 header 選項

  const isEmpty = useMemo(() => {
    return !isLoading && wd.length === 0;
  }, [isLoading, wd]);

  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          showRightButtonPressAble={true}
          // onBackPress={() => {
          //   router.replace({
          //     pathname: '/(shareLove)/shareLove', // 动态路由
          //   });
          // }}
          onRightPress={handleAddNew}
          title={translate('shareLove.love_left_in_the_world.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            isEmpty
              ? []
              : [
                  <Text key={1}>
                    {translate('shareLove.love_left_in_the_world.header_r')}
                  </Text>,
                ],
          ]}
        />
      ),
    });
  }, [navigation, router, pid, isEmpty]);
  const handleAddNew = () => {
    router.push({
      pathname: '/(shareLove)/loveLeftInTheWorldEditForm/[id]', // 动态路由
      params: { id: '0' }, // 明确传递 id 参数
    });
  };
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
  const optionsBottomSheetRef = useModal();
  const openOptionsBottomSheet = () => optionsBottomSheetRef.present();

  const getOptions = useCallback((): SelectOptionListBottomSheetOption[] => {
    return [
      {
        id: 'edit',
        label: translate('common.moreoptions.edit'),
        leftIcon: EditIcon,
        onPress: () => {
          optionsBottomSheetRef.dismiss();
          // Navigate to edit post
          router.push({
            pathname: '/(shareLove)/loveLeftInTheWorldEditForm/[id]', // 动态路由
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
          optionsBottomSheetRef.dismiss();
          handleDeleteLLITW(pid);
        },
      },
    ];
  }, [optionsBottomSheetRef, router, pid]);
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
              <LoveLeftInTheWorldItem
                key={i}
                i={i}
                obj={obj}
                readOnly={false}
                openOptionsBottomSheet={openOptionsBottomSheet}
                cbSetPid={cbSetPid}
              />
            ))}
        </ScrollView>
      </View>
      {/* Modal 组件 */}
      <SelectOptionListBottomSheet
        bottomSheetModalRef={optionsBottomSheetRef.ref}
        options={getOptions()}
      />
    </>
  );
};

export default LoveLeftInTheWorld;
