import React, { useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
} from '@gorhom/bottom-sheet';
import { Text, TouchableOpacity_, colors } from '@/components/ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomSheetDefaultBackdropProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';

export interface SelectOptionListBottomSheetOption {
  id: string;
  label: string;
  leftIcon?: () => React.ReactNode;
  onPress: () => void;
  textColor?: string;
  disabled?: boolean;
}

export interface SelectOptionListBottomSheetProps {
  bottomSheetModalRef:
    | React.RefObject<BottomSheetModal>
    | React.RefObject<BottomSheetModal | null>;
  options: SelectOptionListBottomSheetOption[];
}

const SelectOptionListBottomSheet: React.FC<
  SelectOptionListBottomSheetProps
> = ({ bottomSheetModalRef, options }) => {
  const insets = useSafeAreaInsets();

  const renderBackdrop = useCallback(
    (
      props: React.JSX.IntrinsicAttributes & BottomSheetDefaultBackdropProps,
    ) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        pressBehavior="close"
      />
    ),
    [],
  );

  return (
    <BottomSheetModal
      ref={bottomSheetModalRef}
      index={0}
      enablePanDownToClose={true}
      backdropComponent={renderBackdrop}
      enableContentPanningGesture={true}
      keyboardBehavior="extend"
      enableDynamicSizing={true}
      animationConfigs={{
        duration: 300,
      }}
      keyboardBlurBehavior="restore">
      <BottomSheetView
        style={[styles.container, { paddingBottom: insets.bottom }]}>
        <View className="mt-2">
          {options.map((option, index) => (
            <TouchableOpacity_
              key={option.id}
              disabled={option.disabled}
              onPress={option.onPress}
              className={`flex-row items-center px-4 py-3 border-b border-[rgba(0,0,0,0.12)] ${option.disabled ? 'opacity-50' : ''}`}
              style={
                index === options.length - 1 ? styles.lastOption : undefined
              }>
              {/* Icon section - use provided icon or fallback to Ionicons */}
              <View className="mr-3 w-6 h-6 justify-center items-center">
                {option.leftIcon ? option.leftIcon() : null}
              </View>
              <Text
                className="text-base font-base_500"
                style={{
                  color: option.textColor || colors.textColors.primary,
                }}>
                {option.label}
              </Text>
            </TouchableOpacity_>
          ))}
        </View>
      </BottomSheetView>
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
  },
  lastOption: {
    borderBottomWidth: 0,
  },
});

export default SelectOptionListBottomSheet;
