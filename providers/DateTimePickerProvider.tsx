import React, { createContext, useState, useContext, useCallback } from 'react';
import DatetimePickerBottomSheet from '@/components/ui/DatetimePickerBottomSheet';
import { Platform, Keyboard } from 'react-native';
import DatetimePickerBottomSheetAndroid from '@/components/ui/DatetimePickerBottomSheetAndroid';
import { translate } from '@/lib';
import { useModal } from '@/components/ui';
interface DatePickerContextType {
  openDatePicker: (options: {
    initialDate: Date;
    onSelect: (date: Date) => void;
    minimumDate?: Date;
    maximumDate?: Date;
  }) => void;
}

const DatePickerContext = createContext<DatePickerContextType | null>(null);
export const useDatePicker = (): DatePickerContextType => {
  const context = useContext(DatePickerContext);
  if (!context) {
    throw new Error('useDatePicker must use inside DateTimePickerProvider');
  }
  return context;
};

// Date picker provider component
export const DateTimePickerProvider: React.FC<{
  children: React.ReactNode;
  maximumDate?: Date;
  minimumDate?: Date;
}> = ({ children, maximumDate, minimumDate }) => {
  // Bottom sheet reference
  const bottomSheetModalRef = useModal();

  // State management
  const [isVisible, setIsVisible] = useState(false);
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [onSelectCallback, setOnSelectCallback] = useState<
    (date: Date) => void
  >(() => {});
  const [pickerMinDate, setPickerMinDate] = useState<Date | undefined>(
    undefined,
  );
  const [pickerMaxDate, setPickerMaxDate] = useState<Date | undefined>(
    undefined,
  );

  // Function to open date picker
  const openDatePicker = useCallback(
    ({
      initialDate,
      onSelect,
      minimumDate,
      maximumDate,
    }: {
      initialDate: Date;
      onSelect: (date: Date) => void;
      minimumDate?: Date;
      maximumDate?: Date;
    }) => {
      Keyboard.dismiss();
      setCurrentDate(initialDate);
      setOnSelectCallback(() => onSelect);
      setPickerMinDate(minimumDate);
      setPickerMaxDate(maximumDate);
      setIsVisible(true);

      // Ensure bottom sheet is rendered
      setTimeout(() => {
        bottomSheetModalRef.present();
      }, 100);
    },
    [bottomSheetModalRef],
  );

  // Handle date selection
  const handleDateSelect = useCallback(
    (date: Date | null) => {
      if (date) {
        onSelectCallback(date);
      }
      setIsVisible(false);
      bottomSheetModalRef.dismiss();
    },
    [onSelectCallback, bottomSheetModalRef],
  );

  // Handle close event
  const handleClose = useCallback(() => {
    setIsVisible(false);
    bottomSheetModalRef.dismiss();
  }, [bottomSheetModalRef]);

  return (
    <DatePickerContext.Provider value={{ openDatePicker }}>
      {children}
      {Platform.OS === 'android' ? (
        <DatetimePickerBottomSheetAndroid
          isVisible={isVisible}
          startDate={currentDate}
          onConfirm={handleDateSelect}
          onCancel={handleClose}
          minimumDate={
            pickerMinDate ??
            minimumDate ??
            (() => {
              const sixMonthsAgo = new Date();
              sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
              return sixMonthsAgo;
            })()
          }
          maximumDate={pickerMaxDate ?? maximumDate ?? new Date()}
          locale="zh"
        />
      ) : (
        <DatetimePickerBottomSheet
          isVisible={isVisible}
          title={translate('datetimePicker.title')}
          onConfirm={handleDateSelect}
          onCancel={handleClose}
          startDate={currentDate}
          confirmLabel={translate('datetimePicker.confirm')}
          bottomSheetModalRef={bottomSheetModalRef.ref}
          maximumDate={pickerMaxDate ?? maximumDate ?? new Date()}
          minimumDate={
            pickerMinDate ??
            minimumDate ??
            (() => {
              const sixMonthsAgo = new Date();
              sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
              return sixMonthsAgo;
            })()
          }
        />
      )}
    </DatePickerContext.Provider>
  );
};
