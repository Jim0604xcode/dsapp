import { useState, useCallback, useEffect, useMemo } from 'react';
import { useGetLifeMomentPost } from '@/api/posts/lifeFlowService';
import { useModal } from '@/components/ui';
import { useLifeFlowFilterLogic } from './lifeFlowFilterLogic';
import { LifeMomentItem } from '@/api';
import { FilterType, PostSearchText, TabType } from './types';
import { createErrorHandler, addFilterPressHandlersForButtons } from './shared';
import { Actions, useStoreActions, useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import { log } from '@/analysis/analytics';
import { MY_LIFE_MOMENTS_IDS } from '@/constants/buttonId/myLifeMoments';
import { useLanguage } from '@/lib/i18n/LanguageContext';

export const useLifeMomentViewModel = (
  searchText: PostSearchText = null,
  deaduserID?: string | null,
) => {
  // Pagination state
  const [page, setPage] = useState(1);
  const { language } = useLanguage();

  // Store all posts from multiple pages
  const [allPosts, setAllPosts] = useState<LifeMomentItem[]>([]);

  // Get filter logic from the extracted hook
  const {
    currentFilters,
    setDateFilter,
    setMomentFilter,
    setSelectedMoments,
    handleDateRangeChange,
    handleMotionRateChange,
    handleMomentSelection,
    buildAPIParams,
    momentFilterOptions,
    horizontalFilterOptions: baseHorizontalFilterOptions,
    dateRangeOptions,
  } = useLifeFlowFilterLogic(TabType.LIFE_MOMENT, page, searchText, language);

  const shouldRefetch = useStoreState(
    (state: StoreModel) => state.apiRefetch.shouldTriggerLifeMomentRefetch,
  );
  const resetRefetch = useStoreActions(
    (actions: Actions<StoreModel>) => actions.apiRefetch.resetLifeMomentRefetch,
  );

  // Bottom sheet modals
  const dateFilterModal = useModal();
  const motionRateModal = useModal();
  const lifeTypeModal = useModal();

  // Map modals for more flexible handling
  const modals = useMemo(
    () => ({
      [FilterType.DATE]: dateFilterModal,
      [FilterType.MOMENT]: motionRateModal,
      [FilterType.LIFE_TYPE]: lifeTypeModal,
    }),
    [dateFilterModal, motionRateModal, lifeTypeModal],
  );

  // Handle filter button press
  const handleFilterPress = useCallback(
    (filterType: FilterType) => {
      if (filterType in modals) {
        if (filterType === FilterType.DATE) {
          log(MY_LIFE_MOMENTS_IDS.MOMENT_FILTER.SET_PERIOD_FILTER);
        } else if (filterType === FilterType.MOMENT) {
          log(MY_LIFE_MOMENTS_IDS.MOMENT_FILTER.SET_FEELING_FILTER);
        } else if (filterType === FilterType.LIFE_TYPE) {
          log(MY_LIFE_MOMENTS_IDS.MOMENT_FILTER.SET_TAG_FILTER);
        }
        modals[filterType as keyof typeof modals]?.present();
      }
    },
    [modals],
  );

  // Add press handlers to the filter options
  const horizontalFilterOptions = useMemo(() => {
    const filterMapping = {
      0: FilterType.DATE,
      1: FilterType.MOMENT,
      2: FilterType.LIFE_TYPE,
    };

    return addFilterPressHandlersForButtons(
      baseHorizontalFilterOptions,
      filterMapping,
      handleFilterPress,
    );
  }, [baseHorizontalFilterOptions, handleFilterPress]);

  const token = useStoreState((state: StoreModel) => state.auth.token);

  // Use the API service to fetch posts
  const {
    data,
    isLoading: isLoadingPosts,
    error,
    refetch,
    isRefetching,
    isFetching,
  } = useGetLifeMomentPost({
    variables: buildAPIParams(deaduserID),
    enabled: !!token,
  });

  useEffect(() => {
    if (shouldRefetch) {
      setPage(1);
      setAllPosts([]);
      setTimeout(() => {
        void refetch();
      }, 0);
      resetRefetch();
    }
  }, [shouldRefetch, refetch, resetRefetch]);

  const isLoading = useMemo(() => {
    return isLoadingPosts || isRefetching || isFetching;
  }, [isLoadingPosts, isRefetching, isFetching]);

  // Update allPosts when data changes
  useEffect(() => {
    if (!data || isLoading) return;

    // Safely cast the items as LifeMomentItem[] (with type assertion)
    const newItems = data.items as unknown as LifeMomentItem[];
    // If it's the first page, replace all posts
    // Otherwise, append new items to existing posts
    setAllPosts(prev => {
      if (page === 1) {
        return newItems;
      } else {
        const all = [...prev, ...newItems];
        const map = new Map<number, LifeMomentItem>();
        all.forEach(item => map.set(item.id, item));
        return Array.from(map.values());
      }
    });
  }, [data, isLoading, page]);

  // Transform API data to posts - now return allPosts instead of just current page data
  const posts = useMemo((): LifeMomentItem[] => {
    return allPosts;
  }, [allPosts]);

  const totalPosts = data?.total_items || 0;

  // Load more posts (pagination)
  const loadMore = useCallback(() => {
    if (!isLoading && posts.length < totalPosts) {
      setPage(prev => prev + 1);
    }
  }, [isLoading, posts.length, totalPosts]);

  // Fetch when filters change
  useEffect(() => {
    setPage(1); // Reset to first page when filters change
    // setAllPosts([]); // Clear all posts when filters change
    refetch().catch(console.error);
  }, [currentFilters, refetch]);

  // Error handling
  useEffect(() => {
    createErrorHandler('life moments')(error);
  }, [error]);

  // Extend the handler functions to include modal dismissal
  const handleMomentSelectionWithDismiss = useCallback(
    (momentId: string[]) => {
      handleMomentSelection(momentId);
      lifeTypeModal.dismiss();
    },
    [handleMomentSelection, lifeTypeModal],
  );

  const removePost = useCallback((postId: number) => {
    setAllPosts(prev => prev.filter(item => item.id !== postId));
  }, []);

  return {
    // Models
    dateFilterModal,
    motionRateModal,
    lifeTypeModal,

    // Filter states
    dateFilter: currentFilters.dateFilter,
    momentFilter: currentFilters.momentFilter,
    selectedMoments: currentFilters.selectedMoments,
    minMotionRate: currentFilters.minMotionRate,
    maxMotionRate: currentFilters.maxMotionRate,
    selectedDateRang: currentFilters.selectedDateRang,

    // Filter setters
    setDateFilter,
    setMomentFilter,
    setSelectedMoments,

    // Action handlers
    handleMomentSelection: handleMomentSelectionWithDismiss,
    handleMotionRateChange,
    handleDateRangeChange,

    // Filter options
    momentFilterOptions,
    dateRangeOptions,
    horizontalFilterOptions,

    // Posts and loading state
    posts,
    isLoading,
    totalPosts,

    // Pagination
    loadMore,

    // Refresh functionality
    refresh: async () => {
      setPage(1);
      await refetch();
    },

    removePost,
  };
};
