import React, { useCallback, useEffect, useMemo } from 'react';
import { TouchableOpacity, Platform, Keyboard } from 'react-native';
import { Text, TouchableOpacity_, View } from '@/components/ui';
import { colors } from '@/components/ui';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { Controller } from 'react-hook-form';
import { translate } from '@/lib';
import GenderSelector from '@/components/ui/GenderSelector';
import { SvgImages } from '@/assets/images';
import DateTimePickerBottomSheet from '@/components/ui/DatetimePickerBottomSheet';
import { formatterDDMMYYYY } from '@/utils/moment';
import { useUserTestamentViewModel } from '@/viewModels/userTestament/userTestamentViewModels';
import styles from '@/constants/cssBase';
import RegularInput from '@/components/ui/RegularInput';
import DatetimePickerBottomSheetAndroid from '@/components/ui/DatetimePickerBottomSheetAndroid';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

// import { useReserveAdsViewModels } from '@/viewModels/reserveAdsViewModels';

const UserTestamentEditForm: React.FC = () => {
  const navigation = useNavigation();
  const {
    submitForm,
    setEmptyForm,
    updateAt,
    pid,
    handleSubmit,
    getValues,
    setValue,
    control,
    watchedValue,
    errors,
    showDatePicker,
    setShowDatePicker,
    handlePresentModalPress,
    formatDate,
    bottomSheetModalRef,
  } = useUserTestamentViewModel(undefined);

  const onDateChange = useCallback(
    (selectedDate?: Date) => {
      setShowDatePicker(false);
      if (selectedDate) {
        setValue(
          'did_testament_date',
          formatterDDMMYYYY(selectedDate.toISOString()),
        );
      }
    },
    [setShowDatePicker, setValue],
  );

  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          showRightButtonPressAble={false}
          // onRightPress={() => {
          //   Keyboard.dismiss();

          //   // if testament not done, clear input field before update
          //   if (!getValues('did_testament')) {
          //     setEmptyForm();
          //   }
          //   void handleSubmit(submitForm)();
          // }}
          title={translate('shareLove.user_testament.header_inedit')}
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            <TouchableOpacity_
              key={1}
              disabled={
                pid === null && !getValues('did_testament') ? true : false
              }
              onPress={() => {
                Keyboard.dismiss();

                // if testament not done, clear input field before update
                if (!getValues('did_testament')) {
                  setEmptyForm();
                }
                void handleSubmit(submitForm)();
              }}
              className="me-[4px]">
              <Text>
                {translate('shareLove.user_testament.header_inedit_r')}
              </Text>
            </TouchableOpacity_>,
          ]}
        />
      ),
    });
  }, [
    navigation,
    handleSubmit,
    submitForm,
    pid,
    getValues,
    setValue,
    setEmptyForm,
  ]);

  const renderDatePickerAndroid = useMemo(() => {
    return (
      <Controller
        control={control}
        name="did_testament_date"
        render={({ field: { onChange } }) => (
          <DatetimePickerBottomSheetAndroid
            isVisible={showDatePicker}
            minimumDate={
              new Date(new Date().setFullYear(new Date().getFullYear() - 100))
            }
            maximumDate={new Date()}
            onConfirm={date => {
              if (date) {
                onChange(date);
                onDateChange(date);
              }
              bottomSheetModalRef.dismiss();
              setShowDatePicker(false);
            }}
            onCancel={() => {
              bottomSheetModalRef.dismiss();
              setShowDatePicker(false);
            }}
          />
        )}
      />
    );
  }, [
    showDatePicker,
    bottomSheetModalRef,
    control,
    onDateChange,
    setShowDatePicker,
  ]);

  const renderDatePickerIOS = useMemo(() => {
    return (
      <Controller
        control={control}
        name="did_testament_date"
        render={({ field: { onChange } }) => (
          <DateTimePickerBottomSheet
            bottomSheetModalRef={bottomSheetModalRef.ref}
            isVisible={showDatePicker}
            title={translate('shareLove.user_testament.form_field2')}
            showBackButton={true}
            minimumDate={
              new Date(new Date().setFullYear(new Date().getFullYear() - 100))
            }
            maximumDate={new Date()}
            onConfirm={date => {
              if (date) {
                onChange(date);
                onDateChange(date);
              }
              bottomSheetModalRef.dismiss();
              setShowDatePicker(false);
            }}
            onCancel={() => {
              bottomSheetModalRef.dismiss();
              setShowDatePicker(false);
            }}
            confirmLabel={translate('common.button.confirm')}
            dateFormat={formatDate}
          />
        )}
      />
    );
  }, [
    bottomSheetModalRef,
    control,
    formatDate,
    onDateChange,
    showDatePicker,
    setShowDatePicker,
  ]);
  // const { viewHeight } = useReserveAdsViewModels();
  return (
    <>
      <View style={styles.bg_p}>
        <KeyboardAwareScrollView
          className="p-[16px] mb-[140px]"
          bottomOffset={10}
          keyboardShouldPersistTaps="handled"
          // style={{ height: viewHeight }}
        >
          <View className="rounded-[8px] p-[16px]" style={styles.bg_s}>
            <View className="w-[100%] mt-[12px]">
              <Controller
                control={control}
                name="did_testament"
                render={({ field: { onChange, value } }) => (
                  <GenderSelector
                    value={value}
                    onChange={onChange}
                    label={translate('shareLove.user_testament.form_field1')}
                    options={[
                      {
                        value: true,
                        label: translate('shareLove.user_testament.created_t'),
                      },
                      {
                        value: false,
                        label: translate('shareLove.user_testament.created_f'),
                      },
                    ]}
                  />
                )}
              />
            </View>

            {/* Birthday field */}
            {watchedValue[0] && (
              <>
                <View className="w-[100%] mt-[12px]">
                  <Text className="font-base_500 text-lg" style={styles.tx_p}>
                    {translate('shareLove.user_testament.form_field2')}
                    <Text style={{ color: colors.primary[500] }}>
                      {translate('common.input.requiredSymbol')}
                    </Text>
                  </Text>
                  <TouchableOpacity
                    onPress={() => {
                      setShowDatePicker(true);
                      if (Platform.OS === 'ios') {
                        handlePresentModalPress();
                      }
                    }}
                    className="border border-textColors-border rounded-lg px-[16px] py-[12px] mt-[2px]">
                    <Controller
                      control={control}
                      name="did_testament_date"
                      render={({ field: { value } }) => (
                        <View className="flex-row  justify-between items-center">
                          <Text
                            className="font-base_400 text-base"
                            style={value ? styles.tx_p : styles.tx_placeHolder}>
                            {value
                              ? value
                              : translate('common.button.mutli_select')}
                          </Text>
                          <SvgImages.Caretdown width={16} height={16} />
                        </View>
                      )}
                    />
                  </TouchableOpacity>
                  {errors.did_testament_date && (
                    <Text
                      className="font-base_500 text-base"
                      style={styles.tx_error}>
                      {errors.did_testament_date?.message}
                    </Text>
                  )}
                </View>

                {Platform.OS === 'android' && renderDatePickerAndroid}
                {Platform.OS === 'ios' && renderDatePickerIOS}

                <RegularInput
                  control={control}
                  name={'testament_store_in'}
                  label={translate('shareLove.user_testament.form_field3')}
                  placeHolder={translate('common.input.placeholder')}
                  className="w-[100%] mt-[12px]"
                  inputStyle={{
                    textAlignVertical: 'top',
                  }}
                  multiline={false}
                  required={true}
                />

                <RegularInput
                  control={control}
                  name={'comment'}
                  label={translate('shareLove.user_testament.form_field4')}
                  placeHolder={translate('common.input.placeholder')}
                  className="w-[100%] mt-[12px] pb-[100px]"
                  inputStyle={{
                    minHeight: 100,
                    textAlignVertical: 'top',
                  }}
                  multiline={true}
                  required={false}
                />
              </>
            )}

            <Text className="font-base_500 text-sm" style={styles.tx_s}>
              {translate('shareLove.goods_donor.form_caption2')}{' '}
              {updateAt !== '' ? formatterDDMMYYYY(updateAt) : '-'}
            </Text>
          </View>
        </KeyboardAwareScrollView>
      </View>
    </>
  );
};

export default UserTestamentEditForm;
