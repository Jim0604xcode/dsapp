import React from 'react';
import { Text, View } from '@/components/ui';
import { colors } from '@/components/ui';
import Entypo from '@expo/vector-icons/Entypo';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { ResData } from '@/api/shareLove/userInheritor/userInheritorTypes';
import { translate } from '@/lib';
import styles from '@/constants/cssBase';
import { formatterDDMMYYYY } from '@/utils/moment';
const UserInheritorItem: React.FC<{
  i: number;
  obj: ResData;
  readOnly: boolean;
  openOptionsBottomSheet?: (status: string) => void;
  cbSetPid?: (id: number) => void;
}> = ({ i, obj, readOnly, openOptionsBottomSheet, cbSetPid }) => {
  return (
    <View className="my-4" key={i}>
      <View className="rounded-[8px] px-[16px] py-[12px]" style={styles.bg_s}>
        <View className="flex-row items-center">
          <View className="flex-row justify-center items-center bg-[#9A908D] w-[40px] h-[40px] me-[12px] rounded-[50]">
            <Text
              className="font-base_500 text-sm"
              style={{ color: colors.white }}>
              {obj.family_name}
            </Text>
          </View>

          <View className="w-auto flex-row justify-between flex-1">
            <View>
              <Text className="font-base_500 text-base" style={styles.tx_p}>
                {obj.family_name} {obj.given_name}
              </Text>
              <Text className="font-base_500 text-sm" style={styles.tx_s}>
                {obj.phone_number}
              </Text>
              <Text className="font-base_500 text-sm" style={styles.tx_s}>
                {formatterDDMMYYYY(obj.updated_at)}
              </Text>
            </View>
          </View>

          <View className="flex-row items-center ms-auto">
            <Text
              className="font-base_500 text-[12px]"
              style={[
                uStyles.status,
                obj.inviate_status === 'ACCEPT' && {
                  color: '#27AE60',
                  borderColor: '#27AE60',
                },
                obj.inviate_status === 'WIP' && {
                  color: '#F2994A',
                  borderColor: '#F2994A',
                },
                obj.inviate_status === 'EXPIRE' && {
                  color: '#A9A19E',
                  borderColor: '#A9A19E',
                },
                obj.inviate_status === 'REJECT' && {
                  color: '#FF3C3C',
                  borderColor: '#FF3C3C',
                },
              ]}>
              {obj.inviate_status === 'ACCEPT' &&
                translate('shareLove.user_inheritor.status1')}
              {obj.inviate_status === 'WIP' &&
                translate('shareLove.user_inheritor.status2')}
              {obj.inviate_status === 'EXPIRE' &&
                translate('shareLove.user_inheritor.status3')}
              {obj.inviate_status === 'REJECT' &&
                translate('shareLove.user_inheritor.status4')}
            </Text>
            {!readOnly && (
              <TouchableOpacity
                onPress={() => {
                  openOptionsBottomSheet!(obj.inviate_status);
                  cbSetPid!(obj.inheritor_id);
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
      </View>
    </View>
  );
};
const uStyles = StyleSheet.create({
  status: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderWidth: 2,
    borderRadius: 4,
    marginRight: 8,
  },
});
export default React.memo(UserInheritorItem);
