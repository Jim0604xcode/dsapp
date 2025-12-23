import { Action, action } from 'easy-peasy';

export interface StateDeeplinkModel {
  // Selected users (full user objects)
  type: 'userInheritor' | null;
  deeplinkValue: string | null;
  pendingDeeplinkPath: string | null;

  // Actions
  putDeeplinkAsUIState: Action<StateDeeplinkModel, string>;
  setPendingDeeplinkPath: Action<StateDeeplinkModel, string | null>;
}

const stateDeeplinkModel: StateDeeplinkModel = {
  // Initial state
  type: null,
  deeplinkValue: null,
  pendingDeeplinkPath: null,

  // Actions
  putDeeplinkAsUIState: action((state, payload) => {
    state.deeplinkValue = payload; // Update isDead based on payload (true or false)
    state.type = 'userInheritor';
  }),
  setPendingDeeplinkPath: action((state, payload) => {
    state.pendingDeeplinkPath = payload;
  }),
};

export default stateDeeplinkModel;
