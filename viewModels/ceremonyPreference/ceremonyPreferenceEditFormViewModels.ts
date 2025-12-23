/* eslint-disable */
import { useCallback, useEffect } from 'react';
import {
  useCreateCeremonyPreference,
  useGetCeremonyPreference,
} from '@/api/finalChapter/ceremonyPreference/ceremonyPreferenceService';
import { FormState } from '@/viewModels/ceremonyPreference/ceremonyPreferenceEditFormModel';
import { queryClient } from '@/api/common';
import { useRouter } from 'expo-router';
import type { ResData } from '@/api/finalChapter/finalChapter/finalChapterTypes';
import type { ResData as ResDataCP } from '@/api/finalChapter/ceremonyPreference/ceremonyPreferenceTypes';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { translate } from '@/lib';
import { Keyboard } from 'react-native';
export const useCeremonyPreferenceEditFormViewModels = () => {
  const router = useRouter();
  const { data, isLoading, error } = useGetCeremonyPreference()();
  const createCeremonyPreference = useCreateCeremonyPreference();
  const { setLoading } = useLoading();
  const { showMessage } = useMessage();
  const submitForm = useCallback(
    (data: FormState) => {
      Keyboard.dismiss();
      setLoading(true); // 開始加載
      // return

      createCeremonyPreference.mutate(
        { reqBody: data },
        {
          onSuccess: (res, req) => {
            // 獲取當前的 bank 數據
            const oldDataCP =
              queryClient.getQueryData<ResDataCP>(['ceremonyPreference']) || {};
            // 更新對應的 bank account
            const newDataCP = { ...oldDataCP, ...req.reqBody };
            // 更新緩存
            queryClient.setQueryData(['ceremonyPreference'], newDataCP);
            // 獲取當前的 bank 數據
            const oldData =
              queryClient.getQueryData<ResData>([
                'finalChapter',
                'is_dead',
                false,
                'self',
              ]) || {};
            const newObj = {
              cp_did_arrange: req.reqBody.did_arrange,
              cp_notes: req.reqBody.notes,
              cp_updated_at: req.reqBody.updated_at,
              cp_custom: req.reqBody.custom,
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
            router.back();
            setLoading(false); // 停止加載
            showMessage(
              'success',
              translate('ceremonyPreference.submitSuccess'),
            );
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
          },
          onError: error => {
            console.error('Error:', error);
            setLoading(false); // 停止加載
            showMessage('error', translate('ceremonyPreference.submitFailed'));
          },
        },
      );
    },
    [createCeremonyPreference, router],
  );

  return {
    submitForm,
    data,
  };
};
