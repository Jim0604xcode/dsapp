/* eslint-disable */
import React, { useEffect } from 'react';
import { StyleSheet, ScrollView, Keyboard } from 'react-native';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { ControlledInput, Text, View } from '@/components/ui';
import { colors } from '@/components/ui';

import { useNavigation } from '@react-navigation/native';
import {
  safetyDepositBoxFormSchema,
  safetyDepositBoxFormState,
} from '@/viewModels/safetyDepositBoxEditForm/safetyDepositBoxEditFormModel';
import { useSafetyDepositBoxEditFormViewModel } from '@/viewModels/safetyDepositBoxEditForm/safetyDepositBoxEditFormViewModels';
import { useMessage } from '@/constants/messageContext';
import styles from '@/constants/cssBase';
import RegularInput from '@/components/ui/RegularInput';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
export const getSafetyDepositBoxFormDefaultValues = () => {
  return {
    id: null,
    safety_deposit_box_name: '',
    safety_deposit_box_open_method: '',
    safety_deposit_box_address: '',
    remarks: '',
  };
};

export const getSafetyDepositBoxFormYupResolver = () =>
  yupResolver(safetyDepositBoxFormSchema);

const SafetyDepositBoxEditForm = () => {
  const { data, submitForm } = useSafetyDepositBoxEditFormViewModel();
  const { showMessage } = useMessage();
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<safetyDepositBoxFormState>({
    resolver: getSafetyDepositBoxFormYupResolver(),
    defaultValues: getSafetyDepositBoxFormDefaultValues(),
  });

  const navigation = useNavigation();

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
          title={translate('secretBase.safetyDepositBox.header_inedit')}
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            <Text key={1}>
              {translate('secretBase.safetyDepositBox.header_inedit_r')}
            </Text>,
          ]}
        />
      ),
    });
  }, [navigation, handleSubmit, submitForm]);

  useEffect(() => {
    if (data && data.length > 0) {
      const d = data[0];
      setValue('remarks', d.remarks);
      setValue('safety_deposit_box_address', d.safety_deposit_box_address);
      setValue('safety_deposit_box_name', d.safety_deposit_box_name);
      setValue(
        'safety_deposit_box_open_method',
        d.safety_deposit_box_open_method,
      );

      setValue('id', d.safety_deposit_box_id);
    }
  }, [data, setValue]);

  return (
    <KeyboardAwareScrollView
      className="p-[16px] mb-[140px]"
      style={styles.bg_p}
      bottomOffset={62}
      keyboardShouldPersistTaps="handled">
      <View className="p-[16px] gap-[12px] rounded-[8px]" style={styles.bg_s}>
        <RegularInput
          control={control}
          name="safety_deposit_box_name"
          label={translate('secretBase.safetyDepositBox.form_field1')}
          placeHolder={translate('common.input.placeholder')}
          className="w-[100%]"
          multiline={false}
          required={true}
        />
        <RegularInput
          control={control}
          name="safety_deposit_box_open_method"
          label={translate('secretBase.safetyDepositBox.form_field2')}
          placeHolder={translate('common.input.placeholder')}
          className="w-[100%]"
          multiline={false}
          required={true}
        />
        <RegularInput
          control={control}
          name="safety_deposit_box_address"
          label={translate('secretBase.safetyDepositBox.form_field3')}
          placeHolder={translate('common.input.placeholder')}
          className="w-[100%] pb-[60px]"
          inputStyle={{
            minHeight: 100,
            textAlignVertical: 'top',
          }}
          multiline={true}
          required={true}
        />
        <RegularInput
          control={control}
          name="remarks"
          label={translate('secretBase.safetyDepositBox.form_field4')}
          placeHolder={translate('common.input.placeholder')}
          className="w-[100%] pb-[60px]"
          inputStyle={{
            minHeight: 100,
            textAlignVertical: 'top',
          }}
          multiline={true}
        />
      </View>
    </KeyboardAwareScrollView>
  );
};

export default SafetyDepositBoxEditForm;
