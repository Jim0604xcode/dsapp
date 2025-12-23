import React, { useCallback, useState, useEffect } from 'react';
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import { View, Keyboard, Alert, Share } from 'react-native';
import { Button, Text, TouchableOpacity_, useModal } from '@/components/ui';
import { ControlledInput } from '@/components/ui/Input';
import { useForm, Controller } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { BottomSheetDefaultBackdropProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';
import {
  useAddUserToPermissionGroup,
  useUpdateUserInPermissionGroup,
} from '@/api/posts/permissionServices';
import { CountryPicker } from 'react-native-country-codes-picker';
import AntDesign from '@expo/vector-icons/AntDesign';
import { colors } from '@/components/ui';
import { ApiErrorResponseModel } from '@/api';
import { useApiErrorHandler } from '@/hooks/useErrorAlert';
import {
  PermissionsUser,
  UserAddOrEditPermissionInfoResponse,
} from '@/api/posts/types';
import ContactSelectionBottomSheet from './ContactSelectionBottomSheet';
import { translate } from '@/lib';
import { getStorageLanguage } from '@/lib/storage';
import { useAuth } from '@/hooks/useAuth';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BROWSABLE_USERS_IDS } from '@/constants/buttonId/settings/postSettings/browsableUsers';
import { log } from '@/analysis/analytics';
import { TampFixBottomSheetKeyboardAwareScrollView } from '../ui/ModalKeyboardAwareScrollView';

interface AddUserBottomSheetProps {
  bottomSheetModalRef: React.RefObject<BottomSheetModal>;
  groupId: number;
  onSuccess: () => void;
  user?: PermissionsUser | null;
  mode?: 'add' | 'edit';
  onClose?: () => void;
}

type FormValues = {
  phoneNumberPrefix: string;
  phoneNumber: string;
  firstName: string;
  lastName: string;
};

const schema = yup.object().shape({
  phoneNumberPrefix: yup
    .string()
    .required(translate('permission.addUser.validation.phonePrefix.required')),
  phoneNumber: yup
    .string()
    .required(translate('permission.addUser.validation.phoneNumber.required')),
  firstName: yup
    .string()
    .required(translate('permission.addUser.validation.firstName.required')),
  lastName: yup
    .string()
    .required(translate('permission.addUser.validation.lastName.required')),
});

