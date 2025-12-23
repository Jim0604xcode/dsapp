/* eslint-disable */
import React, { useCallback, useEffect, useState } from 'react';

import { ScrollView, Alert } from 'react-native';
import { useModal, View } from '@/components/ui';
import { colors } from '@/components/ui';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { useRouter } from 'expo-router';
import { ResData } from '@/api/shareLove/userInheritor/userInheritorTypes';

import { useUserInheritorViewModel } from '@/viewModels/userInheritor/userInheritorViewModels';

import { SelectOptionListBottomSheetOption } from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import SelectOptionListBottomSheet from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import { SvgImages } from '@/assets/images';
import UserInheritorItem from '@/components/ShareLove/UserInheritorItem';
import SkeletonLoading from '@/components/SkeletonLoading/SkeletonLoading';
import styles from '@/constants/cssBase';
import Empty from '@/components/Empty';
import { shareInheritorToFd } from '@/utils/inheritorUtil';
const UserInheritor: React.FC = () => {
  const router = useRouter();
  const navigation = useNavigation();
  const { data, isLoading, handleDeleteUI } = useUserInheritorViewModel();
  const [wd, setwd] = useState<ResData[]>([]);
  const [limit, setLimit] = useState(5);
  const [pid, setPid] = useState(0);
  const [currentStatus, setCurrentStatus] = useState('');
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
          //     pathname: '/(shareLove)/shareLove', // 动态路由
          //   });
          // }}
          onRightPress={() => {
            if (wd.length >= limit) {
              Alert.alert(translate('shareLove.user_inheritor.caption2'));
              return;
            }
            handleAddNew();
          }}
          // title={"res"} // 自定義標題
          title={translate('shareLove.user_inheritor.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[<AddMore />]}
        />
      ),
    });
  }, [navigation, router, pid, limit, wd]);
  const handleAddNew = () => {
    router.push({
      pathname: '/(shareLove)/userInheritorSubmitForm',
    });
  };
  useEffect(() => {
    if (data?.result_list && data.result_list.length > 0) {
      setwd(data.result_list);
      setLimit(data.maximum_no_inheritor);
    } else {
      setwd([]);
    }
  }, [data]);
  function ResendIcon() {
    return SvgImages.ReSendSMSIcon({
      fill: colors.grey[500],
      width: 20,
      height: 20,
    });
  }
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
  const openOptionsBottomSheet = (status: string) => {
    setCurrentStatus(status);
    optionsBottomSheetRef.present();
  };

  const getOptions = useCallback((): SelectOptionListBottomSheetOption[] => {
    const options: SelectOptionListBottomSheetOption[] = [];
    if (currentStatus === 'WIP') {
      options.push({
        id: 'inheritorShareToFd',
        label: translate('common.moreoptions.inheritorShareToFd'),
        leftIcon: ResendIcon,
        onPress: () => {
          if (data?.result_list?.find(item => item.inheritor_id === pid)) {
            shareInheritorToFd(
              data?.result_list?.find(item => item.inheritor_id === pid)!,
            );
          } else {
            Alert.alert(
              translate('errors.unknownError.title'),
              translate('errors.unknownError.message'),
            );
          }
        },
      });
    }

    options.push({
      id: 'edit',
      label: translate('common.moreoptions.edit'),
      leftIcon: EditIcon,
      onPress: () => {
        optionsBottomSheetRef.dismiss();
        // Navigate to edit post
        router.push({
          pathname: '/(shareLove)/userInheritorEditForm/[id]', // 动态路由
          params: { id: pid }, // 明确传递 id 参数
        });
      },
    });

    options.push({
      id: 'delete',
      label: translate('common.moreoptions.delete'),
      leftIcon: DeleteIcon,
      textColor: colors.error,
      onPress: () => {
        optionsBottomSheetRef.dismiss();
        handleDeleteUI(pid);
      },
    });

    return options;
  }, [optionsBottomSheetRef, router, pid, currentStatus]);

  const cbSetPid = useCallback((id: number) => {
    setPid(id);
  }, []);
  return (
    <>
      <View style={styles.bg_p}>
        <ScrollView className="p-[16px] mb-[140px]">
          {/* <HighLightTitle
            caption={translate('shareLove.user_inheritor.caption1')}
          /> */}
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
              isHighLigthTitle={true}
              emptyTitle={translate('shareLove.main.emptyTitle')}
              isEmptySubtitle={false}
              emptySubtitle={translate(
                'shareLove.user_inheritor.emptySubtitle',
              )}
            />
          )}
          {!isLoading &&
            wd.length > 0 &&
            wd.map((obj, i) => (
              <UserInheritorItem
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

export default UserInheritor;
