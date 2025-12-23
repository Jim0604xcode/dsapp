import React, { useCallback, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  // RefreshControl,
  // ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from 'react-native';
import {
  useSharedPostsViewModel,
  PostItem,
} from '@/viewModels/sharedWithYouPost/sharedPostsViewModel';
import { colors, TouchableOpacity_ } from '@/components/ui';
import { PostType, SectionPostType } from '@/viewModels/createpost/type';
import { MoreOptionsMode } from '@/viewModels/lifeflow/types';
import { translate } from '@/lib';
import SearchHeader from '@/components/ui/SearchHeader';
import { useLifeFlowSearchViewModel } from '@/viewModels/lifeflow/useLifeFlowSearchViewModel';
import { Ionicons } from '@expo/vector-icons';
import { HomeSectionKey } from '@/viewModels/createpost/type';
import { onReplyPressProps } from '@/viewModels/createReply/type';
import { RefreshControl } from 'react-native-gesture-handler';
import LoadingOverlay from '@/components/LoadingOverlay';
import PostCard from '@/components/PostCard/PostCard';
import {
  useLocalSearchParams,
  useNavigation,
  useFocusEffect,
} from 'expo-router';
import { navigateToReplyPost } from '@/utils/navigation';
import {
  SharedLifeExperiencesDataLifeMoment,
  SharedLifeExperiencesDataLifeTrajectory,
} from '@/api/home/types';

const PostCardListingPage = () =>
  // postType: PostType;
  // onClose: () => void;
  // onReplyPress: (props: onReplyPressProps) => void;
  {
    const params = useLocalSearchParams();
    const navigation = useNavigation();
    const sectionPostType = useMemo(() => {
      const value = params?.sectionPostType;
      if (
        value === SectionPostType.SAY_TO_YOU ||
        value === SectionPostType.LIFE_MOMENT ||
        value === SectionPostType.LIFE_MOMENT_AND_LIFE_TRACK
      ) {
        return value as SectionPostType;
      }
      return SectionPostType.LIFE_MOMENT;
    }, [params]);

    const {
      searchText,
      setSearchText,
      isFocusedSearch,
      setIsFocusedSearch,
      searchInputRef,
      handleSearch,
      isShowSearchView,
      searchHistory,
      clearAllHistory,
      handleHistoryItemPress,
      removeSearchItem,
    } = useLifeFlowSearchViewModel(false);
    const {
      posts,
      isLoading,
      isFetching,
      hasMore,
      handleLoadMore,
      handleRefresh,
    } = useSharedPostsViewModel(sectionPostType);

    useEffect(() => {
      navigation.setOptions({
        headerShown: false,
      });
    }, [navigation]);

    const onClose = useCallback(() => {
      navigation.goBack?.();
    }, [navigation]);

    const onReplyPress = useCallback((props: onReplyPressProps) => {
      navigateToReplyPost(props);
    }, []);

    const getHeaderTitle = useCallback(() => {
      if (sectionPostType === SectionPostType.SAY_TO_YOU) {
        return translate('post.postCardListingPage.headerSayToYou');
      }
      return translate('post.postCardListingPage.header');
    }, [sectionPostType]);

    // Render each post item
    const renderItem = useCallback(
      ({ item }: { item: PostItem }) => {
        let postType: PostType;
        if (sectionPostType === SectionPostType.LIFE_MOMENT_AND_LIFE_TRACK) {
          const lifeItem = item.data as
            | SharedLifeExperiencesDataLifeTrajectory
            | SharedLifeExperiencesDataLifeMoment;
          postType = lifeItem.is_life_trajectory
            ? PostType.LIFE_TRACK
            : PostType.LIFE_MOMENT;
        } else {
          postType = item.type;
        }
        return (
          <PostCard
            post={item.data}
            postType={postType}
            postKey={
              item.type === PostType.SAY_TO_YOU
                ? HomeSectionKey.MSG_TO_ME
                : HomeSectionKey.SHARED_LIFE_MOMENTS
            }
            optionMode={MoreOptionsMode.VIEW_ONLY}
            onReplyPress={() =>
              onReplyPress({
                post: item.data,
                postType,
                replyHeader: getHeaderTitle(),
              })
            }
          />
        );
      },
      [sectionPostType, onReplyPress, getHeaderTitle],
    );

    // Render loading state
    // const renderFooter = () => {
    //   if (!isFetching || !hasMore) return null;
    //   return (
    //     <View style={styles.footerLoader}>
    //       <ActivityIndicator size="small" color={colors.primary[500]} />
    //     </View>
    //   );
    // };

    // Render empty state
    // const renderEmpty = () => {
    //   if (isLoading)
    //     return <ActivityIndicator size="small" color={colors.primary[500]} />;
    //   return (
    //     <View style={styles.emptyContainer}>
    //       <Text style={styles.emptyText}>
    //         {translate('post.postCardListingPage.empty')}
    //       </Text>
    //     </View>
    //   );
    // };

    const handleRefreshLifeMomentPosts = useCallback(() => {
      handleRefresh(searchText || '');
    }, [searchText, handleRefresh]);

    useFocusEffect(
      useCallback(() => {
        handleRefreshLifeMomentPosts();
      }, [handleRefreshLifeMomentPosts]),
    );

    const searchingView = useMemo(() => {
      return (
        <View className="flex-1 ">
          {searchHistory.length > 0 && (
            <View className="flex-row justify-between items-center p-4 bg-white">
              <Text className="text-lg font-bold_700 text-textColors-primary">
                {translate('post.lifeFlowSearch.recent')}
              </Text>
              <TouchableOpacity_
                onPress={clearAllHistory}
                // eventId={SEARCH_IDS.DELETE_ALL_SEARCHES}
              >
                <Text className="text-base font-base_500 text-primary-500">
                  {translate('post.lifeFlowSearch.clearAll')}
                </Text>
              </TouchableOpacity_>
            </View>
          )}
          <ScrollView className="flex-1">
            {searchHistory.map(item => (
              <TouchableOpacity
                key={item.id}
                className="flex-row justify-between items-center p-4 border-b border-grey-100 bg-white"
                onPress={() => handleHistoryItemPress(item.text)}>
                <View className="flex-row items-center gap-2">
                  <Text className="text-base text-textColors-primary font-base_500">
                    {item.text}
                  </Text>
                </View>
                <TouchableOpacity_
                  onPress={() => removeSearchItem(item.id)}
                  // eventId={SEARCH_IDS.DELETE_SEARCH}
                >
                  <Ionicons name="close" size={20} color={colors.grey[300]} />
                </TouchableOpacity_>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      );
    }, [
      searchHistory,
      clearAllHistory,
      handleHistoryItemPress,
      removeSearchItem,
    ]);

    return (
      <View style={styles.container}>
        <LoadingOverlay
          // backgroundColor="transparent"
          visible={isLoading || isFetching}
          // text={'Loading...'}
        />
        <SearchHeader
          customBackFunction={onClose}
          showBackButton={true}
          onSearchChange={text => {
            setSearchText(text);
            if (text === '') {
              setIsFocusedSearch(true);
            }
          }}
          onSearchSubmit={() => {
            handleSearch();
            handleRefreshLifeMomentPosts();
          }}
          onClearSearch={() => {
            setSearchText('');
            setIsFocusedSearch(true);
          }}
          isFocused={isFocusedSearch}
          setIsFocused={setIsFocusedSearch}
          searchText={searchText || ''}
          inputRef={searchInputRef as unknown as React.RefObject<TextInput>}
        />

        {isShowSearchView && searchingView}
        {!isShowSearchView && (
          <FlatList
            data={posts}
            renderItem={renderItem}
            keyExtractor={item => `${sectionPostType}-${item.id}`}
            contentContainerStyle={styles.flatListContent}
            refreshing={isLoading}
            refreshControl={
              <RefreshControl
                refreshing={isLoading}
                onRefresh={handleRefresh}
              />
            }
            onEndReached={hasMore ? handleLoadMore : null}
            onEndReachedThreshold={0.3}
            // ListFooterComponent={renderFooter}
            // ListEmptyComponent={renderEmpty}
            removeClippedSubviews={false}
            maxToRenderPerBatch={10}
            windowSize={5}
            updateCellsBatchingPeriod={50}
          />
        )}
      </View>
    );
  };

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F1F0',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: colors.primary[500],
  },
  tabText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.grey[500],
  },
  activeTabText: {
    color: colors.primary[500],
    fontWeight: '600',
  },
  flatListContent: {
    padding: 16,
    paddingBottom: 24,
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: colors.grey[500],
  },
});

export default PostCardListingPage;
