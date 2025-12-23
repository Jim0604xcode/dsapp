import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { Alert, AppState, BackHandler } from 'react-native';
import { useForm } from 'react-hook-form';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useMessage } from '@/constants/messageContext';
import { getPostTypeLabel } from '@/utils/postUtil';

import {
  FormValues,
  PostType,
  FormStatus,
  ComponentType,
  FormModel,
} from './type';
import {
  convertUrlsToMediaFiles,
  getFormModelByPostTypeAndSubType,
  filterFormValuesByFormModel,
} from './formModels';

import { ErrorInput, useApiErrorHandler } from '@/hooks/useErrorAlert';
import { isNil } from 'lodash';
import { LifeMomentItem, LifeTrajectoryItem, MessageToYouItem } from '@/api';
import { router } from 'expo-router';
import { getLifeTrackDetailByTypeId } from '@/utils/postUtil';
import { getMomentPostTypeDetailByTypeId } from '@/utils/postUtil';
import { sayToYouTypeMapping } from '../saytoyou/types';
import { translate } from '@/lib';

interface CreatePostRouteParams {
  postType: PostType; // Post type (from PostType enum)
  subType?: string; // Optional subtype
  postId?: string | number; // Post ID when editing
  editPostData?: string; // Post data as JSON string when editing
  formStatus?: FormStatus;
  draftPostId?: number | null;
}

