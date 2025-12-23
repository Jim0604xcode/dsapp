import { View, Text } from '@/components/ui';
import React, { useEffect } from 'react';
import { ScrollView } from 'react-native';
import styles from '@/constants/cssBase';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { router } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import { Checkbox } from '@/components/ui/Checkbox';
import { useManageUserViewModel } from '@/viewModels/userpermission/manageUserViewModel';

const ManageUserScreen = () => {
  const {
    handleSubmitManageUserGroup,
    userData,
    formData,
    handleCheckboxChange,
  } = useManageUserViewModel();

  const navigation = useNavigation();
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          title={translate('common.moreoptions.manageUser')}
          showRightButtonPressAble={true}
          onRightPress={() => {
            void handleSubmitManageUserGroup(formData, {
              user_id: userData?.user_id || '',
              first_name: userData?.first_name || '',
              last_name: userData?.last_name || '',
              phone_number_prefix: userData?.phone_number_prefix || '',
              phone_number: userData?.phone_number || '',
            });
          }}
          showBackButton
          onBackPress={() => router.back()}
          rightComponents={[
            <Text key={1}>
              {translate('setting.manageUser.header_inedit_r')}
            </Text>,
          ]}
        />
      ),
    });
  }, [formData, handleSubmitManageUserGroup, navigation, userData]);

  return (
    <>
      <View style={styles.bg_p}>
        <ScrollView className="p-[16px] mb-[140px]">
          {formData.map(obj => (
            <View
              className="flex-row justify-between items-center border-b-2 border-textColors-border py-[12px]"
              key={obj.group_id}>
              <Text className="font-base_600 text-lg" style={styles.tx_p}>
                {obj.group_name}
              </Text>
              <Checkbox
                onChange={(checked: boolean) => {
                  handleCheckboxChange(obj.group_id, checked);
                }}
                checked={obj.selected_user_is_exist}
                accessibilityLabel={'group-' + obj.group_id}
              />
            </View>
          ))}
        </ScrollView>
      </View>
    </>
  );
};

export default ManageUserScreen;
