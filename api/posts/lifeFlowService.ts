import { createQuery, createMutation } from 'react-query-kit';
import { buildQueryParams, client } from '../common';
import type { PostResponse, CommonPostRequestParams } from './types';
import { ApiErrorResponseModel, PaginateQuery } from '../types';
import API_URL from '../common/api-urls';
import { PostType } from '@/viewModels/createpost/type';
import { StoreModel } from '@/store';
import { Actions, useStoreActions } from 'easy-peasy';
import { useCallback } from 'react';

export const useGetLifeMomentPost = createQuery<
  PaginateQuery<PostResponse>,
  CommonPostRequestParams,
  ApiErrorResponseModel | Error
>({
  queryKey: [PostType.LIFE_MOMENT],
  fetcher: async params => {
    const queryString = buildQueryParams(params);
    const url = `${API_URL.GET_POST_LIFE_MOMENT}?${queryString}`;
    const response = await client.get<PaginateQuery<PostResponse>>(url);
    return response.data;
  },
});

export const useGetLifeTrajectoriesPost = createQuery<
  PaginateQuery<PostResponse>,
  CommonPostRequestParams,
  ApiErrorResponseModel | Error
>({
  queryKey: [PostType.LIFE_TRACK],
  fetcher: async params => {
    const queryString = buildQueryParams(params);
    const url = `${API_URL.GET_POST_LIFE_TRAJECTORY}?${queryString}`;
    const response = await client.get<PaginateQuery<PostResponse>>(url);
    return response.data;
  },
});

type DeletePostParams = {
  postType: PostType.LIFE_MOMENT | PostType.LIFE_TRACK | PostType.SAY_TO_YOU;
  postId: number | string;
};

export const useDeletePost = createMutation<
  void,
  DeletePostParams,
  ApiErrorResponseModel | Error
>({
  mutationKey: ['delete-post'],
  mutationFn: async ({ postType, postId }) => {
    const url = `/posts/delete/${postType}/${postId}`;
    await client.delete(url);
  },
});

export const useInvalidateAllRelatedPostQueries = () => {
  const triggerRefetchLifeMoment = useStoreActions(
    (actions: Actions<StoreModel>) =>
      actions.apiRefetch.triggerLifeMomentRefetch,
  );
  const triggerRefetchLifeTrack = useStoreActions(
    (actions: Actions<StoreModel>) =>
      actions.apiRefetch.triggerLifeTrackRefetch,
  );
  const triggerRefetchSayToYou = useStoreActions(
    (actions: Actions<StoreModel>) => actions.apiRefetch.triggerSayToYouRefetch,
  );
  const triggerRefetchMoodAnalytics = useStoreActions(
    (actions: Actions<StoreModel>) =>
      actions.apiRefetch.triggerMoodAnalyticsRefetch,
  );
  const refetchPostRelatedQueries = useCallback(() => {
    triggerRefetchLifeMoment();
    triggerRefetchLifeTrack();
    triggerRefetchSayToYou();
    triggerRefetchMoodAnalytics();
  }, [
    triggerRefetchLifeMoment,
    triggerRefetchLifeTrack,
    triggerRefetchSayToYou,
    triggerRefetchMoodAnalytics,
  ]);
  return {
    refetchPostRelatedQueries,
  };
};
