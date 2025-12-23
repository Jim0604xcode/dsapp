/* eslint-disable */
import { useCallback, useEffect } from 'react';
import { useGetBeneficiariesByCate } from '@/api/shareLove/userBeneficiaries/userBeneficiariesService';
import { useDelBeneficiaries } from '@/api/shareLove/userBeneficiaries/userBeneficiariesService';
import { useMessage } from '@/constants/messageContext';
import { useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import { translate } from '@/lib';
import { useLoading } from '@/constants/loadingContext';
import { queryClient } from '@/api/common';
import { ResData } from '@/api/shareLove/userBeneficiaries/userBeneficiariesTypes';
export const useInsuranceBeneficiariesViewModel = (isDead: boolean) => {
  const deadUserID = useStoreState(
    (state: StoreModel) => state.deadUser.deadUserID,
  );
  const delBeneficiaries = useDelBeneficiaries();
  const { data, isLoading, error, refetch } = useGetBeneficiariesByCate(
    'INSURANCE',
    isDead,
    isDead ? deadUserID : 'self',
  )();
  const { showMessage } = useMessage();
  const { setLoading } = useLoading();
  useEffect(() => {
    if (error) {
      showMessage('error', translate('errors.unknownError.message'));
    }
  }, [error]);
  const handleDeleteBeneficiaries = useCallback(
    (id: number) => {
      setLoading(true); // 開始加載
      // delete
      delBeneficiaries.mutate(
        { id: id },
        {
          onSuccess: (res, req) => {
            // 獲取當前的 bank 數據
            refetch();
            setLoading(false); // 停止加載
            showMessage(
              'success',
              translate('userBeneficiaries.deleteSuccess'),
            );
          },

          onError: error => {
            console.error('Error:', error);
            setLoading(false); // 停止加載
            showMessage('error', translate('userBeneficiaries.deleteFailed'));
          },
        },
      );
    },
    [delBeneficiaries],
  );
  return {
    data,
    isLoading,
    handleDeleteBeneficiaries,
  };
};
