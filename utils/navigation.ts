import { router } from 'expo-router';
import { onReplyPressProps } from '@/viewModels/createReply/type';
import store from '@/store';

export const navigateToReplyPost = (props: onReplyPressProps) => {
  // get the currentReplyPost from the store
  const currentReplyPost = store.getState().replyPost.currentReplyPost;

  // Use replace if already viewing the same post, otherwise push
  const navigationMethod =
    currentReplyPost?.post.id === props.post.id ? router.replace : router.push;

  navigationMethod({
    pathname: '/(post)/replyPost',
    params: {
      postData: JSON.stringify(props.post),
      postType: props.postType,
      replyHeader: props.replyHeader,
      postOptionMode: props.postOptionMode,
      fromHomePage: String(props.fromHomePage || false),
      forDeadUser: String(props.forDeadUser || false),
    },
  });
};
