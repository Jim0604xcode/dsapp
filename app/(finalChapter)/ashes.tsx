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
import { aFormSchema, aFormState } from '@/viewModels/ashes/ashesEditFormModel';
import FinalChapterSelector from '@/components/ui/FinalChapter/FinalChapterSelector';
import { ATYPE } from '@/viewModels/ashes/ashesEditFormModel';
import { useAshesEditFormViewModels } from '@/viewModels/ashes/ashesEditFormViewModels';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';

import styles from '@/constants/cssBase';
import RegularInput from '@/components/ui/RegularInput';
import FinalChapterUpdateAt from '@/components/ui/FinalChapter/FinalChapterUpdateAt';
import FinalChapterOpenBottomSheetInput from '@/components/ui/FinalChapter/FinalChapterOpenBottomSheetInput';
import HighLightTitle from '@/components/ui/HighLightTitle';
import { useKeyboardListenerViewModel } from '@/viewModels/keyboardListener';
import { useModal } from '@/components/ui/Modal';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { FINAL_CHAPTER_IDS } from '@/constants/buttonId/lifePlanning/finalChapter';
const getAFormDefaultValues = () => {
  return {
    did_arrange: ADidArrangeType.NOT_YET,
    notes: '',
    updated_at: '',
  };
};
const getAFormYupResolver = () => yupResolver(aFormSchema);

const Ashes = () => {
  const { keyboardHeight } = useKeyboardListenerViewModel();
  const [sheetContent, setSheetContent] = useState({
    snap: '80%',
  });
  useEffect(() => {
    // Snap points
    if (keyboardHeight === 0) {
      setSheetContent(s => {
        const d = { ...s };
        d.snap = '80%';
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
  const { submitForm, data } = useAshesEditFormViewModels();
  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<aFormState>({
    resolver: getAFormYupResolver(),
    defaultValues: getAFormDefaultValues(),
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
    if (v === ADidArrangeType.CB) {
      setArrangeTypeValue(translate('finalChapter.ashes.select1'));
      setSelectOption('CB');
    } else if (v === ADidArrangeType.SAITGOR) {
      setArrangeTypeValue(translate('finalChapter.ashes.select2'));
      setSelectOption('SAITGOR');
    } else if (v === ADidArrangeType.SAOTS) {
      setArrangeTypeValue(translate('finalChapter.ashes.select3'));
      setSelectOption('SAOTS');
    } else if (v === ADidArrangeType.CR) {
      setArrangeTypeValue(translate('finalChapter.ashes.select4'));
      setSelectOption('CR');
    } else if (v === ADidArrangeType.NOT_YET) {
      setArrangeTypeValue(translate('finalChapter.ashes.select5'));
      setSelectOption('NOT_YET');
    } else {
      if (getValues('custom')) {
        setArrangeTypeValue(getValues('custom'));
        setSelectOption('CUSTOM');
      } else {
        setArrangeTypeValue(translate('finalChapter.ashes.select6'));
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
    [setValue, selectOption],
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
          title={translate('finalChapter.ashes.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            <Text key={1}>{translate('finalChapter.ashes.header_r')}</Text>,
          ]}
        />
      ),
    });
  }, [navigation, router, handleSubmit, setValue, submitForm]);
  useEffect(() => {
    if (data && Object.keys(data).length > 0) {
      setValue('notes', data.notes);
      setValue('custom', data.custom);
      setValue('did_arrange', data.did_arrange);

      setValue('updated_at', formatterDDMMYYYY(data.updated_at));

      if (data.did_arrange === ADidArrangeType.CB) {
        setArrangeTypeValue(translate('finalChapter.ashes.select1'));
        setSelectOption('CB');
      } else if (data.did_arrange === ADidArrangeType.SAITGOR) {
        setArrangeTypeValue(translate('finalChapter.ashes.select2'));
        setSelectOption('SAITGOR');
      } else if (data.did_arrange === ADidArrangeType.SAOTS) {
        setArrangeTypeValue(translate('finalChapter.ashes.select3'));
        setSelectOption('SAOTS');
      } else if (data.did_arrange === ADidArrangeType.CR) {
        setArrangeTypeValue(translate('finalChapter.ashes.select4'));
        setSelectOption('CR');
      } else if (data.did_arrange === ADidArrangeType.NOT_YET) {
        setArrangeTypeValue(translate('finalChapter.ashes.select5'));
        setSelectOption('NOT_YET');
      } else {
        if (data.custom) {
          setArrangeTypeValue(data.custom);
          setSelectOption('CUSTOM');
        } else {
          setArrangeTypeValue(translate('finalChapter.ashes.select6'));
          setSelectOption('CUSTOM');
        }
      }
    } else {
      setArrangeTypeValue(translate('finalChapter.ashes.select5'));
      setSelectOption('NOT_YET');
    }
  }, [data, setValue]);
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
                  ? translate('finalChapter.ashes.select6')
                  : getValues('custom')
              }
              handleEditCustom={handleEditCustom}
              handleSetArrangeType={handleSetArrangeType}
              handleCloseBottomSheet={handleCloseBottomSheet}
              value={value as ADidArrangeType}
              onChange={onChange}
              label={translate('finalChapter.ashes.form_field1')}
              options={
                [
                  {
                    value: ADidArrangeType.CB,
                    label: translate('finalChapter.ashes.select1'),
                    isMore: true,
                    moreLink: translate('finalChapter.ashes.select1_href'),
                    eventId:
                      FINAL_CHAPTER_IDS.ASHES_DISPOSAL
                        .KNOW_MORE_COLUMBARIUM_NICHE,
                  },
                  {
                    value: ADidArrangeType.SAITGOR,
                    label: translate('finalChapter.ashes.select2'),
                    isMore: true,
                    moreLink: translate('finalChapter.ashes.select2_href'),
                    eventId:
                      FINAL_CHAPTER_IDS.ASHES_DISPOSAL
                        .KNOW_MORE_MEMORIAL_GARDEN,
                  },
                  {
                    value: ADidArrangeType.SAOTS,
                    label: translate('finalChapter.ashes.select3'),
                    isMore: true,
                    moreLink: translate('finalChapter.ashes.select3_href'),
                    eventId: FINAL_CHAPTER_IDS.ASHES_DISPOSAL.KNOW_MORE_SEA,
                  },
                  {
                    value: ADidArrangeType.CR,
                    label: translate('finalChapter.ashes.select4'),
                    isMore: true,
                    moreLink: translate('finalChapter.ashes.select4_href'),
                    eventId: FINAL_CHAPTER_IDS.ASHES_DISPOSAL.KNOW_MORE_RING,
                  },
                  {
                    value: ADidArrangeType.NOT_YET,
                    label: translate('finalChapter.ashes.select5'),
                    isMore: false,
                  },
                  {
                    value: ADidArrangeType.CUSTOM,
                    isMore: false,
                  },
                ] as ATYPE[]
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
              caption={translate('finalChapter.ashes.caption')}
              learnMore={translate('finalChapter.main.learnMore')}
              href={translate('finalChapter.ashes.caption_href')}
              hrefName={translate('finalChapter.main.caption_href_n')}
              eventId={FINAL_CHAPTER_IDS.ASHES_DISPOSAL.KNOW_MORE}
            />
          </View>

          <View className="p-[16px] rounded-[8px]" style={styles.bg_s}>
            <FinalChapterOpenBottomSheetInput
              label={translate('finalChapter.ashes.form_field1') + '?'}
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
              label={translate('finalChapter.ashes.form_field2')}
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
                translate('finalChapter.ashes.form_field3') +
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

export default Ashes;
