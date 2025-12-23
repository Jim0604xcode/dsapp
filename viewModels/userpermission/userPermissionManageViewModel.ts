import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  useGetPermissionsGroups,
  useAddUserToPermissionGroup,
  useRemoveUserFromPermissionGroup,
  useUpdatePermissionGroup,
  useDeletePermissionGroup,
} from '@/api/posts/permissionServices';
import { PermissionsUser, PermissionGroupWithMembers } from '@/api/posts/types';
import { Alert } from 'react-native';
import { SvgImages } from '@/assets/images';
import { colors, useModal } from '@/components/ui';
import { SelectOptionListBottomSheetOption } from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import { useAddUserBottomSheet } from '@/providers/AddUserBottomSheetProvider';
import { translate } from '@/lib';
import { BROWSABLE_USERS_IDS } from '@/constants/buttonId/settings/postSettings/browsableUsers';
import { log, logError } from '@/analysis/analytics';
import { useRouter } from 'expo-router';
import SCREENS from '@/constants/screens';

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

function UserEditIcon() {
  return SvgImages.EditIcon({
    fill: colors.textColors.secondary,
    width: 20,
    height: 20,
  });
}

function UserDeleteIcon() {
  return SvgImages.DeleteIcon({
    fill: colors.error,
    width: 20,
    height: 20,
  });
}

