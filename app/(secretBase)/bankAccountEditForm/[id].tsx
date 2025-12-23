/* eslint-disable */
import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Keyboard,
  Dimensions,
} from 'react-native';
import { ControlledInput, Text, useModal, View } from '@/components/ui';
import { colors, Input } from '@/components/ui';
import { useBankAccountEditFormViewModels } from '@/viewModels/bankAccountEditForm/bankAccountEditFormViewModels';
import { translate } from '@/lib';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
} from '@gorhom/bottom-sheet';
import { BottomSheetDefaultBackdropProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';
import { bankList, Bank } from '@/utils/bank';
import { currencyList, Currency } from '@/utils/currency';
import { matchSorter } from 'match-sorter';

import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { useRouter } from 'expo-router';
import {
  baFormSchema,
  baFormState,
} from '@/viewModels/bankAccountEditForm/bankAccountEditFormModel';
import { getStorageLanguage } from '@/lib/storage';
import { useMessage } from '@/constants/messageContext';
import styles from '@/constants/cssBase';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { log } from '@/analysis/analytics';
import { SECRET_BASE_IDS } from '@/constants/buttonId/lifePlanning/secretBase';
export const getBaFormDefaultValues = () => {
  return {
    id: null,
    bank_account_name: '',
    bank_account_number: '',
    currency: '',
  };
};

export const getBaFormYupResolver = () => yupResolver(baFormSchema);

const BankAccountEditForm = () => {
  const language = getStorageLanguage();
  const { showMessage } = useMessage();
  const router = useRouter();
  const { data, submitForm } = useBankAccountEditFormViewModels();
  const insets = useSafeAreaInsets();
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<baFormState>({
    resolver: getBaFormYupResolver(),
    defaultValues: getBaFormDefaultValues(),
  });

  // 移除不需要的 sheetContent 状态
  const [filterBank, setFilterBank] = useState([...bankList]);
  const [filterCurrency, setFilterCurrency] = useState([...currencyList]);

  const navigation = useNavigation();

  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          showRightButtonPressAble={true}
          onRightPress={() => {
            Keyboard.dismiss();
            void handleSubmit(submitForm)();
          }}
          title={translate('secretBase.bankAccount.header_inedit')}
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            <Text key={1}>
              {translate('secretBase.bankAccount.header_inedit_r')}
            </Text>,
          ]}
        />
      ),
    });
  }, [navigation, handleSubmit, submitForm]);

  useEffect(() => {
    if (data && data.length > 0) {
      const d = data[0];
      setValue('bank_account_name', d.bank_account_name);
      setValue('bank_account_number', d.bank_account_number);
      setValue('currency', d.currency);

      setValue('id', d.bank_account_id);
    }
  }, [data, setValue]);

  // 添加初始化底部表单的效果
  useEffect(() => {
    // 确保底部表单在组件挂载时正确初始化
    const initializeBottomSheets = () => {
      try {
        // 确保底部表单已关闭
        bankBottomSheetRef.dismiss();
        currencyBottomSheetRef.dismiss();
        setActiveBottomSheet('none');
      } catch (e) {
        console.error('初始化底部表單出錯，這是正常的');
      }
    };

    initializeBottomSheets();

    // 在组件卸载时清理
    return () => {
      try {
        bankBottomSheetRef.dismiss();
        currencyBottomSheetRef.dismiss();
      } catch (e) {
        console.error('清理底部表單出錯，這是正常的');
      }
    };
  }, []);

  // 狀態管理

  // BottomSheet 引用
  const bankBottomSheetRef = useModal();
  const currencyBottomSheetRef = useModal();
  const [activeBottomSheet, setActiveBottomSheet] = useState<
    'none' | 'bank' | 'currency'
  >('none');

  // 開啟銀行 BottomSheet
  const openBankBottomSheet = () => {
    // 无论当前状态如何，先尝试关闭所有底部表单
    try {
      bankBottomSheetRef.dismiss();
      currencyBottomSheetRef.dismiss();
    } catch (e) {
      console.error('關閉底部表單出錯', e);
    }

    // 重置状态后重新打开
    setTimeout(() => {
      setActiveBottomSheet('bank');
      try {
        bankBottomSheetRef.present();
      } catch (e) {
        console.error('銀行底部表單顯示失敗', e);
        // 如果失败，尝试重新创建和打开
        setTimeout(() => {
          try {
            bankBottomSheetRef.present();
          } catch (e) {
            console.error('二次嘗試失敗', e);
          }
        }, 500);
      }
      setFilterBank([...bankList]);
    }, 300);
  };

  // 開啟貨幣 BottomSheet
  const openCurrencyBottomSheet = () => {
    // 无论当前状态如何，先尝试关闭所有底部表单
    try {
      bankBottomSheetRef.dismiss();
      currencyBottomSheetRef.dismiss();
    } catch (e) {
      console.error('關閉底部表單出錯', e);
    }

    // 重置状态后重新打开
    setTimeout(() => {
      setActiveBottomSheet('currency');
      try {
        currencyBottomSheetRef.present();
      } catch (e) {
        console.error('貨幣底部表單顯示失敗', e);
        // 如果失败，尝试重新创建和打开
        setTimeout(() => {
          try {
            currencyBottomSheetRef.present();
          } catch (e) {
            console.error('二次嘗試失敗', e);
          }
        }, 500);
      }
      setFilterCurrency([...currencyList]);
    }, 300);
  };

  // 選擇銀行
  const handleBankSelect = (bank: Bank) => {
    setValue('bank_account_name', bank.id);
    bankBottomSheetRef.dismiss();
    setActiveBottomSheet('none');
  };
  // 選擇幣別
  const handleCurrencySelect = (currency: Currency) => {
    setValue('currency', currency.code);
    currencyBottomSheetRef.dismiss();
    setActiveBottomSheet('none');
  };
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
  // 渲染銀行列表
  const renderBankItem = ({ item }: { item: Bank }) => (
    <TouchableOpacity
      className="border-b-2 border-textColors-border py-[12px]"
      onPress={() => handleBankSelect(item)}>
      <Text className="font-base_500 text-base text-textColors-primary px-[16px]">
        {item.id} {language === 'zh_hans' ? item.cnName : item.name}
      </Text>
      <Text className="font-base_500 text-base text-textColors-primary px-[16px]">
        {item.enName}
      </Text>
      <View className="border-b-1 border-color-gray-200" />
    </TouchableOpacity>
  );

  // 渲染幣別列表
  const renderCurrencyItem = ({ item }: { item: Currency }) => (
    <TouchableOpacity
      className="border-b-2 border-textColors-border py-[12px]"
      onPress={() => handleCurrencySelect(item)}>
      <Text className="font-base_500 text-base text-textColors-primary px-[16px]">
        {item.flag}{' '}
        {language === 'en'
          ? item.enName
          : language === 'zh_hans'
            ? item.cnName
            : item.name}{' '}
        {item.code}
      </Text>
      <View className="border-b-1 border-color-gray-200" />
    </TouchableOpacity>
  );

  const handleSearchBank = (t: string) => {
    setFilterBank(() => {
      const newTData: Bank[] = matchSorter([...bankList], t, {
        keys: ['id', 'name', 'enName', 'cnName'],
        threshold: matchSorter.rankings.CONTAINS,
      });
      return newTData;
    });
  };
  {
    /* 銀行名稱 BottomSheet */
  }
  const renderBankContent = () => (
    <BottomSheetView
      className="pt-[12px] flex-1 h-[100%]"
      style={{ paddingBottom: insets.bottom + 64 }}>
      <Text className="font-base_500 text-lg pb-[12px] text-center text-textColors-primary">
        {translate('secretBase.bankAccount.bs_bank_title')}
      </Text>
      <View className="border-b-1 border-color-gray-200" />
      <View className="px-[16px]">
        <Input
          placeholder={translate('common.input.placeholderSearch')}
          onChangeText={handleSearchBank}
        />
      </View>
      <FlatList
        data={filterBank}
        renderItem={renderBankItem}
        scrollEnabled={true}
        keyExtractor={item => item.id}
      />
    </BottomSheetView>
  );
  const handleSearchCurrency = (t: string) => {
    setFilterCurrency(() => {
      const newTData: Currency[] = matchSorter([...currencyList], t, {
        keys: ['code', 'name', 'flag', 'enName', 'cnName'],
        threshold: matchSorter.rankings.CONTAINS,
      });
      return newTData;
    });
  };
  {
    /* 幣別 BottomSheet */
  }
  const renderCurrencyContent = () => (
    <BottomSheetView
      className=" pt-[12px] flex-1 h-[100%]"
      style={{ paddingBottom: insets.bottom + 64 }}>
      <Text className="font-base_500 text-lg pb-[12px] text-center text-textColors-primary">
        {translate('secretBase.bankAccount.bs_currency_title')}
      </Text>
      <View className="border-b-1 border-color-gray-200" />
      <View className="px-[16px]">
        <Input
          placeholder={translate('common.input.placeholderSearch')}
          onChangeText={handleSearchCurrency}
        />
      </View>
      <FlatList
        data={filterCurrency}
        renderItem={renderCurrencyItem}
        scrollEnabled={true}
        keyExtractor={item => item.code}
      />
    </BottomSheetView>
  );
  return (
    <>
      <View style={styles.bg_p}>
        <ScrollView className="p-[16px] gap-[12px] mb-[140px]">
          <View
            className="p-[16px] gap-[12px] rounded-[8px]"
            style={styles.bg_s}>
            {/* 銀行名稱選擇 */}
            <View className="w-[100%]">
              <TouchableOpacity onPress={openBankBottomSheet}>
                <ControlledInput
                  control={control}
                  name="bank_account_name"
                  label={translate('secretBase.bankAccount.form_field1')}
                  placeholder={translate('common.input.placeholder')}
                  editable={false}
                  onPress={openBankBottomSheet}
                  required={true}
                />
              </TouchableOpacity>
            </View>

            <View className="w-[100%]">
              <ControlledInput
                control={control}
                name="bank_account_number"
                label={translate('secretBase.bankAccount.form_field2')}
                placeholder={translate('common.input.placeholder')}
                required={true}
              />
            </View>

            {/* 幣別選擇 */}
            <View className="w-[100%]">
              <TouchableOpacity onPress={openCurrencyBottomSheet}>
                <ControlledInput
                  control={control}
                  name="currency"
                  label={translate('secretBase.bankAccount.form_field3')}
                  placeholder={translate('common.input.placeholder')}
                  editable={false}
                  onPress={openCurrencyBottomSheet}
                  required={true}
                />
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>

      {/* BottomSheet */}
      <BottomSheetModal
        ref={bankBottomSheetRef.ref}
        index={0}
        snapPoints={['90%']}
        backdropComponent={renderBackdrop}
        maxDynamicContentSize={Dimensions.get('window').height * 0.8}
        enablePanDownToClose={true}
        enableContentPanningGesture={false}
        animationConfigs={{
          duration: 300,
        }}
        onDismiss={() => {
          setFilterBank([...bankList]);
          setActiveBottomSheet('none');
        }}>
        {renderBankContent()}
      </BottomSheetModal>

      <BottomSheetModal
        ref={currencyBottomSheetRef.ref}
        index={0}
        snapPoints={['90%']}
        backdropComponent={renderBackdrop}
        maxDynamicContentSize={Dimensions.get('window').height * 0.8}
        enablePanDownToClose={true}
        enableContentPanningGesture={false}
        animationConfigs={{
          duration: 300,
        }}
        onDismiss={() => {
          setFilterCurrency([...currencyList]);
          setActiveBottomSheet('none');
        }}>
        {renderCurrencyContent()}
      </BottomSheetModal>
    </>
  );
};

export default BankAccountEditForm;
