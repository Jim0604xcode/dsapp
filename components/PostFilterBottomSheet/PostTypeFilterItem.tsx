import React, { useCallback } from 'react';
import { TouchableOpacity, View } from 'react-native';
import Checkbox from 'expo-checkbox';
import { BackgroundLinear } from '../ui/BackgroundLinear';
import { colors, Text, TouchableOpacity_ } from '../ui';
import { Ionicons } from '@expo/vector-icons';
import Entypo from '@expo/vector-icons/Entypo';
import { PostTypeFilterItemType } from '@/viewModels/lifeflow/types';
import { getCategoryIcon } from '@/utils/postUtil';
import { CUSTOM_LIFE_MOMENT_TYPE_IDS } from '@/constants/buttonId/settings/postSettings/customLifeMomentType';

interface PostTypeFilterItemProps {
  item: PostTypeFilterItemType;
  isSelected?: boolean;
  isFilterMode?: 'filter' | 'select' | 'option';
  onToggle: () => void;
  onOpenMoreOption?: () => void;
}

const PostTypeFilterItem: React.FC<PostTypeFilterItemProps> = ({
  item,
  isSelected,
  onToggle,
  isFilterMode = 'filter',
  onOpenMoreOption,
}) => {
  const CategoryIcon = getCategoryIcon(item.id);

  const renderRightIcon = useCallback(() => {
    if (isFilterMode === 'filter') {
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
    if (isFilterMode === 'option') {
      return (
        <Ionicons
          name="ellipsis-horizontal"
          size={20}
          color={colors.textColors.secondary}
        />
      );
    }

    if (isFilterMode === 'select') {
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
    }
  }, [isFilterMode, isSelected, item.id, onOpenMoreOption]);

  return (
    <TouchableOpacity_
      eventId={CUSTOM_LIFE_MOMENT_TYPE_IDS.SHOW_OPTIONS}
      className={`mb-[12px] p-[12px]  rounded-lg bg-white border  ${isSelected ? 'border  border-primary-500' : 'border-transparent '}`}
      onPress={onToggle}>
      <View className="flex-row justify-between items-center pe-[10px]">
        <View className="flex-row items-center">
          {CategoryIcon && <CategoryIcon width={20} height={20} />}
          <Text className="text-lg font-base_500 pl-[8px] text-textColors-primary w-[90%]">
            {item.label}
          </Text>
        </View>

        {renderRightIcon()}
      </View>

      <BackgroundLinear
        theme="HIGHLIGHT"
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={{ borderRadius: 6, paddingVertical: 4, marginTop: 8 }}>
        <Text className="text-textColors-secondary font-base_400 text-sm px-4">
          {item.description}
        </Text>
      </BackgroundLinear>
    </TouchableOpacity_>
  );
};

export default PostTypeFilterItem;
// Post type seelection UI
