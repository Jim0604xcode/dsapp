import React, { createContext, useContext, useCallback, useState } from 'react';
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import { View, Keyboard } from 'react-native';
import { Button, Text, useModal } from '@/components/ui';
import { ControlledInput } from '@/components/ui/Input';
import { useForm } from 'react-hook-form';
// import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import {
  useCreateCustomPostType,
  useUpdateCustomPostType,
} from '@/api/posts/postTypeService';
import { fetchAndStorePostTypes } from '@/services/initializationService';
import { BottomSheetDefaultBackdropProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';
import { queryClient } from '@/api/common/api-provider';
import { translate } from '@/lib';
import {
  clftFormSchema,
  clftFormState,
  FormState,
} from '@/viewModels/customLifeFlowType/customLifeFlowTypeEditFormModel';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CUSTOM_LIFE_MOMENT_TYPE_IDS } from '@/constants/buttonId/settings/postSettings/customLifeMomentType';
import { log } from '@/analysis/analytics';
import { TampFixBottomSheetKeyboardAwareScrollView } from '@/components/ui/ModalKeyboardAwareScrollView';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

// interface FormData {
//   typeName: string;
//   typeDescription: string;
// }

export interface EditParams {
  id: number;
  isLifeTrack: boolean;
  typeName: string;
  typeDescription: string;
  isLifeMoment: boolean;
}

type CreateSuccessCallback = (newTypeId: string, typeName: string) => void;
type EditSuccessCallback = () => void;

interface CustomPostTypeContextValue {
  showCreateCustomType: (
    isLifeTrack: boolean,
    onSuccess?: CreateSuccessCallback,
  ) => void;
  showEditCustomType: (
    params: EditParams,
    onSuccess?: EditSuccessCallback,
  ) => void;
  isLoading: boolean;
  apiError: string;
  refetchPostTypes: () => void;
}

interface CustomPostTypeProviderProps {
  children: React.ReactNode;
}

interface ModalState {
  isEditMode: boolean;
  editId: number | null;
  isLifeTrack: boolean;
  isLifeMoment: boolean;
  onSuccess?: CreateSuccessCallback | EditSuccessCallback;
}

// ============================================================================
// VALIDATION SCHEMA
// ============================================================================

// const schema = yup.object().shape({
//   typeName: yup
//     .string()
//     .required(translate('post.customPostTypeBottomSheet.customNameRequired')),
//   typeDescription: yup.string().default(''),
// });

// ============================================================================
// CONTEXT
// ============================================================================

const CustomPostTypeContext = createContext<
  CustomPostTypeContextValue | undefined
>(undefined);

// ============================================================================
// CUSTOM HOOKS
// ============================================================================

