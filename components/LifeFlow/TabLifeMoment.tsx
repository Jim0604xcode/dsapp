import React, { useMemo, useCallback } from 'react';
import { StyleSheet, View as RNView, ActivityIndicator } from 'react-native';
import AnimatedHeaderFlatList from '@/components/AnimatedHeaderList/AnimatedHeaderFlatList';
import PostCard from '@/components/PostCard/PostCard';
import { navigateToReplyPost } from '@/utils/navigation';
import { Text } from '@/components/ui';
import HorizontalFilterBar from '@/components/ui/HorizontalFilterBar';
import { useLifeMomentViewModel } from '@/viewModels/lifeflow/lifeMomentViewModel';
import MotionRangeBottomSheet from '@/components/MotionRangeBottomSheet';
import PostTypeFilterBottomSheet from '@/components/PostFilterBottomSheet/PostTypeFilterBottomSheet';
import PostDateRangeSelector from '@/components/PostDateFilterBottomSheet/PostDateRangeSelector';
import { LifeMomentItem } from '@/api';
import { PostType } from '@/viewModels/createpost/type';
import { MoreOptionsMode, PostSearchText } from '@/viewModels/lifeflow/types';
import { translate } from '@/lib';
import { HomeSectionKey } from '@/viewModels/createpost/type';

interface TabLifeMomentProps {
  postType: PostType;
  searchText?: PostSearchText;
  deaduserID?: string | null;
}

const TabLifeMoment = React.memo(
  ({ postType, searchText, deaduserID }: TabLifeMomentProps) => {
    const {
      dateFilterModal,
      motionRateModal,
      lifeTypeModal,
      dateFilter,
      minMotionRate,
      maxMotionRate,
      selectedDateRang,
      momentFilterOptions,
      dateRangeOptions,
      horizontalFilterOptions,
      handleMotionRateChange,
      handleDateRangeChange,
      handleMomentSelection,
      setDateFilter,
      posts,
      isLoading,
      refresh,
      loadMore,
      totalPosts,
      removePost,
    } = useLifeMomentViewModel(searchText, deaduserID);

    const handleDeleteSuccess = useCallback(
      (postId: number) => {
        removePost(postId);
      },
      [removePost],
    );

    // Handle refresh - 使用刷新函数但不清空数据
    const handleRefresh = useCallback(async () => {
      await refresh();
    }, [refresh]);

    // Memoize the item renderer function
    const renderPost = useCallback(
      ({ item }: { item: LifeMomentItem }) => (
        <PostCard
          post={item}
          postType={postType}
          optionMode={
            deaduserID ? MoreOptionsMode.VIEW_ONLY : MoreOptionsMode.EDIT
          }
          postKey={HomeSectionKey.MY_LIFE_MOMENTS}
          onReplyPress={() => {
            if (item.total_replies > 0) {
              navigateToReplyPost({
                post: item,
                postType,
                replyHeader: translate('post.lifeFlow.headerTitle'),
                postOptionMode: deaduserID
                  ? MoreOptionsMode.VIEW_ONLY
                  : MoreOptionsMode.EDIT,
                forDeadUser: !!deaduserID,
              });
            }
          }}
          onDeleteSuccess={handleDeleteSuccess}
          forDeadUser={!!deaduserID}
        />
      ),
      [postType, deaduserID, handleDeleteSuccess],
    );

    // Memoize the filter bar component
    const renderSecondaryFilters = useMemo(
      () => (
        <HorizontalFilterBar
          key="tabLifeMomentHorizontalFilterBar"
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
              ? translate('post.tabLifeMoment.loading')
              : translate('post.tabLifeMoment.empty')}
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
      if (
        posts &&
        posts.length > 0 &&
        posts.length < totalPosts &&
        !isLoading
      ) {
        loadMore();
      }
    }, [loadMore, totalPosts, isLoading, posts]);

    return (
      <>
        <AnimatedHeaderFlatList
          data={posts}
          renderItem={renderPost}
          headerComponent={renderSecondaryFilters}
          onRefresh={handleRefresh}
          keyExtractor={(item: LifeMomentItem, index) =>
            `life_moment-${item.id || index}`
          }
          refreshing={isLoading}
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
        />

        <MotionRangeBottomSheet
          bottomSheetModalRef={motionRateModal.ref}
          minMotionRate={minMotionRate}
          maxMotionRate={maxMotionRate}
          onConfirm={handleMotionRateChange}
        />

        {momentFilterOptions && (
          <PostTypeFilterBottomSheet
            bottomSheetModalRef={lifeTypeModal.ref}
            initialCategories={momentFilterOptions}
            submitFilter={handleMomentSelection}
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
TabLifeMoment.displayName = 'TabLifeMoment';
export default TabLifeMoment;
