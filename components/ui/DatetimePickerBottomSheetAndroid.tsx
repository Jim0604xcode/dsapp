import React, { useCallback, useEffect } from 'react';
import { Keyboard } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { colors } from '@/components/ui';
import { useColorScheme } from 'nativewind';

interface DateTimePickerBottomSheetAndroidProps {
  startDate?: Date | null;
  onConfirm?: (selectedDate: Date | null) => void;
  onCancel?: () => void;
  minimumDate?: Date;
  maximumDate?: Date;
  locale?: string;
  isVisible?: boolean;
}

const DateTimePickerBottomSheetAndroid = ({
  startDate = null,
  onConfirm,
  onCancel,
  minimumDate,
  maximumDate,
  locale = 'zh',
  isVisible = false,
}: DateTimePickerBottomSheetAndroidProps) => {
  const getCurrentEditDate = useCallback(() => {
    return startDate || new Date();
  }, [startDate]);

  const { colorScheme } = useColorScheme();
  const textColor =
    colorScheme === 'dark'
      ? colors.textColors.dateTimePickerTextDark
      : colors.textColors.dateTimePickerTextLight;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleAndroidDateChange = (event: any, date: Date | undefined) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (event.type === 'dismissed') {
      if (onCancel) onCancel();
      return;
    }
    if (date && onConfirm) {
      onConfirm(date);
    }
  };

  // Dismiss keyboard when date picker becomes visible
  useEffect(() => {
    if (isVisible) {
      Keyboard.dismiss();
    }
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <DateTimePicker
      value={getCurrentEditDate()}
      mode="date"
      display="spinner"
      onChange={handleAndroidDateChange}
      minimumDate={minimumDate}
      maximumDate={maximumDate}
      locale={locale}
      positiveButton={{
        textColor: textColor,
      }}
      negativeButton={{
        textColor: textColor,
      }}
    />
  );
};

export default DateTimePickerBottomSheetAndroid;
