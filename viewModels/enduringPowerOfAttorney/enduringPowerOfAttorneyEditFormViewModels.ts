/* eslint-disable */
import { useCallback, useEffect } from 'react';
import {
  useGetEnduringPowerOfAttorney,
  useCreateEnduringPowerOfAttorney,
} from '@/api/finalChapter/enduringPowerOfAttorney/enduringPowerOfAttorneyService';
import { FormState } from '@/viewModels/enduringPowerOfAttorney/enduringPowerOfAttorneyEditFormModel';
import { queryClient } from '@/api/common';
import { useRouter } from 'expo-router';
import type { ResData } from '@/api/finalChapter/finalChapter/finalChapterTypes';
import type { ResData as ResDataEPOA } from '@/api/finalChapter/enduringPowerOfAttorney/enduringPowerOfAttorneyTypes';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { translate } from '@/lib';
import { Keyboard } from 'react-native';
export const useEnduringPowerOfAttorneyEditFormViewModels = () => {
  const router = useRouter();
  const { data, isLoading, error } = useGetEnduringPowerOfAttorney()();
  const createEnduringPowerOfAttorney = useCreateEnduringPowerOfAttorney();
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
      createEnduringPowerOfAttorney.mutate(
        { reqBody: data },
        {
          onSuccess: (res, req) => {
            // 獲取當前的 bank 數據
            const oldDataEPOA =
              queryClient.getQueryData<ResDataEPOA>([
                'enduringPowerOfAttorney',
              ]) || {};
            // 更新對應的 bank account
            const newDataEPOA = { ...oldDataEPOA, ...req.reqBody };
            // 更新緩存
            queryClient.setQueryData(['enduringPowerOfAttorney'], newDataEPOA);
            // 獲取當前的 bank 數據
            const oldData =
              queryClient.getQueryData<ResData>([
                'finalChapter',
                'is_dead',
                false,
                'self',
              ]) || {};
            const newObj = {
              epoa_did_arrange: req.reqBody.did_arrange,
              epoa_notes: req.reqBody.notes,
              epoa_updated_at: req.reqBody.updated_at,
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
              translate('enduringPowerOfAttorney.submitSuccess'),
            );
            router.back();
          },
          onError: error => {
            console.error('Error:', error);
            setLoading(false); // 停止加載
            showMessage(
              'error',
              translate('enduringPowerOfAttorney.submitFailed'),
            );
          },
        },
      );
    },
    [createEnduringPowerOfAttorney, router],
  );

  return {
    submitForm,
    data,
  };
};
