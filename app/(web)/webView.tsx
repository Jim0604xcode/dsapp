import React, { useEffect } from 'react';
import { WebView } from 'react-native-webview';
import { useNavigation } from '@react-navigation/native';
import { WebViewErrorEvent } from 'react-native-webview/lib/RNCWebViewNativeComponent';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { useRouter, useLocalSearchParams } from 'expo-router';

const WebViewScreen = () => {
  const router = useRouter();
  const navigation = useNavigation();
  const { url } = useLocalSearchParams();
  const handleError = (syntheticEvent: { nativeEvent: WebViewErrorEvent }) => {
    const { nativeEvent } = syntheticEvent;
    console.warn('WebView error: ', nativeEvent);
    router.back();
  };

  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          showRightButtonPressAble={false}
          title={''}
          titleAlignment="left"
          showBackButton={true}
        />
      ),
    });
  }, [navigation]);
  return (
    <WebView
      source={{ uri: url as string }}
      onError={handleError}
      nestedScrollEnabled={true}
    />
  );
};

export default WebViewScreen;
