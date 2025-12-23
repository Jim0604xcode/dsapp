import {
  useGetVOL,
  useDelVOL,
} from '@/api/personalLifeOverviewChart/valueOfLife/valueOfLifeService';
import { useCallback, useEffect, useState } from 'react';
import { ResData } from '@/api/personalLifeOverviewChart/valueOfLife/valueOfLifeTypes';
import { queryClient } from '@/api/common';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import { translate } from '@/lib';
import { SelectOptionListBottomSheetOption } from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import { SvgImages } from '@/assets/images';
import { colors, useModal } from '@/components/ui';
import { log } from '@/analysis/analytics';
import { LIFE_SUMMARY_IDS } from '@/constants/buttonId/lifePlanning/lifeSummary';
import { useRouter } from 'expo-router';
import { deleteDraftPost } from '../createpost/draftService';
export const useValueOfLifeViewModel = (isDead: boolean, isDraft: boolean) => {
  const deadUserID = useStoreState(
    (state: StoreModel) => state.deadUser.deadUserID,
  );
  // disable useGetVOL if isDraft === true
  const { data, isLoading, error } = useGetVOL(
    isDead,
    isDead ? deadUserID : 'self',
  )({
    enabled: !isDraft,
  });
  const router = useRouter();
  const [pid, setPid] = useState<number | null>(null);
  const deleteVOL = useDelVOL();
  const { setLoading } = useLoading();
  const { showMessage } = useMessage();
  const [wd, setwd] = useState<ResData[]>([]);
  useEffect(() => {
    if (data && data.length > 0) {
      setwd(data);
    } else {
      setwd([]);
    }
  }, [data]);
  useEffect(() => {
    if (error) {
      showMessage('error', translate('errors.unknownError.message'));
    }
  }, [error, showMessage]);

  function EditIcon() {
    return SvgImages.EditIcon({
      fill: colors.grey[500],
      width: 20,
      height: 20,
    });
  }
  function DeleteIcon() {
    return SvgImages.DeleteIcon({
      fill: colors.error,
      width: 20,
      height: 20,
    });
  }

  const OptionsBottomSheetRef = useModal();
  const openOptionsBottomSheet = () => OptionsBottomSheetRef.present();

  const handleDeleteVOL = useCallback(
    (id: number) => {
      setLoading(true); // 開始加載
      // delete
      deleteVOL.mutate(
        { id: id },
        {
          onSuccess: (res, req) => {
            // 獲取當前的 bank 數據
            const oldData =
              queryClient.getQueryData<Array<ResData>>([
                'VOL',
                'is_dead',
                false,
                'self',
              ]) || [];
            // 更新對應的 bank account
            const newData = oldData.filter(
              obj => obj.value_of_life_id !== req.id,
            );
            // 更新緩存
            queryClient.setQueryData(
              ['VOL', 'is_dead', false, 'self'],
              newData,
            );
            void queryClient.refetchQueries({
              queryKey: ['VOL', 'is_dead', false, 'self'],
            });
            setLoading(false); // 停止加載
            showMessage('success', translate('valueOfLife.deleteSuccess'));
          },

          onError: error => {
            console.error('Error:', error);
            setLoading(false); // 停止加載
            showMessage('error', translate('valueOfLife.deleteFailed'));
          },
        },
      );
    },
    [deleteVOL, setLoading, showMessage],
  );

  const getOptions = useCallback((): SelectOptionListBottomSheetOption[] => {
    return [
      {
        id: 'edit',
        label: translate('common.moreoptions.edit'),
        leftIcon: EditIcon,
        onPress: () => {
          log(LIFE_SUMMARY_IDS.NAV_EDIT_LIFE_VALUE);
          OptionsBottomSheetRef.dismiss();
          // Navigate to edit post
          router.push({
            pathname: '/(personalLifeOverviewChart)/valueOfLife/[id]', // 动态路由
            params: {
              id: pid ? pid : 'null',
              isDraft: isDraft ? 'true' : 'false',
            }, // 明确传递 id 参数
          });
        },
      },
      {
        id: 'delete',
        label: translate('common.moreoptions.delete'),
        leftIcon: DeleteIcon,
        textColor: colors.error,
        onPress: () => {
          log(LIFE_SUMMARY_IDS.LIFE_VALUES.OPTIONS.DELETE);
          OptionsBottomSheetRef.dismiss();
          if (isDraft) {
            void deleteDraftPost(String(pid));
          } else {
            if (pid) {
              handleDeleteVOL(pid);
            }
          }
        },
      },
    ];
  }, [OptionsBottomSheetRef, router, handleDeleteVOL, isDraft, pid]);
  const cbSetPid = useCallback((id: number) => {
    setPid(id);
  }, []);

  return {
    wd,
    isLoading,
    openOptionsBottomSheet,
    cbSetPid,
    OptionsBottomSheetRef,
    getOptions,
    pid,
  };
};
