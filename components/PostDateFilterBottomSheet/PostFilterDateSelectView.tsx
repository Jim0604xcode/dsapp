import React from 'react';
import { Platform, View, Keyboard } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TouchableOpacity_ from '../ui/TouchableOpacity';
import { MaterialIcons } from '@expo/vector-icons';
import { Button, colors, formatDisplayDate, Text } from '../ui';
import moment from 'moment';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { useCallback, useEffect, useState } from 'react';
import { translate } from '@/lib';
import { useLanguage } from '@/lib/i18n/LanguageContext';

interface DateSelectViewProps {
  startDate: moment.Moment;
  endDate: moment.Moment;
  isSelectingStartDate: boolean;
  setIsSelectingStartDate: (value: boolean) => void;
  datePickerLocal: string;
  handleStartDateChange: (date?: Date) => void;
  handleEndDateChange: (date?: Date) => void;
  onBack: () => void;
  onApply: () => void;
}

export const PostFilterDateSelectView = ({
  startDate,
  endDate,
  isSelectingStartDate,
  setIsSelectingStartDate,
  datePickerLocal,
  handleStartDateChange,
  handleEndDateChange,
  onBack,
}: DateSelectViewProps) => {
  const insets = useSafeAreaInsets();
  const { language } = useLanguage();

  const [selectedDate, setSelectedDate] = useState(() =>
    isSelectingStartDate ? moment(startDate) : moment(endDate),
  );

  useEffect(() => {
    setSelectedDate(isSelectingStartDate ? moment(startDate) : moment(endDate));
  }, [isSelectingStartDate, startDate, endDate]);

  const onDateChange = useCallback(
    (event: DateTimePickerEvent, date?: Date) => {
      if (date) {
        setSelectedDate(moment.utc(date).startOf('day'));
      }
    },
    [setSelectedDate],
  );

  const onPressApply = useCallback(() => {
    if (isSelectingStartDate) {
      handleStartDateChange(selectedDate.toDate());
    } else {
      handleEndDateChange(selectedDate.toDate());
    }
    onBack();
  }, [
    selectedDate,
    isSelectingStartDate,
    handleStartDateChange,
    handleEndDateChange,
    onBack,
  ]);

  const DateRow = ({
    label,
    date,
    isSelected,
    onPress,
  }: {
    label: string;
    date: moment.Moment;
    isSelected: boolean;
    onPress: () => void;
  }) => (
    <TouchableOpacity_
      onPress={onPress}
      className={`flex-row justify-between items-center px-4 py-3 border-b border-gray-100`}>
      <Text className="font-base_500 text-base text-textColors-primary">
        {label}
      </Text>

      <View>
        <Text
          className={`font-base_500 rounded-md px-[8px] py-[4px] bg-textColors-border ${
            isSelected ? 'text-primary-500' : 'text-textColors-primary'
          }`}>
          {formatDisplayDate(date, language)}
        </Text>
      </View>
    </TouchableOpacity_>
  );

  return (
    <View className="flex-1">
      {/* Header */}
      <View className="flex-row items-center p-4 border-b border-gray-100">
        <TouchableOpacity_ onPress={onBack} className="absolute left-4 z-10">
          <MaterialIcons
            name="chevron-left"
            size={24}
            color={colors.primary[500]}
          />
        </TouchableOpacity_>

        <View className="flex-1 items-center">
          <Text className="font-base_500 text-base text-textColors-primary">
            {translate('post.postDateRangeSelector.customHeader')}
          </Text>
        </View>
      </View>

      {/* Date selection area */}
      <View className="flex-1">
        {/* Start date */}
        <DateRow
          label={translate('post.postDateRangeSelector.startDate')}
          date={startDate}
          isSelected={isSelectingStartDate}
          onPress={() => {
            Keyboard.dismiss();
            setIsSelectingStartDate(true);
          }}
        />

        {/* Date picker */}
        <View className="flex-1 justify-center items-center">
          <DateTimePicker
            value={selectedDate.toDate()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onDateChange}
            minimumDate={moment().subtract(100, 'years').toDate()}
            maximumDate={moment().toDate()}
            style={{ height: 180, width: '100%' }}
            locale={datePickerLocal}
          />
        </View>

        {/* End date */}
        <DateRow
          label={translate('post.postDateRangeSelector.endDate')}
          date={endDate}
          isSelected={!isSelectingStartDate}
          onPress={() => {
            Keyboard.dismiss();
            setIsSelectingStartDate(false);
          }}
        />
      </View>

      {/* Button at bottom */}
      <View className="p-4 pb-0" style={{ paddingBottom: insets.bottom }}>
        <Button
          onPress={onPressApply}
          label={translate('post.postDateRangeSelector.apply')}
          size="lg"
        />
      </View>
    </View>
  );
};
