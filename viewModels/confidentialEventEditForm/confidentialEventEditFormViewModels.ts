/* eslint-disable */
import {
  useGetConfidentialEventById,
  useCreateConfidentialEvent,
  useEditConfidentialEvent,
} from '@/api/secretBase/confidentialEvent/confidentialEventService';
import { confidentialEventFormState } from '@/viewModels/confidentialEventEditForm/confidentialEventEditFormModel';
import { queryClient } from '@/api/common';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { ResData } from '@/api/secretBase/confidentialEvent/confidentialEventTypes';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import { translate } from '@/lib';
import { Keyboard } from 'react-native';
import { log } from '@/analysis/analytics';
import { SECRET_BASE_IDS } from '@/constants/buttonId/lifePlanning/secretBase';
export const useConfidentialEventEditFormViewModel = (isDead: boolean) => {
  const [rand] = useState((Math.random() + 1).toString(36).substring(7));
  const deadUserID = useStoreState(
    (state: StoreModel) => state.deadUser.deadUserID,
  );
  const { id } = useLocalSearchParams(); // 获取传递的 id 参数
  const { data, isLoading, error } = useGetConfidentialEventById(
    id as string,
    isDead,
    isDead ? deadUserID : 'self',
    rand,
  )();
  const createConfidentialEvent = useCreateConfidentialEvent();
  const editConfidentialEvent = useEditConfidentialEvent();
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
  const router = useRouter();
  const submitForm = useCallback(
    (data: confidentialEventFormState) => {
      Keyboard.dismiss();
      //TODO Dateformat is not align backend valiador

      setLoading(true); // 開始加載
      if (data.id) {
        log(SECRET_BASE_IDS.TOP_SECRETS.SAVE_TOP_SECRET_EDIT);
        // edit form
        editConfidentialEvent.mutate(
          { reqBody: data, id: data.id },
          {
            onSuccess: (res, req) => {
              // 獲取當前的 bank 數據
              const oldData =
                queryClient.getQueryData<Array<ResData>>([
                  'confidentialEvent',
                  'is_dead',
                  false,
                  'self',
                ]) || [];
              // 更新對應的 bank account
              const newData = oldData.map(obj =>
                obj.confidential_event_id === req.id
                  ? { ...obj, ...req.reqBody }
                  : obj,
              );
              // 更新緩存
              queryClient.setQueryData(
                ['confidentialEvent', 'is_dead', false, 'self'],
                newData,
              );
              queryClient.refetchQueries({
                queryKey: ['confidentialEvent', 'is_dead', false, 'self'],
              });
              setLoading(false); // 停止加載
              showMessage(
                'success',
                translate('confidentialEvent.updateSuccess'),
              );
              router.back();
            },

            onError: error => {
              console.error('Error:', error);
              setLoading(false); // 停止加載
              showMessage('error', translate('confidentialEvent.updateFailed'));
            },
          },
        );
      }
      if (!data.id) {
        log(SECRET_BASE_IDS.TOP_SECRETS.SAVE_TOP_SECRET_CREATE);
        // submit form
        createConfidentialEvent.mutate(
          { reqBody: data },
          {
            onSuccess: (res, req) => {
              // 獲取當前的 bank 數據
              const oldData =
                queryClient.getQueryData<Array<ResData>>([
                  'confidentialEvent',
                  'is_dead',
                  false,
                  'self',
                ]) || [];
              // 假設 reqBody 包含了新 bank account 的數據，並且返回的 data 包含 id
              const newData = { ...req.reqBody, property_id: res.id };
              // 更新緩存
              queryClient.setQueryData(
                ['confidentialEvent', 'is_dead', false, 'self'],
                [...oldData, newData],
              );

              queryClient.refetchQueries({
                queryKey: ['confidentialEvent', 'is_dead', false, 'self'],
              });
              setLoading(false); // 停止加載
              showMessage(
                'success',
                translate('confidentialEvent.submitSuccess'),
              );
              router.back();
            },

            onError: error => {
              console.error('Error:', error);
              setLoading(false); // 停止加載
              showMessage('error', translate('confidentialEvent.submitFailed'));
            },
          },
        );
      }
    },
    [createConfidentialEvent, editConfidentialEvent, router],
  );
  return {
    data,

    submitForm,
  };
};
