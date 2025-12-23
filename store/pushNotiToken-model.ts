import { Action, action } from 'easy-peasy';

export interface StatePushNotiTokenModel {
  // Selected users (full user objects)
  pushNotiToken: string;

  // Actions
  putTokenState: Action<StatePushNotiTokenModel, string>;
}

const statePushNotiTokenModel: StatePushNotiTokenModel = {
  // Initial state
  pushNotiToken: '',

  // Actions
  putTokenState: action((state, payload) => {
    state.pushNotiToken = payload; // Update isDead based on payload (true or false)
  }),
};

export default statePushNotiTokenModel;
