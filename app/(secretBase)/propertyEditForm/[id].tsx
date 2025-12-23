/* eslint-disable */
import React, { useCallback, useEffect } from 'react';
import { StyleSheet, ScrollView, Keyboard } from 'react-native';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { useRouter } from 'expo-router';
import { useLocalSearchParams } from 'expo-router';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { ControlledInput, Text, View } from '@/components/ui';
import { colors } from '@/components/ui';

import { useNavigation } from '@react-navigation/native';
import {
  propertyFormSchema,
  propertyFormState,
} from '@/viewModels/propertyEditForm/propertyEditFormModel';
import { usePropertyEditFormViewModel } from '@/viewModels/propertyEditForm/propertyEditFormViewModels';
import { useMessage } from '@/constants/messageContext';
import styles from '@/constants/cssBase';
import RegularInput from '@/components/ui/RegularInput';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
export const getPropertyFormDefaultValues = () => {
  return {
    id: null,
    property_name: '',
    property_address: '',
    remarks: '',
  };
};

export const getPropertyFormYupResolver = () => yupResolver(propertyFormSchema);

const PropertyEditForm = () => {
  const { data, submitForm } = usePropertyEditFormViewModel();
  const { showMessage } = useMessage();
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<propertyFormState>({
    resolver: getPropertyFormYupResolver(),
    defaultValues: getPropertyFormDefaultValues(),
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
          title={translate('secretBase.property.header_inedit')}
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            <Text key={1}>
              {translate('secretBase.property.header_inedit_r')}
            </Text>,
          ]}
        />
      ),
    });
  }, [navigation, handleSubmit, submitForm]);

  useEffect(() => {
    if (data && data.length > 0) {
      const d = data[0];
      setValue('property_address', d.property_address);
      setValue('property_name', d.property_name);
      setValue('remarks', d.remarks);

      setValue('id', d.property_id);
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
          name="property_name"
          label={translate('secretBase.property.form_field1')}
          placeHolder={translate('common.input.placeholder')}
          className="w-[100%]"
          multiline={false}
          required={true}
        />
        <RegularInput
          control={control}
          name="property_address"
          label={translate('secretBase.property.form_field2')}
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
          label={translate('secretBase.property.form_field3')}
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

export default PropertyEditForm;
