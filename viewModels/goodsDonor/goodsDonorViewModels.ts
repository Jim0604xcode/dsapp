/* eslint-disable */
import { useEffect, useCallback, useState, useRef, useMemo } from 'react';
import {
  useGetGoodsDonor,
  useDelGoodsDonor,
} from '@/api/shareLove/goodsDonor/goodsDonorService';
import { useMessage } from '@/constants/messageContext';
import { useLoading } from '@/constants/loadingContext';
import { ResData } from '@/api/shareLove/goodsDonor/goodsDonorTypes';
import { useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import { translate } from '@/lib';
import { useImageFullScreen } from '@/providers/ImageFullScreenProvider';
import { useRouter } from 'expo-router';
export const useGoodsDonorViewModel = (isDead: boolean) => {
  const deadUserID = useStoreState(
    (state: StoreModel) => state.deadUser.deadUserID,
  );
  const { data, isLoading, error, refetch } = useGetGoodsDonor(
    isDead,
    isDead ? deadUserID : 'self',
  )();
  const { showMessage } = useMessage();
  const { setLoading } = useLoading();
  const delGoodsDonor = useDelGoodsDonor();
  useEffect(() => {
    if (error) {
      showMessage('error', translate('errors.unknownError.message'));
    }
  }, [error]);
  const { openImagePreview } = useImageFullScreen();
  const openFullScreen = (imageUri: string) => {
    openImagePreview({
      images: [imageUri],
      initialIndex: 0,
    });
  };
  const [wd, setwd] = useState<ResData[]>([]);
  const router = useRouter();
  useEffect(() => {
    if (data && data.length > 0) {
      setwd(data);
    } else {
      setwd([]);
    }
  }, [data]);
  const handleAddNew = () => {
    if (wd.length >= 5) {
      showMessage('info', translate('shareLove.goods_donor.addNewError'));
      return;
    }
    router.push({
      pathname: '/(shareLove)/goodsDonorEditForm/[id]', // 动态路由
      params: { id: '0' }, // 明确传递 id 参数
    });
  };
  const handleDeleteGoodsDonor = useCallback(
    async (id: number) => {
      setLoading(true);
      try {
        await delGoodsDonor.mutateAsync({ id });
        await refetch(); // 確保 refetch 完成
        setLoading(false);
        showMessage('success', translate('goodsDonor.deleteSuccess'));
      } catch (error) {
        console.error('Error:', error);
        setLoading(false);
        showMessage('error', translate('goodsDonor.deleteFailed'));
      }
    },
    [delGoodsDonor, refetch, showMessage, setLoading],
  );
  return {
    isLoading,
    handleDeleteGoodsDonor,
    openFullScreen,
    wd,
    handleAddNew,
  };
};
