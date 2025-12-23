import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import * as ImagePicker from 'expo-image-picker';
import { useCompleteProfileUpdate } from '@/api/services/profileService';
import { Alert, NativeSyntheticEvent } from 'react-native';
import { useAuth } from '@/hooks/useAuth';
import { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { updateProfileState, updateProfileSchema } from './type';
import { useMessage } from '@/constants/messageContext';
import { router } from 'expo-router';
import { translate } from '@/lib';
import { useModal } from '@/components/ui';
import { yupResolver } from '@hookform/resolvers/yup';
import SCREENS from '@/constants/screens';

export const getFormYupResolver = () => yupResolver(updateProfileSchema);

export const useProfileViewModel = () => {
  const { userInfo, fetchUserInfo } = useAuth();

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<updateProfileState>({
    defaultValues: {
      firstName: userInfo?.familyName,
      lastName: userInfo?.givenName,
      nickName: userInfo?.nickname,
      gender: userInfo?.gender,
      birthday: userInfo?.birthdate ? new Date(userInfo?.birthdate) : null,
      photo: userInfo?.picture,
    },
    resolver: getFormYupResolver(),
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const bottomSheetModalRef = useModal();

  // Use combined mutation
  const {
    mutate: updateCompleteProfile,
    error: isUpdateProfileError,
    isSuccess: isUpdateProfileSuccess,
    data: updateProfileData,
  } = useCompleteProfileUpdate();
  const { showMessage } = useMessage();

  // Handle success
  useEffect(() => {
    if (isUpdateProfileSuccess) {
      fetchUserInfo()
        .then(() => {
          setIsSubmitting(false);
          showMessage('success', translate('setting.profile_update.success'));
          router.replace(SCREENS.HOME);
        })
        .catch(error => {
          console.error('Failed to fetch user info:', error);
          setIsSubmitting(false);
        });
    }
  }, [isUpdateProfileSuccess, updateProfileData, fetchUserInfo, showMessage]);

  // Handle errors
  useEffect(() => {
    if (isUpdateProfileError) {
      setIsSubmitting(false);
      Alert.alert(
        translate('setting.profile_update.failTitle'),
        translate('setting.profile_update.fail'),
      );
      console.error('Profile update error:', isUpdateProfileError);
    }
  }, [isUpdateProfileError]);

  const handlePresentModalPress = useCallback(() => {
    bottomSheetModalRef.present();
  }, [bottomSheetModalRef]);

  const watchAllFields = watch();

  // Validate form
  useEffect(() => {
    const { firstName, lastName, gender, birthday } = watchAllFields;
    setIsFormValid(!!firstName && !!lastName && !!gender && !!birthday);
  }, [watchAllFields]);
  const onDeletePhoto = () => {
    setValue('photo', '', {
      shouldValidate: true,
    });
  };
  const onSelectPhoto = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert(
        translate('personalLifeOverviewChart.favorite_headshot.askingAuth'),
        translate('personalLifeOverviewChart.favorite_headshot.msg'),
      );
      return;
    }
    // 選擇圖片
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets) {
      const newImageUri = result.assets[0].uri;
      // Store both URI and file info
      setValue('photo', newImageUri);
    } else {
      console.error(translate('errors.unknownError.message'));
    }
  };

  const onDateChange = (
    event: NativeSyntheticEvent<DateTimePickerEvent>,
    selectedDate?: Date,
  ) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setValue('birthday', selectedDate);
    }
  };

  // Simplified submit function that uses the combined service
  const submitProfile = (data: updateProfileState) => {
    if (!isFormValid || !data.birthday) {
      return;
    }
    setIsSubmitting(true);
    // Call the combined mutation
    updateCompleteProfile({
      firstName: data.firstName,
      lastName: data.lastName,
      nickName: data.nickName,
      gender: data.gender,
      birthday: data.birthday,
      photo: data.photo || '',
      originalPhotoUrl: userInfo?.picture,
    });
  };

  return {
    control,
    errors,
    handleSubmit,
    setValue,
    getValues,
    isFormValid,
    showDatePicker,
    setShowDatePicker,
    bottomSheetModalRef: bottomSheetModalRef,
    onSelectPhoto,
    onDateChange,
    handlePresentModalPress,
    submitProfile,
    isSubmitting,
    onDeletePhoto,
  };
};

export default useProfileViewModel;
