/* eslint-disable */
import { useRouter } from 'expo-router';
import { queryClient } from '@/api/common';
import { useCallback, useMemo } from 'react';
import { useCreateUserInheritor } from '@/api/shareLove/userInheritor/userInheritorService';
import { uiFormState } from '@/viewModels/userInheritorSubmitForm/userInheritorSubmitFormModel';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { useAuth } from '@/hooks/useAuth';
import { translate } from '@/lib';
import { Alert, Keyboard } from 'react-native';
import { LEGACY_IDS } from '@/constants/buttonId/lifePlanning/legacy';
import { log } from '@/analysis/analytics';
import { showInheritorShareToFdAlert } from '@/utils/inheritorUtil';
export const useUserInheritorSubmitFormViewModel = () => {
  const createUserInheritor = useCreateUserInheritor();
  const { userInfo } = useAuth();
  const sender_name = useMemo(() => {
    return userInfo?.givenName || '某人';
  }, [userInfo?.givenName]);
  const router = useRouter();
  const { setLoading } = useLoading();
  const { showMessage } = useMessage();

  const submitForm = useCallback(
    (data: uiFormState) => {
      log(LEGACY_IDS.ACCOUNT_HEIRS.SAVE_CREATE);
      Keyboard.dismiss();
      const phoneNumber = data.callingCode + data.phone_number;
      if (userInfo?.phoneNumber === phoneNumber) {
        Alert.alert(translate('errors.phone_number_not_allowed_self'));
        return;
      }

      setLoading(true); // 開始加載
      createUserInheritor.mutate(
        {
          reqBody: {
            sender_name: sender_name,
            first_name: data.first_name,
            last_name: data.last_name,
            phone_number: phoneNumber,
            LB: data.LB,
            OP: data.OP,
            LET: data.LET,
            SB: data.SB,
            HM: data.HM,
            MTS: data.MTS,
            LS: data.LS,
            FC: data.FC,
            PE: data.PE,
          },
        },
        {
          onSuccess: res => {
            queryClient.refetchQueries({ queryKey: ['inheritor'] });
            setLoading(false);
            showMessage('success', translate('userInheritor.submitSuccess'));
            if (res.result_list.length > 0) {
              showInheritorShareToFdAlert(res.result_list[0]);
            }
            router.back();
            // router.replace('/(shareLove)/userInheritor');
          },

          onError: error => {
            console.error('Error:', error);
            setLoading(false); // 停止加載
            showMessage('error', translate('userInheritor.submitFailed'));
          },
        },
      );
    },
    [createUserInheritor, router],
  );
  return {
    submitForm,
  };
};
