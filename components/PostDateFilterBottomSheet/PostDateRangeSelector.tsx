import React, { useState, useEffect, useCallback } from 'react';
import { View, Alert, Platform, BackHandler, Keyboard } from 'react-native';
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import moment from 'moment';
import { MaterialIcons } from '@expo/vector-icons';
import Radio from '../ui/Radio';
import { Button, colors, formatDisplayDate, Text } from '../ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TouchableOpacity_ from '../ui/TouchableOpacity';
import { DateRangeOptionType } from '@/viewModels/lifeflow/types';
import { PostFilterDateSelectView } from './PostFilterDateSelectView';
import { translate } from '@/lib';
import { useDatePicker } from '@/providers/DateTimePickerProvider';
import { MY_LIFE_MOMENTS_IDS } from '@/constants/buttonId/myLifeMoments';
import { log } from '@/analysis/analytics';
import { useLanguage } from '@/lib/i18n/LanguageContext';

interface PostDateRangeSelectorProps {
  bottomSheetModalRef: React.RefObject<BottomSheetModal>;
  onApply: (range: { startDate: string; endDate: string }) => void;
  dateRangeOptions: { value: string; label: string }[];
  startDate: string;
  endDate: string;
  selectedOption: DateRangeOptionType;
  setSelectedOption: (option: DateRangeOptionType) => void;
  minimumDate?: Date;
}

