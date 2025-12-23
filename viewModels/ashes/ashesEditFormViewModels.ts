/* eslint-disable */
import { useCallback, useEffect } from 'react';
import {
  useGetAshes,
  useCreateAshes,
} from '@/api/finalChapter/ashes/ashesService';
import { FormState } from '@/viewModels/ashes/ashesEditFormModel';
import { queryClient } from '@/api/common';
import { useRouter } from 'expo-router';
import type { ResData } from '@/api/finalChapter/finalChapter/finalChapterTypes';
import type { ResData as ResDataA } from '@/api/finalChapter/ashes/ashesTypes';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { translate } from '@/lib';
import { Keyboard } from 'react-native';
export const useAshesEditFormViewModels = () => {
  const router = useRouter();
  const { data, isLoading, error } = useGetAshes()();
  const createAshes = useCreateAshes();
  const { setLoading } = useLoading();
  const { showMessage } = useMessage();
  useEffect(() => {
    if (error) {
      console.error(error);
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
      createAshes.mutate(
        { reqBody: data },
        {
          onSuccess: (res, req) => {
            // 獲取當前的 bank 數據
            const oldDataA =
              queryClient.getQueryData<ResDataA>(['ashes']) || {};
            // 更新對應的 bank account
            const newDataA = { ...oldDataA, ...req.reqBody };
            // 更新緩存
            queryClient.setQueryData(['ashes'], newDataA);

            // 獲取當前的 bank 數據
            const oldData =
              queryClient.getQueryData<ResData>([
                'finalChapter',
                'is_dead',
                false,
                'self',
              ]) || {};
            const newObj = {
              a_did_arrange: req.reqBody.did_arrange,
              a_notes: req.reqBody.notes,
              a_updated_at: req.reqBody.updated_at,
              a_custom: req.reqBody.custom,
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
            showMessage('success', translate('ashes.submitSuccess'));
            router.back();
          },

          onError: error => {
            console.error('Error:', error);
            setLoading(false); // 停止加載
            showMessage('error', translate('ashes.submitFailed'));
          },
        },
      );
    },
    [createAshes, router],
  );

  return {
    submitForm,
    data,
  };
};
