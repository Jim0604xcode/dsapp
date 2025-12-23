/* eslint-disable */
import { useGetOrgansDonor } from '@/api/shareLove/organsDonor/organsDonorService';
import { useMessage } from '@/constants/messageContext';
import { useEffect } from 'react';
import { useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import { translate } from '@/lib';
export const useOrgansDonorViewModel = (isDead: boolean) => {
  const deadUserID = useStoreState(
    (state: StoreModel) => state.deadUser.deadUserID,
  );
  const { data, isLoading, error } = useGetOrgansDonor(
    isDead,
    isDead ? deadUserID : 'self',
  )();
  const { showMessage } = useMessage();
  useEffect(() => {
    if (error) {
      showMessage('error', translate('errors.unknownError.message'));
    }
  }, [error]);
  return {
    data,
    isLoading,
  };
};
