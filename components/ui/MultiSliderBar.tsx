import React from 'react';
import { StyleSheet, Dimensions } from 'react-native';
import MultiSlider from '@ptomasroos/react-native-multi-slider';
import colors from './colors';

interface MultiSliderBarProps {
  values: number[];
  minValue: number;
  maxValue: number;
  step: number;
  onValuesChange: (values: number[]) => void;
}

const MultiSliderBar: React.FC<MultiSliderBarProps> = ({
  values,
  minValue,
  maxValue,
  step,
  onValuesChange,
}) => {
  const windowWidth = Dimensions.get('window').width - 32;

  return (
    <MultiSlider
      values={values}
      min={minValue}
      max={maxValue}
      step={step}
      onValuesChange={onValuesChange}
      selectedStyle={{ backgroundColor: colors.primary[500] }}
      unselectedStyle={{ backgroundColor: colors.textColors.border }}
      markerStyle={{
        backgroundColor: colors.white,
        width: 25,
        height: 25,
        borderRadius: 12.5,
        borderColor: colors.textColors.border,
        borderWidth: 2,
      }}
      trackStyle={styles.track}
      sliderLength={windowWidth}
      // markerContainerStyle={styles.markerContainer}
    />
  );
};

const styles = StyleSheet.create({
  track: {
    // flex: 1,
    width: '100%',
    height: 8,
    borderRadius: 20,
  },
  markerContainer: {
    top: -16,
  },
});

export default React.memo(MultiSliderBar);
