/* eslint-disable */
import { client } from '../common';
import API_URL from '../common/api-urls';
import { LifeMomentItem } from './types';
import { MediaFile, PostType } from '@/viewModels/createpost/type';
import { uploadMediaFilesToOSS } from '../services/mediaUploadService';
import store from '@/store';
import { deleteTempFiles } from '@/lib/aliOSS/upload';

// Type definitions for file upload
export interface FileUploadResponse {
  fileName: string;
  fileUrl: string;
}

// Type definitions for LIFE_MOMENT post creation
export interface CreateLifeMomentPostRequest {
  title?: string | null;
  content: string;
  shared_to_group_member_id?: number[] | [];
  start_date?: string | null;
  end_date?: string | null;
  motion_rate: number;
  weather?: string | null;
  participants?: string | null;
  restaurant_name?: string | null;
  food_name?: string | null;
  academic_work_interest?: string | null;
  school_score?: string | null;
  age?: number | null;
  post_type_code?: string | null;
  custom_post_type_id?: number | null;
  location?: string | null;
  images_name?: string[] | [];
  videos_name?: string[] | [];
  voices_name?: string[] | [];
}

export interface CreateMessageToYouRequest {
  shared_to_group_member_id?: number[];
  post_type_code: string;
  title?: string | null;
  content: string;
  when_can_read_the_post: string | null;
  motion_rate?: null;
  start_date?: null;
  end_date?: null;
  location?: [];
  videos_name?: string[] | [];
  voices_name?: string[] | [];
  images_name?: string[] | [];
}

export const createLifeMomentOrLifeTrackWithFiles = async (
  postType: PostType,
  postData: Omit<
    CreateLifeMomentPostRequest,
    'images_name' | 'videos_name' | 'voices_name'
  >,
  imageFiles?: MediaFile[],
  videoFiles?: MediaFile[],
  voiceFiles?: MediaFile[],
): Promise<LifeMomentItem> => {
  const userId = store.getState().auth.userId ?? 'SHOULD_NOT_ERROR';
  const { imageNames, videoNames, voiceNames, tempFiles } =
    await uploadMediaFilesToOSS(
      {
        imageFiles,
        videoFiles,
        voiceFiles,
      },
      userId,
    );

  // Create the post with the uploaded file names
  const completePostData: CreateLifeMomentPostRequest = {
    ...postData,
    images_name: imageNames,
    videos_name: videoNames,
    voices_name: voiceNames,
  };

  const apiUrl =
    postType === PostType.LIFE_MOMENT
      ? API_URL.CREATE_LIFE_MOMENT
      : API_URL.CREATE_LIFE_TRACK;
  try {
    const response = await client.post<LifeMomentItem>(
      apiUrl,
      completePostData,
    );
    deleteTempFiles(tempFiles);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const editLifeMomentOrLifeTrackWithFiles = async (
  postType: PostType,
  postData: Omit<
    CreateLifeMomentPostRequest,
    'images_name' | 'videos_name' | 'voices_name'
  >,
  postId: string,
  imageFiles?: MediaFile[] | undefined,
  videoFiles?: MediaFile[] | undefined,
  voiceFiles?: MediaFile[] | undefined,
): Promise<LifeMomentItem> => {
  const userId = store.getState().auth.userId ?? 'SHOULD_NOT_ERROR';
  const { imageNames, videoNames, voiceNames } = await uploadMediaFilesToOSS(
    {
      imageFiles,
      videoFiles,
      voiceFiles,
    },
    userId,
  );
  // Create the post with the uploaded file names
  const completePostData: CreateLifeMomentPostRequest = {
    ...postData,
    images_name: imageNames,
    videos_name: videoNames,
    voices_name: voiceNames,
  };

  const apiUrl =
    postType === PostType.LIFE_MOMENT
      ? API_URL.EDIT_LIFE_MOMENT + '/' + postId
      : API_URL.EDIT_LIFE_TRACK + '/' + postId;

  try {
    const response = await client.put<LifeMomentItem>(apiUrl, completePostData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const createMessageToYou = async (
  postData: Omit<
    CreateMessageToYouRequest,
    'images_name' | 'videos_name' | 'voices_name'
  >,
  imageFiles?: MediaFile[],
  videoFiles?: MediaFile[],
  voiceFiles?: MediaFile[],
): Promise<LifeMomentItem> => {
  const userId = store.getState().auth.userId ?? 'SHOULD_NOT_ERROR';
  const { imageNames, videoNames, voiceNames } = await uploadMediaFilesToOSS(
    {
      imageFiles,
      videoFiles,
      voiceFiles,
    },
    userId,
  );
  // Create the post with the uploaded file names
  const completePostData: CreateMessageToYouRequest = {
    ...postData,
    images_name: imageNames,
    videos_name: videoNames,
    voices_name: voiceNames,
  };

  try {
    const response = await client.post<LifeMomentItem>(
      API_URL.CREATE_MESSAGE_TO_YOU,
      completePostData,
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const editMessageToYou = async (
  postData: Omit<
    CreateMessageToYouRequest,
    'images_name' | 'videos_name' | 'voices_name'
  >,
  postId: string,
  imageFiles?: MediaFile[] | undefined,
  videoFiles?: MediaFile[] | undefined,
  voiceFiles?: MediaFile[] | undefined,
): Promise<LifeMomentItem> => {
  const userId = store.getState().auth.userId ?? 'SHOULD_NOT_ERROR';
  const { imageNames, videoNames, voiceNames } = await uploadMediaFilesToOSS(
    {
      imageFiles,
      videoFiles,
      voiceFiles,
    },
    userId,
  );
  // Create the post with the uploaded file names
  const completePostData: CreateMessageToYouRequest = {
    ...postData,
    images_name: imageNames,
    videos_name: videoNames,
    voices_name: voiceNames,
  };

  const apiUrl = API_URL.EDIT_MESSAGE_TO_YOU + '/' + postId;

  try {
    const response = await client.put<LifeMomentItem>(apiUrl, completePostData);
    return response.data;
  } catch (error) {
    throw error;
  }
};
