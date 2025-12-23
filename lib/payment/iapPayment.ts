// /* eslint-disable */
// import { Platform } from 'react-native';
// import * as RNIap from 'react-native-iap';

// export type IapProduct = RNIap.Product | RNIap.Subscription;
// export type IapPurchase =
//   | RNIap.Purchase
//   | RNIap.ProductPurchase
//   | RNIap.SubscriptionPurchase;

// // let purchaseUpdateSubscription: any;
// // let purchaseErrorSubscription: any;

// // 初始化 IAP 連線
// export const initIAP = async () => {
//   try {
//     // await RNIap.initConnection();
//     // 可選：Android 清理殘留訂單
//     if (Platform.OS === 'android') {
//       // await RNIap.flushFailedPurchasesCachedAsPendingAndroid();
//     }
//   } catch (err) {
//     console.warn('IAP init error', err);
//     throw err;
//   }
// };

// export const endIAP = async () => {
//   // await RNIap.endConnection();
// };

// // 獲取商品（一次性/訂閱都可）
// export const getProducts = async (
//   skus: string[],
//   isSubscription = false,
// ): Promise<IapProduct[] | []> => {
//   if (isSubscription) {
//     // return await RNIap.getSubscriptions({ skus });
//   }
//   // return await RNIap.getProducts({ skus });
//   return [];
// };

// // 購買一次性商品
// export const buyProduct = async (sku: string, user_id: string) => {
//   // return await RNIap.requestPurchase({ sku, appAccountToken: user_id });
//   return {};
// };

// // 購買訂閱
// export const buySubscription = async (
//   sku: string,
//   userId: string,
//   offerToken?: string,
// ) => {
//   if (Platform.OS === 'android' && offerToken) {
//     // return await RNIap.requestSubscription({
//     //   sku,
//     //   subscriptionOffers: [{ sku, offerToken }],
//     //   appAccountToken: userId,
//     // });
//   } else {
//     // return await RNIap.requestSubscription({ sku, appAccountToken: userId });
//   }
//   return {};
// };

// export const clearTransactionIOS = async () => {
//   // await RNIap.clearTransactionIOS();
// };

// // 恢復購買（一次性/訂閱）
// export const restorePurchases = async (): Promise<IapPurchase[] | []> => {
//   // return await RNIap.getAvailablePurchases();
//   return [];
// };

// // 處理購買完成（消耗/確認）
// export const finishTransaction = async (
//   purchase: IapPurchase,
//   isConsumable = false,
// ) => {
//   try {
//     // await RNIap.finishTransaction({ purchase, isConsumable });
//   } catch (err) {
//     console.warn('finishTransaction error', err);
//   }
// };

// // 註冊購買監聽
// export const registerPurchaseListener = (
//   onPurchase: (purchase: IapPurchase) => void,
//   onError: (error: any) => void,
// ) => {
//   // purchaseUpdateSubscription = RNIap.purchaseUpdatedListener(
//   //   async (purchase: IapPurchase) => {
//   //     onPurchase(purchase);
//   //   },
//   // );
//   // purchaseErrorSubscription = RNIap.purchaseErrorListener((error: any) => {
//   //   onError(error);
//   // });
// };

// // 移除監聽
// export const removePurchaseListener = () => {
//   // if (purchaseUpdateSubscription) purchaseUpdateSubscription.remove();
//   // if (purchaseErrorSubscription) purchaseErrorSubscription.remove();
// };
