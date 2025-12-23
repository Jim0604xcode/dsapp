/* eslint-disable */
import { useLocalSearchParams } from 'expo-router';
import {
  useGetBeneficiariesById,
  useCreateBeneficiariesPhone,
  useEditBeneficiariesPhone,
} from '@/api/shareLove/userBeneficiaries/userBeneficiariesService';
import { useCallback, useEffect, useState } from 'react';
import { ubFormState } from '@/viewModels/phoneBeneficiariesEditForm/phoneBeneficiariesEditFormModel';
import { BeneficiaryType } from '@/api/shareLove/userBeneficiaries/userBeneficiariesTypes';
import { useRouter } from 'expo-router';
import { queryClient } from '@/api/common';
import type { ResData } from '@/api/shareLove/userBeneficiaries/userBeneficiariesTypes';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import { translate } from '@/lib';
import { Keyboard } from 'react-native';
import { LEGACY_IDS } from '@/constants/buttonId/lifePlanning/legacy';
import { log } from '@/analysis/analytics';
export const usePhoneBeneficiariesEditFormViewModel = (isDead: boolean) => {
  const [rand] = useState((Math.random() + 1).toString(36).substring(7));
  const deadUserID = useStoreState(
    (state: StoreModel) => state.deadUser.deadUserID,
  );
  const { id } = useLocalSearchParams(); // 获取传递的 id 参数
  const { data, isLoading, error } = useGetBeneficiariesById(
    id as string,
    isDead,
    isDead ? deadUserID : 'self',
    rand,
  )();
  const createUserBeneficiaries = useCreateBeneficiariesPhone();
  const editUserBeneficiaries = useEditBeneficiariesPhone();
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
    (data: ubFormState) => {
      Keyboard.dismiss();
      //TODO Dateformat is not align backend valiador

      setLoading(true); // 開始加載

      if (data.id) {
        log(LEGACY_IDS.MOBILE_BENEFICIARIES.SAVE_EDIT);
        // edit form
        editUserBeneficiaries.mutate(
          {
            reqBody: {
              beneficiary_type: data.beneficiary_type as BeneficiaryType,
              contact_country_code: data.contact_country_code,
              contact_number: data.contact_number,
              platform_or_company: data.platform_or_company,
              first_name: data.first_name,
              last_name: data.last_name,
              relation: data.relation,
              id: data.id,
            },
            id: data.id,
          },
          {
            onSuccess: (res, req) => {
              // 獲取當前的 bank 數據
              const oldData =
                queryClient.getQueryData<Array<ResData>>([
                  'beneficiaries',
                  'byCategory',
                  'PHONE',
                  'is_dead',
                  false,
                  'self',
                ]) || [];
              // 更新對應的 bank account
              const newData = oldData.map(obj =>
                obj.beneficiary_id === req.id
                  ? { ...obj, ...req.reqBody }
                  : obj,
              );
              // 更新緩存
              queryClient.setQueryData(
                [
                  'beneficiaries',
                  'byCategory',
                  'PHONE',
                  'is_dead',
                  false,
                  'self',
                ],
                newData,
              );
              queryClient.refetchQueries({
                queryKey: [
                  'beneficiaries',
                  'byCategory',
                  'PHONE',
                  'is_dead',
                  false,
                  'self',
                ],
              });
              setLoading(false); // 停止加載
              showMessage(
                'success',
                translate('phoneBeneficiaries.updateSuccess'),
              );
              router.back();
              // router.replace('/(shareLove)/phoneBeneficiaries');
            },

            onError: error => {
              console.error('Error:', error);
              setLoading(false); // 停止加載
              showMessage(
                'error',
                translate('phoneBeneficiaries.updateFailed'),
              );
            },
          },
        );
      }
      if (!data.id) {
        log(LEGACY_IDS.MOBILE_BENEFICIARIES.SAVE_CREATE);
        // submit form
        createUserBeneficiaries.mutate(
          {
            reqBody: {
              beneficiary_type: data.beneficiary_type as BeneficiaryType,
              contact_country_code: data.contact_country_code,
              contact_number: data.contact_number,
              platform_or_company: data.platform_or_company,
              first_name: data.first_name,
              last_name: data.last_name,
              relation: data.relation,
            },
          },
          {
            onSuccess: (res, req) => {
              // 獲取當前的 bank 數據
              const oldData =
                queryClient.getQueryData<Array<ResData>>([
                  'beneficiaries',
                  'byCategory',
                  'PHONE',
                  'is_dead',
                  false,
                  'self',
                ]) || [];
              // 假設 reqBody 包含了新 bank account 的數據，並且返回的 data 包含 id
              const newData = { ...req.reqBody, beneficiary_id: res.id };
              // 更新緩存
              queryClient.setQueryData(
                [
                  'beneficiaries',
                  'byCategory',
                  'PHONE',
                  'is_dead',
                  false,
                  'self',
                ],
                [...oldData, newData],
              );

              queryClient.refetchQueries({
                queryKey: [
                  'beneficiaries',
                  'byCategory',
                  'PHONE',
                  'is_dead',
                  false,
                  'self',
                ],
              });
              setLoading(false); // 停止加載
              showMessage(
                'success',
                translate('phoneBeneficiaries.submitSuccess'),
              );
              router.back();
              // router.replace('/(shareLove)/phoneBeneficiaries');
            },

            onError: error => {
              console.error('Error:', error);
              setLoading(false); // 停止加載
              showMessage(
                'error',
                translate('phoneBeneficiaries.submitFailed'),
              );
            },
          },
        );
      }
    },
    [createUserBeneficiaries, editUserBeneficiaries, router],
  );
  return {
    data,

    submitForm,
  };
};
