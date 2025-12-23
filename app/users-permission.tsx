/* eslint-disable */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Actions, useStoreActions, useStoreState } from 'easy-peasy';
import { PermissionsUser } from '@/api/posts/types';

import { usePermissionManageViewModel } from '../viewModels/userpermission/userPermissionManageViewModel';
import { CustomHeader } from '../components/ui/CustomHeader';
import { useNavigation } from '@react-navigation/native';
import { colors, Text, TouchableOpacity_ } from '@/components/ui';
import { Feather, MaterialIcons } from '@expo/vector-icons';
import LoadingOverlay from '@/components/LoadingOverlay';
import { StoreModel } from '@/store';
import { PermissionContent } from '@/components/UserPermission/PermissionContent';
import { useMessage } from '@/constants/messageContext';
import { translate } from '@/lib';
import { PRIVACY_IDS } from '@/constants/buttonId/privacy';
import {
  saveDraftPost,
  getDraftPostsByPostType,
} from '@/viewModels/createpost/draftService';
import { getPostTypeLabel } from '@/utils/postUtil';

const UsersPermissionScreen = () => {
  const { showMessage } = useMessage();
  const params = useLocalSearchParams<{
    view?: string;
    selectedUsers?: string;
  }>();

  const postStateManageData = useStoreState(
    (state: StoreModel) => state.postStateManage.postStateManageData,
  );
  const { setPostStateManage } = useStoreActions(
    (actions: Actions<StoreModel>) => ({
      setPostStateManage: actions.postStateManage.setPostStateManage,
    }),
  );
  const { setSelectedUsers, clearSelectedUsers } = useStoreActions(
    (actions: Actions<StoreModel>) => ({
      setSelectedUsers: actions.permission.setSelectedUsers,
      clearSelectedUsers: actions.permission.clearSelectedUsers,
    }),
  );

  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const isManageView = params.view === 'manage';

  const {
    permissionGroups,
    isLoading,
    moreOptionsBottomSheetRef,
    addGroupBottomSheetRef,
    handleGroupMoreOptions,
    handleOpenAddUserBottomSheet,
    groupMoreOptions,
    handleAddGroupSuccessCallback,
    openAddGroupBottomSheet,
    groupEditMode,
    handleRefetch,
  } = usePermissionManageViewModel();

  const navigation = useNavigation();

  const getSelectedUserObjects = useCallback(
    (selectedIds: number[]): PermissionsUser[] => {
      const selectedUserObjects: PermissionsUser[] = [];
      permissionGroups.forEach(group => {
        group.members.forEach((user: PermissionsUser) => {
          if (selectedIds.includes(Number(user.id))) {
            selectedUserObjects.push(user);
          }
        });
      });
      return selectedUserObjects;
    },
    [permissionGroups],
  );

  const handleFinishSelection = useCallback(
    (selectedIds: number[]) => {
      const selectedUserObjects = getSelectedUserObjects(selectedIds);
      setSelectedUsers(selectedUserObjects);

      router.back();
    },
    [getSelectedUserObjects, setSelectedUsers, isManageView /*, editPostData*/],
  );

  const handleSaveButtonPress = useCallback(
    async (selectedIds: number[]) => {
      if (postStateManageData?.postType) {
        const drafts = await getDraftPostsByPostType([
          postStateManageData.postType,
        ]);
        if (
          drafts.length >= 10 &&
          postStateManageData?.draftPostId != undefined
        ) {
          let postTypeLabel = getPostTypeLabel(postStateManageData.postType);
          showMessage(
            'error',
            translate('post.myDraftList.draftLimit', {
              type: postTypeLabel,
            }),
            translate('post.myDraftList.draftLimitTitle'),
          );
          return;
        }
      }
      const selectedUserObjects = getSelectedUserObjects(selectedIds);
      setSelectedUsers(selectedUserObjects);
      if (
        postStateManageData &&
        postStateManageData.postType &&
        postStateManageData.formValues
      ) {
        const _draftPostId = postStateManageData.draftPostId;
        void saveDraftPost(
          postStateManageData.postType,
          postStateManageData.formValues,
          postStateManageData.subType,
          _draftPostId,
          selectedUserObjects,
        ).then(draftPostId => {
          if (draftPostId && draftPostId !== _draftPostId) {
            setPostStateManage({
              ...postStateManageData,
              draftPostId: draftPostId,
            });
          }
          showMessage('success', translate('post.createPost.saveDraftSuccess'));
        });
      }
    },
    [
      getSelectedUserObjects,
      setSelectedUsers,
      postStateManageData,
      showMessage,
    ],
  );

  const updateSelectedUserIds = useCallback((ids: number[]) => {
    setSelectedUserIds(ids);
  }, []);

  const _selectedTotalUser = useMemo(() => {
    return selectedUserIds.length;
  }, [selectedUserIds]);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    handleRefetch();
  }, [handleRefetch]);

  useEffect(() => {
    if (!isLoading && refreshing) {
      setRefreshing(false);
    }
  }, [isLoading, refreshing]);

  useEffect(() => {
    if (params.selectedUsers) {
      try {
        const preSelectedUsers = JSON.parse(
          params.selectedUsers,
        ) as PermissionsUser[];

        const preSelectedIds = preSelectedUsers.map((user: PermissionsUser) =>
          Number(user.id),
        );
        setSelectedUserIds(preSelectedIds);
      } catch (error) {
        // showMessage('error', 'Error parsing pre-selected users:' + error);
        console.error('Error parsing pre-selected users:', error);
      }
    }
  }, [params.selectedUsers]);

  useEffect(() => {
    return () => {
      if (isManageView) {
        clearSelectedUsers();
      }
    };
  }, [isManageView, clearSelectedUsers]);

  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          title={
            isManageView
              ? translate('permission.group.manageUser')
              : translate('permission.group.browseUser')
          }
          showBackButton
          onBackPress={() => router.back()}
          rightComponents={
            isManageView
              ? []
              : [
                  <TouchableOpacity_
                    eventId={PRIVACY_IDS.SUBMIT}
                    key="finish"
                    onPress={() => handleFinishSelection(selectedUserIds)}>
                    <Text className="text-lg font-base_500 text-primary-400">
                      {translate('permission.addUser.complete')}
                      {_selectedTotalUser ? ` (${_selectedTotalUser})` : ''}
                    </Text>
                  </TouchableOpacity_>,
                ]
          }
        />
      ),
    });
  }, [
    navigation,

    isManageView,
    _selectedTotalUser,
    selectedUserIds,
    handleFinishSelection,
  ]);

  return (
    <View style={styles.container}>
      <LoadingOverlay visible={isLoading}></LoadingOverlay>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl
            refreshing={refreshing || isLoading}
            onRefresh={handleRefresh}
            colors={[colors.primary[500]]}
            tintColor={colors.primary[500]}
          />
        }>
        <PermissionContent
          permissionGroups={permissionGroups}
          isManageView={isManageView}
          groupMoreOptions={groupMoreOptions}
          handleGroupMoreOptions={handleGroupMoreOptions}
          handleOpenAddUserBottomSheet={handleOpenAddUserBottomSheet}
          moreOptionsBottomSheetRef={moreOptionsBottomSheetRef.ref}
          addGroupBottomSheetRef={addGroupBottomSheetRef.ref}
          openAddGroupBottomSheet={openAddGroupBottomSheet}
          handleAddGroupSuccessCallback={handleAddGroupSuccessCallback}
          onFinishSelection={handleFinishSelection}
          onUpdateSelectedUsers={updateSelectedUserIds}
          initialSelectedUserIds={selectedUserIds}
          groupEditMode={groupEditMode}
        />
      </ScrollView>

      {!isManageView && (
        <TouchableOpacity_
          className="absolute top-2 right-4 bg-primary-500/70 rounded-full p-2 shadow-lg"
          onPress={() => {
            handleSaveButtonPress(selectedUserIds);
          }}>
          <MaterialIcons name="save" size={20} color="white" />
        </TouchableOpacity_>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F1F0',
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default UsersPermissionScreen;
