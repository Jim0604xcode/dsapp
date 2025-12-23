import {
  LifeMomentItem,
  LifeTrajectoryItem,
  MessageToYouItem,
} from '@/api/posts/types';
import { PostType } from '@/viewModels/createpost/type';
import { MoreOptionsMode } from '@/viewModels/lifeflow/types';

export interface ReplyItemTypeBase {
  reply_master_id?: number;
  user_id: string;
  content: string;
  created_at: string;
  is_deleted: boolean;
  parent_reply_master_id: number | null;
}
export interface ReplyItemType {
  reply_master_id: number;
  user_id: string;
  content: string;
  created_at: string;
  is_deleted: boolean;
  parent_reply_master_id: number | null;
  children: ReplyItemType[];
}

export type onReplyPressProps = {
  post: LifeMomentItem | LifeTrajectoryItem | MessageToYouItem;
  postType: PostType;
  replyHeader?: string;
  postOptionMode?: MoreOptionsMode;
  fromHomePage?: boolean;
  forDeadUser?: boolean;
};
