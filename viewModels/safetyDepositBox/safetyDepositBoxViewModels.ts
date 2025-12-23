/* eslint-disable */
import { useCallback, useEffect } from 'react';
import { queryClient } from '@/api/common';

import type { ResData } from '@/api/secretBase/safetyDepositBox/safetyDepositBoxTypes';
import {
  useGetSafetyDepositBox,
  useDelSafetyDepositBox,
} from '@/api/secretBase/safetyDepositBox/safetyDepositBoxService';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import { translate } from '@/lib';
export const useSafetyDepositBoxViewModel = (isDead: boolean) => {
  const deadUserID = useStoreState(
    (state: StoreModel) => state.deadUser.deadUserID,
  );
  const { data, isLoading, error } = useGetSafetyDepositBox(
    isDead,
    isDead ? deadUserID : 'self',
  )();
  useEffect(() => {
    if (error) {
      showMessage('error', translate('errors.unknownError.message'));
    }
  }, [error]);
  const deleteSafetyDepositBox = useDelSafetyDepositBox();
  const { setLoading } = useLoading();
  const { showMessage } = useMessage();
  const handleDeleteSDB = useCallback(
    (id: number) => {
      setLoading(true); // 開始加載
      // delete
      deleteSafetyDepositBox.mutate(
        { id: id },
        {
          onSuccess: (_res, req) => {
            // 獲取當前的 bank 數據
            const oldData =
              queryClient.getQueryData<Array<ResData>>([
                'safetyDepositBox',
                'is_dead',
                false,
                'self',
              ]) || [];
            // 更新對應的 bank account
            const newData = oldData.filter(
              obj => obj.safety_deposit_box_id !== req.id,
            );
            // 更新緩存
            queryClient.setQueryData(
              ['safetyDepositBox', 'is_dead', false, 'self'],
              newData,
            );
            queryClient.refetchQueries({
              queryKey: ['safetyDepositBox', 'is_dead', false, 'self'],
            });
            setLoading(false); // 停止加載
            showMessage('success', translate('safetyDepositBox.deleteSuccess'));
          },

          onError: error => {
            console.error('Error:', error);
            setLoading(false); // 停止加載
            showMessage('error', translate('safetyDepositBox.deleteFailed'));
          },
        },
      );
    },
    [deleteSafetyDepositBox],
  );
  return { handleDeleteSDB, data, isLoading };
};
