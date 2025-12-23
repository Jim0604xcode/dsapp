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
  EPOAFormSchema,
  EPOAFormState,
} from '@/viewModels/enduringPowerOfAttorney/enduringPowerOfAttorneyEditFormModel';
import FinalChapterSelector from '@/components/ui/FinalChapter/FinalChapterSelector';
import { EPOATYPE } from '@/viewModels/enduringPowerOfAttorney/enduringPowerOfAttorneyEditFormModel';
import { useEnduringPowerOfAttorneyEditFormViewModels } from '@/viewModels/enduringPowerOfAttorney/enduringPowerOfAttorneyEditFormViewModels';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import HighLightTitle from '@/components/ui/HighLightTitle';
import FinalChapterOpenBottomSheetInput from '@/components/ui/FinalChapter/FinalChapterOpenBottomSheetInput';
import RegularInput from '@/components/ui/RegularInput';
import FinalChapterUpdateAt from '@/components/ui/FinalChapter/FinalChapterUpdateAt';
import styles from '@/constants/cssBase';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { FINAL_CHAPTER_IDS } from '@/constants/buttonId/lifePlanning/finalChapter';
const getEPOAFormDefaultValues = () => {
  return {
    did_arrange: EPOADidArrangeType.NOT_YET,
    notes: '',
    updated_at: '',
  };
};
const getEPOAFormYupResolver = () => yupResolver(EPOAFormSchema);

const EnduringPowerOfAttorney = () => {
  const router = useRouter();
  const navigation = useNavigation();
  const { submitForm, data } = useEnduringPowerOfAttorneyEditFormViewModels();
  const { control, handleSubmit, setValue, getValues } = useForm<EPOAFormState>(
    {
      resolver: getEPOAFormYupResolver(),
      defaultValues: getEPOAFormDefaultValues(),
    },
  );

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
    if (v === EPOADidArrangeType.DID) {
      setArrangeTypeValue(
        translate('finalChapter.enduringPowerOfAttorney.select1'),
      );
    } else if (v === EPOADidArrangeType.NOT_DID) {
      setArrangeTypeValue(
        translate('finalChapter.enduringPowerOfAttorney.select2'),
      );
    } else if (v === EPOADidArrangeType.NOT_YET) {
      setArrangeTypeValue(
        translate('finalChapter.enduringPowerOfAttorney.select3'),
      );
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
          title={translate('finalChapter.enduringPowerOfAttorney.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            <Text key={1}>
              {translate('finalChapter.enduringPowerOfAttorney.header_r')}
            </Text>,
          ]}
        />
      ),
    });
  }, [navigation, router, handleSubmit, submitForm, setValue]);
  useEffect(() => {
    if (data && Object.keys(data).length > 0) {
      setValue('notes', data.notes);
      setValue('did_arrange', data.did_arrange);

      setValue('updated_at', formatterDDMMYYYY(data.updated_at));

      if (data.did_arrange === EPOADidArrangeType.DID) {
        setArrangeTypeValue(
          translate('finalChapter.enduringPowerOfAttorney.select1'),
        );
      } else if (data.did_arrange === EPOADidArrangeType.NOT_DID) {
        setArrangeTypeValue(
          translate('finalChapter.enduringPowerOfAttorney.select2'),
        );
      } else if (data.did_arrange === EPOADidArrangeType.NOT_YET) {
        setArrangeTypeValue(
          translate('finalChapter.enduringPowerOfAttorney.select3'),
        );
      }
    } else {
      setArrangeTypeValue(
        translate('finalChapter.enduringPowerOfAttorney.select3'),
      );
    }
  }, [data, setValue, setArrangeTypeValue]);
  const renderStatusContent = () => (
    <BottomSheetView>
      <Controller
        control={control}
        name="did_arrange"
        render={({ field: { onChange, value } }) => (
          <>
            <FinalChapterSelector
              handleSetArrangeType={handleSetArrangeType}
              handleCloseBottomSheet={handleCloseBottomSheet}
              value={value as EPOADidArrangeType}
              onChange={onChange}
              label={translate(
                'finalChapter.enduringPowerOfAttorney.form_field1',
              )}
              options={
                [
                  {
                    value: EPOADidArrangeType.DID,
                    label: translate(
                      'finalChapter.enduringPowerOfAttorney.select1',
                    ),
                    isMore: false,
                  },
                  {
                    value: EPOADidArrangeType.NOT_DID,
                    label: translate(
                      'finalChapter.enduringPowerOfAttorney.select2',
                    ),
                    isMore: false,
                  },
                  {
                    value: EPOADidArrangeType.NOT_YET,
                    label: translate(
                      'finalChapter.enduringPowerOfAttorney.select3',
                    ),
                    isMore: false,
                  },
                ] as EPOATYPE[]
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
              caption={translate(
                'finalChapter.enduringPowerOfAttorney.caption',
              )}
              learnMore={translate('finalChapter.main.learnMore')}
              href={translate(
                'finalChapter.enduringPowerOfAttorney.caption_href',
              )}
              hrefName={translate('finalChapter.main.caption_href_n')}
              eventId={FINAL_CHAPTER_IDS.EPA.KNOW_MORE}
            />
          </View>
          <View className="p-[16px] rounded-[8px]" style={styles.bg_s}>
            <FinalChapterOpenBottomSheetInput
              label={
                translate('finalChapter.enduringPowerOfAttorney.form_field1') +
                '?'
              }
              placeHolder={arrangeTypeValue || ''}
              handleOpenBottomSheet={handleOpenBottomSheet}
              required={true}
            />
            <RegularInput
              control={control}
              name={'notes'}
              label={translate(
                'finalChapter.enduringPowerOfAttorney.form_field2',
              )}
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
                translate('finalChapter.enduringPowerOfAttorney.form_field3') +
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
        snapPoints={['60%']}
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

export default EnduringPowerOfAttorney;
