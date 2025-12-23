/* eslint-disable */
import { gdFormState } from '@/viewModels/goodsDonorEditForm/goodsDonorEditFormModel';
import {
  useGetGoodsDonorById,
  useCreateGoodsDonor,
  useEditGoodsDonor,
} from '@/api/shareLove/goodsDonor/goodsDonorService';
import { queryClient } from '@/api/common';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import type { ResData } from '@/api/shareLove/goodsDonor/goodsDonorTypes';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import { translate } from '@/lib';
import { Keyboard } from 'react-native';
import { downloadFile, removeFile, compressFile } from '@/lib/compressor';
import { LEGACY_IDS } from '@/constants/buttonId/lifePlanning/legacy';
import { log } from '@/analysis/analytics';
export const useGoodsDonorEditFormViewModel = (isDead: boolean) => {
  const [rand] = useState((Math.random() + 1).toString(36).substring(7));
  const { id } = useLocalSearchParams(); // 获取传递的 id 参数
  const deadUserID = useStoreState(
    (state: StoreModel) => state.deadUser.deadUserID,
  );
  const router = useRouter();
  const { data, isLoading, error } = useGetGoodsDonorById(
    id as string,
    isDead,
    isDead ? deadUserID : 'self',
    rand,
  )();
  const createGoodsDonor = useCreateGoodsDonor();
  const editGoodsDonor = useEditGoodsDonor();
  const { setLoading } = useLoading();
  const { showMessage } = useMessage();
  useEffect(() => {
    if (error) {
      showMessage('error', translate('errors.unknownError.message'));
    }
    if (isLoading) {
      setLoading(true); // 開始加載
    }
    if (!isLoading) {
      setLoading(false); // 開始加載
    }
  }, [isLoading, error]);
  const submitForm = useCallback(
    async (data: gdFormState) => {
      Keyboard.dismiss();
      //TODO Dateformat is not align backend valiador

      setLoading(true); // 開始加載
      if (data.id) {
        log(LEGACY_IDS.DONOR_ORGANIZATIONS.SAVE_EDIT);
        // edit form
        if (data.image_url_1) {
          const d1 = await downloadFile(data.image_url_1);
          const r1 = await compressFile(d1, 'image');
          if (r1.success) {
            data.image_url_1 = r1.compressedPath as string;
          }
        }
        if (data.image_url_2) {
          const d2 = await downloadFile(data.image_url_2);
          const r2 = await compressFile(d2, 'image');
          if (r2.success) {
            data.image_url_2 = r2.compressedPath as string;
          }
        }
        if (data.image_url_3) {
          const d3 = await downloadFile(data.image_url_3);
          const r3 = await compressFile(d3, 'image');
          if (r3.success) {
            data.image_url_3 = r3.compressedPath as string;
          }
        }

        editGoodsDonor.mutate(
          { reqBody: data, id: data.id },
          {
            onSuccess: (res, req) => {
              // 獲取當前的 bank 數據
              // const oldData =
              //   queryClient.getQueryData<Array<ResData>>([
              //     'goods',
              //     'is_dead',
              //     false,
              //     'self',
              //   ]) || [];
              // // 更新對應的 bank account
              // const newData = oldData.map(obj =>
              //   obj.goods_donor_id === req.id
              //     ? { ...obj, ...req.reqBody }
              //     : obj,
              // );
              // // 更新緩存
              // queryClient.setQueryData(
              //   ['goods', 'is_dead', false, 'self'],
              //   newData,
              // );
              queryClient
                .refetchQueries({
                  queryKey: ['goods', 'is_dead', false, 'self'],
                })
                .then(() => {
                  setLoading(false); // 停止加載
                  showMessage('success', translate('goodsDonor.updateSuccess'));
                  router.back();
                });
            },

            onError: error => {
              console.error('Error:', error);
              setLoading(false); // 停止加載
              showMessage('error', translate('goodsDonor.updateFailed'));
            },
          },
        );
      }
      if (!data.id) {
        log(LEGACY_IDS.DONOR_ORGANIZATIONS.SAVE_CREATE);
        // submit form
        if (data.image_url_1) {
          const d1 = await downloadFile(data.image_url_1);
          const r1 = await compressFile(d1, 'image');
          if (r1.success) {
            data.image_url_1 = r1.compressedPath as string;
          }
        }
        if (data.image_url_2) {
          const d2 = await downloadFile(data.image_url_2);
          const r2 = await compressFile(d2, 'image');
          if (r2.success) {
            data.image_url_2 = r2.compressedPath as string;
          }
        }
        if (data.image_url_3) {
          const d3 = await downloadFile(data.image_url_3);
          const r3 = await compressFile(d3, 'image');
          if (r3.success) {
            data.image_url_3 = r3.compressedPath as string;
          }
        }
        createGoodsDonor.mutate(
          { reqBody: data },
          {
            onSuccess: (res, req) => {
              // 獲取當前的 bank 數據
              // const oldData =
              //   queryClient.getQueryData<Array<ResData>>([
              //     'goods',
              //     'is_dead',
              //     false,
              //     'self',
              //   ]) || [];
              // // 假設 reqBody 包含了新 bank account 的數據，並且返回的 data 包含 id
              // const newData = { ...req.reqBody, goods_donor_id: res.id };
              // // 更新緩存
              // queryClient.setQueryData(
              //   ['goods', 'is_dead', false, 'self'],
              //   [...oldData, newData],
              // );

              queryClient
                .refetchQueries({
                  queryKey: ['goods', 'is_dead', false, 'self'],
                })
                .then(() => {
                  setLoading(false); // 停止加載
                  showMessage('success', translate('goodsDonor.submitSuccess'));
                  router.back();
                });

              // router.replace('/(shareLove)/goodsDonor');
            },

            onError: error => {
              console.error('Error:', error);
              setLoading(false); // 停止加載
              showMessage('error', translate('goodsDonor.submitFailed'));
            },
          },
        );
      }
    },
    [createGoodsDonor, editGoodsDonor, router],
  );
  return {
    data,

    submitForm,
  };
};
