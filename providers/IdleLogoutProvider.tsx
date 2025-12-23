import React, { useEffect, useRef, useCallback, createContext } from 'react';
import { AppState, Keyboard, Alert, View } from 'react-native';
import { TapGestureHandler } from 'react-native-gesture-handler';

import { authService } from '../lib/auth/authgear';
import { translate } from '@/lib/i18n';
import { router } from 'expo-router';
import SCREENS from '@/constants/screens';
import { StoreModel } from '@/store';
import { useStoreState } from 'easy-peasy';
import moment from 'moment';
import { useAuth } from '@/hooks/useAuth';

const IDLE_TIMEOUT = 30 * 60 * 1000; // 30 minutes
const WARNING_TIMEOUT = 25 * 60 * 1000; // 25 minutes - warning appears 5 minutes before logout
export const IdleLogoutContext = createContext<Record<string, never>>({});

export const IdleLogoutProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const userId = useStoreState((state: StoreModel) => state.auth.userId);
  const userIdRef = useRef<string | null | undefined>(userId);

  useEffect(() => {
    userIdRef.current = userId;
  }, [userId]);

  const timer = useRef<NodeJS.Timeout | null>(null);
  const warningTimer = useRef<NodeJS.Timeout | null>(null);

  const lastActiveTime = useRef(moment());
  const appState = useRef(AppState.currentState);
  const { fetchUserInfo } = useAuth();
  const isWarningShownRef = useRef(false);
  const isLoggedOutRef = useRef(false);
  const showWarningRef = useRef<() => void>(() => {});
  const resetTimerRef = useRef<() => void>(() => {});

  const handleIdle = useCallback(async () => {
    if (isLoggedOutRef.current) return;
    isLoggedOutRef.current = true;
    await authService.logout();
    router.replace(SCREENS.LOGIN);

    Alert.alert(
      translate('errors.idle.title'),
      translate('errors.idle.message'),
    );
  }, []);

  const resetTimer = useCallback(() => {
    const currentUserId = userIdRef.current;
    if (!currentUserId) return;
    // Clear both timers
    if (timer.current) clearTimeout(timer.current);
    if (warningTimer.current) clearTimeout(warningTimer.current);

    // Set the warning timer (25 minutes)
    warningTimer.current = setTimeout(() => {
      showWarningRef.current();
    }, WARNING_TIMEOUT);

    // Set the logout timer (30 minutes)
    timer.current = setTimeout(() => {
      void handleIdle();
    }, IDLE_TIMEOUT);
  }, [handleIdle]);

  const showWarning = useCallback(() => {
    if (isWarningShownRef.current) return;
    isWarningShownRef.current = true;
    Alert.alert(
      translate('errors.idle.title'),
      translate('errors.idle.warning'),
      [
        {
          text: translate('errors.alert.ok'),
          onPress: () => {
            isWarningShownRef.current = false;
            if (userIdRef.current) {
              fetchUserInfo().catch(console.error);
            }
            resetTimerRef.current();
          },
        },
      ],
    );
  }, [fetchUserInfo]);

  useEffect(() => {
    showWarningRef.current = showWarning;
  }, [showWarning]);

  useEffect(() => {
    resetTimerRef.current = resetTimer;
  }, [resetTimer]);

  useEffect(() => {
    if (!userId) return;

    resetTimer();
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (
        appState.current.match(/active/) &&
        nextAppState.match(/inactive|background/)
      ) {
        // switch to inactive or background
        lastActiveTime.current = moment();
        if (timer.current) clearTimeout(timer.current);
        if (warningTimer.current) clearTimeout(warningTimer.current);
      }
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        // switch to active
        const now = moment();
        if (now.diff(lastActiveTime.current, 'milliseconds') > IDLE_TIMEOUT) {
          void handleIdle();
        } else if (
          now.diff(lastActiveTime.current, 'milliseconds') > WARNING_TIMEOUT
        ) {
          showWarning();
        } else {
          resetTimer();
        }
      }
      appState.current = nextAppState;
    });

    const keyboardShowListener = Keyboard.addListener(
      'keyboardDidShow',
      resetTimer,
    );
    const keyboardHideListener = Keyboard.addListener(
      'keyboardDidHide',
      resetTimer,
    );

    return () => {
      if (timer.current) clearTimeout(timer.current);
      if (warningTimer.current) clearTimeout(warningTimer.current);
      subscription.remove();
      keyboardShowListener.remove();
      keyboardHideListener.remove();
    };
  }, [resetTimer, handleIdle, userId, showWarning]);

  return (
    <IdleLogoutContext.Provider value={{}}>
      <TapGestureHandler onActivated={resetTimer}>
        <View style={{ flex: 1, backgroundColor: 'transparent' }}>
          {children}
        </View>
      </TapGestureHandler>
    </IdleLogoutContext.Provider>
  );
};
