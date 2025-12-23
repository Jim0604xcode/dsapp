/* eslint-disable */
import {
  useGetBankAcc,
  useDelBankAcc,
} from '@/api/secretBase/bankAccount/bankAccountService';
import { useCallback, useEffect } from 'react';
import { ResData } from '@/api/secretBase/bankAccount/bankAccountTypes';
import { queryClient } from '@/api/common';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import { translate } from '@/lib';
export const useBankAccountViewModel = (isDead: boolean) => {
  const deadUserID = useStoreState(
    (state: StoreModel) => state.deadUser.deadUserID,
  );
  const { data, isLoading, error } = useGetBankAcc(
    isDead,
    isDead ? deadUserID : 'self',
  )();
  const deleteBA = useDelBankAcc();
  const { setLoading } = useLoading();
  const { showMessage } = useMessage();
  useEffect(() => {
    if (error) {
      showMessage('error', translate('errors.unknownError.message'));
    }
  }, [error]);
  const handleDeleteBA = useCallback(
    (id: number) => {
      setLoading(true); // 開始加載
      // delete
      deleteBA.mutate(
        { id: id },
        {
          onSuccess: (res, req) => {
            // 獲取當前的 bank 數據
            const oldData =
              queryClient.getQueryData<Array<ResData>>([
                'bank',
                'is_dead',
                false,
                'self',
              ]) || [];
            // 更新對應的 bank account
            const newData = oldData.filter(
              obj => obj.bank_account_id !== req.id,
            );
            // 更新緩存
            queryClient.setQueryData(
              ['bank', 'is_dead', false, 'self'],
              newData,
            );
            queryClient.refetchQueries({
              queryKey: ['bank', 'is_dead', false, 'self'],
            });
            setLoading(false); // 停止加載
            showMessage('success', translate('bankAccount.deleteSuccess'));
          },

          onError: error => {
            console.error('Error:', error);
            setLoading(false); // 停止加載
            showMessage('error', translate('bankAccount.deleteFailed'));
          },
        },
      );
    },
    [deleteBA],
  );
  return {
    data,
    isLoading,
    handleDeleteBA,
  };
};
