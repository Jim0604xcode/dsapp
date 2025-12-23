/* eslint-disable */
import {
  useGetUserInheritorByJwt,
  useEditUserInheritor,
} from '@/api/shareLove/userInheritor/userInheritorService';
import { FormStatePutByWaiting } from '@/api/shareLove/userInheritor/userInheritorTypes';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { queryClient } from '@/api/common';
import type { ResData } from '@/api/shareLove/userInheritor/userInheritorTypes';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import SCREENS from '@/constants/screens';
import { translate } from '@/lib';
import { Keyboard } from 'react-native';

// const jwt =
//   'eyJ0eXAiOiAiSldUIiwgImFsZyI6ICJIUzM4NCJ9.eyJ1c2VySWQiOiAiOWZjYmU0ZTQtYTliMi00MDlmLTg3NjYtNDZlMjA5NDI0NmZmIiwgInBob25lIjogIis4NTI1MTgyMzAwNyIsICJ1aWQiOiA2LCAiZXhwIjogMTc0MzY3NDIxOX0.wrJkwrHDt0F1BsK0w6kvUcOoGUgQcMKmw6FFw4BJwoPDu8KGwrTCk8KUwrVIMMO8w5_ClMOVw7vDiHzDv2bDoMOOwq_Di8OnX00uw7A';

export const useUserInheritorWaitingFormViewModel = (jwt: string) => {
  const router = useRouter();
  const { setLoading } = useLoading();
  const { showMessage } = useMessage();

  const { data, isLoading, error, refetch } = useGetUserInheritorByJwt(jwt)({
    enabled: !!jwt,
  });

  useEffect(() => {
    if (error) {
      console.error('Error fetching user inheritor:', error);
      showMessage('error', translate('errors.unknownError.message'));
    }
  }, [error]);
  const editUserInheritor = useEditUserInheritor();

  const submitForm = useCallback(
    (data: FormStatePutByWaiting) => {
      //TODO Dateformat is not align backend valiador
      Keyboard.dismiss();
      setLoading(true); // 開始加載
      editUserInheritor.mutate(
        { reqBody: data, jwt: jwt },
        {
          onSuccess: (res, req) => {
            refetch();
            setLoading(false); // 停止加載
            showMessage('success', translate('inheritor.submitSuccess'));
            router.replace(SCREENS.HOME);
          },

          onError: error => {
            console.error('Error:', error);
            setLoading(false); // 停止加載
            showMessage('error', translate('inheritor.submitFailed'));
          },
        },
      );
    },
    [editUserInheritor, router, jwt],
  );
  return { submitForm, data, isLoading };
};
