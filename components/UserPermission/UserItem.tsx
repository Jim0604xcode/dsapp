import React, { useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { Checkbox } from '../ui/Checkbox';
import {
  PermissionGroupWithMembers,
  PermissionsUser,
} from '../../api/posts/types';
import { Button, colors, TouchableOpacity_ } from '../ui';
import { Ionicons } from '@expo/vector-icons';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import SelectOptionListBottomSheet from '../SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import { SelectOptionListBottomSheetOption } from '../SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import { log } from '@/analysis/analytics';
import { BROWSABLE_USERS_IDS } from '@/constants/buttonId/settings/postSettings/browsableUsers';
import { translate } from '@/lib/i18n';

export interface UserItemProps {
  user: PermissionsUser;
  group?: PermissionGroupWithMembers;
  isSelected?: boolean;
  onSelect: ((permissionMemberId: number) => void) | undefined;
  showCheckbox?: boolean;
  variant?: 'select' | 'manage';
  userMoreOptionsBottomSheetRef?: React.RefObject<BottomSheetModal>;
  onPressMoreOptions?: (
    user: PermissionsUser,
    group: PermissionGroupWithMembers,
  ) => void;
  options?: SelectOptionListBottomSheetOption[];
}

export const UserItem = ({
  user,
  group,
  isSelected = false,
  onSelect,
  showCheckbox = false,
  variant = 'select',
  userMoreOptionsBottomSheetRef,
  onPressMoreOptions,
  options = [],
}: UserItemProps) => {
  const _onPressUserMoreOption = useCallback(() => {
    if (onPressMoreOptions && group) {
      log(BROWSABLE_USERS_IDS.SHOW_USER_OPTIONS);
      onPressMoreOptions(user, group);
    }
  }, [onPressMoreOptions, group, user]);

  const handleCheckboxChange = useCallback(() => {
    if (onSelect && user && user.id) {
      onSelect(user.id);
    }
  }, [onSelect, user]);

  const onRowPress = useCallback(() => {
    if (variant === 'select' && showCheckbox) {
      handleCheckboxChange();
    } else {
      _onPressUserMoreOption();
    }
  }, [variant, showCheckbox, handleCheckboxChange, _onPressUserMoreOption]);

  const onPressInfo = useCallback(() => {
    Alert.alert(
      translate('permission.user_not_registered.info'),
      translate('permission.user_not_registered.message'),
    );
  }, []);

  const renderRightRowActionComponent = useMemo(() => {
    if (variant === 'select' && showCheckbox) {
      return (
        <Checkbox
          checked={isSelected}
          onChange={handleCheckboxChange}
          accessibilityLabel={`Select user ${user.last_name}`}
          disabled={!onSelect}
        />
      );
    }

    return (
      <Button
        onPress={_onPressUserMoreOption}
        rightIcon={
          <Ionicons
            name="ellipsis-horizontal"
            size={20}
            color={colors.textColors.secondary}
          />
        }
        variant="ghost"
        size="contentOnly"
      />
    );
  }, [
    variant,
    showCheckbox,
    isSelected,
    onSelect,
    _onPressUserMoreOption,
    user,
    handleCheckboxChange,
  ]);

  const renderHourGlassIcon = useMemo(() => {
    return (
      <TouchableOpacity_ onPress={onPressInfo} style={{ paddingRight: 8 }}>
        <Ionicons name="hourglass-outline" size={20} color={colors.grey[500]} />
      </TouchableOpacity_>
    );
  }, [onPressInfo]);

  return (
    <View>
      <TouchableOpacity_ onPress={onRowPress}>
        <View style={styles.userItemManage}>
          <View style={styles.userNameTag}>
            <Text style={styles.userInitial}>{user.last_name.charAt(0)}</Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>
              {user.last_name} {user.first_name}
            </Text>
            {variant === 'select' && (
              <Text style={styles.userPhone}>
                +{user.phone_number_prefix} {user.phone_number}
              </Text>
            )}
          </View>
          {!user.user_id && renderHourGlassIcon}
          {renderRightRowActionComponent}
        </View>

        {userMoreOptionsBottomSheetRef && (
          <SelectOptionListBottomSheet
            bottomSheetModalRef={userMoreOptionsBottomSheetRef}
            options={options}
          />
        )}
      </TouchableOpacity_>
    </View>
  );
};

const styles = StyleSheet.create({
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.12)',
  },
  userItemManage: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.12)',
  },
  userNameTag: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#9A908D',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  userInitial: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '500',
    color: 'rgba(0, 0, 0, 0.84)',
  },
  userPhone: {
    fontSize: 14,
    color: 'rgba(0, 0, 0, 0.6)',
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  moreButton: {
    padding: 4,
  },
});
