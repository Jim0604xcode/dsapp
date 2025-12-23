import {
  useGetTrust,
  useCreateTrust,
  useEditTrust,
} from '@/api/shareLove/trust/trustService';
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
import { useDateTimePickerConfig, useModal } from '@/components/ui';
import { useForm, useWatch } from 'react-hook-form';
import {
  tFormState,
  getUtFormYupResolver,
  getUtFormDefaultValues,
} from '@/viewModels/trust/trustModel';
import { useLanguage } from '@/lib/i18n/LanguageContext';
interface FAQItem {
  k?: string;
  question: string;
  answer: string | boolean | { description: string }[];
}

const getWhiteData = (): FAQItem[] => {
  return i18next.t('shareLove.trust.form_data', {
    returnObjects: true,
  }) as FAQItem[];
};
export const useTrustViewModel = (deadUserID: string | undefined) => {
  const { language } = useLanguage();
  const grayDataInit: FAQItem[] = i18next.t('shareLove.trust.faq_data', {
    returnObjects: true,
  }) as FAQItem[];
  const [grayData, setGrayData] = useState<FAQItem[]>(grayDataInit);
  useEffect(() => {
    setGrayData(grayData);
  }, [language, grayData]);

  const { data, isLoading, error, refetch } = useGetTrust(deadUserID)();
  const createT = useCreateTrust();
  const editT = useEditTrust();

  const router = useRouter();
  const [wd, setwd] = useState<FAQItem[]>(getWhiteData());
  const [updateAt, setUpdateAt] = useState<string>('');
  const { setLoading } = useLoading();
  const { showMessage } = useMessage();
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
  } = useForm<tFormState>({
    resolver: getUtFormYupResolver(),
    defaultValues: getUtFormDefaultValues(),
  });
  const watchedValue = useWatch({
    control,
    name: ['did_trust'],
  });

  const [pid, setPid] = useState<number | null>(null);
  useEffect(() => {
    if (data && data.length > 0) {
      const d = data[0];
      setValue('did_trust', d.did_trust);
      setValue(
        'did_trust_date',
        d.did_trust_date ? formatterDDMMYYYY(d.did_trust_date) : '',
      );
      setValue('trust_name', d.trust_name);
      setValue('contact_person', d.contact_person);
      setValue('mobile', d.mobile);
      setValue('settlor', d.settlor);
      setValue('beneficiary', d.beneficiary);
      setValue('comment', d.comment);
      setValue('id', d.trust_id);
      setUpdateAt(d.updated_at);
      setPid(d.trust_id);
    }
  }, [data, setValue]);

  useEffect(() => {
    if (data && data.length > 0) {
      const d = data[0];
      // if not done, then set white data
      if (!d.did_trust) {
        setwd([]);
        return;
      }

      const newWhiteData = getWhiteData();

      // if done, set fetched data
      const updatedData = newWhiteData.map(obj => {
        if (obj.k === 'did_trust') {
          return {
            ...obj,
            answer: translate('shareLove.trust.created_t'),
          };
        } else if (obj.k === 'did_trust_date') {
          return { ...obj, answer: formatterDDMMYYYY(d.did_trust_date) };
        } else if (obj.k === 'trust_name') {
          return { ...obj, answer: d.trust_name };
        } else if (obj.k === 'contact_person') {
          return { ...obj, answer: d.contact_person };
        } else if (obj.k === 'mobile') {
          return { ...obj, answer: d.mobile || '-' };
        } else if (obj.k === 'settlor') {
          return { ...obj, answer: d.settlor || '-' };
        } else if (obj.k === 'beneficiary') {
          return { ...obj, answer: d.beneficiary };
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
    setValue('did_trust', false);
    setValue('did_trust_date', '');
    setValue('trust_name', '');
    setValue('contact_person', '');
    setValue('mobile', '');
    setValue('settlor', '');
    setValue('beneficiary', '');
    setValue('comment', '');
  }, [setValue]);

  const submitForm = useCallback(
    (data: tFormState) => {
      Keyboard.dismiss();
      if (data.did_trust_date) {
        data.did_trust_date = DDMMYYYYparseToISO(data.did_trust_date);
      }

      setLoading(true); // 開始加載
      if (data.id) {
        log(LEGACY_IDS.TRUST.SAVE_EDIT);
        // edit form
        editT.mutate(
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
        log(LEGACY_IDS.TRUST.SAVE_CREATE);
        // submit form
        createT.mutate(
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
      if (data.did_trust_date) {
        data.did_trust_date = formatter(data.did_trust_date);
      }
    },
    [createT, editT, router, refetch, setLoading, showMessage],
  );

  return {
    data,
    isLoading,
    submitForm,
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
