import type { ApiErrorResponseModel } from '../types';
import { createQuery } from 'react-query-kit';
import { client } from '../common';
import type { LifeMomentItem } from '../posts/types';
import { PaginateQuery } from '../types';
import API_URL from '../common/api-urls';
import {
  GetMoodAnalyticsParams,
  GetMyLifeMomentsByIdsParams,
  MoodAnalyticsResponse,
} from './types';

export const GET_MY_LIFE_MOMENTS_BY_IDS_QUERY_KEY = 'my-life-moments-by-ids';
export const GET_MOOD_ANALYTICS_QUERY_KEY = 'mood-analytics';

export const useGetMyLifeMomentsByIds = createQuery<
  PaginateQuery<LifeMomentItem>,
  GetMyLifeMomentsByIdsParams,
  ApiErrorResponseModel | Error
>({
  queryKey: [GET_MY_LIFE_MOMENTS_BY_IDS_QUERY_KEY],
  fetcher: async params => {
    const queryParams = new URLSearchParams();
    params.post_ids.forEach(id => queryParams.append('post_ids', String(id)));
    queryParams.append('page', String(params.page));
    queryParams.append('page_size', String(params.page_size));
    if (params.deaduserID) {
      queryParams.append('deaduserID', params.deaduserID);
    }
    const url = `${API_URL.GET_MY_LIFE_MOMENTS_BY_IDS}?${queryParams.toString()}`;
    const response = await client.get<PaginateQuery<LifeMomentItem>>(url);
    return response.data;
  },
});

export const useGetMoodAnalytics = createQuery<
  MoodAnalyticsResponse,
  GetMoodAnalyticsParams,
  ApiErrorResponseModel | Error
>({
  queryKey: [GET_MOOD_ANALYTICS_QUERY_KEY],
  fetcher: async params => {
    const queryParams = new URLSearchParams();
    queryParams.append('start_date', params.start_date);
    queryParams.append('end_date', params.end_date);
    if (params.deaduserID) {
      queryParams.append('deaduserID', params.deaduserID);
    }
    const url = `${API_URL.GET_MOOD_ANALYTICS}?${queryParams.toString()}`;
    const response = await client.get<MoodAnalyticsResponse>(url);
    return response.data;
  },
});
