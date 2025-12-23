import { useCallback, useMemo, useState, useEffect } from 'react';
import { PageStatus, getSayToYouTypeMapping } from './types';
import {
  SayToYouQueryParams,
  useGetSayToYouList,
} from '@/api/posts/sayToYouService';
import type { MessageToYouItem } from '@/api/posts/types';
import { router } from 'expo-router';
import { PostType, SayToYouSubType } from '../createpost/type';
import { Actions, useStoreActions, useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import { translate } from '@/lib';
import { useLanguage } from '@/lib/i18n/LanguageContext';

export const useSayToYouListViewModel = (
  type: string,
  deaduserID: string | null,
) => {
  const language = useLanguage();

  const mapping = useMemo(() => {
    const { label_key, emptyMessage_key } = getSayToYouTypeMapping(
      type as SayToYouSubType,
    );
    return {
      label: translate(label_key),
      emptyMessage: translate(emptyMessage_key),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, language]);

  const { label, emptyMessage } = mapping;

  const PAGE_SIZE = 10;
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<MessageToYouItem[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const buildVariables = useCallback(() => {
    const variables: SayToYouQueryParams = {
      type_code: type,
      page,
      page_size: PAGE_SIZE,
    };
    if (deaduserID) {
      variables.deaduserID = deaduserID;
    }
    return variables;
  }, [type, page, deaduserID]);

  const shouldRefetch = useStoreState(
    (state: StoreModel) => state.apiRefetch.shouldTriggerSayToYouRefetch,
  );
  const resetRefetch = useStoreActions(
    (actions: Actions<StoreModel>) => actions.apiRefetch.resetSayToYouRefetch,
  );

  const {
    data,
    isLoading: isLoadingSayToYou,
    isError,
    refetch,
    isFetching,
    isRefetching,
  } = useGetSayToYouList()({
    variables: buildVariables(),
  });

  const isLoading = useMemo(() => {
    return isLoadingSayToYou || isRefetching || isFetching;
  }, [isLoadingSayToYou, isRefetching, isFetching]);

  useEffect(() => {
    if (shouldRefetch) {
      void refetch();
      resetRefetch();
    }
  }, [shouldRefetch, refetch, resetRefetch]);

  // When data changes, update items and hasMore
  useMemo(() => {
    if (data) {
      if (page === 1) {
        setItems(data.items ?? []);
      } else {
        setItems(prev => [...prev, ...(data.items ?? [])]);
      }
      setHasMore((data.current_page ?? 1) < (data.total_pages ?? 1));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  // const contentItems = items;

  const pageStatus: PageStatus = useMemo(() => {
    if (isLoading || isFetching) return 'loading';
    else if (items.length === 0) return 'empty';
    else return 'content';
  }, [isLoading, isFetching, items]);

  const handleAddNew = useCallback(() => {
    router.push({
      pathname: '/(post)/createPost',
      params: {
        postType: PostType.SAY_TO_YOU,
        subType: type,
      },
    });
  }, [type]);

  const handleLoadMore = useCallback(() => {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    setPage(prev => prev + 1);
  }, [isLoadingMore, hasMore]);

  useEffect(() => {
    if (!isFetching) {
      setIsLoadingMore(false);
    }
  }, [isFetching]);

  return {
    label,
    emptyMessage,
    pageStatus,
    items,
    refetch,
    isError,
    handleAddNew,
    handleLoadMore,
    isLoadingMore,
    hasMore,
  };
};
