import React, { useEffect, useMemo } from 'react';
import { Keyboard, Dimensions } from 'react-native';
import { Text, View } from '@/components/ui';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { useLifeInsightsEditFormViewModel } from '@/viewModels/lifeInsightsEditForm/lifeInsightsEditFormViewModels';
import { useRouter } from 'expo-router';
import { unixparseToISO } from '@/utils/moment';
import styles from '@/constants/cssBase';
import RegularInput from '@/components/ui/RegularInput';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

const LifeInsightsEditForm: React.FC = () => {
  const {
    data,
    control,
    handleSubmit,
    submitForm,
    getValues,
    setValue,

    onBackPress,
  } = useLifeInsightsEditFormViewModel();
  const navigation = useNavigation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height } = Dimensions.get('window');
  const viewHeight = useMemo(() => {
    return (height - insets.top - 56 - insets.bottom) * 0.66;
  }, [height, insets.bottom, insets.top]);
  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          showRightButtonPressAble={true}
          onBackPress={onBackPress}
          onRightPress={() => {
            setValue('updated_at', unixparseToISO(Date.now() / 1000));
            Keyboard.dismiss();
            void handleSubmit(submitForm)();
          }}
          title={translate('personalLifeOverviewChart.life_insights.header')}
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            <Text key={1}>
              {translate(
                'personalLifeOverviewChart.life_insights.header_inedit_r',
              )}
            </Text>,
          ]}
        />
      ),
    });
  }, [
    navigation,
    handleSubmit,
    submitForm,
    data,
    getValues,
    setValue,

    router,
    onBackPress,
  ]);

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
                'personalLifeOverviewChart.life_insights.form_field1',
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

export default LifeInsightsEditForm;
