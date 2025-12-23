import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';

import { Text } from '@/components/ui';
import { BottomSheetModal, BottomSheetView } from '@gorhom/bottom-sheet';
import PostCard from '@/components/PostCard/PostCard';
import { useGetMyLifeMomentsByIds } from '@/api/myLifeChart/myLifeChartServices';
import { MoreOptionsMode } from '@/viewModels/lifeflow/types';
import { HomeSectionKey, PostType } from '@/viewModels/createpost/type';
import { translate } from '@/lib';
import { useLocalSearchParams } from 'expo-router';
import { onReplyPressProps } from '@/viewModels/createReply/type';

interface Props {
  bottomSheetRef: React.RefObject<BottomSheetModal>;
  postIds: (number | string)[];
  snapPoints: string[];
  onReplyPress?: (props: onReplyPressProps) => void;
}

export const PostsBottomSheet: React.FC<Props> = ({
  bottomSheetRef,
  postIds,
  snapPoints,
  onReplyPress,
}) => {
  const { deaduserID } = useLocalSearchParams();

  const { data, isLoading } = useGetMyLifeMomentsByIds({
    variables: {
      post_ids: postIds,
      page: 1,
      page_size: 20,
      deaduserID: deaduserID as string | null,
    },
  });
  const posts = data?.items || [];

  return (
    <BottomSheetModal
      ref={bottomSheetRef}
      index={0}
      snapPoints={snapPoints}
      backgroundStyle={{
        backgroundColor: 'white',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
      }}
      animationConfigs={{
        duration: 300,
      }}
      handleIndicatorStyle={{ backgroundColor: '#CCCCCC', width: 40 }}
      enablePanDownToClose={false}
      enableContentPanningGesture={true}
      enableHandlePanningGesture={true}>
      <BottomSheetView style={{ flex: 1, height: '100%', paddingTop: 8 }}>
        <View
          style={{
            alignItems: 'center',
            paddingBottom: 16,
          }}>
          <Text style={{ fontWeight: 'bold', fontSize: 16 }}>
            {translate('myLifeChart.postsBottomSheet.title', {
              count: postIds.length,
            })}
          </Text>
        </View>

        <View>
          {!postIds || postIds.length === 0 ? (
            <View
              style={{ alignItems: 'center', marginTop: 32, height: '90%' }}>
              <Text style={{ color: '#888' }}>
                {translate('myLifeChart.postsBottomSheet.empty')}
              </Text>
            </View>
          ) : isLoading ? (
            <View
              style={{ alignItems: 'center', marginTop: 32, height: '90%' }}>
              <ActivityIndicator size="large" color="#FF6B6B" />
              <Text style={{ color: '#888', marginTop: 8 }}>
                {translate('myLifeChart.postsBottomSheet.loading')}
              </Text>
            </View>
          ) : (
            <FlatList
              data={posts}
              keyExtractor={item => item.id.toString()}
              renderItem={({ item }) => (
                <PostCard
                  post={item}
                  optionMode={MoreOptionsMode.VIEW_ONLY}
                  postType={PostType.LIFE_MOMENT}
                  postKey={HomeSectionKey.MY_LIFE_MOMENTS}
                  inBottomSheet={true}
                  onReplyPress={
                    onReplyPress &&
                    (() =>
                      onReplyPress({
                        post: item,
                        postType: PostType.LIFE_MOMENT,
                        replyHeader: translate(
                          'post.postCard.lifeChartHeaderTitle',
                        ),
                        forDeadUser: !!deaduserID,
                      }))
                  }
                  forDeadUser={!!deaduserID}
                />
              )}
              contentContainerStyle={{
                paddingBottom: 32,
                marginHorizontal: 8,
                paddingTop: 8,
              }}
            />
          )}
        </View>
      </BottomSheetView>
    </BottomSheetModal>
  );
};
