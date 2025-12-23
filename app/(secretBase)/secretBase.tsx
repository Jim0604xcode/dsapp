/* eslint-disable */
import React, { useCallback, useEffect, useState } from 'react';
import { SvgImages } from '@/assets/images'; // Import your SVG images
import {
  ScrollView,
  Platform,
  TouchableOpacity,
  FlatList,
  Alert,
} from 'react-native';
import styles from '@/constants/cssBase';
import { Text, useModal, View } from '@/components/ui';
import { colors } from '@/components/ui';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { useRouter } from 'expo-router';
// import * as RNIap from 'react-native-iap';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSecretBaseViewModel } from '@/viewModels/secretBase/secretBaseViewModels';
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import { Feather } from '@expo/vector-icons'; // 用於顯示箭頭圖標
import { BottomSheetDefaultBackdropProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';

import { useMessage } from '@/constants/messageContext';
import { ConditionalAdMobBannerView } from '@/components/AdMobBanner';
import { useAuth } from '@/hooks/useAuth';
import { useLoading } from '@/constants/loadingContext';
// import { endIAP, initIAP } from '@/lib/payment/iapPayment';
import { log } from '@/analysis/analytics';
import { SECRET_BASE_IDS } from '@/constants/buttonId/lifePlanning/secretBase';
import { useLanguage } from '@/lib/i18n/LanguageContext';

type DynamicPath =
  | '/(secretBase)/bankAccount'
  | '/(secretBase)/property'
  | '/(secretBase)/safetyDepositBox'
  | '/(secretBase)/confidentialEvent';
interface RouteType {
  r: DynamicPath;
  n: string;
  eventId: string;
}

interface RequestPaymentType {
  product_id: string;
  payment_service_provider: 'GOOGLE' | 'APPLE';
  payment_type: 'CONSUMPTION' | 'SUBSCRIPTION';
  payment_status: 'PENDING';
}

const SecretBase = () => {
  const { language } = useLanguage();
  useEffect(() => {
    setRouteList([
      {
        r: '/(secretBase)/bankAccount',
        n: translate('secretBase.bankAccount.header'),
        eventId: SECRET_BASE_IDS.NAV_BANK_ACCOUNTS,
      },
      {
        r: '/(secretBase)/property',
        n: translate('secretBase.property.header'),
        eventId: SECRET_BASE_IDS.NAV_PROPERTIES,
      },
      {
        r: '/(secretBase)/safetyDepositBox',
        n: translate('secretBase.safetyDepositBox.header'),
        eventId: SECRET_BASE_IDS.NAV_STRONG_BOXES,
      },
      {
        r: '/(secretBase)/confidentialEvent',
        n: translate('secretBase.confidentialEvent.header'),
        eventId: SECRET_BASE_IDS.NAV_TOP_SECRETS,
      },
    ]);
  }, [language]);
  const [routeList, setRouteList] = useState<RouteType[]>([]);
  const { reauthenticate } = useAuth();

  // const { getProducts, submitForm, checkSub, isValidSubUser } =
  //   useSecretBaseViewModel();
  const { setLoading } = useLoading();

  const [selectedPath, setSelectedPath] = useState<DynamicPath | null>(null);
  const [selectProduct, setSelectProduct] = useState('');
  const [PaymentData, setPaymentData] = useState<
    RequestPaymentType & { offerToken?: string }
  >({
    product_id: '',
    payment_service_provider: 'APPLE',
    payment_type: 'SUBSCRIPTION',
    payment_status: 'PENDING',
    offerToken: '',
  });

  const [sheetContent, setSheetContent] = useState<{
    content: 'status' | 'payment' | 'choose';
    snap: string;
  }>({
    content: 'status',
    snap: '70%',
  });
  // const [products, setProducts] = useState<RNIap.Product[]>([]);

  const productIds = Platform.select({
    ios: [process.env.EXPO_PUBLIC_S001, process.env.EXPO_PUBLIC_S002],
    android: [process.env.EXPO_PUBLIC_S001, process.env.EXPO_PUBLIC_S002],
  });
  // const getProduct = useCallback(async () => {
  //   setLoading(true);
  //   const availableProducts = await getProducts(productIds as string[]);
  //   //   [
  //   //     {
  //   //         "subscriptionOfferDetails": [
  //   //             {
  //   //                 "pricingPhases": {
  //   //                     "pricingPhaseList": [
  //   //                         {
  //   //                             "recurrenceMode": 1,
  //   //                             "priceAmountMicros": "9900000",
  //   //                             "billingCycleCount": 0,
  //   //                             "billingPeriod": "P1M",
  //   //                             "priceCurrencyCode": "HKD",
  //   //                             "formattedPrice": "HK$9.90"
  //   //                         }
  //   //                     ]
  //   //                 },
  //   //                 "offerToken": "Aezw0sm6GmGFuxVS9LhFuDMboZ5kcxCvnKv3V+A9KFNVG9gCpkG3iDhjoWMZffqEwHPwsC9MYOUeDzWXbTxF90FVKKxLvFoHjIN6k8Hs6OezvulA/Y4M",
  //   //                 "offerTags": [],
  //   //                 "offerId": null,
  //   //                 "basePlanId": "secertbase-auto-renew-month"
  //   //             }
  //   //         ],
  //   //         "name": "秘密基地月訂閱",
  //   //         "productType": "subs",
  //   //         "description": "",
  //   //         "title": "秘密基地月訂閱 (com.deepsoul.app.staging (unreviewed))",
  //   //         "productId": "uat_subscription001",
  //   //         "platform": "android"
  //   //     },
  //   //     {
  //   //         "subscriptionOfferDetails": [
  //   //             {
  //   //                 "pricingPhases": {
  //   //                     "pricingPhaseList": [
  //   //                         {
  //   //                             "recurrenceMode": 1,
  //   //                             "priceAmountMicros": "49900000",
  //   //                             "billingCycleCount": 0,
  //   //                             "billingPeriod": "P1Y",
  //   //                             "priceCurrencyCode": "HKD",
  //   //                             "formattedPrice": "HK$49.90"
  //   //                         }
  //   //                     ]
  //   //                 },
  //   //                 "offerToken": "Aezw0snf4KWuM9iyJ8SHMQgZd9Do1Vj9phbgclcVWFlLN2nE5Gel0bDF4y1NMVK9OvVTny5E4FkUerSj8Xgfd2pctjPmC2cM3hJRszVA6t92Ltop15bu",
  //   //                 "offerTags": [],
  //   //                 "offerId": null,
  //   //                 "basePlanId": "secertbase-auto-renew-year"
  //   //             }
  //   //         ],
  //   //         "name": "秘密基地年訂閱",
  //   //         "productType": "subs",
  //   //         "description": "",
  //   //         "title": "秘密基地年訂閱 (com.deepsoul.app.staging (unreviewed))",
  //   //         "productId": "uat_subscription002",
  //   //         "platform": "android"
  //   //     }
  //   // ]
  //   // 只保留有 type 屬性且為 'subs' 或 'sub' 的項目
  //   setProducts(
  //     (availableProducts as any[])
  //       .filter(
  //         p =>
  //           p &&
  //           typeof p === 'object' &&
  //           (['subs', 'sub'].includes(p.type) ||
  //             ['subs', 'sub'].includes(p.productType)),
  //       )
  //       .map(product => {
  //         if (product.platform === 'android') {
  //           // Android 特別處理
  //           let currency = '';
  //           let localizedPrice = '';
  //           if (
  //             product.subscriptionOfferDetails &&
  //             product.subscriptionOfferDetails[0] &&
  //             product.subscriptionOfferDetails[0].pricingPhases &&
  //             product.subscriptionOfferDetails[0].pricingPhases
  //               .pricingPhaseList &&
  //             product.subscriptionOfferDetails[0].pricingPhases
  //               .pricingPhaseList[0]
  //           ) {
  //             const phase =
  //               product.subscriptionOfferDetails[0].pricingPhases
  //                 .pricingPhaseList[0];
  //             currency = phase.priceCurrencyCode || '';
  //             localizedPrice = phase.formattedPrice || '';
  //           }
  //           return {
  //             ...product,
  //             currency,
  //             localizedPrice,
  //             type: product.productType || '',
  //           };
  //         } else {
  //           // iOS 或其他平台
  //           return {
  //             ...product,
  //             currency: product.currency || '',
  //             localizedPrice: product.price || '',
  //             type: product.type || '',
  //           };
  //         }
  //       }),
  //   );
  //   setLoading(false);
  // }, [getProducts]);

  const resetSheetContent = useCallback(() => {
    setSheetContent(s => {
      const d = { ...s };
      d.content = 'status';
      d.snap = '70%';
      return d;
    });
  }, []);

  // useEffect(() => {
  //   initIAP().catch(err => {
  //   });

  //   return () => {
  //     endIAP();
  //   };
  // }, []);

  // useEffect(() => {
  //   setLoading(true);
  //   checkSub(
  //     () => {},
  //     () => {
  //       handleOpenBottomSheet();
  //     },
  //   );
  // }, []);

  const router = useRouter();
  const navigation = useNavigation();

  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          showRightButtonPressAble={false}
          // onBackPress={() => {
          //   router.replace({
          //     pathname: '/(tabs)/profile',
          //   });
          // }}
          title={translate('secretBase.main.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
        />
      ),
    });
  }, [navigation, router]);

  // 定義 BottomSheetModal 的 ref
  const bottomSheetModalRef = useModal();

  // 點擊右箭頭時觸發 BottomSheetModal
  const handleOpenBottomSheet = useCallback(() => {
    bottomSheetModalRef.present();
  }, []);
  const handleCloseBottomSheet = useCallback(() => {
    setSheetContent(s => {
      const d = { ...s };
      d.content = 'status';
      d.snap = '70%';
      return d;
    });
    bottomSheetModalRef.dismiss();
  }, []);

  // 渲染 BottomSheetModal 的背景（Backdrop）
  const renderBackdrop = useCallback(
    (props: BottomSheetDefaultBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.5}
      />
    ),
    [],
  );
  // 第一個 UI（狀態確認）
  // const renderStatusContent = () => {
  //   function CrossIcon() {
  //         return (
  //           <SvgImages.CrossIcon width={22} height={22} key="CrossIcon" />
  //         );
  //   }
  //   function KeyIcon() {
  //         return (
  //           <SvgImages.KeyIcon width={120} height={120} key="KeyIcon" />
  //         );
  //   }
  //   function CheckedIcon() {
  //         return (
  //           <SvgImages.CheckedIcon width={18} height={18} key="CheckedIcon" />
  //         );
  //   }

  //   return (
  //   <BottomSheetView>
  //     <View className="flex-row items-center border-b-2 border-textColors-border py-[12px] px-[16px]">
  //       <View className="flex-1">
  //         <TouchableOpacity
  //           onPress={() => {
  //             bottomSheetModalRef.dismiss();
  //           }}>
  //           <CrossIcon />

  //         </TouchableOpacity>
  //       </View>

  //       <Text className="text-base font-base-500" style={styles.tx_p}>
  //         {translate('secretBase.main.header')}
  //       </Text>

  //       <View className="flex-1" />
  //     </View>

  //     <View className="border-b-2 border-textColors-border py-[12px] px-[16px]">
  //       <View className="mx-auto my-[20px]">
  //           <KeyIcon />
  //       </View>

  //       <Text className="text-xl font-base_500 " style={styles.tx_p}>
  //         {translate('secretBase.main.bs_caption1')}
  //       </Text>
  //       <Text className="text-sm font-base_400 mb-[12px]" style={styles.tx_s}>
  //         {translate('secretBase.main.bs_caption2')}
  //       </Text>
  //       <View className="flex-row items-center">
  //         <CheckedIcon />

  //         <Text className="ms-[8px] font-base_500 text-lg" style={styles.tx_p}>
  //           {translate('secretBase.main.bs_subscription_feature1')}
  //         </Text>
  //       </View>

  //       <View className="flex-row items-center">
  //         <CheckedIcon />

  //         <Text className="ms-[8px] font-base_500 text-lg" style={styles.tx_p}>
  //           {translate('secretBase.main.bs_subscription_feature2')}
  //         </Text>
  //       </View>

  //       <View className="flex-row items-center">
  //         <CheckedIcon />

  //         <Text className="ms-[8px] font-base_500 text-lg" style={styles.tx_p}>
  //           {translate('secretBase.main.bs_subscription_feature3')}
  //         </Text>
  //       </View>

  //       <View className="flex-row items-center">
  //         <CheckedIcon />

  //         <Text className="ms-[8px] font-base_500 text-lg" style={styles.tx_p}>
  //           {translate('secretBase.main.bs_subscription_feature4')}
  //         </Text>
  //       </View>
  //     </View>

  //     <View className="py-[12px] px-[16px]">
  //       <TouchableOpacity
  //         className="rounded-[6px] py-[8px] px-[20px] mb-[12px]"
  //         style={{ backgroundColor: '#FF3A42' }}
  //         onPress={() => {
  //           getProduct();
  //           setSheetContent(s => {
  //             const d = { ...s };
  //             d.content = 'payment';
  //             d.snap = '90%';
  //             return d;
  //           });
  //         }}>
  //         <Text
  //           className="text-base font-bold_700 mx-auto"
  //           style={{ color: colors.white }}>
  //           {translate('secretBase.main.bs_btn')}
  //         </Text>
  //       </TouchableOpacity>

  //       <Text className="font-base_400 text-sm" style={styles.tx_s}>
  //         {translate('secretBase.main.bs_caption3')}
  //       </Text>
  //     </View>
  //   </BottomSheetView>
  // )};

  // 第2個 UI（Payment）
  // const renderPaymentContent = () => (
  //   <>
  //     <BottomSheetView>
  //       <View className="flex-row items-center px-[16px] py-[12px] border-b-2 border-textColors-border">
  //         <Text className="flex-1 text-center text-base font-base_500">
  //           {translate('secretBase.main.select_plan')}
  //         </Text>
  //       </View>
  //       <ScrollView>
  //         <FlatList
  //           data={products
  //             .filter(product => ['subs', 'sub'].includes(product.type))
  //             .map(product => ({
  //               ...product,
  //               countryCode: product.countryCode || '',
  //               currency: product.currency || '',
  //               localizedPrice: product.price || product.localizedPrice,
  //             }))}
  //           renderItem={renderProductItem}
  //           keyExtractor={item => item.productId}
  //           scrollEnabled={false}
  //         />
  //         <View className="px-[16px]">
  //           <TouchableOpacity
  //             className="rounded-[6px] py-[8px] px-[20px] mb-[40px]"
  //             style={{ backgroundColor: '#FF3A42' }}
  //             onPress={async () => {
  //               // payment_type 固定為 SUBSCRIPTION
  //               const { offerToken, ...apiData } = PaymentData;
  //               await submitForm(
  //                 {
  //                   ...apiData,
  //                   payment_type: 'SUBSCRIPTION',
  //                 },
  //                 offerToken,
  //               );
  //               handleCloseBottomSheet();
  //             }}>
  //             <Text
  //               className="text-base font-bold_700 mx-auto"
  //               style={{ color: colors.white }}>
  //               {translate('shareLove.pass_away_info.bs_r_btn')}
  //             </Text>
  //           </TouchableOpacity>
  //         </View>
  //       </ScrollView>
  //     </BottomSheetView>
  //   </>
  // );

  // const renderProductItem = ({
  //   item,
  // }: {
  //   item: {
  //     countryCode: string;
  //     currency: string;
  //     description: string;
  //     productId: string;
  //     title: string;
  //     type: string;
  //     localizedPrice: string;
  //     platform?: string;
  //     subscriptionOfferDetails?: any[];
  //     name?: string;
  //   };
  // }) => (
  //   <>
  //     <View className="p-[12px] mb-[8px] flex-row justify-between items-center border-b-2 border-textColors-border">
  //       <View>
  //         <Text className="font-base_500 text-base" style={styles.tx_p}>
  //           {Platform.OS === 'ios'
  //             ? `${item.title} - ${item.currency} ${item.localizedPrice}`
  //             : `${item.name} -  ${item.localizedPrice}`}
  //         </Text>
  //       </View>
  //       <TouchableOpacity
  //         onPress={() => {
  //           setPaymentData(obj => {
  //             const newObj = { ...obj };
  //             newObj.payment_service_provider =
  //               Platform.OS === 'ios' ? 'APPLE' : 'GOOGLE';
  //             newObj.payment_type = 'SUBSCRIPTION';
  //             newObj.product_id = item.productId;
  //             newObj.payment_status = 'PENDING';
  //             // Android: 記錄 offerToken
  //             if (
  //               item.platform === 'android' &&
  //               item.subscriptionOfferDetails?.[0]?.offerToken
  //             ) {
  //               newObj.offerToken = item.subscriptionOfferDetails[0].offerToken;
  //             } else {
  //               newObj.offerToken = '';
  //             }
  //             return newObj;
  //           });
  //           setSelectProduct(item.productId);
  //         }}>
  //         <View className="w-[24px] h-[24px] flex-row justify-center items-center">
  //           {selectProduct === item.productId ? (
  //             <SvgImages.RadioInputSelected width={20} height={20} />
  //           ) : (
  //             <SvgImages.RadioInput width={20} height={20} />
  //           )}
  //         </View>
  //       </TouchableOpacity>
  //     </View>
  //   </>
  // );

  return (
    <>
      <View style={styles.bg_p}>
        <ScrollView className="p-[16px] mb-[140px]">
          <View className="mb-[12px]">
            <LinearGradient
              colors={['#FFD9D9', '#FFE0F8']}
              style={{ borderRadius: 6, marginTop: 12, padding: 8 }}>
              <Text className="font-base_500 text-base" style={styles.tx_s}>
                {translate('secretBase.main.caption1')}
              </Text>
            </LinearGradient>
          </View>

          {routeList.map((obj: RouteType, id: number) => (
            <View
              key={id}
              style={[
                styles.bg_s,
                {
                  borderBottomWidth: id === routeList.length - 1 ? 0 : 1,
                  borderBottomColor: colors.textColors.border,
                  borderTopLeftRadius: id === 0 ? 8 : 0,
                  borderTopRightRadius: id === 0 ? 8 : 0,
                  borderBottomLeftRadius: id === routeList.length - 1 ? 8 : 0,
                  borderBottomRightRadius: id === routeList.length - 1 ? 8 : 0,
                },
              ]}>
              <TouchableOpacity
                onPress={async () => {
                  log(obj.eventId);
                  // if (isValidSubUser) {
                  reauthenticate().then(result => {
                    if (result) {
                      setSelectedPath(obj.r);
                      router.push(obj.r);
                    }
                  });
                  // } else {
                  //   // showMessage('info', 'Please consider to purchase');
                  //   handleOpenBottomSheet();
                  // }
                }}>
                <View className="flex-row items-center justify-between border-b-1 border-textColors-border py-[12px] px-[16px]">
                  <View className="w-10/12">
                    <Text
                      className="font-base_500 text-base"
                      style={styles.tx_p}>
                      {obj.n}
                    </Text>
                  </View>

                  <View className="ms-auto">
                    <Ionicons
                      name="chevron-forward"
                      className="mt-[4px]"
                      size={20}
                      color="#B8B1AF"
                    />
                  </View>
                </View>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      </View>
      {/* <View className="absolute left-0 right-0 bottom-10">
        <ConditionalAdMobBannerView />
      </View> */}
      {/* 第一個 BottomSheetModal（狀態確認和選項列表） */}
      <BottomSheetModal
        ref={bottomSheetModalRef.ref}
        index={0}
        // snapPoints={[sheetContent.snap]}
        enableDynamicSizing={true}
        backdropComponent={renderBackdrop}
        enablePanDownToClose={true}
        enableContentPanningGesture={false}
        animationConfigs={{
          duration: 300,
        }}
        onDismiss={() => {
          bottomSheetModalRef.dismiss();
          setTimeout(() => {
            resetSheetContent();
          }, 100);
        }}>
        <BottomSheetScrollView>
          <></>
          {/* {sheetContent.content === 'status' && renderStatusContent()} */}
          {/* {sheetContent.content === 'payment' && renderPaymentContent()} */}
        </BottomSheetScrollView>
      </BottomSheetModal>
    </>
  );
};

export default SecretBase;