const AddUserBottomSheet: React.FC<AddUserBottomSheetProps> = ({
  bottomSheetModalRef,
  groupId,
  onSuccess,
  user = null,
  mode = 'add',
  onClose,
}) => {
  const [apiError, setApiError] = useState<string | null>(null);
  const { isPending: isAddLoading, mutateAsync: addUser } =
    useAddUserToPermissionGroup();
  const { isPending: isEditLoading, mutateAsync: updateUser } =
    useUpdateUserInPermissionGroup();
  const isLoading = isAddLoading || isEditLoading;
  const handleError = useApiErrorHandler();
  const contactBottomSheetRef = useModal();
  const language = getStorageLanguage();
  const [targetLanguage, setTargetLanguage] = useState('zh');
  const [showCountryList, setShowCountryList] = useState(false);
  const { userInfo } = useAuth();
  const insets = useSafeAreaInsets();
  const [sheetKey, setSheetKey] = useState(0);

  useEffect(() => {
    if (language === 'en') {
      setTargetLanguage('en');
    } else if (language === 'zh_hans') {
      setTargetLanguage('cn');
    }
  }, [language]);

  const { control, handleSubmit, reset, setValue } = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: {
      phoneNumberPrefix: '+852',
      phoneNumber: '',
      firstName: '',
      lastName: '',
    },
  });

  const shareInvitation = useCallback(() => {
    try {
      const message = translate('errors.permission.shareInvitation.message');

      try {
        void Share.share(
          {
            message,
            title: translate(
              'errors.permission.shareInvitation.invitePopupTitle',
            ),
          },
          {
            dialogTitle: translate(
              'errors.permission.shareInvitation.invitePopupTitle',
            ),
          },
        );
      } catch (error) {
        console.error('Sharing error:', error);
      }
    } catch (error) {
      console.error('Sharing error:', error);
    }
  }, []);

  useEffect(() => {
    if (user && mode === 'edit') {
      setValue('phoneNumberPrefix', `+${user.phone_number_prefix}`);
      setValue('phoneNumber', user.phone_number.toString());
      setValue('firstName', user.first_name);
      setValue('lastName', user.last_name);
    }
  }, [user, mode, setValue]);

  const onDismiss = () => {
    if (onClose) {
      onClose();
    }
    reset();
    setApiError(null);
  };

  const showUserNotRegisteredPopup = () => {
    Alert.alert(
      translate('errors.permission.shareInvitation.invitePopupTitle'),
      translate('errors.permission.shareInvitation.invitePopupMessage'),
      [
        {
          text: translate('common.button.cancel'),
          style: 'cancel',
        },
        {
          text: translate(
            'errors.permission.shareInvitation.invitePopupInviteBtn',
          ),
          onPress: () => shareInvitation(),
        },
      ],
    );
  };

  const onPressSubmit = handleSubmit(async data => {
    const phoneNumber = data.phoneNumberPrefix + data.phoneNumber;
    if (userInfo?.phoneNumber === phoneNumber) {
      Alert.alert(translate('errors.phone_number_not_allowed_self'));
      return;
    }
    Keyboard.dismiss();
    setApiError(null);
    try {
      const prefixNumber = parseInt(
        data.phoneNumberPrefix.replace(/\D+/g, ''),
        10,
      );
      const phoneNumber = parseInt(data.phoneNumber.replace(/\D+/g, ''), 10);
      let response: UserAddOrEditPermissionInfoResponse | null = null;
      if (mode === 'add') {
        response = await addUser({
          group_id: groupId,
          members: [
            {
              phone_number_prefix: prefixNumber,
              phone_number: phoneNumber,
              first_name: data.firstName,
              last_name: data.lastName,
            },
          ],
        });
      } else if (mode === 'edit' && user) {
        response = await updateUser({
          group_id: groupId,
          group_member_id: user.id,
          phone_number_prefix: prefixNumber,
          phone_number: phoneNumber,
          first_name: data.firstName,
          last_name: data.lastName,
        });
      }

      if (response && response.user_ids && response.user_ids.length <= 0) {
        showUserNotRegisteredPopup();
      }
      reset();
      onSuccess();
      bottomSheetModalRef.current?.dismiss();
    } catch (err) {
      const apiError = err as ApiErrorResponseModel;
      switch (apiError.error?.code) {
        case 'ERR_PER_001':
          showUserNotRegisteredPopup();
          break;
        case 'ERR_PER_002':
          setApiError(translate('permission.addUser.alreadyInGroup'));
          break;
        default:
          handleError(new Error(apiError.error?.details || 'Unknown error'));
      }
    }
  });

  const renderBackdrop = useCallback(
    (
      props: React.JSX.IntrinsicAttributes & BottomSheetDefaultBackdropProps,
    ) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        pressBehavior="close"
      />
    ),
    [],
  );

  const handleOpenContactSelector = useCallback(() => {
    contactBottomSheetRef.present();
  }, [contactBottomSheetRef]);

  const handleContactSelected = (contact: {
    phoneNumberPrefix: string | null;
    phoneNumber: string;
    firstName: string;
    lastName: string;
  }) => {
    setValue('phoneNumberPrefix', contact.phoneNumberPrefix || '+852');
    setValue('phoneNumber', contact.phoneNumber);
    setValue('firstName', contact.firstName);
    setValue('lastName', contact.lastName);
    contactBottomSheetRef.dismiss();
    setSheetKey(prev => prev + 1);
  };

  const _onPressSubmit = () => {
    log(BROWSABLE_USERS_IDS.SUBMIT_CONTACTS);
    void onPressSubmit();
  };

  return (
    <>
      <BottomSheetModal
        ref={bottomSheetModalRef}
        index={0}
        // snapPoints={snapPoints}
        backdropComponent={renderBackdrop}
        enableDynamicSizing={true}
        enablePanDownToClose={true}
        animationConfigs={{
          duration: 300,
        }}
        onDismiss={() => {
          // Reset form
          onDismiss();
        }}
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
        android_keyboardInputMode="adjustResize">
        {/* <TouchableWithoutFeedback onPress={Keyboard.dismiss}> */}
        <BottomSheetView>
          {/* <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ flex: 1 }}> */}
          {/* Header */}
          <View className="bg-white flex-row w-full items-center justify-center border-b border-textColors-border py-3">
            <View className="absolute left-4" />
            <Text className="font-base_500 text-base text-textColors-primary text-center">
              {mode === 'add'
                ? translate('permission.addUser.titleAdd')
                : translate('permission.addUser.titleEdit')}
            </Text>
            {mode === 'add' && (
              <TouchableOpacity_
                className="absolute right-4"
                onPress={handleOpenContactSelector}
                eventId={BROWSABLE_USERS_IDS.ADD_FROM_CONTACTS}>
                <Text className="text-base text-primary-500">
                  {translate('permission.addUser.fromContact')}
                </Text>
              </TouchableOpacity_>
            )}
          </View>
          <TampFixBottomSheetKeyboardAwareScrollView>
            <View className="bg-white flex-1">
              <View className="pt-4 px-4">
                <Text className="mb-2 text-textColors-primary font-base_500 text-lg">
                  {translate('permission.addUser.phoneLabel')}
                  <Text style={{ color: colors.primary[500] }}>
                    {translate('common.input.requiredSymbol')}
                  </Text>
                </Text>
                <View className="flex-row gap-3 items-center">
                  <View
                    className="h-12 flex-row items-center rounded-lg border-[0.5px] px-4"
                    style={{
                      borderColor: apiError ? colors.error : colors.grey[400],
                      backgroundColor: 'white',
                    }}>
                    <Controller
                      control={control}
                      name="phoneNumberPrefix"
                      rules={{
                        required: translate(
                          'permission.addUser.validation.phonePrefix.required',
                        ),
                      }}
                      render={({
                        field: { onChange, value },
                      }: {
                        field: {
                          onChange: (value: string) => void;
                          value: string;
                        };
                      }) => (
                        <>
                          <TouchableOpacity_
                            className="flex-row items-center"
                            style={{ height: 48 }}
                            onPress={() => {
                              setShowCountryList(true);
                            }}
                            eventId={BROWSABLE_USERS_IDS.SELECT_COUNTRY_CODE}>
                            <Text className="text-lg font-base_500">
                              {value}
                            </Text>
                            <AntDesign
                              className="ml-2"
                              name="caretdown"
                              size={14}
                              style={{ color: colors.grey[400] }}
                            />
                          </TouchableOpacity_>
                          <CountryPicker
                            show={showCountryList}
                            lang={targetLanguage}
                            inputPlaceholder={translate(
                              'countryCode.placeholder',
                            )}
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
                  <View className="flex-1 pt-2 justify-center h-12">
                    <ControlledInput
                      name="phoneNumber"
                      control={control}
                      placeholder={translate('permission.addUser.input')}
                      style={{
                        borderColor: apiError ? colors.error : colors.grey[400],
                        height: 48,
                      }}
                      isRenderBottomSheetTextInput={true}
                    />
                  </View>
                </View>
                {apiError && (
                  <Text className="text-error text-sm mt-1">{apiError}</Text>
                )}
              </View>

              <View className="flex-row gap-4  p-4 ">
                <View className="flex-1">
                  <ControlledInput
                    name="firstName"
                    control={control}
                    label={translate('permission.addUser.firstName')}
                    placeholder={translate('permission.addUser.input')}
                    isRenderBottomSheetTextInput={true}
                    required={true}
                    maxLength={50}
                  />
                </View>
                <View className="flex-1">
                  <ControlledInput
                    name="lastName"
                    control={control}
                    label={translate('permission.addUser.lastName')}
                    placeholder={translate('permission.addUser.input')}
                    isRenderBottomSheetTextInput={true}
                    required={true}
                    maxLength={50}
                  />
                </View>
              </View>
              <View
                className="border-t border-textColors-border bg-white mt-[16px]"
                style={{
                  marginBottom: insets.bottom,
                }}>
                <Button
                  onPress={() => void _onPressSubmit()}
                  disabled={isLoading}
                  className="mx-4"
                  size="lg">
                  <Text className="text-white font-bold_700 text-base">
                    {isLoading
                      ? translate('permission.addUser.loading')
                      : mode === 'add'
                        ? translate('permission.addUser.add')
                        : translate('permission.addUser.update')}
                  </Text>
                </Button>
              </View>
            </View>
            {/* </KeyboardAvoidingView> */}
            {/* Bottom button */}
          </TampFixBottomSheetKeyboardAwareScrollView>
        </BottomSheetView>
        {/* </TouchableWithoutFeedback> */}
      </BottomSheetModal>

      <ContactSelectionBottomSheet
        key={sheetKey}
        bottomSheetModalRef={contactBottomSheetRef.ref}
        onSelectContact={handleContactSelected}
      />
    </>
  );
};

export default AddUserBottomSheet;
