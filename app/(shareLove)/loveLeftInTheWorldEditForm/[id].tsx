/* eslint-disable */
import React, { useEffect } from 'react';

import { StyleSheet, ScrollView, Keyboard } from 'react-native';
import { Text, View } from '@/components/ui';
import { colors, Input } from '@/components/ui';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { Controller, useForm } from 'react-hook-form';
import { translate } from '@/lib';
import styles from '@/constants/cssBase';
import { yupResolver } from '@hookform/resolvers/yup';
import {
  llitwFormSchema,
  llitwFormState,
} from '@/viewModels/loveLeftInTheWorldEditForm/loveLeftInTheWorldEditFormModel';
import { useLoveLeftInTheWorldEditFormViewModel } from '@/viewModels/loveLeftInTheWorldEditForm/loveLeftInTheWorldEditFormViewModels';
import { useMessage } from '@/constants/messageContext';
import RegularInput from '@/components/ui/RegularInput';
export const getllitwFormDefaultValues = () => {
  return {
    id: null,
    title: '',
    content: '',
  };
};

export const getllitwFormYupResolver = () => yupResolver(llitwFormSchema);

const LoveLeftInTheWorldEditForm: React.FC = () => {
  const { showMessage } = useMessage();
  const navigation = useNavigation();
  const { data, submitForm } = useLoveLeftInTheWorldEditFormViewModel(false);
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<llitwFormState>({
    resolver: getllitwFormYupResolver(),
    defaultValues: getllitwFormDefaultValues(),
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
          title={translate('shareLove.love_left_in_the_world.header')}
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            <Text key={1}>
              {translate('shareLove.love_left_in_the_world.header_inedit_r')}
            </Text>,
          ]}
        />
      ),
    });
  }, [navigation, handleSubmit, submitForm]);

  useEffect(() => {
    if (data && data.length > 0) {
      const d = data[0];
      setValue('title', d.title);
      setValue('content', d.content);

      setValue('id', d.love_left_in_the_world_id);
    }
  }, [data, setValue]);

  return (
    <>
      <View style={styles.bg_p}>
        <ScrollView className="p-[16px] h-[100%]">
          <View
            className="rounded-[8px] p-[16px] gap-[12px]"
            style={styles.bg_s}>
            <RegularInput
              control={control}
              name="title"
              label={translate('shareLove.love_left_in_the_world.form_field1')}
              placeHolder={translate('common.input.placeholder')}
              className="w-[100%]"
              multiline={false}
              required={true}
            />

            <RegularInput
              control={control}
              name="content"
              label={translate('shareLove.love_left_in_the_world.form_field2')}
              placeHolder={translate('common.input.placeholder')}
              multiline={true}
              className="w-[100%] pb-[60px]"
              inputStyle={{
                minHeight: 100,
                textAlignVertical: 'top',
              }}
              required={true}
            />
          </View>
        </ScrollView>
      </View>
    </>
  );
};

export default LoveLeftInTheWorldEditForm;
