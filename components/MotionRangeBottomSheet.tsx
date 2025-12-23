import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '@/components/ui';
import { Button, colors } from '@/components/ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
} from '@gorhom/bottom-sheet';
import { BottomSheetDefaultBackdropProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';
import MultiSliderBar from './ui/MultiSliderBar';
import { translate } from '@/lib';
import { log } from '@/analysis/analytics';
import { MY_LIFE_MOMENTS_IDS } from '@/constants/buttonId/myLifeMoments';
import { useLanguage } from '@/lib/i18n/LanguageContext';

interface MotionRangeBottomSheetProps {
  minMotionRate: number;
  maxMotionRate: number;
  onConfirm?: (min: number, max: number) => void;
  minValue?: number;
  step?: number;
  bottomSheetModalRef: React.RefObject<BottomSheetModal>;
}

const MotionRangeBottomSheet = ({
  minMotionRate = -10,
  maxMotionRate = 10,
  onConfirm,
  minValue = -10,
  step = 1,
  bottomSheetModalRef,
}: MotionRangeBottomSheetProps) => {
  const insets = useSafeAreaInsets();
  // Local state for motion range values - we're storing actual values, not slider positions
  const [localMinValue, setLocalMinValue] = useState<number>(minMotionRate);
  const [localMaxValue, setLocalMaxValue] = useState<number>(maxMotionRate);
  const { language } = useLanguage();
  useEffect(() => {}, [language]);
  // For the slider, we need to convert between our domain values and slider positions
  const convertToSliderValues = useCallback(
    (min: number, max: number) => {
      return [min - minValue, max - minValue];
    },
    [minValue],
  );

  const convertFromSliderValues = useCallback(
    (sliderValues: number[]) => {
      return [sliderValues[0] + minValue, sliderValues[1] + minValue];
    },
    [minValue],
  );

  // Get current slider values
  const currentSliderValues = React.useMemo(
    () => convertToSliderValues(localMinValue, localMaxValue),
    [localMinValue, localMaxValue, convertToSliderValues],
  );

  // Update local state when props change
  useEffect(() => {
    setLocalMinValue(minMotionRate);
    setLocalMaxValue(maxMotionRate);
  }, [minMotionRate, maxMotionRate]);

  // Handle values change from the slider
  const handleValuesChange = useCallback(
    (sliderValues: number[]) => {
      const [min, max] = convertFromSliderValues(sliderValues);
      setLocalMinValue(min);
      setLocalMaxValue(max);
    },
    [convertFromSliderValues],
  );

  // Handle confirmation
  const handleConfirm = useCallback(() => {
    if (onConfirm) {
      onConfirm(localMinValue, localMaxValue);
    }
    bottomSheetModalRef.current?.dismiss();
  }, [onConfirm, localMinValue, localMaxValue, bottomSheetModalRef]);

  const _handleConfirm = () => {
    log(MY_LIFE_MOMENTS_IDS.APPLY_FEELING_FILTER);
    handleConfirm();
  };
  // Render backdrop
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

  // Memoize slider to prevent unnecessary re-renders
  const sliderBar = React.useMemo(
    () => (
      <MultiSliderBar
        values={currentSliderValues}
        minValue={0}
        maxValue={20} // Range from 0-20 represents our -10 to +10 range
        step={step}
        onValuesChange={handleValuesChange}
      />
    ),
    [currentSliderValues, step, handleValuesChange],
  );

  const formatValue = (value: number): string => {
    if (value > 0) return `+${value}`;
    return `${value}`; // Negative numbers already include the - sign
  };

  return (
    <BottomSheetModal
      ref={bottomSheetModalRef}
      index={0}
      enablePanDownToClose={true}
      enableDynamicSizing={true}
      backdropComponent={renderBackdrop}
      enableContentPanningGesture={false}
      keyboardBehavior="extend"
      animationConfigs={{
        duration: 300,
      }}
      keyboardBlurBehavior="restore">
      <BottomSheetView
        style={[styles.container, { paddingBottom: insets.bottom }]}>
        {/* Header */}
        <View style={styles.header}>
          <Text className="text-lg font-base_500 text-center flex-1">
            {translate('post.motionRangeBottomSheet.header')}
          </Text>
        </View>

        <View className="px-[16px] py-4">
          <Text className="text-xl font-bold_700 text-center text-textColors-secondary mb-4">
            {formatValue(localMinValue)} ~ {formatValue(localMaxValue)}
          </Text>

          {/* Range Slider */}
          <View className="">{sliderBar}</View>

          {/* Selected Values */}
          <View className="flex-row justify-between mb-[20px] mt-[40px]">
            <Text className="font-base_500 text-sm text-textColors-primary">
              {translate('post.motionRangeBottomSheet.veryUnhappy')}
            </Text>
            <Text className="font-base_500 text-base text-textColors-primary">
              {translate('post.motionRangeBottomSheet.calm')}
            </Text>
            <Text className="font-base_500 text-lg text-textColors-primary">
              {translate('post.motionRangeBottomSheet.veryHappy')}
            </Text>
          </View>
        </View>

        {/* Buttons */}

        <View className="flex-row px-4 py-4 border-t border-textColors-border">
          <Button
            className="flex-1 ml-2"
            label={translate('post.motionRangeBottomSheet.apply')}
            size="lg"
            onPress={_handleConfirm}
          />
        </View>
      </BottomSheetView>
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.grey[100],
  },
});

export default React.memo(MotionRangeBottomSheet);
