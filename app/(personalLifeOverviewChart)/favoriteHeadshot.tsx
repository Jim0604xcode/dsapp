/* eslint-disable */
import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { View } from '@/components/ui';
import { Input, colors, useModal } from '@/components/ui';
import { useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { SvgImages } from '@/assets/images';
import { SelectOptionListBottomSheetOption } from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import SelectOptionListBottomSheet from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import { Ionicons } from '@expo/vector-icons';
import { Controller, useForm } from 'react-hook-form';
import { Text, TouchableOpacity, Dimensions, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import FavoriteHeadshotListItem from '@/components/PersonalLifeOverviewChart/FavoriteHeadshotListItem';
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
} from '@gorhom/bottom-sheet';
import { Feather } from '@expo/vector-icons'; // 用於顯示箭頭圖標
import { BottomSheetDefaultBackdropProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';
import { unixparseToISO } from '@/utils/moment';
import {
  FHSFormSchema,
  FHSFormState,
} from '@/viewModels/favoriteHeadshotEditForm/favoriteHeadShotEditFormModel';
import { useFHSEditFormViewModel } from '@/viewModels/favoriteHeadshotEditForm/favoriteHeadShotEditFormViewModels';
import { yupResolver } from '@hookform/resolvers/yup';
import { Item } from '@/utils/favoriteHeadShot';
import { useKeyboardListenerViewModel } from '@/viewModels/keyboardListener';
import { useMessage } from '@/constants/messageContext';
import { useAuth } from '@/hooks/useAuth';
import { useImageFullScreen } from '@/providers/ImageFullScreenProvider';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { log } from '@/analysis/analytics';
import { LIFE_SUMMARY_IDS } from '@/constants/buttonId/lifePlanning/lifeSummary';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
export const getFHSFormDefaultValues = () => {
  return {
    id: null,
    picture: '',
    ago: 0,
    updated_at: '',
  };
};

export const getFHSFormYupResolver = () => yupResolver(FHSFormSchema);

// 螢幕寬度，用於計算圖片大小
const { width } = Dimensions.get('window');
const imageSize = (width - 130) / 3; // 每行顯示 3 張圖片，減去邊距

const FavoriteHeadshot = () => {
  const { userInfo } = useAuth();

  const {
    FHSDefaultList,
    data,
    submitForm,
    handleDeleteFHS,
    toggleAllExpand,
    toggleState,
    page,
    handleScroll,
    isLastPage,
    _isLoading,
    ageGroups,
    setAgeGroups,
    calculateAge,
    toggleExpand,
    findGroupIndexInAgoGroup,
  } = useFHSEditFormViewModel(false);
  const router = useRouter();
  const navigation = useNavigation();

  const [orginalAgo, setOrginalAgo] = useState<number>(0);
  const [selImg, setSelImg] = useState('');
  const { keyboardHeight } = useKeyboardListenerViewModel();

  const insets = useSafeAreaInsets();

  const [pid, setPid] = useState(0);
  // const [toggleState, setToggleState] = useState(false);
  const { openImagePreview } = useImageFullScreen();
  const { showMessage } = useMessage();
  // 打開全屏模態視窗
  const openFullScreen = (imageUri: string) => {
    openImagePreview({
      images: [imageUri],
      initialIndex: 0,
    });
  };
  const { control, handleSubmit, getValues, setValue } = useForm<FHSFormState>({
    resolver: getFHSFormYupResolver(),
    defaultValues: getFHSFormDefaultValues(),
  });
  function AddMore() {
    return <SvgImages.AddMore width={20} height={20} key="AddMore" />;
  }
  // function ToggleIcon() {
  //   return <SvgImages.ToggleIcon width={30} height={30} key="ToggleIcon" />;
  // }
  // function CollageAllIcon() {
  //   return <SvgImages.CollapseAll width={30} height={30} key="CollapseAllIcon" />;
  // }
  // function ExpandAllIcon() {
  //   return <SvgImages.ExpandAll width={30} height={30} key="ExpandAllIcon" />;
  // }

  // 定義 BottomSheetModal 的 ref
  const bottomSheetModalRef = useModal();

  // 點擊右箭頭時觸發 BottomSheetModal
  const handleOpenBottomSheet = useCallback(
    (ago?: number, picture?: string, id?: number) => {
      log(LIFE_SUMMARY_IDS.NAV_ADD_MY_FAVORITE_HEADSHOT);
      bottomSheetModalRef.present();
      if (ago) setValue('ago', ago);
      if (picture) setValue('picture', picture);
      if (id) setValue('id', id);
    },
    [bottomSheetModalRef, setValue],
  );
  // 在 useEffect 中設置 header 選項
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

          title={translate(
            'personalLifeOverviewChart.favorite_headshot.header',
          )} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            // <Text key={1}>{translate('secretBase.bankAccount.header_r')}</Text>,
            <TouchableOpacity key={'1'} onPress={() => toggleAllExpand()}>
              {toggleState && (
                // <Image source={Images.CollapseAllIcon} style={styles.icon} />
                <MaterialCommunityIcons
                  name="arrow-collapse-vertical"
                  size={24}
                  color={colors.primary[400]}
                />
              )}
              {!toggleState && (
                // <Image source={Images.ExpandAllIcon} style={styles.icon} />
                <MaterialIcons
                  name="expand"
                  size={24}
                  color={colors.primary[400]}
                />
              )}
            </TouchableOpacity>,
            <TouchableOpacity
              key={'2'}
              onPress={() => {
                setMode(0);
                setValue('ago', 0);
                handleOpenBottomSheet();
              }}>
              <AddMore />
            </TouchableOpacity>,
          ]}
        />
      ),
    });
  }, [
    navigation,
    router,
    handleOpenBottomSheet,
    setValue,
    toggleAllExpand,
    toggleState,
  ]);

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

  const handleDeleteHeadshot = useCallback(() => {
    Alert.alert(
      translate(
        'personalLifeOverviewChart.favorite_headshot.confirmDeleteTitle',
      ),
      translate('personalLifeOverviewChart.favorite_headshot.confirmDeleteMsg'),
      [
        {
          text: translate('personalLifeOverviewChart.favorite_headshot.cancel'),
          style: 'cancel',
        },
        {
          text: translate('personalLifeOverviewChart.favorite_headshot.delete'),
          style: 'destructive',
          onPress: () => {
            setAgeGroups(oldData => {
              const newData = [...oldData];
              const groupIndex2 = findGroupIndexInAgoGroup(getValues('ago'));
              newData[groupIndex2].item = newData[groupIndex2].item.map(obj =>
                obj.favorite_headshot_id == pid
                  ? Object.assign(obj, {
                      favorite_headshot_id: null,
                      picture: '',
                      ago: getValues('ago'),
                    })
                  : obj,
              );

              return newData;
            });
            handleDeleteFHS(pid);
          },
        },
      ],
      { cancelable: true },
    );
  }, [setAgeGroups, getValues, handleDeleteFHS, pid]);

  const getOptions = useCallback((): SelectOptionListBottomSheetOption[] => {
    return [
      {
        id: 'edit',
        label: translate('common.moreoptions.edit'),
        leftIcon: EditIcon,
        onPress: () => {
          log(LIFE_SUMMARY_IDS.NAV_EDIT_MY_FAVORITE_HEADSHOT);
          OptionsBottomSheetRef.dismiss();
          setMode(1);
          handleOpenBottomSheet();
          setOrginalAgo(getValues('ago'));
        },
      },
      {
        id: 'delete',
        label: translate('common.moreoptions.delete'),
        leftIcon: DeleteIcon,
        textColor: colors.error,
        onPress: () => {
          log(LIFE_SUMMARY_IDS.MY_FAVORITE_HEADSHOT.OPTIONS.DELETE);
          OptionsBottomSheetRef.dismiss();
          handleDeleteHeadshot();
        },
      },
    ];
  }, [
    OptionsBottomSheetRef,
    getValues,
    handleDeleteHeadshot,
    handleOpenBottomSheet,
  ]);
  const cbSetItemAndPID = useCallback(
    (item: Item, pid: number) => {
      setPid(pid);
      setValue('ago', item.ago);
      setValue('picture', item.picture);
    },
    [setValue],
  );

  // 選擇圖片的函數
  const pickImage = async () => {
    // 檢查權限
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert(
        translate('personalLifeOverviewChart.favorite_headshot.askingAuth'),
        translate('personalLifeOverviewChart.favorite_headshot.msg'),
      );
      return;
    }

    // 選擇圖片
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets) {
      const newImageUri = result.assets[0].uri;

      setSelImg(newImageUri);
      setValue('picture', newImageUri);
      setMode(2);
    }
  };

  const [sheetContent, setSheetContent] = useState<{
    content: 'ago' | 'picture';
    snap: string;
  }>({
    content: 'ago',
    snap: '40%',
  });

  const handleCloseBottomSheet = useCallback(() => {
    setSheetContent(s => {
      const d = { ...s };
      d.content = 'ago';
      d.snap = '40%';
      return d;
    });

    bottomSheetModalRef.dismiss();
  }, [bottomSheetModalRef]);

  // 渲染 BottomSheetModal 的背景（Backdrop）
  const renderBackdrop = useCallback(
    (props: BottomSheetDefaultBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.5}
      />
    ),
    [],
  );
  const renderAgoContent = () => {
    // if(mode === 0){
    //   setValue('picture','')
    // }
    function CrossIcon() {
      return <SvgImages.CrossIcon width={20} height={20} key="CrossIcon" />;
    }
    return (
      <BottomSheetView
        style={{
          minHeight: keyboardHeight + 600,
          paddingBottom: keyboardHeight + 200, // Adjust padding based on keyboard height
        }}>
        <View className="flex-row items-center border-b-2 border-textColors-border py-[12px] px-[16px]">
          <View className="flex-1">
            <TouchableOpacity
              onPress={() => {
                handleCloseBottomSheet();
              }}>
              <CrossIcon />
            </TouchableOpacity>
          </View>
          <Text
            className="text-base font-bold"
            style={{ color: colors.textColors.primary }}>
            {translate('personalLifeOverviewChart.favorite_headshot.bs_title1')}
          </Text>

          <View className="flex-1" />
        </View>

        <View className="border-b-2 border-textColors-border py-[12px] px-[16px]">
          <Controller
            control={control}
            name="ago"
            render={({ field: { onChange } }) => (
              <Input
                keyboardType="numeric"
                label={translate(
                  'personalLifeOverviewChart.favorite_headshot.form_field1',
                )}
                placeholder={translate('common.input.placeholder')}
                value={
                  getValues('ago') === 0 ? '' : getValues('ago').toString()
                }
                onChangeText={text => {
                  const filtered = text.replace(/\./g, '');
                  onChange(filtered);
                }}
                required={true}
              />
            )}
          />
        </View>

        <View className="py-[12px] px-[16px]">
          <TouchableOpacity
            className="rounded-[6px] py-[8px] px-[20px] mb-[12px]"
            style={{ backgroundColor: '#FF3A42' }}
            onPress={() => {
              if (userAgo < getValues('ago') || getValues('ago') <= 0) {
                showMessage(
                  'error',
                  translate(
                    'personalLifeOverviewChart.favorite_headshot.select_age_error',
                  ) + userAgo,
                );
                return;
              }

              // check ago in agogroup picture is exist to change mode
              const gi = findGroupIndexInAgoGroup(getValues('ago'));
              if (gi >= 0) {
                const picture = ageGroups[gi].item.find(
                  obj => obj.ago == getValues('ago'),
                )?.picture;
                if (picture) {
                  setMode(1);
                  setSelImg(picture);
                } else {
                  setMode(0);
                  setSelImg('');
                }
              } else {
                setMode(0);
                setSelImg('');
              }

              setSheetContent(s => {
                const d = { ...s };
                d.content = 'picture';
                d.snap = '70%';
                return d;
              });
            }}>
            <Text className="text-base mx-auto" style={{ color: colors.white }}>
              {translate(
                'personalLifeOverviewChart.favorite_headshot.bs_btn_update',
              )}
            </Text>
          </TouchableOpacity>
        </View>
      </BottomSheetView>
    );
  };

  const renderPictureContent = () => (
    <BottomSheetView>
      <View className="flex-row items-center border-b-2 border-textColors-border py-[12px] px-[16px]">
        <View className="flex-1">
          <TouchableOpacity
            onPress={() => {
              setSheetContent(s => {
                const d = { ...s };
                d.content = 'ago';
                d.snap = '40%';
                return d;
              });
            }}>
            <Feather
              name="chevron-left"
              size={24}
              color={colors.primary[500]}
            />
          </TouchableOpacity>
        </View>
        <Text
          className="text-base font-bold"
          style={{ color: colors.textColors.primary }}>
          {mode === 2 &&
            translate('personalLifeOverviewChart.favorite_headshot.bs_title3')}

          {mode === 1 &&
            translate('personalLifeOverviewChart.favorite_headshot.bs_title2')}
          {mode === 0 &&
            translate('personalLifeOverviewChart.favorite_headshot.bs_title1')}
        </Text>

        <View className="flex-1" />
      </View>

      <View className="border-b-2 border-textColors-border py-[12px] px-[16px]">
        {mode === 0 && (
          <TouchableOpacity
            className="mx-auto rounded-[8px] border-[1px] border-gray-100 flex-row justify-center items-center bg-[#F0F0F0]"
            style={styles.image}
            onPress={() => {
              void pickImage();
            }}>
            <Ionicons name="add" size={30} color="#FF4D4F" />
          </TouchableOpacity>
        )}

        {mode === 1 && (
          <TouchableOpacity
            className="flex-row justify-center"
            onPress={() => {
              void pickImage();
            }}>
            <Image
              // source={{ uri: getValues('picture') }}
              source={{ uri: selImg }}
              className="rounded-[8px] border-[1px] border-gray-100"
              style={styles.image}
              contentFit="cover" // 確保圖片適配
              cachePolicy="disk" // 啟用緩存
            />
          </TouchableOpacity>
        )}

        {mode === 2 && (
          <TouchableOpacity
            className="flex-row justify-center"
            onPress={() => {
              void pickImage();
            }}>
            <Image
              // source={{ uri: getValues('picture') }}
              source={{ uri: selImg }}
              className="rounded-[8px] border-[1px] border-gray-100"
              style={styles.image}
              contentFit="cover" // 確保圖片適配
              cachePolicy="disk" // 啟用緩存
            />
          </TouchableOpacity>
        )}
      </View>
      <View
        className="py-[12px] px-[16px]"
        style={{ marginBottom: insets.bottom }}>
        <TouchableOpacity
          disabled={selImg === ''}
          className={
            selImg === ''
              ? 'rounded-[6px] py-[8px] px-[20px] mb-[12px] opacity-50'
              : 'rounded-[6px] py-[8px] px-[20px] mb-[12px]'
          }
          style={{ backgroundColor: '#FF3A42' }}
          onPress={() => {
            setValue('updated_at', unixparseToISO(Date.now() / 1000));

            const gi = findGroupIndexInAgoGroup(orginalAgo);

            if (gi >= 0) {
              setValue(
                'id',
                ageGroups[gi].item.filter(obj => obj.ago == orginalAgo)[0]
                  .favorite_headshot_id,
              );
            } else {
              setValue('id', null);
            }

            setAgeGroups(oldData => {
              const newData = [...oldData];

              const groupIndex1 = findGroupIndexInAgoGroup(getValues('ago'));
              newData[groupIndex1].item = newData[groupIndex1].item.map(obj =>
                obj.ago == getValues('ago')
                  ? Object.assign(obj, {
                      favorite_headshot_id: obj.favorite_headshot_id,
                      picture: getValues('picture'),
                      ago: getValues('ago'),
                    })
                  : obj,
              );

              if (getValues('ago') !== orginalAgo) {
                const groupIndex2 = findGroupIndexInAgoGroup(orginalAgo);

                if (groupIndex2 >= 0) {
                  newData[groupIndex2].item = newData[groupIndex2].item.map(
                    obj =>
                      obj.ago == orginalAgo
                        ? {
                            picture: '',
                            ago: obj.ago,
                          }
                        : obj,
                  );
                }
              }

              return newData;
            });

            void handleSubmit(submitForm)();
            handleCloseBottomSheet();
            setOrginalAgo(0);
          }}>
          <Text className="text-base mx-auto" style={{ color: colors.white }}>
            {translate(
              'personalLifeOverviewChart.favorite_headshot.bs_btn_update',
            )}
          </Text>
        </TouchableOpacity>
      </View>
    </BottomSheetView>
  );
  const [mode, setMode] = useState<number>();
  const [userAgo, setUserAgo] = useState<number>(0);

  const getAuthGearCurrentUser = useCallback(() => {
    // setUserAgo(70)
    if (userInfo && userInfo.birthdate) {
      const ago = calculateAge(userInfo.birthdate);
      setUserAgo(ago);
    } else {
      setUserAgo(18);
    }
  }, [userInfo]);

  useEffect(() => {
    void getAuthGearCurrentUser();
    if (userAgo > 0) {
      setAgeGroups(oldData => {
        let newData = [...oldData];
        const groupIndex = findGroupIndexInAgoGroup(userAgo);
        newData = newData.map(obj =>
          obj.page === groupIndex + 1
            ? Object.assign(obj, {
                isExpanded: true,
                isLocked: false,
              })
            : obj,
        );
        newData = newData.map(obj =>
          obj.page > groupIndex + 1
            ? Object.assign(obj, {
                isLocked: true,
              })
            : obj,
        );
        newData = newData.map(obj =>
          obj.page < groupIndex + 1
            ? Object.assign(obj, {
                isLocked: false,
              })
            : obj,
        );
        return newData;
      });
    }
  }, [userAgo, getAuthGearCurrentUser, setAgeGroups]);

  useEffect(() => {
    if (data && data.length > 0) {
      setAgeGroups(() => {
        const newData = [...FHSDefaultList];
        for (const d of data) {
          const groupIndex = findGroupIndexInAgoGroup(d.ago);
          newData[groupIndex].item = newData[groupIndex].item.map(obj =>
            Number(obj.ago) === Number(d.ago)
              ? Object.assign(obj, {
                  favorite_headshot_id: d.favorite_headshot_id,
                  picture: d.picture,
                  ago: d.ago,
                })
              : obj,
          );
        }

        return newData;
      });
    } else {
      setAgeGroups([...FHSDefaultList]);
    }
  }, [data, setAgeGroups]);

  useEffect(() => {
    // Snap points
    if (keyboardHeight === 0) {
      setSheetContent(s => {
        const d = { ...s };
        d.snap = '40%';
        return d;
      });
    } else {
      setSheetContent(s => {
        const d = { ...s };
        d.snap = '80%';
        return d;
      });
    }
  }, [keyboardHeight]);
  const handleSetMode = (n: number) => {
    setMode(n);
  };
  return (
    <>
      <View style={styles.container}>
        <ScrollView
          onScroll={handleScroll}
          scrollEventThrottle={16} // 控制滾動事件頻率，16ms 一次
          contentContainerStyle={styles.scrollContainer}>
          <View style={styles.container} className="mb-[12px]">
            <Text
              className="text-[14px] font-medium mb-[12px]"
              style={{ color: colors.textColors.secondary }}>
              {translate('personalLifeOverviewChart.favorite_headshot.title')}
            </Text>
            {ageGroups
              .filter(obj => obj.page <= page)
              .map((item, index) => (
                <FavoriteHeadshotListItem
                  key={index}
                  item={item.item}
                  index={index}
                  range={item.range}
                  pid={pid}
                  readOnly={false}
                  isExpanded={item.isExpanded}
                  isLocked={item.isLocked}
                  userAgo={userAgo}
                  openOptionsBottomSheet={openOptionsBottomSheet}
                  cbSetItemAndPID={cbSetItemAndPID}
                  handleOpenBottomSheet={handleOpenBottomSheet}
                  toggleExpand={toggleExpand}
                  openFullScreen={openFullScreen}
                  handleSetMode={handleSetMode}
                />
              ))}
          </View>
          {_isLoading && !isLastPage && (
            <View className="flex-row items-center p-[20px] justify-center">
              <ActivityIndicator size="large" color="#0000ff" />
            </View>
          )}
          {isLastPage && (
            <View className="flex-row items-center p-[20px] justify-center">
              <Text>
                {translate('personalLifeOverviewChart.favorite_headshot.last')}
              </Text>
            </View>
          )}
        </ScrollView>
      </View>

      <SelectOptionListBottomSheet
        bottomSheetModalRef={OptionsBottomSheetRef.ref}
        options={getOptions()}
      />

      <BottomSheetModal
        ref={bottomSheetModalRef.ref}
        index={0}
        snapPoints={[sheetContent.snap]}
        backdropComponent={renderBackdrop}
        keyboardBehavior="interactive" // Allows bottom sheet to adjust with keyboard
        keyboardBlurBehavior="restore" // Restores position when keyboard is dismissed
        android_keyboardInputMode="adjustResize" // For Android
        enablePanDownToClose={true}
        animationConfigs={{
          duration: 300,
        }}
        enableContentPanningGesture={false}
        onDismiss={() => {
          handleCloseBottomSheet();
        }}>
        {sheetContent.content === 'ago' && renderAgoContent()}
        {sheetContent.content === 'picture' && renderPictureContent()}
      </BottomSheetModal>
    </>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.grey[50],
  },
  scrollContainer: {
    padding: 16,
  },
  whiteBackground: {
    backgroundColor: colors.white, // 白色底色
    paddingVertical: 12, // 上下 padding 12px
    marginBottom: 0, // 白色區塊之間無間距
  },

  image: {
    width: imageSize,
    height: imageSize,
  },
  icon: {
    width: 24,
    height: 24,
  },

  // 模態視窗樣式
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.9)', // 半透明黑色背景
  },
  modalBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  fullScreenImage: {
    width: '90%',
    height: '70%',
  },
  closeButton: {
    position: 'absolute',
    top: 40,
    right: 20,
  },
  tx_error: {
    color: colors.error,
  },
});
export default FavoriteHeadshot;
