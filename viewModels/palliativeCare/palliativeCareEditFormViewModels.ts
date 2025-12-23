/* eslint-disable */
import { useCallback, useEffect } from 'react';
import {
  useGetPalliativeCare,
  useCreatePalliativeCare,
} from '@/api/finalChapter/palliativeCare/palliativeCareService';
import { FormState } from '@/viewModels/palliativeCare/palliativeCareEditFormModel';
import { queryClient } from '@/api/common';
import { useRouter } from 'expo-router';
import type { ResData } from '@/api/finalChapter/finalChapter/finalChapterTypes';
import type { ResData as ResDataPC } from '@/api/finalChapter/palliativeCare/palliativeCareTypes';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { translate } from '@/lib';
import { Keyboard } from 'react-native';
export const usePalliativeCareEditFormViewModels = () => {
  const router = useRouter();
  const { data, isLoading, error } = useGetPalliativeCare()();
  const createPalliativeCare = useCreatePalliativeCare();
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
      createPalliativeCare.mutate(
        { reqBody: data },
        {
          onSuccess: (_res, req) => {
            // 獲取當前的 bank 數據
            const oldDataPC =
              queryClient.getQueryData<ResDataPC>(['palliativeCare']) || {};
            // 更新對應的 bank account
            const newDataPC = { ...oldDataPC, ...req.reqBody };
            // 更新緩存
            queryClient.setQueryData(['palliativeCare'], newDataPC);
            // 獲取當前的 bank 數據
            const oldData =
              queryClient.getQueryData<ResData>([
                'finalChapter',
                'is_dead',
                false,
                'self',
              ]) || {};
            const newObj = {
              pc_did_arrange: req.reqBody.did_arrange,
              pc_contact_organization: req.reqBody.contact_organization,
              pc_notes: req.reqBody.notes,
              pc_updated_at: req.reqBody.updated_at,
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
            showMessage('success', translate('palliativeCare.submitSuccess'));
            router.back();
          },
          onError: error => {
            console.error('Error:', error);
            setLoading(false); // 停止加載
            showMessage('error', translate('palliativeCare.submitFailed'));
          },
        },
      );
    },
    [createPalliativeCare, router],
  );

  return {
    submitForm,
    data,
  };
};
