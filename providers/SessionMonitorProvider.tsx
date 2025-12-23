import React, { useEffect, ReactNode, useRef } from 'react';
import { useSegments, usePathname } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import { SessionState } from '@authgear/react-native';
import store, { StoreModel } from '@/store';
import { useStoreState } from 'easy-peasy';

export function SessionMonitorProvider({ children }: { children: ReactNode }) {
  const { fetchUserInfo, isAuthenticated, sessionState } = useAuth();
  const token = useStoreState((state: StoreModel) => state.auth.token);
  const segments = useSegments();
  const pathname = usePathname();
  const authChanged = useRef(false);

  /*
  From authgear support team:
  If A user login in A device, and then login in B device, and then logout in A device.
  The solution is to use the authgear SessionState to check if the user is authenticated and keep fetchUserInfo in every navigation.

  Work flow:
  1. Every time the user navigates to a new screen, the useEffect will be triggered.
  2. If fetchUserInfo fails, authgear SessionState will be set to SessionState.Unknown. The token will automatically be refreshed to null.
  3. If next time api call, will use null token to call api.
  4. API will return 401/403 error. then session expired.
  */
  useEffect(() => {
    if (
      sessionState !== SessionState.Authenticated &&
      authChanged.current &&
      token
    ) {
      store.getActions().auth.errorLogout({ errorCode: 'invalid_token' });
      authChanged.current = false;
    }
  }, [sessionState, token]);

  useEffect(() => {
    if (isAuthenticated && token) {
      fetchUserInfo()
        .then(() => {
          authChanged.current = false;
        })
        .catch(() => {
          authChanged.current = true;
        });
    }
  }, [segments, pathname, isAuthenticated, fetchUserInfo, token]);

  return <>{children}</>;
}
