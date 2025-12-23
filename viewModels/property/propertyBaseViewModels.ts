/* eslint-disable */
import { useCallback, useEffect } from 'react';
import { queryClient } from '@/api/common';
// import { useRouter } from 'expo-router';
import { ResData } from '@/api/secretBase/property/propertyTypes';
import {
  useGetProperty,
  useDelProperty,
} from '@/api/secretBase/property/propertyService';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import { translate } from '@/lib';
export const usePropertyViewModel = (isDead: boolean) => {
  const deadUserID = useStoreState(
    (state: StoreModel) => state.deadUser.deadUserID,
  );
  const { data, isLoading, error } = useGetProperty(
    isDead,
    isDead ? deadUserID : 'self',
  )();
  useEffect(() => {
    if (error) {
      showMessage('error', translate('errors.unknownError.message'));
    }
  }, [error]);
  const deleteProperty = useDelProperty();
  const { setLoading } = useLoading();
  const { showMessage } = useMessage();
  const handleDeleteProperty = useCallback(
    (id: number) => {
      setLoading(true); // 開始加載
      // delete
      deleteProperty.mutate(
        { id: id },
        {
          onSuccess: (_res, req) => {
            // 獲取當前的 bank 數據
            const oldData =
              queryClient.getQueryData<Array<ResData>>([
                'property',
                'is_dead',
                false,
                'self',
              ]) || [];
            // 更新對應的 bank account
            const newData = oldData.filter(obj => obj.property_id !== req.id);
            // 更新緩存
            queryClient.setQueryData(
              ['property', 'is_dead', false, 'self'],
              newData,
            );
            queryClient.refetchQueries({
              queryKey: ['property', 'is_dead', false, 'self'],
            });
            setLoading(false); // 停止加載
            showMessage('success', translate('property.deleteSuccess'));
          },

          onError: error => {
            console.error('Error:', error);
            setLoading(false); // 停止加載
            showMessage('error', translate('property.deleteFailed'));
          },
        },
      );
    },
    [deleteProperty],
  );
  return { handleDeleteProperty, data, isLoading };
};
