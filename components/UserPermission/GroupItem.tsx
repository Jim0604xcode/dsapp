import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Checkbox } from '../ui/Checkbox';
import { PermissionGroupWithMembers } from '../../api/posts/types';
import { Entypo, Ionicons } from '@expo/vector-icons';
import { Button, colors, TouchableOpacity_ } from '../ui';
import { UserItem } from './UserItem';
import SelectOptionListBottomSheet from '../SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { usePermissionManageViewModel } from '../../viewModels/userpermission/userPermissionManageViewModel';
import { SelectOptionListBottomSheetOption } from '../SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import { translate } from '@/lib';
import { BROWSABLE_USERS_IDS } from '@/constants/buttonId/settings/postSettings/browsableUsers';
import { log } from '@/analysis/analytics';

export interface GroupItemProps {
  group: PermissionGroupWithMembers;
  isSelected: boolean;
  onSelect: () => void;
  variant: 'select' | 'manage';
  options?: SelectOptionListBottomSheetOption[];
  onPressMoreOptions?: (group: PermissionGroupWithMembers) => void;
  onPressAddUser?: (groupId: number) => void;
  moreOptionsBottomSheetRef?: React.RefObject<BottomSheetModal>;
  disabled?: boolean;
  isUserSelected?: (permissionMemberId: number) => boolean;
  onToggleUserSelection?: (permissionMemberId: number) => void;
  onToggleGroupUsers?: (groupId: number) => void;
  allUsersInGroupSelected?: boolean;
}

export const GroupItem: React.FC<GroupItemProps> = ({
  group,
  isSelected,
  onSelect,
  variant,
  options,
  onPressMoreOptions,
  onPressAddUser,
  moreOptionsBottomSheetRef,
  disabled = false,
  isUserSelected,
  onToggleUserSelection,
  onToggleGroupUsers,
  allUsersInGroupSelected = false,
}) => {
  const [isExpend, setIsExpend] = useState(false);

  const {
    handleUserMoreOptions,
    userMoreOptionsBottomSheetRef,
    getUserMoreOptions,
  } = usePermissionManageViewModel();

  const _clickToExpend = () => {
    setIsExpend(pre => !pre);
  };

  const _onPressGroupMoreOption = useCallback(() => {
    if (onPressMoreOptions) {
      log(BROWSABLE_USERS_IDS.SHOW_CATEGORY_OPTIONS);
      onPressMoreOptions(group);
    }
  }, [onPressMoreOptions, group]);

  const _onPressAddUser = () => {
    if (onPressAddUser) {
      log(BROWSABLE_USERS_IDS.ADD_BROWSABLE_USER);
      onPressAddUser(group.group.id);
    }
  };

  const userOptions = useMemo(() => {
    return getUserMoreOptions(group);
  }, [getUserMoreOptions, group]);

  // Handle group checkbox change
  const handleGroupSelect = useCallback(() => {
    if (onToggleGroupUsers) {
      onToggleGroupUsers(group.group.id);
    } else {
      onSelect();
    }
  }, [group.group.id, onSelect, onToggleGroupUsers]);

  const renderRightRowActionComponent = useMemo(() => {
    if (variant === 'select') {
      return (
        <View className="flex-row ">
          <Text className={`px-3 text-sm font-medium text-secondary`}>
            {group.members.length}
          </Text>
          <Checkbox
            checked={isSelected || allUsersInGroupSelected}
            onChange={handleGroupSelect}
            accessibilityLabel="Select group"
            disabled={disabled}
          />
        </View>
      );
    }

    return (
      <Button
        onPress={_onPressGroupMoreOption}
        rightIcon={
          <Ionicons
            name="ellipsis-horizontal"
            size={20}
            color={colors.textColors.secondary}
          />
        }
        variant="ghost"
        size="contentOnly"
        disabled={disabled}
      />
    );
  }, [
    variant,
    group.members.length,
    isSelected,
    allUsersInGroupSelected,
    handleGroupSelect,
    disabled,
    _onPressGroupMoreOption,
  ]);

  return (
    <View>
      <View style={styles.groupHeader}>
        <TouchableOpacity_
          onPress={_clickToExpend}
          style={styles.groupHeaderContent}
          disabled={disabled}>
          {isExpend ? (
            <Entypo name="chevron-thin-up" size={20} color={colors.grey[300]} />
          ) : (
            <Entypo
              name="chevron-thin-down"
              size={16}
              color={colors.grey[300]}
            />
          )}

          <Text
            className={`flex-1 pl-[12px] text-lg font-base_500 text-textColors-primary ${disabled ? 'opacity-50' : ''}`}
            style={{ maxWidth: '80%' }}>
            {group.group.group_name}
          </Text>
        </TouchableOpacity_>
        {renderRightRowActionComponent}
      </View>
      {isExpend && (
        <>
          {group.members.map(user => (
            <UserItem
              key={user.id + user.last_name}
              user={user}
              variant={variant}
              userMoreOptionsBottomSheetRef={userMoreOptionsBottomSheetRef.ref}
              onPressMoreOptions={handleUserMoreOptions}
              options={userOptions}
              group={group}
              isSelected={isUserSelected?.(user.id) ?? false}
              onSelect={onToggleUserSelection}
              showCheckbox={variant === 'select'}
            />
          ))}
          {/* {variant === 'manage' && ( */}
          <TouchableOpacity
            onPress={_onPressAddUser}
            style={styles.addUserContainer}>
            <Text className="text-base font-base_500 text-primary-500">
              {translate('permission.group.addUser')}
            </Text>
          </TouchableOpacity>
          {/* )} */}
        </>
      )}

      {moreOptionsBottomSheetRef && (
        <SelectOptionListBottomSheet
          bottomSheetModalRef={moreOptionsBottomSheetRef}
          options={options || []}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.12)',
  },
  groupHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkboxRow: {
    flexDirection: 'row',

    alignItems: 'center',
    gap: 12,
  },
  groupName: {
    paddingLeft: 12,
    fontSize: 18,
    fontWeight: '600',
    color: 'rgba(0, 0, 0, 0.84)',
  },
  count: {
    paddingHorizontal: 12,
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(0, 0, 0, 0.6)',
  },
  disabledText: {
    opacity: 0.5,
  },
  addUserContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.12)',
  },
});
