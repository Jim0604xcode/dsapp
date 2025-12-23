/* eslint-disable */
// Reply services for different post types
import { client } from '../common';
import API_URL from '../common/api-urls';
import { ReplyItemType } from '@/viewModels/createReply/type';
import { PostType } from '@/viewModels/createpost/type';
import { LifeMomentItem, LifeTrajectoryItem, MessageToYouItem } from '@/api';
import { PaginateQuery } from '@/api/types';
import { translate } from '@/lib';

export interface CreateReplyRequest {
  content: string;
  reply_master_id?: number;
}

export interface ReplierInfo {
  first_name: string;
  last_name: string;
  picture: string;
}

export interface GetReplyResponse {
  replies: ReplyItemType[];
  replier_info: Record<string, ReplierInfo>;
}

export interface CreateReplyResponse {
  reply_master_id?: number; // for server version > 1.10.0
  reply_id?: number; // for server version <= 1.10.0
  user_id: string;
  content: string;
  created_at: string;
  is_deleted: boolean;
  parent_reply_master_id: number | null;
}

export const getLifeMomentReplies = async (
  postId: string,
): Promise<GetReplyResponse> => {
  const apiUrl = API_URL.GET_LIFE_MOMENT_REPLIES + '/' + postId;

  try {
    const response = await client.get<GetReplyResponse>(apiUrl);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getLifeTrajectoryReplies = async (
  postId: string,
): Promise<GetReplyResponse> => {
  const apiUrl = API_URL.GET_LIFE_TRAJECTORY_REPLIES + '/' + postId;

  try {
    const response = await client.get<GetReplyResponse>(apiUrl);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getSayToYouReplies = async (
  postId: string,
): Promise<GetReplyResponse> => {
  const apiUrl = API_URL.GET_SAY_TO_YOU_REPLIES + '/' + postId;
  try {
    const response = await client.get<GetReplyResponse>(apiUrl);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const createLifeMomentReply = async (
  postId: number,
  postData: CreateReplyRequest,
): Promise<CreateReplyResponse> => {
  const apiUrl = API_URL.CREATE_LIFE_MOMENT_REPLY + '/' + postId;
  try {
    const response = await client.post<CreateReplyResponse>(apiUrl, postData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const createLifeTrajectoryReply = async (
  postId: number,
  postData: CreateReplyRequest,
): Promise<CreateReplyResponse> => {
  const apiUrl = API_URL.CREATE_LIFE_TRAJECTORY_REPLY + '/' + postId;
  try {
    const response = await client.post<CreateReplyResponse>(apiUrl, postData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const createSayToYouReply = async (
  postId: number,
  postData: CreateReplyRequest,
): Promise<CreateReplyResponse> => {
  const apiUrl = API_URL.CREATE_SAY_TO_YOU_REPLY + '/' + postId;
  try {
    const response = await client.post<CreateReplyResponse>(apiUrl, postData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const modifyLifeMomentReply = async (
  replyId: number,
  content: string,
): Promise<String> => {
  const apiUrl = API_URL.MODIFY_LIFE_MOMENT_REPLY + '/' + replyId;
  try {
    const response = await client.put<String>(apiUrl, { content });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const modifyLifeTrajectoryReply = async (
  replyId: number,
  content: string,
): Promise<String> => {
  const apiUrl = API_URL.MODIFY_LIFE_TRAJECTORY_REPLY + '/' + replyId;
  try {
    const response = await client.put<String>(apiUrl, { content });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const modifySayToYouReply = async (
  replyId: number,
  content: string,
): Promise<String> => {
  const apiUrl = API_URL.MODIFY_GET_SAY_TO_YOU_REPLY + '/' + replyId;
  try {
    const response = await client.put<String>(apiUrl, { content });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteLifeMomentReply = async (
  replyId: number,
): Promise<String> => {
  const apiUrl = API_URL.DELETE_LIFE_MOMENT_REPLY + '/' + replyId;
  try {
    const response = await client.delete<String>(apiUrl);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteLifeTrajectoryReply = async (
  replyId: number,
): Promise<String> => {
  const apiUrl = API_URL.DELETE_LIFE_TRAJECTORY_REPLY + '/' + replyId;
  try {
    const response = await client.delete<String>(apiUrl);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteSayToYouReply = async (replyId: number): Promise<String> => {
  const apiUrl = API_URL.DELETE_GET_SAY_TO_YOU_REPLY + '/' + replyId;
  try {
    const response = await client.delete<String>(apiUrl);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export interface PostNavigationData {
  postData: LifeMomentItem | LifeTrajectoryItem | MessageToYouItem | null;
  replyHeader: string;
}

export const getPostForNavigation = async (
  postId: number,
  postType: PostType,
  sharedWithMe: boolean,
): Promise<PostNavigationData> => {
  try {
    let postData:
      | LifeMomentItem
      | LifeTrajectoryItem
      | MessageToYouItem
      | null = null;
    let replyHeader: string = '';

    if (postType === PostType.LIFE_MOMENT) {
      if (!sharedWithMe) {
        const response = await client.get<PaginateQuery<LifeMomentItem>>(
          `${API_URL.GET_POST_LIFE_MOMENT}?page=1&page_size=1&post_ids=${postId}`,
        );
        if (response?.data?.items?.length > 0) {
          postData = response.data.items[0];
          replyHeader = translate('tabbar.life_flow');
        }
      } else {
        const response = await client.get<LifeMomentItem>(
          `${API_URL.GET_SHARED_LIFE_MOMENTS}/${postId}`,
        );
        if (response?.data) {
          postData = response.data;
          replyHeader = translate('indexSection.sharedLifeMoments');
        }
      }
    } else if (postType === PostType.LIFE_TRACK && !sharedWithMe) {
      const response = await client.get<PaginateQuery<LifeTrajectoryItem>>(
        `${API_URL.GET_POST_LIFE_TRAJECTORY}?page=1&page_size=1&post_ids=${postId}`,
      );
      if (response?.data?.items?.length > 0) {
        postData = response.data.items[0];
        replyHeader = translate('tabbar.life_flow');
      }
    } else if (postType === PostType.SAY_TO_YOU) {
      const response = await client.get<MessageToYouItem>(
        `${API_URL.GET_SHARED_MSG_TO_ME}/${postId}`,
      );
      if (response?.data) {
        postData = response.data;
        switch (postData.post_type_code) {
          case 'THANKS_TO_YOU':
            replyHeader = translate('sayToYou.type.THANKS_TO_YOU.label');
            break;
          case 'SORRY':
            replyHeader = translate('sayToYou.type.SORRY.label');
            break;
          case 'HAVE_SOMETHING_TO_TELL_YOU':
            replyHeader = translate(
              'sayToYou.type.HAVE_SOMETHING_TO_TELL_YOU.label',
            );
            break;
          case 'GRATEFUL_FOR_YOU':
            replyHeader = translate('sayToYou.type.GRATEFUL_FOR_YOU.label');
            break;
          default:
            if (sharedWithMe) {
              replyHeader = translate('indexSection.msgToMe');
            } else {
              replyHeader = translate('sayToYou.header');
            }
            break;
        }
      }
    }
    return { postData, replyHeader };
  } catch (error) {
    throw error;
  }
};
