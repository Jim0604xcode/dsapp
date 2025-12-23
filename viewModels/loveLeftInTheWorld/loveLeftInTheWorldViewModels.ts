/* eslint-disable */
import {
  useGetLoveLeftInTheWorld,
  useDelLoveLeftInTheWorld,
} from '@/api/shareLove/loveLeftInTheWorld/loveLeftInTheWorldService';
import { useEffect, useCallback } from 'react';
import { useMessage } from '@/constants/messageContext';
import { useLoading } from '@/constants/loadingContext';
import { queryClient } from '@/api/common';
import { ResData } from '@/api/shareLove/loveLeftInTheWorld/loveLeftInTheWorldTypes';
import { useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import { translate } from '@/lib';
export const useLoveLeftInTheWorldViewModel = (isDead: boolean) => {
  const deadUserID = useStoreState(
    (state: StoreModel) => state.deadUser.deadUserID,
  );
  const { data, isLoading, error } = useGetLoveLeftInTheWorld(
    isDead,
    isDead ? deadUserID : 'self',
  )();
  const delLoveLeftInTheWorld = useDelLoveLeftInTheWorld();
  const { showMessage } = useMessage();
  const { setLoading } = useLoading();
  useEffect(() => {
    if (error) {
      showMessage('error', translate('errors.unknownError.message'));
    }
  }, [error]);
  const handleDeleteLLITW = useCallback(
    (id: number) => {
      setLoading(true); // 開始加載
      // delete
      delLoveLeftInTheWorld.mutate(
        { id: id },
        {
          onSuccess: (res, req) => {
            // 獲取當前的 bank 數據
            const oldData =
              queryClient.getQueryData<Array<ResData>>([
                'loveLeftInTheWorld',
                'is_dead',
                false,
                'self',
              ]) || [];
            // 更新對應的 bank account
            const newData = oldData.filter(
              obj => obj.love_left_in_the_world_id !== req.id,
            );
            // 更新緩存
            queryClient.setQueryData(
              ['loveLeftInTheWorld', 'is_dead', false, 'self'],
              newData,
            );
            queryClient.refetchQueries({
              queryKey: ['loveLeftInTheWorld', 'is_dead', false, 'self'],
            });
            setLoading(false); // 停止加載
            showMessage(
              'success',
              translate('loveLeftInTheWorld.deleteSuccess'),
            );
          },

          onError: error => {
            console.error('Error:', error);
            setLoading(false); // 停止加載
            showMessage('error', translate('loveLeftInTheWorld.deleteFailed'));
          },
        },
      );
    },
    [delLoveLeftInTheWorld],
  );
  return {
    data,
    isLoading,
    handleDeleteLLITW,
  };
};
