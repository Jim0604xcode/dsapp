/* eslint-disable */
import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView } from 'react-native';
import { Button, Text, View, useModal } from '@/components/ui';
import { colors } from '@/components/ui';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { useRouter } from 'expo-router';

import { ResData } from '@/api/shareLove/userBeneficiaries/userBeneficiariesTypes';

import { useInsuranceBeneficiariesViewModel } from '@/viewModels/insuranceBeneficiaries/insuranceBeneficiariesViewModels';
import { SelectOptionListBottomSheetOption } from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import SelectOptionListBottomSheet from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import { SvgImages } from '@/assets/images';
import InsuranceBeneficiariesItem from '@/components/ShareLove/InsuranceBeneficiariesItem';
import SkeletonLoading from '@/components/SkeletonLoading/SkeletonLoading';
import styles from '@/constants/cssBase';

import Empty from '@/components/Empty';
const InsuranceBeneficiaries: React.FC = () => {
  const { data, isLoading, handleDeleteBeneficiaries } =
    useInsuranceBeneficiariesViewModel(false);

  const router = useRouter();
  const navigation = useNavigation();

  const [wd, setwd] = useState<ResData[]>([]);
  const [pid, setPid] = useState(0);
  // 在 useEffect 中設置 header 選項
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
          title={translate('shareLove.insurance_beneficiaries.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            <Text key={1}>
              {translate('shareLove.insurance_beneficiaries.header_r')}
            </Text>,
          ]}
        />
      ),
    });
  }, [navigation, router, pid]);
  const handleAddNew = () => {
    router.push({
      pathname: '/(shareLove)/insuranceBeneficiariesEditForm/[id]', // 动态路由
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
  const insuranceBeneficiariesOptionsBottomSheetRef = useModal();
  const openInsuranceBeneficiariesOptionsBottomSheet = () =>
    insuranceBeneficiariesOptionsBottomSheetRef.present();

  const getInsuranceBeneficiariesOptions =
    useCallback((): SelectOptionListBottomSheetOption[] => {
      return [
        {
          id: 'edit',
          label: translate('common.moreoptions.edit'),
          leftIcon: EditIcon,
          onPress: () => {
            insuranceBeneficiariesOptionsBottomSheetRef.dismiss();
            // Navigate to edit post
            router.push({
              pathname: '/(shareLove)/insuranceBeneficiariesEditForm/[id]', // 动态路由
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
            insuranceBeneficiariesOptionsBottomSheetRef.dismiss();
            handleDeleteBeneficiaries(pid);
          },
        },
      ];
    }, [insuranceBeneficiariesOptionsBottomSheetRef, router, pid]);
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

          {!isLoading && wd.length === 0 && (
            <View className="mt-[12px]">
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
            </View>
          )}
          {!isLoading &&
            wd.length > 0 &&
            wd.map((obj, i) => (
              <InsuranceBeneficiariesItem
                key={i}
                i={i}
                obj={obj}
                readOnly={false}
                openInsuranceBeneficiariesOptionsBottomSheet={
                  openInsuranceBeneficiariesOptionsBottomSheet
                }
                cbSetPid={cbSetPid}
              />
            ))}
        </ScrollView>
      </View>
      {/* Modal 组件 */}
      <SelectOptionListBottomSheet
        bottomSheetModalRef={insuranceBeneficiariesOptionsBottomSheetRef.ref}
        options={getInsuranceBeneficiariesOptions()}
      />
    </>
  );
};

export default InsuranceBeneficiaries;
