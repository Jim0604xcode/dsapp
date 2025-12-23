/* eslint-disable */
import { useCallback, useEffect } from 'react';
import {
  useCreateCoffin,
  useGetCoffin,
} from '@/api/finalChapter/coffin/coffinService';
import { FormState } from '@/viewModels/coffin/coffinEditFormModel';
import { queryClient } from '@/api/common';
import { useRouter } from 'expo-router';
import type { ResData } from '@/api/finalChapter/finalChapter/finalChapterTypes';
import type { ResData as ResDataC } from '@/api/finalChapter/coffin/coffinTypes';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { translate } from '@/lib';
import { Keyboard } from 'react-native';
export const useCoffinEditFormViewModels = () => {
  const router = useRouter();
  const { data, isLoading, error } = useGetCoffin()();
  const createCoffin = useCreateCoffin();
  const { setLoading } = useLoading();
  const { showMessage } = useMessage();
  const submitForm = useCallback(
    (data: FormState) => {
      Keyboard.dismiss();
      setLoading(true); // 開始加載
      createCoffin.mutate(
        { reqBody: data },
        {
          onSuccess: (res, req) => {
            // 獲取當前的 bank 數據
            const oldDataC =
              queryClient.getQueryData<ResDataC>(['coffin']) || {};
            // 更新對應的 bank account
            const newDataC = { ...oldDataC, ...req.reqBody };
            // 更新緩存
            queryClient.setQueryData(['coffin'], newDataC);

            // 獲取當前的 bank 數據
            const oldData =
              queryClient.getQueryData<ResData>([
                'finalChapter',
                'is_dead',
                false,
                'self',
              ]) || {};
            const newObj = {
              c_did_arrange: req.reqBody.did_arrange,
              c_notes: req.reqBody.notes,
              c_updated_at: req.reqBody.updated_at,
              c_custom: req.reqBody.custom,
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
            showMessage('success', translate('coffin.submitSuccess'));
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
            router.back();
          },
          onError: error => {
            console.error('Error:', error);
            setLoading(false); // 停止加載
            showMessage('error', translate('coffin.submitFailed'));
          },
        },
      );
    },
    [createCoffin, router],
  );

  return {
    submitForm,
    data,
  };
};
