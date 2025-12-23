/* eslint-disable */
import '../global.css';
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from '@react-navigation/native';
import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useFonts } from 'expo-font';
import { useCallback, useEffect, useState } from 'react';
import { StoreProvider } from 'easy-peasy';
import store from '@/store';
import { APIProvider } from '@/api';
import { ActionSheetProvider } from '@expo/react-native-action-sheet';
import SCREENS from '@/constants/screens';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import React from 'react';
import { DateTimePickerProvider } from '@/providers/DateTimePickerProvider';
import { AddUserBottomSheetProvider } from '@/providers/AddUserBottomSheetProvider';
import { ImageFullScreenProvider } from '@/providers/ImageFullScreenProvider';
import { LoadingProvider } from '@/constants/loadingContext';
import { MessageProvider } from '@/constants/messageContext';
import { CustomPostTypeProvider } from '@/providers/CustomPostTypeProvider';
import { MoodSupportProvider } from '@/providers/MoodSupportProvider';
import {
  addSslPinningErrorListener,
  initializeSslPinning,
  PinningOptions,
  PinningError,
} from 'react-native-ssl-public-key-pinning';
import { Alert, View, Text, Platform } from 'react-native';
import { translate } from '@/lib';
import { SplashScreenProvider } from '@/providers/SplashScreenProvider';
import { AppsFlyerProvider } from '@/providers/AppsFlyerProvider';
import { DeepLinkProvider } from '@/providers/DeepLinkProvider';
import { IdleLogoutProvider } from '@/providers/IdleLogoutProvider';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import PushNotificationProvider from '@/providers/PushNotificationProvider';
import { SessionMonitorProvider } from '@/providers/SessionMonitorProvider';
import { FbSdkProvider } from '@/providers/FbSdkProvider';
import { PaperProvider } from 'react-native-paper';
import { LanguageProvider } from '@/lib/i18n/LanguageContext';
import RootDetection from '@kamarajcalm/react-native-root-detection';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [isBlocked, setIsBlocked] = useState(true);
  const [isSslPinningError, setIsSslPinningError] = useState(false);
  const [isSslPinningInitialized, setIsSslPinningInitialized] = useState(false);
  const isPorduction = process.env.EXPO_PUBLIC_APP_ENV === 'production';
  const isStaging = process.env.EXPO_PUBLIC_APP_ENV === 'staging';

  const [isFontReady] = useFonts({
    // for chiron hei hk font
    ChironHeiHK_400Regular: require('../assets/fonts/ChironHeiHK_400Regular.ttf'),
    ChironHeiHK_500Medium: require('../assets/fonts/ChironHeiHK_500Medium.ttf'),
    ChironHeiHK_700Bold: require('../assets/fonts/ChironHeiHK_700Bold.ttf'),
  });

  const sslErrorHandler = (error: PinningError) => {
    console.error('SSL Pinning Error:', JSON.stringify(error));
    setIsSslPinningError(true);
    setIsSslPinningInitialized(true);
  };

  const checkSecurity = useCallback(async () => {
    const isRooted = await RootDetection.isDeviceRooted();
    let isUsbDebugging = false;
    if (Platform.OS === 'android') {
      isUsbDebugging = await RootDetection.isDeveloperOptionsEnabled();
    }
    if (isRooted || isUsbDebugging) {
      Alert.alert(translate('common.errorTitleAtRoot'));
      setIsBlocked(true);
      void SplashScreen.hideAsync();
    } else {
      setIsBlocked(false);
    }
  }, []);

  useEffect(() => {
    if (isPorduction) {
      void checkSecurity();
    } else {
      setIsBlocked(false);
    }
  }, [checkSecurity, isPorduction]);
  useEffect(() => {
    if (!isPorduction && !isStaging) {
      return;
    }
    const sslPinning = async () => {
      try {
        const sslPinningConfig: PinningOptions = {};
        const hostname: string = new URL(process.env.EXPO_PUBLIC_BACKEND_URL)
          .hostname;
        sslPinningConfig[hostname] = {
          includeSubdomains: true,
          publicKeyHashes:
            process.env.EXPO_PUBLIC_BACKEND_PUBLIC_KEY_HASHES.split(','),
        };

        // sslPinningConfig['apiuat.deepsoulai.com'] = {
        //   includeSubdomains: true,
        //   publicKeyHashes: [
        //     'hko6Ftuz1Kh/Ygg0TwSR0mGv7tWUDnniSpT0goz5L84=',
        //     'ECTQkPa689BUPd0a6hOaZX4U80CYrCRg6Z8dAMpbR2k=',
        //     'K1ELBBmlYY3TT6smnAcMLUz2cDFhaHu8VW8YwAf532U=',
        //     '47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU=',
        //   ],
        // };

        await initializeSslPinning(sslPinningConfig).catch(sslErrorHandler);
      } catch (error) {
        sslErrorHandler(error as PinningError);
      }

      setIsSslPinningInitialized(true);
    };
    const subscription = addSslPinningErrorListener(sslErrorHandler);

    if (
      process.env.EXPO_PUBLIC_APP_ENV === 'staging' ||
      process.env.EXPO_PUBLIC_APP_ENV === 'production'
    ) {
      void sslPinning();
    } else {
      //Development Environment
      //disable ssl pinning
      setIsSslPinningInitialized(true);
      setIsSslPinningError(false);
    }

    return () => subscription.remove();
  }, [isPorduction, isStaging]);

  useEffect(() => {
    if (!isPorduction) {
      return;
    }
    if (isSslPinningError) {
      Alert.alert(
        translate('errors.networkError.title'),
        translate('errors.networkError.message'),
      );
    }
  }, [isSslPinningError, isPorduction]);

  useEffect(() => {
    if (
      !isFontReady &&
      isSslPinningInitialized &&
      isSslPinningError === false
    ) {
      void SplashScreen.hideAsync();
    }
  }, [isFontReady, isSslPinningError, isSslPinningInitialized]);

  if (
    !isFontReady ||
    (isPorduction && !isSslPinningInitialized) ||
    (isSslPinningInitialized && isSslPinningError)
  ) {
    return null;
  }

  return !isBlocked ? (
    <Providers>
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(shareLove)" options={{ headerShown: false }} />
        <Stack.Screen name="(secretBase)" options={{ headerShown: false }} />
        <Stack.Screen name="(finalChapter)" options={{ headerShown: false }} />
        <Stack.Screen
          name="(personalLifeOverviewChart)"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="(modal)"
          options={{
            headerShown: false,
            animation: 'slide_from_bottom',
            animationDuration: 300,
          }}
        />
        <Stack.Screen name="(post)" options={{ headerShown: false }} />
        <Stack.Screen name="(setting)" options={{ headerShown: false }} />
        <Stack.Screen
          name={SCREENS.ROOT_CUSTOMER}
          options={{ headerShown: false }}
        />
        <Stack.Screen name="tutorial" options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" />
        <Stack.Screen name="(web)" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="auto" />
    </Providers>
  ) : (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>{translate('common.errorAtRoot')}</Text>
    </View>
  );
}

