import { translate } from '@/lib';
import { Alert } from 'react-native';
import { router } from 'expo-router';
export const onOpenInAppBrowser = (link: string, needAlert: boolean = true) => {
  if (needAlert) {
    Alert.alert(
      translate('moodSupport.externalLink'),
      translate('moodSupport.disclaimer'),
      [
        {
          text: translate('common.button.cancel'),
          style: 'cancel',
        },
        {
          text: translate('common.button.confirm'),
          style: 'destructive',
          onPress: () => {
            // Open the link in an in-app browser.
            // void WebBrowser.openBrowserAsync(url);
            router.push({ pathname: '/(web)/webView', params: { url: link } });
          },
        },
      ],
      { cancelable: true },
    );
  } else {
    router.push({ pathname: '/(web)/webView', params: { url: link } });
  }
};
