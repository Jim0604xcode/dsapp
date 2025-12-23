import { createStore, action, Action } from 'easy-peasy';

interface StoreModel {
  obj: { isDead: boolean };
  putState: Action<StoreModel, boolean>;
}

const store = createStore<StoreModel>({
  obj: { isDead: false },

  putState: action((state, payload) => {
    state.obj.isDead = payload; // Update isDead based on payload (true or false)
  }),
});

export default store;
