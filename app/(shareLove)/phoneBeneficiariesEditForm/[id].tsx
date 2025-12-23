/* eslint-disable */
import React, { useEffect, useState } from 'react';

import { Keyboard, ScrollView, TouchableOpacity } from 'react-native';
import { CountryPicker } from 'react-native-country-codes-picker';
import { ControlledInput, Text, View } from '@/components/ui';
import { colors, Input } from '@/components/ui';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { Controller, useForm } from 'react-hook-form';
import { translate } from '@/lib';
import { BeneficiaryType } from '@/api/shareLove/userBeneficiaries/userBeneficiariesTypes';
import AntDesign from '@expo/vector-icons/AntDesign';
import { yupResolver } from '@hookform/resolvers/yup';
import { usePhoneBeneficiariesEditFormViewModel } from '@/viewModels/phoneBeneficiariesEditForm/phoneBeneficiariesEditFormViewModels';
import {
  ubFormSchema,
  ubFormState,
} from '@/viewModels/phoneBeneficiariesEditForm/phoneBeneficiariesEditFormModel';
import { useMessage } from '@/constants/messageContext';
import RegularInput from '@/components/ui/RegularInput';
import styles from '@/constants/cssBase';
import { formatterDDMMYYYY } from '@/utils/moment';
import { getStorageLanguage } from '@/lib/storage';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
export const getUbFormDefaultValues = () => {
  return {
    id: null,
    beneficiary_type: BeneficiaryType.PHONE, // Use enum value
    platform_or_company: '',
    first_name: '',
    last_name: '',
    contact_country_code: '+852',
    contact_number: '',
    relation: '',
  };
};

export const getUbFormYupResolver = () => yupResolver(ubFormSchema);

