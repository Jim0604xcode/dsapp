import { useDateTimePickerConfig, useModal } from '@/components/ui';
import {
  useGetTestament,
  useCreateTestament,
  useEditTestament,
} from '@/api/shareLove/userTestament/userTestamentService';

import {
  getUtFormDefaultValues,
  getUtFormYupResolver,
  utFormState,
} from '@/viewModels/userTestament/userTestamentModel';
import { useCallback, useEffect, useState } from 'react';
import {
  DDMMYYYYparseToISO,
  formatter,
  formatterDDMMYYYY,
} from '@/utils/moment';
import { useRouter } from 'expo-router';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { translate } from '@/lib';
import { Keyboard } from 'react-native';
import { LEGACY_IDS } from '@/constants/buttonId/lifePlanning/legacy';
import { log } from '@/analysis/analytics';
import { useForm, useWatch } from 'react-hook-form';
import i18next from 'i18next';
import { useLanguage } from '@/lib/i18n/LanguageContext';
interface FAQItem {
  k?: string;
  question: string;
  answer: string | boolean | { description: string }[];
}

const getWhiteData = (): FAQItem[] => {
  return i18next.t('shareLove.user_testament.form_data', {
    returnObjects: true,
  }) as FAQItem[];
};
export const useUserTestamentViewModel = (deadUserID: string | undefined) => {
  const { language } = useLanguage();
  const grayDataInit: FAQItem[] = i18next.t(
    'shareLove.user_testament.faq_data',
    {
      returnObjects: true,
    },
  ) as FAQItem[];
  const [grayData, setGrayData] = useState<FAQItem[]>(grayDataInit);
  useEffect(() => {
    setGrayData(grayData);
  }, [language, grayData]);

  const { data, isLoading, error, refetch } = useGetTestament(deadUserID)();
  const createUserTestament = useCreateTestament();
  const editUserTestament = useEditTestament();

  const router = useRouter();
  const [updateAt, setUpdateAt] = useState<string>('');
  const [pid, setPid] = useState<number | null>(null);
  const { setLoading } = useLoading();
  const { showMessage } = useMessage();
  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<utFormState>({
    resolver: getUtFormYupResolver(),
    defaultValues: getUtFormDefaultValues(),
  });
  const watchedValue = useWatch({
    control,
    name: ['did_testament'],
  });

  useEffect(() => {
    if (data && data.length > 0) {
      const d = data[0];
      setValue('did_testament', d.did_testament);
      setValue(
        'did_testament_date',
        d.did_testament_date ? formatterDDMMYYYY(d.did_testament_date) : '',
      );
      setValue('testament_store_in', d.testament_store_in);
      setValue('comment', d.comment);
      setValue('id', d.user_testament_id);
      setUpdateAt(d.updated_at);
      setPid(d.user_testament_id);
    }
  }, [data, setValue]);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const bottomSheetModalRef = useModal();

  const handlePresentModalPress = useCallback(() => {
    bottomSheetModalRef.present();
  }, [bottomSheetModalRef]);

  const { formatDate } = useDateTimePickerConfig();
  const [wd, setwd] = useState<FAQItem[]>(getWhiteData());
  useEffect(() => {
    if (data && data.length > 0) {
      const d = data[0];
      // if not done, then set white data
      if (!d.did_testament) {
        setwd([]);
        return;
      }
      const newWhiteData = getWhiteData();

      // if done, set fetched data
      const updatedData = newWhiteData.map(obj => {
        if (obj.k === 'did_testament') {
          return {
            ...obj,
            answer: translate('shareLove.user_testament.created_t'),
          };
        } else if (obj.k === 'did_testament_date') {
          return { ...obj, answer: formatterDDMMYYYY(d.did_testament_date) };
        } else if (obj.k === 'testament_store_in') {
          return { ...obj, answer: d.testament_store_in };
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

  const submitForm = useCallback(
    (data: utFormState) => {
      Keyboard.dismiss();
      if (data.did_testament_date) {
        data.did_testament_date = DDMMYYYYparseToISO(data.did_testament_date);
      }

      setLoading(true); // 開始加載
      if (data.id) {
        log(LEGACY_IDS.ENACT_TESTAMENT.SAVE_EDIT);
        // edit form
        editUserTestament.mutate(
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
        log(LEGACY_IDS.ENACT_TESTAMENT.SAVE_CREATE);
        // submit form
        createUserTestament.mutate(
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
      if (data.did_testament_date) {
        data.did_testament_date = formatter(data.did_testament_date);
      }
    },
    [
      createUserTestament,
      editUserTestament,
      router,
      refetch,
      setLoading,
      showMessage,
    ],
  );
  const setEmptyForm = useCallback(() => {
    setValue('did_testament', false);
    setValue('did_testament_date', '');
    setValue('testament_store_in', '');
    setValue('comment', '');
  }, [setValue]);
  return {
    data,
    wd,
    grayData,
    isLoading,
    submitForm,
    setEmptyForm,
    updateAt,
    pid,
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
