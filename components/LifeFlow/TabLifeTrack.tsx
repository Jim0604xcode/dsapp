import React, { useMemo, useCallback } from 'react';
import { StyleSheet, View as RNView, ActivityIndicator } from 'react-native';
import AnimatedHeaderFlatList from '@/components/AnimatedHeaderList/AnimatedHeaderFlatList';
import PostCard from '@/components/PostCard/PostCard';
import { Text } from '@/components/ui';
import HorizontalFilterBar from '@/components/ui/HorizontalFilterBar';
import { useLifeTrackViewModel } from '@/viewModels/lifeflow/lifeTrackViewModel';
import PostDateRangeSelector from '@/components/PostDateFilterBottomSheet/PostDateRangeSelector';
import LifeTrackFilterBottomSheet from '@/components/PostFilterBottomSheet/LifeTrackFilterBottomSheet';
import { LifeTrajectoryItem } from '@/api';
import MotionRangeBottomSheet from '@/components/MotionRangeBottomSheet';
import { PostType } from '@/viewModels/createpost/type';
import { MoreOptionsMode, PostSearchText } from '@/viewModels/lifeflow/types';
import { translate } from '@/lib';
import moment from 'moment';

interface TabLifeTrackProps {
  postType: PostType;
  searchText?: PostSearchText;
  deaduserID?: string | null;
}

const TabLifeTrack = React.memo(
  ({ postType, searchText, deaduserID }: TabLifeTrackProps) => {
    const {
      dateFilterModal,
      lifeTrackModal,
      dateFilter,
      selectedDateRang,
      lifeTrackFilterOptions,
      dateRangeOptions,
      horizontalFilterOptions,
      handleDateRangeChange,
      handleLifeTrackSelection,
      setDateFilter,
      posts,
      isLoading,
      refresh,
      motionRateModal,
      minMotionRate,
      maxMotionRate,
      handleMotionRateChange,
      loadMore,
      totalPosts,
      removePost,
    } = useLifeTrackViewModel(searchText, deaduserID);

    const handleDeleteSuccess = useCallback(
      (postId: number) => {
        removePost(postId);
      },
      [removePost],
    );

    // Handle refresh
    const handleRefresh = useCallback(async () => {
      await refresh();
    }, [refresh]);

    // Memoize the item renderer function
    const renderPost = useCallback(
      ({ item }: { item: LifeTrajectoryItem }) => (
        <PostCard
          post={item}
          postType={postType}
          optionMode={
            deaduserID ? MoreOptionsMode.VIEW_ONLY : MoreOptionsMode.EDIT
          }
          onDeleteSuccess={handleDeleteSuccess}
        />
      ),
      [postType, deaduserID, handleDeleteSuccess],
    );

    // Memoize the filter bar component
    const renderSecondaryFilters = useMemo(
      () => (
        <HorizontalFilterBar
          key="tabLifeTrackHorizontalFilterBar"
          filters={horizontalFilterOptions}
        />
      ),
      [horizontalFilterOptions],
    );

    // Memoize the empty list component
    const EmptyListComponent = useMemo(
      () => (
        <RNView style={styles.emptyContainer}>
          <Text className="text-base text-grey-400">
            {isLoading
              ? translate('post.tabLifeTrack.loading')
              : translate('post.tabLifeTrack.empty')}
          </Text>
        </RNView>
      ),
      [isLoading],
    );

    // Memoize the footer component to show loading indicator when loading more
    const FooterComponent = useCallback(() => {
      if (posts.length === 0 || posts.length >= totalPosts) {
        return null;
      }
      return (
        <RNView style={styles.footerContainer}>
          <ActivityIndicator size="small" color="#888" />
        </RNView>
      );
    }, [posts.length, totalPosts]);

    // Handle end reached to load more data
    const handleEndReached = useCallback(() => {
      if (posts.length < totalPosts && !isLoading) {
        loadMore();
      }
    }, [loadMore, posts.length, totalPosts, isLoading]);

    return (
      <>
        <AnimatedHeaderFlatList
          data={posts}
          renderItem={renderPost}
          headerComponent={renderSecondaryFilters}
          onRefresh={handleRefresh}
          keyExtractor={(item: LifeTrajectoryItem, index) =>
            `life_track-${item.id || index}`
          }
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={EmptyListComponent}
          ListFooterComponent={<FooterComponent />}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.3}
        />

        <PostDateRangeSelector
          bottomSheetModalRef={dateFilterModal.ref}
          dateRangeOptions={dateRangeOptions}
          onApply={handleDateRangeChange}
          startDate={selectedDateRang.startDate}
          endDate={selectedDateRang.endDate}
          selectedOption={dateFilter}
          setSelectedOption={setDateFilter}
          minimumDate={moment().subtract(100, 'years').toDate()}
        />

        <MotionRangeBottomSheet
          bottomSheetModalRef={motionRateModal.ref}
          minMotionRate={minMotionRate}
          maxMotionRate={maxMotionRate}
          onConfirm={handleMotionRateChange}
        />

        {lifeTrackFilterOptions && (
          <LifeTrackFilterBottomSheet
            bottomSheetModalRef={lifeTrackModal.ref}
            initialCategories={lifeTrackFilterOptions}
            submitFilter={handleLifeTrackSelection}
          />
        )}
      </>
    );
  },
);

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 10,
    paddingBottom: 200,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  footerContainer: {
    padding: 20,
    alignItems: 'center',
  },
});
TabLifeTrack.displayName = 'TabLifeTrack';
export default TabLifeTrack;
