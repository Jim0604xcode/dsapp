import React, { useCallback, useEffect, useState } from 'react';
import { Keyboard } from 'react-native';
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
} from '@gorhom/bottom-sheet';
import {
  dynamicFormatterWithISODDMMYYY,
  formatterDDMMYYYY,
  unixparseToISO,
} from '@/utils/moment';

import { Controller, useForm } from 'react-hook-form';

import { BottomSheetDefaultBackdropProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';
import { Text, View } from '@/components/ui';

import { translate } from '@/lib';
import { yupResolver } from '@hookform/resolvers/yup';
import {
  ADidArrangeType,
  CDidArrangeType,
  CPDidArrangeType,
  EPOADidArrangeType,
  FDidArrangeType,
  MPDidArrangeType,
  PCDidArrangeType,
} from '@/api/finalChapter/finalChapter/finalChapterTypes';
import {
  cpFormSchema,
  cpFormState,
} from '@/viewModels/ceremonyPreference/ceremonyPreferenceEditFormModel';
import FinalChapterSelector from '@/components/ui/FinalChapter/FinalChapterSelector';
import { CPTYPE } from '@/viewModels/ceremonyPreference/ceremonyPreferenceEditFormModel';
import { useCeremonyPreferenceEditFormViewModels } from '@/viewModels/ceremonyPreference/ceremonyPreferenceEditFormViewModels';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import styles from '@/constants/cssBase';
import FinalChapterOpenBottomSheetInput from '@/components/ui/FinalChapter/FinalChapterOpenBottomSheetInput';
import RegularInput from '@/components/ui/RegularInput';
import FinalChapterUpdateAt from '@/components/ui/FinalChapter/FinalChapterUpdateAt';
import HighLightTitle from '@/components/ui/HighLightTitle';
import { useKeyboardListenerViewModel } from '@/viewModels/keyboardListener';
import { useModal } from '@/components/ui/Modal';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { FINAL_CHAPTER_IDS } from '@/constants/buttonId/lifePlanning/finalChapter';
const getCPFormDefaultValues = () => {
  return {
    did_arrange: CPDidArrangeType.NOT_YET,
    notes: '',
    updated_at: '',
  };
};
const getCpFormYupResolver = () => yupResolver(cpFormSchema);

const CeremonyPreference = () => {
  const { keyboardHeight } = useKeyboardListenerViewModel();
  const [sheetContent, setSheetContent] = useState({
    snap: '60%',
  });
  useEffect(() => {
    // Snap points
    if (keyboardHeight === 0) {
      setSheetContent(s => {
        const d = { ...s };
        d.snap = '60%';
        return d;
      });
    } else {
      setSheetContent(s => {
        const d = { ...s };
        d.snap = '100%';
        return d;
      });
    }
  }, [keyboardHeight]);
  const router = useRouter();
  const navigation = useNavigation();
  const { submitForm, data } = useCeremonyPreferenceEditFormViewModels();
  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<cpFormState>({
    resolver: getCpFormYupResolver(),
    defaultValues: getCPFormDefaultValues(),
  });

  const [selectOption, setSelectOption] = useState<string>('');

  const [arrangeTypeValue, setArrangeTypeValue] = useState<string>();

  const handleSetArrangeType = (
    v:
      | PCDidArrangeType
      | MPDidArrangeType
      | EPOADidArrangeType
      | CPDidArrangeType
      | CDidArrangeType
      | FDidArrangeType
      | ADidArrangeType,
  ) => {
    if (v === CPDidArrangeType.BUDDHISM) {
      setArrangeTypeValue(translate('finalChapter.ceremonyPreference.select1'));
      setSelectOption('BUDDHISM');
    } else if (v === CPDidArrangeType.CHRISTIANITY) {
      setArrangeTypeValue(translate('finalChapter.ceremonyPreference.select2'));
      setSelectOption('CHRISTIANITY');
    } else if (v === CPDidArrangeType.TAOISM) {
      setArrangeTypeValue(translate('finalChapter.ceremonyPreference.select3'));
      setSelectOption('TAOISM');
    } else if (v === CPDidArrangeType.NOT_YET) {
      setArrangeTypeValue(translate('finalChapter.ceremonyPreference.select4'));
      setSelectOption('NOT_YET');
    } else {
      if (getValues('custom')) {
        setArrangeTypeValue(getValues('custom'));
        setSelectOption('CUSTOM');
      } else {
        setArrangeTypeValue(
          translate('finalChapter.ceremonyPreference.select5'),
        );
        setSelectOption('CUSTOM');
      }
    }
  };
  // 定義 BottomSheetModal 的 ref
  const bottomSheetModalRef = useModal();

  // 點擊右箭頭時觸發 BottomSheetModal
  const handleOpenBottomSheet = useCallback(() => {
    bottomSheetModalRef.present();
  }, [bottomSheetModalRef]);
  const handleCloseBottomSheet = useCallback(() => {
    bottomSheetModalRef.dismiss();
  }, [bottomSheetModalRef]);
  const handleEditCustom = useCallback(
    (s: string) => {
      setValue('custom', s);
      if (selectOption === 'CUSTOM') {
        setArrangeTypeValue(s);
      }
    },
    [setValue, setArrangeTypeValue, selectOption],
  );

  // 渲染 BottomSheetModal 的背景（Backdrop）
  const renderBackdrop = useCallback(
    (props: BottomSheetDefaultBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.5}
      />
    ),
    [],
  );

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
          title={translate('finalChapter.ceremonyPreference.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            <Text key={1}>
              {translate('finalChapter.ceremonyPreference.header_r')}
            </Text>,
          ]}
        />
      ),
    });
  }, [navigation, router, setValue, handleSubmit, submitForm]);
  useEffect(() => {
    if (data && Object.keys(data).length > 0) {
      setValue('notes', data.notes);
      setValue('custom', data.custom);
      setValue('did_arrange', data.did_arrange);
      setValue('updated_at', formatterDDMMYYYY(data.updated_at));
      if (data.did_arrange === CPDidArrangeType.BUDDHISM) {
        setArrangeTypeValue(
          translate('finalChapter.ceremonyPreference.select1'),
        );
        setSelectOption('CHINESE');
      } else if (data.did_arrange === CPDidArrangeType.CHRISTIANITY) {
        setArrangeTypeValue(
          translate('finalChapter.ceremonyPreference.select2'),
        );
        setSelectOption('WEST');
      } else if (data.did_arrange === CPDidArrangeType.TAOISM) {
        setArrangeTypeValue(
          translate('finalChapter.ceremonyPreference.select3'),
        );
        setSelectOption('EF');
      } else if (data.did_arrange === CPDidArrangeType.NOT_YET) {
        setArrangeTypeValue(
          translate('finalChapter.ceremonyPreference.select4'),
        );
        setSelectOption('NOT_YET');
      } else {
        if (data.custom) {
          setArrangeTypeValue(data.custom);
          setSelectOption('CUSTOM');
        } else {
          setArrangeTypeValue(
            translate('finalChapter.ceremonyPreference.select5'),
          );
          setSelectOption('CUSTOM');
        }
      }
    } else {
      setArrangeTypeValue(translate('finalChapter.ceremonyPreference.select4'));
      setSelectOption('NOT_YET');
    }
  }, [data, setValue, setSelectOption, setArrangeTypeValue]);
  const renderStatusContent = () => (
    <BottomSheetView
      style={{
        minHeight: keyboardHeight + 600,
        paddingBottom: keyboardHeight + 300, // Adjust padding based on keyboard height
      }}>
      <Controller
        control={control}
        name="did_arrange"
        render={({ field: { onChange, value } }) => (
          <>
            <FinalChapterSelector
              customValue={
                getValues('custom') === undefined
                  ? translate('finalChapter.ceremonyPreference.select5')
                  : getValues('custom')
              }
              handleEditCustom={handleEditCustom}
              handleSetArrangeType={handleSetArrangeType}
              handleCloseBottomSheet={handleCloseBottomSheet}
              value={value as CPDidArrangeType}
              onChange={onChange}
              label={translate('finalChapter.ceremonyPreference.form_field1')}
              options={
                [
                  {
                    value: CPDidArrangeType.BUDDHISM,
                    label: translate('finalChapter.ceremonyPreference.select1'),
                    isMore: true,
                    moreLink: translate(
                      'finalChapter.ceremonyPreference.select1_href',
                    ),
                    eventId:
                      FINAL_CHAPTER_IDS.FUNERAL_CEREMONY.KNOW_MORE_BUDDHISM,
                  },
                  {
                    value: CPDidArrangeType.TAOISM,
                    label: translate('finalChapter.ceremonyPreference.select2'),
                    isMore: true,
                    moreLink: translate(
                      'finalChapter.ceremonyPreference.select2_href',
                    ),
                    eventId:
                      FINAL_CHAPTER_IDS.FUNERAL_CEREMONY.KNOW_MORE_TAOISM,
                  },
                  {
                    value: CPDidArrangeType.CHRISTIANITY,
                    label: translate('finalChapter.ceremonyPreference.select3'),
                    isMore: true,
                    moreLink: translate(
                      'finalChapter.ceremonyPreference.select3_href',
                    ),
                    eventId:
                      FINAL_CHAPTER_IDS.FUNERAL_CEREMONY.KNOW_MORE_CHRISTIANITY,
                  },
                  {
                    value: CPDidArrangeType.NOT_YET,
                    label: translate('finalChapter.ceremonyPreference.select4'),
                    isMore: false,
                  },
                  {
                    value: CPDidArrangeType.CUSTOM,
                    isMore: false,
                  },
                ] as CPTYPE[]
              }
            />
          </>
        )}
      />
    </BottomSheetView>
  );

  return (
    <>
      <View style={styles.bg_p}>
        <KeyboardAwareScrollView
          className="p-[16px] gap-[12px] mb-[140px]"
          bottomOffset={62}
          keyboardShouldPersistTaps="handled">
          <View className="mb-[12px]">
            <HighLightTitle
              caption={translate('finalChapter.ceremonyPreference.caption')}
              learnMore={translate('finalChapter.main.learnMore')}
              href={translate('finalChapter.ceremonyPreference.caption_href')}
              hrefName={translate('finalChapter.main.caption_href_n')}
              eventId={FINAL_CHAPTER_IDS.FUNERAL_CEREMONY.KNOW_MORE}
            />
          </View>

          <View className="p-[16px] rounded-[8px]" style={styles.bg_s}>
            <FinalChapterOpenBottomSheetInput
              label={
                translate('finalChapter.ceremonyPreference.form_field1') + '?'
              }
              placeHolder={arrangeTypeValue || ''}
              handleOpenBottomSheet={handleOpenBottomSheet}
              required={true}
            />
            {errors.custom && (
              <Text className="mt-1 text-sm font-base_400 text-error">
                {errors.custom.message}
              </Text>
            )}
            <RegularInput
              control={control}
              name={'notes'}
              label={translate('finalChapter.ceremonyPreference.form_field2')}
              placeHolder={translate('common.input.placeholder')}
              className="w-[100%] mt-[12px] pb-[60px]"
              inputStyle={{
                minHeight: 100,
                textAlignVertical: 'top',
              }}
              multiline={true}
            />

            <FinalChapterUpdateAt
              placeHolder={
                translate('finalChapter.ceremonyPreference.form_field3') +
                ':' +
                dynamicFormatterWithISODDMMYYY(getValues('updated_at') || '-')
              }
            />
          </View>
        </KeyboardAwareScrollView>
      </View>
      <BottomSheetModal
        ref={bottomSheetModalRef.ref}
        index={0}
        snapPoints={[sheetContent.snap]}
        backdropComponent={renderBackdrop}
        enablePanDownToClose={true}
        enableContentPanningGesture={false}
        animationConfigs={{
          duration: 300,
        }}
        onDismiss={handleCloseBottomSheet}>
        {renderStatusContent()}
      </BottomSheetModal>
    </>
  );
};

export default CeremonyPreference;