export function usePermissionManageViewModel() {
  const router = useRouter();

  const [selectedMoreOptionsGroup, setSelectedMoreOptionsGroup] =
    useState<PermissionGroupWithMembers | null>(null);

  const [selectedUser, setSelectedUser] = useState<PermissionsUser | null>(
    null,
  );

  const [groupEditMode, setGroupEditMode] = useState<{
    mode: 'add' | 'edit';
    group?: PermissionGroupWithMembers;
  }>({
    mode: 'add',
  });

  const moreOptionsBottomSheetRef = useModal();
  const userMoreOptionsBottomSheetRef = useModal();
  const addGroupBottomSheetRef = useModal();

  //TODO: No idea why cannot trigger bottom sheet on handleEditGroup function. So used Provided tamp fix
  const { openAddUserBottomSheet } = useAddUserBottomSheet();

  const {
    data: permissionsData,
    isLoading: isLoadingGroups,
    isFetching: isFetchingGroups,
    refetch,
    error: errorGroups,
  } = useGetPermissionsGroups();
  const addUserToGroup = useAddUserToPermissionGroup();
  const removeUserFromGroup = useRemoveUserFromPermissionGroup();
  const updateGroup = useUpdatePermissionGroup();
  const deleteGroup = useDeletePermissionGroup();

  useEffect(() => {
    if (errorGroups) {
      console.error(
        'user permission manage useGetPermissionsGroups error: ',
        errorGroups,
      );
      logError(
        'user permission manage useGetPermissionsGroups error: ' +
          JSON.stringify(errorGroups),
      );
    }
  }, [errorGroups]);

  // Single loading state for the entire screen
  const isLoading = useMemo(
    () =>
      isLoadingGroups ||
      addUserToGroup.isPending ||
      removeUserFromGroup.isPending ||
      updateGroup.isPending ||
      deleteGroup.isPending ||
      isFetchingGroups,
    [
      isLoadingGroups,
      addUserToGroup.isPending,
      removeUserFromGroup.isPending,
      updateGroup.isPending,
      deleteGroup.isPending,
      isFetchingGroups,
    ],
  );

  const permissionGroups = useMemo(() => {
    return permissionsData?.groups || [];
  }, [permissionsData]);

  const handleAddGroupSuccessCallback = useCallback(() => {
    void refetch();
  }, [refetch]);

  const handleEditGroup = useCallback(
    (group: PermissionGroupWithMembers) => {
      setGroupEditMode({
        mode: 'edit',
        group,
      });
      setTimeout(() => {
        addGroupBottomSheetRef.present();
      }, 100);
    },
    [addGroupBottomSheetRef],
  );

  const handleDeleteGroup = useCallback(
    (group: PermissionGroupWithMembers) => {
      Alert.alert(
        translate('errors.permission.deleteGroup.title'),
        translate('errors.permission.deleteGroup.message', {
          groupName: group.group.group_name,
        }),
        [
          {
            text: translate('errors.alert.cancel'),
            style: 'cancel',
          },
          {
            text: translate('errors.alert.delete'),
            style: 'destructive',
            onPress: () => {
              void (async () => {
                try {
                  await deleteGroup.mutateAsync({ id: group.group.id });
                  moreOptionsBottomSheetRef.dismiss();
                  void refetch();
                } catch (error) {
                  console.error('Error deleting group:', error);
                  Alert.alert(
                    translate('errors.title'),
                    translate('errors.permission.deleteGroup.errorDelete'),
                  );
                }
              })();
            },
          },
        ],
        { cancelable: true },
      );
    },
    [deleteGroup, moreOptionsBottomSheetRef, refetch],
  );

  const handleEditUser = useCallback(
    (user: PermissionsUser, userGroup: PermissionGroupWithMembers) => {
      setSelectedUser(user);
      if (userGroup) {
        userMoreOptionsBottomSheetRef.dismiss();
        openAddUserBottomSheet({
          groupId: userGroup.group.id,
          user: user,
          mode: 'edit',
          onSuccess: () => {
            void refetch();
          },
          onAddUser: () => {},
        });
      } else {
        console.error('Error: User not found in any group');
        Alert.alert(
          translate('errors.title'),
          translate('errors.permission.editUser.errorNotFound'),
        );
      }
    },
    [openAddUserBottomSheet, refetch, userMoreOptionsBottomSheetRef],
  );

  const _handleEditUser = useCallback(
    (user: PermissionsUser, group: PermissionGroupWithMembers) => {
      log(BROWSABLE_USERS_IDS.USER_OPTIONS.EDIT);
      handleEditUser(user, group);
    },
    [handleEditUser],
  );

  const handleDeleteUser = useCallback(
    (user: PermissionsUser, groupId: number) => {
      Alert.alert(
        translate('errors.permission.deleteUser.title'),
        translate('errors.permission.deleteUser.message', {
          userName: `${user.last_name}${user.first_name}`,
        }),
        [
          {
            text: translate('errors.alert.cancel'),
            style: 'cancel',
          },
          {
            text: translate('errors.alert.delete'),
            style: 'destructive',
            onPress: () => {
              void (async () => {
                try {
                  await removeUserFromGroup.mutateAsync({
                    group_id: groupId,
                    phone_number_prefix: user.phone_number_prefix,
                    phone_number: user.phone_number,
                  });
                  userMoreOptionsBottomSheetRef.dismiss();
                  void refetch();
                } catch (error) {
                  console.error('Error deleting user:', error);
                  Alert.alert(
                    translate('errors.title'),
                    translate('errors.permission.deleteUser.errorDelete'),
                  );
                }
              })();
            },
          },
        ],
        { cancelable: true },
      );
    },
    [removeUserFromGroup, userMoreOptionsBottomSheetRef, refetch],
  );

  const _handleDeleteUser = useCallback(
    (user: PermissionsUser, groupId: number) => {
      log(BROWSABLE_USERS_IDS.USER_OPTIONS.DELETE);
      handleDeleteUser(user, groupId);
    },
    [handleDeleteUser],
  );

  const handleUserMoreOptions = useCallback(
    (user: PermissionsUser) => {
      setSelectedUser(user);
      userMoreOptionsBottomSheetRef.present();
    },
    [userMoreOptionsBottomSheetRef],
  );

  const handleGroupMoreOptions = useCallback(
    (group: PermissionGroupWithMembers) => {
      log(BROWSABLE_USERS_IDS.SHOW_CATEGORY_OPTIONS);
      setSelectedMoreOptionsGroup(group);
      moreOptionsBottomSheetRef.present();
    },
    [moreOptionsBottomSheetRef],
  );

  const handleOpenAddUserBottomSheet = useCallback(
    (groupId: number) => {
      openAddUserBottomSheet({
        groupId: groupId,
        mode: 'add',
        onSuccess: () => {
          void refetch();
        },
        onAddUser: () => {},
      });
    },
    [openAddUserBottomSheet, refetch],
  );

  const openAddGroupBottomSheet = useCallback(() => {
    setGroupEditMode({
      mode: 'add',
    });
    if (
      addGroupBottomSheetRef &&
      typeof addGroupBottomSheetRef.present === 'function'
    ) {
      addGroupBottomSheetRef.present();
    } else {
      console.warn(
        'addGroupBottomSheetRef cannot present',
        addGroupBottomSheetRef,
      );
    }
  }, [addGroupBottomSheetRef]);

  const getGroupMoreOptions =
    useCallback((): SelectOptionListBottomSheetOption[] => {
      if (!selectedMoreOptionsGroup) return [];

      return [
        {
          id: 'edit',
          label: translate('common.moreoptions.edit'),
          leftIcon: EditIcon,
          onPress: () => {
            log(BROWSABLE_USERS_IDS.CATEGORY_OPTIONS.EDIT);
            moreOptionsBottomSheetRef.dismiss();
            handleEditGroup(selectedMoreOptionsGroup);
          },
        },
        {
          id: 'delete',
          label: translate('common.moreoptions.delete'),
          leftIcon: DeleteIcon,
          textColor: colors.error,
          onPress: () => {
            log(BROWSABLE_USERS_IDS.CATEGORY_OPTIONS.DELETE);
            moreOptionsBottomSheetRef.dismiss();
            handleDeleteGroup(selectedMoreOptionsGroup);
          },
        },
      ];
    }, [
      handleEditGroup,
      handleDeleteGroup,
      moreOptionsBottomSheetRef,
      selectedMoreOptionsGroup,
    ]);

  const getUserMoreOptions = useCallback(
    (
      group: PermissionGroupWithMembers,
    ): SelectOptionListBottomSheetOption[] => {
      if (!selectedUser) return [];
      return [
        {
          id: 'manageUser',
          label: translate('common.moreoptions.manageUser'),
          leftIcon: EditIcon,
          onPress: () => {
            userMoreOptionsBottomSheetRef.dismiss();
            log(BROWSABLE_USERS_IDS.CATEGORY_OPTIONS.USER_MANAGEMENT);
            router.push({
              pathname: SCREENS.MANAGE_USER as string, // 动态路由
              params: {
                permissionGroups: JSON.stringify(permissionGroups),
                selectedUser: JSON.stringify(selectedUser),
              }, // 明确传递 id 参数
            });
          },
        },
        {
          id: 'edit',
          label: translate('common.moreoptions.edit'),
          leftIcon: UserEditIcon,
          onPress: () => _handleEditUser(selectedUser, group),
        },
        {
          id: 'delete',
          label: translate('common.moreoptions.delete'),
          leftIcon: UserDeleteIcon,
          textColor: colors.error,
          onPress: () => _handleDeleteUser(selectedUser, group.group.id),
        },
      ];
    },
    [
      selectedUser,
      _handleDeleteUser,
      _handleEditUser,
      permissionGroups,
      router,
      userMoreOptionsBottomSheetRef,
    ],
  );

  const groupMoreOptions = useMemo(
    () => getGroupMoreOptions(),
    [getGroupMoreOptions],
  );

  const handleRefetch = useCallback(() => {
    void refetch()
      .then(() => {
        console.log('refetch success');
      })
      .catch(error => {
        console.error('user permission manage refetch error: ', error);
        logError(
          'user permission manage refetch error: ' + JSON.stringify(error),
        );
      });
  }, [refetch]);

  return {
    // state
    permissionGroups,
    isLoading,
    moreOptionsBottomSheetRef,
    userMoreOptionsBottomSheetRef,
    addGroupBottomSheetRef,
    groupMoreOptions,
    groupEditMode,

    // methods
    handleAddGroupSuccessCallback,
    handleEditGroup,
    handleDeleteGroup,
    handleGroupMoreOptions,
    handleUserMoreOptions,
    handleOpenAddUserBottomSheet,
    openAddGroupBottomSheet,
    refetch,
    getUserMoreOptions,
    handleRefetch,
  };
}
