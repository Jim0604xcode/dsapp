import { Action, action } from 'easy-peasy';
import { PostTypesResponse } from '@/api/posts/postTypeService';
export interface LifePostTypeItem {
  id: string;
  label: string;
  description: string;
  isCustomItemsType: boolean;
}

export interface FilterLifePostTypeItem {
  categoryName: string;
  items: LifePostTypeItem[];
}

export interface StateUserModel {
  // Post types data
  lifeMomentTypesFilterOptions: FilterLifePostTypeItem | null;
  lifeMomentTypesObjFilterOptions: PostTypesResponse | null;
  lifeTrackFilterOptions: FilterLifePostTypeItem | null;
  lifeTrackObjFilterOptions: PostTypesResponse | null;
  // Actions to set data
  setLifeMomentTypes: Action<StateUserModel, FilterLifePostTypeItem>;
  setLifeMomentTypesObj: Action<StateUserModel, PostTypesResponse>;
  setLifeTrajectoryTypes: Action<StateUserModel, FilterLifePostTypeItem>;
  setLifeTrajectoryTypesObj: Action<StateUserModel, PostTypesResponse>;
}

const stateUserModel: StateUserModel = {
  // Initial state
  lifeMomentTypesFilterOptions: null,
  lifeMomentTypesObjFilterOptions: null,
  lifeTrackFilterOptions: null,
  lifeTrackObjFilterOptions: null,
  // Actions
  setLifeMomentTypes: action((state, payload) => {
    state.lifeMomentTypesFilterOptions = payload;
  }),
  setLifeMomentTypesObj: action((state, payload) => {
    state.lifeMomentTypesObjFilterOptions = payload;
  }),
  setLifeTrajectoryTypes: action((state, payload) => {
    state.lifeTrackFilterOptions = payload;
  }),
  setLifeTrajectoryTypesObj: action((state, payload) => {
    state.lifeTrackObjFilterOptions = payload;
  }),
};

export default stateUserModel;
