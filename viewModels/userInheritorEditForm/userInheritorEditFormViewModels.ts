/* eslint-disable */
import {
  useGetSingleUserInheritor,
  useEditUserInheritorMeta,
} from '@/api/shareLove/userInheritor/userInheritorService';
import { useLocalSearchParams } from 'expo-router';
import { useRouter } from 'expo-router';
import { queryClient } from '@/api/common';
import { useCallback, useEffect, useState } from 'react';
import { uiFormState } from '@/viewModels/userInheritorEditForm/userInheritorEditFormModel';
import type { ResData } from '@/api/shareLove/userInheritor/userInheritorTypes';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { translate } from '@/lib';
import { Keyboard } from 'react-native';
import { LEGACY_IDS } from '@/constants/buttonId/lifePlanning/legacy';
import { log } from '@/analysis/analytics';
export const useUserInheritorEditFormViewModel = () => {
  const [rand] = useState((Math.random() + 1).toString(36).substring(7));
  const { id } = useLocalSearchParams(); // 获取传递的 id 参数
  const { data, isLoading, error } = useGetSingleUserInheritor(
    id as string,
    rand,
  )();
  const editUserInheritorMeta = useEditUserInheritorMeta();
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
    (data: uiFormState) => {
      Keyboard.dismiss();
      //TODO Dateformat is not align backend valiador

      if (data.id) {
        log(LEGACY_IDS.ACCOUNT_HEIRS.SAVE_EDIT);
        setLoading(true); // 開始加載
        // edit form
        editUserInheritorMeta.mutate(
          { reqBody: data, id: data.id },
          {
            onSuccess: (_res, req) => {
              queryClient
                .refetchQueries({ queryKey: ['inheritor'] })
                .then(() => {
                  setLoading(false); // 停止加載
                  showMessage(
                    'success',
                    translate('userInheritor.updateSuccess'),
                  );
                  router.back();
                });
            },

            onError: error => {
              console.error('Error:', error);
              setLoading(false); // 停止加載
              showMessage('error', translate('userInheritor.updateFailed'));
            },
          },
        );
      }
    },
    [editUserInheritorMeta, router],
  );

  return {
    data,
    id,
    submitForm,
  };
};
