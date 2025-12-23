import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  TouchableOpacity,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
} from 'react-native';
import { Controller } from 'react-hook-form';
import { useProfileViewModel } from '@/viewModels/profile/updateProfileModel';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Button,
  colors,
  Input,
  Text,
  useDateTimePickerConfig,
} from '@/components/ui';
import { translate } from '@/lib';
import ProfilePhotoSelector from '@/components/ui/ProfilePhotoSelector';
import GenderSelector from '@/components/ui/GenderSelector';
// import DateTimePickerBottomSheet from '@/components/ui/DatetimePickerBottomSheet';
import { SvgImages } from '@/assets/images';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import DateTimePickerBottomSheet from '@/components/ui/DatetimePickerBottomSheet';
import styles from '@/constants/cssBase';
import { log } from '@/analysis/analytics';
import { PROFILE_IDS } from '@/constants/buttonId/profile';
import { useLanguage } from '@/lib/i18n/LanguageContext';

const UpdateProfileScreen = () => {
  const insets = useSafeAreaInsets();
  const {
    control,
    errors,
    handleSubmit,
    isFormValid,
    // showDatePicker,
    // setShowDatePicker,
    onSelectPhoto,
    // onDateChange,
    bottomSheetModalRef,
    handlePresentModalPress,
    submitProfile,
    isSubmitting,
    getValues,
    onDeletePhoto,
  } = useProfileViewModel();
  const { minimumBirthday, maximumBirthday, formatDate } =
    useDateTimePickerConfig();

  const params = useLocalSearchParams();

  const isForceEdit = params.isForceEdit === 'true' ? true : false;
  const navigation = useNavigation();

  const { language } = useLanguage();
  const datePickerLocal = language === 'en' ? 'en' : 'zh';
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          showRightButtonPressAble={true}
          title={translate('setting.profile_update.header')}
          showBackButton={!isForceEdit}
        />
      ),
    });
  }, [navigation, isForceEdit]);

  const _handleSubmit = () => {
    log(PROFILE_IDS.SAVE);
    void handleSubmit(submitProfile)();
  };

  // Format date for display
  const renderDatePickerAndroid = useMemo(() => {
    return (
      <Controller
        control={control}
        name="birthday"
        render={({ field: { onChange, value } }) => (
          <DateTimePicker
            value={value ? new Date(value) : new Date('2000-01-01')}
            mode="date"
            display={'spinner'}
            locale={datePickerLocal}
            onChange={(event, date) => {
              if (date) {
                onChange(date);
              }
              setShowDatePicker(false);
            }}
            minimumDate={minimumBirthday}
            maximumDate={maximumBirthday}
            // style={styles.picker}
          />
        )}
      />
    );
  }, [control, minimumBirthday, maximumBirthday, datePickerLocal]);

  const renderDatePickerIOS = useMemo(() => {
    return (
      <>
        <Controller
          control={control}
          name="birthday"
          render={({ field: { onChange } }) => (
            <DateTimePickerBottomSheet
              bottomSheetModalRef={bottomSheetModalRef.ref}
              isVisible={showDatePicker}
              title={translate('setting.profile_update.birthday')}
              showBackButton={true}
              onConfirm={date => {
                if (date) {
                  onChange(date);
                  // onDateChange(date);
                }
                bottomSheetModalRef.dismiss();
                // date 2025-07-09T17:40:54.430Z
                setShowDatePicker(false);
              }}
              onCancel={() => {
                bottomSheetModalRef.dismiss();
                setShowDatePicker(false);
              }}
              confirmLabel={translate('common.button.confirm')}
              dateFormat={formatDate}
              minimumDate={minimumBirthday}
              maximumDate={maximumBirthday}
            />
          )}
        />
      </>
    );
  }, [
    control,
    bottomSheetModalRef,
    showDatePicker,
    formatDate,
    minimumBirthday,
    maximumBirthday,
  ]);

  return (
    <View className="flex-1 bg-gray-100">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          className="flex-1 p-[16px] space-between"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View className="bg-white p-[16px] rounded-lg">
            {isForceEdit && (
              <Text className="text-sm font-base_500 text-textColors-secondary">
                {translate('setting.profile_update.before_use')}
              </Text>
            )}

            <View className="flex-row items-center my-[20px]">
              <Controller
                control={control}
                name="photo"
                render={({ field: { value } }) => (
                  <>
                    <ProfilePhotoSelector
                      imageUri={value}
                      onPress={() => void onSelectPhoto()}
                      size="lg"
                      showEditIcon={true}
                    />
                    {getValues('photo') && (
                      <TouchableOpacity
                        onPress={() => {
                          // 添加刪除圖片的點擊事件
                          onDeletePhoto(); // 假設您有一個 onDeletePhoto 回調函數
                        }}
                        style={{
                          // 絕對定位到右上角
                          position: 'absolute',
                          left: 90, // 稍微偏移以確保叉號可見
                          top: 15,
                          width: 30,
                          height: 30,
                          borderRadius: 15,
                          backgroundColor: 'rgba(0, 0, 0, 0.6)', // 半透明黑色背景
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}>
                        {/* 叉號圖標 */}
                        <Text
                          style={{
                            color: 'white',
                            fontSize: 16,
                            fontWeight: 'bold',
                          }}>
                          ×
                        </Text>
                      </TouchableOpacity>
                    )}
                  </>
                )}
              />
              {errors.photo && (
                <Text
                  className="font-base_500 text-base"
                  style={styles.tx_error}>
                  {errors.photo?.message}
                </Text>
              )}
            </View>

            <View className="flex-row items-center">
              <View style={{ flex: 5.5, marginRight: 20 }}>
                <Controller
                  control={control}
                  name="gender"
                  render={({ field: { onChange, value } }) => (
                    <GenderSelector
                      value={value}
                      onChange={onChange}
                      label={translate('setting.profile_update.call_at')}
                      options={[
                        {
                          value: 'male',
                          label: translate('setting.profile_update.mr'),
                        },
                        {
                          value: 'female',
                          label: translate('setting.profile_update.miss'),
                        },
                      ]}
                    />
                  )}
                />
                {errors.gender && (
                  <Text
                    className="font-base_500 text-base"
                    style={styles.tx_error}>
                    {errors.gender?.message}
                  </Text>
                )}
              </View>

              <View style={{ flex: 4.5 }}>
                <Controller
                  control={control}
                  name="nickName"
                  render={({ field: { onChange, value } }) => (
                    <Input
                      label={translate('setting.profile_update.nick_name')}
                      placeholder={translate('common.input.placeholder')}
                      value={value}
                      onChangeText={onChange}
                      required={true}
                    />
                  )}
                />
                {errors.nickName && (
                  <Text
                    className="font-base_500 text-base"
                    style={styles.tx_error}>
                    {errors.nickName?.message}
                  </Text>
                )}
              </View>
            </View>

            {/* Name fields in the same row with specific proportions */}
            <View className="flex-row w-full " style={{ marginTop: 20 }}>
              {/* First name takes 70% (7/10) of the space */}
              <View style={{ flex: 5.5, marginRight: 20 }}>
                <Controller
                  control={control}
                  name="firstName"
                  render={({ field: { onChange, value } }) => (
                    <Input
                      label={translate('setting.profile_update.first_name')}
                      placeholder={translate('common.input.placeholder')}
                      value={value}
                      onChangeText={onChange}
                      required={true}
                    />
                  )}
                />
                {errors.firstName && (
                  <Text
                    className="font-base_500 text-base"
                    style={styles.tx_error}>
                    {errors.firstName?.message}
                  </Text>
                )}
              </View>

              {/* Last name takes 30% (3/10) of the space */}
              <View style={{ flex: 4.5 }}>
                <Controller
                  control={control}
                  name="lastName"
                  render={({ field: { onChange, value } }) => (
                    <Input
                      label={translate('setting.profile_update.last_name')}
                      placeholder={translate('common.input.placeholder')}
                      value={value}
                      onChangeText={onChange}
                      required={true}
                    />
                  )}
                />
                {errors.lastName && (
                  <Text
                    className="font-base_500 text-base"
                    style={styles.tx_error}>
                    {errors.lastName?.message}
                  </Text>
                )}
              </View>
            </View>

            {/* Birthday field */}
            <View className="mt-4">
              <Text className="text-lg font-base_500 text-textColors-primary mb-[6px]">
                {translate('setting.profile_update.birthday')}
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
                className="border border-textColors-border rounded-lg p-4">
                <Controller
                  control={control}
                  name="birthday"
                  render={({ field: { value } }) => (
                    <View className="flex-row  justify-between items-center">
                      <Text
                        className={`font-base_500 text-base ${
                          value
                            ? 'text-textColors-primary'
                            : 'text-textColors-placeholder'
                        }`}>
                        {value
                          ? formatDate(value)
                          : translate('common.button.mutli_select')}
                      </Text>
                      <SvgImages.Caretdown width={16} height={16} />
                    </View>
                  )}
                />
              </TouchableOpacity>
              {errors.birthday && (
                <Text
                  className="font-base_500 text-base"
                  style={styles.tx_error}>
                  {errors.birthday?.message}
                </Text>
              )}
            </View>

            {/* Date Picker Bottom Sheet */}
            {renderDatePickerIOS}
            {showDatePicker &&
              Platform.OS === 'android' &&
              renderDatePickerAndroid}
          </View>
        </ScrollView>

        {/* Fixed button at the bottom */}
        <View
          className="bg-white py-4 px-6 shadow-lg"
          style={{
            paddingBottom: insets.bottom > 0 ? insets.bottom : 16,
          }}>
          <Button
            onPress={() => {
              _handleSubmit();
              // void handleSubmit(submitProfile)();
            }}
            disabled={!isFormValid || isSubmitting}
            loading={isSubmitting}
            label={translate('common.button.confirm')}
            size="lg"
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

export default UpdateProfileScreen;
