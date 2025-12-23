/* eslint-disable */
import React, { useEffect, useMemo } from 'react';
import { StyleSheet, ScrollView, Keyboard, Dimensions } from 'react-native';
import { Text, View } from '@/components/ui';
import { colors, Input } from '@/components/ui';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { Controller, useForm } from 'react-hook-form';
import { translate } from '@/lib';
import { yupResolver } from '@hookform/resolvers/yup';
import { useDescribeYourselfTenSentencesEditFormViewModel } from '@/viewModels/describeYourselfTenSentencesEditForm/describeYourselfTenSentencesEditFormViewModels';
import {
  DYTSFormSchema,
  DYTSFormState,
} from '@/viewModels/describeYourselfTenSentencesEditForm/describeYourselfTenSentencesEditFormModel';
import { useRouter } from 'expo-router';
import { unixparseToISO } from '@/utils/moment';
import { useMessage } from '@/constants/messageContext';

import styles from '@/constants/cssBase';
import RegularInput from '@/components/ui/RegularInput';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
export const getDYTSFormDefaultValues = () => {
  return {
    id: null,
    content: '',
    updated_at: '',
  };
};
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const getDYTSFormYupResolver = () => yupResolver(DYTSFormSchema);

const DescribeYourselfTenSentencesEditForm: React.FC = () => {
  const { showMessage } = useMessage();
  const { data, submitForm } =
    useDescribeYourselfTenSentencesEditFormViewModel();

  const navigation = useNavigation();
  const router = useRouter();
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<DYTSFormState>({
    resolver: getDYTSFormYupResolver(),
    defaultValues: getDYTSFormDefaultValues(),
  });

  const insets = useSafeAreaInsets();
  const { height } = Dimensions.get('window');
  const viewHeight = useMemo(() => {
    return (height - insets.top - 56 - insets.bottom) * 0.66;
  }, []);

  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          showRightButtonPressAble={true}
          onRightPress={() => {
            setValue('updated_at', unixparseToISO(Date.now() / 1000));
            Keyboard.dismiss();
            void handleSubmit(submitForm)();
          }}
          title={translate(
            'personalLifeOverviewChart.describe_yourself_ten_sentences.header',
          )}
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            <Text key={1}>
              {translate(
                'personalLifeOverviewChart.describe_yourself_ten_sentences.header_inedit_r',
              )}
            </Text>,
          ]}
        />
      ),
    });
  }, [navigation, handleSubmit, submitForm]);
  useEffect(() => {
    if (data && Object.keys(data).length > 0) {
      setValue('content', data.content);
      setValue('updated_at', data.updated_at);
      setValue('id', data.describe_yourself_ten_sentences_id);
    }
  }, [data, setValue]);

  return (
    <>
      <View style={styles.bg_p}>
        <KeyboardAwareScrollView
          className="p-[16px] mb-[140px]"
          bottomOffset={10}
          keyboardShouldPersistTaps="handled">
          <View
            className="p-[16px] rounded-[8px]"
            style={{ ...styles.bg_s, height: viewHeight }}>
            <RegularInput
              control={control}
              name="content"
              label={translate(
                'personalLifeOverviewChart.describe_yourself_ten_sentences.form_field1',
              )}
              placeHolder={translate('common.input.placeholder')}
              className="w-[100%] mt-[12px] pb-[60px]"
              inputStyle={{
                minHeight: viewHeight - 120,
                textAlignVertical: 'top',
              }}
              multiline={true}
              required={true}
            />
          </View>
        </KeyboardAwareScrollView>
      </View>
    </>
  );
};

export default DescribeYourselfTenSentencesEditForm;
