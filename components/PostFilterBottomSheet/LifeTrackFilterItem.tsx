import React, { useCallback } from 'react';
import { TouchableOpacity, View } from 'react-native';
import Checkbox from 'expo-checkbox';
import { colors, Text, TouchableOpacity_ } from '../ui';

import { Entypo } from '@expo/vector-icons';
import { PostTypeFilterItemType } from '@/viewModels/lifeflow/types';
import { getLifeTrackIcon } from '@/utils/postUtil';
interface LifeTrackFilterItemProps {
  item: PostTypeFilterItemType;
  isSelected?: boolean;
  onToggle: () => void;
  isFilterMode: boolean;
  onOpenMoreOption?: () => void;
}

const LifeTrackFilterItem: React.FC<LifeTrackFilterItemProps> = ({
  item,
  isSelected,
  onToggle,
  isFilterMode,
  onOpenMoreOption,
}) => {
  const LifeTrackIcon = getLifeTrackIcon(item.id);
  const renderRightIcon = useCallback(() => {
    if (isFilterMode === true) {
      return (
        <Checkbox
          style={{
            borderRadius: 6,
            borderWidth: 1,
            borderColor: colors.grey[300],
          }}
          color={isSelected ? colors.primary[500] : undefined}
          value={isSelected}
        />
      );
    }
    return (
      <>
        {
          Number.isInteger(Number(item.id)) && (
            <TouchableOpacity
              onPress={() => {
                onOpenMoreOption && onOpenMoreOption();
              }}>
              <Entypo
                name="dots-three-horizontal"
                size={20}
                color={colors.grey[500]}
              />
            </TouchableOpacity>
          )

          // <MaterialIcons
          // name="chevron-right"
          // size={24}
          // color={colors.grey[300]}
          // />
        }
      </>
    );
  }, [isFilterMode, isSelected, item.id, onOpenMoreOption]);
  return (
    <TouchableOpacity_
      className={`flex-1 m-2 p-4 bg-white rounded-lg shadow-sm `}
      onPress={onToggle}>
      <View className="flex-row justify-between items-center">
        <View className="flex-row items-center flex-1 mr-[12px]">
          {LifeTrackIcon && <LifeTrackIcon width={20} height={20} />}
          <Text
            className="text-lg font-base_500 pl-[8px] text-textColors-primary flex-1"
            numberOfLines={1}>
            {item.label}
          </Text>
        </View>
        {renderRightIcon()}
      </View>
      <Text className="text-sm mt-[8px] text-gray-500">{item.description}</Text>
    </TouchableOpacity_>
  );
};

export default LifeTrackFilterItem;
