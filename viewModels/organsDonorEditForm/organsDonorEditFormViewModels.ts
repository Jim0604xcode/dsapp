/* eslint-disable */
import { useCallback, useEffect } from 'react';
import {
  useGetOrgansDonor,
  useCreateOrgansDonor,
  useEditOrgansDonor,
} from '@/api/shareLove/organsDonor/organsDonorService';
import { odFormState } from '@/viewModels/organsDonorEditForm/organsDonorEditFormModel';
import { queryClient } from '@/api/common';
import { useRouter } from 'expo-router';
import type { ResData } from '@/api/shareLove/organsDonor/organsDonorTypes';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import { translate } from '@/lib';
import OrgansDonor from '@/app/(shareLove)/organsDonor';
import { Keyboard } from 'react-native';
import { LEGACY_IDS } from '@/constants/buttonId/lifePlanning/legacy';
import { log } from '@/analysis/analytics';
export const useOrgansDonorEditFormViewModel = (isDead: boolean) => {
  const router = useRouter();
  const deadUserID = useStoreState(
    (state: StoreModel) => state.deadUser.deadUserID,
  );
  const { data, isLoading, error } = useGetOrgansDonor(
    isDead,
    isDead ? deadUserID : 'self',
  )();
  const createOrgansDonor = useCreateOrgansDonor();
  const editOrgansDonor = useEditOrgansDonor();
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
    (data: odFormState) => {
      Keyboard.dismiss();
      setLoading(true); // 開始加載
      if (data.id) {
        log(LEGACY_IDS.ORGAN_DONATION.SAVE_EDIT);
        editOrgansDonor.mutate(
          { reqBody: data, id: data.id },
          {
            onSuccess: (_res, req) => {
              // 獲取當前的 bank 數據
              const oldData =
                queryClient.getQueryData<Array<ResData>>([
                  'organsDonor',
                  'is_dead',
                  false,
                  'self',
                ]) || [];
              // 更新對應的 bank account
              const newData = oldData.map(obj =>
                obj.organs_donor_id === req.id
                  ? { ...obj, ...req.reqBody }
                  : obj,
              );
              // 更新緩存
              queryClient.setQueryData(
                ['organsDonor', 'is_dead', false, 'self'],
                newData,
              );
              queryClient.refetchQueries({
                queryKey: ['organsDonor', 'is_dead', false, 'self'],
              });
              setLoading(false); // 停止加載
              showMessage('success', translate('organsDonor.updateSuccess'));
              router.back();
              // router.replace('/(shareLove)/organsDonor');
            },

            onError: error => {
              console.error('Error:', error);
              setLoading(false); // 停止加載
              showMessage('error', translate('organsDonor.updateFailed'));
            },
          },
        );
      }
      if (!data.id) {
        log(LEGACY_IDS.ORGAN_DONATION.SAVE_CREATE);
        createOrgansDonor.mutate(
          { reqBody: data },
          {
            onSuccess: (res, req) => {
              // 獲取當前的 bank 數據
              const oldData =
                queryClient.getQueryData<Array<ResData>>([
                  'organsDonor',
                  'is_dead',
                  false,
                  'self',
                ]) || [];
              // 假設 reqBody 包含了新 bank account 的數據，並且返回的 data 包含 id
              const newData = { ...req.reqBody, organs_donor_id: res.id };
              // 更新緩存
              queryClient.setQueryData(
                ['organsDonor', 'is_dead', false, 'self'],
                [...oldData, newData],
              );

              queryClient.refetchQueries({
                queryKey: ['organsDonor', 'is_dead', false, 'self'],
              });
              setLoading(false); // 停止加載
              showMessage('success', translate('organsDonor.submitSuccess'));
              router.back();
              // router.replace('/(shareLove)/organsDonor');
            },

            onError: error => {
              console.error('Error:', error);
              setLoading(false); // 停止加載
              showMessage('error', translate('organsDonor.submitSuccess'));
            },
          },
        );
      }
    },
    [createOrgansDonor, editOrgansDonor, router],
  );

  return {
    data,

    submitForm,
  };
};
