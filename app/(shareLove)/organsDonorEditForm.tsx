/* eslint-disable */
import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Keyboard,
} from 'react-native';
import { ControlledInput, Text, View } from '@/components/ui';
import { colors } from '@/components/ui';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { translate } from '@/lib';
import AntDesign from '@expo/vector-icons/AntDesign';
import { yupResolver } from '@hookform/resolvers/yup';
import { ArrangeType } from '@/api/shareLove/organsDonor/organsDonorTypes';
import DonorSelector from '@/components/ui/DonorSelector';
import {
  odFormSchema,
  odFormState,
} from '@/viewModels/organsDonorEditForm/organsDonorEditFormModel';
import { useOrgansDonorEditFormViewModel } from '@/viewModels/organsDonorEditForm/organsDonorEditFormViewModels';
import { useMessage } from '@/constants/messageContext';
import styles from '@/constants/cssBase';
import RegularInput from '@/components/ui/RegularInput';
import { formatterDDMMYYYY } from '@/utils/moment';
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomSheetDefaultBackdropProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';

const getOdFormDefaultValues = () => {
  return {
    id: null,
    did_arrange_organ_donor: ArrangeType.NOT_YET,
    contact_organization: '',
    comment: '',
  };
};
const getOdFormYupResolver = () => yupResolver(odFormSchema);

const UserTestamentEditForm: React.FC = () => {
  const [updateAt, setUpdateAt] = useState<string>('');
  const { showMessage } = useMessage();
  const bottomSheetModalRef = useRef<BottomSheetModal>(null);
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [arrangeType, setArrangeType] = useState<string>(
    translate('common.select.placeholder'),
  );
  const {
    data,

    submitForm,
  } = useOrgansDonorEditFormViewModel(false);

  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<odFormState>({
    resolver: getOdFormYupResolver(),
    defaultValues: getOdFormDefaultValues(),
  });
  const handleKeyboardDismiss = () => {
    Keyboard.dismiss();
  };

  const didArrangeOrganDonor = useWatch({
    control,
    name: 'did_arrange_organ_donor',
  });

  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          showRightButtonPressAble={true}
          onRightPress={() => {
            if (getValues('did_arrange_organ_donor') !== ArrangeType.YES) {
              setValue('comment', '');
              setValue('contact_organization', '');
            }
            handleKeyboardDismiss();
            void handleSubmit(submitForm)();
          }}
          title={translate('shareLove.organs_donor.header_inedit_c')}
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            <Text key={1}>
              {translate('shareLove.organs_donor.header_inedit_r')}
            </Text>,
          ]}
        />
      ),
    });
  }, [navigation, handleSubmit, submitForm]);

  useEffect(() => {
    // const data = initData()
    if (data && data.length > 0) {
      const d = data[0];
      setValue('comment', d.comment);
      setValue('contact_organization', d.contact_organization);
      setValue(
        'did_arrange_organ_donor',
        d.did_arrange_organ_donor as ArrangeType,
      );
      setValue('id', d.organs_donor_id);
      setUpdateAt(d.updated_at);
      setArrangeType(() => {
        const arrangeType = d.did_arrange_organ_donor as ArrangeType;
        if (arrangeType === ArrangeType.YES)
          return translate('shareLove.organs_donor.select1');
        if (arrangeType === ArrangeType.NO)
          return translate('shareLove.organs_donor.select2');
        if (arrangeType === ArrangeType.NOT_YET)
          return translate('shareLove.organs_donor.select3');
        return translate('common.select.placeholder');
      });
    }
  }, [data, setValue, setArrangeType]);

  const handleSetArrangeType = (v: ArrangeType) => {
    setArrangeType(() => {
      if (v === ArrangeType.YES)
        return translate('shareLove.organs_donor.select1');
      if (v === ArrangeType.NO)
        return translate('shareLove.organs_donor.select2');
      if (v === ArrangeType.NOT_YET)
        return translate('shareLove.organs_donor.select3');
      return translate('common.select.placeholder');
    });
  };

  const openBottomSheet = () => {
    bottomSheetModalRef.current?.present();
  };

  const renderBackdrop = useCallback(
    (
      props: React.JSX.IntrinsicAttributes & BottomSheetDefaultBackdropProps,
    ) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        pressBehavior="close"
      />
    ),
    [],
  );

  return (
    <>
      <View style={styles.bg_p}>
        <ScrollView
          className="p-[16px] mb-[120px]"
          onScroll={handleKeyboardDismiss}
          keyboardShouldPersistTaps="handled">
          <View className="rounded-[8px] p-[16px]" style={styles.bg_s}>
            <View className="w-[100%]">
              <Text style={styles.tx_p} className="font-base_500 text-lg">
                {translate('shareLove.organs_donor.header_inedit_c')}
              </Text>
              <TouchableOpacity
                style={ODstyles.dropdownContainer}
                onPress={openBottomSheet}>
                <Text className="font-base_400 text-base text-textColors-primary">
                  {arrangeType}
                </Text>
                <AntDesign
                  name="caretdown"
                  size={12}
                  color={colors.grey[600]}
                />
              </TouchableOpacity>
            </View>

            {didArrangeOrganDonor === ArrangeType.YES && (
              <>
                <RegularInput
                  control={control}
                  name="contact_organization"
                  label={translate('shareLove.organs_donor.form_field2')}
                  placeHolder={translate('common.input.placeholder')}
                  className="w-[100%] mb-[12px]"
                  multiline={false}
                  maxLength={100}
                  required={
                    getValues('did_arrange_organ_donor') === ArrangeType.YES
                      ? true
                      : false
                  }
                />

                <RegularInput
                  control={control}
                  name="comment"
                  label={translate('shareLove.organs_donor.form_field3')}
                  placeHolder={translate('common.input.placeholder')}
                  className="w-[100%] mb-[12px]"
                  multiline={false}
                  maxLength={1000}
                />
              </>
            )}

            <Text className="font-base_500 text-sm" style={styles.tx_s}>
              {translate('shareLove.goods_donor.form_caption2')}{' '}
              {updateAt !== '' ? formatterDDMMYYYY(updateAt) : '-'}
            </Text>
          </View>
        </ScrollView>
      </View>

      <BottomSheetModal
        ref={bottomSheetModalRef}
        index={0}
        enablePanDownToClose={true}
        backdropComponent={renderBackdrop}
        enableContentPanningGesture={true}
        keyboardBehavior="extend"
        enableDynamicSizing={true}
        animationConfigs={{
          duration: 300,
        }}
        keyboardBlurBehavior="restore">
        <BottomSheetView>
          <Controller
            control={control}
            name="did_arrange_organ_donor"
            render={({ field: { onChange, value } }) => (
              <DonorSelector
                handleSetArrangeType={handleSetArrangeType}
                setModalVisible={() => bottomSheetModalRef.current?.dismiss()}
                value={value as ArrangeType}
                onChange={onChange}
                label={translate('shareLove.organs_donor.form_field1')}
                options={[
                  {
                    value: ArrangeType.YES,
                    label: translate('shareLove.organs_donor.select1'),
                  },
                  {
                    value: ArrangeType.NO,
                    label: translate('shareLove.organs_donor.select2'),
                  },
                  {
                    value: ArrangeType.NOT_YET,
                    label: translate('shareLove.organs_donor.select3'),
                  },
                ]}
              />
            )}
          />
          <Text>{errors.did_arrange_organ_donor?.message}</Text>
        </BottomSheetView>
      </BottomSheetModal>
    </>
  );
};

const ODstyles = StyleSheet.create({
  dropdownContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    paddingVertical: 12,
  },
});

export default UserTestamentEditForm;
