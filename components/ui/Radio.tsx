import React from 'react';
import { View } from 'react-native';
import { Text, TouchableOpacity_ } from '@/components/ui';
import { SvgImages } from '@/assets/images';

interface RadioProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
}

export const Radio: React.FC<RadioProps> = ({
  label,
  selected,
  onPress,
  disabled = false,
}) => {
  return (
    <TouchableOpacity_
      onPress={onPress}
      disabled={disabled}
      className={` flex-row items-center ${disabled ? 'opacity-50' : ''}`}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}>
      <View className="flex-row items-center justify-between w-full">
        <Text className="text-lg font-base_500 text-textColors-primary">
          {label}
        </Text>
        {selected ? (
          <SvgImages.RadioInputSelected width={20} height={20} />
        ) : (
          <SvgImages.RadioInput width={20} height={20} />
        )}
      </View>
    </TouchableOpacity_>
  );
};

export default Radio;
