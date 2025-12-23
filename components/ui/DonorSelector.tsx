import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Button, colors, Text } from '@/components/ui';
import { SvgImages } from '@/assets/images'; // Import your SVG images
import { translate } from '@/lib';
import { ArrangeType } from '@/api/shareLove/organsDonor/organsDonorTypes';

interface DonorSelectorProps {
  handleSetArrangeType: (v: ArrangeType) => void;
  setModalVisible: (boo: boolean) => void;
  value: `YES` | `NO` | `NOT_YET`;
  onChange: (value: string) => void;
  options?: Array<{
    value: `YES` | `NO` | `NOT_YET`;
    label: string;
  }>;
  label?: string;
}

export const DonorSelector = ({
  handleSetArrangeType,
  setModalVisible,
  value,
  onChange,
  options = [
    { value: 'YES', label: 'Yes' },
    { value: 'NO', label: 'No' },
    { value: 'NOT_YET', label: 'Not Yet' },
  ],
  label = 'Gender',
}: DonorSelectorProps) => {
  return (
    <View style={styles.container} className="items-center">
      <Text className="text-lg font-base_500 text-textColors-primary mb-2">
        {label}
      </Text>

      {options.map((option, k) => (
        <>
          <View style={styles.divider} />
          <View key={k} className="w-[100%] flex-row justify-between px-3 py-4">
            {/* Option label */}
            <Text className="ml-2 text-lg font-base_500 text-textColors-primary">
              {option.label}
            </Text>
            <TouchableOpacity
              onPress={() => {
                onChange(option.value);
                handleSetArrangeType(option.value as ArrangeType);
              }}>
              {/* Radio icon using SVG */}
              <View style={styles.radioContainer}>
                {value === option.value ? (
                  <SvgImages.RadioInputSelected width={20} height={20} />
                ) : (
                  <SvgImages.RadioInput width={20} height={20} />
                )}
              </View>
            </TouchableOpacity>
          </View>
        </>
      ))}
      <View style={styles.divider} />
      <View className="w-[100%] items-center py-3">
        <Button
          className="w-[90%]"
          onPress={() => {
            setModalVisible(false);
          }}
          label={translate('common.button.confirm')}
          size="lg"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
  },
  radioContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 24,
    height: 24,
  },
  divider: {
    minHeight: 1,
    minWidth: '100%',
    backgroundColor: colors.grey[100],
  },
});

export default DonorSelector;