const useModalState = () => {
  const [modalState, setModalState] = useState<ModalState>({
    isEditMode: false,
    editId: null,
    isLifeTrack: false,
    isLifeMoment: false,
    onSuccess: undefined,
  });

  const updateModalState = useCallback((updates: Partial<ModalState>) => {
    setModalState(prev => ({ ...prev, ...updates }));
  }, []);

  const resetModalState = useCallback(() => {
    setModalState({
      isEditMode: false,
      editId: null,
      isLifeTrack: false,
      isLifeMoment: false,
      onSuccess: undefined,
    });
  }, []);

  return { modalState, updateModalState, resetModalState };
};
const usePostTypeOperations = (
  modalState: ModalState,
  resetForm: () => void,
  dismissModal: () => void,
  setApiError: (error: string) => void,
  setIsLoading: (loading: boolean) => void,
  refetchPostTypes: () => void,
) => {
  // Handle successful operations
  const handleOperationSuccess = useCallback(
    (response?: { id: string; type_name: string }) => {
      refetchPostTypes();
      setIsLoading(false);
      resetForm();

      // Call success callback if provided
      if (modalState.onSuccess) {
        if (modalState.isEditMode) {
          (modalState.onSuccess as EditSuccessCallback)();
        } else if (response?.id && response?.type_name) {
          (modalState.onSuccess as CreateSuccessCallback)(
            response.id,
            response.type_name,
          );
        }
      }

      dismissModal();
    },
    [modalState, resetForm, dismissModal, setIsLoading, refetchPostTypes],
  );

  // Handle operation errors
  const handleOperationError = useCallback(
    (error: Error, operation: 'create' | 'update') => {
      console.error(`Error ${operation}ing custom post type:`, error);
      const errorMessage = translate(
        'post.customPostTypeBottomSheet.createFail',
      );

      setApiError(error.message || errorMessage);
      setIsLoading(false);
    },
    [setApiError, setIsLoading],
  );

  const { mutate: createMutate } = useCreateCustomPostType({
    onSuccess: () => handleOperationSuccess(),
    onError: error => handleOperationError(error as Error, 'create'),
  });

  const { mutate: updateMutate } = useUpdateCustomPostType({
    onSuccess: () => handleOperationSuccess(),
    onError: error => handleOperationError(error as Error, 'update'),
  });

  return { createMutate, updateMutate };
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export const CustomPostTypeProvider: React.FC<CustomPostTypeProviderProps> = ({
  children,
}) => {
  // Refs and basic state
  const bottomSheetModalRef = useModal();
  const [apiError, setApiError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Custom hooks
  const { modalState, updateModalState } = useModalState();

  // Form management
  const { control, handleSubmit, reset } = useForm<clftFormState>({
    defaultValues: {
      typeName: '',
      typeDescription: '',
    },
    resolver: yupResolver(clftFormSchema),
  });

  // Modal operations
  const dismissModal = useCallback(() => {
    bottomSheetModalRef.dismiss();
  }, [bottomSheetModalRef]);

  const presentModal = useCallback(() => {
    bottomSheetModalRef.present();
  }, [bottomSheetModalRef]);

  const refetchPostTypes = useCallback(() => {
    void fetchAndStorePostTypes();
    queryClient.invalidateQueries({ queryKey: ['post-types'] }).catch(error => {
      console.error('Error invalidating post types:', error);
    });
  }, []);

  // API operations
  const { createMutate, updateMutate } = usePostTypeOperations(
    modalState,
    reset,
    dismissModal,
    setApiError,
    setIsLoading,
    refetchPostTypes,
  );

  // ============================================================================
  // PUBLIC METHODS
  // ============================================================================

  const showEditCustomType = useCallback(
    (params: EditParams, onSuccess?: EditSuccessCallback) => {
      dismissModal();
      setTimeout(() => {
        updateModalState({
          isEditMode: true,
          editId: params.id,
          isLifeTrack: params.isLifeTrack,
          isLifeMoment: params.isLifeMoment,
          onSuccess,
        });
        setApiError('');
        reset({
          typeName: params.typeName,
          typeDescription: params.typeDescription,
        });
        presentModal();
      }, 200);
    },
    [updateModalState, reset, dismissModal, presentModal],
  );

  const showCreateCustomType = useCallback(
    (isLifeTrack: boolean, onSuccess?: CreateSuccessCallback) => {
      dismissModal();
      setTimeout(() => {
        reset({
          typeName: '',
          typeDescription: '',
        });
        updateModalState({
          isEditMode: false,
          editId: null,
          isLifeTrack,
          isLifeMoment: !isLifeTrack,
          onSuccess,
        });
        setApiError('');
        presentModal();
      }, 200);
    },
    [updateModalState, reset, dismissModal, presentModal],
  );

  // ============================================================================
  // FORM SUBMISSION
  // ============================================================================

  const onSubmit = useCallback(
    (data: FormState) => {
      setApiError('');
      setIsLoading(true);

      const payload = {
        is_life_trajectory: modalState.isLifeTrack,
        is_life_moment: modalState.isLifeMoment,
        type_name: data.typeName,
        type_description: data.typeDescription,
      };

      if (modalState.isEditMode && modalState.editId !== null) {
        updateMutate({
          id: modalState.editId,
          ...payload,
        });
      } else {
        createMutate(payload);
      }
    },
    [modalState, createMutate, updateMutate, setApiError, setIsLoading],
  );

  // ============================================================================
  // RENDER HELPERS
  // ============================================================================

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

  const contextValue: CustomPostTypeContextValue = {
    showCreateCustomType,
    showEditCustomType,
    isLoading,
    apiError,
    refetchPostTypes,
  };
  const insets = useSafeAreaInsets();

  // const { keyboardHeight } = useKeyboardListenerViewModel();
  // const snapPoints = useMemo(() => {
  //   return [keyboardHeight > 0 ? '85%' : '43%'];
  // }, [keyboardHeight]);

  const _handleSubmit = () => {
    log(CUSTOM_LIFE_MOMENT_TYPE_IDS.SAVE);
    void handleSubmit(data => {
      // Guarantee typeDescription is a string
      onSubmit({
        ...data,
        typeDescription: data.typeDescription ?? '',
      });
    })();
  };

  return (
    <CustomPostTypeContext.Provider value={contextValue}>
      {children}

      <BottomSheetModal
        ref={bottomSheetModalRef.ref}
        index={0}
        // snapPoints={snapPoints}
        backdropComponent={renderBackdrop}
        enablePanDownToClose={true}
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
        animationConfigs={{
          duration: 300,
        }}
        android_keyboardInputMode="adjustResize">
        <BottomSheetView>
          {/* <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ flex: 1 }}> */}
          {/* <TouchableWithoutFeedback onPress={Keyboard.dismiss}> */}
          {/* Header */}
          <View className="bg-white flex-row w-full items-center justify-center border-b border-textColors-border py-3">
            <View className="absolute left-4" />
            <Text className="font-base_500 text-base text-textColors-primary text-center">
              {translate('post.customPostTypeBottomSheet.header')}
            </Text>
          </View>
          <TampFixBottomSheetKeyboardAwareScrollView>
            {/* Form */}
            <View
              className="bg-white p-4 flex-1"
              style={{
                marginBottom: apiError ? 0 : 25,
              }}>
              {apiError ? (
                <Text className="text-danger-400 mb-2 pb-[16px]">
                  {apiError}
                </Text>
              ) : null}

              <View>
                <ControlledInput
                  isRenderBottomSheetTextInput={true}
                  name="typeName"
                  control={control}
                  label={translate('post.customPostTypeBottomSheet.typeName')}
                  placeholder={translate(
                    'post.customPostTypeBottomSheet.placeholder',
                  )}
                  required={true}
                  // maxLength={255}
                />
              </View>
              <View>
                <ControlledInput
                  name="typeDescription"
                  control={control}
                  label={translate(
                    'post.customPostTypeBottomSheet.typeDescription',
                  )}
                  placeholder={translate(
                    'post.customPostTypeBottomSheet.placeholder',
                  )}
                  isRenderBottomSheetTextInput={true}
                  // maxLength={255}
                />
              </View>
            </View>

            {/* Bottom button */}
            <View
              className="border-t border-textColors-border bg-white"
              style={{ marginBottom: insets.bottom }}>
              <Button
                onPress={() => {
                  Keyboard.dismiss();
                  _handleSubmit();
                  // void handleSubmit(onSubmit)();
                }}
                disabled={isLoading}
                className="mx-[16px]"
                size="lg">
                <Text className="text-white font-bold_600 text-base">
                  {isLoading
                    ? translate('post.customPostTypeBottomSheet.loading')
                    : modalState.isEditMode
                      ? translate('post.customPostTypeBottomSheet.edit')
                      : translate('post.customPostTypeBottomSheet.add')}
                </Text>
              </Button>
            </View>
            {/* </TouchableWithoutFeedback> */}
            {/* </KeyboardAvoidingView> */}
          </TampFixBottomSheetKeyboardAwareScrollView>
        </BottomSheetView>
      </BottomSheetModal>
    </CustomPostTypeContext.Provider>
  );
};

export const useCustomPostType = (): CustomPostTypeContextValue => {
  const context = useContext(CustomPostTypeContext);
  if (context === undefined) {
    throw new Error(
      'useCustomPostType must be used within a CustomPostTypeProvider',
    );
  }
  return context;
};
