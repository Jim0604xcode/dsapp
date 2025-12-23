import React from 'react';
import { Text, View } from '@/components/ui';
import { colors } from '@/components/ui';

import { StyleSheet, TouchableOpacity } from 'react-native';
import { translate } from '@/lib';
import { ResData_by_accept } from '@/api/shareLove/userInheritor/userInheritorTypes';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons'; // 用於顯示箭頭圖標
import styles from '@/constants/cssBase';
import { Actions, useStoreActions } from 'easy-peasy';
import { StoreModel } from '@/store';
import { useMessage } from '@/constants/messageContext';
import { formatterDDMMYYYY } from '@/utils/moment';

const PassAwayInfoItem: React.FC<{
  i: number;
  item: ResData_by_accept;
  readOnly: boolean;
  handleOpenBottomSheet?: (inheritor_id: number) => void;
}> = ({ i, item, readOnly, handleOpenBottomSheet }) => {
  const { putDeadUserIDState, putDeadNameState, putbirthdayState } =
    useStoreActions((actions: Actions<StoreModel>) => ({
      putDeadUserIDState: actions.deadUser.putDeadUserIDState,
      putDeadNameState: actions.deadUser.putDeadUserNameState,
      putbirthdayState: actions.deadUser.putbirthdayState,
    }));
  const { showMessage } = useMessage();
  const router = useRouter();
  return (
    <View className="my-4" key={i}>
      <View
        className="flex-row items-center rounded-[8px] px-[16px] py-[12px]"
        style={styles.bg_s}>
        <TouchableOpacity
          className="flex-row items-center"
          onPress={() => {
            // TODO if dead call dead user details page ( store dead user id for all api call)
            if (!readOnly) {
              if (item.ui_status === 'APPROVAL') {
                putDeadUserIDState(item.user_id);
                putDeadNameState(item.given_name + item.family_name);
                putbirthdayState(item.birthdate);
                router.push({
                  pathname: '/(shareLove)/deadUserMainView', // 动态路由
                });
              } else if (item.ui_status === 'VERIFY') {
                showMessage(
                  'info',
                  translate('shareLove.pass_away_info.verify'),
                );
              } else {
                // 'ACCEPT' -- after inheritor accepted user invite via sms ulink, for inheritor to view all user what is status such as ('WIP','ACCEPT','REJECT','EXPIRE')
                handleOpenBottomSheet!(item.inheritor_id);
              }
            }
          }}>
          <View className="flex-row items-center justify-center bg-[#9A908D] w-[60px] h-[60px] me-[12px] rounded-[50]">
            <Text
              className="font-base_500 text-sm"
              style={{ color: colors.white }}>
              {item.given_name}
            </Text>
          </View>

          <View className="flex-1">
            <Text className="font-base_500 text-base" style={styles.tx_p}>
              {item.given_name}
              {item.family_name}
            </Text>
            <Text className="font-base_500 text-sm" style={styles.tx_s}>
              {item.phone_number}
            </Text>
            <Text className="font-base_500 text-sm" style={styles.tx_s}>
              {translate('shareLove.pass_away_info.form_caption1')}
              {formatterDDMMYYYY(item.updated_at)}
            </Text>
          </View>

          <View className="flex-row items-center">
            {item.ui_status === 'APPROVAL' && (
              <Text
                className="font-base_500 text-[12px]"
                style={[pStyles.statusMemorial]}>
                {translate('shareLove.pass_away_info.form_caption2')}
              </Text>
            )}

            {item.ui_status === 'VERIFY' && (
              <Text
                className="font-base_500 text-[12px]"
                style={[pStyles.statusVerify]}>
                {translate('shareLove.pass_away_info.form_caption4')}
              </Text>
            )}

            {item.ui_status !== 'VERIFY' && item.ui_status !== 'APPROVAL' && (
              <Text
                className="font-base_500 text-[12px]"
                style={[pStyles.statusActive]}>
                {translate('shareLove.pass_away_info.form_caption3')}
              </Text>
            )}

            {!readOnly && (
              <Ionicons
                name="chevron-forward"
                size={22}
                color={colors.grey[300]}
              />
            )}
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};
const pStyles = StyleSheet.create({
  statusActive: {
    paddingVertical: 2,
    paddingHorizontal: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: '#27AE60',
    color: '#27AE60',
    marginRight: 4,
  },

  statusVerify: {
    paddingVertical: 2,
    paddingHorizontal: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: '#F2994A',
    color: '#F2994A',
    marginRight: 4,
  },
  statusMemorial: {
    paddingVertical: 2,
    paddingHorizontal: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: '#2D9CDB',
    color: '#2D9CDB',
    marginRight: 4,
  },
});
export default React.memo(PassAwayInfoItem);
