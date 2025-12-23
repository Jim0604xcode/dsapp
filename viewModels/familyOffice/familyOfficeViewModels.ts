import {
  useGetFamilyOffice,
  useCreateFamilyOffice,
  useEditFamilyOffice,
} from '@/api/shareLove/familyOffice/familyOfficeService';
import { useCallback, useEffect, useState } from 'react';
import { DDMMYYYYparseToISO, formatter } from '@/utils/moment';
import { useRouter } from 'expo-router';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { translate } from '@/lib';
import { Keyboard } from 'react-native';
import { LEGACY_IDS } from '@/constants/buttonId/lifePlanning/legacy';
import { log } from '@/analysis/analytics';
import i18next from 'i18next';
import { formatterDDMMYYYY } from '@/utils/moment';
import {
  getUtFormYupResolver,
  getUtFormDefaultValues,
  foFormState,
} from '@/viewModels/familyOffice/familyOfficeModel';
import { useForm, useWatch } from 'react-hook-form';
import { useDateTimePickerConfig, useModal } from '@/components/ui';
import { useLanguage } from '@/lib/i18n/LanguageContext';
interface FAQItem {
  k?: string;
  question: string;
  answer: string | boolean | { description: string }[];
}

const getWhiteData = (): FAQItem[] => {
  return i18next.t('shareLove.family_office.form_data', {
    returnObjects: true,
  }) as FAQItem[];
};
export const useFamilyOfficeViewModel = (deadUserID: string | undefined) => {
  const { language } = useLanguage();
  const grayDataInit: FAQItem[] = i18next.t(
    'shareLove.family_office.faq_data',
    {
      returnObjects: true,
    },
  ) as FAQItem[];
  const [grayData, setGrayData] = useState<FAQItem[]>(grayDataInit);
  useEffect(() => {
    setGrayData(grayData);
  }, [language, grayData]);

  const { data, isLoading, error, refetch } = useGetFamilyOffice(deadUserID)();
  const createFO = useCreateFamilyOffice();
  const editFO = useEditFamilyOffice();
  // const deleteFO = useDeleteFamilyOffice();
  const router = useRouter();
  const { setLoading } = useLoading();
  const { showMessage } = useMessage();
  const [updateAt, setUpdateAt] = useState<string>('');
  const [wd, setwd] = useState<FAQItem[]>(getWhiteData());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const bottomSheetModalRef = useModal();

  const handlePresentModalPress = useCallback(() => {
    bottomSheetModalRef.present();
  }, [bottomSheetModalRef]);

  const { formatDate } = useDateTimePickerConfig();
  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<foFormState>({
    resolver: getUtFormYupResolver(),
    defaultValues: getUtFormDefaultValues(),
  });
  const watchedValue = useWatch({
    control,
    name: ['did_family_office'],
  });

  const [pid, setPid] = useState<number | null>(null);
  useEffect(() => {
    if (data && data.length > 0) {
      const d = data[0];
      setValue('did_family_office', d.did_family_office);
      setValue(
        'did_family_office_date',
        d.did_family_office_date
          ? formatterDDMMYYYY(d.did_family_office_date)
          : '',
      );
      setValue('family_office_name', d.family_office_name);
      setValue('registeration_address', d.registeration_address);
      setValue('contact_person', d.contact_person);
      setValue('mobile', d.mobile);
      setValue('comment', d.comment);
      setValue('id', d.family_office_id);
      setUpdateAt(d.updated_at);
      setPid(d.family_office_id);
    }
  }, [data, setValue]);
  useEffect(() => {
    if (data && data.length > 0) {
      const d = data[0];
      // if not done, then set white data
      if (!d.did_family_office) {
        setwd([]);
        return;
      }

      const newWhiteData = getWhiteData();

      // if done, set fetched data
      const updatedData = newWhiteData.map(obj => {
        if (obj.k === 'did_family_office') {
          return {
            ...obj,
            answer: translate('shareLove.family_office.created_t'),
          };
        } else if (obj.k === 'did_family_office_date') {
          return {
            ...obj,
            answer: formatterDDMMYYYY(d.did_family_office_date),
          };
        } else if (obj.k === 'family_office_name') {
          return { ...obj, answer: d.family_office_name };
        } else if (obj.k === 'registeration_address') {
          return { ...obj, answer: d.registeration_address || '-' };
        } else if (obj.k === 'contact_person') {
          return { ...obj, answer: d.contact_person };
        } else if (obj.k === 'mobile') {
          return { ...obj, answer: d.mobile || '-' };
        } else if (obj.k === 'comment') {
          return { ...obj, answer: d.comment || '-' };
        } else if (obj.k === 'updated_at') {
          return { ...obj, answer: formatterDDMMYYYY(d.updated_at) };
        }
        return obj;
      });

      setwd(updatedData);
    } else {
      setwd([]);
    }
  }, [data]); // 移除了wd依赖
  useEffect(() => {
    if (error) {
      showMessage('error', translate('errors.unknownError.message'));
    }
    if (isLoading) {
      setLoading(true); // 開始加載
    }
    if (!isLoading) {
      setLoading(false); // 開始加載
    }
  }, [isLoading, error, setLoading, showMessage]);

  const setEmptyForm = useCallback(() => {
    setValue('did_family_office', false);
    setValue('did_family_office_date', '');
    setValue('family_office_name', '');
    setValue('registeration_address', '');
    setValue('contact_person', '');
    setValue('mobile', '');
    setValue('comment', '');
  }, [setValue]);

  // const handleDelFO = useCallback(
  //   (id: number) => {
  //     setLoading(true); // 開始加載
  //     deleteFO.mutate(
  //       { id: id },
  //       {
  //         onSuccess: () => {
  //           void refetch().then(() => {
  //             setLoading(false); // 停止加載
  //             router.back();
  //           });
  //         },

  //         onError: error => {
  //           console.error('Error:', error);
  //           setLoading(false); // 停止加載
  //           showMessage('error', translate('errors.unknownError.message'));
  //         },
  //       },
  //     );
  //   },
  //   [deleteFO, refetch, router, setLoading, showMessage],
  // );
  const submitForm = useCallback(
    (data: foFormState) => {
      Keyboard.dismiss();
      if (data.did_family_office_date) {
        data.did_family_office_date = DDMMYYYYparseToISO(
          data.did_family_office_date,
        );
      }

      setLoading(true); // 開始加載
      if (data.id) {
        log(LEGACY_IDS.FAMILY_OFFICE.SAVE_EDIT);
        // edit form
        editFO.mutate(
          { reqBody: { ...data }, id: data.id },
          {
            onSuccess: () => {
              void refetch().then(() => {
                setLoading(false); // 停止加載
                router.back();
              });
            },

            onError: error => {
              console.error('Error:', error);
              setLoading(false); // 停止加載
              showMessage('error', translate('userTestament.updateFailed'));
            },
          },
        );
      }
      if (!data.id) {
        log(LEGACY_IDS.FAMILY_OFFICE.SAVE_CREATE);
        // submit form
        createFO.mutate(
          { reqBody: { ...data } },
          {
            onSuccess: () => {
              void refetch().then(() => {
                setLoading(false); // 停止加載
                router.back();
              });
            },

            onError: error => {
              console.error('Error:', error);
              setLoading(false); // 停止加載
              showMessage('error', translate('userTestament.submitFailed'));
            },
          },
        );
      }
      if (data.did_family_office_date) {
        data.did_family_office_date = formatter(data.did_family_office_date);
      }
    },
    [createFO, editFO, router, refetch, setLoading, showMessage],
  );

  return {
    data,
    isLoading,
    submitForm,
    // handleDelFO,
    grayData,
    wd,
    updateAt,
    pid,
    setEmptyForm,
    handleSubmit,
    getValues,
    setValue,
    control,
    watchedValue,
    errors,
    showDatePicker,
    setShowDatePicker,
    handlePresentModalPress,
    formatDate,
    bottomSheetModalRef,
  };
};
