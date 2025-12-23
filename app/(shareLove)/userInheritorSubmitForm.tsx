/* eslint-disable */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as Contacts from 'expo-contacts';
import {
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  FlatList,
  Alert,
  Keyboard,
} from 'react-native';
import {
  ControlledInput,
  Text,
  TouchableOpacity_,
  useModal,
  View,
} from '@/components/ui';
import { colors, Input, Button } from '@/components/ui';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { Controller, useForm } from 'react-hook-form';
import { translate } from '@/lib';
import AntDesign from '@expo/vector-icons/AntDesign';

import { yupResolver } from '@hookform/resolvers/yup';
import { CountryPicker } from 'react-native-country-codes-picker';
import { useUserInheritorSubmitFormViewModel } from '@/viewModels/userInheritorSubmitForm/userInheritorSubmitFormViewModels';
import {
  uiFormSchema,
  uiFormState,
} from '@/viewModels/userInheritorSubmitForm/userInheritorSubmitFormModel';
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
} from '@gorhom/bottom-sheet';
import { BottomSheetDefaultBackdropProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useMessage } from '@/constants/messageContext';
import HighLightTitle from '@/components/ui/HighLightTitle';
import styles from '@/constants/cssBase';
import RegularInput from '@/components/ui/RegularInput';
import { getStorageLanguage } from '@/lib/storage';
import ContactSelectionBottomSheet from '@/components/UserPermission/ContactSelectionBottomSheet';

