import { createStore } from 'easy-peasy';
import stateAuthModel, { StateAuthModel } from './auth-model';
import stateUserModel, { StateUserModel } from './user-model';
import statePermissionModel, { StatePermissionModel } from './permission-model';
import stateIsDeadModel, { StateIsDeadModel } from '@/store/isDead-model';
import statePushNotiTokenModel, {
  StatePushNotiTokenModel,
} from '@/store/pushNotiToken-model';
import stateDeeplinkModel, { StateDeeplinkModel } from './deeplink-model';
import { apiRefetchModel, ApiRefetchModel } from './apiReffetch-model';
import stateReplyPostModel, { StateReplyPostModel } from './replyPost-model';
import stateEditPostModel, {
  StateEditPostModel,
} from './postStateManage-model';

export interface StoreModel {
  auth: StateAuthModel;
  user: StateUserModel;
  permission: StatePermissionModel;
  deadUser: StateIsDeadModel;
  pushNotiToken: StatePushNotiTokenModel;
  deeplinkValue: StateDeeplinkModel;
  apiRefetch: ApiRefetchModel;
  replyPost: StateReplyPostModel;
  postStateManage: StateEditPostModel;
}

const model: StoreModel = {
  auth: stateAuthModel,
  user: stateUserModel,
  permission: statePermissionModel,
  deadUser: stateIsDeadModel,
  pushNotiToken: statePushNotiTokenModel,
  deeplinkValue: stateDeeplinkModel,
  apiRefetch: apiRefetchModel,
  replyPost: stateReplyPostModel,
  postStateManage: stateEditPostModel,
};

export default createStore(model);
