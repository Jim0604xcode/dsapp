import { LifeMomentItem, LifeTrajectoryItem, MessageToYouItem } from '@/api';
import { Images, SvgImages } from '@/assets/images';
import { useCallback, useMemo } from 'react';

import { colors, useModal } from '@/components/ui';
import { SelectOptionListBottomSheetOption } from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import moment from 'moment';
import { Alert } from 'react-native';
import {
  useDeletePost,
  useInvalidateAllRelatedPostQueries,
} from '@/api/posts/lifeFlowService';
import { MoreOptionsMode, PostMode } from '../lifeflow/types';
import { useRouter, usePathname } from 'expo-router';
import {
  getLifeTrackDetailByTypeId,
  getMomentPostTypeDetailByTypeId,
  getMoodIcon,
} from '@/utils/postUtil';
import { useAuth } from '@/hooks/useAuth';
import { FormStatus, PostType, SayToYouSubType } from '../createpost/type';
import { deleteDraftPost } from '../createpost/draftService';
import { getSayToYouTypeMapping } from '../saytoyou/types';
import { translate } from '@/lib';
import { log } from '@/analysis/analytics';
import { MAIN_IDS } from '@/constants/buttonId/main';
import { MY_LIFE_CHART_IDS } from '@/constants/buttonId/myLifeChart';
import { MY_LIFE_MOMENTS_IDS } from '@/constants/buttonId/myLifeMoments';
import { DRAFTS_IDS } from '@/constants/buttonId/drafts';
import { SAY_TO_YOU_IDS } from '@/constants/buttonId/lifePlanning/sayToYou';
import { useLanguage } from '@/lib/i18n/LanguageContext';

function InfoIcon() {
  return SvgImages.InfoIcon({
    fill: colors.grey[500],
    width: 20,
    height: 20,
  });
}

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

