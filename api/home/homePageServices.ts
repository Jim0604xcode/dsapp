import type { ApiErrorResponseModel } from '../types';
import { createQuery } from 'react-query-kit';
import { client } from '../common';

import API_URL from '../common/api-urls';
import { HomepageDataResponse } from './types';
import { GetMoodAnalyticsParams } from '../myLifeChart/types';

export const GET_HOMEPAGE_DATA_QUERY_KEY = 'homepage-data';

export const useGetHomepageData = createQuery<
  HomepageDataResponse,
  GetMoodAnalyticsParams,
  ApiErrorResponseModel | Error
>({
  queryKey: [GET_HOMEPAGE_DATA_QUERY_KEY],
  fetcher: async params => {
    const queryParams = new URLSearchParams();
    queryParams.append('start_date', params.start_date);
    queryParams.append('end_date', params.end_date);
    const url = `${API_URL.GET_HOMEPAGE_DATA}?${queryParams.toString()}`;

    const response = await client.get<HomepageDataResponse>(url);
    return response.data;
  },
});
