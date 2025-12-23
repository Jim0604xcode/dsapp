import { Action, Computed, action, computed } from 'easy-peasy';

// Import the PermissionsUser type
import { PermissionsUser } from '@/api/posts/types';

export interface StatePermissionModel {
  // Selected users (full user objects)
  selectedUsers: PermissionsUser[];

  // Actions
  setSelectedUsers: Action<StatePermissionModel, PermissionsUser[]>;
  clearSelectedUsers: Action<StatePermissionModel>;

  // Computed
  hasSelectedUsers: Computed<StatePermissionModel, boolean>;
}

const statePermissionModel: StatePermissionModel = {
  // Initial state
  selectedUsers: [],

  // Actions
  setSelectedUsers: action((state, payload) => {
    state.selectedUsers = payload;
  }),
  clearSelectedUsers: action(state => {
    state.selectedUsers = [];
  }),

  // Computed
  hasSelectedUsers: computed(state => state.selectedUsers.length > 0),
};

export default statePermissionModel;
