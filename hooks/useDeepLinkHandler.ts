/* eslint-disable */
import { useState, useCallback, useEffect } from 'react';
import { Alert } from 'react-native';
import * as Linking from 'expo-linking';
import { Actions, useStoreActions, useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import {
  getUserInheritorDataByJwt,
  submitInheritorResponse,
} from '@/api/shareLove/userInheritor/userInheritorServices';
import { translate } from '@/lib';
import { useLoading } from '@/constants/loadingContext';
import { PostType } from '@/viewModels/createpost/type';
import { navigateToReplyPost } from '@/utils/navigation';
import { getPostForNavigation } from '@/api/replies/createReplyServices';
import { useMessage } from '@/constants/messageContext';
import store from '@/store';

enum DeepLinkType {
  INHERITOR_ACCEPT = 'INHERITOR_ACCEPT',
  OPEN_POST = 'OPEN_POST',
  UNKNOWN = 'UNKNOWN',
}

export interface DeepLinkHandler {
  loading: boolean;
  handleDeepLink: (deepLinkValue: string) => Promise<boolean>;
}

export const useDeepLinkHandler = (): DeepLinkHandler => {
  const [loading, setLoading] = useState(false);
  const { setLoading: displayLoading } = useLoading();
  const { setPendingDeeplinkPath } = useStoreActions(
    (actions: Actions<StoreModel>) => ({
      putDeeplinkAsUIState: actions.deeplinkValue.putDeeplinkAsUIState,
      setPendingDeeplinkPath: actions.deeplinkValue.setPendingDeeplinkPath,
    }),
  );
  const token = useStoreState((state: StoreModel) => state.auth.token);
  const isLoggedIn = token ? true : false;

  const { showMessage } = useMessage();

  // Convert server post_source to PostType
  const convertPostSource = (postSource: string): PostType | null => {
    switch (postSource.toLowerCase()) {
      case 'life_moment':
        return PostType.LIFE_MOMENT;
      case 'life_trajectory':
        return PostType.LIFE_TRACK;
      case 'message_to_you':
        return PostType.SAY_TO_YOU;
      default:
        console.warn('Unknown post source:', postSource);
        return null;
    }
  };

  /**
   * 识别深链接类型
   * @param link 深链接URL
   * @returns 深链接类型和提取的JWT令牌
   */
  const identifyDeepLinkType = (
    link: string,
  ): {
    type: DeepLinkType;
    id: string;
    queryParams: Linking.QueryParams | null;
  } => {
    if (!link) return { type: DeepLinkType.UNKNOWN, id: '', queryParams: null };

    let id = '';
    let type = DeepLinkType.UNKNOWN;

    try {
      const { queryParams } = Linking.parse(link);

      if (link.includes('deepsoulai.onelink.me')) {
        const pid = queryParams?.pid?.toString();
        const media_source = queryParams?.media_source?.toString();

        // 从af_dp参数提取deep_link_value和action
        if (queryParams?.af_dp) {
          const innerLink = decodeURIComponent(queryParams.af_dp.toString());
          const innerParams = Linking.parse(innerLink).queryParams;
          id = innerParams?.deep_link_value?.toString() || '';

          const action =
            innerParams?.action?.toString() ||
            queryParams?.action?.toString() ||
            '';

          // 根据pid或action确定类型
          if (
            pid === 'inheritor_accept' ||
            action === 'inheritor_accept' ||
            media_source === 'inheritor_accept'
          ) {
            type = DeepLinkType.INHERITOR_ACCEPT;
          }
        }
      } else {
        id = queryParams?.deep_link_value?.toString() || '';
        const action = queryParams?.action?.toString() || '';
        if (action === 'inheritor_accept') {
          type = DeepLinkType.INHERITOR_ACCEPT;
        } else if (action === 'open_post') {
          type = DeepLinkType.OPEN_POST;
        }
      }

      return { type, id, queryParams };
    } catch (error) {
      console.error('Identify deep link error:', error);
      return { type: DeepLinkType.UNKNOWN, id: '', queryParams: null };
    }
  };

  /**
   * handle inheritor invitation
   */
  const handleInheritorInvitation = async (deeplinkValue: string) => {
    try {
      // get user data
      const userData = await getUserInheritorDataByJwt(deeplinkValue);
      if (!userData || userData.length === 0) {
        Alert.alert(
          translate('inheritorWaitingForm.error.title'),
          translate('inheritorWaitingForm.error.message'),
          [{ text: translate('common.button.confirm'), style: 'cancel' }],
        );
        return;
      } else if (userData[0].inviate_status === 'EXPIRE') {
        Alert.alert(translate('inheritorWaitingForm.expiredMessage'));
      }

      const user = userData[0];
      const fullName = `${user.family_name || ''}${user.given_name || ''}`;

      // show alert with user name
      Alert.alert(
        translate('inheritorWaitingForm.invitationAlert'),
        translate('inheritorWaitingForm.invitationAlert2', { fullName }),
        [
          {
            text: translate('inheritorWaitingForm.REJECT'),
            style: 'cancel',
            onPress: async () => {
              try {
                displayLoading(true);
                await submitInheritorResponse(deeplinkValue, 'REJECT');
                // Alert.alert(
                //   translate('inheritorWaitingForm.rejectTitle', { fullName }),
                //   translate('inheritorWaitingForm.rejectSuccess', { fullName }),
                // );
                showMessage(
                  'extra_success',
                  translate('inheritorWaitingForm.rejectSuccess', { fullName }),
                  translate('inheritorWaitingForm.rejectTitle', { fullName }),
                );
                displayLoading(false);
              } catch (error) {
                console.error('Reject invitation error:', error);
                Alert.alert(
                  translate('errors.title'),
                  translate('inheritorWaitingForm.actionFailed'),
                );
                displayLoading(false);
              }
            },
          },
          {
            text: translate('inheritorWaitingForm.ACCEPT'),
            onPress: async () => {
              try {
                await submitInheritorResponse(deeplinkValue, 'ACCEPT');
                // Alert.alert(
                //   translate('inheritorWaitingForm.acceptTitle', { fullName }),
                //   translate('inheritorWaitingForm.acceptSuccess'),
                // );
                showMessage(
                  'extra_success',
                  translate('inheritorWaitingForm.acceptSuccess'),
                  translate('inheritorWaitingForm.acceptTitle', { fullName }),
                );
              } catch (error) {
                console.error('Accept invitation error:', error);
                Alert.alert(
                  translate('errors.title'),
                  translate('inheritorWaitingForm.actionFailed'),
                );
              }
            },
          },
        ],
      );
    } catch (error) {
      console.error('Handle invitation error:', error);
      Alert.alert(
        translate('errors.title'),
        translate('inheritorWaitingForm.actionFailed'),
      );
    }
  };

  /**
   * Navigate to specific post after fetching data from server
   * TODO check is it showing the current post
   */
  const navigateToPost = useCallback(
    async (postId: number, postType: PostType, sharedWithMe: boolean) => {
      displayLoading(true);
      try {
        const currentPost = store.getState().replyPost.currentReplyPost;
        const currentPostId = currentPost?.post.id;
        const currentPostData = currentPost?.post;
        const currentPostType = currentPost?.postType;
        const currentReplyHeader = currentPost?.replyHeader;
        if (
          currentPost &&
          currentPostId === postId &&
          currentPostType === postType &&
          currentPostData &&
          currentReplyHeader
        ) {
          // it is the same post, just replace (at this moment, keep using the stored data even it may be changed)
          // navigate to reply post page with replace
          // TODO better to just update the replyPost, no need to navigate again
          navigateToReplyPost({
            post: currentPostData,
            postType,
            replyHeader: currentReplyHeader,
          });
        } else {
          const { postData, replyHeader } = await getPostForNavigation(
            postId,
            postType,
            sharedWithMe,
          );

          if (postData) {
            navigateToReplyPost({
              post: postData,
              postType,
              replyHeader,
            });
          }
        }
      } catch (error) {
        console.error('Error navigating to post:', error);
      } finally {
        displayLoading(false);
      }
    },
    [],
  );

  /**
   * Handle post navigation from notifications
   */
  const handleOpenPost = async (queryParams: Record<string, any>) => {
    const postId = parseInt(queryParams?.post_id?.toString() || '0');
    const postSource = queryParams?.post_source?.toString();
    const sharedWithMe = queryParams?.shared_with_me?.toString() === 'true';

    if (postId && postSource) {
      const postType = convertPostSource(postSource);
      if (postType) {
        navigateToPost(postId, postType, sharedWithMe);
      }
    }
  };

  /**
   * external deep link handler
   * @param deeplink deep link url
   * @returns handle deep link success
   */
  const handleDeepLink = useCallback(
    async (deepLinkValue: string): Promise<boolean> => {
      try {
        if (!deepLinkValue || deepLinkValue.length === 0) return false;

        setLoading(true);
        const { type, id, queryParams } = identifyDeepLinkType(deepLinkValue);

        switch (type) {
          case DeepLinkType.INHERITOR_ACCEPT:
            if (id) {
              if (isLoggedIn) {
                await handleInheritorInvitation(id);
              } else {
                setPendingDeeplinkPath(deepLinkValue);
              }
            } else {
              console.warn('JWT token is missing in the deep link');
            }
            break;

          case DeepLinkType.OPEN_POST:
            if (isLoggedIn) {
              await handleOpenPost(queryParams || {});
            } else {
              setPendingDeeplinkPath(deepLinkValue);
            }
            break;

          case DeepLinkType.UNKNOWN:
          default:
            break;
        }

        setLoading(false);
        return true;
      } catch (error) {
        console.error('Deep link handling error:', error);
        setLoading(false);
        return false;
      }
    },
    [isLoggedIn, setPendingDeeplinkPath],
  );

  return {
    loading,
    handleDeepLink,
  };
};
