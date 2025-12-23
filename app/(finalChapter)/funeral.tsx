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
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useModal } from '@/components/ui';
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
  fFormSchema,
  fFormState,
} from '@/viewModels/funeral/funeralEditFormModel';
import FinalChapterSelector from '@/components/ui/FinalChapter/FinalChapterSelector';
import { FTYPE } from '@/viewModels/funeral/funeralEditFormModel';
import { useFuneralEditFormViewModels } from '@/viewModels/funeral/funeralEditFormViewModels';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import styles from '@/constants/cssBase';
import HighLightTitle from '@/components/ui/HighLightTitle';
import FinalChapterOpenBottomSheetInput from '@/components/ui/FinalChapter/FinalChapterOpenBottomSheetInput';
import RegularInput from '@/components/ui/RegularInput';
import FinalChapterUpdateAt from '@/components/ui/FinalChapter/FinalChapterUpdateAt';
import { useKeyboardListenerViewModel } from '@/viewModels/keyboardListener';
import { FINAL_CHAPTER_IDS } from '@/constants/buttonId/lifePlanning/finalChapter';
const getFFormDefaultValues = () => {
  return {
    did_arrange: FDidArrangeType.NOT_YET,
    notes: '',
    updated_at: '',
  };
};
const getFFormYupResolver = () => yupResolver(fFormSchema);

const Funeral = () => {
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
  const { submitForm, data } = useFuneralEditFormViewModels();
  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<fFormState>({
    resolver: getFFormYupResolver(),
    defaultValues: getFFormDefaultValues(),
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
    if (v === FDidArrangeType.BURIAL) {
      setArrangeTypeValue(translate('finalChapter.funeral.select1'));
      setSelectOption('BURIAL');
    } else if (v === FDidArrangeType.CREMATION) {
      setArrangeTypeValue(translate('finalChapter.funeral.select2'));
      setSelectOption('CREMATION');
    } else if (v === FDidArrangeType.NOT_YET) {
      setArrangeTypeValue(translate('finalChapter.funeral.select3'));
      setSelectOption('NOT_YET');
    } else {
      if (getValues('custom')) {
        setArrangeTypeValue(getValues('custom'));
        setSelectOption('CUSTOM');
      } else {
        setArrangeTypeValue(translate('finalChapter.funeral.select4'));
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
    [setArrangeTypeValue, setValue, selectOption],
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
          title={translate('finalChapter.funeral.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            <Text key={1}>{translate('finalChapter.funeral.header_r')}</Text>,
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

      if (data.did_arrange === FDidArrangeType.BURIAL) {
        setArrangeTypeValue(translate('finalChapter.funeral.select1'));
        setSelectOption('BURIAL');
      } else if (data.did_arrange === FDidArrangeType.CREMATION) {
        setArrangeTypeValue(translate('finalChapter.funeral.select2'));
        setSelectOption('CREMATION');
      } else if (data.did_arrange === FDidArrangeType.NOT_YET) {
        setArrangeTypeValue(translate('finalChapter.funeral.select3'));
        setSelectOption('NOT_YET');
      } else {
        if (data.custom) {
          setArrangeTypeValue(data.custom);
          setSelectOption('CUSTOM');
        } else {
          setArrangeTypeValue(translate('finalChapter.funeral.select4'));
          setSelectOption('CUSTOM');
        }
      }
    } else {
      setArrangeTypeValue(translate('finalChapter.funeral.select3'));
      setSelectOption('NOT_YET');
    }
  }, [data, setValue, setArrangeTypeValue, setSelectOption]);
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
                  ? translate('finalChapter.funeral.select4')
                  : getValues('custom')
              }
              handleEditCustom={handleEditCustom}
              handleSetArrangeType={handleSetArrangeType}
              handleCloseBottomSheet={handleCloseBottomSheet}
              value={value as FDidArrangeType}
              onChange={onChange}
              label={translate('finalChapter.funeral.form_field1')}
              options={
                [
                  {
                    value: FDidArrangeType.BURIAL,
                    label: translate('finalChapter.funeral.select1'),
                    isMore: true,
                    moreLink: translate('finalChapter.funeral.select1_href'),
                    eventId: FINAL_CHAPTER_IDS.FUNERAL_METHOD.KNOW_MORE_BURIAL,
                  },
                  {
                    value: FDidArrangeType.CREMATION,
                    label: translate('finalChapter.funeral.select2'),
                    isMore: true,
                    moreLink: translate('finalChapter.funeral.select2_href'),
                    eventId:
                      FINAL_CHAPTER_IDS.FUNERAL_METHOD.KNOW_MORE_CREMATION,
                  },
                  {
                    value: FDidArrangeType.NOT_YET,
                    label: translate('finalChapter.funeral.select3'),
                    isMore: false,
                  },
                  {
                    value: FDidArrangeType.CUSTOM,
                    isMore: false,
                  },
                ] as FTYPE[]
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
              caption={translate('finalChapter.funeral.caption')}
              learnMore={translate('finalChapter.main.learnMore')}
              href={translate('finalChapter.funeral.caption_href')}
              hrefName={translate('finalChapter.main.caption_href_n')}
              eventId={FINAL_CHAPTER_IDS.FUNERAL_METHOD.KNOW_MORE}
            />
          </View>

          <View className="p-[16px] rounded-[8px]" style={styles.bg_s}>
            <FinalChapterOpenBottomSheetInput
              label={translate('finalChapter.funeral.form_field1') + '?'}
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
              label={translate('finalChapter.funeral.form_field2')}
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
                translate('finalChapter.funeral.form_field3') +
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

export default Funeral;
