/* eslint-disable */
import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, ScrollView, Image } from 'react-native';
import { View } from '@/components/ui';
import { colors, useModal } from '@/components/ui';
import { useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import styles from '@/constants/cssBase';
import { ResData } from '@/api/secretBase/property/propertyTypes';

import { SvgImages } from '@/assets/images';
import { SelectOptionListBottomSheetOption } from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import SelectOptionListBottomSheet from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import { usePropertyViewModel } from '@/viewModels/property/propertyBaseViewModels';
import PropertyItem from '@/components/SecretBase/PropertyItem';
import SkeletonLoading from '@/components/SkeletonLoading/SkeletonLoading';
import Empty from '@/components/Empty';
const Property = () => {
  const router = useRouter();
  const [pid, setPid] = useState(0);
  const [wd, setwd] = useState<ResData[]>([]);
  const { handleDeleteProperty, data, isLoading } = usePropertyViewModel(false);
  const navigation = useNavigation();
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
          // onBackPress={() => {
          //   router.replace({
          //     pathname: '/(secretBase)/secretBase', // 动态路由
          //   });
          // }}
          onRightPress={handleAddNew}
          title={translate('secretBase.property.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            // <Text key={1}>{translate('secretBase.property.header_r')}</Text>,
            <AddMore />,
          ]}
        />
      ),
    });
  }, [navigation, router, pid]);
  const handleAddNew = () => {
    router.push({
      pathname: '/(secretBase)/propertyEditForm/[id]',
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
            pathname: '/(secretBase)/propertyEditForm/[id]', // 动态路由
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
          handleDeleteProperty(pid);
        },
      },
    ];
  }, [optionsBottomSheetRef, router, handleDeleteProperty, pid]);

  const cbSetPid = useCallback((id: number) => {
    setPid(id);
  }, []);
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
              readonly={false}
              handleAddNew={handleAddNew}
              isHighLigthTitle={false}
              emptyTitle={translate('secretBase.main.emptyTitle')}
              isEmptySubtitle={false}
              emptySubtitle={translate('secretBase.property.emptySubtitle')}
            />
          )}
          {!isLoading &&
            wd.length > 0 &&
            wd.map((obj, i) => (
              <PropertyItem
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
      <SelectOptionListBottomSheet
        bottomSheetModalRef={optionsBottomSheetRef.ref}
        options={getOptions()}
      />
    </>
  );
};

export default Property;
