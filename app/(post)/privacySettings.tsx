import React, { useEffect, useCallback } from 'react';
import { View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from 'expo-router';
import { FontAwesome5, MaterialIcons, FontAwesome6 } from '@expo/vector-icons';
import { usePrivacySettingsViewModel } from '@/viewModels/createpost/privacySettingsViewModel';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { colors, Text, TouchableOpacity_ } from '@/components/ui';
import { translate } from '@/lib';
import { useLoading } from '@/constants/loadingContext';
import { PostType } from '@/viewModels/createpost/type';
import { SvgImages } from '@/assets/images';
import { useMessage } from '@/constants/messageContext';
import {
  saveDraftPost,
  getDraftPostsByPostType,
} from '@/viewModels/createpost/draftService';
import { Actions, useStoreActions, useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import { getPostTypeLabel } from '@/utils/postUtil';

function CalendarIcon() {
  return SvgImages.Calendar({
    fill: colors.grey[500],
    width: 16,
    height: 16,
  });
}
function ArrowDownIcon() {
  return SvgImages.SortDown({
    fill: colors.grey[600],
    width: 12,
    height: 12,
  });
}

export default function PrivacySettingsScreen() {
  const navigation = useNavigation();

  const {
    privacyOption,
    isLoading,
    selectedUsers,
    setPrivacyOption,
    handleFinish,
    openUserSelector,
    getNavigationTitle,
    postType,
    onPressReadDate,
    whenCanReadThePost,
  } = usePrivacySettingsViewModel();
  const { setLoading } = useLoading();

  const { showMessage } = useMessage();

  const postStateManageData = useStoreState(
    (state: StoreModel) => state.postStateManage.postStateManageData,
  );
  const { setPostStateManage } = useStoreActions(
    (actions: Actions<StoreModel>) => ({
      setPostStateManage: actions.postStateManage.setPostStateManage,
    }),
  );

  const { setSelectedUsers } = useStoreActions(
    (actions: Actions<StoreModel>) => ({
      setSelectedUsers: actions.permission.setSelectedUsers,
    }),
  );

  useEffect(() => {
    setLoading(isLoading);
  }, [isLoading, setLoading]);

  const setNavigationOption = useCallback(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          title={getNavigationTitle}
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            <Text key="next">
              {' '}
              {isLoading
                ? translate('privacySettings.loading')
                : translate('privacySettings.publish')}
            </Text>,
          ]}
          showRightButtonPressAble={true}
          onRightPress={() => {
            void handleFinish();
          }}
        />
      ),
    });
  }, [navigation, isLoading, getNavigationTitle, handleFinish]);

  // 初始化导航选项
  useEffect(() => {
    setNavigationOption();
  }, [setNavigationOption]);

  const handleSavePress = useCallback(() => {
    if (!postStateManageData?.postType || !postStateManageData?.formValues) {
      return;
    }

    const postType = postStateManageData.postType;

    // run async work but do not return a Promise from the handler (avoid lint error)
    void (async () => {
      try {
        const drafts = await getDraftPostsByPostType([postType]);
        if (
          drafts.length >= 10 &&
          postStateManageData?.draftPostId != undefined
        ) {
          const postTypeLabel = getPostTypeLabel(postType);
          showMessage(
            'error',
            translate('post.myDraftList.draftLimit', { type: postTypeLabel }),
            translate('post.myDraftList.draftLimitTitle'),
          );
          return;
        }

        if (!postStateManageData?.formValues) {
          showMessage('error', translate('post.createPost.saveDraftFail'));
          return;
        }
        const _draftPostId = postStateManageData.draftPostId;
        void saveDraftPost(
          postType,
          postStateManageData.formValues,
          postStateManageData?.subType,
          _draftPostId,
          privacyOption === 'private' ? [] : selectedUsers,
        ).then(draftPostId => {
          if (draftPostId && draftPostId !== _draftPostId) {
            setPostStateManage({
              ...postStateManageData,
              draftPostId: draftPostId,
            });
          }
          showMessage('success', translate('post.createPost.saveDraftSuccess'));
        });
      } catch (error) {
        console.error('Error saving draft:', error);
        showMessage('error', translate('post.createPost.saveDraftFail'));
      } finally {
        // update the selected users in the global state as well
        setSelectedUsers(privacyOption === 'private' ? [] : selectedUsers);
      }
    })();
  }, [
    postStateManageData,
    privacyOption,
    selectedUsers,
    setSelectedUsers,
    setPostStateManage,
    showMessage,
  ]);

  const renderSayToYouPrivacySection = () => {
    return (
      <>
        <View className="flex-row items-center py-3 px-4">
          <CalendarIcon />
          <View className="flex-col pl-[12px]">
            <Text className="text-base font-bold_500  text-textColors-primary">
              {translate('privacySettings.whenCanReadThePost')}
            </Text>
            <Text className="text-sm  text-textColors-primary">
              {translate('privacySettings.whenCanReadThePostDesc')}
            </Text>
          </View>
        </View>
        <Text className="text-sn font-bold_500 pt-[12px] text-textColors-primary">
          {translate('privacySettings.whenCanReadThePost')}
        </Text>
        <TouchableOpacity_
          className="flex-row justify-between items-center py-3 px-4 rounded-md mt-4 mb-4 bg-white border border-textColors-border shadow-sm"
          onPress={onPressReadDate}>
          <View>
            <Text className="text-sm font-medium text-textColors-primary">
              {whenCanReadThePost
                ? whenCanReadThePost.format('YYYY-MM-DD')
                : translate('privacySettings.whenCanReadThePostPlaceholder')}
            </Text>
          </View>
          <View className="flex-row items-center">
            <ArrowDownIcon />
          </View>
        </TouchableOpacity_>
        <TouchableOpacity_
          className="flex-row justify-between items-center py-3 px-4 rounded-md mt-4 mb-4 bg-white border border-textColors-border shadow-sm"
          onPress={openUserSelector}>
          <View>
            <Text className="text-sm font-medium text-textColors-primary">
              {translate('privacySettings.userSelector')}
            </Text>
          </View>
          <View className="flex-row items-center">
            <Text className="text-sm text-textColors-secondary mr-2">
              {selectedUsers.length}
            </Text>
            <MaterialIcons
              name="chevron-right"
              size={24}
              color={colors.grey[300]}
            />
          </View>
        </TouchableOpacity_>
      </>
    );
  };

  const renderCommonPrivacySection = () => {
    return (
      <>
        {/* Private option */}
        <TouchableOpacity_
          className="flex-row items-center py-3 px-4 border-b border-textColors-border"
          onPress={() => setPrivacyOption('private')}>
          <FontAwesome5
            name="lock"
            size={16}
            color={colors.grey[500]}
            className="mr-3"
          />
          <View className="flex-1">
            <Text className="text-base font-medium text-textColors-primary mb-1">
              {translate('privacySettings.private')}
            </Text>
            <Text className="text-sm font-medium text-textColors-secondary">
              {translate('privacySettings.privateDesc')}
            </Text>
          </View>
          {privacyOption === 'private' ? (
            <FontAwesome6
              name="check"
              size={18}
              color={colors.primary[500]}
              className="ml-1"
            />
          ) : (
            <View className="w-5 h-5" />
          )}
        </TouchableOpacity_>

        {/* Specific users option */}
        <TouchableOpacity_
          className="flex-row items-center py-3 px-4 border-b border-textColors-border"
          onPress={() => setPrivacyOption('specificUsers')}>
          <FontAwesome5
            name="user-friends"
            size={16}
            color={colors.grey[500]}
            className="mr-3"
          />
          <View className="flex-1">
            <Text className="text-base font-medium text-textColors-primary mb-1">
              {translate('privacySettings.specificUsers')}
            </Text>
            <Text className="text-sm font-medium text-textColors-secondary">
              {translate('privacySettings.specificUsersDesc')}
            </Text>
          </View>
          {privacyOption === 'specificUsers' ? (
            <FontAwesome6
              name="check"
              size={18}
              color={colors.textColors.primary[500]}
              className="ml-1"
            />
          ) : (
            <View className="w-5 h-5" />
          )}
        </TouchableOpacity_>

        {/* User selector (only shown if specificUsers is selected) */}
        {privacyOption === 'specificUsers' && (
          <TouchableOpacity_
            className="flex-row justify-between items-center py-3 px-4 rounded-md mt-4 mb-4 bg-white border border-textColors-border shadow-sm"
            onPress={openUserSelector}>
            <View>
              <Text className="text-sm font-medium text-textColors-primary">
                {translate('privacySettings.userSelector')}
              </Text>
            </View>
            <View className="flex-row items-center">
              <Text className="text-sm text-textColors-secondary mr-2">
                {selectedUsers.length}
              </Text>
              <MaterialIcons
                name="chevron-right"
                size={24}
                color={colors.grey[300]}
              />
            </View>
          </TouchableOpacity_>
        )}
      </>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F2F1F0]" edges={['top']}>
      <ScrollView className="flex-1 px-4 pt-4">
        <View className="bg-white rounded-lg p-4 pb-0 mb-4 shadow-md">
          <Text className="text-lg font-semibold text-textColors-primary mb-4">
            {translate('privacySettings.permissionTitle')}
          </Text>
          {postType === PostType.SAY_TO_YOU && renderSayToYouPrivacySection()}
          {postType !== PostType.SAY_TO_YOU && renderCommonPrivacySection()}
        </View>
      </ScrollView>

      <TouchableOpacity_
        className="absolute top-2 right-4 bg-primary-500/70 rounded-full p-2 shadow-lg"
        onPress={handleSavePress}>
        <MaterialIcons name="save" size={20} color="white" />
      </TouchableOpacity_>
    </SafeAreaView>
  );
}
