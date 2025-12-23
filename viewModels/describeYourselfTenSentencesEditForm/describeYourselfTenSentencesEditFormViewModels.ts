/* eslint-disable */
import { DYTSFormState } from '@/viewModels/describeYourselfTenSentencesEditForm/describeYourselfTenSentencesEditFormModel';
import {
  useGetDYTSById,
  useCreateDYTS,
  useEditDYTS,
} from '@/api/personalLifeOverviewChart/describeYourselfTenSentences/describeYourselfTenSentencesService';
import type { ResData } from '@/api/personalLifeOverviewChart/describeYourselfTenSentences/describeYourselfTenSentencesTypes';
import { queryClient } from '@/api/common';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { translate } from '@/lib';
import { Keyboard } from 'react-native';
import { log } from '@/analysis/analytics';
import { LIFE_SUMMARY_IDS } from '@/constants/buttonId/lifePlanning/lifeSummary';
export const useDescribeYourselfTenSentencesEditFormViewModel = () => {
  const [rand] = useState((Math.random() + 1).toString(36).substring(7));
  const { id } = useLocalSearchParams(); // 获取传递的 id 参数
  const router = useRouter();
  const { data, isLoading, error } = useGetDYTSById(id as string, rand)();
  const createDYTS = useCreateDYTS();
  const editDYTS = useEditDYTS();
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
  // const submitForm = useCallback((data: DYTSFormState)=>{

  // },[])
  const submitForm = useCallback(
    (data: DYTSFormState) => {
      //TODO Dateformat is not align backend valiador
      Keyboard.dismiss();
      setLoading(true); // 開始加載
      if (data.id) {
        log(LIFE_SUMMARY_IDS.TEN_SENTENCES.OPTIONS.EDIT);
        // edit form
        editDYTS.mutate(
          { reqBody: data, id: data.id },
          {
            onSuccess: (res, req) => {
              // 獲取當前的 bank 數據
              const oldData =
                queryClient.getQueryData<Array<ResData>>([
                  'DYTS',
                  'is_dead',
                  false,
                  'self',
                ]) || [];
              // 更新對應的 bank account
              const newData = oldData.map(obj =>
                obj.describe_yourself_ten_sentences_id === req.id
                  ? { ...obj, ...req.reqBody }
                  : obj,
              );
              // 更新緩存
              queryClient.setQueryData(
                ['DYTS', 'is_dead', false, 'self'],
                newData,
              );
              queryClient.refetchQueries({
                queryKey: ['DYTS', 'is_dead', false, 'self'],
              });
              setLoading(false); // 停止加載
              showMessage(
                'success',
                translate('describeYourselfTenSentences.updateSuccess'),
              );
              router.back();
            },

            onError: error => {
              console.error('Error:', error);
              setLoading(false); // 停止加載
              showMessage(
                'error',
                translate('describeYourselfTenSentences.updateFailed'),
              );
            },
          },
        );
      }
      if (!data.id) {
        log(LIFE_SUMMARY_IDS.TEN_SENTENCES.OPTIONS.ADD);
        // submit form
        createDYTS.mutate(
          { reqBody: data },
          {
            onSuccess: (res, req) => {
              // 獲取當前的 bank 數據
              const oldData =
                queryClient.getQueryData<Array<ResData>>([
                  'DYTS',
                  'is_dead',
                  false,
                  'self',
                ]) || [];
              // 假設 reqBody 包含了新 bank account 的數據，並且返回的 data 包含 id
              const newData = {
                ...req.reqBody,
                describe_yourself_ten_sentences_id: res.id,
              };
              // 更新緩存
              queryClient.setQueryData(
                ['DYTS', 'is_dead', false, 'self'],
                [...oldData, newData],
              );

              queryClient.refetchQueries({
                queryKey: ['DYTS', 'is_dead', false, 'self'],
              });
              setLoading(false); // 停止加載
              showMessage(
                'success',
                translate('describeYourselfTenSentences.submitSuccess'),
              );
              router.back();
            },

            onError: error => {
              console.error('Error:', error);
              setLoading(false); // 停止加載
              showMessage(
                'error',
                translate('describeYourselfTenSentences.submitFailed'),
              );
            },
          },
        );
      }
    },
    [createDYTS, editDYTS, router],
  );
  return {
    data,
    submitForm,
  };
};