const PostDateRangeSelector: React.FC<PostDateRangeSelectorProps> = ({
  bottomSheetModalRef,
  onApply,
  dateRangeOptions,
  startDate: initialStartDate,
  endDate: initialEndDate,
  selectedOption,
  setSelectedOption,
  minimumDate,
}) => {
  const [currentView, setCurrentView] = useState<
    'main' | 'custom' | 'selectingDateRang'
  >('main');
  const { language } = useLanguage();
  const datePickerLocal = language === 'en' ? 'en' : 'zh';
  const insets = useSafeAreaInsets();

  const [startDate, setStartDate] = useState(moment(initialStartDate));
  const [endDate, setEndDate] = useState(moment(initialEndDate));
  const [localSelectedOption, setLocalSelectedOption] =
    useState(selectedOption);
  const [isSelectingStartDate, setIsSelectingStartDate] = useState(true);

  useEffect(() => {
    setLocalSelectedOption(selectedOption);
    setStartDate(moment(initialStartDate));
    setEndDate(moment(initialEndDate));
    if (selectedOption === 'custom') setCurrentView('custom');
  }, [initialStartDate, initialEndDate, selectedOption]);

  const handleApply = useCallback(
    (applyOption: DateRangeOptionType) => {
      let start = moment('2000-01-01'); // Default for "all"
      let end = moment();

      switch (applyOption) {
        case 'week':
          start = moment().subtract(7, 'days');
          break;
        case 'month':
          start = moment().subtract(1, 'month');
          break;
        case 'custom':
          if (moment(startDate).isAfter(endDate)) {
            Alert.alert(
              translate('post.postDateRangeSelector.errorTitle'),
              translate('post.postDateRangeSelector.errorMsg'),
            );
            return;
          }
          start = startDate;
          end = endDate;
          break;
      }

      onApply({
        startDate: start.format('YYYY-MM-DD'),
        endDate: end.format('YYYY-MM-DD'),
      });

      setSelectedOption(localSelectedOption);
      bottomSheetModalRef.current?.dismiss();
    },
    [
      startDate,
      endDate,
      localSelectedOption,
      bottomSheetModalRef,
      onApply,
      setSelectedOption,
    ],
  );

  const _handleApply = (applyOption: DateRangeOptionType) => {
    log(MY_LIFE_MOMENTS_IDS.APPLY_DATE_FILTER);
    handleApply(applyOption);
  };

  const handleOptionSelect = (option: DateRangeOptionType) => {
    if (option === 'custom') setCurrentView('custom');
    setLocalSelectedOption(option);
  };

  const handleDateChange = (isStart: boolean) => (date?: Date) => {
    if (date) {
      const localDate = moment(date).format('YYYY-MM-DD');
      isStart
        ? setStartDate(moment(localDate, 'YYYY-MM-DD'))
        : setEndDate(moment(localDate, 'YYYY-MM-DD'));
    }
  };

  const BottomButton = ({
    onPress,
    label,
  }: {
    onPress: () => void;
    label: string;
  }) => (
    <View style={{ paddingBottom: insets.bottom }} className="px-4 mt-auto">
      <Button onPress={onPress} label={label} size="lg" />
    </View>
  );

  const Header = ({
    title,
    onBack,
  }: {
    title: string;
    onBack?: () => void;
  }) => (
    <View className="flex-row items-center p-4 border-b border-gray-100">
      {onBack && (
        <TouchableOpacity_ onPress={onBack} className="absolute left-4 z-10">
          <MaterialIcons
            name="chevron-left"
            size={24}
            color={colors.primary[500]}
          />
        </TouchableOpacity_>
      )}
      <View className="flex-1 items-center">
        <Text className="font-base_500 text-base text-textColors-primary">
          {title}
        </Text>
      </View>
    </View>
  );

  const MainView = () => (
    <View className="flex-1">
      <Header title={translate('post.postDateRangeSelector.header')} />
      {dateRangeOptions.map(option => (
        <View
          key={option.value}
          className="border-b border-textColors-border py-[12px] px-[16px]">
          {option.value === 'custom' ? (
            <TouchableOpacity_
              eventId={MY_LIFE_MOMENTS_IDS.SET_CUSTOM_DATE_RANGE}
              onPress={() => handleOptionSelect('custom')}
              className="flex-row justify-between items-center">
              <Text className="font-base_500 text-base">{option.label}</Text>
              <MaterialIcons
                name="chevron-right"
                size={24}
                color={colors.grey[300]}
              />
            </TouchableOpacity_>
          ) : (
            <Radio
              label={option.label}
              selected={localSelectedOption === option.value}
              onPress={() =>
                handleOptionSelect(option.value as DateRangeOptionType)
              }
            />
          )}
        </View>
      ))}
      <BottomButton
        onPress={() => _handleApply(localSelectedOption)}
        label={translate('post.postDateRangeSelector.apply')}
      />
    </View>
  );

  const { openDatePicker } = useDatePicker();

  const onPressCustomDate = (index: number) => {
    Keyboard.dismiss();
    setIsSelectingStartDate(index === 0);
    if (Platform.OS === 'ios') {
      setCurrentView('selectingDateRang');
    }
    if (Platform.OS === 'android') {
      openDatePicker({
        initialDate: index === 0 ? startDate.toDate() : endDate.toDate(),
        onSelect: (date: Date) => {
          if (index === 0) {
            setStartDate(moment(date));
          } else {
            setEndDate(moment(date));
          }
        },
        minimumDate: minimumDate,
      });
    }
  };

  const CustomDateView = () => {
    const onBackPress = () => {
      setCurrentView('main');
      handleBackPress.remove();
      return true;
    };
    const handleBackPress = BackHandler.addEventListener(
      'hardwareBackPress',
      onBackPress,
    );
    return (
      <View className="flex-1">
        <Header
          title={translate('post.postDateRangeSelector.customHeader')}
          onBack={() => {
            onBackPress();
            // setCurrentView('main')
          }}
        />
        <View>
          {[
            translate('post.postDateRangeSelector.startDate'),
            translate('post.postDateRangeSelector.endDate'),
          ].map((label, index) => (
            <TouchableOpacity_
              key={label}
              onPress={() => onPressCustomDate(index)}
              className="flex-row justify-between items-center py-[12px] border-b border-textColors-border"
              eventId={
                index === 0
                  ? MY_LIFE_MOMENTS_IDS.SELECT_START_DATE
                  : MY_LIFE_MOMENTS_IDS.SELECT_END_DATE
              }>
              <Text className="pl-[16px] font-base_500 text-base">{label}</Text>
              <Text className="mr-[16px] font-base_500 text-base rounded-md py-[4px] px-[8px] text-textColors-primary bg-gray-50">
                {formatDisplayDate(index === 0 ? startDate : endDate, language)}
              </Text>
            </TouchableOpacity_>
          ))}
        </View>
        <BottomButton
          onPress={() => {
            handleBackPress.remove();
            handleApply('custom');
          }}
          label={translate('post.postDateRangeSelector.apply')}
        />
      </View>
    );
  };

  return (
    <BottomSheetModal
      ref={bottomSheetModalRef}
      snapPoints={currentView === 'main' ? ['45%'] : ['60%']}
      // enableDynamicSizing={currentView === 'main'}
      enableDynamicSizing={false}
      animationConfigs={{
        duration: 300,
      }}
      backdropComponent={props => (
        <BottomSheetBackdrop
          {...props}
          appearsOnIndex={0}
          disappearsOnIndex={-1}
        />
      )}
      style={{
        backgroundColor: 'white',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        minHeight: '40%',
      }}>
      <BottomSheetView className="flex-1">
        {currentView === 'main' && <MainView />}
        {currentView === 'custom' && <CustomDateView />}
        {currentView === 'selectingDateRang' && (
          <PostFilterDateSelectView
            startDate={startDate}
            endDate={endDate}
            isSelectingStartDate={isSelectingStartDate}
            setIsSelectingStartDate={setIsSelectingStartDate}
            datePickerLocal={datePickerLocal}
            handleStartDateChange={handleDateChange(true)}
            handleEndDateChange={handleDateChange(false)}
            onBack={() => setCurrentView('custom')}
            onApply={() => _handleApply('custom')}
          />
        )}
      </BottomSheetView>
    </BottomSheetModal>
  );
};

export default PostDateRangeSelector;
