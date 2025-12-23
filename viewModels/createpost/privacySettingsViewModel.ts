import { useCallback, useState, useMemo, useRef, useEffect } from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import { Actions, useStoreActions, useStoreState } from 'easy-peasy';
import {
  createLifeMomentOrLifeTrackWithFiles,
  editLifeMomentOrLifeTrackWithFiles,
  CreateLifeMomentPostRequest,
  createMessageToYou,
  CreateMessageToYouRequest,
  editMessageToYou,
} from '@/api/posts/createPostServices';
import { FormStatus, PostType, PrivacyOption } from './type';
import { PermissionsUser } from '@/api/posts/types';
import { StoreModel } from '@/store';
import SCREENS from '@/constants/screens';
import { isCustomType } from '@/utils/postUtil';
import { deleteDraftPost, saveDraftPost } from './draftService';
import { translate } from '@/lib';
import { sayToYouTypeMapping } from '../saytoyou/types';
import { useDatePicker } from '@/providers/DateTimePickerProvider';
import { useMoodSupport } from '@/providers/MoodSupportProvider';
import moment from 'moment';
import { useInvalidateAllRelatedPostQueries } from '@/api/posts/lifeFlowService';
import { getStorageLanguage } from '@/lib/storage';
import { log } from '@/analysis/analytics';
import { PRIVACY_IDS } from '@/constants/buttonId/privacy';
import {
  registerBeforeLogout,
  unregisterBeforeLogout,
} from '@/lib/logoutEvents';
export const usePrivacySettingsViewModel = () => {
  const { clearSelectedUsers } = useStoreActions(
    (actions: Actions<StoreModel>) => ({
      clearSelectedUsers: actions.permission.clearSelectedUsers,
    }),
  );
  const { refetchPostRelatedQueries } = useInvalidateAllRelatedPostQueries();
  const { openDatePicker } = useDatePicker();
  const { trackMoodRate } = useMoodSupport();
  const language = getStorageLanguage();

  const [whenCanReadThePost, setWhenCanReadThePost] =
    useState<moment.Moment | null>(null);

  const whenCanReadThePostRef = useRef<moment.Moment | null>(null);

  const onPressReadDate = () => {
    openDatePicker({
      initialDate: new Date(),
      onSelect: (date: Date) => {
        setWhenCanReadThePost(moment(date));
        whenCanReadThePostRef.current = moment(date);
      },
      maximumDate: moment().add(100, 'year').toDate(),
      minimumDate: moment().toDate(),
    });
  };

  // Get edit post data from global store
  const postStateManageData = useStoreState(
    (state: StoreModel) => state.postStateManage.postStateManageData,
  );

  const postData = useMemo(() => {
    if (!postStateManageData?.formValues) return null;
    return postStateManageData.formValues;
  }, [postStateManageData?.formValues]);

  const sharedToList = useMemo(() => {
    if (postStateManageData?.sharedToList) {
      try {
        const preSelectedUsers = JSON.parse(
          postStateManageData.sharedToList,
        ) as PermissionsUser[];
        return preSelectedUsers;
      } catch (error) {
        console.error('Error parsing pre-selected users:', error);
      }
    }
    return [];
  }, [postStateManageData?.sharedToList]);

  const postType = useMemo(
    () => (postStateManageData?.postType as PostType) ?? null,
    [postStateManageData?.postType],
  );
  const postId = useMemo(
    () => (postStateManageData?.postId as string) ?? null,
    [postStateManageData?.postId],
  );

  const draftPostId = useMemo(() => {
    const id = postStateManageData?.draftPostId;
    if (id === null || id === undefined) {
      return null;
    }
    return String(id);
  }, [postStateManageData?.draftPostId]);

  const photos = useMemo(() => postData?.photos || [], [postData?.photos]);
  const videos = useMemo(() => postData?.videos || [], [postData?.videos]);
  const voice = useMemo(
    () => (postData?.voice ? [postData.voice] : []),
    [postData?.voice],
  );

  // Component state
  const [privacyOption, setPrivacyOption] = useState<PrivacyOption>(
    sharedToList.length == 0 ? 'private' : 'specificUsers',
  );
  const [isLoading, setIsLoading] = useState(false);

  // Get selected users from global store
  const selectedUsersFromStore = useStoreState(
    (state: StoreModel) => state.permission.selectedUsers,
  );
  // if there is no selected users from store, getting from the params directly
  const selectedUsers = useMemo(() => {
    return selectedUsersFromStore.length > 0
      ? selectedUsersFromStore
      : sharedToList;
  }, [selectedUsersFromStore, sharedToList]);

  const buildMessageToYouRequest = (
    postRequestData: CreateLifeMomentPostRequest,
  ): CreateMessageToYouRequest => ({
    ...postRequestData,
    when_can_read_the_post:
      whenCanReadThePostRef.current?.format('YYYY-MM-DD') ?? null,
    post_type_code: postRequestData.post_type_code ?? '',
    motion_rate: null,
    start_date: null,
    end_date: null,
    location: [],
  });

  const createNewPost = useCallback(
    async (postRequestData: CreateLifeMomentPostRequest) => {
      try {
        if (postType === PostType.SAY_TO_YOU) {
          await createMessageToYou(
            buildMessageToYouRequest(postRequestData),
            photos,
            videos,
            voice,
          );
        } else {
          await createLifeMomentOrLifeTrackWithFiles(
            postType,
            postRequestData,
            photos,
            videos,
            voice,
          );
        }
      } catch (error) {
        console.error('Error in file upload or post creation:', error);
        throw error;
      }
    },
    [postType, photos, videos, voice],
  );

  const editPost = useCallback(
    async (postRequestData: CreateLifeMomentPostRequest) => {
      try {
        if (postType === PostType.SAY_TO_YOU) {
          await editMessageToYou(
            buildMessageToYouRequest(postRequestData),
            postId,
            photos,
            videos,
            voice,
          );
        } else {
          await editLifeMomentOrLifeTrackWithFiles(
            postType,
            postRequestData,
            postId,
            photos,
            videos,
            voice,
          );
        }
      } catch (error) {
        console.error('Error in file upload or post creation:', error);
        throw error;
      }
    },
    [postType, photos, videos, voice, postId],
  );
  const buildPostRequestData = useCallback(() => {
    if (!postData || !postType || !postStateManageData) return null;
    const _isCustomType = isCustomType(postStateManageData.subType, postType);
    let shared_to_group_member_id: number[] = [];
    switch (postType) {
      case PostType.LIFE_MOMENT:
      case PostType.LIFE_TRACK:
        shared_to_group_member_id =
          privacyOption === 'private' ? [] : selectedUsers.map(user => user.id);
        break;
      case PostType.SAY_TO_YOU:
        shared_to_group_member_id = selectedUsers.map(user => user.id);
        break;
    }
    return {
      title: postData.title ?? null,
      content: postData.content ?? '',
      start_date: postData.startDate,
      end_date: postData.endDate ?? null,
      motion_rate: postData.motionRate ?? null,
      weather: postData.weather ?? null,
      participants: postData.participants ?? null,
      restaurant_name: postData.restaurantName ?? null,
      food_name: postData.foodName ?? null,
      academic_work_interest: postData.academicWorkInterest ?? null,
      school_score: postData.schoolScore ?? null,
      age: postData.age ?? null,
      post_type_code: _isCustomType ? null : postStateManageData.subType,
      custom_post_type_id: _isCustomType
        ? Number(postStateManageData.subType)
        : null,
      location: postData.location ?? null,
      shared_to_group_member_id,
    };
  }, [postData, postType, selectedUsers, privacyOption, postStateManageData]);

  const logEvent = useCallback(
    (postRequestData: CreateLifeMomentPostRequest) => {
      const _isCustomType = isCustomType(
        postStateManageData?.subType,
        postType,
      );

      const loggedSubType = _isCustomType
        ? 'custom_post_type'
        : postStateManageData?.subType;

      if (postRequestData.shared_to_group_member_id?.length === 0) {
        log(PRIVACY_IDS.SUBMIT_PRIVACY);
      } else {
        log(
          PRIVACY_IDS.SUBMIT_SELECTED_USER +
            '_' +
            postRequestData.shared_to_group_member_id?.length,
        );
      }
      if (postStateManageData?.formStatus === FormStatus.EDITING) {
        log(PRIVACY_IDS.PUBLISH_EDIT + '_' + loggedSubType);
      } else {
        log(PRIVACY_IDS.PUBLISH_CREATE + '_' + loggedSubType);
      }
    },
    [postStateManageData?.subType, postType, postStateManageData?.formStatus],
  );

  // Handle finish action (save post)
  const handleFinish = async () => {
    if (!postData || !postType) return;
    setIsLoading(true);
    if (postType === PostType.SAY_TO_YOU) {
      if (selectedUsers.length === 0) {
        Alert.alert(translate('privacySettings.selectUser'));
        setIsLoading(false);
        return;
      }
      if (!whenCanReadThePostRef.current) {
        Alert.alert(
          translate('errors.required.title'),
          translate('errors.required.message'),
        );
        setIsLoading(false);
        return;
      }
    }

    try {
      const postRequestData = buildPostRequestData();
      if (!postRequestData) return;
      logEvent(postRequestData);
      if (postStateManageData?.formStatus === FormStatus.EDITING) {
        await editPost(postRequestData);
      } else {
        await createNewPost(postRequestData);
      }
      clearSelectedUsers();
      refetchPostRelatedQueries();
      if (draftPostId) {
        void deleteDraftPost(draftPostId);
      }
      setIsLoading(false);
      setTimeout(() => {
        router.dismissTo(
          postType === PostType.SAY_TO_YOU
            ? SCREENS.SAY_TO_YOU
            : SCREENS.LIFE_FLOW,
        );
        if (typeof postRequestData.motion_rate === 'number') {
          void trackMoodRate(postRequestData.motion_rate);
        }
      }, 10);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error('Error in saving post with privacy settings:', error);
      /* eslint-disable */
      const errorCode = error?.statusCode ?? '';
      /* eslint-enable */

      Alert.alert(
        translate('privacySettings.error'),
        translate('privacySettings.saveFailed') + errorCode,
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Navigate to user selector screen
  const openUserSelector = () => {
    router.navigate({
      pathname: SCREENS.USER_PERMISSION as string,
      params: {
        view: 'select',
        selectedUsers: selectedUsers.length
          ? JSON.stringify(selectedUsers)
          : undefined,
        postData: encodeURIComponent(JSON.stringify(postData)),
        postType: postType,
        draftPostId: draftPostId,
      },
    });
  };

  const getNavigationTitle = useMemo(() => {
    const isSayToYou = postType === PostType.SAY_TO_YOU;
    const isLifeTrack = postType === PostType.LIFE_TRACK;
    const isLifeMoment = postType === PostType.LIFE_MOMENT;

    const isEditing =
      postStateManageData?.formStatus === FormStatus.EDITING ||
      postStateManageData?.formStatus === FormStatus.DRAFT;
    const action = isEditing
      ? translate('post.createPost.edit')
      : isSayToYou
        ? translate('post.createPost.add')
        : translate('post.createPost.create');

    const subTypeFromEditPostData = (): string | null => {
      // if (!params.editPostData) return null;
      try {
        return postStateManageData?.subType ?? null;
      } catch {
        return null;
      }
    };

    const getLabel = (): string => {
      if (isSayToYou) {
        return (
          sayToYouTypeMapping[postStateManageData?.subType ?? '']?.label ??
          sayToYouTypeMapping[subTypeFromEditPostData() ?? '']?.label ??
          ''
        );
      }
      if (isLifeTrack) {
        return translate('post.createPost.lifeTrack');
      }
      if (isLifeMoment) {
        return translate('post.createPost.lifeMoment');
      }
      return '';
    };
    if (language === 'en') {
      switch (postType) {
        case PostType.LIFE_MOMENT:
          return `${action} ${getLabel()}`;
        case PostType.LIFE_TRACK:
          return `${action} ${getLabel()}`;
        case PostType.SAY_TO_YOU:
          return `${getLabel()}`;
      }
    }
    switch (postType) {
      case PostType.LIFE_MOMENT:
        return `${action}${getLabel()}`;
      case PostType.LIFE_TRACK:
        return `${action}${getLabel()}`;
      case PostType.SAY_TO_YOU:
        return `${getLabel()}`;
    }
  }, [
    postType,
    postStateManageData?.formStatus,
    postStateManageData?.subType,
    language,
  ]);

  const autoSaveDraft = useCallback(() => {
    if (postData != null && postStateManageData != null) {
      void saveDraftPost(
        postType,
        postData,
        postStateManageData.subType ? postStateManageData.subType : undefined,
        draftPostId ? Number(draftPostId) : undefined,
        selectedUsers,
      );
    }
    clearSelectedUsers();
  }, [
    postType,
    postData,
    draftPostId,
    selectedUsers,
    clearSelectedUsers,
    postStateManageData,
  ]);

  useEffect(() => {
    registerBeforeLogout(autoSaveDraft);
    return () => {
      unregisterBeforeLogout(autoSaveDraft);
    };
  }, [autoSaveDraft]);

  return {
    // State
    privacyOption,
    isLoading,
    selectedUsers,
    postType,
    // Actions
    setPrivacyOption,
    handleFinish,
    openUserSelector,
    getNavigationTitle,
    onPressReadDate,
    whenCanReadThePost,
  };
};
