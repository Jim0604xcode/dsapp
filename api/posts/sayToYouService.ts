import { createQuery } from 'react-query-kit';
import { client } from '../common';
import type { ApiErrorResponseModel, PaginateQuery } from '../types';
import type { MessageToYouItem } from './types';
import { PostType } from '@/viewModels/createpost/type';
export interface SayToYouQueryParams {
  type_code: string;
  page?: number;
  page_size?: number;
  deaduserID?: string;
}

export const useGetSayToYouList = () =>
  createQuery<
    PaginateQuery<MessageToYouItem>,
    SayToYouQueryParams,
    ApiErrorResponseModel | Error
  >({
    queryKey: [PostType.SAY_TO_YOU],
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
      const url = `/posts/get/my_created_msg_by_type_code?${queryParams.toString()}`;
      const response = await client.get<PaginateQuery<MessageToYouItem>>(url);
      return response.data;
    },
  });
