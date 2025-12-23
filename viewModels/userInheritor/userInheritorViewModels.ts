/* eslint-disable */
import {
  useGetUserInheritor,
  useDelUserInheritor,
} from '@/api/shareLove/userInheritor/userInheritorService';
import { useMessage } from '@/constants/messageContext';

import { useCallback, useEffect, useMemo } from 'react';
import { useLoading } from '@/constants/loadingContext';

import { translate } from '@/lib';
import { useFocusEffect } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';

export const useUserInheritorViewModel = () => {
  const { data, isLoading, error, refetch, isRefetching, isFetching } =
    useGetUserInheritor();
  const deleteUI = useDelUserInheritor();
  const { setLoading } = useLoading();
  const { showMessage } = useMessage();
  const { userInfo } = useAuth();
  const sender_name = useMemo(() => {
    return userInfo?.givenName || '某人';
  }, [userInfo?.givenName]);
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch]),
  );

  useEffect(() => {
    if (error) {
      showMessage('error', translate('errors.unknownError.message'));
    }
  }, [error]);

  const handleDeleteUI = useCallback(
    (id: number) => {
      setLoading(true); // 開始加載
      // delete
      deleteUI.mutate(
        { id: id },
        {
          onSuccess: (res, req) => {
            if (res.isSuccess) {
              refetch().then(() => {
                setLoading(false); // 停止加載
              });
            } else {
              if (res.errCode === '30001') {
                showMessage('info', translate('errors.30001'));
              }
              setLoading(false); // 停止加載
            }
          },

          onError: error => {
            console.error('Error:', error);
            setLoading(false); // 停止加載
            showMessage('error', translate('errors.unknownError.message'));
          },
        },
      );
    },
    [deleteUI],
  );
  return {
    data,
    isLoading: isLoading || isRefetching || isFetching,
    refetch,
    handleDeleteUI,
  };
};