const PhoneBeneficiariesEditForm: React.FC = () => {
  const [updateAt, setUpdateAt] = useState<string>('');
  const { showMessage } = useMessage();
  const { data, submitForm } = usePhoneBeneficiariesEditFormViewModel(false);
  const language = getStorageLanguage();
  const [targetLanguage, setTargetLanguage] = useState('zh');
  const [showCountryList, setShowCountryList] = useState(false);

  useEffect(() => {
    if (language === 'en') {
      setTargetLanguage('en');
    } else if (language === 'zh_hans') {
      setTargetLanguage('cn');
    } else {
      setTargetLanguage('zh');
    }
  }, [language]);

  const navigation = useNavigation();

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ubFormState>({
    resolver: getUbFormYupResolver(),
    defaultValues: getUbFormDefaultValues(),
  });

  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          showRightButtonPressAble={true}
          onRightPress={() => {
            Keyboard.dismiss();
            void handleSubmit(submitForm)();
          }}
          title={translate('shareLove.phone_beneficiaries.header')}
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            <Text key={1}>
              {translate('shareLove.phone_beneficiaries.header_inedit_r')}
            </Text>,
          ]}
        />
      ),
    });
  }, [navigation, handleSubmit, submitForm]);

  useEffect(() => {
    if (data && data.length > 0) {
      const d = data[0];
      setValue('beneficiary_type', d.beneficiary_type);
      setValue('contact_country_code', d.contact_country_code);
      setValue('contact_number', d.contact_number);
      setValue('first_name', d.first_name);
      setValue('last_name', d.last_name);
      setValue('platform_or_company', d.platform_or_company);
      setValue('relation', d.relation);
      setValue('id', d.beneficiary_id);
      setUpdateAt(d.updated_at);
    }
  }, [data, setValue]);

  return (
    <>
      <KeyboardAwareScrollView
        style={styles.bg_p}
        bottomOffset={62}
        keyboardShouldPersistTaps="handled">
        <View style={styles.bg_p}>
          <ScrollView className="p-[16px] mb-[140px]">
            <View className="rounded-[8px] p-[16px]" style={styles.bg_s}>
              <RegularInput
                control={control}
                name="platform_or_company"
                label={translate('shareLove.phone_beneficiaries.form_field1')}
                placeHolder={translate('common.input.placeholder')}
                className="w-[100%] mb-[12px]"
                multiline={false}
                required={true}
              />

              <View className="flex-row gap-2 mb-[12px]">
                <RegularInput
                  control={control}
                  name="first_name"
                  label={translate('shareLove.phone_beneficiaries.form_field2')} // Surname, but control first_name
                  placeHolder={translate('common.input.placeholder')}
                  className="w-[49%]"
                  multiline={false}
                  required={true}
                />
                <RegularInput
                  control={control}
                  name="last_name"
                  label={translate('shareLove.phone_beneficiaries.form_field3')} // First name, but control last_name
                  placeHolder={translate('common.input.placeholder')}
                  className="w-[49%]"
                  multiline={false}
                  required={true}
                />
              </View>

              <View className="w-[100%]">
                <Text className="font-base_500 text-lg" style={styles.tx_p}>
                  {translate('shareLove.phone_beneficiaries.form_field4')}
                  <Text style={{ color: colors.primary[500] }}>
                    {translate('common.input.requiredSymbol')}
                  </Text>
                </Text>
              </View>

              <View className="flex-row items-center gap-2 mb-[12px]">
                <View
                  className="w-[34%]  items-center border border-solid h-[40px] rounded-lg"
                  style={{ borderColor: colors.textColors.border }}>
                  <Controller
                    control={control}
                    name="contact_country_code"
                    rules={{ required: 'Country code is required' }}
                    render={({ field: { onChange, value } }) => (
                      <>
                        <TouchableOpacity
                          className="flex-row items-center justify-center mt-[7px]"
                          onPress={() => {
                            setShowCountryList(true);
                          }} // 打開選擇模態框
                        >
                          <Text className="ms-2 font-base_400 text-base text-color-primary">
                            {value || '+852'}
                          </Text>
                          <AntDesign
                            className="ms-4"
                            name="caretdown"
                            size={14}
                            style={{ color: colors.grey[400] }}
                          />

                          {/* <Ionicons name="chevron-down" size={20} color="#666" /> */}
                        </TouchableOpacity>
                        <CountryPicker
                          show={showCountryList}
                          lang={targetLanguage}
                          inputPlaceholder={translate(
                            'countryCode.placeholder',
                          )}
                          // when picker button press you will get the country object with dial code
                          pickerButtonOnPress={item => {
                            const callingCode = `${item.dial_code}`;
                            setShowCountryList(false);
                            onChange(callingCode);
                          }}
                          onBackdropPress={() => setShowCountryList(false)}
                          style={{ modal: { height: 600 } }}
                        />
                      </>
                    )}
                  />
                </View>

                <View className="w-[64%] mt-[7px]">
                  <Controller
                    control={control}
                    name="contact_number"
                    render={({ field: { onChange, value } }) => (
                      <Input
                        placeholder={translate('common.input.placeholder')}
                        value={value}
                        onChangeText={text => {
                          const numericValue = text.replace(/\D/g, '');
                          onChange(numericValue);
                        }}
                        keyboardType="numeric"
                        error={errors.contact_number?.message}
                      />
                    )}
                  />
                </View>
              </View>

              <RegularInput
                control={control}
                name="relation"
                label={translate('shareLove.phone_beneficiaries.form_field5')}
                placeHolder={translate('common.input.placeholder')}
                className="w-[100%] mb-[12px]"
                multiline={false}
                required={true}
              />

              <Text className="font-base_500 text-sm" style={styles.tx_s}>
                {translate('shareLove.goods_donor.form_caption2')}{' '}
                {updateAt !== '' ? formatterDDMMYYYY(updateAt) : '-'}
              </Text>
            </View>
          </ScrollView>
        </View>
      </KeyboardAwareScrollView>
    </>
  );
};

export default PhoneBeneficiariesEditForm;
