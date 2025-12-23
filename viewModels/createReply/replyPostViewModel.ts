import { useState, useCallback, useEffect, useMemo } from 'react';
import { Alert, BackHandler } from 'react-native';
import { useForm } from 'react-hook-form';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { log } from '@/analysis/analytics';
import { REPLY_IDS } from '@/constants/buttonId/reply';

import { FormValues, PostType } from '../createpost/type';
import { ErrorInput, useApiErrorHandler } from '@/hooks/useErrorAlert';
import { isNil } from 'lodash';
import { LifeMomentItem, LifeTrajectoryItem, MessageToYouItem } from '@/api';
import { router } from 'expo-router';
import { MoreOptionsMode } from '@/viewModels/lifeflow/types';
import { translate } from '@/lib';
import { CreateReplyResponse } from '@/api/replies/createReplyServices';
import { ReplyItemType } from '@/viewModels/createReply/type';

import {
  GetReplyResponse,
  CreateReplyRequest,
  createLifeMomentReply,
  createLifeTrajectoryReply,
  createSayToYouReply,
  getLifeMomentReplies,
  getLifeTrajectoryReplies,
  getSayToYouReplies,
  modifyLifeMomentReply,
  modifyLifeTrajectoryReply,
  modifySayToYouReply,
  deleteLifeMomentReply,
  deleteLifeTrajectoryReply,
  deleteSayToYouReply,
} from '@/api/replies/createReplyServices';

interface CreateReplyRouteParams {
  postType: PostType; // Post type (from PostType enum)
  postMode?: string; // Post mode
  postId?: string | number; // Post ID when editing
  postData?: string; // Post data as JSON string
  replyHeader: string;
  postOptionMode: MoreOptionsMode; // Option mode for the post
  fromHomePage: string; // Indicate if navigated from home page (passed as string)
  forDeadUser: string; // Indicate if this is for a dead user (passed as string)
}

interface ReplyResponse extends GetReplyResponse {
  postType: PostType;
  postId: number;
}

