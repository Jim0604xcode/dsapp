import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import { DraftPost, PostType, PLOType } from '@/viewModels/createpost/type';
import {
  addDraftEventListener,
  removeDraftEventListener,
  DRAFT_POST_TYPE,
  getDraftPostsByPostType,
} from '@/viewModels/createpost/draftService';
import { SvgImages } from '@/assets/images';

import { MoreOptionsMode, PostMode } from '@/viewModels/lifeflow/types';
import PostCard from '@/components/PostCard/PostCard';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import ListItem from '@/components/PersonalLifeOverviewChart/ListItem';

const MyDraftList = () => {
  const [drafts, setDrafts] = useState<DraftPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { postType } = useLocalSearchParams();

  const navigation = useNavigation();

  const postTypeArr: Array<PostType | PLOType> = useMemo<
    Array<PostType | PLOType>
  >(() => {
    return JSON.parse(postType as string) as Array<PostType | PLOType>;
  }, [postType]);

  const setNavigationOption = useCallback(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          title={translate('post.myDraftList.header')}
          titleAlignment="left"
          showBackButton={true}
        />
      ),
    });
  }, [navigation]);

  useEffect(() => {
    setNavigationOption();
  }, [setNavigationOption]);

  // Fetch all drafts
  const fetchDrafts = useCallback(async () => {
    setIsLoading(true);
    try {
      const draftPosts = await getDraftPostsByPostType(postTypeArr);
      setDrafts(draftPosts);
    } catch (error) {
      if (error instanceof Error) {
        console.error('Failed to fetch drafts:', error.message, error.stack);
      } else {
        console.error('Failed to fetch drafts:', error);
      }
    } finally {
      setIsLoading(false);
    }
  }, [postTypeArr, setDrafts, setIsLoading]);
  useEffect(() => {}, [drafts]);
  useEffect(() => {
    void fetchDrafts();
    // Subscribe to draftDeleted event
    const handleDraftFetch = () => {
      void fetchDrafts();
    };
    addDraftEventListener('draftDeleted', handleDraftFetch);
    addDraftEventListener('draftSaved', handleDraftFetch);

    return () => {
      removeDraftEventListener('draftDeleted', handleDraftFetch);
      removeDraftEventListener('draftSaved', handleDraftFetch);
    };
  }, [fetchDrafts]);

  const renderDraftItem: ({ item }: { item: DraftPost }) => JSX.Element = ({
    item,
  }) => {
    if (
      postTypeArr[0] === PLOType.VALUE_OF_LIFE ||
      postTypeArr[0] === PLOType.LIFE_INSIGHTS ||
      postTypeArr[0] === PLOType.EPITAPH
    ) {
      return (
        <ListItem
          key={item.id}
          i={item.id}
          pid={item.id}
          content={item.formValues.content || ''}
          readOnly={false}
          postTypeArr={postTypeArr as Array<PLOType>}
        />
      );
    } else {
      // Transform draft data to match PostCard expected props
      const postData: DRAFT_POST_TYPE = {
        id: item.id,
        title: item.formValues.title || '',
        content: item.formValues.content || '',
        images_url: item.formValues.photos?.map(photo => photo.uri) || [],
        videos_url: item.formValues.videos?.map(video => video.uri) || [],
        voices_url: item.formValues.voice ? [item.formValues.voice.uri] : [],
        start_date: item.formValues.startDate || '',
        end_date: item.formValues.endDate || '',
        motion_rate: item.formValues.motionRate || 0,
        post_type_code: item.subType || '',
        location: item.formValues.location || null,
        updated_at: item.lastUpdated,
        participants: item.formValues.participants || null,
        weather: item.formValues.weather || null,
        restaurant_name: item.formValues.restaurantName || null,
        food_name: item.formValues.foodName || null,
        academic_work_interest: item.formValues.academicWorkInterest || null,
        school_score: item.formValues.schoolScore || null,
        age: item.formValues.age ? parseInt(item.formValues.age) : null,
        // Add required fields for PostCard component
        postOwner: 'REQUESTER',
        shared_to_list: item.sharedToList ?? [],
        images_name: [],
        videos_name: [],
        voices_name: [],
      };

      return (
        <PostCard
          post={postData}
          postType={item.postType as PostType}
          optionMode={MoreOptionsMode.DRAFT}
          postMode={PostMode.DRAFT}
        />
      );
    }
  };

  return (
    <>
      <View style={styles.container}>
        {drafts.length === 0 && !isLoading ? (
          <View className="flex-1 justify-center items-center">
            <SvgImages.Calendar width={120} height={120} className="mb-4" />
            <Text className="text-lg font-base_500 text-textColors-secondary mb-2">
              {translate('post.myDraftList.emptyTitle')}
            </Text>
            <Text className="text-sm text-textColors-secondary text-center px-8">
              {translate('post.myDraftList.emptyDesc')}
            </Text>
          </View>
        ) : (
          <FlatList
            data={drafts}
            renderItem={renderDraftItem}
            keyExtractor={(item: DraftPost) => item.id.toString()}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F9FC',
  },
  listContent: {
    padding: 16,
  },
});

export default MyDraftList;
