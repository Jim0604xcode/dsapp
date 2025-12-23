/* eslint-disable */
import React, { useEffect, useState } from 'react';
import { ScrollView, Keyboard, Alert } from 'react-native';
import { Text, View } from '@/components/ui';
import { colors } from '@/components/ui';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { useForm, useWatch } from 'react-hook-form';
import { translate } from '@/lib';
import { yupResolver } from '@hookform/resolvers/yup';
import * as ImagePicker from 'expo-image-picker';
import { useGoodsDonorEditFormViewModel } from '@/viewModels/goodsDonorEditForm/goodsDonorEditFormViewModels';
import {
  gdFormSchema,
  gdFormState,
} from '@/viewModels/goodsDonorEditForm/goodsDonorEditFormModel';
import { useMessage } from '@/constants/messageContext';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

export const getGdFormDefaultValues = () => {
  return {
    id: null,
    image_url_1: '',
    image_url_2: '',
    image_url_3: '',
    goods_info: '',
    donor_organization: '',
  };
};
// import { useLoading } from '@/constants/loadingContext';
export const getGdFormYupResolver = () => yupResolver(gdFormSchema);
import styles from '@/constants/cssBase';
import RegularInput from '@/components/ui/RegularInput';
import { formatterDDMMYYYY } from '@/utils/moment';
import GoodsDonorFormImages from '@/components/ShareLove/GoodsDonorFormImages';
const GoodsDonorEditForm: React.FC = () => {
  // const { setLoading } = useLoading();
  const [updateAt, setUpdateAt] = useState<string>('');
  const { showMessage } = useMessage();
  const {
    data,
    // initData,
    submitForm,
  } = useGoodsDonorEditFormViewModel(false);

  const navigation = useNavigation();

  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<gdFormState>({
    resolver: getGdFormYupResolver(),
    defaultValues: getGdFormDefaultValues(),
  });

  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          showRightButtonPressAble={true}
          onRightPress={async () => {
            Keyboard.dismiss();

            // await new Promise(resolve => setTimeout(()=>{
            // return resolve
            // }, 1000));
            void handleSubmit(submitForm)();
          }}
          title={translate('shareLove.goods_donor.header')}
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            <Text key={1}>
              {translate('shareLove.goods_donor.header_inedit_r')}
            </Text>,
          ]}
        />
      ),
    });
  }, [navigation, handleSubmit, submitForm]);
  useEffect(() => {
    if (data && data.length > 0) {
      const d = data[0];

      setValue('donor_organization', d.donor_organization);
      setValue('goods_info', d.goods_info);
      if (d.image_url_1) setValue('image_url_1', d.image_url_1);

      if (d.image_url_2) setValue('image_url_2', d.image_url_2);
      if (d.image_url_3) setValue('image_url_3', d.image_url_3);

      setValue('id', d.goods_donor_id);
      setUpdateAt(d.updated_at);
    }
  }, [data, setValue]);
  const onDeletePhoto = (
    key: 'image_url_1' | 'image_url_2' | 'image_url_3',
  ) => {
    setValue(key, '', {
      shouldValidate: true,
    });
  };
  const onSelectPhoto = async (
    key: 'image_url_1' | 'image_url_2' | 'image_url_3',
  ) => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert(
        translate('personalLifeOverviewChart.favorite_headshot.askingAuth'),
        translate('personalLifeOverviewChart.favorite_headshot.msg'),
      );
      return;
    }

    // 選擇圖片
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets) {
      const newImageUri = result.assets[0].uri;
      // Store both URI and file info
      setValue(key, newImageUri, {
        shouldValidate: true,
      });
      // sleep 1s to file is write to temp directory
    } else {
      console.error(translate('errors.unknownError.message'));
    }
  };
  // 使用 useWatch 監聽 image_url 的值
  const imageUrl_1 = useWatch({
    control,
    name: 'image_url_1',
    defaultValue: getGdFormDefaultValues().image_url_1,
  });

  const imageUrl_2 = useWatch({
    control,
    name: 'image_url_2',
    defaultValue: getGdFormDefaultValues().image_url_2,
  });

  const imageUrl_3 = useWatch({
    control,
    name: 'image_url_3',
    defaultValue: getGdFormDefaultValues().image_url_3,
  });

  return (
    <KeyboardAwareScrollView
      className="p-[16px] mb-[140px]"
      style={styles.bg_p}
      bottomOffset={62}
      keyboardShouldPersistTaps="handled">
      <View className="rounded-[8px] p-[16px]" style={styles.bg_s}>
        <Text className="font-base_500 text-sm text-textColors-secondary">
          {translate('shareLove.goods_donor.form_caption1')}
        </Text>

        <Text className="font-base_500 text-lg" style={styles.tx_p}>
          {translate('shareLove.goods_donor.form_field1')}
        </Text>
        <View
          className="w-[100%] rounded-[8px] my-[12px] p-[16px] border-2 flex-row justify-between items-center"
          style={{
            borderColor: errors.image_url_1
              ? '#FF4D4F'
              : colors.textColors.border,
          }}>
          <GoodsDonorFormImages
            obj={{
              image_url_1: imageUrl_1 || '',
              image_url_2: imageUrl_2 || '',
              image_url_3: imageUrl_3 || '',
            }}
            onSelectPhoto={onSelectPhoto}
            onDeletePhoto={onDeletePhoto}
            errors={errors}
          />
        </View>

        <RegularInput
          control={control}
          name="donor_organization"
          label={translate('shareLove.goods_donor.form_field2')}
          placeHolder={translate('common.input.placeholder')}
          className="w-[100%] pb-[60px] mb-[12px]"
          inputStyle={{
            minHeight: 100,
            textAlignVertical: 'top',
          }}
          multiline={true}
          required={true}
        />

        <RegularInput
          control={control}
          name="goods_info"
          label={translate('shareLove.goods_donor.form_field3')}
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
    </KeyboardAwareScrollView>
  );
};

export default GoodsDonorEditForm;
