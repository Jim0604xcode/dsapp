import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors, Text, TouchableOpacity_ } from '@/components/ui';
import { SvgImages } from '@/assets/images'; // Import your SVG images
import { translate } from '@/lib';

interface GenderSelectorProps {
  value: string | boolean;
  onChange: (value: string | boolean) => void;
  options?: Array<{
    value: string | boolean;
    label: string;
  }>;
  label?: string;
}

export const GenderSelector = ({
  value,
  onChange,
  options = [
    { value: 'Mr', label: 'Mr' },
    { value: 'Miss', label: 'Miss' },
  ],
  label = 'Gender',
}: GenderSelectorProps) => {
  return (
    <View className="mb-4">
      <Text className="text-lg font-base_500 text-textColors-primary mb-2">
        {label}
        <Text style={{ color: colors.primary[500] }}>
          {translate('common.input.requiredSymbol')}
        </Text>
      </Text>
      <View className="flex-row items-center">
        {options.map((option, k) => (
          <TouchableOpacity_
            key={k}
            onPress={() => onChange(option.value)}
            className="flex-row items-center mr-4">
            {/* Radio icon using SVG */}
            <View style={styles.radioContainer}>
              {value === option.value ? (
                <SvgImages.RadioInputSelected width={20} height={20} />
              ) : (
                <SvgImages.RadioInput width={20} height={20} />
              )}
            </View>

            {/* Option label */}
            <Text className="ml-2 text-lg font-base_500 text-textColors-primary">
              {option.label}
            </Text>
          </TouchableOpacity_>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  radioContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 24,
    height: 24,
  },
});

export default GenderSelector;
