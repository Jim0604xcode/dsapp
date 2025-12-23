import { createQuery } from 'react-query-kit';
import { client } from '../common';
import type { ApiErrorResponseModel, PaginateQuery } from '../types';
import type { MessageToYouItem } from './types';
import {
  SharedLifeExperiencesDataLifeMoment,
  SharedLifeExperiencesDataLifeTrajectory,
} from '../home/types';

export interface SharedPostsParams {
  page: number;
  page_size: number;
  search_text?: string;
}

export interface SharedLifeMomentsAndLifeTracksResponse {
  items:
    | SharedLifeExperiencesDataLifeMoment[]
    | SharedLifeExperiencesDataLifeTrajectory[];
  total_items: number;
}
// Service for fetching shared life moments
export const useGetSharedLifeMomentsAndLifeTracks = createQuery<
  SharedLifeMomentsAndLifeTracksResponse,
  SharedPostsParams,
  ApiErrorResponseModel | Error
>({
  queryKey: [
    'shared_life_moments',
    (Math.random() + 1).toString(36).substring(7),
  ],
  fetcher: async params => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach(v => queryParams.append(key, String(v)));
      } else if (value !== undefined && value !== null) {
        queryParams.append(key, String(value));
      }
    });
    //TODO: isDeadAPI
    const url = `/posts/get/shared_with_me/life_experiences?${queryParams.toString()}`;
    const response =
      await client.get<SharedLifeMomentsAndLifeTracksResponse>(url);
    console.log('response.data', response);
    return response.data;
  },
});

// Service for fetching messages to me
export const useGetMessagesToMe = createQuery<
  PaginateQuery<MessageToYouItem>,
  SharedPostsParams,
  ApiErrorResponseModel | Error
>({
  queryKey: [
    'shared_messages_to_me',
    (Math.random() + 1).toString(36).substring(7),
  ],
  fetcher: async params => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach(v => queryParams.append(key, String(v)));
      } else if (value !== undefined && value !== null) {
        queryParams.append(key, String(value));
      }
    });
    //TODO: isDeadAPI
    const url = `/posts/get/shared_with_me/msg_to_me?${queryParams.toString()}`;
    const response = await client.get<PaginateQuery<MessageToYouItem>>(url);
    return response.data;
  },
});
