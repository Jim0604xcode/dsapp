/* eslint-disable */
import {
  useCreatePreTransaction,
  useCreateApplePaymentSubscription,
  useCreateGooglePaymentSubscription,
  useCheckSubscriptionIsExpire,
} from '@/api/secretBase/secretBase/secretBaseService';
import { useCallback, useState } from 'react';
// import { queryClient } from '@/api/common';
// import { useRouter } from 'expo-router';
import {
  AppleReqParams,
  GoogleReqParams,
  FormState,
} from '@/api/secretBase/secretBase/secretBaseTypes';
import { Keyboard, Platform } from 'react-native';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { translate } from '@/lib';
// import * as iapPayment from '@/lib/payment/iapPayment';
import store from '@/store';

export const useSecretBaseViewModel = () => {
  const [isValidSubUser, setIsValidSubUser] = useState(false);
  const checkSubscriptionIsExpire = useCheckSubscriptionIsExpire();
  const createPreTrx = useCreatePreTransaction();
  const createApplePayment = useCreateApplePaymentSubscription();
  const createGooglePayment = useCreateGooglePaymentSubscription();
  const { setLoading } = useLoading();
  const { showMessage } = useMessage();
  const userId =
    store.getState().auth.userId ?? 'SHOULD_NOT_EMPTY_OR_DEBUG_MODE';

  // 初始化 IAP
  // const initIAP = useCallback(async () => {
  //   await iapPayment.initIAP();
  // }, []);

  // // 取得訂閱商品
  // const getProducts = useCallback(async (skus: string[]) => {
  //   setLoading(true);
  //   const products = await iapPayment.getProducts(skus, true);
  //   setLoading(false);
  //   return products;
  // }, []);

  // // 註冊購買監聽
  // const registerPurchaseListener = useCallback(
  //   (onPurchase: any, onError: any) => {
  //     iapPayment.registerPurchaseListener(onPurchase, onError);
  //   },
  //   [],
  // );
  // const removePurchaseListener = useCallback(() => {
  //   iapPayment.removePurchaseListener();
  // }, []);

  // // 恢復購買
  // const restorePurchases = useCallback(async () => {
  //   return await iapPayment.restorePurchases();
  // }, []);

  // 購買訂閱
  const buySubscription = useCallback(
    async (sku: string, offerToken?: string) => {
      setLoading(true);
      // try {
      //   if (Platform.OS === 'ios') {
      //     await iapPayment.clearTransactionIOS();
      //   }
      //   const purchaseResult = await iapPayment.buySubscription(
      //     sku,
      //     userId,
      //     offerToken,
      //   );
      //   if (!purchaseResult) throw new Error('No purchase result');
      //   const purchases = Array.isArray(purchaseResult)
      //     ? purchaseResult
      //     : [purchaseResult];
      //   for (const purchase of purchases) {
      //     if (!purchase) continue;
      //     await iapPayment.finishTransaction(purchase, false);
      //     if (Platform.OS === 'ios') {
      //       try {
      //         const a = await createApplePayment.mutateAsync({
      //           reqBody: {
      //             receipt: purchase.transactionReceipt ?? '',
      //             product_id: purchase.productId ?? '',
      //             transaction_id: (purchase as any).transactionId ?? '',
      //           },
      //         });
      //       } catch (error) {
      //         console.error('createApplePayment error', error);
      //       }
      //     } else if (Platform.OS === 'android') {
      //       try {
      //         await createGooglePayment.mutateAsync({
      //           reqBody: {
      //             purchase_token: (purchase as any).purchaseToken ?? '',
      //             product_id: purchase.productId ?? '',
      //           },
      //         });
      //       } catch (error) {
      //         console.error('createGooglePayment error', error);
      //       }
      //     }
      //   }
      //   checkSub(
      //     () => {
      //       showMessage(
      //         'success',
      //         translate('secretBaseService.purchaseSuccess'),
      //       );
      //     },
      //     () => {
      //       showMessage('error', translate('secretBaseService.purchaseFailed'));
      //     },
      //   );
      // } catch (err) {
      //   console.error('buySubscription error', err);
      //   showMessage('error', translate('secretBaseService.purchaseFailed'));
      // }
      setLoading(false);
    },
    [createApplePayment, createGooglePayment],
  );

  const submitForm = useCallback(
    (data: FormState, offerToken?: string) => {
      Keyboard.dismiss();
      setLoading(true);
      createPreTrx.mutate(
        { reqBody: data },
        {
          onSuccess: res => {
            buySubscription(data.product_id, offerToken);
          },
          onError: error => {
            setLoading(false);
          },
        },
      );
    },
    [buySubscription, createPreTrx],
  );

  // 檢查訂閱狀態
  const checkSub = useCallback(
    (cb: () => void, errorCb?: () => void) => {
      checkSubscriptionIsExpire.mutate('', {
        onSuccess: res => {
          if (res === true) {
            setLoading(false);
            setIsValidSubUser(true);
            cb();
          } else {
            errorCb?.();
            setLoading(false);
            setIsValidSubUser(false);
          }
        },
        onError: error => {
          console.error('checkSub error', error);
          errorCb?.();
          setLoading(false);
        },
      });
    },
    [checkSubscriptionIsExpire],
  );

  return {
    // initIAP,
    // getProducts,
    buySubscription,
    // registerPurchaseListener,
    // removePurchaseListener,
    // restorePurchases,
    submitForm,
    checkSub,
    isValidSubUser,
  };
};
