/* eslint-disable */
import { useLocalSearchParams } from 'expo-router';
import {
  useGetSafetyDepositBoxById,
  useCreateSafetyDepositBox,
  useEditSafetyDepositBox,
} from '@/api/secretBase/safetyDepositBox/safetyDepositBoxService';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { queryClient } from '@/api/common';
import type { ResData } from '@/api/secretBase/safetyDepositBox/safetyDepositBoxTypes';
import { safetyDepositBoxFormState } from './safetyDepositBoxEditFormModel';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { translate } from '@/lib';
import { Keyboard } from 'react-native';
import { log } from '@/analysis/analytics';
import { SECRET_BASE_IDS } from '@/constants/buttonId/lifePlanning/secretBase';
export const useSafetyDepositBoxEditFormViewModel = () => {
  const [rand] = useState((Math.random() + 1).toString(36).substring(7));
  const { id } = useLocalSearchParams(); // 获取传递的 id 参数
  const { data, isLoading, error } = useGetSafetyDepositBoxById(
    id as string,
    false,
    'self',
    rand,
  )();
  const createSafetyDepositBox = useCreateSafetyDepositBox();
  const editSafetyDepositBox = useEditSafetyDepositBox();
  const router = useRouter();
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
    (data: safetyDepositBoxFormState) => {
      //TODO Dateformat is not align backend valiador
      Keyboard.dismiss();
      setLoading(true); // 開始加載
      if (data.id) {
        log(SECRET_BASE_IDS.STRONG_BOXES.SAVE_STRONG_BOX_EDIT); // log the button ID for analytics
        // edit form
        editSafetyDepositBox.mutate(
          { reqBody: data, id: data.id },
          {
            onSuccess: async (_res, req) => {
              // 獲取當前的 bank 數據
              const oldData =
                queryClient.getQueryData<Array<ResData>>([
                  'safetyDepositBox',
                  'is_dead',
                  false,
                  'self',
                ]) || [];
              // 更新對應的 bank account
              const newData = oldData.map(obj =>
                obj.safety_deposit_box_id === req.id
                  ? { ...obj, ...req.reqBody }
                  : obj,
              );
              // 更新緩存
              queryClient.setQueryData(
                ['safetyDepositBox', 'is_dead', false, 'self'],
                newData,
              );
              queryClient.refetchQueries({
                queryKey: ['safetyDepositBox', 'is_dead', false, 'self'],
              });
              setLoading(false); // 停止加載
              showMessage(
                'success',
                translate('safetyDepositBox.updateSuccess'),
              );
              router.back();
            },

            onError: error => {
              console.error('Error:', error);
              setLoading(false); // 停止加載
              showMessage('error', translate('safetyDepositBox.updateFailed'));
            },
          },
        );
      }
      if (!data.id) {
        log(SECRET_BASE_IDS.STRONG_BOXES.SAVE_STRONG_BOX_CREATE); // log the button ID for analytics
        // submit form
        createSafetyDepositBox.mutate(
          { reqBody: data },
          {
            onSuccess: async (res, req) => {
              // 獲取當前的 bank 數據
              const oldData =
                queryClient.getQueryData<Array<ResData>>([
                  'safetyDepositBox',
                  'is_dead',
                  false,
                  'self',
                ]) || [];
              // 假設 reqBody 包含了新 bank account 的數據，並且返回的 data 包含 id
              const newData = { ...req.reqBody, property_id: res.id };
              // 更新緩存
              queryClient.setQueryData(
                ['safetyDepositBox', 'is_dead', false, 'self'],
                [...oldData, newData],
              );

              queryClient.refetchQueries({
                queryKey: ['safetyDepositBox', 'is_dead', false, 'self'],
              });
              setLoading(false); // 停止加載
              showMessage(
                'success',
                translate('safetyDepositBox.submitSuccess'),
              );
              router.back();
            },

            onError: error => {
              console.error('Error:', error);
              setLoading(false); // 停止加載
              showMessage('error', translate('safetyDepositBox.submitFailed'));
            },
          },
        );
      }
    },
    [createSafetyDepositBox, editSafetyDepositBox, router],
  );
  return {
    data,

    submitForm,
  };
};
