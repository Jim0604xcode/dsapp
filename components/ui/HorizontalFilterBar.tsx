import React, { ReactNode } from 'react';
import { Button } from './Button';
import { View } from 'react-native';
import { ScrollView as GestureScrollView } from 'react-native-gesture-handler';

export interface FilterButtonProps {
  label: string | undefined;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  onPress: () => void;
  isActive?: boolean;
  testID?: string | undefined;
}

export const FilterButton: React.FC<FilterButtonProps> = ({
  label,
  leftIcon,
  rightIcon,
  onPress,
  testID,
}) => {
  return (
    <Button
      leftIcon={leftIcon}
      rightIcon={rightIcon}
      className={`rounded-3xl bg-white py-[8px] px-[12px] mx-[4px] my-2`}
      size="contentOnly"
      textClassName={`font-bold_700 text-textColor-primary text-lg`}
      label={label}
      onPress={onPress}
      variant="ghost"
      fullWidth={false}
      testID={testID}
    />
  );
};

export interface HorizontalFilterBarProps {
  filters: FilterButtonProps[];
  contentContainerStyle?: object;
}

const HorizontalFilterBar: React.FC<HorizontalFilterBarProps> = ({
  filters,
  contentContainerStyle,
}) => {
  return (
    <View style={{ width: '100%' }}>
      <GestureScrollView
        horizontal={true}
        nestedScrollEnabled={true}
        scrollEnabled={true}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          zIndex: 99,
          ...contentContainerStyle,
        }}>
        {filters.map((filter, index) => {
          const key =
            filter.testID ??
            (filter.label
              ? `filter-${filter.label}-${index}`
              : `filter-${index}`);

          return (
            <FilterButton
              key={key}
              label={filter.label}
              leftIcon={filter.leftIcon}
              rightIcon={filter.rightIcon}
              onPress={filter.onPress}
              isActive={filter.isActive}
              testID={filter.testID}
            />
          );
        })}
      </GestureScrollView>
    </View>
  );
};
export default React.memo(HorizontalFilterBar);
