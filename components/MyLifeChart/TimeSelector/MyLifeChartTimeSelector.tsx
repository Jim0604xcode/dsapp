import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { colors, Text } from '@/components/ui';
import { Ionicons } from '@expo/vector-icons';
import { TimeRange } from '@/viewModels/mylifechart/types';
import { translate } from '@/lib';
import { formatDateRangeText } from '@/components/ui/utils';
import { MY_LIFE_CHART_IDS } from '@/constants/buttonId/myLifeChart';
import { log } from '@/analysis/analytics';
import { useLanguage } from '@/lib/i18n/LanguageContext';

interface Props {
  timeRange: TimeRange;
  selectedDate: Date;
  onTimeRangeChange: (timeRange: TimeRange) => void;
  onDateChange: (direction: 'prev' | 'next') => void;
}

export const MyLifeChartTimeSelector: React.FC<Props> = ({
  timeRange,
  selectedDate,
  onTimeRangeChange,
  onDateChange,
}) => {
  const { language } = useLanguage();

  const getDateRangeText = () => {
    let range: 'week' | 'month' | 'year' = 'week';
    if (timeRange === TimeRange.MONTH) range = 'month';
    if (timeRange === TimeRange.YEAR) range = 'year';
    return formatDateRangeText(selectedDate, range, language);
  };

  const _onPress = (timeRange: TimeRange) => {
    onTimeRangeChange(timeRange);
    if (timeRange === TimeRange.WEEK) {
      log(MY_LIFE_CHART_IDS.WEEK);
    } else if (timeRange === TimeRange.MONTH) {
      log(MY_LIFE_CHART_IDS.MONTH);
    } else if (timeRange === TimeRange.YEAR) {
      log(MY_LIFE_CHART_IDS.YEAR);
    }
  };

  return (
    <View className="bg-white px-4 py-[16px]">
      <View className="rounded-lg flex-row bg-white border-textColors-border border border-rounded-md my-2">
        <TouchableOpacity
          className={`flex-1 py-2 border-r border-textColors-border ${timeRange === TimeRange.WEEK ? 'bg-[#FFEFEF]' : ''}`}
          onPress={() => _onPress(TimeRange.WEEK)}>
          <Text
            className={`text-center text-sm font-base_500 ${timeRange === TimeRange.WEEK ? 'text-[#FF6B6B]' : 'text-gray-500'}`}>
            {translate('myLifeChart.timeSelector.week')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className={`flex-1 py-2 border-r border-textColors-border   ${timeRange === TimeRange.MONTH ? 'bg-[#FFEFEF]' : ''}`}
          onPress={() => _onPress(TimeRange.MONTH)}>
          <Text
            className={`text-center text-sm font-base_500 ${timeRange === TimeRange.MONTH ? 'text-[#FF6B6B] font-bold' : 'text-gray-500'}`}>
            {translate('myLifeChart.timeSelector.month')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className={`flex-1 py-2  ${timeRange === TimeRange.YEAR ? 'bg-[#FFEFEF]' : ''}`}
          onPress={() => _onPress(TimeRange.YEAR)}>
          <Text
            className={`text-center text-sm font-base_500 ${timeRange === TimeRange.YEAR ? 'text-[#FF6B6B] font-bold' : 'text-gray-500'}`}>
            {translate('myLifeChart.timeSelector.year')}
          </Text>
        </TouchableOpacity>
      </View>

      <View className="flex-row items-center justify-between py-2">
        <TouchableOpacity onPress={() => onDateChange('prev')}>
          <Ionicons name="chevron-back" size={20} color={colors.grey[300]} />
        </TouchableOpacity>

        <Text className="text-sm font-base_500 text-textColors-primary">
          {getDateRangeText()}
        </Text>

        <TouchableOpacity onPress={() => onDateChange('next')}>
          <Ionicons name="chevron-forward" size={20} color={colors.grey[300]} />
        </TouchableOpacity>
      </View>
    </View>
  );
};
