import React from 'react';
import { View, StyleSheet, Keyboard } from 'react-native';
import { Control, Controller, FieldErrors, FieldValues } from 'react-hook-form';
import { ComponentProps } from '@/viewModels/createpost/type';
import { SvgImages } from '@/assets/images';
import moment from 'moment';
import { useDatePicker } from '@/providers/DateTimePickerProvider';
import { colors, Text, TouchableOpacity_ } from '@/components/ui';
import { translate, TxKeyPath } from '@/lib';
import { EDIT_LIFE_MOMENT_IDS } from '@/constants/buttonId/editLifeMoment';

interface DateRangePickerProps extends ComponentProps {
  startDateName?: string;
  endDateName?: string;
  label?: string;
  required?: boolean;
  control: Control<FieldValues> | undefined;
  errors: FieldErrors<FieldValues> | undefined;
  minimumDate?: Date | null;
  maximumDate?: Date | null;
  watch: (name: string) => string;
  trigger?: (name: string | string[]) => Promise<boolean>;
}

// 替换日期格式化逻辑
const formatDate = (date: Date | null): string => {
  if (!date) return '';
  return moment(date).format('YYYY-MM-DD');
};

// 解析日期字符串
const parseDate = (dateString: string): Date | null => {
  if (!dateString) return null;
  const momentDate = moment(dateString, 'YYYY-MM-DD');
  return momentDate.isValid() ? momentDate.toDate() : null;
};

const validateStartDate = (
  startValue: string,
  endValue: string | undefined,
  translate: (key: TxKeyPath) => string,
) => {
  if (!startValue || !endValue) return true;
  const start = moment(startValue, 'YYYY-MM-DD', true);
  const end = moment(endValue, 'YYYY-MM-DD', true);
  if (!start.isValid() || !end.isValid()) return true;
  return start.isSameOrBefore(end)
    ? true
    : translate('post.dateRangePicker.startDateInvalid');
};

const validateEndDate = (
  endValue: string,
  startValue: string | undefined,
  translate: (key: TxKeyPath) => string,
) => {
  if (!endValue || !startValue) return true;
  const start = moment(startValue, 'YYYY-MM-DD', true);
  const end = moment(endValue, 'YYYY-MM-DD', true);
  if (!start.isValid() || !end.isValid()) return true;
  return end.isSameOrAfter(start)
    ? true
    : translate('post.dateRangePicker.endDateInvalid');
};

const DateRangePicker: React.FC<DateRangePickerProps> = ({
  control,
  errors,
  startDateName = 'startDate',
  endDateName = 'endDate',
  required = true,
  minimumDate = null,
  maximumDate = null,
  watch,
  trigger,
}) => {
  const { openDatePicker } = useDatePicker();

  return (
    <View style={styles.container}>
      <View style={styles.dateRangeContainer}>
        <View style={styles.dateFieldContainer}>
          <Controller
            control={control}
            name={startDateName}
            rules={{
              required: required
                ? translate('post.dateRangePicker.startDateRequired')
                : false,
              validate: (startValue: string) =>
                validateStartDate(startValue, watch(endDateName), translate),
            }}
            render={({
              field: { onChange, value },
            }: {
              field: { onChange: (value: string) => void; value: string };
            }) => (
              <View style={styles.datePickerWrapper}>
                <Text className="text-sm text-textColors-primary font-base_500">
                  {translate('post.dateRangePicker.startDate')}
                  {required && (
                    <Text style={{ color: colors.primary[500] }}>
                      {translate('common.input.requiredSymbol')}
                    </Text>
                  )}
                </Text>
                <TouchableOpacity_
                  eventId={EDIT_LIFE_MOMENT_IDS.SELECT_START_DATE}
                  style={styles.datePickerButton}
                  onPress={() => {
                    Keyboard.dismiss();
                    // 使用 DatePickerProvider 打开日期选择器
                    openDatePicker({
                      initialDate: value
                        ? parseDate(value) || new Date()
                        : new Date(),
                      onSelect: (date: Date) => {
                        onChange(formatDate(date));
                        // for endDateName validation
                        const endDateValue = watch(endDateName);
                        if (trigger && endDateValue) {
                          void trigger(endDateName);
                        }
                      },
                      minimumDate: minimumDate ?? undefined,
                      maximumDate: maximumDate ?? undefined,
                    });
                  }}>
                  <Text
                    className={
                      'text-base text-textColors-primary font-base_500'
                    }>
                    {value ? moment(value).format('DD/MM/YYYY') : 'DD/MM/YYYY'}
                  </Text>
                  <SvgImages.Caretdown
                    width={12}
                    height={12}
                    fill={colors.grey[400]}
                  />
                </TouchableOpacity_>

                {errors?.[startDateName] && (
                  <Text style={styles.errorText}>
                    {errors?.[startDateName]?.message?.toString()}
                  </Text>
                )}
              </View>
            )}
          />
        </View>

        {/* 结束日期 */}
        <View style={styles.dateFieldContainer}>
          <Controller
            control={control}
            name={endDateName}
            rules={{
              validate: (endValue: string) => {
                return validateEndDate(
                  endValue,
                  watch(startDateName),
                  translate,
                );
              },
            }}
            render={({
              field: { onChange, value },
            }: {
              field: { onChange: (value: string) => void; value: string };
            }) => (
              <View style={styles.datePickerWrapper}>
                <Text className="text-sm text-textColors-primary font-base_500">
                  {translate('post.dateRangePicker.endDate')}
                </Text>
                <TouchableOpacity_
                  eventId={EDIT_LIFE_MOMENT_IDS.SELECT_END_DATE}
                  style={styles.datePickerButton}
                  onPress={() => {
                    Keyboard.dismiss();
                    openDatePicker({
                      initialDate: value
                        ? parseDate(value) || new Date()
                        : new Date(),
                      onSelect: (date: Date) => {
                        onChange(formatDate(date));
                        const startDateValue = watch(startDateName);
                        if (trigger && startDateValue) {
                          void trigger(startDateName);
                        }
                      },
                      minimumDate: minimumDate ?? undefined,
                      maximumDate: maximumDate ?? undefined,
                    });
                  }}>
                  <Text
                    className={
                      'text-base text-textColors-primary font-base_500'
                    }>
                    {value ? moment(value).format('DD/MM/YYYY') : 'DD/MM/YYYY'}
                  </Text>
                  <SvgImages.Caretdown
                    width={12}
                    height={12}
                    fill={colors.grey[400]}
                  />
                </TouchableOpacity_>

                {errors?.[endDateName] && (
                  <Text style={styles.errorText}>
                    {errors?.[endDateName]?.message?.toString()}
                  </Text>
                )}
              </View>
            )}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  dateRangeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  dateFieldContainer: {
    flex: 1,
  },
  datePickerWrapper: {
    flexDirection: 'column',
    gap: 4,
  },

  datePickerButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.12)',
    borderRadius: 6,
    padding: 12,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    shadowColor: 'rgba(0, 0, 0, 0.05)',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 2,
    elevation: 1,
  },

  errorText: {
    color: '#EF4444',
    fontSize: 14,
    marginTop: 4,
  },
});

export default DateRangePicker;
