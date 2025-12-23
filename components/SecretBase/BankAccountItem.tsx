import React from 'react';
import { Text, View } from '@/components/ui';
import Entypo from '@expo/vector-icons/Entypo';
import { TouchableOpacity } from 'react-native';
import { colors } from '@/components/ui';
import { ResData } from '@/api/secretBase/bankAccount/bankAccountTypes';
import styles from '@/constants/cssBase';
import HyperLinkDetect from '@/components/HyperLinkDetect';
const BankAccountItem: React.FC<{
  i: number;
  obj: ResData;
  readOnly: boolean;
  bankAccFullName: (code: string) => string;
  currencyFullName: (code: string) => string;
  openOptionsBottomSheet?: () => void;
  cbSetPid?: (id: number) => void;
}> = ({
  i,
  obj,
  readOnly,
  bankAccFullName,
  currencyFullName,
  openOptionsBottomSheet,
  cbSetPid,
}) => {
  return (
    <View className="mb-[12px]" key={i}>
      <View className="p-[12px] gap-[12px] rounded-[12px]" style={styles.bg_s}>
        <View className="flex-row">
          <View className="w-10/12">
            <HyperLinkDetect
              content={bankAccFullName(obj.bank_account_name)}
              contentClassName={'font-base_500 text-lg'}
              contentStyle={styles.tx_p}
            />
          </View>
          <View className="w-2/12 flex-row justify-end">
            {!readOnly && (
              <TouchableOpacity
                onPress={() => {
                  openOptionsBottomSheet!();
                  cbSetPid!(obj.bank_account_id);
                }}>
                <Entypo
                  name="dots-three-horizontal"
                  size={24}
                  color={colors.textColors.secondary}
                />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View className="flex-row">
          <View className="w-12/12">
            <Text className="font-base_500 text-lg" style={styles.tx_p}>
              {obj.bank_account_number}
            </Text>
          </View>
        </View>

        <View className="flex-row">
          <View className="w-12/12">
            <Text className="font-base_400 text-[12px]" style={styles.tx_s}>
              {currencyFullName(obj.currency)}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default React.memo(BankAccountItem);
