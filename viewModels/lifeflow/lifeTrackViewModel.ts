import { useState, useCallback, useEffect, useMemo } from 'react';
import { useGetLifeTrajectoriesPost } from '@/api/posts/lifeFlowService';
import { useModal } from '@/components/ui';
import { useLifeFlowFilterLogic } from './lifeFlowFilterLogic';
import { LifeTrajectoryItem } from '@/api';
import { FilterType, PostSearchText, TabType } from './types';
import { createErrorHandler, addFilterPressHandlersForButtons } from './shared';
import { Actions, useStoreActions, useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import { MY_LIFE_MOMENTS_IDS } from '@/constants/buttonId/myLifeMoments';
import { log } from '@/analysis/analytics';
import { useLanguage } from '@/lib/i18n/LanguageContext';

export const useLifeTrackViewModel = (
  searchText: PostSearchText = null,
  deaduserID?: string | null,
) => {
  // Pagination state
  const [page, setPage] = useState(1);
  const { language } = useLanguage();
  // Store all posts from multiple pages
  const [allPosts, setAllPosts] = useState<LifeTrajectoryItem[]>([]);

  // Get filter logic from the extracted hook
  const {
    currentFilters,
    setDateFilter,
    setMomentFilter,
    handleMotionRateChange,
    handleDateRangeChange,
    handleLifeTrackSelection,
    buildAPIParams,
    lifeTrackFilterOptions,
    horizontalFilterOptions: baseHorizontalFilterOptions,
    dateRangeOptions,
  } = useLifeFlowFilterLogic(TabType.LIFE_TRACK, page, searchText, language);

  const shouldRefetch = useStoreState(
    (state: StoreModel) => state.apiRefetch.shouldTriggerLifeTrackRefetch,
  );
  const resetRefetch = useStoreActions(
    (actions: Actions<StoreModel>) => actions.apiRefetch.resetLifeTrackRefetch,
  );

  // Bottom sheet modals
  const dateFilterModal = useModal();
  const motionRateModal = useModal();
  const lifeTrackModal = useModal();

  // Map modals for more flexible handling
  const modals = useMemo(
    () => ({
      [FilterType.DATE]: dateFilterModal,
      [FilterType.MOMENT]: motionRateModal,
      [FilterType.LIFE_TRACK]: lifeTrackModal,
    }),
    [dateFilterModal, motionRateModal, lifeTrackModal],
  );

  // Handle filter button press
  const handleFilterPress = useCallback(
    (filterType: FilterType) => {
      if (filterType in modals) {
        if (filterType === FilterType.DATE) {
          log(MY_LIFE_MOMENTS_IDS.TRACK_FILTER.SET_PERIOD_FILTER);
        } else if (filterType === FilterType.MOMENT) {
          log(MY_LIFE_MOMENTS_IDS.TRACK_FILTER.SET_MOMENT_FILTER);
        } else if (filterType === FilterType.LIFE_TRACK) {
          log(MY_LIFE_MOMENTS_IDS.TRACK_FILTER.SET_TAG_FILTER);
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
      2: FilterType.LIFE_TRACK,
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
    isLoading: isLoadingLifeTrack,
    error,
    refetch,
    isRefetching,
    isFetching,
  } = useGetLifeTrajectoriesPost(
    // TabType.LIFE_TRACK,
    { variables: buildAPIParams(deaduserID), enabled: !!token },
  );

  const isLoading = useMemo(() => {
    return isLoadingLifeTrack || isRefetching || isFetching;
  }, [isLoadingLifeTrack, isRefetching, isFetching]);

  useEffect(() => {
    if (shouldRefetch) {
      void refetch();
      resetRefetch();
    }
  }, [shouldRefetch, refetch, resetRefetch]);

  // Update allPosts when data changes
  useEffect(() => {
    if (!data || isLoading) return;

    // Safely cast the items as LifeTrajectoryItem[] (with type assertion)
    const newItems = data.items as unknown as LifeTrajectoryItem[];

    // If it's the first page, replace all posts
    // Otherwise, append new items to existing posts
    setAllPosts(prev => {
      if (page === 1) {
        return newItems;
      } else {
        const all = [...prev, ...newItems];
        const map = new Map<number, LifeTrajectoryItem>();
        all.forEach(item => map.set(item.id, item));
        return Array.from(map.values());
      }
    });
  }, [data, isLoading, page]);

  // Transform API data to posts - now return allPosts instead of just current page data
  const posts = useMemo((): LifeTrajectoryItem[] => {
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
    createErrorHandler('life tracks')(error);
  }, [error]);

  // Extend the handler functions to include modal dismissal
  const handleLifeTrackSelectionWithDismiss = useCallback(
    (trackId: string[]) => {
      handleLifeTrackSelection(trackId);
      lifeTrackModal.dismiss();
    },
    [handleLifeTrackSelection, lifeTrackModal],
  );

  const removePost = useCallback((postId: number) => {
    setAllPosts(prev => prev.filter(item => item.id !== postId));
  }, []);

  return {
    // Models
    dateFilterModal,
    motionRateModal,
    lifeTrackModal,

    // Filter states
    dateFilter: currentFilters.dateFilter,
    selectedDateRang: currentFilters.selectedDateRang,
    selectedMoments: currentFilters.selectedMoments,
    minMotionRate: currentFilters.minMotionRate,
    maxMotionRate: currentFilters.maxMotionRate,

    // Filter setters
    setDateFilter,
    setMomentFilter,

    // Action handlers
    handleDateRangeChange,
    handleLifeTrackSelection: handleLifeTrackSelectionWithDismiss,
    handleMotionRateChange,

    // Filter options
    lifeTrackFilterOptions,
    dateRangeOptions,
    horizontalFilterOptions,

    // Posts and loading state
    posts,
    isLoading,
    totalPosts,

    // Pagination
    loadMore,

    // Refresh functionality
    refresh: () => {
      return refetch();
    },
    removePost,
  };
};
