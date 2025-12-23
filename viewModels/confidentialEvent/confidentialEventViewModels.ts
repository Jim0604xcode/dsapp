/* eslint-disable */
import {
  useGetConfidentialEvent,
  useDelConfidentialEvent,
} from '@/api/secretBase/confidentialEvent/confidentialEventService';
import { useCallback, useEffect } from 'react';
import { ResData } from '@/api/secretBase/confidentialEvent/confidentialEventTypes';
import { queryClient } from '@/api/common';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import { translate } from '@/lib';
export const useConfidentialEventViewModel = (isDead: boolean) => {
  const deadUserID = useStoreState(
    (state: StoreModel) => state.deadUser.deadUserID,
  );
  const { data, error, isLoading } = useGetConfidentialEvent(
    isDead,
    isDead ? deadUserID : 'self',
  )();
  const deleteConfidentialEvent = useDelConfidentialEvent();
  const { setLoading } = useLoading();
  const { showMessage } = useMessage();
  useEffect(() => {
    if (error) {
      showMessage('error', translate('errors.unknownError.message'));
    }
  }, [error]);
  const handleDeleteonfidentialEvent = useCallback(
    (id: number) => {
      setLoading(true); // 開始加載
      // delete
      deleteConfidentialEvent.mutate(
        { id: id },
        {
          onSuccess: (res, req) => {
            // 獲取當前的 bank 數據
            const oldData =
              queryClient.getQueryData<Array<ResData>>([
                'confidentialEvent',
                'is_dead',
                false,
                'self',
              ]) || [];
            // 更新對應的 bank account
            const newData = oldData.filter(
              obj => obj.confidential_event_id !== req.id,
            );
            // 更新緩存
            queryClient.setQueryData(
              ['confidentialEvent', 'is_dead', false, 'self'],
              newData,
            );
            queryClient.refetchQueries({
              queryKey: ['confidentialEvent', 'is_dead', false, 'self'],
            });
            setLoading(false); // 停止加載
            showMessage(
              'success',
              translate('confidentialEvent.deleteSuccess'),
            );
          },

          onError: error => {
            console.error('Error:', error);
            setLoading(false); // 停止加載
            showMessage('error', translate('confidentialEvent.deleteFailed'));
          },
        },
      );
    },
    [deleteConfidentialEvent],
  );
  return {
    data,
    isLoading,
    handleDeleteonfidentialEvent,
  };
};
