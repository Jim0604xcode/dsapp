/* eslint-disable */
import React, { useMemo, useCallback, useState } from 'react';
import { BottomSheetModal, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { TabView } from 'react-native-tab-view';
import { Alert, useWindowDimensions, View } from 'react-native';
import { SceneRendererProps, NavigationState } from 'react-native-tab-view';

import { colors, Text, TouchableOpacity_, useModal } from '@/components/ui';
import LifeMomentSelectionView from './LifeMomentSelectionView';
import LifeTrackSelectionView from './LifeTrackSelectionView';
import { router } from 'expo-router';
import { PostType } from '@/viewModels/createpost/type';
import {
  EditParams,
  useCustomPostType,
} from '@/providers/CustomPostTypeProvider';
import { translate } from '@/lib';
import { log } from '@/analysis/analytics';
import { MY_LIFE_MOMENTS_IDS } from '@/constants/buttonId/myLifeMoments';
import { ADD_LIFE_MOMENT_IDS } from '@/constants/buttonId/addLifeMoment';
import { toNumber } from 'lodash';
import { SvgImages } from '@/assets/images';
import SelectOptionListBottomSheet, {
  SelectOptionListBottomSheetOption,
} from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import { useMessage } from '@/constants/messageContext';
import { useDeleteCustomPostType } from '@/api/posts/postTypeService';
import { ApiErrorResponseModel } from '@/api';
import { useLanguage } from '@/lib/i18n/LanguageContext';

interface RouteType {
  key: string;
  title: string;
}

interface PostCreateSelectBottomSheetProps {
  bottomSheetModalRef: React.RefObject<BottomSheetModal | null>;
  dismiss?: () => void;
  entryPoint:
    | 'lifeFlow'
    | 'createPost_type_life_moment'
    | 'createPost_type_life_track'
    | '';
  changeSubType?: (subType: string) => void;
}

const PostCreateSelectBottomSheet: React.FC<
  PostCreateSelectBottomSheetProps
> = ({ bottomSheetModalRef, dismiss, entryPoint, changeSubType }) => {
  // console.log('Entry Point:', entryPoint);
  const layout = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const { showCreateCustomType } = useCustomPostType();

  const { mutate: deleteCustomPostType } = useDeleteCustomPostType();
  const { language } = useLanguage();
  // console.log('language',language)
  const routes = useMemo<RouteType[]>(
    () => [
      {
        key: 'lifeMoment',
        title: translate('post.postCreateSelectBottomSheet.lifeMomentTab'),
      },
      {
        key: 'lifeTrack',
        title: translate('post.postCreateSelectBottomSheet.lifeTrackTab'),
      },
    ],
    [language],
  );

  const handleLifeMomentSelectOption = useCallback(
    (id: string) => {
      if (id === 'AddMore') {
        log(MY_LIFE_MOMENTS_IDS.CREATE_CUSTOM_TYPE);
        showCreateCustomType(false, () => {
          // Handle success - maybe update your local state, navigate, etc.
        });
        return;
      }

      if (entryPoint === 'lifeFlow') {
        // if toNumber === NaN, id is default type
        if (isNaN(toNumber(id))) {
          log(`${ADD_LIFE_MOMENT_IDS.CREATE_LIFE_MOMENT_POST}_${id}`);
        } else {
          log(ADD_LIFE_MOMENT_IDS.CREATE_CUSTOM_LIFE_MOMENT_POST);
        }
        dismiss ? dismiss() : bottomSheetModalRef.current?.dismiss();

        router.push({
          pathname: '/(post)/createPost',
          params: {
            postType: PostType.LIFE_MOMENT,
            subType: id,
          },
        });
      } else {
        changeSubType && changeSubType(id);
        dismiss ? dismiss() : bottomSheetModalRef.current?.dismiss();
      }
    },
    [
      bottomSheetModalRef,
      showCreateCustomType,
      dismiss,
      changeSubType,
      entryPoint,
    ],
  );

  const handleLifeTrackSelectOption = useCallback(
    (id: string) => {
      if (id === 'AddMoreLifeTrack') {
        log(MY_LIFE_MOMENTS_IDS.CREATE_CUSTOM_TRACK);
        showCreateCustomType(true, () => {
          // Handle success - maybe update your local state, navigate, etc.
        });
        return;
      }

      if (entryPoint === 'lifeFlow') {
        // if toNumber === NaN, id is default type
        if (isNaN(toNumber(id))) {
          log(`${ADD_LIFE_MOMENT_IDS.CREATE_LIFE_TRACK_POST}_${id}`);
        } else {
          log(ADD_LIFE_MOMENT_IDS.CREATE_CUSTOM_LIFE_TRAJECTORY_POST);
        }
        router.push({
          pathname: '/(post)/createPost',
          params: {
            postType: PostType.LIFE_TRACK,
            subType: id,
          },
        });
        dismiss ? dismiss() : bottomSheetModalRef.current?.dismiss();
      } else {
        changeSubType && changeSubType(id);
        dismiss ? dismiss() : bottomSheetModalRef.current?.dismiss();
      }
    },
    [
      bottomSheetModalRef,
      showCreateCustomType,
      dismiss,
      entryPoint,
      changeSubType,
    ],
  );
  const optionsBottomSheetRef = useModal();
  const openOptionsBottomSheet = useCallback(() => {
    optionsBottomSheetRef.present();
  }, [optionsBottomSheetRef]);
  const [selectedItem, setSelectedItem] = useState<EditParams>();
  const handleSetSelectedItem = useCallback(
    (
      id: number,
      isLifeMoment: boolean,
      typeName: string,
      typeDescription: string,
    ) => {
      console.log('handleSetSelectedItem', isLifeMoment);
      setSelectedItem({
        id: id,
        isLifeTrack: !isLifeMoment,
        isLifeMoment: isLifeMoment,
        typeName: typeName,
        typeDescription: typeDescription,
      });
    },
    [setSelectedItem],
  );
  const renderLifeMomentSelectionView = useCallback(() => {
    // console.log('call backlanguage',language)
    return (
      <View style={{ flex: 1, backgroundColor: '#F2F1F0' }}>
        <LifeMomentSelectionView
          handleSelectOption={handleLifeMomentSelectOption}
          openOptionsBottomSheet={openOptionsBottomSheet}
          setSelectedItem={handleSetSelectedItem}
          language={language}
        />
      </View>
    );
  }, [
    handleLifeMomentSelectOption,
    handleSetSelectedItem,
    openOptionsBottomSheet,
    language,
  ]);

  const renderLifeTrackSelectionView = useCallback(() => {
    return (
      <View style={{ flex: 1, backgroundColor: '#F2F1F0' }}>
        <LifeTrackSelectionView
          handleSelectOption={handleLifeTrackSelectOption}
          openOptionsBottomSheet={openOptionsBottomSheet}
          setSelectedItem={handleSetSelectedItem}
          language={language}
        />
      </View>
    );
  }, [
    handleLifeTrackSelectOption,
    handleSetSelectedItem,
    openOptionsBottomSheet,
    language,
  ]);

  const renderScene = useCallback(
    ({ route }: { route: RouteType }) => {
      switch (route.key) {
        case 'lifeMoment':
          return renderLifeMomentSelectionView();
        case 'lifeTrack':
          return renderLifeTrackSelectionView();
        default:
          return null;
      }
    },
    [renderLifeMomentSelectionView, renderLifeTrackSelectionView],
  );

  const renderTabBar = useCallback(
    (
      props: SceneRendererProps & {
        navigationState: NavigationState<RouteType>;
      },
    ) => (
      <View className="bg-white flex-row w-full h-auto border-t-2 border-textColors-border">
        {props.navigationState.routes.map((route: RouteType, i: number) => (
          <TouchableOpacity_
            key={route.key + i + props.navigationState.index}
            className={
              'flex-1 border-b-[2px] ' +
              (props.navigationState.index === i
                ? 'border-primary-500'
                : 'border-textColors-border')
            }
            onPress={() => props.jumpTo?.(route.key)}>
            <Text
              className={
                'text-center font-bold_700 text-base py-[12px] ' +
                (props.navigationState.index === i
                  ? 'text-primary-500'
                  : 'text-grey-500')
              }>
              {route.title}
            </Text>
          </TouchableOpacity_>
        ))}
      </View>
    ),
    [],
  );

  const renderHeader = useCallback(
    () => (
      <View className="w-[281px] mx-auto px-[12px] py-[16px]">
        <Text className="font-base_500 text-base text-textColors-primary text-center">
          {translate('post.postCreateSelectBottomSheet.header')}
        </Text>
        <Text className="text-sm text-textColors-secondary font-base_500 text-center">
          {translate('post.postCreateSelectBottomSheet.desc')}
        </Text>
      </View>
    ),
    [],
  );

  function EditIcon(): React.ReactNode {
    return (
      <SvgImages.EditIcon fill={colors.grey[500]} width={20} height={20} />
    );
  }
  function DeleteIcon(): React.ReactNode {
    return <SvgImages.DeleteIcon fill={colors.error} width={20} height={20} />;
  }
  const {
    showEditCustomType,
    // isLoading: isLoadingCustomPostType,
    refetchPostTypes,
  } = useCustomPostType();
  const { showMessage } = useMessage();

  const handleDeleteType = useCallback(() => {
    {
      Alert.alert(
        translate('post.customLifePostTypeListing.confirmDeleteTitle'),
        translate('post.customLifePostTypeListing.confirmDeleteMsg'),
        [
          {
            text: translate('post.customLifePostTypeListing.cancel'),
            style: 'cancel',
          },
          {
            text: translate('post.customLifePostTypeListing.delete'),
            style: 'destructive',
            onPress: () => {
              // console.log(selectedItem)
              if (selectedItem && Number.isInteger(selectedItem.id)) {
                deleteCustomPostType(
                  {
                    id: selectedItem.id,
                    is_life_trajectory: selectedItem.isLifeTrack,
                    is_life_moment: selectedItem.isLifeMoment,
                  },
                  {
                    onSuccess: () => {
                      refetchPostTypes();
                      showMessage(
                        'success',
                        translate(
                          'post.customLifePostTypeListing.deleteSuccess',
                        ),
                      );
                    },
                    onError: error => {
                      if (
                        (error as ApiErrorResponseModel).error?.code ==
                        'ERR_PER_003'
                      ) {
                        Alert.alert(
                          translate(
                            'post.customLifePostTypeListing.error.postTypeIsUsed',
                          ),
                        );
                        return;
                      }
                      console.error('Error deleting custom post type:', error);
                      showMessage(
                        'error',
                        translate('post.customLifePostTypeListing.deleteFail'),
                      );
                    },
                  },
                );
              }
            },
          },
        ],
        { cancelable: true },
      );
    }
  }, [deleteCustomPostType, selectedItem, refetchPostTypes, showMessage]);
  const getOptions = useCallback((): SelectOptionListBottomSheetOption[] => {
    return [
      {
        id: 'edit',
        label: translate('common.moreoptions.edit'),
        leftIcon: EditIcon,
        onPress: () => {
          optionsBottomSheetRef.dismiss();
          showEditCustomType(selectedItem!, () => {
            refetchPostTypes();
            showMessage(
              'success',
              translate('post.customLifePostTypeListing.updateSuccess'),
            );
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
          handleDeleteType();
        },
      },
    ];
  }, [
    optionsBottomSheetRef,
    handleDeleteType,
    refetchPostTypes,
    selectedItem,
    showEditCustomType,
    showMessage,
  ]);

  const snapPoints = useMemo(() => ['90%'], []);

  const renderBottomSheetViewInSelectTypeMode = () => {
    return (
      <>
        <View style={{ flex: 1 }}>
          {renderHeader()}
          {entryPoint === 'createPost_type_life_moment' &&
            renderLifeMomentSelectionView()}
          {entryPoint === 'createPost_type_life_track' &&
            renderLifeTrackSelectionView()}

          {entryPoint === 'lifeFlow' && (
            <TabView
              navigationState={{ index, routes }}
              renderScene={renderScene}
              style={{ flex: 1, backgroundColor: '#F2F1F0' }}
              onIndexChange={setIndex}
              initialLayout={{ width: layout.width }}
              renderTabBar={renderTabBar}
              lazy
            />
          )}
        </View>
      </>
    );
  };
  return (
    <>
      <BottomSheetModal
        ref={bottomSheetModalRef}
        index={0}
        snapPoints={snapPoints}
        enablePanDownToClose={true}
        enableDynamicSizing={false}
        animationConfigs={{
          duration: 300,
        }}
        backdropComponent={props => <BottomSheetBackdrop {...props} />}>
        {/* <BottomSheetView> */}
        {renderBottomSheetViewInSelectTypeMode()}

        {/* </BottomSheetView> */}
      </BottomSheetModal>

      <SelectOptionListBottomSheet
        bottomSheetModalRef={optionsBottomSheetRef.ref}
        options={getOptions()}
      />
    </>
  );
};

export default PostCreateSelectBottomSheet;