function Providers({ children }: { children: React.ReactNode }) {
  const colorScheme = useColorScheme();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StoreProvider store={store}>
        <APIProvider>
          <KeyboardProvider>
            <PaperProvider>
              <ImageFullScreenProvider>
                <LoadingProvider>
                  <ActionSheetProvider>
                    <BottomSheetModalProvider>
                      <DateTimePickerProvider>
                        <AddUserBottomSheetProvider>
                          <MessageProvider>
                            <CustomPostTypeProvider>
                              <SplashScreenProvider>
                                <AppsFlyerProvider>
                                  <DeepLinkProvider>
                                    <MoodSupportProvider>
                                      <ThemeProvider
                                        value={
                                          colorScheme === 'dark'
                                            ? DarkTheme
                                            : DefaultTheme
                                        }>
                                        <IdleLogoutProvider>
                                          <PushNotificationProvider>
                                            <SessionMonitorProvider>
                                              <FbSdkProvider>
                                                <LanguageProvider>
                                                  {children}
                                                </LanguageProvider>
                                              </FbSdkProvider>
                                            </SessionMonitorProvider>
                                          </PushNotificationProvider>
                                        </IdleLogoutProvider>
                                      </ThemeProvider>
                                    </MoodSupportProvider>
                                  </DeepLinkProvider>
                                </AppsFlyerProvider>
                              </SplashScreenProvider>
                            </CustomPostTypeProvider>
                          </MessageProvider>
                        </AddUserBottomSheetProvider>
                      </DateTimePickerProvider>
                    </BottomSheetModalProvider>
                  </ActionSheetProvider>
                </LoadingProvider>
              </ImageFullScreenProvider>
            </PaperProvider>
          </KeyboardProvider>
        </APIProvider>
      </StoreProvider>
    </GestureHandlerRootView>
  );
}
