import React, { useCallback } from 'react';
import { FlatList, View } from 'react-native';
import { Text } from '@/components/ui';

import { TouchableOpacity_ } from '../ui';
import { LifeMomentItem, MessageToYouItem } from '@/api/posts/types';
import PostCard from '../PostCard/PostCard';
import { PostType, SectionPostType } from '@/viewModels/createpost/type';
import { MoreOptionsMode } from '@/viewModels/lifeflow/types';
import { AntDesign } from '@expo/vector-icons';
import SkeletonLoading from '../SkeletonLoading/SkeletonLoading';
import { translate } from '@/lib';
import { HomeSectionKey } from '@/viewModels/createpost/type';
import { onReplyPressProps } from '@/viewModels/createReply/type';
import {
  SharedLifeExperiencesDataLifeMoment,
  SharedLifeExperiencesDataLifeTrajectory,
} from '@/api/home/types';

interface PostSectionProps {
  title: string;
  data:
    | LifeMomentItem[]
    | MessageToYouItem[]
    | SharedLifeExperiencesDataLifeMoment[]
    | SharedLifeExperiencesDataLifeTrajectory[];
  postType: SectionPostType;
  postKey: HomeSectionKey;
  onPress?: () => void;
  onReplyPress?: (props: onReplyPressProps) => void;
  isLoading?: boolean;
  isRefreshing?: boolean;
}

const PostSection: React.FC<PostSectionProps> = ({
  title,
  data,
  postType,
  postKey,
  onPress,
  onReplyPress,
  isLoading = false,
  isRefreshing = false,
}) => {
  const _onPress = () => {
    if (onPress) {
      onPress();
    }
  };

  const _onReplyPress = useCallback(
    (props: onReplyPressProps) => {
      if (onReplyPress) {
        onReplyPress({ ...props, replyHeader: title });
      }
    },
    [onReplyPress, title],
  );

  const renderEmptyPost = () => {
    return (
      <View className="items-center justify-center py-8 bg-white rounded-lg">
        <AntDesign name="inbox" size={40} color="#ccc" />
        <Text className="text-gray-400 text-base mt-2">
          {translate('home.postSection.empty')}
        </Text>

        <Text className="text-gray-300 text-sm mt-1">
          {translate('home.postSection.emptyDesc')}
        </Text>
      </View>
    );
  };

  const renderPost = useCallback(
    (
      item:
        | LifeMomentItem
        | MessageToYouItem
        | SharedLifeExperiencesDataLifeMoment
        | SharedLifeExperiencesDataLifeTrajectory,
    ) => {
      let _postType: PostType;

      if (postType === SectionPostType.LIFE_MOMENT_AND_LIFE_TRACK) {
        const sharedItem = item as
          | SharedLifeExperiencesDataLifeMoment
          | SharedLifeExperiencesDataLifeTrajectory;
        _postType = sharedItem.is_life_trajectory
          ? PostType.LIFE_TRACK
          : PostType.LIFE_MOMENT;
      } else if (postType === SectionPostType.LIFE_MOMENT) {
        _postType = PostType.LIFE_MOMENT;
      } else if (postType === SectionPostType.SAY_TO_YOU) {
        _postType = PostType.SAY_TO_YOU;
      } else {
        _postType = PostType.LIFE_MOMENT;
      }

      return (
        <PostCard
          post={item}
          postType={_postType}
          optionMode={MoreOptionsMode.VIEW_ONLY}
          fromHomePage={true}
          postKey={postKey}
          onReplyPress={_onReplyPress}
          // onImagePress={(idx: number, urls: string[]) =>
          //   onImagePress(idx, urls)
          // }
        />
      );
    },
    [postType, postKey, _onReplyPress],
  );

  return (
    <View className="mx-[16px] ">
      <View className="flex-row justify-between items-center my-[12px]">
        <Text className="text-base font-base_500 text-textColors-primary">
          {title}
        </Text>
        <TouchableOpacity_ onPress={_onPress}>
          <Text className="text-base font-base_500 text-primary-500">
            {translate('home.postSection.more')}
          </Text>
        </TouchableOpacity_>
      </View>
      {isLoading || isRefreshing ? (
        <View>
          {[1, 2, 3].map(i => (
            <SkeletonLoading key={i} isPostCard />
          ))}
        </View>
      ) : (
        <FlatList
          data={data}
          renderItem={({ item }) => renderPost(item)}
          keyExtractor={item => item.id.toString()}
          ListEmptyComponent={renderEmptyPost}
        />
      )}
    </View>
  );
};

export default React.memo(PostSection);
