import React, { useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Button } from '../ui/Button';
import { Checkbox } from '../ui/Checkbox';
import { GroupItem } from './GroupItem';
import { PermissionGroupWithMembers } from '../../api/posts/types';
import { colors } from '../ui';
import { AntDesign } from '@expo/vector-icons';
import { SelectOptionListBottomSheetOption } from '../SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import AddUserGroupBottomSheet from './AddUserGroupBottomSheet';
import { usePermissionSelect } from '@/viewModels/userpermission/usePermissionSelect';
import { translate } from '@/lib';
import { BROWSABLE_USERS_IDS } from '@/constants/buttonId/settings/postSettings/browsableUsers';
import { log } from '@/analysis/analytics';

export interface PermissionContentProps {
  isManageView: boolean;
  groupMoreOptions: SelectOptionListBottomSheetOption[];
  handleGroupMoreOptions: (group: PermissionGroupWithMembers) => void;
  moreOptionsBottomSheetRef: React.RefObject<BottomSheetModal>;
  addGroupBottomSheetRef: React.RefObject<BottomSheetModal>;
  openAddGroupBottomSheet: () => void;
  handleOpenAddUserBottomSheet: (groupId: number) => void;
  permissionGroups: PermissionGroupWithMembers[];
  onFinishSelection?: (selectedUserIds: number[]) => void;
  handleAddGroupSuccessCallback: () => void;
  onUpdateSelectedUsers?: (selectedUserIds: number[]) => void;
  initialSelectedUserIds?: number[];
  groupEditMode: {
    mode: 'add' | 'edit';
    group?: PermissionGroupWithMembers;
  };
}

export const PermissionContent: React.FC<PermissionContentProps> = ({
  permissionGroups,
  openAddGroupBottomSheet,
  handleOpenAddUserBottomSheet,
  isManageView,
  groupMoreOptions,
  handleGroupMoreOptions,
  moreOptionsBottomSheetRef,
  addGroupBottomSheetRef,
  handleAddGroupSuccessCallback,
  onUpdateSelectedUsers,
  initialSelectedUserIds = [],
  groupEditMode,
}) => {
  const {
    setPermissionGroups,
    toggleUserSelection,
    selectAllUsers,
    unselectAllUsers,
    isUserSelected,
    selectedUsersCount,
    allUsersSelected,
    toggleGroupUsers,
    isGroupSelected,
    areAllUsersInGroupSelected,
    getSelectedUserIds,
  } = usePermissionSelect(permissionGroups, initialSelectedUserIds);

  React.useEffect(() => {
    setPermissionGroups(permissionGroups);
  }, [permissionGroups, setPermissionGroups]);

  React.useEffect(() => {
    if (onUpdateSelectedUsers) {
      onUpdateSelectedUsers(getSelectedUserIds());
    }
  }, [selectedUsersCount, onUpdateSelectedUsers, getSelectedUserIds]);

  const _handleOpenAddGroupBottomSheet = useCallback(() => {
    log(BROWSABLE_USERS_IDS.CREATE_CATEGORY);
    openAddGroupBottomSheet();
  }, [openAddGroupBottomSheet]);

  const renderAddGroupComponent = useMemo(() => {
    return (
      <>
        <View style={styles.addGroupInputContainer}>
          <Button
            label={translate('permission.addGroup.title')}
            onPress={_handleOpenAddGroupBottomSheet}
            className="bg-white px-[20px] py-[8px]"
            textClassName="color-grey-800"
            size="contentOnly"
            leftIcon={
              <AntDesign name="plus" size={16} color={colors.grey[600]} />
            }
            disabled={false}
          />
        </View>
        <AddUserGroupBottomSheet
          mode={groupEditMode.mode}
          group={groupEditMode.group}
          bottomSheetModalRef={addGroupBottomSheetRef}
          onSuccess={handleAddGroupSuccessCallback}
        />
      </>
    );
  }, [
    _handleOpenAddGroupBottomSheet,
    addGroupBottomSheetRef,
    handleAddGroupSuccessCallback,
    groupEditMode,
  ]);

  return (
    <View style={styles.container}>
      <View className="flex-row items-start mb-3">
        <View className="w-4/5 pr-2">
          <Text className="text-sm font-base_500 text-textColors-secondary">
            {isManageView
              ? translate('permission.content.editTip')
              : translate('permission.content.whoCanView')}
          </Text>
        </View>
        {/* <View className="w-1/5 items-end">
          <TouchableOpacity onPress={handleRefetch}>
            <Feather
              name="refresh-cw"
              size={20}
              color={colors.textColors.secondary}
            />
          </TouchableOpacity>
        </View> */}
      </View>
      <View style={styles.groupsList}>
        {!isManageView && (
          <TouchableOpacity
            style={styles.groupItem}
            onPress={() =>
              allUsersSelected ? unselectAllUsers() : selectAllUsers()
            }>
            <View style={styles.groupHeader}>
              <Text className="text-lg font-base_500 text-textColors-primary">
                {translate('permission.content.selectAll')}
              </Text>
              <Checkbox
                checked={allUsersSelected}
                onChange={() =>
                  allUsersSelected ? unselectAllUsers() : selectAllUsers()
                }
                accessibilityLabel="Select all users"
                disabled={false}
              />
            </View>
          </TouchableOpacity>
        )}

        {permissionGroups.map(group => (
          <View key={group.group.id} style={styles.groupItem}>
            <GroupItem
              group={group}
              isSelected={isGroupSelected(group.group.id)}
              onSelect={() => toggleGroupUsers(group.group.id)}
              variant={isManageView ? 'manage' : 'select'}
              options={groupMoreOptions}
              onPressMoreOptions={handleGroupMoreOptions}
              onPressAddUser={handleOpenAddUserBottomSheet}
              moreOptionsBottomSheetRef={moreOptionsBottomSheetRef}
              disabled={false}
              isUserSelected={isUserSelected}
              onToggleUserSelection={toggleUserSelection}
              onToggleGroupUsers={toggleGroupUsers}
              allUsersInGroupSelected={areAllUsersInGroupSelected(
                group.group.id,
              )}
            />
          </View>
        ))}
        {renderAddGroupComponent}
        {/* {isManageView ? (
          renderAddGroupComponent
        ) : (
          <Text className="text-center text-grey-500 text-base my-4">
            {translate('permission.reminder.addContact')}
          </Text>
        )} */}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    marginBottom: 16,
  },

  groupsList: {
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 5,
  },
  groupItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.12)',
    marginBottom: 12,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  addGroupInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});
