import React, { useMemo, useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  Dimensions,
  TextLayoutEventData,
  NativeSyntheticEvent,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import VideoPlayer from '@/components/VideoPlayer';
import VoiceMessagePlayer from '@/components/VoiceMessagePlayer';
import { usePostCardModel } from '@/viewModels/postcard/postCardModel';
import { colors, Image } from '../ui';
import TouchableOpacity_ from '../ui/TouchableOpacity';
import { SvgImages } from '@/assets/images';
import { LifeMomentItem, LifeTrajectoryItem, MessageToYouItem } from '@/api';
import SelectOptionListBottomSheet from '../SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import PostInfoBottomSheet from '../PostInfoBottomSheet/PostInfoBottomSheet';
import { MoreOptionsMode, PostMode } from '@/viewModels/lifeflow/types';
import { PostType } from '@/viewModels/createpost/type';
import { HomeSectionKey } from '@/viewModels/createpost/type';
import { onReplyPressProps } from '@/viewModels/createReply/type';
import { useImageFullScreen } from '@/providers/ImageFullScreenProvider';
import { translate } from '@/lib';
import { FlatList as GestureFlatList } from 'react-native-gesture-handler';
import HyperLinkDetect from '../HyperLinkDetect';
import AIFeedback from '@/components/PostCard/AIFeedback';
import {
  AIFeedbackStatus,
  generateAIFeedbackForLifeMoment,
} from '@/api/ai_feedback';
import { AIFeedbackLang } from '@/api/ai_feedback/types';
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_PADDING = 16 * 2;
const CONTAINER_WIDTH = SCREEN_WIDTH - CARD_PADDING;

interface PostCardProps {
  post: LifeMomentItem | LifeTrajectoryItem | MessageToYouItem;
  postType: PostType;
  postKey?: HomeSectionKey;
  optionMode?: MoreOptionsMode;
  postMode?: PostMode;
  fromHomePage?: boolean;
  onDeleteSuccess?: (postId: number) => void; // 新增
  onReplyPress?: (props: onReplyPressProps) => void;
  forReply?: boolean;
  inBottomSheet?: boolean; // Indicate if the PostCard is rendered inside a MyLifeChart PostsBottomSheet
  forDeadUser?: boolean;
}

const PostCard = ({
  post,
  postType,
  postKey,
  optionMode = MoreOptionsMode.EDIT,
  postMode = PostMode.NORMAL,
  fromHomePage = false,
  onDeleteSuccess,
  onReplyPress,
  forReply = false,
  inBottomSheet = false,
  forDeadUser = false,
}: PostCardProps) => {
  const {
    getPostOptions,
    postOptionsBottomSheetRef,
    openPostOptionsBottomSheet,
    openPostInfoBottomSheet,
    postInfoBottomSheetRef,
    userInfo,
    postInfo,
  } = usePostCardModel(
    post,
    postType,
    postMode,
    optionMode,
    fromHomePage,
    onDeleteSuccess,
  );
  const postContent = useMemo(() => {
    return post.content || '';
  }, [post.content]);

  const { openImagePreview } = useImageFullScreen();
  // Separated media arrays
  const imageItems = post.images_url;
  const videoItems = post.videos_url;

  const getImageWidth = (count: number) => {
    if (count === 1) return CONTAINER_WIDTH - 36;
    if (count === 2) return (CONTAINER_WIDTH - 48) / 2;
    if (count > 3) return CONTAINER_WIDTH / 2 - 5;
    return CONTAINER_WIDTH / 2.5;
  };

  const getVideoWidth = (count: number) => {
    if (count === 1) return CONTAINER_WIDTH - 36;
    if (count === 2) return (CONTAINER_WIDTH - 48) / 2;
    if (count > 3) return CONTAINER_WIDTH / 2 - 5;
    return CONTAINER_WIDTH / 2.5;
  };

  const handleImagePress = (index: number) => {
    openImagePreview({
      images: imageItems,
      initialIndex: index,
    });
  };

  const renderMoreOptionsIcon = useMemo(() => {
    if (optionMode === MoreOptionsMode.VIEW_ONLY && !fromHomePage) {
      return (
        <TouchableOpacity_ onPress={() => openPostInfoBottomSheet()}>
          <SvgImages.InfoIcon fill={colors.grey[500]} width={20} height={20} />
        </TouchableOpacity_>
      );
    }
    return (
      <TouchableOpacity_ onPress={() => openPostOptionsBottomSheet()}>
        <Ionicons
          name="ellipsis-horizontal"
          size={20}
          color={colors.textColors.secondary}
        />
      </TouchableOpacity_>
    );
  }, [
    optionMode,
    fromHomePage,
    openPostOptionsBottomSheet,
    openPostInfoBottomSheet,
  ]);
  // Render image item
  const renderImageItem = ({
    item,
    index,
  }: {
    item: string;
    index: number;
  }) => {
    const itemWidth = getImageWidth(imageItems.length);
    return (
      <TouchableOpacity_
        onPress={() => handleImagePress(index)}
        className="relative"
        style={{
          width: itemWidth,
          height: itemWidth,
          marginRight: 12,
        }}>
        <Image
          source={{ uri: item }}
          className=" rounded-lg"
          // resizeMode={imageMode}
          style={{
            width: itemWidth,
            height: itemWidth,
          }}
        />
      </TouchableOpacity_>
    );
  };

  // Render video item
  const renderVideoItem = ({ item }: { item: string }) => {
    const itemWidth = getVideoWidth(videoItems.length);
    return (
      <View
        style={{
          width: itemWidth,
          height: itemWidth / 2,
          marginRight: 12,
        }}>
        <VideoPlayer uri={item} />
      </View>
    );
  };

  /**
   * Render replies item
   * base on the
   *  post type: [PostType.LIFE_MOMENT|PostType.LIFE_TRACK|PostType.SAY_TO_YOU] and
   *  postKey: HomeSectionKey.MY_LIFE_MOMENTS | SHARED_LIFE_MOMENTS | MSG_TO_ME
   * to decide how to render the number of replies
   *
   * life flow in tab life moment or in teb life trajectories
   * postType: PostType.LIFE_TRACK | PostType.LIFE_MOMENT
   *
   * no reply for deleted account as well
   */
  const renderRepliesInfo = () => {
    if (
      // postType === PostType.LIFE_TRACK ||
      post.postOwner === 'DELETED_ACCOUNT_USER' ||
      forDeadUser
    ) {
      return <></>;
    } else if (
      postType === PostType.LIFE_MOMENT ||
      postType === PostType.LIFE_TRACK
    ) {
      if (
        (postKey == HomeSectionKey.MY_LIFE_MOMENTS ||
          postKey == HomeSectionKey.SHARED_LIFE_MOMENTS) &&
        post.total_replies == 0 &&
        post.shared_to_list &&
        post.shared_to_list.length > 0
      ) {
        return (
          <View className="flex flex-row justify-end">
            <Text className="text-sm font-base_400 text-textColors-secondary">
              {translate('post.postCard.noReply')}
            </Text>
          </View>
        );
      }
      if (
        postKey == HomeSectionKey.MY_LIFE_MOMENTS &&
        post.shared_to_list &&
        post.shared_to_list.length == 0
      ) {
        return (
          <View className="flex flex-row justify-end">
            <Text className="text-sm font-base_400 text-textColors-secondary">
              {translate('post.postCard.notShared')}
            </Text>
          </View>
        );
      }
      if (postKey === HomeSectionKey.SHARED_LIFE_MOMENTS) {
        return (
          <View className="flex flex-row justify-end">
            <TouchableOpacity_
              className="self-start bg-blue-100 rounded-full px-3 py-1"
              onPress={() =>
                onReplyPress?.({
                  post,
                  postType,
                  postOptionMode: optionMode,
                  fromHomePage,
                })
              }>
              <Text className="text-xs text-blue-700">
                {post.shared_replies_count > 0
                  ? translate('post.postCard.numOfReplies', {
                      count: post.shared_replies_count,
                    })
                  : translate('post.postCard.Response')}
              </Text>
            </TouchableOpacity_>
          </View>
        );
      } else if (post.shared_to_list && post.shared_to_list.length > 0) {
        return (
          <View className="flex flex-row justify-end">
            <TouchableOpacity_
              className="self-start bg-blue-100 rounded-full px-3 py-1"
              onPress={() =>
                onReplyPress?.({
                  post,
                  postType,
                  postOptionMode: optionMode,
                  fromHomePage,
                })
              }>
              <Text className="text-xs text-blue-700">
                {translate('post.postCard.numOfReplies', {
                  count: post.total_replies,
                })}
              </Text>
            </TouchableOpacity_>
          </View>
        );
      } else {
        return (
          <View className="flex flex-row justify-end">
            <TouchableOpacity_
              className="self-start bg-blue-100 rounded-full px-3 py-1"
              onPress={() =>
                onReplyPress?.({
                  post,
                  postType,
                  postOptionMode: optionMode,
                  fromHomePage,
                })
              }>
              <Text className="text-xs text-blue-700">
                {translate('post.postCard.notShared')}
              </Text>
            </TouchableOpacity_>
          </View>
        );
      }
    } else if (postType === PostType.SAY_TO_YOU) {
      // if the post is send to me, postKey === HomeSectionKey.MSG_TO_ME, then should cheat it as friends' life moment
      if (postKey === HomeSectionKey.MSG_TO_ME) {
        return (
          <View className="flex flex-row justify-end">
            <TouchableOpacity_
              className="self-start bg-blue-100 rounded-full px-3 py-1"
              onPress={() =>
                onReplyPress?.({
                  post,
                  postType,
                  postOptionMode: optionMode,
                  fromHomePage,
                })
              }>
              <Text className="text-xs text-blue-700">
                {post.shared_replies_count === undefined ||
                post.shared_replies_count === 0
                  ? translate('post.postCard.Response')
                  : translate('post.postCard.numOfReplies', {
                      count: post.shared_replies_count,
                    })}
              </Text>
            </TouchableOpacity_>
          </View>
        );
      } else {
        // otherwise assume the post is wrote by the user
        if (post.shared_to_list && post.shared_to_list.length == 0) {
          return (
            <View className="flex flex-row justify-end">
              <Text className="text-sm font-base_400 text-textColors-secondary">
                {translate('post.postCard.notShared')}
              </Text>
            </View>
          );
        }
        return (
          <View className="flex flex-row justify-end">
            <TouchableOpacity_
              className="self-start bg-blue-100 rounded-full px-3 py-1"
              onPress={() =>
                onReplyPress?.({
                  post,
                  postType,
                  postOptionMode: optionMode,
                  fromHomePage,
                })
              }>
              <Text className="text-xs text-blue-700">
                {post.total_replies === undefined || post.total_replies === 0
                  ? translate('post.postCard.Response')
                  : translate('post.postCard.numOfReplies', {
                      count: post.total_replies,
                    })}
              </Text>
            </TouchableOpacity_>
          </View>
        );
      }
    }
    return null;
  };

  // Common components for the PostCard sub-info section
  const MoodBadge = () => (
    <View className="flex-row items-center justify-center text-center border border-gray-300 rounded-full px-1">
      <postInfo.moodIcon width={14} height={14} className="mx-0.5" />
      <Text className="text-xs font-base_400 text-gray-500 text-center pb-0.5">
        {postInfo.motionRate}
      </Text>
    </View>
  );

  const TypeIcon = () => (
    <postInfo.postTypeIcon width={12} height={12} className="mx-[4px]" />
  );

  // 顯示主資訊文字
  const InfoText = ({
    text,
    highlight,
  }: {
    text: string;
    highlight?: boolean;
  }) => (
    <HyperLinkDetect
      content={text}
      contentClassName={`text-sm font-base_400 ${highlight ? 'text-[#FF9202]' : 'text-textColors-secondary'}`}
      contentStyle={{ flexShrink: 1, flexWrap: 'wrap' }}
    />
  );

  const [showAll, setShowAll] = useState(false);
  const [allLines, setAllLines] = useState<string[]>([]);
  const [shouldShowExpand, setShouldShowExpand] = useState(false);
  const [aiFeedbackLoading, setAiFeedbackLoading] = useState(false);
  const [aiFeedbackError, setAiFeedbackError] = useState<string | null>(null);
  const [updatedAiFeedbackContent, setUpdatedAiFeedbackContent] = useState<
    string | null
  >(null);
  const [updatedAiFeedbackStatus, setUpdatedAiFeedbackStatus] =
    useState<AIFeedbackStatus | null>(null);
  const [updatedAiFeedbackHotline, setUpdatedAiFeedbackHotline] =
    useState<boolean>(false);
  const [updatedAiFeedbackLang, setUpdatedAiFeedbackLang] =
    useState<AIFeedbackLang | null>(null);

  const handleGenerateAIFeedback = useCallback(() => {
    Alert.alert(
      translate('post.aiFeedback.consentTitle'),
      translate('post.aiFeedback.consentMessage'),
      [
        {
          text: translate('post.aiFeedback.consentDisagree'),
          style: 'cancel',
        },
        {
          text: translate('post.aiFeedback.consentAgree'),
          onPress: () => {
            void (async () => {
              setAiFeedbackLoading(true);
              setAiFeedbackError(null);
              try {
                const response = await generateAIFeedbackForLifeMoment(
                  post.id.toString(),
                );
                if (
                  response.ai_feedback_status === AIFeedbackStatus.COMPLETED
                ) {
                  setUpdatedAiFeedbackContent(response.ai_feedback_content);
                  setUpdatedAiFeedbackStatus(response.ai_feedback_status);
                  setUpdatedAiFeedbackHotline(response.ai_feedback_hotline);
                  setUpdatedAiFeedbackLang(response.ai_feedback_lang);
                }
              } catch (error) {
                setAiFeedbackError(translate('post.aiFeedback.error'));
              } finally {
                setAiFeedbackLoading(false);
              }
            })();
          },
        },
      ],
    );
  }, [post.id]);

  const resetAllLines = useCallback(() => {
    setAllLines([]);
    setShouldShowExpand(false);
  }, []);

  useEffect(() => {
    setShowAll(false);
    resetAllLines();
  }, [post.id, postContent, resetAllLines]);

  useEffect(() => {
    setAiFeedbackError(null);
    setUpdatedAiFeedbackStatus(null);
    setUpdatedAiFeedbackContent(null);
    setUpdatedAiFeedbackHotline(false);
    setUpdatedAiFeedbackLang(null);
  }, [post.id, post.motion_rate]);

  const onTextLayoutContent = useCallback(
    (e: NativeSyntheticEvent<TextLayoutEventData>) => {
      const contentLines = e.nativeEvent.lines.map(l => l.text);
      setAllLines(contentLines);
    },
    [],
  );
  const lessContent = useMemo(() => {
    setShouldShowExpand(allLines.length > 5);
    const lines = allLines.slice(0, 5).join('');
    return lines;
  }, [allLines]);
  const renderSubInfo = () => {
    if (postMode === PostMode.DRAFT) {
      return (
        <View className="flex-row flex-wrap items-center">
          <MoodBadge />
          <TypeIcon />
          <View className="flex-row flex-wrap">
            <InfoText text={`${postInfo.post_type_code}・`} />
            <InfoText
              text={`${translate('post.postCard.draft')} ${postInfo.startAt}`}
              highlight
            />
          </View>
        </View>
      );
    }

    if (postType === PostType.SAY_TO_YOU) {
      return (
        <View className="flex-row items-center">
          <View className="flex-row items-center py-0.5 px-1">
            <SvgImages.PostSubMsgToYou
              width={12}
              height={12}
              className="mx-0.5"
            />
            <InfoText text={`${postInfo.post_type_code}`} />
          </View>
          {postInfo.updated_at && (
            <InfoText text={`・${postInfo.updated_at}`} />
          )}
        </View>
      );
    }

    // Default
    return (
      <View className="flex-row items-center">
        <MoodBadge />
        <TypeIcon />
        <InfoText text={`${postInfo.post_type_code}・${postInfo.startAt}`} />
      </View>
    );
  };

  return (
    <View className="bg-white rounded-lg mb-[12px] p-4 shadow-lg shadow-slate-200">
      {/* Header */}
      <View className="flex-row items-center mb-2.5">
        <Image
          source={userInfo.profileImage}
          className="w-10 h-10 rounded-full mr-2.5"
        />
        <View className="flex-1">
          <View className="flex-row items-center justify-between">
            <Text className="text-sm font-base_500 text-textColors-primary">
              {userInfo.username}
            </Text>
            {renderMoreOptionsIcon}
          </View>
          {renderSubInfo()}
        </View>
      </View>

      {/* Title */}
      {post.title && (
        <View>
          <HyperLinkDetect
            content={
              <Text
                className="text-2xl text-textColors-primary font-base_500"
                onTextLayout={onTextLayoutContent}>
                {post.title || translate('post.postCard.noTitle')}
              </Text>
            }
          />
        </View>
      )}

      {/* Content */}
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
        }}>
        {!shouldShowExpand || showAll ? (
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              alignItems: 'flex-end',
              flex: 1,
            }}>
            <HyperLinkDetect
              key={post.id + '_' + postContent}
              content={postContent || translate('post.postCard.noContent')}
              contentClassName={'text-lg text-textColors-primary font-base_500'}
              contentStyle={{ flex: 1 }}
              onTextLayout={onTextLayoutContent}
              selectable={true}
            />
          </View>
        ) : (
          <HyperLinkDetect
            key={post.id + '_' + postContent}
            content={
              <Text
                className="text-lg text-textColors-primary font-base_500"
                style={{ flex: 1 }}
                onPress={() => setShowAll(true)}>
                {lessContent}
                <Text
                  className="text-lg text-textColors-secondary"
                  suppressHighlighting>
                  {translate('post.postCard.viewMore')}
                </Text>
              </Text>
            }
          />
        )}
      </View>

      {/* Images Section */}
      {imageItems.length > 0 && (
        <View className="mt-2.5" style={{ width: '100%' }}>
          <GestureFlatList
            data={imageItems}
            renderItem={renderImageItem}
            nestedScrollEnabled={true}
            keyExtractor={(item, index) => `image-${index}`}
            horizontal={true}
            showsHorizontalScrollIndicator={false}
            scrollEnabled={imageItems.length >= 3}
            className="flex-grow"
            style={{ zIndex: 99 }}
          />
        </View>
      )}

      {/* Videos Section */}
      {videoItems.length > 0 && (
        <View className="mt-2.5">
          <GestureFlatList
            data={videoItems}
            renderItem={renderVideoItem}
            keyExtractor={(item, index) => `video-${index}`}
            horizontal={true}
            showsHorizontalScrollIndicator={false}
            className="flex-grow"
            style={{ zIndex: 99 }}
          />
        </View>
      )}

      {/* Voice Messages */}
      {post.voices_url && post.voices_url.length > 0 && (
        <View className=" mt-2.5">
          {post.voices_url.map((uri, index) => (
            <VoiceMessagePlayer key={index} uri={uri} />
          ))}
        </View>
      )}

      {/* Replies Info */}
      {!forReply && postMode != PostMode.DRAFT && (
        <View className="mt-2.5">{renderRepliesInfo()}</View>
      )}

      {/* AI feedback Info */}
      {!forReply &&
        !inBottomSheet &&
        postType === PostType.LIFE_MOMENT &&
        fromHomePage == false &&
        'ai_feedback_status' in post && (
          <AIFeedback
            ai_feedback_status={
              updatedAiFeedbackStatus ||
              ('ai_feedback_status' in post ? post.ai_feedback_status : null)
            }
            ai_feedback_content={
              updatedAiFeedbackContent ||
              ('ai_feedback_content' in post ? post.ai_feedback_content : null)
            }
            ai_feedback_hotline={
              updatedAiFeedbackHotline ||
              ('ai_feedback_hotline' in post
                ? Boolean(post.ai_feedback_hotline)
                : false)
            }
            ai_feedback_lang={
              updatedAiFeedbackLang ||
              ('ai_feedback_lang' in post ? post.ai_feedback_lang : null)
            }
            loading={aiFeedbackLoading}
            error={aiFeedbackError}
            onGenerateAIFeedback={handleGenerateAIFeedback}
            forDeadUser={forDeadUser}
          />
        )}

      {/* Post options bottom sheet */}
      <SelectOptionListBottomSheet
        bottomSheetModalRef={postOptionsBottomSheetRef.ref}
        options={getPostOptions()}
      />
      <PostInfoBottomSheet
        bottomSheetModalRef={postInfoBottomSheetRef.ref}
        postInfo={post}
      />
    </View>
  );
};

export default React.memo(PostCard);
