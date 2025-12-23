/* eslint-disable */
import { TestIds } from 'react-native-google-mobile-ads';

type AdMobConfig = {
  bannerId: string;
};

export const ADMOB_CONFIG: AdMobConfig = {
  bannerId:
    (process.env.EXPO_PUBLIC_ADMOB_BANNER_ID_IOS as string) || TestIds.BANNER,
};

/**
 * 橫幅廣告（Banner Ads）
 * 最常見的廣告類型，通常顯示在應用的頂部或底部。
 */

// export const showInterstitial = async () => {
//   const interstitial = InterstitialAd.createForAdRequest(
//     ADMOB_CONFIG.interstitialId,
//   );

//   return new Promise<boolean>(resolve => {
//     const unsubscribeLoaded = interstitial.addAdEventListener(
//       AdEventType.LOADED,
//       () => {
//         interstitial.show();
//       },
//     );

//     const unsubscribeClosed = interstitial.addAdEventListener(
//       AdEventType.CLOSED,
//       () => {
//         unsubscribeLoaded();
//         unsubscribeClosed();
//         unsubscribeError();
//         resolve(true);
//       },
//     );

//     const unsubscribeError = interstitial.addAdEventListener(
//       AdEventType.ERROR,
//       error => {
//         unsubscribeLoaded();
//         unsubscribeClosed();
//         unsubscribeError();
//         resolve(false);
//       },
//     );
//     interstitial.load();
//   });
// };

// // 原生廣告視圖元件
// export const AdMobNativeView: React.FC<{
//   nativeAd: NativeAd;
//   style?: React.ComponentProps<typeof View>['style'];
// }> = ({ nativeAd, style }) => {
//   if (!nativeAd) return null;

//   return (
//     <NativeAdView nativeAd={nativeAd} style={style}>
//       {/*
//         原生廣告視圖需要在實際使用時按需定制
//         請參考官方文檔添加相應的 NativeMediaView、
//         NativeHeadlineView、NativeAdvertiserView 等子組件
//       */}
//     </NativeAdView>
//   );
// };

// export default {
//   showInterstitial,
//   //   AdMobBannerView,
//   loadNativeAd,
//   //   AdMobNativeView,
// };
