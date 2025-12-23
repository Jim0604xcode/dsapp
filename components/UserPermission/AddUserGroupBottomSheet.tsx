import React, { useCallback, useState, useEffect } from 'react';
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import { View, Keyboard, Alert } from 'react-native';
import { Button, Text } from '@/components/ui';
import { ControlledInput } from '@/components/ui/Input';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';

import { BottomSheetDefaultBackdropProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';
import { useCreatePermissionGroup, useUpdatePermissionGroup } from '@/api';
import { translate } from '@/lib';
import { parseError } from '@/utils/errorUtils';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PermissionGroupWithMembers } from '@/api/posts/types';
import { log } from '@/analysis/analytics';
import { BROWSABLE_USERS_IDS } from '@/constants/buttonId/settings/postSettings/browsableUsers';
import { TampFixBottomSheetKeyboardAwareScrollView } from '../ui/ModalKeyboardAwareScrollView';

interface AddUserGroupBottomSheetProps {
  bottomSheetModalRef: React.RefObject<BottomSheetModal>;
  onSuccess: () => void;
  mode: 'add' | 'edit';
  group?: PermissionGroupWithMembers;
}

interface FormData {
  groupName: string;
}

const schema = yup.object().shape({
  groupName: yup
    .string()
    .max(50, translate('errors.max_length', { max: 50 }))
    .required(translate('permission.addGroup.validation.groupName.required')),
});

const AddUserGroupBottomSheet: React.FC<AddUserGroupBottomSheetProps> = ({
  bottomSheetModalRef,
  onSuccess,
  mode,
  group,
}) => {
  const [apiError, setApiError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const insets = useSafeAreaInsets();

  const { mutate: createGroup } = useCreatePermissionGroup({
    onSuccess: response => {
      if (response && response.group_id) {
        setIsLoading(false);
        reset();
        onSuccess();
        bottomSheetModalRef.current?.dismiss();
      } else {
        setIsLoading(false);
      }
    },
    onError: error => {
      console.error('Error creating user group:', error);
      setApiError(
        parseError(error, translate).message ||
          translate('permission.addGroup.createFail'),
      );
      setIsLoading(false);
    },
  });

  const updateGroup = useUpdatePermissionGroup();

  const { control, handleSubmit, reset, setValue } = useForm<FormData>({
    defaultValues: {
      groupName: '',
    },
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    if (mode === 'edit' && group) {
      setValue('groupName', group.group.group_name);
    } else {
      setValue('groupName', '');
    }
  }, [mode, group, setValue]);

  const onSubmit = (data: FormData) => {
    setApiError('');
    setIsLoading(true);

    if (mode === 'edit' && group) {
      try {
        updateGroup.mutate(
          {
            id: group.group.id,
            group_name: data.groupName.trim(),
          },
          {
            onSuccess: () => {
              setIsLoading(false);
              reset();
              onSuccess();
              bottomSheetModalRef.current?.dismiss();
            },
          },
        );
      } catch (error) {
        console.error('Error updating group:', error);
        Alert.alert(
          translate('errors.title'),
          translate('errors.permission.editGroup.errorUpdate'),
        );
      }
    } else {
      createGroup({
        group_name: data.groupName.trim(),
      });
    }
  };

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

  const onPressSubmit = () => {
    Keyboard.dismiss();
    void handleSubmit(onSubmit)();
  };

  const getTitle = () => {
    return mode === 'edit'
      ? translate('permission.addGroup.editTitle')
      : translate('permission.addGroup.title');
  };

  const getButtonText = () => {
    if (isLoading) {
      return translate('permission.addGroup.loading');
    }
    return mode === 'edit'
      ? translate('permission.addGroup.save')
      : translate('permission.addGroup.add');
  };
  const _onPressSubmit = () => {
    log(BROWSABLE_USERS_IDS.SAVE_CATEGORY);
    onPressSubmit();
  };

  return (
    <BottomSheetModal
      ref={bottomSheetModalRef}
      index={0}
      backdropComponent={renderBackdrop}
      enablePanDownToClose={true}
      keyboardBehavior="interactive"
      enableDynamicSizing={true}
      keyboardBlurBehavior="restore"
      animationConfigs={{
        duration: 300,
      }}
      android_keyboardInputMode="adjustResize">
      <BottomSheetView>
        {/* Header */}
        <View className="bg-white flex-row w-full items-center justify-center border-b border-textColors-border py-3">
          <View className="absolute left-4" />
          <Text className="font-base_500 text-base text-textColors-primary text-center">
            {getTitle()}
          </Text>
        </View>
        <TampFixBottomSheetKeyboardAwareScrollView>
          {/* Form */}
          <View className="bg-white p-4 flex-1">
            {apiError ? (
              <Text className="text-danger-400 mb-2">{apiError}</Text>
            ) : null}

            <View className="mb-4">
              <ControlledInput
                name="groupName"
                control={control}
                label={translate('permission.addGroup.groupName')}
                placeholder={translate('permission.addGroup.input')}
                // autoFocus
                isRenderBottomSheetTextInput={true}
                required={true}
              />
            </View>
          </View>

          {/* Bottom button */}
          <View
            className="border-t border-textColors-border px-4 pt-4 bg-white"
            style={{
              marginBottom: insets.bottom,
            }}>
            <Button onPress={_onPressSubmit} disabled={isLoading} size="lg">
              <Text className="text-white font-bold_600 text-base">
                {getButtonText()}
              </Text>
            </Button>
          </View>
        </TampFixBottomSheetKeyboardAwareScrollView>
      </BottomSheetView>
    </BottomSheetModal>
  );
};

export default AddUserGroupBottomSheet;