export const getUiFormDefaultValues = () => {
  return {
    id: null,
    first_name: '',
    last_name: '',
    callingCode: '+852',
    phone_number: '',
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

const UserInheritorSubmitForm: React.FC = () => {
  const { submitForm } = useUserInheritorSubmitFormViewModel();
  const [contactList, setContactList] = useState<
    { first_name: string; last_name: string; phone_number: string }[]
  >([]); // 聯絡人列表
  const { showMessage } = useMessage();
  const navigation = useNavigation();
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<uiFormState>({
    resolver: getUiFormYupResolver(),
    defaultValues: getUiFormDefaultValues(),
  });
  const language = getStorageLanguage();
  const [targetLanguage, setTargetLanguage] = useState('zh');
  const [showCountryList, setShowCountryList] = useState(false);
  const [sheetKey, setSheetKey] = useState(0);
  useEffect(() => {
    if (language === 'en') {
      setTargetLanguage('en');
    } else if (language === 'zh_hans') {
      setTargetLanguage('cn');
    } else {
      setTargetLanguage('zh');
    }
  }, [language]);

  const getContacts = useCallback(async () => {
    const { status } = await Contacts.requestPermissionsAsync();
    if (status === 'granted') {
      // 獲取聯絡人資料
      const res: Contacts.ContactResponse = await Contacts.getContactsAsync({
        fields: [
          Contacts.Fields.FirstName, // 名
          Contacts.Fields.LastName, // 姓
          Contacts.Fields.PhoneNumbers, // 電話號碼
        ],
        pageSize: 20,
        pageOffset: 0,
      });
      const contactList: Contacts.Contact[] = res.data;
      if (contactList.length > 0) {
        // 輸出第一個聯絡人作為範例

        setContactList(d => {
          const newD = [...d];
          contactList.forEach((item: Contacts.Contact) => {
            const firstName = item.firstName || '';
            const lastName = item.lastName || '';
            const phoneNumberObj = item.phoneNumbers?.filter(
              (item: Contacts.PhoneNumber) => item.label === 'mobile',
            );

            const phoneNumber =
              phoneNumberObj && phoneNumberObj.length > 0
                ? phoneNumberObj[0].number
                : '';
            // let callingCode = phoneNumberObj && phoneNumberObj.length > 0 ? phoneNumberObj[0].countryCode?.toUpperCase() : 'HK';
            // CountryCode Type not match to callingCode
            // if (!CountryCodeList.includes(callingCode as CountryCode)) {
            //   callingCode = 'HK'
            // }
            if (phoneNumber !== '') {
              newD.push({
                first_name: firstName,
                last_name: lastName,
                phone_number: phoneNumber || '',
                // callingCode: callingCode as CountryCode || 'HK' as CountryCode, // Default to 'HK' if undefined
              });
            }
          });
          return newD;
        });
      } else {
        showMessage(
          'info',
          translate('errors.user_inheritor.contact_not_found'),
        );
      }
    } else {
      showMessage('info', translate('errors.user_inheritor.reject_permission'));
    }
  }, []);

  // 定義 BottomSheetModal 的 ref
  const bottomSheetModalRef = useModal();

  // 點擊右箭頭時觸發 BottomSheetModal
  const handleOpenBottomSheet = useCallback(() => {
    setTimeout(() => {
      bottomSheetModalRef.present();
    }, 50);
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

  const renderContactItem = ({
    item,
  }: {
    item: { first_name: string; last_name: string; phone_number: string };
  }) => (
    <>
      <View className="w-[100%] border-[1px] border-gray-200 rounded-[20px] flex-row mb-[25px] p-[20px] justify-between">
        <TouchableOpacity
          className=""
          onPress={() => {
            setValue('first_name', item.first_name);
            setValue('last_name', item.last_name);
            setValue('phone_number', item.phone_number);

            bottomSheetModalRef.dismiss();
          }}>
          <Text className="font-base_500 text-base" style={styles.tx_p}>
            {item.first_name} {item.last_name}:
          </Text>
          <Text className="font-base_500 text-base" style={styles.tx_p}>
            {item.phone_number}
          </Text>
        </TouchableOpacity>
      </View>
    </>
  );
  const renderBottomSheetContent = () => (
    <BottomSheetView className="p-[16px]">
      {/* Add content here */}
      <FlatList
        data={contactList}
        renderItem={renderContactItem}
        keyExtractor={(item: {
          first_name: string;
          last_name: string;
          phone_number: string;
        }) => item.phone_number}
        scrollEnabled={true}
      />
    </BottomSheetView>
  );
  const router = useRouter();
  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          showRightButtonPressAble={true}
          // onBackPress={() => {
          //   router.replace({
          //     pathname: '/(shareLove)/userInheritor', // 动态路由
          //   });
          // }}
          onRightPress={() => {
            setSheetKey(prev => prev + 1);
            void getContacts();
            handleOpenBottomSheet();
          }}
          title={translate('shareLove.user_inheritor.header')}
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            <Text key={1} style={{ zIndex: 99 }}>
              {translate('shareLove.user_inheritor.header_inedit_r')}
            </Text>,
          ]}
        />
      ),
    });
  }, [
    navigation,
    handleSubmit,
    submitForm,
    getContacts,
    handleOpenBottomSheet,
    router,
  ]);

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

  const handleContactSelected = (contact: {
    phoneNumberPrefix: string | null;
    phoneNumber: string;
    firstName: string;
    lastName: string;
  }) => {
    setValue('callingCode', contact.phoneNumberPrefix || '+852');
    setValue('phone_number', contact.phoneNumber);
    setValue('first_name', contact.firstName);
    setValue('last_name', contact.lastName);
    bottomSheetModalRef.dismiss();
  };

  return (
    <>
      <View style={styles.bg_p}>
        <ScrollView className="p-[16px] mb-[140px]">
          <HighLightTitle
            caption={translate('shareLove.user_inheritor.form_caption1')}
          />

          <View
            className="p-[16px] mt-[12px] rounded-[8px]"
            style={styles.bg_s}>
            <View className="w-[100%]">
              <Text className="font-base_500 text-lg" style={styles.tx_p}>
                {translate('shareLove.user_inheritor.form_field1')}
                <Text style={{ color: colors.primary[500] }}>
                  {translate('common.input.requiredSymbol')}
                </Text>
              </Text>
            </View>

            <View className="flex-row gap-2 items-end">
              <View
                className="w-[34%] h-[40px] flex-row items-center border border-solid mb-[7px] mt-[7px] rounded-lg"
                style={{ borderColor: colors.textColors.border }}>
                <Controller
                  control={control}
                  name="callingCode"
                  rules={{ required: 'Country code is required' }}
                  render={({ field: { onChange, value } }) => (
                    <>
                      <TouchableOpacity
                        className="flex-row items-center justify-center mx-[18px]"
                        onPress={() => {
                          setShowCountryList(true);
                        }} // 打開選擇模態框
                      >
                        <Text className="ms-2 font-base_400 text-base text-color-primary">
                          {value || '+852'}
                        </Text>
                        <AntDesign
                          className="mx-4"
                          name="caretdown"
                          size={14}
                          style={{ color: colors.grey[400] }}
                        />

                        {/* <Ionicons name="chevron-down" size={20} color="#666" /> */}
                      </TouchableOpacity>
                      <CountryPicker
                        show={showCountryList}
                        lang={targetLanguage}
                        inputPlaceholder={translate('countryCode.placeholder')}
                        // when picker button press you will get the country object with dial code
                        pickerButtonOnPress={item => {
                          const callingCode = `${item.dial_code}`;
                          setShowCountryList(false);
                          onChange(callingCode);
                        }}
                        onBackdropPress={() => setShowCountryList(false)}
                        style={{ modal: { height: 600 } }}
                      />
                    </>
                  )}
                />
              </View>

              <View className="w-[64%]">
                <ControlledInput
                  multiline={false}
                  control={control}
                  name="phone_number"
                  placeholder={translate('common.input.placeholder')}
                  keyboardType="numeric"
                />
                {/* <Controller
                  control={control}
                  name="phone_number"
                  render={({ field: { onChange, value } }) => (
                    <Input
                      placeholder={translate('common.input.placeholder')}
                      value={value}
                      onChangeText={onChange}
                      keyboardType="numeric"
                    />
                  )}
                /> */}
              </View>
            </View>

            <View className="flex-row gap-2 mt-[5px]">
              <RegularInput
                control={control}
                name="first_name"
                label={translate('shareLove.user_inheritor.form_field2')}
                placeHolder={translate('common.input.placeholder')}
                className="w-[49%]"
                multiline={false}
                required={true}
              />
              <RegularInput
                control={control}
                name="last_name"
                label={translate('shareLove.user_inheritor.form_field3')}
                placeHolder={translate('common.input.placeholder')}
                className="w-[49%]"
                multiline={false}
                required={true}
              />
            </View>
          </View>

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

          <View
            className="py-[12px] px-[16px] w-[100%] items-center"
            style={styles.bg_s}>
            <Button
              className="w-[100%]"
              onPress={() => {
                Alert.alert(
                  translate('common.button.reminder'), // Alert title
                  translate('userInheritor.submitAlert'), // Alert message
                  [
                    {
                      text: translate('common.button.cancel'),
                    },
                    {
                      text: translate('common.button.add'),
                      onPress: () => {
                        // Call handleSubmit with submitForm
                        Keyboard.dismiss();
                        void handleSubmit(submitForm)();
                      },
                    },
                  ],
                  { cancelable: true }, // Allows dismissing the alert by tapping outside (optional)
                );
              }}
              label={translate('shareLove.user_inheritor.form_btn')}
              size="lg"
            />
          </View>
        </ScrollView>
      </View>

      <ContactSelectionBottomSheet
        key={sheetKey}
        bottomSheetModalRef={bottomSheetModalRef.ref}
        onSelectContact={handleContactSelected}
      />
    </>
  );
};

export default UserInheritorSubmitForm;
