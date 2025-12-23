/* eslint-disable */
import {
  useGetLoveLeftInTheWorldById,
  useCreateLoveLeftInTheWorld,
  useEditLoveLeftInTheWorld,
} from '@/api/shareLove/loveLeftInTheWorld/loveLeftInTheWorldService';
import { useLocalSearchParams } from 'expo-router';
import { llitwFormState } from '@/viewModels/loveLeftInTheWorldEditForm/loveLeftInTheWorldEditFormModel';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { queryClient } from '@/api/common';
import type { ResData } from '@/api/shareLove/loveLeftInTheWorld/loveLeftInTheWorldTypes';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import { translate } from '@/lib';
import { Keyboard } from 'react-native';
import { LEGACY_IDS } from '@/constants/buttonId/lifePlanning/legacy';
import { log } from '@/analysis/analytics';
export const useLoveLeftInTheWorldEditFormViewModel = (isDead: boolean) => {
  const [rand] = useState((Math.random() + 1).toString(36).substring(7));
  const deadUserID = useStoreState(
    (state: StoreModel) => state.deadUser.deadUserID,
  );
  const { id } = useLocalSearchParams(); // 获取传递的 id 参数
  const { data, isLoading, error } = useGetLoveLeftInTheWorldById(
    id as string,
    isDead,
    isDead ? deadUserID : 'self',
    rand,
  )();
  const createLLITW = useCreateLoveLeftInTheWorld();
  const editLLITW = useEditLoveLeftInTheWorld();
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
  const { setLoading } = useLoading();
  const { showMessage } = useMessage();
  const submitForm = useCallback(
    (data: llitwFormState) => {
      Keyboard.dismiss();
      setLoading(true); // 開始加載
      //TODO Dateformat is not align backend valiador

      if (data.id) {
        log(LEGACY_IDS.LEGACY_NOTEPAD.SAVE_EDIT);
        // edit form
        editLLITW.mutate(
          { reqBody: data, id: data.id },
          {
            onSuccess: (res, req) => {
              // 獲取當前的 bank 數據
              const oldData =
                queryClient.getQueryData<Array<ResData>>([
                  'loveLeftInTheWorld',
                  'is_dead',
                  false,
                  'self',
                ]) || [];
              // 更新對應的 bank account
              const newData = oldData.map(obj =>
                obj.love_left_in_the_world_id === req.id
                  ? { ...obj, ...req.reqBody }
                  : obj,
              );
              // 更新緩存
              queryClient.setQueryData(
                ['loveLeftInTheWorld', 'is_dead', false, 'self'],
                newData,
              );
              queryClient.refetchQueries({
                queryKey: ['loveLeftInTheWorld', 'is_dead', false, 'self'],
              });
              setLoading(false); // 停止加載
              showMessage(
                'success',
                translate('loveLeftInTheWorld.updateSuccess'),
              );
              router.back();
              // router.replace('/(shareLove)/loveLeftInTheWorld');
            },

            onError: error => {
              console.error('Error:', error);
              setLoading(false); // 停止加載
              showMessage(
                'error',
                translate('loveLeftInTheWorld.updateFailed'),
              );
            },
          },
        );
      }
      if (!data.id) {
        log(LEGACY_IDS.LEGACY_NOTEPAD.SAVE_CREATE);
        // submit form
        createLLITW.mutate(
          { reqBody: data },
          {
            onSuccess: (res, req) => {
              // 獲取當前的 bank 數據
              const oldData =
                queryClient.getQueryData<Array<ResData>>([
                  'loveLeftInTheWorld',
                  'is_dead',
                  false,
                  'self',
                ]) || [];
              // 假設 reqBody 包含了新 bank account 的數據，並且返回的 data 包含 id
              const newData = {
                ...req.reqBody,
                love_left_in_the_world_id: res.id,
              };
              // 更新緩存
              queryClient.setQueryData(
                ['loveLeftInTheWorld', 'is_dead', false, 'self'],
                [...oldData, newData],
              );

              queryClient.refetchQueries({
                queryKey: ['loveLeftInTheWorld', 'is_dead', false, 'self'],
              });
              setLoading(false); // 停止加載
              showMessage(
                'success',
                translate('loveLeftInTheWorld.submitSuccess'),
              );
              router.back();
              // router.replace('/(shareLove)/loveLeftInTheWorld');
            },

            onError: error => {
              console.error('Error:', error);
              setLoading(false); // 停止加載
              showMessage(
                'error',
                translate('loveLeftInTheWorld.submitFailed'),
              );
            },
          },
        );
      }
    },
    [createLLITW, editLLITW, router],
  );
  return {
    data,

    submitForm,
  };
};
