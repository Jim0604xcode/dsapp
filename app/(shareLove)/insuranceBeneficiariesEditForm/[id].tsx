/* eslint-disable */
import React, { useEffect, useRef, useState } from 'react';

import { StyleSheet, ScrollView, Keyboard } from 'react-native';
import { Text, View } from '@/components/ui';
import { colors, Input } from '@/components/ui';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { Controller, useForm } from 'react-hook-form';
import { translate } from '@/lib';
import { BeneficiaryType } from '@/api/shareLove/userBeneficiaries/userBeneficiariesTypes';
import { getStorageLanguage } from '@/lib/storage';
import { yupResolver } from '@hookform/resolvers/yup';
import { useInsuranceBeneficiariesEditFormViewModel } from '@/viewModels/insuranceBeneficiariesEditForm/insuranceBeneficiariesEditFormViewModels';
import {
  ubFormSchema,
  ubFormState,
} from '@/viewModels/insuranceBeneficiariesEditForm/insuranceBeneficiariesEditFormModel';
import { useMessage } from '@/constants/messageContext';
import styles from '@/constants/cssBase';
import RegularInput from '@/components/ui/RegularInput';
import { formatterDDMMYYYY } from '@/utils/moment';
export const getUbFormDefaultValues = () => {
  return {
    id: null,
    beneficiary_type: BeneficiaryType.INSURANCE, // Use enum value
    platform_or_company: '',
    first_name: '',
    last_name: '',
    relation: '',
  };
};

export const getUbFormYupResolver = () => yupResolver(ubFormSchema);

const InsuranceBeneficiariesEditForm: React.FC = () => {
  const [updateAt, setUpdateAt] = useState<string>('');
  const { showMessage } = useMessage();
  const { data, submitForm } =
    useInsuranceBeneficiariesEditFormViewModel(false);

  const navigation = useNavigation();
  const language = getStorageLanguage();
  // const viewRef = useRef<View>(null);

  // const measureView = () => {
  //       if (viewRef.current) {
  //         viewRef.current.measure?.((x, y, width, height, pageX, pageY) => {
  //         });
  //       }
  // };

  const {
    control,
    handleSubmit,
    getValues,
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
          title={translate('shareLove.insurance_beneficiaries.header')}
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            <Text key={1}>
              {translate('shareLove.insurance_beneficiaries.header_inedit_r')}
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
      <View style={styles.bg_p}>
        <ScrollView className="p-[16px] mb-[140px]">
          <View className="rounded-[8px] p-[16px]" style={styles.bg_s}>
            <RegularInput
              control={control}
              name="platform_or_company"
              label={translate('shareLove.insurance_beneficiaries.form_field1')}
              placeHolder={translate('common.input.placeholder')}
              className="w-[100%] mb-[12px]"
              multiline={false}
              required={true}
            />

            <View className="flex-row gap-2 mb-[12px]">
              <RegularInput
                control={control}
                name="first_name"
                label={translate(
                  'shareLove.insurance_beneficiaries.form_field2', // Beneficiary surname, 但control是first_name
                )}
                placeHolder={translate('common.input.placeholder')}
                className="w-[49%]"
                multiline={false}
                required={true}
              />

              <RegularInput
                control={control}
                name="last_name"
                label={translate(
                  'shareLove.insurance_beneficiaries.form_field3', // First name, 但control是last_name
                )}
                placeHolder={translate('common.input.placeholder')}
                className="w-[49%]"
                inputStyle={{
                  marginTop: language === 'en' ? 27 : 0,
                }}
                multiline={false}
                required={true}
              />
            </View>

            <RegularInput
              control={control}
              name="relation"
              label={translate('shareLove.insurance_beneficiaries.form_field4')}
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
    </>
  );
};

export default InsuranceBeneficiariesEditForm;
