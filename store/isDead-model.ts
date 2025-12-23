import { Action, action } from 'easy-peasy';

export interface StateIsDeadModel {
  // Selected users (full user objects)
  deadUserName: string;
  birthday: string;
  deadUserID: string;
  // Actions
  putDeadUserNameState: Action<StateIsDeadModel, string>;
  putbirthdayState: Action<StateIsDeadModel, string>;
  putDeadUserIDState: Action<StateIsDeadModel, string>;
}

const stateIsDeadModel: StateIsDeadModel = {
  // Initial state
  deadUserName: '',
  birthday: '',
  deadUserID: '',
  // Actions
  putDeadUserNameState: action((state, payload) => {
    state.deadUserName = payload; // Update isDead based on payload (true or false)
  }),
  putbirthdayState: action((state, payload) => {
    state.birthday = payload; // Update isDead based on payload (true or false)
  }),
  putDeadUserIDState: action((state, payload) => {
    state.deadUserID = payload; // Update isDead based on payload (true or false)
  }),
};

export default stateIsDeadModel;
