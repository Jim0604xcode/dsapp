/* eslint-disable */
import { useCallback, useEffect, useState } from 'react';
import {
  useGetBankAccById,
  useCreateBankAcc,
  useEditBankAcc,
} from '@/api/secretBase/bankAccount/bankAccountService';
import {
  baFormState,
  FormState,
} from '@/viewModels/bankAccountEditForm/bankAccountEditFormModel';
import { queryClient } from '@/api/common';
import { useRouter } from 'expo-router';
import type { ResData } from '@/api/secretBase/bankAccount/bankAccountTypes';
import { useLocalSearchParams } from 'expo-router';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { translate } from '@/lib';
import { Keyboard } from 'react-native';
import { log } from '@/analysis/analytics';
import { SECRET_BASE_IDS } from '@/constants/buttonId/lifePlanning/secretBase';
export const useBankAccountEditFormViewModels = () => {
  const [rand] = useState((Math.random() + 1).toString(36).substring(7));
  const router = useRouter();
  const { id } = useLocalSearchParams(); // 获取传递的 id 参数
  const { data, isLoading, error } = useGetBankAccById(
    id as string,
    false,
    'self',
    rand,
  )();
  const createBA = useCreateBankAcc();
  const editBA = useEditBankAcc();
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
    (data: baFormState) => {
      //TODO Dateformat is not align backend valiador

      setLoading(true); // 開始加載
      if (data.id) {
        // edit form
        editBA.mutate(
          { reqBody: data, id: data.id },
          {
            onSuccess: (res, req) => {
              log(SECRET_BASE_IDS.BANK_ACCOUNTS.SAVE_BANK_ACCOUNT_EDIT); // 紀錄編輯 bank account 的事件
              // 獲取當前的 bank 數據
              const oldData =
                queryClient.getQueryData<Array<ResData>>([
                  'bank',
                  'is_dead',
                  false,
                  'self',
                ]) || [];
              // 更新對應的 bank account
              const newData = oldData.map(obj =>
                obj.bank_account_id === req.id
                  ? { ...obj, ...req.reqBody }
                  : obj,
              );
              // 更新緩存
              queryClient.setQueryData(
                ['bank', 'is_dead', false, 'self'],
                newData,
              );
              queryClient.refetchQueries({
                queryKey: ['bank', 'is_dead', false, 'self'],
              });
              setLoading(false); // 停止加載
              showMessage('success', translate('bankAccount.updateSuccess'));
              router.back();
            },

            onError: error => {
              console.error('Error:', error);
              setLoading(false); // 停止加載
              showMessage('error', translate('bankAccount.updateFailed'));
            },
          },
        );
      }
      if (!data.id) {
        // submit form
        createBA.mutate(
          { reqBody: data },
          {
            onSuccess: (res, req) => {
              log(SECRET_BASE_IDS.BANK_ACCOUNTS.SAVE_BANK_ACCOUNT_CREATE); // 紀錄編輯 bank account 的事件
              // 獲取當前的 bank 數據
              const oldData =
                queryClient.getQueryData<Array<ResData>>([
                  'bank',
                  'is_dead',
                  false,
                  'self',
                ]) || [];
              // 假設 reqBody 包含了新 bank account 的數據，並且返回的 data 包含 id
              const newData = { ...req.reqBody, bank_account_id: res.id };
              // 更新緩存
              queryClient.setQueryData(
                ['bank', 'is_dead', false, 'self'],
                [...oldData, newData],
              );

              queryClient.refetchQueries({
                queryKey: ['bank', 'is_dead', false, 'self'],
              });
              setLoading(false); // 停止加載
              showMessage('success', translate('bankAccount.submitSuccess'));
              router.back();
            },

            onError: error => {
              console.error('Error:', error);
              setLoading(false); // 停止加載
              showMessage('error', translate('bankAccount.submitFailed'));
            },
          },
        );
      }
    },
    [createBA, editBA, router],
  );

  return {
    submitForm,
    data,
  };
};
