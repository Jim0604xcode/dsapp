/* eslint-disable */
import { useCallback, useEffect } from 'react';
import {
  useGetMedicalPreference,
  useCreateMedicalPreference,
} from '@/api/finalChapter/medicalPreference/medicalPreferenceService';
import { FormState } from '@/viewModels/medicalPreference/medicalPreferenceEditFormModel';
import { queryClient } from '@/api/common';
import { useRouter } from 'expo-router';
import type { ResData } from '@/api/finalChapter/finalChapter/finalChapterTypes';
import type { ResData as ResDataMP } from '@/api/finalChapter/medicalPreference/medicalPreferenceTypes';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { translate } from '@/lib';
import { Keyboard } from 'react-native';
export const useMedicalPreferenceEditFormViewModels = () => {
  const router = useRouter();
  const { data, isLoading, error } = useGetMedicalPreference()();
  const createMedicalPreference = useCreateMedicalPreference();
  const { setLoading } = useLoading();
  const { showMessage } = useMessage();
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
  }, [isLoading, error]);
  const submitForm = useCallback(
    (data: FormState) => {
      Keyboard.dismiss();
      setLoading(true); // 開始加載
      createMedicalPreference.mutate(
        { reqBody: data },
        {
          onSuccess: (_res, req) => {
            // 獲取當前的 bank 數據
            const oldDataMP =
              queryClient.getQueryData<ResDataMP>(['medicalPreference']) || {};
            // 更新對應的 bank account
            const newDataMP = { ...oldDataMP, ...req.reqBody };
            // 更新緩存
            queryClient.setQueryData(['medicalPreference'], newDataMP);
            // 獲取當前的 bank 數據
            const oldData =
              queryClient.getQueryData<ResData>([
                'finalChapter',
                'is_dead',
                false,
                'self',
              ]) || {};
            const newObj = {
              mp_did_arrange: req.reqBody.did_arrange,
              mp_notes: req.reqBody.notes,
              mp_updated_at: req.reqBody.updated_at,
            };
            // 更新對應的 bank account
            const newData = { ...oldData, ...newObj };
            // 更新緩存
            queryClient.setQueryData(
              ['finalChapter', 'is_dead', false, 'self'],
              newData,
            );
            queryClient.refetchQueries({
              queryKey: ['finalChapter', 'is_dead', false, 'self'],
            });
            setLoading(false); // 停止加載
            showMessage(
              'success',
              translate('medicalPreference.submitSuccess'),
            );
            router.back();
          },
          onError: error => {
            console.error('Error:', error);
            setLoading(false); // 停止加載
            showMessage('error', translate('medicalPreference.submitFailed'));
          },
        },
      );
    },
    [createMedicalPreference, router],
  );

  return {
    submitForm,
    data,
  };
};
