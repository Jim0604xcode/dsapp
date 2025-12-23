/* eslint-disable */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ScrollView,
  Image,
  Platform,
  Alert,
} from 'react-native';
import { Text, View, useDateTimePickerConfig, useModal } from '@/components/ui';
import { SvgImages } from '@/assets/images'; // Import your SVG images
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import { Feather, Ionicons } from '@expo/vector-icons'; // 用於顯示箭頭圖標
import { BottomSheetDefaultBackdropProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';
import { ResData_by_accept } from '@/api/shareLove/userInheritor/userInheritorTypes';
import { translate, useSelectedLanguage } from '@/lib';
import { colors } from '@/components/ui';

import { Controller, useForm } from 'react-hook-form';
import * as ImagePicker from 'expo-image-picker';

import { yupResolver } from '@hookform/resolvers/yup';

// import * as RNIap from 'react-native-iap';
import { formatterDDMMYYYY } from '@/utils/moment';
import {
  paFormSchema,
  paFormState,
} from '@/viewModels/passAwayInfo/passAwayInfoModel';
import { usePassAwayInfoViewModel } from '@/viewModels/passAwayInfo/passAwayInfoViewModels';
import { LinearGradient } from 'expo-linear-gradient';

import { useNavigation, useRouter } from 'expo-router';
import { CustomHeader } from '@/components/ui/CustomHeader';
import PassAwayInfoItem from '@/components/ShareLove/PassAwayInfoItem';
import SkeletonLoading from '@/components/SkeletonLoading/SkeletonLoading';
import { useMessage } from '@/constants/messageContext';
import HighLightTitle from '@/components/ui/HighLightTitle';
import styles from '@/constants/cssBase';
import Empty from '@/components/Empty';
import moment from 'moment';
import DateTimePicker from '@react-native-community/datetimepicker';
import DateTimePickerBottomSheet from '@/components/ui/DatetimePickerBottomSheet';
import { useLanguage } from '@/lib/i18n/LanguageContext';
// import paiStyles from '@/constants/cssBase'
export const getPaFormDefaultValues = () => {
  return {
    u_id: null,
    death_time: '',
    death_certificate: '',
    id_card_copy: '',
    relationship_proof: '',
    inheritor_id_proof: '',
    payment_service_provider: '',
    payment_type: '',
    product_id: '',
  };
};
export const getPaFormYupResolver = () => yupResolver(paFormSchema);

// 定義按鈕的類型
interface ButtonItem {
  id: string;
  key:
    | 'death_certificate'
    | 'id_card_copy'
    | 'relationship_proof'
    | 'inheritor_id_proof';
  title: string;
}

const PassAwayInfo: React.FC = () => {
  // 定義 BottomSheetModal 的 ref
  const bottomSheetModalRef = useModal();
  const { data, submitForm, isLoading, getProducts } = usePassAwayInfoViewModel(
    false,
    () => bottomSheetModalRef.dismiss(),
  );
  const [products, setProducts] = useState<any>([]);
  const router = useRouter();
  const { showMessage } = useMessage();
  // 定義你嘅產品 ID（同 App Store Connect 入面一致）
  const productIds = Platform.select({
    ios: [
      process.env.EXPO_PUBLIC_C001, // 換成你嘅 Product ID
      process.env.EXPO_PUBLIC_C002,
      process.env.EXPO_PUBLIC_C003,
    ],
    android: [
      process.env.EXPO_PUBLIC_C001, // 換成你嘅 Product ID
      process.env.EXPO_PUBLIC_C002,
      process.env.EXPO_PUBLIC_C003,
    ],
  });
  const { language } = useLanguage();
  const datePickerLocal = language === 'en' ? 'en' : 'zh';
  const getProduct = useCallback(async () => {
    const availableProducts = await getProducts(productIds as string[]);
    setProducts(
      (availableProducts as any[]).filter(
        p => p && typeof p === 'object' && ['inapp', 'iap'].includes(p.type),
      ),
    );
  }, [getProducts]);

  // useEffect(() => {
  //   const initIAP = async () => {
  //     try {
  //       // 初始化 IAP 連接
  //       await RNIap.initConnection();
  //     } catch (error) {
  //       // showMessage('error', 'IAP 初始化失敗：' + error);
  //       showMessage('error', translate('errors.unknownError.message'));
  //     }
  //   };

  //   initIAP();

  //   // 清理連接
  //   return () => {
  //     RNIap.endConnection();
  //   };
  // }, []);

  const [wd, setwd] = useState<ResData_by_accept[]>([]);
  const [userObj, setUserObj] = useState<ResData_by_accept | null>(null);
  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<paFormState>({
    resolver: getPaFormYupResolver(),
    defaultValues: getPaFormDefaultValues(),
  });

  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          showRightButtonPressAble={true}
          // onBackPress={() => {
          //   router.replace({
          //     pathname: '/(shareLove)/shareLove', // 动态路由
          //   });
          // }}
          // onRightPress={() => {
          //   router.replace({
          //     pathname: '/(shareLove)/phoneBeneficiariesEditForm/[id]', // 动态路由
          //     params: { id: pid }, // 明确传递 id 参数
          //   });
          // }}
          title={translate('shareLove.pass_away_info.header')}
          titleAlignment="left"
          showBackButton={true}
          // rightComponents={[
          //   <Text key={1}>
          //     {translate('shareLove.phone_beneficiaries.header_r')}
          //   </Text>,
          // ]}
        />
      ),
    });
  }, [navigation, router]);

  // 控制 BottomSheetModal 顯示的內容（第一個 UI 或第二個 UI）
  const [sheetContent, setSheetContent] = useState<{
    content: 'status' | 'report' | 'payment';
    snap: string;
  }>({
    content: 'status',
    snap: '70%',
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const datePickerbottomSheetModalRef = useModal();
  const handlePresentDatePickerModalPress = useCallback(() => {
    setShowDatePicker(true);
    datePickerbottomSheetModalRef.present();
  }, []);
  const { formatDate } = useDateTimePickerConfig();

  const onDateChange = (selectedDate?: Date) => {
    setShowDatePicker(false);
    datePickerbottomSheetModalRef.dismiss();
    if (selectedDate) {
      // setValue('death_time', formatter(selectedDate.toISOString()));
      setValue('death_time', formatterDDMMYYYY(selectedDate.toISOString()));
    }

    setSheetContent(s => {
      const d = { ...s };
      d.content = 'report';
      d.snap = '90%';
      return d;
    });
  };

  useEffect(() => {
    if (data && data.length > 0) {
      setwd(data);
    } else {
      setwd([]);
    }
  }, [data]);

  // 點擊右箭頭時觸發 BottomSheetModal
  const handleOpenBottomSheet = useCallback(
    (u_id: number) => {
      bottomSheetModalRef.present();
      setValue('u_id', u_id);

      const userObj = wd.find(item => item.inheritor_id === u_id);
      if (userObj) {
        setUserObj(userObj);
      }
    },
    [wd],
  );

  const handleReportDeceased = useCallback(() => {
    setSheetContent(s => {
      const d = { ...s };
      d.content = 'report';
      d.snap = '90%';
      return d;
    });
  }, []);

  // const handlePaymentListDeceased = useCallback(() => {
  //   setSheetContent(s => {
  //     const d = { ...s };
  //     d.content = 'payment';
  //     d.snap = '90%';
  //     return d;
  //   });
  // }, []);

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

  const returnDate = (value: string): Date => {
    const [day, month, year] = value.split('/');
    const parsedDate = new Date(Number(year), Number(month) - 1, Number(day));
    return parsedDate;
  };
  function NoodleIcon() {
    return <SvgImages.NoodleIcon width={120} height={120} key="NoodleIcon" />;
  }
  // 第一個 UI（狀態確認）
  const renderStatusContent = () => {
    function CrossIcon() {
      return <SvgImages.CrossIcon width={20} height={20} key="CrossIcon" />;
    }
    return (
      <BottomSheetScrollView>
        <View className="flex-row item-center border-b-2 border-textColors-border py-[12px] px-[16px]">
          <TouchableOpacity
            onPress={() => {
              setSheetContent(s => {
                const d = { ...s };
                d.content = 'status';
                d.snap = '70%';
                return d;
              });
              bottomSheetModalRef.dismiss();
            }}>
            <CrossIcon />
          </TouchableOpacity>
          <Text
            className="flex-1 font-base_500 text-base mb-[12px] text-center"
            style={styles.tx_p}>
            {translate('shareLove.pass_away_info.bs_caption1')}
          </Text>
          <View className="ms-auto w-[30px]">{/* <Text>asdsa</Text> */}</View>
        </View>

        <View className="flex-row justify-center my-[24px]">
          <NoodleIcon />
        </View>

        <View className="border-b-2 border-textColors-border px-[16px]">
          <Text
            className="font-base_500 text-sm mb-[16px] text-center"
            style={styles.tx_s}>
            {translate('shareLove.pass_away_info.bs_caption2')}
          </Text>
        </View>

        <View className="px-[16px] pt-[12px] pb-[24px]">
          <TouchableOpacity
            className="px-[16px]"
            style={paiStyles.button}
            onPress={() => {
              handleReportDeceased();
              getProduct();
            }}>
            <Text
              className="font-bold_700 text-base"
              style={{ backgroundColor: colors.error, color: colors.white }}>
              {translate('shareLove.pass_away_info.bs_btn1')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="border-2 border-textColors-border px-[16px]"
            style={paiStyles.cancelButton}
            onPress={() => {
              setSheetContent(s => {
                const d = { ...s };
                d.content = 'status';
                d.snap = '70%';
                return d;
              });
              bottomSheetModalRef.dismiss();
            }}>
            <Text
              className="font-bold_700 text-base"
              style={{ color: colors.grey[800] }}>
              {translate('shareLove.pass_away_info.bs_btn2')}
            </Text>
          </TouchableOpacity>
        </View>
      </BottomSheetScrollView>
    );
  };

  const renderAndroidDatePicker = (
    value: string,
    onChange: (date: Date) => void,
  ) =>
    useCallback(() => {
      return (
        <DateTimePicker
          value={value ? returnDate(value) : new Date()}
          mode="date"
          display={'default'}
          onChange={(event, date) => {
            setShowDatePicker(false);
            if (date) {
              setTimeout(() => {
                onChange(date);
                onDateChange(date);
              }, 50);
            }
          }}
          minimumDate={moment().subtract(100, 'years').toDate()}
          maximumDate={new Date()}
          // style={styles.picker}
          locale={datePickerLocal}
        />
      );
    }, [datePickerLocal]);

  const renderIosDatePicker = (onChange: (date: Date) => void) =>
    useCallback(() => {
      return (
        <>
          <DateTimePickerBottomSheet
            bottomSheetModalRef={datePickerbottomSheetModalRef.ref}
            isVisible={showDatePicker}
            title={translate('shareLove.user_testament.form_field2')}
            showBackButton={true}
            onConfirm={date => {
              if (date) {
                onChange(date);
                onDateChange(date);
              }
              setShowDatePicker(false);
              datePickerbottomSheetModalRef.dismiss();
            }}
            maximumDate={new Date()}
            minimumDate={moment().subtract(100, 'years').toDate()}
            onCancel={() => setShowDatePicker(false)}
            confirmLabel={translate('common.button.confirm')}
            dateFormat={formatDate}
          />
        </>
      );
    }, [datePickerLocal]);

  // 第二個 UI（選項列表）
  const renderReportContent = () => (
    <BottomSheetScrollView>
      <View className="flex-row items-center px-[16px]">
        <TouchableOpacity
          className="flex-1 text-left"
          onPress={() => {
            setSheetContent(s => {
              const d = { ...s };
              d.content = 'status';
              d.snap = '70%';
              return d;
            });
            bottomSheetModalRef.dismiss();
          }}>
          <Text className="font-base_500 text-base" style={styles.tx_error}>
            {translate('shareLove.pass_away_info.bs_r_header_l')}
          </Text>
        </TouchableOpacity>

        <Text
          className="flex-1 text-center font-base_500 text-base"
          style={styles.tx_p}>
          {translate('shareLove.pass_away_info.bs_r_header')}
        </Text>
        <View className="flex-1" />
      </View>

      <View className="my-4" style={paiStyles.divider} />

      <ScrollView>
        <View className="px-[16px]">
          <LinearGradient
            colors={['#FFD9D9', '#FFE0F8']}
            style={{
              borderRadius: 8,
              padding: 8,
              marginBottom: 16,
              flex: 1, // 確保漸層框佔用可用空間
            }}>
            <View style={{ flex: 1 }}>
              <Text className="font-base_500 text-sm" style={styles.tx_s}>
                {translate('shareLove.pass_away_info.bs_r_caption1_start') +
                  userObj?.given_name +
                  userObj?.family_name +
                  translate('shareLove.pass_away_info.bs_r_caption1_end')}
              </Text>
              <Text className="font-base_500 text-sm" style={styles.tx_s}>
                {translate('shareLove.pass_away_info.bs_r_caption2')}
              </Text>

              <View className="flex-row items-center">
                <Text style={paiStyles.bulletPoint}></Text>
                <Text className="font-base_500 text-sm" style={styles.tx_s}>
                  {translate('shareLove.pass_away_info.bs_r_ls1')}
                </Text>
              </View>

              <View className="flex-row items-center">
                <Text style={paiStyles.bulletPoint}></Text>
                <Text className="font-base_500 text-sm" style={styles.tx_s}>
                  {translate('shareLove.pass_away_info.bs_r_ls2')}
                </Text>
              </View>

              <View className="flex-row items-center">
                <Text style={paiStyles.bulletPoint}></Text>
                <Text className="font-base_500 text-sm" style={styles.tx_s}>
                  {translate('shareLove.pass_away_info.bs_r_ls3')}
                </Text>
              </View>

              <View className="flex-row items-center">
                <Text style={paiStyles.bulletPoint}></Text>
                <Text className="font-base_500 text-sm" style={styles.tx_s}>
                  {translate('shareLove.pass_away_info.bs_r_ls4')}
                </Text>
              </View>

              <Text className="font-base_500 text-sm mt-6" style={styles.tx_s}>
                {translate('shareLove.pass_away_info.bs_r_caption3')}
              </Text>
            </View>
          </LinearGradient>
        </View>

        {/* Date Picker Bottom Sheet */}
        <View className="mt-4 mb-2 px-[12px]">
          <Text className="mb-[4px] font-base_500 text-lg" style={styles.tx_p}>
            {translate('shareLove.pass_away_info.bs_r_form_field1')}
            <Text style={{ color: colors.primary[500] }}>
              {translate('common.input.requiredSymbol')}
            </Text>
          </Text>
          <TouchableOpacity
            onPress={() => {
              if (Platform.OS === 'android') {
                setShowDatePicker(true);
              } else {
                setShowDatePicker(true);
                setTimeout(() => {
                  datePickerbottomSheetModalRef.present();
                }, 100);
              }
            }}
            className="flex-row items-center justify-between border border-textColors-border rounded-lg p-4">
            <Controller
              control={control}
              name="death_time"
              render={({ field: { value } }) => (
                <Text className="font-base_400 text-base" style={styles.tx_p}>
                  {value ? value : translate('common.select.placeholder')}
                </Text>
              )}
            />
            <Ionicons name="chevron-down" size={20} color="#666" />

            {showDatePicker && (
              <Controller
                control={control}
                name="death_time"
                render={({ field: { onChange, value } }) =>
                  Platform.OS === 'android'
                    ? renderAndroidDatePicker(value, onChange)()
                    : renderIosDatePicker(onChange)()
                }
              />
            )}
          </TouchableOpacity>
        </View>

        <View className="px-[16px]">
          <FlatList
            data={buttons}
            renderItem={renderImageItem}
            keyExtractor={item => item.id}
            scrollEnabled={false}
          />
        </View>

        <View className="my-4" style={paiStyles.divider} />

        <View className="px-[16px]">
          <TouchableOpacity
            className="w-100 mb-[200px] px-[24px] py-[12px] rounded-[8px] mt-[16px] items-center"
            style={{ backgroundColor: colors.error }}
            onPress={() => {
              // Alert.alert('submit')
              setValue(
                'product_id',
                process.env.EXPO_PUBLIC_NO_NEED_TO_PAY_CONSUMER,
              );
              setValue('payment_type', 'CONSUMPTION');
              setValue('payment_service_provider', 'APPLE');
              handleSubmit(submitForm)();
            }}>
            <Text
              className="font-bold_700 text-base"
              style={{ color: colors.white }}>
              {translate('shareLove.pass_away_info.bs_r_btn')}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </BottomSheetScrollView>
  );

  // 第3個 UI（Payment）
  const renderPaymentContent = () => (
    <>
      <BottomSheetView>
        <View className="flex-row items-center px-[16px]">
          <TouchableOpacity
            className="flex-1 text-left"
            onPress={() => {
              setSheetContent(s => {
                const d = { ...s };
                d.content = 'status';
                d.snap = '70%';
                return d;
              });
              bottomSheetModalRef.dismiss();
            }}>
            <Feather name="chevron-left" size={24} color={colors.error} />
          </TouchableOpacity>

          <Text
            className="flex-1 text-center min-w-[100px] font-base_500 text-base"
            style={styles.tx_p}>
            {translate('shareLove.pass_away_info.bs_p_header')}
          </Text>
          <View className="flex-1" />
        </View>

        <View className="my-4" style={paiStyles.divider} />

        <ScrollView>
          <View className="px-[16px]">
            <LinearGradient
              colors={['#FFD9D9', '#FFE0F8']}
              style={{ borderRadius: 8, padding: 8, marginBottom: 16 }}>
              <Text
                className="mb-[12px] font-base_500 text-sm"
                style={styles.tx_s}>
                {translate('shareLove.pass_away_info.bs_p_caption1')}
              </Text>
              <Text
                className="mb-[12px] font-base_500 text-sm"
                style={styles.tx_s}>
                {translate('shareLove.pass_away_info.bs_p_caption2')}
              </Text>
            </LinearGradient>
          </View>

          <FlatList
            data={products.map(product => ({
              ...product,
              countryCode: product.countryCode || '',
              currency: product.currency || '',
              localizedPrice: product.price || '',
            }))}
            renderItem={renderProductItem}
            keyExtractor={item => item.productId}
            scrollEnabled={false}
          />

          <View className="px-[16px]">
            <TouchableOpacity
              className="w-100 mb-[40px] px-[24px] py-[12px] rounded-[8px] mt-[16px] items-center"
              style={{ backgroundColor: colors.error }}
              onPress={() => {
                handleSubmit(submitForm)();
              }}>
              <Text
                className="font-bold_700 text-base"
                style={{ color: colors.white }}>
                {translate('shareLove.pass_away_info.bs_r_btn')}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </BottomSheetView>
    </>
  );

  // 按鈕數據
  const buttons: ButtonItem[] = [
    {
      id: '1',
      key: 'death_certificate',
      title: translate('shareLove.pass_away_info.bs_r_form_field2'),
    },
    {
      id: '2',
      key: 'id_card_copy',
      title: translate('shareLove.pass_away_info.bs_r_form_field3'),
    },
    {
      id: '3',
      key: 'relationship_proof',
      title: translate('shareLove.pass_away_info.bs_r_form_field4'),
    },
    {
      id: '4',
      key: 'inheritor_id_proof',
      title: translate('shareLove.pass_away_info.bs_r_form_field5'),
    },
  ];

  // 檢查權限並選擇圖片
  const pickImage = async (
    key:
      | 'death_certificate'
      | 'id_card_copy'
      | 'relationship_proof'
      | 'inheritor_id_proof',
  ) => {
    // 檢查相冊權限
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      // Alert.alert('權限被拒絕', '需要相冊權限來選擇圖片！');
      return;
    }

    // 打開圖片選擇器
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      // 更新對應按鈕的圖片
      setValue(key, result.assets[0].uri);
      // setImages((prevImages) => ({
      //   ...prevImages,
      //   [key]: result.assets[0].uri,
      // }));
    }
  };

  // 渲染每個按鈕和圖片
  const renderImageItem = ({ item }: { item: ButtonItem }) => (
    <TouchableOpacity
      style={paiStyles.optionButton}
      onPress={() => pickImage(item.key)}>
      {/* <Image /> */}
      <Controller
        control={control}
        name={item.key}
        render={({ field: { value } }) => (
          <>
            <Text className="font-base_500 text-lg" style={styles.tx_p}>
              {item.title}
              <Text style={{ color: colors.primary[500] }}>
                {translate('common.input.requiredSymbol')}
              </Text>
            </Text>
            {value ? (
              <Image source={{ uri: value }} style={paiStyles.image} />
            ) : (
              <Ionicons name="add" size={20} color="#FF3B30" />
            )}
          </>
        )}
      />
    </TouchableOpacity>
  );
  const [selectProduct, setSelectProduct] = useState('');
  const renderProductItem = ({
    item,
  }: {
    item: {
      countryCode: string;
      currency: string;
      description: string;
      productId: string;
      title: string;
      type: string;
      localizedPrice: string;
    };
  }) => (
    <>
      <View className="p-[12px] mb-[8px] flex-row justify-between items-center border-b-2 border-textColors-border">
        <View>
          <Text className="font-base_500 text-base" style={styles.tx_p}>
            {item.title}
          </Text>
          <Text className="font-base_500 text-sm" style={styles.tx_s}>
            {item.currency} - {item.localizedPrice}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => {
            setValue('product_id', item.productId);
            if (Platform.OS === 'ios') {
              setValue('payment_service_provider', 'APPLE');
            }
            if (Platform.OS === 'android') {
              setValue('payment_service_provider', 'GOOGLE');
            }
            setValue('payment_type', 'CONSUMPTION');
            setSelectProduct(item.productId);
          }}>
          {/* Radio icon using SVG */}
          <View style={paiStyles.radioContainer}>
            {selectProduct === item.productId ? (
              <SvgImages.RadioInputSelected width={20} height={20} />
            ) : (
              <SvgImages.RadioInput width={20} height={20} />
            )}
          </View>
        </TouchableOpacity>
      </View>
    </>
  );

  return (
    <>
      <View style={styles.bg_p}>
        <ScrollView className="p-[16px] mb-[140px]">
          <HighLightTitle
            caption={translate('shareLove.pass_away_info.caption')}
          />

          {/* 列表 */}
          {isLoading && (
            <View>
              {[1, 2, 3].map(i => (
                <SkeletonLoading key={i} isPostCard />
              ))}
            </View>
          )}

          {!isLoading && wd.length === 0 && (
            <Empty
              readonly={false}
              isHighLigthTitle={false}
              emptyTitle={translate('shareLove.main.emptyTitle')}
              isEmptySubtitle={true}
              emptySubtitle={''}
            />
          )}
          {!isLoading &&
            wd.length > 0 &&
            wd.map((obj, i) => (
              <PassAwayInfoItem
                i={i}
                item={obj}
                readOnly={false}
                handleOpenBottomSheet={handleOpenBottomSheet}
              />
            ))}
        </ScrollView>
      </View>

      {/* 第一個 BottomSheetModal（狀態確認和選項列表） */}
      <BottomSheetModal
        ref={bottomSheetModalRef.ref}
        index={0}
        snapPoints={[sheetContent.snap]}
        backdropComponent={renderBackdrop}
        enablePanDownToClose={true}
        enableContentPanningGesture={false}
        animationConfigs={{
          duration: 300,
        }}
        onDismiss={() => {
          setSheetContent(s => {
            const d = { ...s };
            d.content = 'status';
            d.snap = '70%';
            return d;
          });
        }}>
        {sheetContent.content === 'status' && renderStatusContent()}
        {sheetContent.content === 'report' && renderReportContent()}
        {/* {sheetContent.content === 'payment' && renderPaymentContent()} */}
      </BottomSheetModal>
    </>
  );
};
const paiStyles = StyleSheet.create({
  button: {
    backgroundColor: '#FF3B30',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginBottom: 8,
    width: '100%',
    alignItems: 'center',
  },

  cancelButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },

  optionButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },

  bulletPoint: {
    width: 4,
    height: 4,
    borderRadius: 50,
    marginTop: 4,
    marginLeft: 10,
    marginRight: 10,
    backgroundColor: colors.textColors.primary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.grey[100],
  },

  image: {
    width: 100,
    height: 100,
    marginTop: 10,
    borderRadius: 5,
  },
  radioContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 24,
    height: 24,
  },
});
export default PassAwayInfo;
