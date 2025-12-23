import React, { useCallback, useMemo } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { colors, Text, TouchableOpacity_ } from '@/components/ui';

import { WEATHER_OPTIONS } from '@/viewModels/createpost/formModels';
import { FontAwesome6 } from '@expo/vector-icons';
import { getSelectionBottomSheetOptionName } from '@/utils/postUtil';
import { getSelectionOptionById } from '@/utils/postUtil';
import { getMoodIcon } from '@/utils/postUtil';
import { useLanguage } from '@/lib/i18n/LanguageContext';

interface InfoRowProps {
  label: string;
  value: string;
  hasEmotionIcon?: boolean;
  isWeather?: boolean;
  isDateTime?: boolean;
  style?: ViewStyle;
  onPress?: () => void;
  secondValue?: string;
  secondLabel?: string;
  isUpAndDown?: boolean;
}

const InfoRow: React.FC<InfoRowProps> = ({
  label,
  value,
  hasEmotionIcon = false,
  isWeather = false,
  isDateTime = false,
  style,
  onPress,
  secondValue,
  secondLabel,
  isUpAndDown = false,
}) => {
  const { language } = useLanguage();

  const MoodIconComponent: React.FC<{ motionRate: number }> = ({
    motionRate,
  }) => {
    const Icon = getMoodIcon(motionRate);
    return <Icon />;
  };

  const _label = useMemo((): string => {
    return label;
  }, [label]);

  const _value = useMemo((): string => {
    // console.log('isWeather', language);
    if (isWeather) {
      const weatherOption = getSelectionOptionById(value, WEATHER_OPTIONS);
      if (weatherOption !== null) {
        const optionName = getSelectionBottomSheetOptionName(
          weatherOption,
          language,
        );
        return `${weatherOption.icon} ${optionName}`;
      }
      return '';
    }
    return value;
  }, [isWeather, language, value]);

  const handlePress = useCallback(() => {
    if (onPress) {
      onPress();
    }
  }, [onPress]);

  const disableClick = useMemo(() => {
    return !onPress;
  }, [onPress]);

  const commonStyle = useMemo(() => {
    return (
      <TouchableOpacity_
        onPress={handlePress}
        disabled={disableClick}
        style={styles.touchable}>
        <View style={[styles.container, style]}>
          <View style={styles.labelContainer}>
            <Text className="text-base font-base_500 text-textColors-primary mb-[8px]">
              {_label}
            </Text>
          </View>
          <View style={styles.valueContainer}>
            <Text style={styles.value}>{_value}</Text>
            {hasEmotionIcon && (
              <MoodIconComponent motionRate={parseInt(_value) || 0} />
            )}
            {onPress && (
              <FontAwesome6
                name="chevron-right"
                size={16}
                color={colors.grey[300]}
              />
            )}
          </View>
        </View>
      </TouchableOpacity_>
    );
  }, [
    _label,
    _value,
    hasEmotionIcon,
    style,
    onPress,
    disableClick,
    handlePress,
  ]);

  const dateTimeStyle = useMemo(() => {
    return (
      <TouchableOpacity_
        onPress={handlePress}
        disabled={disableClick}
        style={[styles.touchable, { flexDirection: 'row' }]}>
        <View style={[styles.dateTimeContainer, { flex: 0.5 }]}>
          <View>
            <Text className="text-base font-base_500 text-textColors-primary mb-[8px]">
              {label}
            </Text>
          </View>
          <View style={styles.valueContainer}>
            <Text style={styles.value}>{value}</Text>
            {hasEmotionIcon && (
              <MoodIconComponent motionRate={parseInt(value) || 0} />
            )}
            {onPress && (
              <FontAwesome6
                name="chevron-right"
                size={20}
                color={colors.grey[300]}
              />
            )}
          </View>
        </View>
        {secondLabel && secondValue && (
          <View style={[styles.dateTimeContainer, { flex: 0.5 }]}>
            <View>
              <Text className="text-base font-base_500 text-textColors-primary mb-[8px]">
                {secondLabel}
              </Text>
            </View>
            <View style={styles.valueContainer}>
              <Text style={styles.value}>{secondValue}</Text>

              {onPress && (
                <FontAwesome6
                  name="chevron-right"
                  size={20}
                  color={colors.grey[300]}
                />
              )}
            </View>
          </View>
        )}
      </TouchableOpacity_>
    );
  }, [
    hasEmotionIcon,
    label,
    value,
    onPress,
    disableClick,
    handlePress,
    secondLabel,
    secondValue,
  ]);

  const upAndDownStyle = useMemo(() => {
    return (
      <TouchableOpacity_
        onPress={handlePress}
        disabled={disableClick}
        style={styles.touchable}>
        <View style={styles.upAndDownContainer}>
          <View>
            <Text className="text-base font-base_500 text-textColors-primary mb-[8px]">
              {label}
            </Text>
          </View>
          <View style={styles.valueContainer}>
            <Text style={styles.value}>{value}</Text>
            {hasEmotionIcon && (
              <MoodIconComponent motionRate={parseInt(value) || 0} />
            )}
            {onPress && (
              <FontAwesome6
                name="chevron-right"
                size={20}
                color={colors.grey[300]}
              />
            )}
          </View>
        </View>
      </TouchableOpacity_>
    );
  }, [hasEmotionIcon, label, value, onPress, disableClick, handlePress]);

  if (isUpAndDown) {
    return upAndDownStyle;
  } else if (isDateTime) {
    return dateTimeStyle;
  } else {
    return commonStyle;
  }
};

const styles = StyleSheet.create({
  dateTimeContainer: {
    alignItems: 'flex-start',
    padding: 12,
    paddingHorizontal: 16,
  },
  upAndDownContainer: {
    alignItems: 'flex-start',
    padding: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.12)',
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    textAlign: 'center',
    padding: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.12)',
  },
  labelContainer: {
    flex: 1,
  },

  valueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  value: {
    fontSize: 16,
    color: 'rgba(0, 0, 0, 0.84)',
  },
  touchable: {
    width: '100%',
    opacity: 1,
  },
});

export default InfoRow;
