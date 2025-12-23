import authgear, {
  BiometricAccessConstraintAndroid,
  BiometricAccessConstraintIOS,
  BiometricLAPolicy,
  BiometricOptions,
  ReauthenticateResult,
  SessionState,
  UserInfo,
} from '@authgear/react-native';
import { AuthConfig, formatErrorMessage } from '@/utils/auth';
import { translate } from '@/lib';
import { emitBeforeLogout } from '@/lib/logoutEvents';
export const BIOMETRIC_OPTIONS: BiometricOptions = {
  ios: {
    localizedReason: translate('authgear.biometric.ios.localizedReason'),
    constraint: BiometricAccessConstraintIOS.BiometricAny,
    policy: BiometricLAPolicy.deviceOwnerAuthenticationWithBiometrics,
  },
  android: {
    title: translate('authgear.biometric.android.title'),
    subtitle: translate('authgear.biometric.android.subtitle'),
    description: translate('authgear.biometric.android.description'),
    negativeButtonText: translate(
      'authgear.biometric.android.negativeButtonText',
    ),
    constraint: [BiometricAccessConstraintAndroid.BiometricStrong],
    invalidatedByBiometricEnrollment: true,
  },
};
class AuthService {
  private static instance: AuthService;
  private listeners: ((state: SessionState) => void)[] = [];
  private userInfo: UserInfo | null = null;
  private config: AuthConfig | null = null;
  private isInitializing = false;
  private isInitialized = false;
  private oldUserInfo: UserInfo | null = null;

  constructor() {
    authgear.delegate = {
      onSessionStateChange: container => {
        this.notifyListeners(container.sessionState);
      },
    };
  }

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  async fetchUserInfo(): Promise<UserInfo> {
    this.userInfo = await authgear.fetchUserInfo();
    return this.userInfo;
  }

  async initialize(config: AuthConfig): Promise<void> {
    // Prevent multiple simultaneous initialization attempts
    if (this.isInitializing) {
      return;
    }

    // If already initialized with the same config, don't reinitialize
    if (
      this.isInitialized &&
      this.config?.clientID === config.clientID &&
      this.config?.endpoint === config.endpoint
    ) {
      return;
    }

    this.isInitializing = true;
    this.config = config;

    try {
      await authgear.configure({
        clientID: config.clientID,
        endpoint: config.endpoint,
      });

      // Fetch user info if already authenticated
      if (authgear.sessionState === SessionState.Authenticated) {
        await this.fetchUserInfo();
      }

      this.isInitialized = true;
    } catch (error) {
      console.error('Auth initialization error:', formatErrorMessage(error));
      throw error;
    } finally {
      this.isInitializing = false;
    }
  }

  async login(
    uiLocales: string[],
    useBiometric: boolean = false,
  ): Promise<void> {
    if (!this.config) {
      throw new Error('Auth service not initialized');
    }

    try {
      if (useBiometric) {
        await authgear.authenticateBiometric(BIOMETRIC_OPTIONS);
      } else {
        await authgear.authenticate({
          redirectURI: this.config.redirectURI,
          uiLocales,
        });
      }

      if (authgear.sessionState === SessionState.Authenticated) {
        await this.fetchUserInfo();
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  async logout(): Promise<void> {
    try {
      await emitBeforeLogout();
      await authgear.logout();
      this.userInfo = null;
    } catch (error) {
      console.error('Logout error:', formatErrorMessage(error));
      throw error;
    }
  }

  // Getters for current state
  get isAuthenticated(): boolean {
    return authgear.sessionState === SessionState.Authenticated;
  }

  get jwtToken(): string | undefined {
    return authgear.accessToken;
  }

  get currentUserInfo(): UserInfo | null {
    return this.userInfo;
  }

  get currentSessionState(): SessionState {
    return authgear.sessionState;
  }

  // Event management
  addListener(callback: (state: SessionState) => void): () => void {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== callback);
    };
  }

  private notifyListeners(state: SessionState): void {
    this.listeners.forEach(listener => listener(state));
  }

  async enableBiometric(sessionState: SessionState): Promise<boolean> {
    /* eslint-disable no-useless-catch */
    try {
      if (sessionState !== SessionState.Authenticated) {
        return false;
      }
      await authgear.enableBiometric(BIOMETRIC_OPTIONS);
      return true;
    } catch (error) {
      throw error;
    }
  }

  async checkBiometricSupported(
    biometricOptions: BiometricOptions,
  ): Promise<boolean> {
    /* eslint-disable no-useless-catch */
    try {
      await authgear.checkBiometricSupported(biometricOptions);
      return true;
    } catch (error) {
      console.error('Check biometric supported error:', error);
      return false;
    }
  }
  async isBiometricEnabled(): Promise<boolean> {
    try {
      return await authgear.isBiometricEnabled();
    } catch (error) {
      console.error('Check biometric enabled error:', error);
      return false;
    }
  }

  async reauthenticate(
    uiLocales: string[],
    biometricOptions?: BiometricOptions,
  ): Promise<ReauthenticateResult> {
    if (!this.config) {
      throw new Error('Auth service not initialized');
    }
    return authgear.reauthenticate(
      {
        redirectURI: this.config.redirectURI,
        uiLocales,
      },
      biometricOptions,
    );
  }

  async changePassword(uiLocales: string[]): Promise<void> {
    if (!this.config) {
      throw new Error('Auth service not initialized');
    }
    await authgear.changePassword({
      redirectURI: this.config.redirectURI,
      uiLocales,
    });
  }

  async changePhoneNumber(
    currentPhone: string,
    uiLocales: string[],
  ): Promise<void> {
    if (!this.config) {
      throw new Error('Auth service not initialized');
    }
    if (!currentPhone) {
      throw new Error('Auth user info not contain phone number');
    }
    this.oldUserInfo = await this.fetchUserInfo();
    await authgear.changePhone(currentPhone, {
      redirectURI: this.config.redirectURI,
      uiLocales,
    });
  }

  async disableBiometric(): Promise<void> {
    await authgear.disableBiometric();
  }

  async refreshAccessTokenIfNeeded(): Promise<void> {
    await authgear.refreshAccessTokenIfNeeded();
  }

  async phoneNumberIsChange(): Promise<{
    isChange: boolean | null;
    old_phone_number: string;
    new_phone_number: string;
  }> {
    const newUserInfo = await this.fetchUserInfo();
    const changed =
      this.oldUserInfo &&
      this.oldUserInfo.phoneNumber !== newUserInfo.phoneNumber;
    return {
      isChange: changed,
      old_phone_number: this.oldUserInfo?.phoneNumber || '',
      new_phone_number: newUserInfo.phoneNumber || '',
    };
  }
}

// Export a singleton instance
export const authService = AuthService.getInstance();
