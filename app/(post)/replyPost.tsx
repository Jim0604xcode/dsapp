import React, {
  useCallback,
  useEffect,
  useState,
  useMemo,
  useRef,
} from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Keyboard,
  Platform,
  AppState,
} from 'react-native';
import { useModal } from '@/components/ui';

import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useReplyPostViewModel } from '@/viewModels/createReply/replyPostViewModel';
import { colors } from '@/components/ui';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import PostCard from '@/components/PostCard/PostCard';
import { ReplyItem } from '@/components/Reply/ReplyItem';
import { HomeSectionKey } from '@/viewModels/createpost/type';
import {
  ReplyItemType,
  ReplyItemTypeBase,
} from '@/viewModels/createReply/type';
import { useStoreState, useStoreActions, Actions } from 'easy-peasy';
import { StoreModel } from '@/store';
import ChatReplyInput, {
  ReplyInputMode,
} from '@/components/Reply/ChatReplyInput';
import ReplyOptionsBottomSheet from '@/components/Reply/ReplyOptionsBottomSheet';
import { PostType } from '@/viewModels/createpost/type';

type SelectedReplyType = {
  reply_master_id?: number;
  user_id: string;
  content: string;
  created_at: string;
  is_deleted: boolean;
  parent_reply_master_id: number | null;
  postType: PostType;
  postId: number;
};

