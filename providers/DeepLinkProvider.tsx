/* eslint-disable */
import React, { createContext, useEffect, useState, useRef } from 'react';
import * as Linking from 'expo-linking';
import { Actions, useStoreActions, useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import { useDeepLinkHandler } from '@/hooks/useDeepLinkHandler';

interface DeepLinkContextType {
  deepLinkValue: string | null;
  deepLinkPath: string | null;
  deepLinkData: Record<string, any> | null;
}

export const DeepLinkContext = createContext<DeepLinkContextType>({
  deepLinkValue: null,
  deepLinkPath: null,
  deepLinkData: null,
});

export const DeepLinkProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const deepLinkValue = null;
  const deepLinkPath = null;
  const deepLinkData = null;

  const { handleDeepLink } = useDeepLinkHandler();
  const token = useStoreState((state: StoreModel) => state.auth.token);
  const isHomeNavigated = useStoreState(
    (state: StoreModel) => state.auth.isHomeNavigated,
  );
  const isLoggedIn = token ? true : false;

  const pendingDeeplinkPath = useStoreState(
    (state: StoreModel) => state.deeplinkValue.pendingDeeplinkPath,
  );
  const setPendingDeeplinkPath = useStoreActions(
    (actions: Actions<StoreModel>) =>
      actions.deeplinkValue.setPendingDeeplinkPath,
  );

  const processedLinks = useRef<Set<string>>(new Set());

  const safeHandleDeepLink = (url: string) => {
    if (processedLinks.current.has(url)) {
      return;
    }

    processedLinks.current.add(url);

    handleDeepLink(url);
  };

  useEffect(() => {
    // check isHomeNavigated is true to ensure the initial navigation to home screen is done,
    // otherwise it will go back to the home screen after opening a deep link
    if (pendingDeeplinkPath && isLoggedIn && isHomeNavigated) {
      handleDeepLink(pendingDeeplinkPath).catch(error => {
        console.error('Error handling deep link:', error);
      });
      setPendingDeeplinkPath(null);
    }
  }, [
    pendingDeeplinkPath,
    setPendingDeeplinkPath,
    handleDeepLink,
    isLoggedIn,
    isHomeNavigated,
  ]);

  useEffect(() => {
    const handleInitialURL = async () => {
      const initialUrl = await Linking.getInitialURL();
      if (initialUrl) {
        safeHandleDeepLink(initialUrl);
      }
    };

    handleInitialURL();

    const subscription = Linking.addEventListener('url', ({ url }) => {
      safeHandleDeepLink(url);
    });

    return () => {
      subscription.remove();
    };
  }, []);

  return (
    <DeepLinkContext.Provider
      value={{
        deepLinkValue,
        deepLinkPath,
        deepLinkData,
      }}>
      {children}
    </DeepLinkContext.Provider>
  );
};
