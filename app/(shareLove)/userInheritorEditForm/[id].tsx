/* eslint-disable */
import React, { useEffect, useState } from 'react';
import { StyleSheet, ScrollView, Switch, Keyboard } from 'react-native';
import { Text, TouchableOpacity_, View } from '@/components/ui';
import { colors } from '@/components/ui';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { Controller, useForm } from 'react-hook-form';
import { translate } from '@/lib';
import { ResData } from '@/api/shareLove/userInheritor/userInheritorTypes';
import { yupResolver } from '@hookform/resolvers/yup';
import {
  uiFormSchema,
  uiFormState,
} from '@/viewModels/userInheritorEditForm/userInheritorEditFormModel';
import { useUserInheritorEditFormViewModel } from '@/viewModels/userInheritorEditForm/userInheritorEditFormViewModels';
import { useMessage } from '@/constants/messageContext';
import styles from '@/constants/cssBase';
import UserInheritorItem from '@/components/ShareLove/UserInheritorItem';
export const getUiFormDefaultValues = () => {
  return {
    id: null,
    ALL: false,
    LB: false,
    OP: false,
    LET: false,
    SB: false,
    HM: false,
    MTS: false,
    LS: false,
    FC: false,
    PE: false,
  };
};

export const getUiFormYupResolver = () => yupResolver(uiFormSchema);

const UserInheritorEditForm: React.FC = () => {
  const navigation = useNavigation();
  const { showMessage } = useMessage();
  const [wd, setwd] = useState<ResData[]>([]);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<uiFormState>({
    resolver: getUiFormYupResolver(),
    defaultValues: getUiFormDefaultValues(),
  });

  const { data, id, submitForm } = useUserInheritorEditFormViewModel();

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
          // title={'test'}
          title={translate('shareLove.user_inheritor.header')}
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            <Text key={1}>
              {id
                ? translate('shareLove.user_inheritor.header_save')
                : translate('shareLove.user_inheritor.header_inedit_r')}
            </Text>,
          ]}
        />
      ),
    });
  }, [navigation, handleSubmit, submitForm]);

  useEffect(() => {
    if (data && data.length > 0) {
      const d = data[0];
      setValue('FC', d.FC);
      setValue('HM', d.HM);
      setValue('LB', d.LB);
      setValue('LET', d.LET);
      setValue('LS', d.LS);
      setValue('MTS', d.MTS);
      setValue('OP', d.OP);
      setValue('PE', d.PE);
      setValue('SB', d.SB);
      setValue('id', d.inheritor_id);
      setwd(data);
    } else {
      setwd([]);
    }
  }, [data, setValue]);

  // 定義開關的配置，包括標籤、圖標和對應的欄位名
  const switchConfig = [
    {
      name: 'ALL',
      label: translate('shareLove.user_inheritor.form_field14'),
      icon: '',
    },
    {
      name: 'LB',
      label: translate('shareLove.user_inheritor.form_field5'),
      icon: 'wb-sunny',
    },
    // {
    //   name: 'OP',
    //   label: translate('shareLove.user_inheritor.form_field6'),
    //   icon: 'bar-chart',
    // },
    {
      name: 'LET',
      label: translate('shareLove.user_inheritor.form_field7'),
      icon: 'sync',
    },
    {
      name: 'SB',
      label: translate('shareLove.user_inheritor.form_field8'),
      icon: 'lock',
    },
    {
      name: 'HM',
      label: translate('shareLove.user_inheritor.form_field9'),
      icon: 'favorite',
    },
    {
      name: 'MTS',
      label: translate('shareLove.user_inheritor.form_field10'),
      icon: 'email',
    },
    {
      name: 'LS',
      label: translate('shareLove.user_inheritor.form_field11'),
      icon: 'description',
    },
    {
      name: 'FC',
      label: translate('shareLove.user_inheritor.form_field12'),
      icon: 'list',
    },
    {
      name: 'PE',
      label: translate('shareLove.user_inheritor.form_field13'),
      icon: 'person',
    },
  ];
  // 當 "ALL" switch 改變時觸發的函數
  const handleAllSwitchChange = (value: boolean) => {
    if (value) {
      // 當 "ALL" 被設為 true 時，將所有其他 switch 設為 true
      switchConfig.forEach(item => {
        if (item.name !== 'ALL') {
          setValue(item.name as keyof uiFormState, value);
        }
      });
    }
  };
  return (
    <>
      <View style={styles.bg_p}>
        <ScrollView className="p-[16px] mb-[140px]">
          {wd.map((obj, i) => (
            <UserInheritorItem key={i} i={i} obj={obj} readOnly={true} />
          ))}

          <View className="mt-[24px] mb-[12px]">
            <Text className="font-bold_700 text-lg" style={styles.tx_p}>
              {translate('shareLove.user_inheritor.form_caption2')}
            </Text>
          </View>

          <View className="rounded-[8px]" style={styles.bg_s}>
            {switchConfig.map(item => (
              <>
                <View
                  key={item.name}
                  className="px-[16px] py-[12px] flex-row items-center justify-between border-b-2 border-textColors-border">
                  <View className="flex-row items-center">
                    {/* <Icon name={item.icon} size={20} color="#FF4D4F" /> */}
                    <Text
                      className="font-base_500 text-base"
                      style={styles.tx_p}>
                      {item.label}
                    </Text>
                  </View>
                  <Controller
                    control={control}
                    name={item.name as keyof uiFormState}
                    render={({ field: { onChange, value } }) => (
                      <TouchableOpacity_
                        activeOpacity={0.7}
                        onPress={() => {
                          onChange(!value); // 更新當前 switch 的值
                          if (item.name === 'ALL') {
                            handleAllSwitchChange(!value); // 如果是 "ALL"，觸發處理邏輯
                          }
                        }}>
                        <Switch
                          trackColor={{ false: '#767577', true: '#FF4D4F' }}
                          thumbColor={value ? '#fff' : '#f4f3f4'}
                          onValueChange={newValue => {
                            onChange(newValue); // 更新當前 switch 的值
                            if (item.name === 'ALL') {
                              handleAllSwitchChange(newValue); // 如果是 "ALL"，觸發處理邏輯
                            }
                          }}
                          value={!!value}
                        />
                      </TouchableOpacity_>
                    )}
                  />
                </View>
              </>
            ))}
          </View>
        </ScrollView>
      </View>
    </>
  );
};

export default UserInheritorEditForm;
