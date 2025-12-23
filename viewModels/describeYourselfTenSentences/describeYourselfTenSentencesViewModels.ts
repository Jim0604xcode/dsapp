/* eslint-disable */
import {
  useGetDYTS,
  useDelDYTS,
} from '@/api/personalLifeOverviewChart/describeYourselfTenSentences/describeYourselfTenSentencesService';
import { useCallback, useEffect } from 'react';
import { ResData } from '@/api/personalLifeOverviewChart/describeYourselfTenSentences/describeYourselfTenSentencesTypes';
import { queryClient } from '@/api/common';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import { translate } from '@/lib';
export const useDescribeYourselfTenSentencesViewModel = (isDead: boolean) => {
  const deadUserID = useStoreState(
    (state: StoreModel) => state.deadUser.deadUserID,
  );
  const { data, isLoading, error, isFetching, isRefetching, refetch } =
    useGetDYTS(isDead, isDead ? deadUserID : 'self')();
  const deleteDYTS = useDelDYTS();
  const { setLoading } = useLoading();
  const { showMessage } = useMessage();
  useEffect(() => {
    if (error) {
      showMessage('error', translate('errors.unknownError.message'));
    }
  }, [error]);
  const handleDeleteDYTS = useCallback(
    (id: number) => {
      setLoading(true); // 開始加載
      // delete
      deleteDYTS.mutate(
        { id: id },
        {
          onSuccess: (res, req) => {
            // 獲取當前的 bank 數據
            const oldData =
              queryClient.getQueryData<Array<ResData>>([
                'DYTS',
                'is_dead',
                false,
                'self',
              ]) || [];
            // 更新對應的 bank account
            const newData = oldData.filter(
              obj => obj.describe_yourself_ten_sentences_id !== req.id,
            );
            // // 更新緩存
            // queryClient.setQueryData(
            //   ['DYTS', 'is_dead', false, 'self'],
            //   newData,
            // );
            // queryClient.refetchQueries({
            //   queryKey: ['DYTS', 'is_dead', false, 'self'],
            // });
            setLoading(false); // 停止加載
            showMessage(
              'success',
              translate('describeYourselfTenSentences.deleteSuccess'),
            );
            refetch();
          },

          onError: error => {
            console.error('Error:', error);
            setLoading(false); // 停止加載
            showMessage(
              'error',
              translate('describeYourselfTenSentences.deleteFailed'),
            );
          },
        },
      );
    },
    [deleteDYTS],
  );
  return {
    data,
    isLoading: isLoading || isFetching || isRefetching,
    handleDeleteDYTS,
  };
};
