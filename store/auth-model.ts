import SCREENS from '@/constants/screens';
import { authService } from '@/lib/auth/authgear';
import { showForceLogoutPrompt } from '@/utils/errorUtils';
import { Action, action, Thunk, thunk } from 'easy-peasy';
import { router } from 'expo-router';

export interface StateAuthModel {
  userId: string | null | undefined;
  token: string | null | undefined;
  isHomeNavigated: boolean;
  setToken: Action<StateAuthModel, string | undefined>;
  logout: Thunk<StateAuthModel>;
  isHandlingAuthError: boolean;
  setIsHandlingAuthError: Action<StateAuthModel, boolean>;
  errorLogout: Thunk<StateAuthModel, { errorCode: string }>;
  setUserId: Action<StateAuthModel, string | undefined>;
  setIsHomeNavigated: Action<StateAuthModel, boolean>;
}

const stateAuthModel: StateAuthModel = {
  userId: undefined,
  token: undefined,
  isHomeNavigated: false,
  setToken: action((state, payload) => {
    state.token = payload;
  }),
  isHandlingAuthError: false,
  setIsHandlingAuthError: action((state, payload) => {
    state.isHandlingAuthError = payload;
  }),

  setUserId: action((state, payload) => {
    state.userId = payload;
  }),

  setIsHomeNavigated: action((state, payload) => {
    state.isHomeNavigated = payload;
  }),

  errorLogout: thunk((actions, payload, { getState }) => {
    if (getState().isHandlingAuthError) return;
    actions.setIsHandlingAuthError(true);
    actions.setIsHomeNavigated(false);

    if (payload?.errorCode === 'invalid_token') {
      showForceLogoutPrompt();
    }
    authService.logout().catch(error => {
      console.error(error);
    });
    router.replace(SCREENS.LOGIN);
    setTimeout(() => {
      actions.setIsHandlingAuthError(false);
    }, 30000);
  }),

  logout: thunk(actions => {
    actions.setIsHomeNavigated(false);
    authService.logout().catch(error => {
      console.error(error);
    });
    router.replace(SCREENS.LOGIN);
  }),
};

export default stateAuthModel;
