import { UserInfo } from '@authgear/react-native';
export interface AuthConfig {
  clientID: string;
  endpoint: string;
  redirectURI: string;
}

export const AUTH_CONFIG: AuthConfig = {
  clientID: process.env.EXPO_PUBLIC_AUTHGEAR_CLIENT_ID as string,
  endpoint: process.env.EXPO_PUBLIC_AUTHGEAR_END_POINT as string,
  redirectURI: process.env.EXPO_PUBLIC_AUTHGEAR_REDIRECT_URI as string,
};

export function formatErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}

export function checkUserIsFullyRegistered(userInfo: UserInfo | null): boolean {
  if (!userInfo) {
    return false;
  }
  return !!(
    userInfo.birthdate &&
    userInfo.gender &&
    userInfo.givenName &&
    userInfo.familyName
  );
}