export const useReplyPostViewModel = () => {
  // const { registerIdleCallback, unregisterIdleCallback } =
  //   useContext(IdleLogoutContext);
  const navigation = useNavigation();
  // Then modify the route type declaration
  const route =
    useRoute<RouteProp<Record<string, CreateReplyRouteParams>, string>>();
  const handleError = useApiErrorHandler();

  type PostData =
    | (LifeMomentItem & Partial<LifeTrajectoryItem>)
    | (LifeTrajectoryItem & Partial<LifeMomentItem>)
    | (MessageToYouItem & Partial<MessageToYouItem>);

  // States
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [fromReload, setFromReload] = useState<boolean>(false);
  const [post, setPost] = useState<PostData | null>(null);
  const [replies, setReplies] = useState<ReplyResponse | null>(null);
  const [postOptionMode, setPostOptionMode] = useState<MoreOptionsMode>(
    MoreOptionsMode.VIEW_ONLY,
  );
  const [fromHomePage, setFromHomePage] = useState<boolean>(false);
  const [forDeadUser, setForDeadUser] = useState<boolean>(false);

  // Form handling
  const { handleSubmit } = useForm<FormValues>({
    mode: 'onChange',
    defaultValues: {
      postType: route.params?.postType,
    },
  });

  const reloadData = async () => {
    setIsInitialized(false);
    setFromReload(true);
    await loadData();
  };

  // Load data
  // const loadData = useCallback(async (options?: { fromReload?: boolean }) => {
  // const loadData = useCallback(async ({ fromReload }:{ fromReload?: boolean }) => {
  const loadData = useCallback(async () => {
    if (isInitialized) return;
    if (fromReload != true) setIsLoading(true);

    try {
      // get the id from the postData which is a stringified JSON
      const postId = route.params?.postData
        ? (JSON.parse(route.params.postData) as PostData).id
        : null;

      // If postId is not provided in params, use the one from postData
      // const postId =
      //   route.params?.postId ?? postIdFromPostData?.toString() ?? null;

      // Load replies if postId is available
      if (postId) {
        try {
          let repliesData: GetReplyResponse;
          const postType = route.params?.postType;
          switch (postType) {
            case PostType.LIFE_MOMENT:
              repliesData = await getLifeMomentReplies(postId.toString());
              break;
            case PostType.LIFE_TRACK:
              repliesData = await getLifeTrajectoryReplies(postId.toString());
              break;
            case PostType.SAY_TO_YOU:
              repliesData = await getSayToYouReplies(postId.toString());
              break;
            default:
              throw new Error(
                `Unsupported post type: ${route.params?.postType}`,
              );
          }
          setReplies({
            ...repliesData,
            postType,
            postId,
          });
        } catch (error) {
          console.error('Error loading replies:', error);
          handleError(error as ErrorInput);
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
      setIsInitialized(true);
    }
  }, [route.params, isInitialized, handleError, fromReload]);

  const onBackPress = useCallback(() => {
    router.back();
  }, []);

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

  const logEvent = ({
    postType,
    action,
  }: {
    postType: PostType;
    action: 'create' | 'edit' | 'delete';
  }) => {
    if (action === 'create') {
      switch (postType) {
        case PostType.LIFE_MOMENT:
          log(REPLY_IDS.PUBLISH_LIFE_MOMENT_CREATE);
          break;
        case PostType.LIFE_TRACK:
          log(REPLY_IDS.PUBLISH_LIFE_TRACJ_CREATE);
          break;
        case PostType.SAY_TO_YOU:
          log(REPLY_IDS.PUBLISH_SAY_TO_YOU_CREATE);
          break;
      }
    } else if (action === 'edit') {
      switch (postType) {
        case PostType.LIFE_MOMENT:
          log(REPLY_IDS.PUBLISH_LIFE_MOMENT_EDIT);
          break;
        case PostType.LIFE_TRACK:
          log(REPLY_IDS.PUBLISH_LIFE_TRACJ_EDIT);
          break;
        case PostType.SAY_TO_YOU:
          log(REPLY_IDS.PUBLISH_SAY_TO_YOU_EDIT);
          break;
      }
    } else if (action === 'delete') {
      switch (postType) {
        case PostType.LIFE_MOMENT:
          log(REPLY_IDS.PUBLISH_LIFE_MOMENT_DELETE);
          break;
        case PostType.LIFE_TRACK:
          log(REPLY_IDS.PUBLISH_LIFE_TRACJ_DELETE);
          break;
        case PostType.SAY_TO_YOU:
          log(REPLY_IDS.PUBLISH_SAY_TO_YOU_DELETE);
          break;
      }
    }
  };

  // Submit form
  const onSubmit = useCallback(
    async ({
      postId,
      relpyMasterId,
      postType,
      replyContent,
      userId,
    }: {
      postId: number;
      relpyMasterId?: number;
      postType: PostType;
      replyContent: string;
      userId: string | null | undefined;
    }) => {
      try {
        if (isNil(replyContent)) {
          Alert.alert(
            translate('post.createPost.from.error'),
            translate('post.createPost.from.allRequiredFields'),
          );
          return;
        }
        try {
          logEvent({ postType, action: 'create' });
          const postRequestData: CreateReplyRequest = {
            content: replyContent,
            reply_master_id: relpyMasterId,
          };
          let newReplyResponse: CreateReplyResponse;
          switch (postType) {
            case PostType.LIFE_MOMENT:
              newReplyResponse = await createLifeMomentReply(
                postId,
                postRequestData,
              );
              break;
            case PostType.LIFE_TRACK:
              newReplyResponse = await createLifeTrajectoryReply(
                postId,
                postRequestData,
              );
              break;
            case PostType.SAY_TO_YOU:
              newReplyResponse = await createSayToYouReply(
                postId,
                postRequestData,
              );
              break;
            default:
              throw new Error(`Unsupported post type: ${postType as string}`);
          }

          // update the replies list after successful submission, it must be at the end of an existing replies chain
          // insert {postId, relpyMasterId, postType, replyContent} to replies
          const newReplyId =
            newReplyResponse.reply_master_id || newReplyResponse.reply_id;

          let newReply: ReplyItemType;

          if (newReplyResponse.created_at == null) {
            // the old server version <= 1.10.0 does not return with created_at field
            newReply = {
              reply_master_id: Number(newReplyId),
              content: replyContent,
              created_at: new Date().toISOString(),
              // provide defaults for required ReplyItemType fields
              user_id: userId ?? '',
              is_deleted: false,
              parent_reply_master_id: relpyMasterId ?? null,
              children: [],
            };
          } else {
            newReply = {
              ...newReplyResponse,
              reply_master_id: Number(newReplyId),
              children: [],
            };
          }

          // Append the new reply to the existing item in the replies list which have reply_master_id == newReply.parent_reply_master_id
          // the replies is an array of reply, a reply can have children replies, need to go through the tree to find the correct parent
          setReplies(prevReplies => {
            if (!prevReplies || newReplyId == null) {
              return prevReplies;
            }

            // handle the case where the new reply is a top-level reply (no parent)
            if (newReply.parent_reply_master_id == null) {
              return {
                ...prevReplies,
                replies: [...prevReplies.replies, newReply],
              };
            }

            // Function to recursively find and add the new reply to the correct parent
            const addReplyToParent = (
              repliesList: ReplyItemType[],
            ): ReplyItemType[] => {
              return repliesList.map(reply => {
                if (reply.reply_master_id === newReply.parent_reply_master_id) {
                  // Found the parent, add the new reply to its children
                  return {
                    ...reply,
                    children: [...(reply.children || []), newReply],
                  };
                } else if (reply.children && reply.children.length > 0) {
                  // Recursively search in children
                  return {
                    ...reply,
                    children: addReplyToParent(reply.children),
                  };
                }
                return reply; // No change
              });
            };

            return {
              ...prevReplies,
              replies: addReplyToParent(prevReplies.replies),
            };
          });
        } catch (error: unknown) {
          console.error('Error in saving reply:', error);
          /* eslint-disable */
          const errorCode =
            (error as { statusCode?: string | number })?.statusCode ?? '';
          /* eslint-enable */

          Alert.alert(
            translate('privacySettings.error'),
            translate('privacySettings.saveFailed') + String(errorCode),
          );
        }
      } catch (error: unknown) {
        console.error('Error submitting reply:', error);
        handleError(error as ErrorInput);
        Alert.alert(
          translate('post.createPost.from.error'),
          translate('post.createPost.from.submitFailed'),
        );
      }
    },
    [handleError],
  );

  const onDelete = useCallback(
    async ({
      relpyMasterId,
      postType,
    }: {
      relpyMasterId: number;
      postType: PostType;
    }) => {
      try {
        try {
          logEvent({ postType, action: 'delete' });
          switch (postType) {
            case PostType.LIFE_MOMENT:
              await deleteLifeMomentReply(relpyMasterId);
              break;
            case PostType.LIFE_TRACK:
              await deleteLifeTrajectoryReply(relpyMasterId);
              break;
            case PostType.SAY_TO_YOU:
              await deleteSayToYouReply(relpyMasterId);
              break;
            default:
              throw new Error(`Unsupported post type: ${postType as string}`);
          }
          // delete the reply in the replies list after successful submission, find out the reply in the replies that with reply_master_id == relpyMasterId
          // the replies is an array of reply, a reply can have children replies, need to go through the tree to find the correct parent
          // delete the reply, in case there are successive replies in the chain, delete the first one will not remove the following one.
          setReplies(prevReplies => {
            if (!prevReplies) {
              return prevReplies;
            }

            // Function to recursively find and delete the reply
            const deleteReply = (
              repliesList: ReplyItemType[],
            ): ReplyItemType[] => {
              const result: ReplyItemType[] = [];
              for (const reply of repliesList) {
                if (reply.reply_master_id === relpyMasterId) {
                  // Found the node to remove.
                  // Keep its children by splicing them into the current level (preserve subtree).
                  if (reply.children && reply.children.length > 0) {
                    // Process children recursively before inserting so nested deletions are handled.
                    const childrenKept = deleteReply(reply.children);
                    result.push(...childrenKept);
                  }
                  // skip pushing the matched reply itself
                  continue;
                }

                // Recursively process children and only create a new object if children changed.
                if (reply.children && reply.children.length > 0) {
                  const newChildren = deleteReply(reply.children);
                  if (newChildren !== reply.children) {
                    result.push({ ...reply, children: newChildren });
                    continue;
                  }
                }

                result.push(reply);
              }
              return result;
            };

            return {
              ...prevReplies,
              replies: deleteReply(prevReplies.replies),
            };
          });
        } catch (error: unknown) {
          console.error('Error in deleting reply:', error);
          /* eslint-disable */
          const errorCode =
            (error as { statusCode?: string | number })?.statusCode ?? '';
          /* eslint-enable */
          Alert.alert(
            translate('post.postCard.deleteErrorTitle'),
            translate('post.postCard.deleteSuccessMsg') + String(errorCode),
          );
        }
      } catch (error: unknown) {
        console.error('Error deleting reply:', error);
        handleError(error as ErrorInput);
        Alert.alert(
          translate('post.postCard.deleteErrorTitle'),
          translate('post.postCard.deleteSuccessMsg'),
        );
      }
    },
    [handleError],
  );

  const onModify = useCallback(
    async ({
      relpyMasterId,
      postType,
      replyContent,
    }: {
      relpyMasterId: number;
      postType: PostType;
      replyContent: string;
    }) => {
      try {
        if (isNil(replyContent)) {
          Alert.alert(
            translate('post.createPost.from.error'),
            translate('post.createPost.from.allRequiredFields'),
          );
          return;
        }
        try {
          logEvent({ postType, action: 'edit' });
          switch (postType) {
            case PostType.LIFE_MOMENT:
              await modifyLifeMomentReply(relpyMasterId, replyContent);
              break;
            case PostType.LIFE_TRACK:
              await modifyLifeTrajectoryReply(relpyMasterId, replyContent);
              break;
            case PostType.SAY_TO_YOU:
              await modifySayToYouReply(relpyMasterId, replyContent);
              break;
            default:
              throw new Error(`Unsupported post type: ${postType as string}`);
          }
          // update the replies list after successful submission, find out the reply in the replies that with reply_master_id == relpyMasterId
          // modify the content
          // the replies is an array of reply, a reply can have children replies, need to go through the tree to find the correct parent
          setReplies(prevReplies => {
            if (!prevReplies) {
              return prevReplies;
            }

            // Function to recursively find and modify the reply
            const modifyReply = (
              repliesList: ReplyItemType[],
            ): ReplyItemType[] => {
              return repliesList.map(reply => {
                if (reply.reply_master_id === relpyMasterId) {
                  // Found the reply, modify its content
                  return {
                    ...reply,
                    content: replyContent,
                  };
                } else if (reply.children && reply.children.length > 0) {
                  // Recursively search in children
                  return {
                    ...reply,
                    children: modifyReply(reply.children),
                  };
                }
                return reply; // No change
              });
            };

            return {
              ...prevReplies,
              replies: modifyReply(prevReplies.replies),
            };
          });
        } catch (error: unknown) {
          console.error('Error in updating reply:', error);
          /* eslint-disable */
          const errorCode =
            (error as { statusCode?: string | number })?.statusCode ?? '';
          /* eslint-enable */
          Alert.alert(
            translate('post.postCard.updateErrorReplyTitle'),
            translate('post.postCard.updateErrorReplyMsg') + String(errorCode),
          );
        }
      } catch (error: unknown) {
        console.error('Error updating reply:', error);
        handleError(error as ErrorInput);
        Alert.alert(
          translate('post.postCard.updateErrorReplyTitle'),
          translate('post.postCard.updateErrorReplyMsg'),
        );
      }
    },
    [handleError],
  );

  const getNavigationTitle = useMemo(() => {
    return route.params?.replyHeader;
  }, [route.params?.replyHeader]);

  useEffect(() => {
    setPost(
      route.params?.postData
        ? (JSON.parse(route.params.postData) as PostData)
        : null,
    );
  }, [route.params?.postData]);

  useEffect(() => {
    setPostOptionMode(
      route.params?.postOptionMode || MoreOptionsMode.VIEW_ONLY,
    );
  }, [route.params?.postOptionMode]);

  useEffect(() => {
    setFromHomePage(route.params?.fromHomePage === 'true');
  }, [route.params?.fromHomePage]);

  useEffect(() => {
    setForDeadUser(route.params?.forDeadUser === 'true');
  }, [route.params?.forDeadUser]);

  // Initial load
  useEffect(() => {
    void loadData();
  }, [loadData]);

  return {
    post,
    replies,
    postOptionMode,
    fromHomePage,
    forDeadUser,

    // States
    postType: route.params?.postType,
    isLoading,

    // Form
    handleSubmit,

    // Actions
    onBackPress,
    onSubmit,
    onDelete,
    onModify,

    // Navigation
    navigation,
    // navigateToReplyPost,

    // Header
    getNavigationTitle,

    reloadData,
  };
};
