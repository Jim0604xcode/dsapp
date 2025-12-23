import { useState, useCallback, useMemo, useRef } from 'react';
import {
  useGetSharedLifeMomentsAndLifeTracks,
  useGetMessagesToMe,
} from '@/api/posts/sharedPostsService';
import { MessageToYouItem } from '@/api';
import { PostType, SectionPostType } from '@/viewModels/createpost/type';
import { useLoading } from '@/constants/loadingContext';
import {
  SharedLifeExperiencesDataLifeMoment,
  SharedLifeExperiencesDataLifeTrajectory,
} from '@/api/home/types';

export interface PostItem {
  id: string | number;
  type: PostType;
  data:
    | MessageToYouItem
    | SharedLifeExperiencesDataLifeMoment
    | SharedLifeExperiencesDataLifeTrajectory;
}

interface LifeMomentsResponse {
  items:
    | SharedLifeExperiencesDataLifeMoment[]
    | SharedLifeExperiencesDataLifeTrajectory[];
  total_items: number;
}

interface MessagesToMeResponse {
  items: MessageToYouItem[];
  total_items: number;
}

export const useSharedPostsViewModel = (sectionPostType: SectionPostType) => {
  const { setLoading } = useLoading();
  const [page, setPage] = useState(1);
  const [searchText, setSearchText] = useState(''); // 新增 searchText 狀態
  const pageSize = 10;

  // 缓存上次数据，避免刷新时闪烁
  const prevLifeMomentsRef = useRef<LifeMomentsResponse | null>(null);
  const prevMessagesRef = useRef<MessagesToMeResponse | null>(null);

  // 存储累积的帖子数据
  const accumulatedPostsRef = useRef<PostItem[]>([]);

  // Fetch shared life moments
  const {
    data: lifeMomentsAndLifeTracksData,
    isLoading: isLoadingLifeMomentsAndLifeTracks,
    isFetching: isFetchingLifeMomentsAndLifeTracks,
    refetch: refetchLifeMomentsAndLifeTracks,
  } = useGetSharedLifeMomentsAndLifeTracks({
    variables: { page, page_size: pageSize, search_text: searchText },
    enabled: sectionPostType === SectionPostType.LIFE_MOMENT_AND_LIFE_TRACK,
  });

  // Fetch messages to me
  const {
    data: messagesToMeData,
    isLoading: isLoadingMessagesToMe,
    isFetching: isFetchingMessagesToMe,
    refetch: refetchMessagesToMe,
  } = useGetMessagesToMe({
    variables: { page, page_size: pageSize },
    enabled: sectionPostType === SectionPostType.SAY_TO_YOU,
  });

  if (lifeMomentsAndLifeTracksData && !isFetchingLifeMomentsAndLifeTracks) {
    prevLifeMomentsRef.current = lifeMomentsAndLifeTracksData;
  }

  if (messagesToMeData && !isFetchingMessagesToMe) {
    prevMessagesRef.current = messagesToMeData;
  }

  // Handle load more on scroll
  const handleLoadMore = useCallback(() => {
    const currentData =
      sectionPostType === SectionPostType.LIFE_MOMENT_AND_LIFE_TRACK
        ? lifeMomentsAndLifeTracksData
        : messagesToMeData;

    if (currentData && currentData.total_items > page * pageSize) {
      setPage(prevPage => prevPage + 1);
    }
  }, [
    sectionPostType,
    lifeMomentsAndLifeTracksData,
    messagesToMeData,
    page,
    pageSize,
  ]);

  // Refresh data
  const handleRefresh = useCallback(
    (search_text?: string) => {
      setLoading(true);
      // reset accumulated posts
      accumulatedPostsRef.current = [];
      // reset page
      setPage(1);
      setSearchText(search_text || '');
      console.log('handleRefresh', search_text);
      if (sectionPostType === SectionPostType.LIFE_MOMENT_AND_LIFE_TRACK) {
        void refetchLifeMomentsAndLifeTracks().then(() => {
          setLoading(false);
        }); // 直接調用 refetch，無需傳遞 variables
      } else {
        void refetchMessagesToMe().then(() => {
          setLoading(false);
        });
      }
    },
    [
      sectionPostType,
      refetchLifeMomentsAndLifeTracks,
      refetchMessagesToMe,
      setLoading,
    ],
  );

  // Combine data for display
  const posts = useMemo<PostItem[]>(() => {
    const currentLifeMoments =
      lifeMomentsAndLifeTracksData || prevLifeMomentsRef.current;
    const currentMessages = messagesToMeData || prevMessagesRef.current;

    let newPosts: PostItem[] = [];

    if (
      sectionPostType === SectionPostType.LIFE_MOMENT_AND_LIFE_TRACK &&
      currentLifeMoments
    ) {
      newPosts = currentLifeMoments.items.map(item => ({
        id: item.id,
        type: item.is_life_trajectory
          ? PostType.LIFE_TRACK
          : PostType.LIFE_MOMENT,
        data: item,
      }));
    } else if (
      sectionPostType === SectionPostType.SAY_TO_YOU &&
      currentMessages
    ) {
      newPosts = currentMessages.items.map((item: MessageToYouItem) => ({
        id: item.id,
        type: PostType.SAY_TO_YOU,
        data: item,
      }));
    }

    // if first page, replace data
    if (page === 1) {
      accumulatedPostsRef.current = newPosts;
    } else {
      // if load more, add new data to existing data
      // create a set to store existing IDs, avoid duplicate
      const existingIds = new Set(
        accumulatedPostsRef.current.map(post => post.id),
      );

      // filter new posts, and add to accumulated list
      const uniqueNewPosts = newPosts.filter(post => !existingIds.has(post.id));
      accumulatedPostsRef.current = [
        ...accumulatedPostsRef.current,
        ...uniqueNewPosts,
      ];
    }

    return accumulatedPostsRef.current;
  }, [sectionPostType, lifeMomentsAndLifeTracksData, messagesToMeData, page]);

  // Get loading state
  const isLoading = useMemo(() => {
    return sectionPostType === SectionPostType.LIFE_MOMENT_AND_LIFE_TRACK
      ? isLoadingLifeMomentsAndLifeTracks
      : isLoadingMessagesToMe;
  }, [
    sectionPostType,
    isLoadingLifeMomentsAndLifeTracks,
    isLoadingMessagesToMe,
  ]);

  // Get fetching state (for pagination)
  const isFetching = useMemo(() => {
    return sectionPostType === SectionPostType.LIFE_MOMENT_AND_LIFE_TRACK
      ? isFetchingLifeMomentsAndLifeTracks
      : isFetchingMessagesToMe;
  }, [
    sectionPostType,
    isFetchingLifeMomentsAndLifeTracks,
    isFetchingMessagesToMe,
  ]);

  // Check if there are more posts to load
  const hasMore = useMemo(() => {
    const currentData =
      sectionPostType === SectionPostType.LIFE_MOMENT_AND_LIFE_TRACK
        ? lifeMomentsAndLifeTracksData
        : messagesToMeData;

    return currentData ? currentData.total_items > page * pageSize : false;
  }, [
    sectionPostType,
    lifeMomentsAndLifeTracksData,
    messagesToMeData,
    page,
    pageSize,
  ]);

  return {
    posts,
    isLoading,
    isFetching,
    hasMore,
    handleLoadMore,
    handleRefresh,
  };
};
