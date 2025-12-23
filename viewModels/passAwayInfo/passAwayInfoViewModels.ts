/* eslint-disable */
import { useGetUserInheritorByAccept } from '@/api/shareLove/userInheritor/userInheritorService';
import {
  useCreatePassAway,
  useCreateApplePayment,
  useCreateGooglePayment,
} from '@/api/shareLove/passAway/passAwayService';
import { DDMMYYYYparseToISO, formatter } from '@/utils/moment';
import { paFormState } from '@/viewModels/passAwayInfo/passAwayInfoModel';
import { useCallback, useEffect } from 'react';
import {
  PaymentType,
  PaymentServiceProviderType,
} from '@/viewModels/passAwayInfo/passAwayInfoModel';
import { queryClient } from '@/api/common';
// import { useRouter } from 'expo-router';
import {
  AppleReqParams,
  GoogleReqParams,
} from '@/api/shareLove/passAway/passAwayTypes';
// import * as RNIap from 'react-native-iap';
import { Keyboard, Platform } from 'react-native';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { translate } from '@/lib';
import { useStoreState } from 'easy-peasy';
import store, { StoreModel } from '@/store';
// import * as iapPayment from '@/lib/payment/iapPayment';
import { useFocusEffect } from 'expo-router';
import { compressFile } from '@/lib/compressor';
import { LEGACY_IDS } from '@/constants/buttonId/lifePlanning/legacy';
import { log } from '@/analysis/analytics';
export const usePassAwayInfoViewModel = (
  isDead: boolean,
  bottomSheetDismiss?: () => void,
) => {
  // const router = useRouter();
  const userId = store.getState().auth.userId ?? 'SHOULD_NOT_ERROR';
  const deadUserID = useStoreState(
    (state: StoreModel) => state.deadUser.deadUserID,
  );
  const { data, isLoading, isRefetching, isFetching, error, refetch } =
    useGetUserInheritorByAccept(isDead, isDead ? deadUserID : 'self')();

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch]),
  );

  useEffect(() => {
    if (error) {
      showMessage('error', translate('errors.unknownError.message'));
    }
  }, [error]);
  const createPassAway = useCreatePassAway();
  const createApplePayment = useCreateApplePayment();
  const createGooglePayment = useCreateGooglePayment();
  const { setLoading } = useLoading();
  const { showMessage } = useMessage();

  // 初始化 IAP
  // const initIAP = useCallback(async () => {
  // await iapPayment.initIAP();
  // }, []);

  // 取得商品
  // const getProducts = useCallback(async (skus: string[]) => {
  //   setLoading(true);
  //   const products = await iapPayment.getProducts(skus, false);
  //   setLoading(false);
  //   return products;
  // }, []);

  // 註冊購買監聽
  // const registerPurchaseListener = useCallback(
  //   (onPurchase: any, onError: any) => {
  //     iapPayment.registerPurchaseListener(onPurchase, onError);
  //   },
  //   [],
  // );
  // const removePurchaseListener = useCallback(() => {
  //   iapPayment.removePurchaseListener();
  // }, []);

  // 恢復購買
  const restorePurchases = useCallback(async () => {
    // return await iapPayment.restorePurchases();
  }, []);

  // 清除缓存并重新获取数据
  const refetchWithCacheClear = useCallback(async () => {
    queryClient.invalidateQueries({
      queryKey: [
        'inheritor',
        'byAccept',
        'is_dead',
        isDead,
        isDead ? deadUserID : 'self',
      ],
    });
    // 重新获取数据
    return refetch();
  }, [isDead, deadUserID, refetch]);

  // 購買一次性商品
  const buyProduct = useCallback(
    async (sku: string, pid: number) => {
      log(LEGACY_IDS.INHERITING_ACCOUNTS.SUBMIT_AND_FINISH_PAYMENT);
      setLoading(true);
      // try {
      //   // const purchaseResult = await iapPayment.buyProduct(sku, userId);
      //   if (!purchaseResult) throw new Error('No purchase result');
      //   const purchases = Array.isArray(purchaseResult)
      //     ? purchaseResult
      //     : [purchaseResult];
      //   for (const purchase of purchases) {
      //     if (!purchase) continue;
      //     // await iapPayment.finishTransaction(purchase, true);
      //     if (Platform.OS === 'ios') {
      //       await createApplePayment.mutateAsync({
      //         pid: pid,
      //         reqBody: {
      //           receipt: purchase.transactionReceipt ?? '',
      //           product_id: purchase.productId ?? '',
      //           transaction_id: (purchase as any).transactionId ?? '',
      //         },
      //       });
      //     } else if (Platform.OS === 'android') {
      //       await createGooglePayment.mutateAsync({
      //         pid: pid,
      //         reqBody: {
      //           purchase_token: (purchase as any).purchaseToken ?? '',
      //           product_id: purchase.productId ?? '',
      //         },
      //       });
      //     }
      //   }
      //   showMessage('success', translate('passAwayInfo.purchaseSuccess'));
      //   refetchWithCacheClear();
      //   bottomSheetDismiss && bottomSheetDismiss();
      // } catch (err) {
      //   showMessage('error', translate('passAwayInfo.purchaseFailed'));
      // }
      setLoading(false);
    },
    [createApplePayment, createGooglePayment, refetchWithCacheClear],
  );

  // 提交表單，先建立 pre-transaction，再購買
  const submitForm = useCallback(
    async (data: paFormState) => {
      log(LEGACY_IDS.INHERITING_ACCOUNTS.SUBMIT_PRE_TRANSACTION);
      Keyboard.dismiss();
      data.death_time = DDMMYYYYparseToISO(data.death_time);
      setLoading(true);
      if (data.u_id) {
        const d = await compressFile(data.death_certificate, 'image');
        if (d.success) {
          data.death_certificate = d.compressedPath as string;
        }
        const i = await compressFile(data.id_card_copy, 'image');
        if (i.success) {
          data.id_card_copy = i.compressedPath as string;
        }
        const p = await compressFile(data.inheritor_id_proof, 'image');
        if (p.success) {
          data.inheritor_id_proof = p.compressedPath as string;
        }
        const r = await compressFile(data.relationship_proof, 'image');
        if (r.success) {
          data.relationship_proof = r.compressedPath as string;
        }
        createPassAway.mutate(
          {
            reqBody: {
              death_time: { ...data }.death_time,
              death_certificate: data.death_certificate,
              id_card_copy: data.id_card_copy,
              relationship_proof: data.relationship_proof,
              inheritor_id_proof: data.inheritor_id_proof,
              payment_service_provider:
                data.payment_service_provider as PaymentServiceProviderType,
              payment_type: data.payment_type as PaymentType,
              product_id: data.product_id,
            },
            u_id: data.u_id,
          },
          {
            onSuccess: (res, req) => {
              // buyProduct(req.reqBody.product_id, res.pai_id);
              refetchWithCacheClear();
              setLoading(false);
              bottomSheetDismiss && bottomSheetDismiss();
            },
            onError: error => {
              setLoading(false);
              showMessage('error', translate('passAwayInfo.submitFailed'));
            },
          },
        );
      }
      data.death_time = formatter(data.death_time);
    },
    [createPassAway, buyProduct, refetchWithCacheClear],
  );

  return {
    data,
    submitForm,
    isLoading: isLoading || isRefetching || isFetching,
    // getProducts,
    buyProduct,
    // registerPurchaseListener,
    // removePurchaseListener,
    restorePurchases,
    // initIAP,
    refetch: refetchWithCacheClear,
  };
};
