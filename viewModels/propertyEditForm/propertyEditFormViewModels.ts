/* eslint-disable */
import { useLocalSearchParams } from 'expo-router';
import {
  useGetPropertyById,
  useCreateProperty,
  useEditProperty,
} from '@/api/secretBase/property/propertyService';
import { useCallback, useEffect, useState } from 'react';
import { propertyFormState } from '@/viewModels/propertyEditForm/propertyEditFormModel';

import { useRouter } from 'expo-router';
import { queryClient } from '@/api/common';
import type { ResData } from '@/api/secretBase/property/propertyTypes';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { translate } from '@/lib';
import { Keyboard } from 'react-native';
import { log } from '@/analysis/analytics';
import { SECRET_BASE_IDS } from '@/constants/buttonId/lifePlanning/secretBase';
export const usePropertyEditFormViewModel = () => {
  const [rand] = useState((Math.random() + 1).toString(36).substring(7));
  const { id } = useLocalSearchParams(); // 获取传递的 id 参数
  const { data, isLoading, error } = useGetPropertyById(
    id as string,
    false,
    'self',
    rand,
  )();
  const createProperty = useCreateProperty();
  const editProperty = useEditProperty();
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
    (data: propertyFormState) => {
      //TODO Dateformat is not align backend valiador
      Keyboard.dismiss();
      setLoading(true); // 開始加載
      if (data.id) {
        log(SECRET_BASE_IDS.PROPERTIES.SAVE_PROPERTY_EDIT); // 紀錄編輯 property 的事件
        // edit form
        editProperty.mutate(
          { reqBody: data, id: data.id },
          {
            onSuccess: async (_res, req) => {
              // 獲取當前的 bank 數據
              const oldData =
                queryClient.getQueryData<Array<ResData>>([
                  'property',
                  'is_dead',
                  false,
                  'self',
                ]) || [];
              // 更新對應的 bank account
              const newData = oldData.map(obj =>
                obj.property_id === req.id ? { ...obj, ...req.reqBody } : obj,
              );
              // 更新緩存
              queryClient.setQueryData(
                ['property', 'is_dead', false, 'self'],
                newData,
              );
              queryClient.refetchQueries({
                queryKey: ['property', 'is_dead', false, 'self'],
              });
              setLoading(false); // 停止加載
              showMessage('success', translate('property.updateSuccess'));
              router.back();
            },

            onError: error => {
              console.error('Error:', error);
              setLoading(false); // 停止加載
              showMessage('error', translate('property.updateFailed'));
            },
          },
        );
      }
      if (!data.id) {
        log(SECRET_BASE_IDS.PROPERTIES.SAVE_PROPERTY_CREATE); // 紀錄編輯 property 的事件
        // submit form
        createProperty.mutate(
          { reqBody: data },
          {
            onSuccess: async (res, req) => {
              // 獲取當前的 bank 數據
              const oldData =
                queryClient.getQueryData<Array<ResData>>([
                  'property',
                  'is_dead',
                  false,
                  'self',
                ]) || [];
              // 假設 reqBody 包含了新 bank account 的數據，並且返回的 data 包含 id
              const newData = { ...req.reqBody, property_id: res.id };
              // 更新緩存
              queryClient.setQueryData(
                ['property', 'is_dead', false, 'self'],
                [...oldData, newData],
              );

              queryClient.refetchQueries({
                queryKey: ['property', 'is_dead', false, 'self'],
              });
              setLoading(false); // 停止加載
              showMessage('success', translate('property.submitSuccess'));
              router.back();
            },

            onError: error => {
              console.error('Error:', error);
              setLoading(false); // 停止加載
              showMessage('error', translate('property.submitFailed'));
            },
          },
        );
      }
    },
    [createProperty, editProperty, router],
  );
  return {
    data,

    submitForm,
  };
};
