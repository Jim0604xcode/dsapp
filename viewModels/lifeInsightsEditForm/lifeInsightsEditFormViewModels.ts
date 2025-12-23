import { LIFormState } from '@/viewModels/lifeInsightsEditForm/lifeInsightsEditFormModel';
import {
  useGetLIById,
  useCreateLI,
  useEditLI,
} from '@/api/personalLifeOverviewChart/lifeInsights/lifeInsightsService';
import type { ResData } from '@/api/personalLifeOverviewChart/lifeInsights/lifeInsightsTypes';
import { queryClient } from '@/api/common';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { translate } from '@/lib';
import { Alert, Keyboard, AppState, BackHandler } from 'react-native';
import { log } from '@/analysis/analytics';
import { LIFE_SUMMARY_IDS } from '@/constants/buttonId/lifePlanning/lifeSummary';
import { useForm } from 'react-hook-form';
import {
  getLIFormYupResolver,
  getLIFormDefaultValues,
} from '@/viewModels/lifeInsightsEditForm/lifeInsightsEditFormModel';
import {
  deleteDraftPost,
  getDraftPostById,
  saveDraftPost,
} from '@/viewModels/createpost/draftService';
import { PLOType } from '@/viewModels/createpost/type';
import {
  registerBeforeLogout,
  unregisterBeforeLogout,
} from '@/lib/logoutEvents';
export const useLifeInsightsEditFormViewModel = () => {
  const [rand] = useState((Math.random() + 1).toString(36).substring(7));
  const { id, isDraft } = useLocalSearchParams(); // 获取传递的 id 参数
  const router = useRouter();
  const [_isDraft] = useState<boolean>(isDraft == 'true' ? true : false);
  // disable useGetVOLById if isDraft === true
  const { data, isLoading, error } = useGetLIById(
    id as string,
    rand,
  )({
    enabled: !_isDraft && id !== 'null',
  });
  const createLI = useCreateLI();
  const editLI = useEditLI();
  const { setLoading } = useLoading();
  const { showMessage } = useMessage();
  const { control, handleSubmit, setValue, getValues } = useForm<LIFormState>({
    resolver: getLIFormYupResolver(),
    defaultValues: getLIFormDefaultValues(),
  });

  useEffect(() => {
    if (!_isDraft) {
      if (data && Object.keys(data).length > 0) {
        setValue('content', data.content);
        setValue('updated_at', data.updated_at);
        setValue('id', data.life_insights_id);
      }
    } else {
      void getDraftPostById(Number(id)).then(data => {
        if (data) {
          setValue('content', data.formValues.content || '');
          setValue('updated_at', data.formValues.updated_at || '');
          setValue('id', data.formValues.id ? data.formValues.id : 0);
        }
      });
    }
  }, [data, setValue, _isDraft, id]);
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
  }, [isLoading, error, setLoading, showMessage]);

  const autoSaveDraft = useCallback(() => {
    void saveDraftPost(
      PLOType.LIFE_INSIGHTS,
      getValues(),
      undefined,
      _isDraft ? Number(id) : undefined,
    );
  }, [_isDraft, getValues, id]);

  useEffect(() => {
    registerBeforeLogout(autoSaveDraft);
    return () => {
      unregisterBeforeLogout(autoSaveDraft);
    };
  }, [autoSaveDraft]);

  const submitForm = useCallback(
    (data: LIFormState) => {
      //TODO Dateformat is not align backend valiador
      Keyboard.dismiss();
      setLoading(true);
      if (data.id && _isDraft === false) {
        log(LIFE_SUMMARY_IDS.LIFE_INSIGHTS.OPTIONS.EDIT);
        // edit form
        editLI.mutate(
          { reqBody: data, id: data.id },
          {
            onSuccess: (res, req) => {
              // 獲取當前的 bank 數據
              const oldData =
                queryClient.getQueryData<Array<ResData>>([
                  'LI',
                  'is_dead',
                  false,
                  'self',
                ]) || [];
              // 更新對應的 bank account
              const newData = oldData.map(obj =>
                obj.life_insights_id === req.id
                  ? { ...obj, ...req.reqBody }
                  : obj,
              );
              // 更新緩存
              queryClient.setQueryData(
                ['LI', 'is_dead', false, 'self'],
                newData,
              );
              void queryClient.refetchQueries({
                queryKey: ['LI', 'is_dead', false, 'self'],
              });
              setLoading(false); // 停止加載
              showMessage('success', translate('lifeInsights.updateSuccess'));
              router.back();
              // router.replace('/(personalLifeOverviewChart)/lifeInsights');
            },

            onError: error => {
              console.error('Error:', error);
              setLoading(false); // 停止加載
              showMessage('error', translate('lifeInsights.updateFailed'));
            },
          },
        );
      }
      if (!data.id || _isDraft === true) {
        log(LIFE_SUMMARY_IDS.LIFE_INSIGHTS.OPTIONS.ADD);
        // submit form
        createLI.mutate(
          { reqBody: data },
          {
            onSuccess: (res, req) => {
              // 獲取當前的 bank 數據
              const oldData =
                queryClient.getQueryData<Array<ResData>>([
                  'LI',
                  'is_dead',
                  false,
                  'self',
                ]) || [];
              // 假設 reqBody 包含了新 bank account 的數據，並且返回的 data 包含 id
              const newData = { ...req.reqBody, life_insights_id: res.id };
              // 更新緩存
              queryClient.setQueryData(
                ['LI', 'is_dead', false, 'self'],
                [...oldData, newData],
              );

              void queryClient.refetchQueries({
                queryKey: ['LI', 'is_dead', false, 'self'],
              });
              setLoading(false); // 停止加載
              showMessage('success', translate('lifeInsights.submitSuccess'));
              router.back();
              if (_isDraft === true) {
                void deleteDraftPost(id as string);
                router.back();
              }
            },

            onError: error => {
              console.error('Error:', error);
              setLoading(false); // 停止加載
              showMessage('error', translate('lifeInsights.submitFailed'));
            },
          },
        );
      }
    },
    [createLI, editLI, router, _isDraft, id, setLoading, showMessage],
  );

  const onBackPress = useCallback(() => {
    Alert.alert(
      translate('post.myDraftList.header'),
      translate('post.myDraftList.saveDraft'),
      [
        {
          text: translate('common.button.cancel'),
          style: 'cancel',
          onPress: () => {
            // cancel button
            router.back();
          },
        },
        {
          text: translate('common.button.confirm'),
          onPress: () => {
            // confirm button
            void saveDraftPost(
              PLOType.LIFE_INSIGHTS,
              getValues(),
              undefined,
              _isDraft ? Number(id) : undefined,
            );
            router.back();
          },
        },
      ],
    );
  }, [_isDraft, getValues, id, router]);

  // Android device back button
  useEffect(() => {
    const onAndroidBackPress = () => {
      onBackPress();
      return true;
    };
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      onAndroidBackPress,
    );
    return () => {
      subscription.remove();
    };
  }, [onBackPress]);

  // Listen for app going to background and save draft
  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      // auto save draft it AppState change to background
      if (nextAppState === 'background') {
        void saveDraftPost(
          PLOType.LIFE_INSIGHTS,
          getValues(),
          undefined,
          _isDraft ? Number(id) : undefined,
        );
      }
    });
    return () => {
      subscription.remove();
    };
  }, [_isDraft, getValues, id]);
  return {
    data,
    control,
    handleSubmit,
    submitForm,
    getValues,
    setValue,
    id,
    _isDraft,
    onBackPress,
  };
};