import {
  deleteDraftPost,
  getDraftPostsByPostType,
  saveDraftPost,
} from './draftService';
import { useAuth } from '@/hooks/useAuth';
import SCREENS from '@/constants/screens';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import {
  registerBeforeLogout,
  unregisterBeforeLogout,
} from '@/lib/logoutEvents';
import { PermissionsUser } from '@/api/posts/types';
import { Actions, useStoreActions, useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';

export const useCreatePostViewModel = () => {
  const navigation = useNavigation();
  // Then modify the route type declaration
  const route =
    useRoute<RouteProp<Record<string, CreatePostRouteParams>, string>>();
  const handleError = useApiErrorHandler();

  // States
  const [subType, setSubType] = useState<string | undefined>(
    route.params?.subType,
  );
  const [formStatus, setFormStatus] = useState<FormStatus>(
    route.params?.formStatus ?? FormStatus.CREATING,
  );
  const [sharedToListJsonString, setSharedToListJsonString] =
    useState<string>('[]');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [draftPostId, setDraftPostId] = useState<number | null>(
    route.params?.draftPostId ?? null,
  );

  const backgroundSaveDraft = useRef(false);
  const { userInfo } = useAuth();
  // const language = getStorageLanguage();
  const { language } = useLanguage();
  const { showMessage } = useMessage();
  const [formModel, setFormModel] = useState<FormModel>(
    subType
      ? getFormModelByPostTypeAndSubType(route.params?.postType, subType)
      : getFormModelByPostTypeAndSubType(route.params?.postType),
  );

  const { clearSelectedUsers } = useStoreActions(
    (actions: Actions<StoreModel>) => ({
      clearSelectedUsers: actions.permission.clearSelectedUsers,
    }),
  );

  // read selected users from global store
  const selectedUsersFromStore = useStoreState(
    (state: StoreModel) => state.permission.selectedUsers,
  );

  const postStateManageData = useStoreState(
    (state: StoreModel) => state.postStateManage.postStateManageData,
  );
  const { setPostStateManage, clearPostStateManage } = useStoreActions(
    (actions: Actions<StoreModel>) => ({
      setPostStateManage: actions.postStateManage.setPostStateManage,
      clearPostStateManage: actions.postStateManage.clearPostStateManage,
    }),
  );

  useEffect(() => {
    const rawModel = subType
      ? getFormModelByPostTypeAndSubType(route.params?.postType, subType)
      : getFormModelByPostTypeAndSubType(route.params?.postType);

    // 解析所有 sectionTitle 函數
    const resolvedModel: FormModel = {
      ...rawModel,
      sections: rawModel.sections.map(section => ({
        ...section,
        sectionTitle:
          typeof section.sectionTitle === 'function'
            ? section.sectionTitle()
            : section.sectionTitle,
      })),
    };

    setFormModel(resolvedModel);
  }, [language, subType, route.params?.postType]);

  // keep sharedToListJsonString in sync with global selected users
  useEffect(() => {
    if (selectedUsersFromStore && selectedUsersFromStore.length > 0) {
      try {
        setSharedToListJsonString(JSON.stringify(selectedUsersFromStore));
      } catch {
        // ignore
      }
    }
    if (selectedUsersFromStore && selectedUsersFromStore.length === 0) {
      setSharedToListJsonString('[]');
    }
  }, [selectedUsersFromStore]);
  // Get form model
  // const formModel = subType
  //   ? getFormModelByPostTypeAndSubType(route.params?.postType, subType)
  //   : getFormModelByPostTypeAndSubType(route.params?.postType);

  useEffect(() => {
    // sync draftPostId from global store
    if (postStateManageData?.draftPostId) {
      setDraftPostId(postStateManageData.draftPostId);
    }
  }, [postStateManageData?.draftPostId]);

  type PostData =
    | (LifeMomentItem & Partial<LifeTrajectoryItem>)
    | (LifeTrajectoryItem & Partial<LifeMomentItem>)
    | (MessageToYouItem & Partial<MessageToYouItem>);

  // Form handling
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
    getValues,
    register,
    trigger,
  } = useForm<FormValues>({
    mode: 'onChange',
    defaultValues: {
      postType: route.params?.postType,
      subType,
    },
  });
  watch();

  const _saveDraftPost = useCallback(async (): Promise<boolean> => {
    if (
      formStatus === FormStatus.CREATING ||
      formStatus === FormStatus.DRAFT ||
      formStatus === FormStatus.EDITING
    ) {
      const currentValues = getValues();
      if (currentValues.postType && Object.keys(currentValues).length > 1) {
        try {
          //1. check draft limit
          const drafts = await getDraftPostsByPostType([
            currentValues.postType,
          ]);
          if (drafts.length >= 10 && !draftPostId) {
            const postTypeLabel = getPostTypeLabel(currentValues.postType);
            Alert.alert(
              translate('post.myDraftList.draftLimitTitle'),
              translate('post.myDraftList.draftLimit', {
                type: postTypeLabel,
              }),
            );
            return false;
          }
          //2. save draft
          const newDraftId = await saveDraftPost(
            currentValues.postType,
            currentValues,
            currentValues.subType,
            draftPostId,
            ((): PermissionsUser[] => {
              try {
                return JSON.parse(
                  sharedToListJsonString || '[]',
                ) as PermissionsUser[];
              } catch {
                return [] as PermissionsUser[];
              }
            })(),
          );
          if (newDraftId && newDraftId !== draftPostId) {
            setDraftPostId(newDraftId);
          }
          return true;
        } catch (error) {
          console.error('Failed to save draft on background:', error);
          return false;
        } finally {
          clearSelectedUsers();
        }
      }
    }
    // Ensure a boolean is always returned when no draft was saved
    return false;
  }, [
    getValues,
    draftPostId,
    formStatus,
    sharedToListJsonString,
    clearSelectedUsers,
  ]);

  // Load data
  const loadData = useCallback(() => {
    if (isInitialized) return;
    setIsLoading(true);
    try {
      // passing shared_to_list
      try {
        if (route.params?.editPostData) {
          const parsedData = JSON.parse(route.params.editPostData) as PostData;
          setSharedToListJsonString(
            JSON.stringify(parsedData?.shared_to_list ?? []),
          );
        }
      } catch (error) {
        console.error('Error parsing editPostData:', error);
      }
      if (
        (route.params?.postId &&
          route.params?.editPostData &&
          formStatus == FormStatus.EDITING) ||
        (route.params?.editPostData && formStatus == FormStatus.DRAFT)
      ) {
        try {
          type PostData =
            | (LifeMomentItem & Partial<LifeTrajectoryItem>)
            | (LifeTrajectoryItem & Partial<LifeMomentItem>);

          const postData = JSON.parse(route.params.editPostData) as PostData;
          // Set subType from the post data
          const newSubType =
            postData.post_type_code ||
            (postData.custom_post_type_id
              ? String(postData.custom_post_type_id)
              : undefined);

          if (newSubType) {
            setSubType(newSubType);
          }
          const age = postData?.age ? postData?.age.toString() : undefined;

          const photos = convertUrlsToMediaFiles(postData.images_url, 'image');
          const videos = convertUrlsToMediaFiles(postData.videos_url, 'video');
          const voice = convertUrlsToMediaFiles(postData.voices_url, 'audio');
          // Convert API data format to form values format
          if (route.params?.postType === PostType.SAY_TO_YOU) {
            reset({
              postType: route.params?.postType,
              subType: newSubType,
              title: postData.title || '',
              content: postData.content || '',
              photos,
              videos,
              voice: voice[0],
            });
          } else {
            reset({
              postType: route.params?.postType,
              subType: newSubType,
              title: postData.title || '',
              content: postData.content || '',
              startDate: postData.start_date || new Date().toISOString(),
              endDate: postData.end_date || undefined,
              motionRate: postData.motion_rate,
              //TODO: need check weather option. wrong type
              // eslint-disable-next-line
              weather: postData?.weather || null,
              participants: postData?.participants || null,
              restaurantName: postData?.restaurant_name || undefined,
              foodName: postData?.food_name || undefined,
              academicWorkInterest:
                postData?.academic_work_interest || undefined,
              schoolScore: postData?.school_score || undefined,
              age,
              location: postData?.location || undefined,
              photos,
              videos,
              voice: voice[0],
            });
          }

          setFormStatus(formStatus);
        } catch (error) {
          console.error('Error parsing post data:', error);
          Alert.alert(
            translate('post.createPost.from.error'),
            translate('post.createPost.from.unKnowErrorMsg'),
          );
          navigation.goBack();
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
      setIsInitialized(true);
    }
  }, [route.params, reset, navigation, isInitialized, formStatus]);

  const onBackPress = useCallback(() => {
    // if(formStatus === FormStatus.EDITING) {
    //   router.back();
    //   return;
    // }
    Alert.alert(
      translate('post.myDraftList.header'),
      translate('post.myDraftList.saveDraft'),
      [
        {
          text: translate('common.button.cancel'),
          style: 'cancel',
          onPress: () => {
            if (
              formStatus !== FormStatus.DRAFT &&
              backgroundSaveDraft.current
            ) {
              // void deleteDraftPost(String(draftPostId));
              backgroundSaveDraft.current = false;
            } else if (
              formStatus === FormStatus.DRAFT &&
              backgroundSaveDraft.current
            ) {
              setIsInitialized(false);
              loadData();
              void _saveDraftPost();
              setIsInitialized(true);
            }
            clearPostStateManage();
            clearSelectedUsers();
            router.back();
          },
        },
        {
          text: translate('common.button.confirm'),
          onPress: () => {
            void _saveDraftPost();
            clearPostStateManage();
            clearSelectedUsers();
            if (route.params?.postType === PostType.SAY_TO_YOU) {
              router.dismissTo(SCREENS.SAY_TO_YOU);
            } else {
              router.back();
            }
          },
        },
      ],
    );
  }, [
    _saveDraftPost,
    route.params?.postType,
    formStatus,
    // draftPostId,
    loadData,
    clearPostStateManage,
    clearSelectedUsers,
  ]);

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
  const lastAppState = useRef(AppState.currentState);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      // auto save draft it AppState change to background
      if (
        lastAppState.current.match(/inactive|active/) &&
        nextAppState === 'background'
      ) {
        void _saveDraftPost();
        backgroundSaveDraft.current = true;
      }
      lastAppState.current = nextAppState;
    });
    return () => {
      subscription.remove();
    };
  }, [_saveDraftPost]);

  // Handle subType selection
  const handleSubTypeSelect = useCallback(
    (selectedSubType: string) => {
      setSubType(selectedSubType);
      setValue('subType', selectedSubType);
    },
    [setValue],
  );

  const AgeAutoFill = useCallback(() => {
    const birthDate = new Date(userInfo?.birthdate || '-');
    const startDateValue = watch('startDate');

    if (formStatus === FormStatus.CREATING) {
      switch (route.params?.postType) {
        case PostType.LIFE_TRACK:
        case PostType.LIFE_MOMENT:
          if (startDateValue) {
            const startDate = new Date(startDateValue);
            // Calculate the age
            let age = startDate.getFullYear() - birthDate.getFullYear();

            // Consider the month and date
            if (
              startDate.getMonth() < birthDate.getMonth() ||
              (startDate.getMonth() === birthDate.getMonth() &&
                startDate.getDate() < birthDate.getDate())
            ) {
              age--;
            }

            if (!isNaN(age) && age >= 0) {
              setValue('age', age.toString());
            }
          }
          break;
        default:
          break;
      }
    }
  }, [
    userInfo?.birthdate,
    setValue,
    route.params?.postType,
    watch,
    formStatus,
  ]);

  // Auto save draft on before logout
  const beforeLogoutHandler = useCallback(() => {
    // keep handler synchronous for the registrar API; run async work and ignore the promise
    void _saveDraftPost();
  }, [_saveDraftPost]);

  useEffect(() => {
    registerBeforeLogout(beforeLogoutHandler);
    return () => {
      unregisterBeforeLogout(beforeLogoutHandler);
    };
  }, [beforeLogoutHandler]);

  // Submit form
  const onSubmit = useCallback(
    (data: FormValues) => {
      try {
        const isLifeTrack = route.params?.postType === PostType.LIFE_TRACK;
        const isLifeMoment = route.params?.postType === PostType.LIFE_MOMENT;

        if (isLifeTrack || isLifeMoment) {
          if (
            isNil(data.startDate) ||
            isNil(data.content) ||
            isNil(data.motionRate)
          ) {
            Alert.alert(
              translate('post.createPost.from.error'),
              translate('post.createPost.from.allRequiredFields'),
            );
            setIsLoading(false);
            return;
          }
        }
        if (formStatus !== FormStatus.DRAFT && backgroundSaveDraft) {
          void deleteDraftPost(String(draftPostId));
          backgroundSaveDraft.current = false;
        }

        // base on subtype filter related form field to postDat
        const postData = (() => {
          if (isLifeMoment || isLifeTrack) {
            return filterFormValuesByFormModel(
              data,
              isLifeMoment ? PostType.LIFE_MOMENT : PostType.LIFE_TRACK,
              data.subType,
            );
          }
          return data;
        })();

        // Save post data to EditPostProvider before navigation
        setPostStateManage({
          postType: route.params?.postType,
          formStatus: formStatus,
          formValues: postData,
          postId: route.params?.postId,
          subType: data.subType,
          draftPostId: draftPostId,
          sharedToList: sharedToListJsonString, // pass shared_to_list
        });

        // Navigate to privacy settings passing both the form data and media files
        router.push({
          pathname: '/(post)/privacySettings',
        });
        return;
      } catch (error: unknown) {
        setIsLoading(false);
        console.error('Error submitting form:', error);
        handleError(error as ErrorInput);
        Alert.alert(
          translate('post.createPost.from.error'),
          translate('post.createPost.from.submitFailed'),
        );
      }
    },
    [
      formStatus,
      route.params?.postType,
      handleError,
      route.params?.postId,
      draftPostId,
      sharedToListJsonString,
      setPostStateManage,
    ],
  );

  const getNavigationTitle = useMemo(() => {
    const isSayToYou = route.params?.postType === PostType.SAY_TO_YOU;
    const isLifeTrack = route.params?.postType === PostType.LIFE_TRACK;
    const isLifeMoment = route.params?.postType === PostType.LIFE_MOMENT;

    const isEditing =
      formStatus === FormStatus.EDITING || formStatus === FormStatus.DRAFT;
    const action = isEditing
      ? translate('post.createPost.edit')
      : isSayToYou
        ? translate('post.createPost.add')
        : translate('post.createPost.create');

    const subTypeFromEditPostData = (): string | null => {
      if (!route.params?.editPostData) return null;
      try {
        const postData = JSON.parse(route.params.editPostData) as PostData;
        return postData.post_type_code;
      } catch {
        return null;
      }
    };

    const getLabel = (): string => {
      if (isSayToYou) {
        return (
          sayToYouTypeMapping[subType ?? '']?.label ??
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
      switch (route.params?.postType) {
        case PostType.LIFE_MOMENT:
          return `${action} ${getLabel()}`;
        case PostType.LIFE_TRACK:
          return `${action} ${getLabel()}`;
        case PostType.SAY_TO_YOU:
          return `${getLabel()}`;
      }
    }

    switch (route.params?.postType) {
      case PostType.LIFE_MOMENT:
        return `${action}${getLabel()}`;
      case PostType.LIFE_TRACK:
        return `${action}${getLabel()}`;
      case PostType.SAY_TO_YOU:
        return `${getLabel()}`;
    }
  }, [
    subType,
    route.params?.postType,
    formStatus,
    route.params?.editPostData,
    language,
  ]);

  // Get header info
  const getHeaderInfo = useCallback(() => {
    if (route.params?.postType === PostType.LIFE_MOMENT) {
      const PostDetailItem = getMomentPostTypeDetailByTypeId(
        subType ?? '',
        language,
      );
      // console.log('language', language, {
      //   title: PostDetailItem?.label,
      //   description: PostDetailItem?.description,
      // });
      return {
        title: PostDetailItem?.label,
        description: PostDetailItem?.description,
      };
    } else if (route.params?.postType === PostType.LIFE_TRACK) {
      const PostDetailItem = getLifeTrackDetailByTypeId(
        subType ?? '',
        language,
      );
      // console.log('language', language, {
      //   title: PostDetailItem?.label,
      //   description: PostDetailItem?.description,
      // });
      return {
        title: PostDetailItem?.label,
        description: PostDetailItem?.description,
      };
    }
  }, [subType, route.params?.postType, language]);

  // Initial load
  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    formModel.sections.forEach(section => {
      section.components.forEach(component => {
        if (
          component === ComponentType.AGE_INPUT ||
          component === ComponentType.AGE_INPUT_REQUIRED
        ) {
          AgeAutoFill();
        }
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watch('startDate'), AgeAutoFill, route.params?.postType, language]);

  const onSave = useCallback(() => {
    // setIsAlerted(false);
    _saveDraftPost()
      .then(saveResult => {
        if (saveResult) {
          showMessage('success', translate('post.createPost.saveDraftSuccess'));
        }
      })
      .catch(error => {
        console.error('Error saving draft:', error);
        showMessage('error', translate('post.createPost.saveDraftFail'));
      });
  }, [_saveDraftPost, showMessage]);

  return {
    // States
    postType: route.params?.postType,
    isLoading,
    subType,
    formModel,

    // Form
    control,
    errors,
    watch,
    setValue,
    getValues,
    register,
    handleSubmit,
    trigger,

    // Actions
    handleSubTypeSelect,
    onBackPress,
    onSubmit,
    onSave,

    // Navigation
    navigation,

    // Header
    getHeaderInfo,
    getNavigationTitle,
    formStatus,
  };
};
