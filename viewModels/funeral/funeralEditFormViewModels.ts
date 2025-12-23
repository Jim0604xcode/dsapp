/* eslint-disable */
import { useCallback, useEffect } from 'react';
import {
  useGetFuneral,
  useCreateFuneral,
} from '@/api/finalChapter/funeral/funeralService';
import { FormState } from '@/viewModels/funeral/funeralEditFormModel';
import { queryClient } from '@/api/common';
import { useRouter } from 'expo-router';
import type { ResData } from '@/api/finalChapter/finalChapter/finalChapterTypes';
import type { ResData as ResDataF } from '@/api/finalChapter/funeral/funeralTypes';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { translate } from '@/lib';
import { Keyboard } from 'react-native';
export const useFuneralEditFormViewModels = () => {
  const router = useRouter();
  const { data, isLoading, error } = useGetFuneral()();
  const createFuneral = useCreateFuneral();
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
      createFuneral.mutate(
        { reqBody: data },
        {
          onSuccess: (res, req) => {
            // 獲取當前的 bank 數據
            const oldDataF =
              queryClient.getQueryData<ResDataF>(['funeral']) || {};
            // 更新對應的 bank account
            const newDataF = { ...oldDataF, ...req.reqBody };
            // 更新緩存
            queryClient.setQueryData(['funeral'], newDataF);
            // 獲取當前的 bank 數據
            const oldData =
              queryClient.getQueryData<ResData>([
                'finalChapter',
                'is_dead',
                false,
                'self',
              ]) || {};
            const newObj = {
              f_did_arrange: req.reqBody.did_arrange,
              f_notes: req.reqBody.notes,
              f_updated_at: req.reqBody.updated_at,
              f_custom: req.reqBody.custom,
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
            showMessage('success', translate('funeral.submitSuccess'));
            router.back();
          },
          onError: error => {
            console.error('Error:', error);
            setLoading(false); // 停止加載
            showMessage('error', translate('funeral.submitFailed'));
          },
        },
      );
    },
    [createFuneral, router],
  );

  return {
    submitForm,
    data,
  };
};
