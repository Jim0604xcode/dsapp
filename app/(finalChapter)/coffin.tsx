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
  cFormSchema,
  cFormState,
} from '@/viewModels/coffin/coffinEditFormModel';
import FinalChapterSelector from '@/components/ui/FinalChapter/FinalChapterSelector';
import { CTYPE } from '@/viewModels/coffin/coffinEditFormModel';
import { useCoffinEditFormViewModels } from '@/viewModels/coffin/coffinEditFormViewModels';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import HighLightTitle from '@/components/ui/HighLightTitle';
import FinalChapterOpenBottomSheetInput from '@/components/ui/FinalChapter/FinalChapterOpenBottomSheetInput';
import RegularInput from '@/components/ui/RegularInput';
import FinalChapterUpdateAt from '@/components/ui/FinalChapter/FinalChapterUpdateAt';
import styles from '@/constants/cssBase';
import { useKeyboardListenerViewModel } from '@/viewModels/keyboardListener';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { FINAL_CHAPTER_IDS } from '@/constants/buttonId/lifePlanning/finalChapter';
const getCFormDefaultValues = () => {
  return {
    did_arrange: CDidArrangeType.NOT_YET,
    notes: '',

    updated_at: '',
  };
};
const getCFormYupResolver = () => yupResolver(cFormSchema);

const Coffin = () => {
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
  const { submitForm, data } = useCoffinEditFormViewModels();
  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<cFormState>({
    resolver: getCFormYupResolver(),
    defaultValues: getCFormDefaultValues(),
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
    if (v === CDidArrangeType.CHINESE) {
      setArrangeTypeValue(translate('finalChapter.coffin.select1'));
      setSelectOption('CHINESE');
    } else if (v === CDidArrangeType.WEST) {
      setArrangeTypeValue(translate('finalChapter.coffin.select2'));
      setSelectOption('WEST');
    } else if (v === CDidArrangeType.EF) {
      setArrangeTypeValue(translate('finalChapter.coffin.select3'));
      setSelectOption('EF');
    } else if (v === CDidArrangeType.NOT_YET) {
      setArrangeTypeValue(translate('finalChapter.coffin.select4'));
      setSelectOption('NOT_YET');
    } else {
      if (getValues('custom')) {
        setArrangeTypeValue(getValues('custom'));
        setSelectOption('CUSTOM');
      } else {
        setArrangeTypeValue(translate('finalChapter.coffin.select5'));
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
    [selectOption, setValue, setArrangeTypeValue],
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
          // onBackPress={() => {
          //   router.replace({
          //     pathname: '/(finalChapter)/finalChapter', // 动态路由
          //   });
          // }}
          title={translate('finalChapter.coffin.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            <Text key={1}>{translate('finalChapter.coffin.header_r')}</Text>,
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
      if (data.did_arrange === CDidArrangeType.CHINESE) {
        setArrangeTypeValue(translate('finalChapter.coffin.select1'));
        setSelectOption('CHINESE');
      } else if (data.did_arrange === CDidArrangeType.WEST) {
        setArrangeTypeValue(translate('finalChapter.coffin.select2'));
        setSelectOption('WEST');
      } else if (data.did_arrange === CDidArrangeType.EF) {
        setArrangeTypeValue(translate('finalChapter.coffin.select3'));
        setSelectOption('EF');
      } else if (data.did_arrange === CDidArrangeType.NOT_YET) {
        setArrangeTypeValue(translate('finalChapter.coffin.select4'));
        setSelectOption('NOT_YET');
      } else {
        if (data.custom) {
          setArrangeTypeValue(data.custom);
          setSelectOption('CUSTOM');
        } else {
          setArrangeTypeValue(translate('finalChapter.coffin.select5'));
          setSelectOption('CUSTOM');
        }
      }
    } else {
      setArrangeTypeValue(translate('finalChapter.coffin.select4'));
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
                  ? translate('finalChapter.coffin.select5')
                  : getValues('custom')
              }
              handleEditCustom={handleEditCustom}
              handleSetArrangeType={handleSetArrangeType}
              handleCloseBottomSheet={handleCloseBottomSheet}
              value={value as CDidArrangeType}
              onChange={onChange}
              label={translate('finalChapter.coffin.form_field1')}
              options={
                [
                  {
                    value: CDidArrangeType.CHINESE,
                    label: translate('finalChapter.coffin.select1'),
                    isMore: true,
                    moreLink: translate('finalChapter.coffin.select1_href'),
                    eventId: FINAL_CHAPTER_IDS.COFFIN.KNOW_MORE_CHINESE,
                  },
                  {
                    value: CDidArrangeType.WEST,
                    label: translate('finalChapter.coffin.select2'),
                    isMore: true,
                    moreLink: translate('finalChapter.coffin.select2_href'),
                    eventId: FINAL_CHAPTER_IDS.COFFIN.KNOW_MORE_WESTERN,
                  },
                  {
                    value: CDidArrangeType.EF,
                    label: translate('finalChapter.coffin.select3'),
                    isMore: true,
                    moreLink: translate('finalChapter.coffin.select3_href'),
                    eventId: FINAL_CHAPTER_IDS.COFFIN.KNOW_MORE_ECO_FRIENDLY,
                  },
                  {
                    value: CDidArrangeType.NOT_YET,
                    label: translate('finalChapter.coffin.select4'),
                    isMore: false,
                  },
                  {
                    value: CDidArrangeType.CUSTOM,
                    isMore: false,
                  },
                ] as CTYPE[]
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
              caption={translate('finalChapter.coffin.caption')}
              learnMore={translate('finalChapter.main.learnMore')}
              href={translate('finalChapter.coffin.caption_href')}
              hrefName={translate('finalChapter.main.caption_href_n')}
              eventId={FINAL_CHAPTER_IDS.COFFIN.KNOW_MORE}
            />
          </View>

          <View className="p-[16px] rounded-[8px]" style={styles.bg_s}>
            <FinalChapterOpenBottomSheetInput
              label={translate('finalChapter.coffin.form_field1') + '?'}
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
              label={translate('finalChapter.coffin.form_field2')}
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
                translate('finalChapter.coffin.form_field3') +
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

export default Coffin;
