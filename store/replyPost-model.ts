import { action, Action } from 'easy-peasy';
import { LifeMomentItem, LifeTrajectoryItem, MessageToYouItem } from '@/api';
import { PostType } from '@/viewModels/createpost/type';

type PostObject = LifeMomentItem | LifeTrajectoryItem | MessageToYouItem;

type ReplyPostData = {
  post: PostObject;
  postType: PostType;
  replyHeader: string;
};

export interface StateReplyPostModel {
  currentReplyPost: ReplyPostData | null;
  setCurrentReplyPost: Action<StateReplyPostModel, ReplyPostData>;
  clearCurrentReplyPost: Action<StateReplyPostModel>;
}

const stateReplyPostModel: StateReplyPostModel = {
  currentReplyPost: null,
  setCurrentReplyPost: action((state, payload) => {
    state.currentReplyPost = payload;
  }),
  clearCurrentReplyPost: action(state => {
    state.currentReplyPost = null;
  }),
};

export default stateReplyPostModel;
