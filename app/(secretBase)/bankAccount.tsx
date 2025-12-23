/* eslint-disable */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { Text, View } from '@/components/ui';
import { colors, useModal } from '@/components/ui';
import { useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import styles from '@/constants/cssBase';
import { ResData } from '@/api/secretBase/bankAccount/bankAccountTypes';
import { bankList, Bank } from '@/utils/bank';
import { currencyList, Currency } from '@/utils/currency';
import Entypo from '@expo/vector-icons/Entypo';
import { SvgImages } from '@/assets/images';
import { SelectOptionListBottomSheetOption } from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import SelectOptionListBottomSheet from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import { useBankAccountViewModel } from '@/viewModels/bankAccount/bankAccountViewModels';
import BankAccountItem from '@/components/SecretBase/BankAccountItem';
import SkeletonLoading from '@/components/SkeletonLoading/SkeletonLoading';
import Empty from '@/components/Empty';
import { getStorageLanguage } from '@/lib/storage';
const BankAccount = () => {
  const language = getStorageLanguage();
  const router = useRouter();
  const navigation = useNavigation();
  const { data, handleDeleteBA, isLoading } = useBankAccountViewModel(false);
  const [pid, setPid] = useState(0);
  const [wd, setwd] = useState<ResData[]>([]);
  const findCurrencyFullName = (code: string) => {
    const currency = currencyList.filter((obj: Currency) => obj.code === code);
    if (currency.length === 0) {
      return '';
    }
    return `${currency[0].flag} ${language === 'en' ? currency[0].enName : language === 'zh_hans' ? currency[0].cnName : currency[0].name} ${code}`;
  };
  const currencyFullName = useMemo(() => findCurrencyFullName, []);

  const findBankAccFullName = (code: string) => {
    const bank = bankList.filter((obj: Bank) => obj.id === code);
    if (bank.length === 0) {
      return '';
    }
    return `${code} ${language === 'en' ? bank[0].enName : language === 'zh_hans' ? bank[0].cnName : bank[0].name}`;
  };
  const bankAccFullName = useMemo(() => findBankAccFullName, []);
  function AddMore() {
    return <SvgImages.AddMore width={20} height={20} key="AddMore" />;
  }
  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          showRightButtonPressAble={true}
          // onBackPress={() => {
          //   router.replace({
          //     pathname: '/(secretBase)/secretBase', // 动态路由
          //   });
          // }}
          onRightPress={handleAddNew}
          title={translate('secretBase.bankAccount.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            // <Text key={1}>{translate('secretBase.bankAccount.header_r')}</Text>,
            <AddMore />,
          ]}
        />
      ),
    });
  }, [navigation, router, pid]);
  const handleAddNew = () => {
    router.push({
      pathname: '/(secretBase)/bankAccountEditForm/[id]', // 动态路由
      params: { id: '0' }, // 明确传递 id 参数
    });
  };
  useEffect(() => {
    if (data && data.length > 0) {
      setwd(data);
    } else {
      setwd([]);
    }
  }, [data]);

  function EditIcon() {
    return SvgImages.EditIcon({
      fill: colors.grey[500],
      width: 20,
      height: 20,
    });
  }
  function DeleteIcon() {
    return SvgImages.DeleteIcon({
      fill: colors.error,
      width: 20,
      height: 20,
    });
  }
  const OptionsBottomSheetRef = useModal();
  const openOptionsBottomSheet = () => OptionsBottomSheetRef.present();

  const getOptions = useCallback((): SelectOptionListBottomSheetOption[] => {
    return [
      {
        id: 'edit',
        label: translate('common.moreoptions.edit'),
        leftIcon: EditIcon,
        onPress: () => {
          OptionsBottomSheetRef.dismiss();
          // Navigate to edit post
          router.push({
            pathname: '/(secretBase)/bankAccountEditForm/[id]', // 动态路由
            params: { id: pid }, // 明确传递 id 参数
          });
        },
      },
      {
        id: 'delete',
        label: translate('common.moreoptions.delete'),
        leftIcon: DeleteIcon,
        textColor: colors.error,
        onPress: () => {
          OptionsBottomSheetRef.dismiss();
          handleDeleteBA(pid);
        },
      },
    ];
  }, [OptionsBottomSheetRef, router]);
  const cbSetPid = useCallback((id: number) => {
    setPid(id);
  }, []);
  return (
    <>
      <View style={styles.bg_p}>
        <ScrollView className="p-[16px] mb-[140px]">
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
              handleAddNew={handleAddNew}
              isHighLigthTitle={false}
              emptyTitle={translate('secretBase.main.emptyTitle')}
              isEmptySubtitle={false}
              emptySubtitle={translate('secretBase.bankAccount.emptySubtitle')}
            />
          )}
          {!isLoading &&
            wd.length > 0 &&
            wd.map((obj, i) => (
              <BankAccountItem
                key={i}
                i={i}
                obj={obj}
                readOnly={false}
                bankAccFullName={bankAccFullName}
                currencyFullName={currencyFullName}
                openOptionsBottomSheet={openOptionsBottomSheet}
                cbSetPid={cbSetPid}
              />
            ))}
        </ScrollView>
      </View>

      <SelectOptionListBottomSheet
        bottomSheetModalRef={OptionsBottomSheetRef.ref}
        options={getOptions()}
      />
    </>
  );
};

export default BankAccount;
