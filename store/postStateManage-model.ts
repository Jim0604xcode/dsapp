import { action, Action } from 'easy-peasy';
import {
  PostType,
  PLOType,
  FormValues,
  FormStatus,
} from '@/viewModels/createpost/type';

type PostStateManage = {
  postType?: PostType | PLOType;
  formValues?: FormValues;
  formStatus: FormStatus;
  postId?: string | number | undefined;
  subType?: string;
  draftPostId?: number | null;
  sharedToList: string; // JSON stringified array of PermissionsUser
};

export interface StateEditPostModel {
  postStateManageData: PostStateManage | null;
  setPostStateManage: Action<StateEditPostModel, PostStateManage>;
  clearPostStateManage: Action<StateEditPostModel>;
}

const stateEditPostModel: StateEditPostModel = {
  postStateManageData: null,
  setPostStateManage: action((state, payload) => {
    state.postStateManageData = payload;
  }),
  clearPostStateManage: action(state => {
    state.postStateManageData = null;
  }),
};

export default stateEditPostModel;