// Renamed to better reflect its purpose
export const usePostCardModel = (
  post: LifeMomentItem | LifeTrajectoryItem | MessageToYouItem,
  postType: PostType,
  postMode: PostMode,
  optionMode?: MoreOptionsMode,
  fromHomePage?: boolean,
  onDeleteSuccess?: (postId: number) => void, // 新增
) => {
  const router = useRouter();
  const postOptionsBottomSheetRef = useModal();
  const postInfoBottomSheetRef = useModal();
  const { language } = useLanguage();
  const deletePostMutation = useDeletePost();
  const { refetchPostRelatedQueries } = useInvalidateAllRelatedPostQueries();

  const pathname = usePathname();
  // Function to handle post deletion
  const handleDeletePost = useCallback(
    (post: LifeMomentItem | LifeTrajectoryItem | MessageToYouItem) => {
      const postId = post.id;
      Alert.alert(
        translate('post.postCard.confirmDeleteTitle'),
        translate('post.postCard.confirmDeleteMsg'),
        [
          {
            text: translate('post.postCard.cancel'),
            style: 'cancel',
          },
          {
            text: translate('post.postCard.delete'),
            style: 'destructive',
            onPress: () => {
              if (postMode === PostMode.DRAFT) {
                void deleteDraftPost(post.id.toString());
              } else {
                deletePostMutation.mutate(
                  { postType, postId },
                  {
                    onSuccess: () => {
                      refetchPostRelatedQueries();
                      // Show success message
                      Alert.alert(
                        translate('post.postCard.deleteSuccessTitle'),
                        translate('post.postCard.deleteSuccessMsg'),
                      );
                      if (onDeleteSuccess) onDeleteSuccess(postId);
                    },
                    onError: error => {
                      // Show error message
                      Alert.alert(
                        translate('post.postCard.deleteErrorTitle'),
                        translate('post.postCard.deleteErrorMsg'),
                      );
                      console.error('Delete post error:', error);
                    },
                  },
                );
              }
            },
          },
        ],
        { cancelable: true },
      );
    },
    [
      deletePostMutation,
      postType,
      postMode,
      onDeleteSuccess,
      refetchPostRelatedQueries,
    ],
  );

  // Method to open post options bottom sheet
  const openPostOptionsBottomSheet = useCallback(() => {
    postOptionsBottomSheetRef.present();
  }, [postOptionsBottomSheetRef]);

  // Method to open post info bottom sheet
  const openPostInfoBottomSheet = useCallback(() => {
    postInfoBottomSheetRef.present();
  }, [postInfoBottomSheetRef]);

  // Get post options for bottom sheet
  const getPostOptions =
    useCallback((): SelectOptionListBottomSheetOption[] => {
      if (optionMode === MoreOptionsMode.VIEW_ONLY) {
        return [
          {
            id: 'info',
            label: translate('post.postCard.info'),
            leftIcon: InfoIcon,
            onPress: () => {
              // log post info btn within more options in Main screen
              const mainLogMap = {
                [PostType.LIFE_MOMENT]: MAIN_IDS.LIFE_MOMENT_OPTIONS.CHECK_INFO,
                [PostType.SAY_TO_YOU]: MAIN_IDS.SAY_TO_YOU_OPTIONS.CHECK_INFO,
                [PostType.LIFE_TRACK]: 'unexpected post type',
              };
              if (pathname === '/home') {
                log(mainLogMap[postType]);
              } else if (pathname === '/mylifechart') {
                log(MY_LIFE_CHART_IDS.OPTIONS.CHECK_INFO);
              }
              postOptionsBottomSheetRef.dismiss();
              postInfoBottomSheetRef.present();
            },
          },
        ];
      } else if (optionMode === MoreOptionsMode.EDIT) {
        const lifeFlowLogMap = {
          info: {
            [PostType.LIFE_MOMENT]:
              MY_LIFE_MOMENTS_IDS.LIFE_MOMENT_OPTIONS.CHECK_INFO,
            [PostType.SAY_TO_YOU]: SAY_TO_YOU_IDS.OPTIONS.CHECK_INFO,
            [PostType.LIFE_TRACK]:
              MY_LIFE_MOMENTS_IDS.LIFE_TRACK_OPTIONS.CHECK_INFO,
          },
          edit: {
            [PostType.LIFE_MOMENT]:
              MY_LIFE_MOMENTS_IDS.LIFE_MOMENT_OPTIONS.EDIT,
            [PostType.SAY_TO_YOU]: SAY_TO_YOU_IDS.OPTIONS.EDIT,
            [PostType.LIFE_TRACK]: MY_LIFE_MOMENTS_IDS.LIFE_TRACK_OPTIONS.EDIT,
          },
          delete: {
            [PostType.LIFE_MOMENT]:
              MY_LIFE_MOMENTS_IDS.LIFE_MOMENT_OPTIONS.DELETE,
            [PostType.SAY_TO_YOU]: SAY_TO_YOU_IDS.OPTIONS.DELETE,
            [PostType.LIFE_TRACK]:
              MY_LIFE_MOMENTS_IDS.LIFE_TRACK_OPTIONS.DELETE,
          },
        };
        return [
          {
            id: 'info',
            label: translate('post.postCard.info'),
            leftIcon: InfoIcon,
            onPress: () => {
              log(lifeFlowLogMap['info'][postType]);
              postOptionsBottomSheetRef.dismiss();
              postInfoBottomSheetRef.present();
            },
          },
          {
            id: 'edit',
            label: translate('post.postCard.edit'),
            leftIcon: EditIcon,
            onPress: () => {
              log(lifeFlowLogMap['edit'][postType]);
              postOptionsBottomSheetRef.dismiss();
              // Navigate to edit post
              router.push({
                pathname: '/(post)/createPost',
                params: {
                  postType: postType,
                  postId: post.id,
                  editPostData: JSON.stringify(post),
                  formStatus: FormStatus.EDITING,
                },
              });
            },
          },
          {
            id: 'delete',
            label: translate('post.postCard.delete'),
            leftIcon: DeleteIcon,
            textColor: colors.error,
            onPress: () => {
              log(lifeFlowLogMap['delete'][postType]);
              postOptionsBottomSheetRef.dismiss();
              handleDeletePost(post);
            },
          },
        ];
      } else if (optionMode === MoreOptionsMode.DRAFT) {
        return [
          {
            id: 'edit',
            label: translate('post.postCard.edit'),
            leftIcon: EditIcon,
            onPress: () => {
              log(DRAFTS_IDS.DRAFT_OPTIONS.EDIT);
              postOptionsBottomSheetRef.dismiss();
              // Navigate to edit post
              router.push({
                pathname: '/(post)/createPost',
                params: {
                  postType: postType,
                  editPostData: JSON.stringify(post),
                  formStatus: FormStatus.DRAFT,
                  draftPostId: post.id,
                },
              });
            },
          },
          {
            id: 'delete',
            label: translate('post.postCard.delete'),
            leftIcon: DeleteIcon,
            textColor: colors.error,
            onPress: () => {
              log(DRAFTS_IDS.DRAFT_OPTIONS.DELETE);
              postOptionsBottomSheetRef.dismiss();
              handleDeletePost(post);
            },
          },
        ];
      }
      return [];
    }, [
      post,
      postOptionsBottomSheetRef,
      postInfoBottomSheetRef,
      handleDeletePost,
      router,
      optionMode,
      postType,
      pathname,
    ]);

  // Calculate the mood icon based on motion rate
  const moodIcon = useMemo(() => {
    return getMoodIcon(post.motion_rate);
  }, [post.motion_rate]);

  const postTypeIcon = useMemo(() => {
    if (post.shared_to_list && post.shared_to_list.length > 0) {
      return SvgImages.Shared;
    } else {
      return SvgImages.Private;
    }
  }, [post.shared_to_list]);

  const { userInfo: authUserInfo } = useAuth();
  const userInfo = useMemo(() => {
    if (post.postOwner === 'DELETED_ACCOUNT_USER') {
      return {
        profileImage: Images.DefaultAvatar,
        username: translate('errors.deleted_account'),
      };
    }
    if (post.postOwner === 'REQUESTER') {
      return {
        profileImage: authUserInfo?.picture ?? Images.DefaultAvatar,
        username:
          (authUserInfo?.familyName ?? '') +
            ' ' +
            (authUserInfo?.givenName ?? '') || '',
      };
    }
    return {
      profileImage:
        post.postOwner.standardAttributes.picture ?? Images.DefaultAvatar,
      username: post.postOwner.formattedName,
    };
  }, [authUserInfo, post.postOwner]);

  const getPostTypeCode = useCallback((): string => {
    switch (postType) {
      case PostType.LIFE_MOMENT: {
        let lifeMomentLabel = getMomentPostTypeDetailByTypeId(
          post.post_type_code,
          language,
        );
        /* tslint:disable-next-line */
        if (!lifeMomentLabel && 'custom_post_type_id' in post) {
          lifeMomentLabel = getMomentPostTypeDetailByTypeId(
            post.custom_post_type_id?.toString() ?? '',
            language,
          );
        }
        return lifeMomentLabel?.label ?? '';
      }
      case PostType.LIFE_TRACK: {
        let lifeTrackLabel = getLifeTrackDetailByTypeId(
          post.post_type_code,
          language,
        );
        /* tslint:disable-next-line */
        if (!lifeTrackLabel && 'custom_post_type_id' in post) {
          lifeTrackLabel = getLifeTrackDetailByTypeId(
            post.custom_post_type_id?.toString() ?? '',
            language,
          );
        }
        return lifeTrackLabel?.label ?? '';
      }
      case PostType.SAY_TO_YOU: {
        const { label_key } = getSayToYouTypeMapping(
          post.post_type_code as SayToYouSubType,
        );
        return translate(label_key);
      }
      default:
        return '';
    }
  }, [postType, post, language]);

  const postInfo = useMemo(
    () => ({
      startAt: post.start_date
        ? moment(post.start_date).format('DD/MM/YYYY')
        : '',
      updated_at: post.updated_at
        ? moment(post.updated_at).format('DD/MM/YYYY')
        : '',
      post_type_code: getPostTypeCode(),
      moodIcon,
      motionRate: post.motion_rate,
      postTypeIcon,
      content: post.content,
      postTypeCode: post.post_type_code,
    }),
    [
      getPostTypeCode,
      moodIcon,
      post.motion_rate,
      postTypeIcon,
      post.content,
      post.post_type_code,
      post.start_date,
      post.updated_at,
    ],
  );

  return {
    moodIcon,
    postTypeIcon,
    getPostOptions,
    openPostOptionsBottomSheet,
    openPostInfoBottomSheet,
    postOptionsBottomSheetRef,
    postInfoBottomSheetRef,
    userInfo,
    postInfo,
    handleDeletePost,
    isDeleting: deletePostMutation.isPending,
  };
};