const ReplyPost = () => {
  const insets = useSafeAreaInsets();
  const userId = useStoreState((state: StoreModel) => state.auth.userId);
  const { setCurrentReplyPost, clearCurrentReplyPost } = useStoreActions(
    (actions: Actions<StoreModel>) => ({
      setCurrentReplyPost: actions.replyPost.setCurrentReplyPost,
      clearCurrentReplyPost: actions.replyPost.clearCurrentReplyPost,
    }),
  );
  const [inputMode, setInputMode] = useState<ReplyInputMode>('reply');
  const inputValuesRef = useRef<Record<string, string>>({});
  const [, forceUpdate] = useState({});
  // const [keyboardVisible, setKeyboardVisible] = useState(false);
  const replyOptionsBottomSheetRef = useModal();
  const [selectedReply, setSelectedReply] = useState<SelectedReplyType | null>(
    null,
  );
  const [chatInputVisible, setChatInputVisible] = useState(false);
  const suppressKeyboardHideRef = useRef(false);
  const appStateRef = useRef<string>(AppState.currentState);

  const getInputKey = useCallback((postId: number, replyId?: number) => {
    return `${postId}_${replyId || 'main'}`;
  }, []);

  const inputValue = selectedReply
    ? inputValuesRef.current[
        getInputKey(selectedReply.postId, selectedReply.reply_master_id)
      ] || ''
    : '';

  const setInputValue = useCallback(
    (value: string) => {
      if (selectedReply) {
        const key = getInputKey(
          selectedReply.postId,
          selectedReply.reply_master_id,
        );
        inputValuesRef.current[key] = value;
        forceUpdate({});
      }
    },
    [selectedReply, getInputKey],
  );

  const suppressHide = useCallback((durationMs: number = 700) => {
    suppressKeyboardHideRef.current = true;
    setTimeout(() => {
      suppressKeyboardHideRef.current = false;
    }, durationMs);
  }, []);

  const {
    post,
    replies,
    isLoading,
    onSubmit,
    onDelete,
    onModify,
    navigation,
    getNavigationTitle,
    onBackPress,
    postType,
    postOptionMode,
    fromHomePage,
    forDeadUser,
  } = useReplyPostViewModel();

  const setNavigationOption = useCallback(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          title={getNavigationTitle}
          titleAlignment="left"
          showBackButton={true}
          showRightButtonPressAble={false}
          onBackPress={onBackPress}
        />
      ),
    });
  }, [navigation, getNavigationTitle, onBackPress]);

  useEffect(() => {
    setNavigationOption();
    // Store post data when entering the page
    if (post) {
      setCurrentReplyPost({
        post,
        postType,
        replyHeader: getNavigationTitle,
      });
    }

    // Clear post data when leaving the page
    return () => {
      clearCurrentReplyPost();
    };
  }, [
    setNavigationOption,
    post,
    postType,
    getNavigationTitle,
    setCurrentReplyPost,
    clearCurrentReplyPost,
  ]);

  useEffect(() => {
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const keyboardWillHideListener = Keyboard.addListener(hideEvent, () => {
      // if (suppressKeyboardHideRef.current) return;
      if (suppressKeyboardHideRef.current || appStateRef.current !== 'active') {
        return;
      }
      setChatInputVisible(false);
      setSelectedReply(null);
    });

    return () => {
      keyboardWillHideListener.remove();
    };
  }, []);

  useEffect(() => {
    const handleAppStateChange = (nextAppState: string) => {
      appStateRef.current = nextAppState;
      if (nextAppState === 'active' && chatInputVisible) {
        suppressHide();
      } else if (nextAppState !== 'active' && Platform.OS !== 'android') {
        suppressHide(2000);
      }
    };

    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange,
    );
    return () => subscription?.remove();
  }, [chatInputVisible, suppressHide]);

  const onReplyClick = useCallback(
    (reply: ReplyItemType, postType: PostType, postId: number) => {
      // TODO: Tamp fix when user click reply btn then should be should auto focus the input and show the keyboard. But now it is not working.
      suppressHide();
      const newSelectedReply = { ...reply, postType, postId };
      setSelectedReply(newSelectedReply);
      setInputMode('reply');
      setChatInputVisible(true);
    },
    [suppressHide, setSelectedReply, setInputMode, setChatInputVisible],
  );

  const onLongPress = useCallback(
    (reply: ReplyItemType, postType: PostType, postId: number) => {
      setSelectedReply({ ...reply, postType, postId });
      // Add small delay to ensure BottomSheetModal ref is ready
      setTimeout(() => {
        replyOptionsBottomSheetRef.ref.current?.present();
      }, 100);
    },
    [replyOptionsBottomSheetRef],
  );

  const handleDeleteReply = async () => {
    if (!selectedReply || !selectedReply.reply_master_id) return;
    try {
      await onDelete({
        relpyMasterId: selectedReply.reply_master_id,
        postType: selectedReply.postType,
      });
    } catch (error) {
      console.error('Error deleting reply:', error);
    } finally {
      setSelectedReply(null);
      setInputValue('');
      setInputMode('reply');
      setChatInputVisible(false);
    }
  };

  const handleModifyReply = (reply: ReplyItemTypeBase) => {
    suppressHide();
    setInputMode('edit');
    setInputValue(reply.content);
    setChatInputVisible(true);
  };

  const handleSend = async (text: string) => {
    if (!selectedReply || !selectedReply.postId) return;

    try {
      await onSubmit({
        postId: selectedReply.postId,
        relpyMasterId: selectedReply.reply_master_id,
        postType: selectedReply.postType,
        replyContent: text,
        userId: userId,
      });
    } catch (error) {
      console.error('Error submitting reply:', error);
    } finally {
      setSelectedReply(null);
      setInputValue('');
      setChatInputVisible(false);
    }
  };

  const handleEdit = async (text: string) => {
    if (!selectedReply || !selectedReply.reply_master_id) return;

    try {
      await onModify({
        relpyMasterId: selectedReply.reply_master_id,
        postType: selectedReply.postType,
        replyContent: text,
      });
    } catch (error) {
      console.error('Error submitting reply:', error);
    } finally {
      setSelectedReply(null);
      setInputValue('');
      setInputMode('reply');
      setChatInputVisible(false);
    }
  };

  const handleCancelEdit = () => {
    setSelectedReply(null);
    setInputMode('reply');
    setInputValue('');
    setChatInputVisible(false);
  };

  const handlePostReply = useCallback(() => {
    if (!post || !replies || !userId) return;

    // Create a dummy reply object for the main post
    const mainPostReply: Omit<ReplyItemType, 'reply_master_id'> = {
      content: '',
      user_id: userId,
      created_at: '',
      parent_reply_master_id: null,
      children: [],
      is_deleted: false,
    };

    suppressHide();
    const newSelectedReply = {
      ...mainPostReply,
      postType: postType,
      postId: post.id,
    };
    setSelectedReply(newSelectedReply);
    setInputMode('reply');
    setChatInputVisible(true);
  }, [post, replies, userId, postType, suppressHide]);

  // Render post content (memoize so it won't be recomputed when `post` is unchanged)
  const renderPost = useMemo(() => {
    if (!post) return null;
    return (
      <PostCard
        post={post}
        postType={postType}
        forReply={true}
        optionMode={postOptionMode}
        fromHomePage={fromHomePage}
        postKey={HomeSectionKey.MY_LIFE_MOMENTS} // it is not needed for reply, just to pass a value
      />
    );
  }, [post, postType, postOptionMode, fromHomePage]);

  const renderReplyItem = useMemo(() => {
    const ReplyItemRenderer = ({ item: reply }: { item: ReplyItemType }) => (
      <ReplyItem
        reply={reply}
        onReplyClick={r => {
          onReplyClick(r, replies!.postType, replies!.postId);
        }}
        onLongPress={r => {
          if (r.user_id === userId) {
            onLongPress(r, replies!.postType, replies!.postId);
          }
        }}
        self_user_id={userId}
        repliersInfo={replies!.replier_info}
        selected_reply_master_id={selectedReply?.reply_master_id}
        forDeadUser={forDeadUser}
      />
    );
    ReplyItemRenderer.displayName = 'ReplyItemRenderer';
    return ReplyItemRenderer;
  }, [replies, userId, selectedReply, onLongPress, onReplyClick, forDeadUser]);

  const renderEmptyReplies = useMemo(() => {
    const EmptyReplies = () => {
      if (forDeadUser) {
        return null;
      }
      return (
        <View className="flex-row justify-end">
          <TouchableOpacity
            className="bg-blue-100 rounded-full px-3 py-1"
            onPress={handlePostReply}>
            <Text className="text-xs text-blue-700">
              {translate('post.postCard.Response')}
            </Text>
          </TouchableOpacity>
        </View>
      );
    };
    EmptyReplies.displayName = 'EmptyReplies';
    return EmptyReplies;
  }, [handlePostReply, forDeadUser]);

  // Render replies list
  const renderReplyList = useMemo(
    () => (
      <FlatList
        data={replies?.replies || []}
        renderItem={renderReplyItem}
        keyExtractor={item => item.reply_master_id.toString()}
        ListEmptyComponent={renderEmptyReplies}
        scrollEnabled={false}
      />
    ),
    [replies, renderReplyItem, renderEmptyReplies],
  );

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color={colors.primary[500]} />
        <Text className="mt-4 text-base text-gray-600">
          {translate('post.createPost.loading')}
        </Text>
      </View>
    );
  }

  return (
    <>
      <SafeAreaView
        className="w-full"
        style={{
          flex: 1,
          marginTop: -insets.top,
          marginBottom: chatInputVisible ? insets.bottom : 0,
        }}>
        <KeyboardAwareScrollView keyboardShouldPersistTaps="handled">
          <View className="mx-4 my-4 p-4 bg-white rounded-2xl shadow-sm">
            {renderPost}
            {renderReplyList}
          </View>
        </KeyboardAwareScrollView>
        {chatInputVisible && selectedReply && (
          <ChatReplyInput
            value={inputValue}
            onChangeText={setInputValue}
            onSend={handleSend}
            onEdit={handleEdit}
            onCancelEdit={handleCancelEdit}
            mode={inputMode}
            disabled={!selectedReply}
            originalText={
              inputMode === 'edit' ? selectedReply?.content : inputValue
            }
          />
        )}
        {selectedReply && selectedReply.reply_master_id != null && (
          <ReplyOptionsBottomSheet
            bottomSheetModalRef={replyOptionsBottomSheetRef.ref}
            reply={selectedReply}
            onDelete={handleDeleteReply}
            onModify={handleModifyReply}
          />
        )}
      </SafeAreaView>
    </>
  );
};

export default ReplyPost;
