/* eslint-disable */
import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { View } from '@/components/ui';
import { colors } from '@/components/ui';
import { useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';

import { ResData } from '@/api/secretBase/bankAccount/bankAccountTypes';
import { bankList, Bank } from '@/utils/bank';
import { currencyList, Currency } from '@/utils/currency';
import { useBankAccountViewModel } from '@/viewModels/bankAccount/bankAccountViewModels';
import BankAccountItem from '@/components/SecretBase/BankAccountItem';
import SkeletonLoading from '@/components/SkeletonLoading/SkeletonLoading';
import styles from '@/constants/cssBase';
import Empty from '@/components/Empty';
import { getStorageLanguage } from '@/lib/storage';
const BankAccount = () => {
  const language = getStorageLanguage();
  const router = useRouter();
  const navigation = useNavigation();
  const { data, isLoading } = useBankAccountViewModel(true);

  const [wd, setwd] = useState<ResData[]>([]);
  const findCurrencyFullName = (code: string) => {
    const currency = currencyList.filter((obj: Currency) => obj.code === code);
    if (currency.length === 0) {
      return '';
    }
    return `${currency[0].flag} ${language === 'en' ? currency[0].enName : currency[0].name} ${code}`;
  };
  const currencyFullName = useMemo(() => findCurrencyFullName, []);

  const findBankAccFullName = (code: string) => {
    const bank = bankList.filter((obj: Bank) => obj.id === code);
    if (bank.length === 0) {
      return '';
    }
    return `${code} ${language === 'en' ? bank[0].enName : bank[0].name}`;
  };
  const bankAccFullName = useMemo(() => findBankAccFullName, []);

  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          // onBackPress={() => {
          //   router.replace({
          //     pathname: '/(secretBase)/secretBaseReadOnly', // 动态路由
          //   });
          // }}
          title={translate('secretBase.bankAccount.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
        />
      ),
    });
  }, [navigation, router]);

  useEffect(() => {
    if (data && data.length > 0) {
      setwd(data);
    } else {
      setwd([]);
    }
  }, [data]);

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
              readonly={true}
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
                readOnly={true}
                bankAccFullName={bankAccFullName}
                currencyFullName={currencyFullName}
              />
            ))}
        </ScrollView>
      </View>
    </>
  );
};

export default BankAccount;
