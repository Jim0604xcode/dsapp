import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Keyboard,
} from 'react-native';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { Text } from '@/components/ui';
import { colors } from '@/components/ui';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
} from '@gorhom/bottom-sheet';
import { translate } from '@/lib';
import { BottomSheetDefaultBackdropProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';
import { useLanguage } from '@/lib/i18n/LanguageContext';

interface DateTimePickerBottomSheetProps {
  title?: string;
  startDate?: Date | null;
  endDate?: Date | null;
  showBackButton?: boolean;
  onConfirm?: (selectedDate: Date | null) => void;
  onCancel?: () => void;
  isVisible: boolean;
  minimumDate?: Date;
  maximumDate?: Date;
  startDateLabel?: string | null;
  endDateLabel?: string | null;
  confirmLabel?: string;
  dateFormat?: (date: Date) => string;
  bottomSheetModalRef: React.RefObject<BottomSheetModal | null>;
  isSelectingEndDate?: boolean;
}

const DateTimePickerBottomSheet = ({
  title = translate('datetimePicker.title'),
  startDate = null,
  endDate = null,
  showBackButton = false,
  onConfirm,
  onCancel,
  minimumDate,
  maximumDate,
  startDateLabel = null,
  endDateLabel = null,
  confirmLabel = translate('datetimePicker.confirm'),
  dateFormat = date => date.toDateString(),
  bottomSheetModalRef,
  isSelectingEndDate = false,
}: DateTimePickerBottomSheetProps) => {
  const insets = useSafeAreaInsets();
  // Determine if we should show the start and end date rows
  const showStartDateRow = startDateLabel !== null;
  const showEndDateRow = endDateLabel !== null;
  const { language } = useLanguage();

  const datePickerLocal = language === 'en' ? 'en' : 'zh';
  // Local state for date selection
  const [localStartDate, setLocalStartDate] = useState<Date | null>(startDate);
  const [localEndDate, setLocalEndDate] = useState<Date | null>(endDate);

  // Update local state when props change
  useEffect(() => {
    setLocalStartDate(startDate);
    setLocalEndDate(endDate);
  }, [startDate, endDate]);

  // const snapPoints = React.useMemo(() => {
  //   if (showStartDateRow && showEndDateRow) {
  //     return ['60%'];
  //   } else if (showStartDateRow || showEndDateRow) {
  //     return ['50%'];
  //   }
  //   return ['40%'];
  // }, [showStartDateRow, showEndDateRow]);

  // Handle bottom sheet visibility
  // useEffect(() => {

  //   const timer = setTimeout(()=>{
  //     if(bottomSheetModalRef.current){
  //       if (isVisible) {
  //         bottomSheetModalRef.current?.present();
  //       } else {
  //         bottomSheetModalRef.current?.dismiss();
  //       }
  //     }
  //   },1000)
  //   return () => clearTimeout(timer)
  // }, [isVisible, bottomSheetModalRef]);

  // Handle keyboard dismissal when bottom sheet is presented
  const handleBottomSheetPresent = useCallback(() => {
    Keyboard.dismiss();
  }, []);

  // Handle date change from the picker
  const handleDateChange = useCallback(
    (_: DateTimePickerEvent, selectedDate?: Date) => {
      if (Platform.OS === 'android' && !selectedDate) {
        return;
      }
      if (selectedDate) {
        if (isSelectingEndDate) {
          setLocalEndDate(selectedDate);
        } else {
          setLocalStartDate(selectedDate);
        }
      }
    },
    [isSelectingEndDate],
  );

  // Get the current date being edited
  const getCurrentEditDate = useCallback(() => {
    return isSelectingEndDate && localEndDate
      ? localEndDate
      : localStartDate || new Date();
  }, [isSelectingEndDate, localEndDate, localStartDate]);

  // Handle confirmation
  const handleConfirm = useCallback(() => {
    if (onConfirm) {
      onConfirm(getCurrentEditDate());
    }
    bottomSheetModalRef.current?.dismiss();
  }, [onConfirm, getCurrentEditDate, bottomSheetModalRef]);

  // Handle dismissal
  const handleDismiss = useCallback(() => {
    if (onCancel) {
      onCancel();
    }
  }, [onCancel]);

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

  // const handleAndroidDateChange = (event: any, date: Date | undefined) => {
  //   if (event.type === 'dismissed') {
  //     handleDismiss();
  //     return;
  //   }

  //   if (date) {
  //     handleDateChange(event, date);
  //     handleConfirm();
  //   }
  // };

  // if (Platform.OS === 'android') {
  //   return (
  //     <DateTimePicker
  //       value={getCurrentEditDate()}
  //       mode="date"
  //       display="default"
  //       onChange={handleAndroidDateChange}
  //       minimumDate={minimumDate}
  //       maximumDate={maximumDate}
  //       style={styles.picker}
  //       locale={datePickerLocal}
  //     />
  //   );
  // }

  return (
    <BottomSheetModal
      ref={bottomSheetModalRef}
      index={0}
      // snapPoints={[500, 500]}
      enablePanDownToClose={true}
      backdropComponent={renderBackdrop}
      onDismiss={handleDismiss}
      onAnimate={handleBottomSheetPresent}
      keyboardBehavior="extend"
      animationConfigs={{
        duration: 300,
      }}
      keyboardBlurBehavior="restore">
      <BottomSheetView
        style={[styles.container, { paddingBottom: insets.bottom }]}>
        {/* Header */}
        <View style={styles.header}>
          {showBackButton && (
            <TouchableOpacity
              onPress={() => bottomSheetModalRef.current?.dismiss()}
              style={styles.backButton}>
              <Ionicons
                name="arrow-back"
                size={24}
                color={colors.textColors.primary}
              />
            </TouchableOpacity>
          )}

          <Text className="text-lg font-base_500 text-center flex-1">
            {title}
          </Text>

          {showBackButton && <View style={styles.backButtonPlaceholder} />}
        </View>

        {/* Start Date Row - Only shown if startDateLabel is provided */}
        {showStartDateRow && (
          <View style={[styles.dateRow, styles.dateSelectionContainer]}>
            <Text className="font-base_500 text-base">{startDateLabel}</Text>
            <Text
              style={!isSelectingEndDate && styles.activeDateText}
              className="font-base_500 text-base">
              {localStartDate
                ? dateFormat(localStartDate)
                : translate('datetimePicker.notSelected')}
            </Text>
          </View>
        )}

        {/* Date Picker */}
        <View style={styles.pickerContainer}>
          <DateTimePicker
            value={getCurrentEditDate()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={handleDateChange}
            minimumDate={minimumDate}
            maximumDate={maximumDate}
            style={styles.picker}
            locale={datePickerLocal}
          />
        </View>

        {/* End Date Row - Only shown if endDateLabel is provided */}
        {showEndDateRow && (
          <View style={[styles.dateRow, styles.dateSelectionContainer]}>
            <Text className="font-base_500 text-base text-textColors-primary">
              {endDateLabel}
            </Text>
            <Text
              style={isSelectingEndDate && styles.activeDateText}
              className="font-base_500 text-base">
              {localEndDate
                ? dateFormat(localEndDate)
                : translate('datetimePicker.notSelected')}
            </Text>
          </View>
        )}

        {/* Confirm Button */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              styles.confirmButton,
              !getCurrentEditDate() && styles.disabledButton,
            ]}
            disabled={!getCurrentEditDate()}
            onPress={handleConfirm}>
            <Text className="text-white text-base font-base_500 text-center">
              {confirmLabel}
            </Text>
          </TouchableOpacity>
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
  activeDateText: {
    color: colors.primary[500],
    fontWeight: '600',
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
  backButton: {
    padding: 8,
  },
  backButtonPlaceholder: {
    width: 40,
  },
  dateSelectionContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderTopWidth: 1,
    borderTopColor: colors.grey[100],
    borderBottomColor: colors.grey[100],
  },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pickerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  picker: {
    flex: 1,
    width: '100%',
    height: 300,
  },
  iosPicker: {
    height: 300,
  },
  buttonContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  confirmButton: {
    backgroundColor: colors.primary[500],
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    backgroundColor: colors.grey[300],
  },
});

export default DateTimePickerBottomSheet;
