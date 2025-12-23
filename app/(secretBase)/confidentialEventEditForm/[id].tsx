/* eslint-disable */
import React, { useEffect } from 'react';
import { StyleSheet, ScrollView, Image, Keyboard } from 'react-native';

import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';

import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { ControlledInput, View, Text } from '@/components/ui';
import { colors } from '@/components/ui';

import { useNavigation } from '@react-navigation/native';
import {
  confidentialEventFormSchema,
  confidentialEventFormState,
} from '@/viewModels/confidentialEventEditForm/confidentialEventEditFormModel';
import { useConfidentialEventEditFormViewModel } from '@/viewModels/confidentialEventEditForm/confidentialEventEditFormViewModels';
import { useMessage } from '@/constants/messageContext';
import styles from '@/constants/cssBase';
import RegularInput from '@/components/ui/RegularInput';

export const getConfidentialEventFormDefaultValues = () => {
  return {
    id: null,
    event_name: '',
    event_details: '',
  };
};

export const getConfidentialEventFormYupResolver = () =>
  yupResolver(confidentialEventFormSchema);

const ConfidentialEventEditForm = () => {
  const { showMessage } = useMessage();

  const { data, submitForm } = useConfidentialEventEditFormViewModel(false);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<confidentialEventFormState>({
    resolver: getConfidentialEventFormYupResolver(),
    defaultValues: getConfidentialEventFormDefaultValues(),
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
          title={translate('secretBase.confidentialEvent.header_inedit')}
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            <Text key={1}>
              {translate('secretBase.confidentialEvent.header_inedit_r')}
            </Text>,
          ]}
        />
      ),
    });
  }, [navigation, handleSubmit, submitForm]);

  useEffect(() => {
    if (data && data.length > 0) {
      const d = data[0];
      setValue('event_name', d.event_name);
      setValue('event_details', d.event_details);

      setValue('id', d.confidential_event_id);
    }
  }, [data, setValue]);

  return (
    <>
      <View style={styles.bg_p}>
        <ScrollView className="p-[16px] gap-[12px] mb-[140px]">
          <View
            className="p-[16px] gap-[12px] rounded-[8px]"
            style={styles.bg_s}>
            <RegularInput
              control={control}
              name="event_name"
              label={translate('secretBase.confidentialEvent.form_field1')}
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
              name="event_details"
              label={translate('secretBase.confidentialEvent.form_field2')}
              placeHolder={translate('common.input.placeholder')}
              className="w-[100%] pb-[60px]"
              inputStyle={{
                minHeight: 100,
                textAlignVertical: 'top',
              }}
              multiline={true}
              required={true}
            />
          </View>
        </ScrollView>
      </View>
    </>
  );
};

export default ConfidentialEventEditForm;
