import { useState, useEffect, useCallback, useRef } from 'react';
import {
  BiometricLockoutError,
  BiometricNoEnrollmentError,
  BiometricNoPasscodeError,
  BiometricNotSupportedOrPermissionDeniedError,
  BiometricPrivateKeyNotFoundError,
  CancelError,
  SessionState,
  UserInfo,
} from '@authgear/react-native';
import { authService, BIOMETRIC_OPTIONS } from '../lib/auth/authgear';
import { Actions, useStoreActions } from 'easy-peasy';
import { StoreModel } from '@/store';
import {
  useEditUserMobile,
  useValidateUserToken,
} from '@/api/services/authService';
import { useApiErrorHandler } from './useErrorAlert';
import {
  AUTH_CONFIG,
  AuthConfig,
  checkUserIsFullyRegistered,
} from '@/utils/auth';
import { getStorageLanguage } from '@/lib/storage';
import { useMessage } from '@/constants/messageContext';
import { translate } from '@/lib/i18n';
import { queryClient } from '@/api';

export function useAuth() {
  const editUserMobile = useEditUserMobile();
  // State
  const { showMessage } = useMessage();
  const language = getStorageLanguage();
  const [sessionState, setSessionState] = useState<SessionState>(
    authService.currentSessionState,
  );
  const [userInfo, setUserInfo] = useState<UserInfo | null>(
    authService.currentUserInfo,
  );
  const [isLoading, setIsLoading] = useState(false);
  const isLoadingRef = useRef(isLoading);
  const [isSuccessLogin, setIsSuccessLogin] = useState(false);
  const [isUserNotFullyRegistered, setIsUserNotFullyRegistered] =
    useState(false);

  const MAX_RETRY_COUNT = 2;
  const currentBioRetryCountRef = useRef(0);
  const isBiometricLockoutErrorRef = useRef(false);

  const setUserId = useStoreActions(
    (actions: Actions<StoreModel>) => actions.auth.setUserId,
  );

  // API integration
  const handleError = useApiErrorHandler();
  const setToken = useStoreActions(
    (actions: Actions<StoreModel>) => actions.auth.setToken,
  );
  const { mutateAsync: validateToken } = useValidateUserToken({
    onSuccess: data => {
      setIsLoading(false);
      setIsSuccessLogin(true);
      setUserId(data?.id ?? '');
    },
    onError: error => {
      setIsLoading(false);
      setIsSuccessLogin(false);
      if (error !== null) {
        handleError(error as Error);
      }
    },
  });

  // Listen for session state changes
  useEffect(() => {
    const unsubscribe = authService.addListener(newState => {
      setSessionState(newState);
      setUserInfo(authService.currentUserInfo);
    });

    return unsubscribe;
  }, []);

  // Handle token validation result
  // useEffect(() => {
  //   if (validationResult) {
  //     setIsSuccessLogin(true);
  //   } else if (isError) {
  //     setIsSuccessLogin(false);
  //     handleError(validationError);
  //   }
  // }, [validationResult, isError, validationError, handleError]);

  // Initialize the auth service
  const initialize = useCallback(async (config: AuthConfig = AUTH_CONFIG) => {
    setIsLoading(true);
    isLoadingRef.current = true;

    try {
      await authService.initialize(config);
      setSessionState(authService.currentSessionState);
    } catch (err) {
      console.error(err);
      throw err;
      // showMessage('error', 'Failed to initialize auth');
      // showMessage('error', translate('errors.unknownError.message'));
    } finally {
      setIsLoading(false);
      isLoadingRef.current = false;
    }
  }, []);

  const resetAuthState = useCallback(() => {
    setIsSuccessLogin(false);
    setToken(undefined);
    setUserInfo(null);
    setIsUserNotFullyRegistered(false);
    setUserId(undefined);
    queryClient.clear();
  }, [setToken, setUserId]);

  useEffect(() => {
    if (sessionState !== SessionState.Authenticated) {
      resetAuthState();
    }
  }, [sessionState, resetAuthState]);

  const fetchUserInfo = useCallback(async () => {
    await authService.fetchUserInfo();
    setUserInfo(authService.currentUserInfo);
  }, [setUserInfo]);

  const enableBiometric = useCallback(async () => {
    try {
      const isEnabled = await authService.enableBiometric(sessionState);
      if (!isEnabled) {
        if (sessionState !== SessionState.Authenticated) {
          showMessage('error', translate('login.loginFirst'));
          return false;
        } else {
          showMessage('error', translate('errors.general_error'));
          return false;
        }
      }
      showMessage('success', translate('biometric.success'));
      return true;
    } catch (error) {
      console.error(error);
      showMessage('error', translate('biometric.error'));
      return false;
    }
  }, [sessionState, showMessage]);

  const handleBiometricError = useCallback(
    (error: unknown) => {
      if (error instanceof BiometricNotSupportedOrPermissionDeniedError) {
        showMessage('error', translate('biometric.deviceNotSupported'));
      } else if (error instanceof BiometricNoEnrollmentError) {
        showMessage('error', translate('biometric.noEnrollment'));
      } else if (error instanceof BiometricLockoutError) {
        showMessage('error', translate('biometric.lockout'));
      } else if (error instanceof BiometricNoPasscodeError) {
        showMessage('error', translate('biometric.noPasscode'));
      } else if (error instanceof BiometricPrivateKeyNotFoundError) {
        showMessage('error', translate('biometric.privateKeyNotFound'));
      } else {
        showMessage('error', translate('biometric.unknownError'));
      }
    },
    [showMessage],
  );

  const checkBiometricSupported = useCallback(async () => {
    return authService.checkBiometricSupported(BIOMETRIC_OPTIONS);
  }, []);

  const checkBiometricEnabled = useCallback(async () => {
    const enabled = await authService.isBiometricEnabled();
    return enabled;
  }, []);

  const reauthenticate = useCallback(async () => {
    let isSuccessReauthenticate = false;
    try {
      const isBiometric = await checkBiometricEnabled();
      if (isBiometric) {
        isSuccessReauthenticate = await authService
          .reauthenticate([language || 'zh-HK'], BIOMETRIC_OPTIONS)
          .then(result => {
            return userInfo?.sub === result.userInfo.sub;
          });
      } else {
        isSuccessReauthenticate = await authService
          .reauthenticate([language || 'zh-HK'])
          .then(result => {
            return userInfo?.sub === result.userInfo.sub;
          });
      }
      return isSuccessReauthenticate;
    } catch (error) {
      console.error(error);
      showMessage('error', translate('biometric.verifyFailed'));
      return isSuccessReauthenticate;
    }
  }, [language, showMessage, checkBiometricEnabled, userInfo]);

  const changePassword = useCallback(async () => {
    return authService.changePassword([language || 'zh-HK']);
  }, [language]);

  const disableBiometric = useCallback(async () => {
    await authService.disableBiometric();
  }, []);

  // Login function
  const login = useCallback(async () => {
    /*
    biometric login flow:
    1. if biometric is enabled
    2. if biometric no error
    3. if bio retry count < 4
    */
    const isBiometric =
      (await checkBiometricEnabled()) &&
      isBiometricLockoutErrorRef.current === false &&
      currentBioRetryCountRef.current < MAX_RETRY_COUNT;

    if (isBiometric) {
      currentBioRetryCountRef.current++;
    }

    if (isLoadingRef.current) {
      return;
    }
    isLoadingRef.current = true;
    setIsLoading(true);
    try {
      if (authService.currentSessionState === SessionState.Authenticated) {
        /*
          Prevent invalid session. Sometimes after enter password and username will cause invalid session.
          (NOBRIDGE) ERROR  Auth initialization error: invalid_grant: invalid session
          (NOBRIDGE) ERROR  [Error: invalid_grant: invalid session]
          (NOBRIDGE) ERROR  Login error: [Error: invalid_dpop_proof: Invalid DPoP key binding]
          (NOBRIDGE) ERROR  [Error: invalid_dpop_proof: Invalid DPoP key binding]
        */
        await authService.logout();
      }
      await authService.login([language || 'zh-HK'], isBiometric);
      setIsUserNotFullyRegistered(
        checkUserIsFullyRegistered(authService.currentUserInfo),
      );

      setSessionState(authService.currentSessionState);
      setUserInfo(authService.currentUserInfo);

      setToken(authService.jwtToken);

      await validateToken();
    } catch (err) {
      if (err instanceof CancelError) {
        return;
      }
      if (err instanceof BiometricLockoutError) {
        isBiometricLockoutErrorRef.current = true;
        void login();
      }
      handleBiometricError(err);
      console.error(err);
    } finally {
      setIsLoading(false);
      isLoadingRef.current = false;
    }
  }, [
    setToken,
    validateToken,
    language,
    checkBiometricEnabled,
    handleBiometricError,
  ]);

  const getAge = useCallback(() => {
    const today = new Date();
    const birthDate = new Date(userInfo?.birthdate || '-');
    const age = today.getFullYear() - birthDate.getFullYear();
    return age;
  }, [userInfo?.birthdate]);

  const updateMobile = useCallback(async () => {
    const req = await authService.phoneNumberIsChange();
    if (req.isChange) {
      editUserMobile.mutate(
        {
          old_phone_number: req.old_phone_number,
          new_phone_number: req.new_phone_number,
        },
        {
          onSuccess: () => {
            // console.log('Phone number edited successfully');
            // Alert.alert(`Phone number edited! ${req.old_phone_number} -> ${req.new_phone_number}`);
          },

          onError: error => {
            console.error('Error:', error);
          },
        },
      );
    }
  }, [editUserMobile]);

  const openChangePhoneNumberPage = useCallback(async () => {
    await authService.changePhoneNumber(userInfo?.phoneNumber || '', [
      language || 'zh-HK',
    ]);
    await updateMobile();
  }, [updateMobile, userInfo?.phoneNumber, language]);

  // Return the hook interface
  return {
    validateToken,
    fetchUserInfo,
    isAuthenticated: sessionState === SessionState.Authenticated,
    isSuccessLogin,
    sessionState,
    userInfo,
    isUserNotFullyRegistered,
    jwtToken: authService.jwtToken,
    isLoading,
    language,
    initialize,
    login,
    enableBiometric,
    handleBiometricError,
    checkBiometricSupported,
    checkBiometricEnabled,
    reauthenticate,
    changePassword,
    disableBiometric,
    getAge,
    openChangePhoneNumberPage,
  };
}
